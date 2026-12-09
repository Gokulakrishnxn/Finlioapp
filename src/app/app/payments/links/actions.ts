"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { dbError, fieldErrors, optText, type ActionResult } from "@/lib/action";
import { requireBusiness } from "@/lib/dal";

const schema = z.object({
  title: z.string().trim().min(1, "Give the link a title.").max(160),
  description: optText(1000),
  amount: z.number().int().min(100, "Enter at least ₹1.").max(100_000_000, "The most a link can collect is ₹10,00,000.").nullable(),
  customer_id: z.union([z.literal(""), z.uuid()]).optional().nullable().transform((v) => v || null),
  expires_at: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional().nullable().transform((v) => (v ? `${v}T23:59:59+05:30` : null)),
  max_uses: z.number().int().min(1, "At least 1.").max(100000).nullable(),
});
export type LinkInput = z.input<typeof schema>;

export async function createPaymentLink(input: LinkInput): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  if (parsed.data.expires_at && new Date(parsed.data.expires_at) < new Date()) return { ok: false, error: "The expiry date has passed.", fieldErrors: { expires_at: "Pick a future date." } };
  const { supabase, business } = await requireBusiness();
  const { data, error } = await supabase.from("payment_links").insert({ ...parsed.data, business_id: business.id }).select("id").single();
  if (error) return { ok: false, error: dbError(error.message) };
  await supabase.from("activity").insert({ business_id: business.id, payment_link_id: data.id, type: "created", message: `Payment link "${parsed.data.title}" created` });
  refresh();
  return { ok: true, data: { id: data.id } };
}

export async function setLinkActive(id: string, active: boolean): Promise<ActionResult> {
  const { supabase, business } = await requireBusiness();
  const { error } = await supabase.from("payment_links").update({ active }).eq("id", id).eq("business_id", business.id);
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true };
}
