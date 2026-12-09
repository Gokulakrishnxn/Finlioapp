"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: true; needsConfirmation?: boolean } | { ok: false; error: string };

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Only allow same-site relative redirects. */
function safeNext(next: unknown) {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
}

function friendly(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don't match. Try again or reset your password.";
  if (m.includes("email not confirmed")) return "Confirm your email first – open the link we sent you.";
  if (m.includes("already registered")) return "An account with this email already exists. Log in instead.";
  if (m.includes("rate limit")) return "Too many attempts. Wait a minute and try again.";
  if (m.includes("same_password") || m.includes("different from the old")) return "Choose a password you haven't used before.";
  return message;
}

const signUpSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email(),
  company: z.string().trim().min(1).max(120),
  password: z.string().min(8).max(72),
});

export async function signUp(input: z.input<typeof signUpSchema>): Promise<Result> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields and try again." };
  const { name, email, company, password } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name, company },
      emailRedirectTo: `${await origin()}/auth/confirm?next=/app`,
    },
  });
  if (error) return { ok: false, error: friendly(error.message) };
  // Supabase returns a user with no identities when the email is already taken (to avoid leaking it).
  if (data.user && data.user.identities?.length === 0) {
    return { ok: false, error: "An account with this email already exists. Log in instead." };
  }
  return { ok: true, needsConfirmation: !data.session };
}

export async function signIn(input: { email: string; password: string; next?: string }): Promise<Result & { next?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: input.email.trim(), password: input.password });
  if (error) return { ok: false, error: friendly(error.message) };
  return { ok: true, next: safeNext(input.next) };
}

export async function requestPasswordReset(email: string): Promise<Result> {
  if (!z.email().safeParse(email.trim()).success) return { ok: false, error: "Enter the email you use for Finlio." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${await origin()}/auth/confirm?next=/reset-password`,
  });
  // Don't reveal whether the account exists; only surface rate limiting.
  if (error && error.message.toLowerCase().includes("rate limit")) return { ok: false, error: friendly(error.message) };
  return { ok: true };
}

export async function updatePassword(password: string): Promise<Result> {
  if (password.length < 8 || password.length > 72) return { ok: false, error: "Use 8 to 72 characters." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, error: "This reset link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: friendly(error.message) };
  await supabase.auth.signOut({ scope: "others" });
  return { ok: true };
}
