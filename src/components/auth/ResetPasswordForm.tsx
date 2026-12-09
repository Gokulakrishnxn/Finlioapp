"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { PasswordField, PasswordRules, Spinner, passwordOk } from "./Fields";
import { updatePassword } from "@/app/(auth)/actions";

function Badge({ children, tone = "cream" }: { children: ReactNode; tone?: "cream" | "green" | "red" }) {
  const bg = { cream: "bg-cream", green: "bg-[#ecf5ee] text-[#2f7a45]", red: "bg-[#fbeee6] text-[#b24f1f]" }[tone];
  return <span className={`flex h-14 w-14 items-center justify-center rounded-full ${bg}`}>{children}</span>;
}

function Glyph({ d }: { d: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const KEY = "M14.5 9.5a3.5 3.5 0 1 1-1-2.5M13.5 7 21 14.5V18h-3v-2h-2v-2l-2.5-2.5";
const CHECK = "M5 12.5 10 17l9-10";
const CLOCK = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2";

/** Loading placeholder shown while the recovery session is checked. */
export function ResetPasswordSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-14 w-14 rounded-full bg-cream" />
      <div className="mt-6 h-10 w-3/4 rounded-lg bg-cream" />
      <div className="mt-4 h-4 w-full rounded bg-cream" />
      <div className="mt-10 h-12 rounded-xl bg-cream" />
      <div className="mt-5 h-12 rounded-xl bg-cream" />
      <div className="mt-6 h-[50px] rounded-full bg-cream" />
    </div>
  );
}

/** `canReset` is true when the email link signed the user into a recovery session. */
export default function ResetPasswordForm({ canReset }: { canReset: boolean }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  // Without a recovery session nothing can be reset: treat the link as invalid or expired.
  if (!canReset) {
    return (
      <div>
        <Badge tone="red">
          <Glyph d={CLOCK} />
        </Badge>
        <h1 className="mt-6 text-[34px] leading-[1.1] tracking-[-1px] md:text-[40px]">This link has expired</h1>
        <p className="mt-3 text-[16px] leading-[1.5] text-muted">
          Reset links work once and expire after 30 minutes. Request a new one and we&apos;ll email it to you straight away.
        </p>
        <Link href="/forgot-password" className="btn btn-primary mt-8 w-full">
          Request a new link
        </Link>
        <p className="mt-6 text-center text-[14px] text-muted">
          Remembered it?{" "}
          <Link href="/login" className="font-medium text-black underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div>
        <Badge tone="green">
          <Glyph d={CHECK} />
        </Badge>
        <h1 className="mt-6 text-[34px] leading-[1.1] tracking-[-1px] md:text-[40px]">Password updated</h1>
        <p className="mt-3 text-[16px] leading-[1.5] text-muted">
          Your new password is set. For your security, we&apos;ve logged you out on your other devices.
        </p>
        <Link href="/app" className="btn btn-primary mt-8 w-full">
          Go to dashboard
        </Link>
      </div>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!passwordOk(password)) next.password = "Your password doesn't meet all the requirements yet.";
    if (!confirm) next.confirm = "Enter your new password again.";
    else if (confirm !== password) next.confirm = "The passwords don't match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const res = await updatePassword(password);
    setLoading(false);
    if (res.ok) setDone(true);
    else setErrors({ form: res.error });
  }

  const matches = confirm.length > 0 && confirm === password;

  return (
    <>
      <Badge>
        <Glyph d={KEY} />
      </Badge>
      <h1 className="mt-6 text-[34px] leading-[1.1] tracking-[-1px] md:text-[40px]">Set a new password</h1>
      <p className="mt-3 text-[16px] leading-[1.5] text-muted">Choose a strong password you don&apos;t use anywhere else.</p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <div>
          <PasswordField
            label="New password"
            name="password"
            autoComplete="new-password"
            autoFocus
            placeholder="Create a new password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((x) => ({ ...x, password: undefined }));
            }}
            error={errors.password}
          />
          <PasswordRules password={password} />
        </div>
        <div>
          <PasswordField
            label="Confirm new password"
            name="confirm"
            autoComplete="new-password"
            placeholder="Enter it again"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value);
              setErrors((x) => ({ ...x, confirm: undefined }));
            }}
            error={errors.confirm}
          />
          {matches && !errors.confirm && <p className="mt-1.5 text-[13px] text-[#2f7a45]">Passwords match</p>}
        </div>

        {errors.form && (
          <p role="alert" className="rounded-xl bg-[#fbeee6] px-4 py-3 text-[14px] text-[#b24f1f]">
            {errors.form}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn btn-primary w-full gap-2 disabled:opacity-70">
          {loading && <Spinner />}
          {loading ? "Updating password…" : "Update password"}
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link href="/login" className="text-[14px] font-medium text-muted transition-colors hover:text-black">
          Cancel and go back to log in
        </Link>
      </div>
    </>
  );
}
