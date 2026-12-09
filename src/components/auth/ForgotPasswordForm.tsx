"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Field, Spinner, isEmail } from "./Fields";
import { requestPasswordReset } from "@/app/(auth)/actions";

const RESEND_SECONDS = 30;

function BackToLogin() {
  return (
    <Link href="/login" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-muted transition-colors hover:text-black">
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Back to log in
    </Link>
  );
}

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function request(after: () => void) {
    setLoading(true);
    const res = await requestPasswordReset(email);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setWait(RESEND_SECONDS);
    after();
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) {
      setError("Enter the email you use for Finlio.");
      return;
    }
    request(() => setSent(true));
  }

  if (sent) {
    return (
      <div>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream">
          <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h18v12H3zM3 7l9 6 9-6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="mt-6 text-[34px] leading-[1.1] tracking-[-1px] md:text-[40px]">Check your email</h1>
        <p className="mt-3 text-[16px] leading-[1.5] text-muted">
          If an account exists for <span className="font-medium text-black">{email}</span>, you&apos;ll get a link to reset your password. It
          expires in 30 minutes.
        </p>

        <div className="mt-8 rounded-xl bg-cream px-4 py-4 text-[14px] leading-[1.5] text-muted">
          <div className="font-medium text-black">Didn&apos;t get it?</div>
          Check your spam folder, or make sure you entered the email you signed up with.
        </div>

        <button
          type="button"
          disabled={wait > 0 || loading}
          onClick={() => request(() => setResent(true))}
          className="btn btn-primary mt-6 w-full gap-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && <Spinner />}
          {loading ? "Sending…" : wait > 0 ? `Resend email in ${wait}s` : "Resend email"}
        </button>
        {resent && wait > 0 && (
          <p role="status" className="mt-3 text-center text-[13px] text-[#2f7a45]">
            We sent another link.
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <BackToLogin />
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setResent(false);
            }}
            className="text-[14px] font-medium underline-offset-4 hover:underline"
          >
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
        </svg>
      </span>
      <h1 className="mt-6 text-[34px] leading-[1.1] tracking-[-1px] md:text-[40px]">Forgot your password?</h1>
      <p className="mt-3 text-[16px] leading-[1.5] text-muted">Enter your email and we&apos;ll send you a link to set a new one.</p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(undefined);
          }}
          error={error}
        />
        <button type="submit" disabled={loading} className="btn btn-primary w-full gap-2 disabled:opacity-70">
          {loading && <Spinner />}
          {loading ? "Sending link…" : "Send reset link"}
        </button>
      </form>

      <div className="mt-6 flex justify-center">
        <BackToLogin />
      </div>
    </>
  );
}
