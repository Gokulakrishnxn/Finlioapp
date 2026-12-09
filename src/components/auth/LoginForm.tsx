"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Field, PasswordField, SocialButtons, Spinner, isEmail } from "./Fields";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!isEmail(email)) next.email = "Enter the email you signed up with.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    // TODO: connect to the real auth API (and use `remember`). For now this only simulates the request.
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setErrors({ form: "Login isn't connected to a server yet – this page is a design preview." });
    }, 900);
  }

  return (
    <>
      <h1 className="text-[34px] leading-[1.1] tracking-[-1px] md:text-[40px]">Welcome back</h1>
      <p className="mt-3 text-[16px] leading-[1.5] text-muted">Log in to your Finlio account.</p>

      <div className="mt-8">
        <SocialButtons />
      </div>

      <form onSubmit={submit} noValidate className="space-y-5">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((x) => ({ ...x, email: undefined, form: undefined }));
          }}
          error={errors.email}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((x) => ({ ...x, password: undefined, form: undefined }));
          }}
          error={errors.password}
          hint={
            <Link href="/forgot-password" className="text-[13px] text-muted underline-offset-4 hover:text-black hover:underline">
              Forgot password?
            </Link>
          }
        />

        <label className="flex cursor-pointer items-center gap-3 text-[14px] text-muted">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-[18px] w-[18px] cursor-pointer accent-black"
          />
          Keep me logged in for 30 days
        </label>

        {errors.form && (
          <p role="alert" className="rounded-xl bg-cream px-4 py-3 text-[14px] text-muted">
            {errors.form}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn btn-primary w-full gap-2 disabled:opacity-70">
          {loading && <Spinner />}
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-muted">
        New to Finlio?{" "}
        <Link href="/signup" className="font-medium text-black underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
