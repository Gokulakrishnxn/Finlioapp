"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { dbError, fieldErrors, optText, type ActionResult } from "@/lib/action";
import { requireBusiness } from "@/lib/dal";
import { computeTotals, isIntraState, lineAmount } from "@/lib/invoice-math";
import { todayIso } from "@/lib/format";
import type { DocInput } from "../actions";

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date.");

const scheduleSchema = z.object({
  name: z.string().trim().min(1, "Give the schedule a name.").max(120),
  frequency: z.enum(["weekly", "monthly", "quarterly", "yearly"]),
  start_date: dateStr,
  end_date: z.union([z.literal(""), dateStr]).optional().nullable().transform((v) => v || null),
  due_days: z.coerce.number().int().min(0).max(365),
  auto_send: z.boolean(),
});
export type ScheduleInput = z.input<typeof scheduleSchema>;

const lineSchema = z.object({
  description: z.string().trim().min(1, "Describe the item.").max(500),
  details: optText(1000),
  hsn_sac: optText(12),
  quantity: z.coerce.number().positive(),
  unit: z.string().trim().max(20).default("nos"),
  unit_price: z.coerce.number().int().min(0),
  discount_pct: z.coerce.number().min(0).max(100).default(0),
  tax_rate: z.coerce.number().min(0).max(100),
});

export async function saveSchedule(id: string | null, schedule: ScheduleInput, doc: DocInput): Promise<ActionResult> {
  const s = scheduleSchema.safeParse(schedule);
  if (!s.success) return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(s.error) };
  const items = z.array(lineSchema).min(1, "Add at least one line item.").safeParse(doc.items);
  if (!items.success) return { ok: false, error: "Check the line items.", fieldErrors: Object.fromEntries(Object.entries(fieldErrors(items.error)).map(([k, v]) => [`items.${k}`, v])) };
  const customer = z.string().uuid().safeParse(doc.customer_id);
  if (!customer.success) return { ok: false, error: "Choose a customer.", fieldErrors: { customer_id: "Choose a customer." } };
  if (s.data.end_date && s.data.end_date < s.data.start_date) return { ok: false, error: "The end date is before the start date.", fieldErrors: { end_date: "Must be after the start date." } };

  const { supabase, business } = await requireBusiness();
  const place = doc.place_of_supply || null;
  const t = computeTotals(items.data, isIntraState(business.state_code, place));
  const row = {
    ...s.data,
    customer_id: customer.data,
    place_of_supply: place,
    notes: doc.notes || null,
    terms: doc.terms || null,
    line_items: items.data.map((l) => ({ ...l, amount: lineAmount(l) })),
    subtotal: t.subtotal,
    discount_total: t.discount_total,
    cgst: t.cgst,
    sgst: t.sgst,
    igst: t.igst,
    total: t.total,
  };

  if (id) {
    // Moving the start date forward re-aims the next run; otherwise keep the schedule's place.
    const { data: cur } = await supabase.from("recurring_schedules").select("next_run_date, start_date").eq("id", id).eq("business_id", business.id).single();
    const next_run_date = cur && cur.start_date !== s.data.start_date ? s.data.start_date : cur?.next_run_date;
    const { error } = await supabase.from("recurring_schedules").update({ ...row, next_run_date }).eq("id", id).eq("business_id", business.id);
    if (error) return { ok: false, error: dbError(error.message) };
    refresh();
    return { ok: true, data: { id } };
  }
  const { data, error } = await supabase
    .from("recurring_schedules")
    .insert({ ...row, business_id: business.id, next_run_date: s.data.start_date < todayIso() ? todayIso() : s.data.start_date })
    .select("id")
    .single();
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true, data: { id: data.id } };
}

export async function setScheduleActive(id: string, active: boolean): Promise<ActionResult> {
  const { supabase, business } = await requireBusiness();
  const patch: { active: boolean; next_run_date?: string } = { active };
  if (active) {
    const { data } = await supabase.from("recurring_schedules").select("next_run_date").eq("id", id).single();
    if (data && data.next_run_date < todayIso()) patch.next_run_date = todayIso(); // don't back-fill missed runs after a pause
  }
  const { error } = await supabase.from("recurring_schedules").update(patch).eq("id", id).eq("business_id", business.id);
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true };
}

export async function deleteSchedule(id: string): Promise<ActionResult> {
  const { supabase, business } = await requireBusiness();
  const { error } = await supabase.from("recurring_schedules").delete().eq("id", id).eq("business_id", business.id);
  if (error) return { ok: false, error: dbError(error.message) };
  return { ok: true };
}

/** "Run daily jobs now" – creates due recurring invoices and queues reminders for this business. */
export async function runJobsNow(): Promise<ActionResult<{ invoices_created: number; reminders_queued: number }>> {
  const { supabase, business } = await requireBusiness();
  const { data, error } = await supabase.rpc("run_daily_jobs", { p_business: business.id });
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true, data: data as { invoices_created: number; reminders_queued: number } };
}
