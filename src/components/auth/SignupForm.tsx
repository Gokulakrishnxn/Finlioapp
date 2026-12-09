"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { signUp } from "@/app/(auth)/actions";
import { Field, PasswordField, PasswordRules, SocialButtons, Spinner, isEmail, passwordOk } from "./Fields";


type Errors = Partial<Record<"name" | "email" | "company" | "password" | "terms" | "form", string>>;

export default function SignupForm() {
  const [form, setForm] = useState({ name: "", email: "", company: "", password: "", terms: false });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();

  const set = (k: keyof typeof form) => (v: string | boolean) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (!form.name.trim()) next.name = "Enter your full name.";
    if (!isEmail(form.email)) next.email = "Enter a valid work email.";
    if (!form.company.trim()) next.company = "Enter your company name.";
    if (!passwordOk(form.password)) next.password = "Your password doesn't meet all the requirements yet.";
    if (!form.terms) next.terms = "Please accept the terms to continue.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const res = await signUp({ name: form.name, email: form.email, company: form.company, password: form.password });
    if (!res.ok) {
      setLoading(false);
      setErrors({ form: res.error });
      return;
    }
    if (res.needsConfirmation) {
      setLoading(false);
      setDone(true);
    } else {
      router.push("/app");
    }
  }

  if (done) {
    return (
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cream">
          <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h18v12H3zM3 7l9 6 9-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="mt-6 text-[34px] leading-[1.1] tracking-[-1px]">Check your inbox</h1>
        <p className="mt-3 text-[16px] leading-[1.5] text-muted">
          We sent a confirmation link to <span className="font-medium text-black">{form.email}</span>. Open it to finish setting up {form.company}.
        </p>
        <button type="button" onClick={() => setDone(false)} className="mt-8 text-[14px] font-medium underline underline-offset-4">
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-[34px] leading-[1.1] tracking-[-1px] md:text-[40px]">Create your Finlio account</h1>
      <p className="mt-3 text-[16px] leading-[1.5] text-muted">Free to start. No credit card required.</p>

      <div className="mt-8">
        <SocialButtons />
      </div>

      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Full name" name="name" autoComplete="name" placeholder="Priya Sharma" value={form.name} onChange={(e) => set("name")(e.target.value)} error={errors.name} />
        <Field
          label="Work email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="priya@company.com"
          value={form.email}
          onChange={(e) => set("email")(e.target.value)}
          error={errors.email}
        />
        <Field
          label="Company name"
          name="company"
          autoComplete="organization"
          placeholder="Acme Studio"
          value={form.company}
          onChange={(e) => set("company")(e.target.value)}
          error={errors.company}
        />
        <div>
          <PasswordField
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={form.password}
            onChange={(e) => set("password")(e.target.value)}
            error={errors.password}
          />
          <PasswordRules password={form.password} />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-[1.45] text-muted">
            <input
              type="checkbox"
              checked={form.terms}
              onChange={(e) => set("terms")(e.target.checked)}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer accent-black"
            />
            <span>
              I agree to Finlio&apos;s{" "}
              <Link href="/#terms" className="text-black underline underline-offset-2">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/#privacy" className="text-black underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && <p className="mt-1.5 text-[13px] text-[#c0392b]">{errors.terms}</p>}
        </div>

        {errors.form && (
          <p role="alert" className="rounded-xl bg-[#fbeee6] px-4 py-3 text-[14px] text-[#b24f1f]">
            {errors.form}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn btn-primary w-full gap-2 disabled:opacity-70">
          {loading && <Spinner />}
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-black underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
