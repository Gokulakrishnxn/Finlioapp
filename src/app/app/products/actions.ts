"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { dbError, fieldErrors, optText, type ActionResult } from "@/lib/action";
import { requireBusiness } from "@/lib/dal";

const schema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(200),
  description: optText(1000),
  hsn_sac: optText(12).refine((v) => !v || /^\d{4,8}$/.test(v), "HSN/SAC codes have 4 to 8 digits."),
  unit: z.string().trim().min(1).max(20),
  unit_price: z.number().int("Enter a price.").min(0, "Price can't be negative.").max(10_000_000_000),
  tax_rate: z.number().min(0).max(100),
});
export type ProductInput = z.input<typeof schema>;

export async function saveProduct(id: string | null, input: ProductInput): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const { supabase, business } = await requireBusiness();
  const res = id
    ? await supabase.from("items").update(parsed.data).eq("id", id).eq("business_id", business.id).select("id").single()
    : await supabase.from("items").insert({ ...parsed.data, business_id: business.id }).select("id").single();
  if (res.error) return { ok: false, error: dbError(res.error.message) };
  refresh();
  return { ok: true, data: { id: res.data.id } };
}

export async function setProductArchived(id: string, archived: boolean): Promise<ActionResult> {
  const { supabase, business } = await requireBusiness();
  const { error } = await supabase.from("items").update({ archived }).eq("id", id).eq("business_id", business.id);
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true };
}
