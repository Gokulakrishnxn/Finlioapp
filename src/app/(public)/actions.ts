"use server";

import { z } from "zod";
import { dbError, type ActionResult } from "@/lib/action";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";

const token = z.string().regex(/^[a-f0-9]{16,64}$/);
const method = z.enum(["upi", "card", "netbanking", "wallet"]);
const payer = z.object({ name: z.string().trim().max(120).optional(), email: z.union([z.literal(""), z.email()]).optional() });

function friendly(msg: string) {
  if (/not payable|nothing to pay/.test(msg)) return "This invoice can't be paid any more – it may already be paid.";
  if (/not available/.test(msg)) return "This payment link is no longer available.";
  if (/between/.test(msg)) return "Enter an amount between ₹1 and ₹10,00,000.";
  if (/disabled/.test(msg)) return "Online payments aren't switched on yet.";
  if (/cannot be answered/.test(msg)) return "This quote has already been answered.";
  return dbError(msg);
}

export async function payInvoice(t: string, m: string, p: { name?: string; email?: string }): Promise<ActionResult<{ amount: number; ref: string }>> {
  const parsed = z.object({ t: token, m: method, p: payer }).safeParse({ t, m, p });
  if (!parsed.success) return { ok: false, error: "Check your details and try again." };
  const { data, error } = await createPublicClient().rpc("simulate_invoice_payment", { p_token: t, p_method: parsed.data.m, p_payer_name: p.name || undefined, p_payer_email: p.email || undefined });
  if (error) return { ok: false, error: friendly(error.message) };
  const d = data as { payment_id: string; amount: number };
  return { ok: true, data: { amount: d.amount, ref: d.payment_id.slice(0, 8).toUpperCase() } };
}

export async function payLink(t: string, amount: number | null, m: string, p: { name?: string; email?: string }): Promise<ActionResult<{ amount: number; ref: string }>> {
  const parsed = z.object({ t: token, m: method, p: payer, amount: z.number().int().positive().nullable() }).safeParse({ t, m, p, amount });
  if (!parsed.success) return { ok: false, error: "Check your details and try again." };
  const { data, error } = await createPublicClient().rpc("simulate_link_payment", { p_token: t, p_amount: amount, p_method: parsed.data.m, p_payer_name: p.name || undefined, p_payer_email: p.email || undefined });
  if (error) return { ok: false, error: friendly(error.message) };
  const d = data as { payment_id: string; amount: number };
  return { ok: true, data: { amount: d.amount, ref: d.payment_id.slice(0, 8).toUpperCase() } };
}

export async function respondQuote(t: string, accept: boolean): Promise<ActionResult> {
  if (!token.safeParse(t).success) return { ok: false, error: "Invalid link." };
  const { error } = await createPublicClient().rpc("respond_to_quote", { p_token: t, p_accept: accept });
  if (error) return { ok: false, error: friendly(error.message) };
  return { ok: true };
}

/** Uses the cookie client so the business's own members previewing the page don't count as a view. */
export async function markViewed(t: string) {
  if (!token.safeParse(t).success) return;
  const supabase = await createClient();
  await supabase.rpc("mark_document_viewed", { p_token: t });
}
