"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { dbError, fieldErrors, optText, type ActionResult } from "@/lib/action";
import { requireBusiness } from "@/lib/dal";
import { isGstin, STATE_NAME } from "@/lib/gst";

const upper = (max: number) => optText(max).transform((v) => (v ? v.toUpperCase() : null));

const sections = {
  business: z.object({
    name: z.string().trim().min(1, "Enter your business name.").max(120),
    legal_name: optText(160),
    gstin: upper(15).refine((v) => !v || isGstin(v), "That doesn't look like a valid GSTIN."),
    pan: upper(10).refine((v) => !v || /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v), "PAN is 10 characters, like ABCDE1234F."),
    email: z.union([z.literal(""), z.email("Enter a valid email.")]).optional().nullable().transform((v) => v || null),
    phone: optText(20),
    address_line1: optText(160),
    address_line2: optText(160),
    city: optText(80),
    state_code: z.union([z.literal(""), z.string().refine((v) => !!STATE_NAME[v], "Pick a state.")]).optional().nullable().transform((v) => v || null),
    postal_code: optText(10).refine((v) => !v || /^[1-9][0-9]{5}$/.test(v), "PIN codes are 6 digits."),
  }),
  bank: z.object({
    upi_id: optText(80).refine((v) => !v || /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v), "UPI IDs look like name@bank."),
    bank_account_name: optText(120),
    bank_account_number: optText(20).refine((v) => !v || /^[0-9]{6,18}$/.test(v), "Account numbers are 6–18 digits."),
    bank_ifsc: upper(11).refine((v) => !v || /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v), "IFSC is 11 characters, like HDFC0001234."),
    bank_name: optText(120),
  }),
  branding: z.object({
    logo_url: z.union([z.literal(""), z.url("Enter a full URL starting with https://").refine((v) => v.startsWith("https://"), "Use an https:// link.")]).optional().nullable().transform((v) => v || null),
    brand_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #1f6feb."),
  }),
  preferences: z.object({
    invoice_prefix: z.string().trim().min(1, "Required.").max(12).regex(/^[A-Za-z0-9/\-_]+$/, "Letters, numbers, / - _ only."),
    next_invoice_number: z.number().int().min(1).max(9_999_999),
    quote_prefix: z.string().trim().min(1, "Required.").max(12).regex(/^[A-Za-z0-9/\-_]+$/, "Letters, numbers, / - _ only."),
    next_quote_number: z.number().int().min(1).max(9_999_999),
    default_due_days: z.number().int().min(0).max(365),
    default_notes: optText(2000),
    default_terms: optText(4000),
  }),
};
export type SettingsSection = keyof typeof sections;
export type SettingsInput<S extends SettingsSection> = z.input<(typeof sections)[S]>;

export async function saveSettings<S extends SettingsSection>(section: S, input: SettingsInput<S>): Promise<ActionResult> {
  const schema = sections[section];
  if (!schema) return { ok: false, error: "Unknown section." };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const { supabase, business } = await requireBusiness();
  const { error } = await supabase.from("businesses").update(parsed.data).eq("id", business.id);
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true };
}

const offsets = z.array(z.number().int().min(1).max(90)).max(5);
const reminderSchema = z.object({ enabled: z.boolean(), days_before_due: offsets, on_due: z.boolean(), days_after_due: offsets });

export async function saveReminders(input: z.input<typeof reminderSchema>): Promise<ActionResult> {
  const parsed = reminderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Reminders are 1–90 days, up to five on each side." };
  const { supabase, business } = await requireBusiness();
  const d = parsed.data;
  const row = { ...d, days_before_due: [...new Set(d.days_before_due)].sort((a, b) => a - b), days_after_due: [...new Set(d.days_after_due)].sort((a, b) => a - b), business_id: business.id, updated_at: new Date().toISOString() };
  const { error } = await supabase.from("reminder_settings").upsert(row, { onConflict: "business_id" });
  if (error) return { ok: false, error: dbError(error.message) };
  refresh();
  return { ok: true };
}

const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Enter your name.").max(80),
  job_title: optText(60),
  phone: optText(20).refine((v) => !v || /^\+?[0-9 ()-]{7,20}$/.test(v), "Enter a valid phone number."),
});
export type ProfileInput = z.input<typeof profileSchema>;

export async function updateProfile(input: ProfileInput): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const { supabase } = await requireBusiness();
  const { error } = await supabase.auth.updateUser({ data: parsed.data });
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true };
}

export async function changePassword(input: { current: string; password: string; confirm: string }): Promise<ActionResult> {
  if (!input.current) return { ok: false, error: "Enter your current password.", fieldErrors: { current: "Required." } };
  if (input.password.length < 8) return { ok: false, error: "Use at least 8 characters.", fieldErrors: { password: "Use at least 8 characters." } };
  if (input.password !== input.confirm) return { ok: false, error: "The passwords don't match.", fieldErrors: { confirm: "Doesn't match." } };
  const { supabase, user } = await requireBusiness();
  // Re-check the current password so an unattended session can't lock the owner out.
  const { error: authError } = await supabase.auth.signInWithPassword({ email: user.email!, password: input.current });
  if (authError) return { ok: false, error: "Your current password is incorrect.", fieldErrors: { current: "Incorrect password." } };
  const { error } = await supabase.auth.updateUser({ password: input.password });
  if (error) return { ok: false, error: error.message.includes("different from the old") ? "Choose a password you haven't used here before." : error.message };
  return { ok: true };
}

export async function signOutEverywhere(): Promise<ActionResult> {
  const { supabase } = await requireBusiness();
  const { error } = await supabase.auth.signOut({ scope: "global" });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
