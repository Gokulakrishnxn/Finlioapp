"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { dbError, fieldErrors, optText, type ActionResult } from "@/lib/action";
import { requireBusiness } from "@/lib/dal";
import { computeTotals, isIntraState, lineAmount } from "@/lib/invoice-math";
import type { Enums } from "@/lib/supabase/types";

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.");
const optDate = z.union([z.literal(""), dateStr]).optional().nullable().transform((v) => v || null);

const lineSchema = z.object({
  item_id: z.string().uuid().optional().nullable().or(z.literal("")).transform((v) => v || null),
  description: z.string().trim().min(1, "Describe the item.").max(500),
  details: optText(1000),
  hsn_sac: optText(12),
  quantity: z.coerce.number().positive("Must be more than 0.").max(1e7),
  unit: z.string().trim().max(20).default("nos"),
  unit_price: z.coerce.number().int().min(0).max(1e12), // paise
  discount_pct: z.coerce.number().min(0).max(100).default(0),
  tax_rate: z.coerce.number().min(0).max(100),
});

const docSchema = z.object({
  customer_id: z.string().uuid("Choose a customer."),
  issue_date: dateStr,
  due_date: optDate,
  service_from: optDate,
  service_to: optDate,
  place_of_supply: optText(2),
  notes: optText(2000),
  terms: optText(2000),
  items: z.array(lineSchema).min(1, "Add at least one line item.").max(100),
});
export type DocInput = z.input<typeof docSchema>;

/** Validate, recompute totals on the server, then save doc + lines in one transaction. */
export async function saveDocument(kind: Enums<"doc_kind">, id: string | null, input: DocInput): Promise<ActionResult> {
  const parsed = docSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;
  if (d.due_date && d.due_date < d.issue_date) return { ok: false, error: "The due date is before the invoice date.", fieldErrors: { due_date: "Must be on or after the invoice date." } };

  const { supabase, business } = await requireBusiness();
  const totals = computeTotals(d.items, isIntraState(business.state_code, d.place_of_supply));
  const { data, error } = await supabase.rpc("save_document", {
    p_business: business.id,
    p_kind: kind,
    p_id: id,
    p_doc: {
      customer_id: d.customer_id,
      issue_date: d.issue_date,
      due_date: d.due_date,
      service_from: d.service_from,
      service_to: d.service_to,
      place_of_supply: d.place_of_supply,
      notes: d.notes,
      terms: d.terms,
      subtotal: totals.subtotal,
      discount_total: totals.discount_total,
      cgst: totals.cgst,
      sgst: totals.sgst,
      igst: totals.igst,
      total: totals.total,
    },
    p_items: d.items.map((l) => ({ ...l, amount: lineAmount(l) })),
  });
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true, data: { id: data } };
}

export async function sendDocument(id: string): Promise<ActionResult<{ number: string }>> {
  const { supabase } = await requireBusiness();
  const { data, error } = await supabase.rpc("send_document", { p_id: id });
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true, data: { number: data } };
}

export async function voidDocument(id: string): Promise<ActionResult> {
  const { supabase } = await requireBusiness();
  const { error } = await supabase.rpc("void_document", { p_id: id });
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true };
}

export async function duplicateDocument(id: string, asKind?: Enums<"doc_kind">): Promise<ActionResult> {
  const { supabase } = await requireBusiness();
  const { data, error } = await supabase.rpc("duplicate_document", asKind ? { p_id: id, p_kind: asKind } : { p_id: id });
  if (error) return { ok: false, error: dbError(error.message) };
  return { ok: true, data: { id: data } };
}

export async function deleteDraft(id: string): Promise<ActionResult> {
  const { supabase, business } = await requireBusiness();
  const { error, count } = await supabase.from("invoices").delete({ count: "exact" }).eq("id", id).eq("business_id", business.id).eq("status", "draft");
  if (error) return { ok: false, error: dbError(error.message) };
  if (!count) return { ok: false, error: "Only drafts can be deleted. Void the invoice instead." };
  return { ok: true };
}

/** Manually mark a sent quote as accepted / declined (customers can also do it from the public page). */
export async function setQuoteStatus(id: string, status: "accepted" | "declined"): Promise<ActionResult> {
  const { supabase, business } = await requireBusiness();
  const { error, count } = await supabase
    .from("invoices")
    .update({ status }, { count: "exact" })
    .eq("id", id)
    .eq("business_id", business.id)
    .eq("kind", "quote")
    .in("status", ["sent", "accepted", "declined"]);
  if (error) return { ok: false, error: dbError(error.message) };
  if (!count) return { ok: false, error: "Send the quote first." };
  await supabase.from("activity").insert({ business_id: business.id, invoice_id: id, type: status, message: `Marked as ${status}` });
  refresh();
  return { ok: true };
}

const paymentSchema = z.object({
  amount: z.coerce.number().int().positive("Enter an amount."),
  method: z.enum(["upi", "card", "netbanking", "wallet", "bank_transfer", "cash", "cheque", "other"]),
  paid_on: dateStr,
  note: optText(300),
});

export async function recordPayment(invoiceId: string, input: z.input<typeof paymentSchema>): Promise<ActionResult> {
  const parsed = paymentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the payment details.", fieldErrors: fieldErrors(parsed.error) };
  const { supabase } = await requireBusiness();
  const { error } = await supabase.rpc("record_payment", {
    p_invoice: invoiceId,
    p_amount: parsed.data.amount,
    p_method: parsed.data.method,
    p_paid_at: `${parsed.data.paid_on}T12:00:00+05:30`,
    p_note: parsed.data.note ?? undefined,
  });
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true };
}

/** Saved products for the line-item picker; also lets the editor save a new product inline. */
export async function saveProductFromLine(input: { name: string; unit_price: number; tax_rate: number; hsn_sac?: string | null; unit?: string }): Promise<ActionResult> {
  const { supabase, business } = await requireBusiness();
  const { data, error } = await supabase
    .from("items")
    .insert({ business_id: business.id, name: input.name.slice(0, 200), unit_price: Math.max(0, Math.round(input.unit_price)), tax_rate: input.tax_rate, hsn_sac: input.hsn_sac || null, unit: input.unit || "nos" })
    .select("id")
    .single();
  if (error) return { ok: false, error: dbError(error.message) };
  return { ok: true, data: { id: data.id } };
}
