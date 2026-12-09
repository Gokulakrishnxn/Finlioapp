"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireBusiness } from "@/lib/dal";
import { isGstin } from "@/lib/gst";
import { dbError, fieldErrors, optText, type ActionResult } from "@/lib/action";

const schema = z.object({
  type: z.enum(["company", "individual"]),
  name: z.string().trim().min(1, "Enter a name.").max(160),
  contact_name: optText(120),
  email: z.union([z.literal(""), z.email("Enter a valid email.")]).optional().nullable().transform((v) => v || null),
  phone: optText(30),
  gstin: optText(15).refine((v) => !v || isGstin(v), "That doesn't look like a GSTIN (15 characters, e.g. 29ABCDE1234F1Z5)."),
  address_line1: optText(),
  address_line2: optText(),
  city: optText(80),
  state_code: optText(2),
  postal_code: optText(10).refine((v) => !v || /^\d{6}$/.test(v), "PIN codes have 6 digits."),
  notes: optText(2000),
});
export type CustomerInput = z.input<typeof schema>;

export async function saveCustomer(id: string | null, input: CustomerInput): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const { supabase, business } = await requireBusiness();
  const row = { ...parsed.data, gstin: parsed.data.gstin?.toUpperCase() ?? null };

  const res = id
    ? await supabase.from("customers").update(row).eq("id", id).eq("business_id", business.id).select("id").single()
    : await supabase.from("customers").insert({ ...row, business_id: business.id }).select("id").single();
  if (res.error) return { ok: false, error: dbError(res.error.message) };
  refresh();
  return { ok: true, data: { id: res.data.id } };
}

export async function setCustomerArchived(id: string, archived: boolean): Promise<ActionResult> {
  const { supabase, business } = await requireBusiness();
  const { error } = await supabase.from("customers").update({ archived }).eq("id", id).eq("business_id", business.id);
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true };
}

export async function deleteCustomer(id: string): Promise<ActionResult> {
  const { supabase, business } = await requireBusiness();
  const { error } = await supabase.from("customers").delete().eq("id", id).eq("business_id", business.id);
  if (error) return { ok: false, error: dbError(error.message) };
  return { ok: true };
}
