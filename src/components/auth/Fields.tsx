"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

/** Labelled text input with an optional error message and a right-side slot. */
export function Field({
  label,
  error,
  hint,
  right,
  ...input
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: ReactNode; right?: ReactNode }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[14px] font-medium tracking-[-0.2px]">
          {label}
        </label>
        {hint}
      </div>
      <div className="relative mt-2">
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`h-12 w-full rounded-xl border bg-white px-4 text-[15px] outline-none transition-[border-color,box-shadow] placeholder:text-subtle focus:border-black focus:shadow-[0_0_0_3px_rgba(0,0,0,0.08)] ${
            error ? "border-[#c0392b]" : "border-line"
          } ${right ? "pr-16" : ""}`}
          {...input}
        />
        {right && <div className="absolute inset-y-0 right-2 flex items-center">{right}</div>}
      </div>
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-[13px] text-[#c0392b]">
          {error}
        </p>
      )}
    </div>
  );
}

/** Password input with a Show/Hide toggle. */
export function PasswordField(props: Omit<Parameters<typeof Field>[0], "type" | "right">) {
  const [show, setShow] = useState(false);
  return (
    <Field
      {...props}
      type={show ? "text" : "password"}
      right={
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-cream hover:text-black"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? "Hide" : "Show"}
        </button>
      }
    />
  );
}

const PROVIDERS = [
  {
    name: "Google",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z" />
        <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3a7.2 7.2 0 0 1-10.7-3.8h-4v3.1A12 12 0 0 0 12 24Z" />
        <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
        <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z" />
      </svg>
    ),
  },
  {
    name: "Microsoft",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#F25022" d="M1 1h10.5v10.5H1z" />
        <path fill="#7FBA00" d="M12.5 1H23v10.5H12.5z" />
        <path fill="#00A4EF" d="M1 12.5h10.5V23H1z" />
        <path fill="#FFB900" d="M12.5 12.5H23V23H12.5z" />
      </svg>
    ),
  },
];

/** Google and Microsoft sign-in buttons followed by an "or" divider. Not wired to a provider yet. */
export function SocialButtons() {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        {PROVIDERS.map((p) => (
          <button
            key={p.name}
            type="button"
            className="flex h-12 items-center justify-center gap-2.5 rounded-xl border border-line bg-white text-[15px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-cream"
          >
            {p.icon}
            {p.name}
          </button>
        ))}
      </div>
      <div className="my-6 flex items-center gap-4 text-[13px] text-subtle">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>
    </>
  );
}

export function Spinner() {
  return <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

const RULES: [string, (p: string) => boolean][] = [
  ["At least 8 characters", (p) => p.length >= 8],
  ["One number", (p) => /\d/.test(p)],
  ["One uppercase letter", (p) => /[A-Z]/.test(p)],
];

export const passwordOk = (p: string) => RULES.every(([, ok]) => ok(p));

/** Live checklist of password requirements; each turns green once met. */
export function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">
      {RULES.map(([label, ok]) => {
        const met = ok(password);
        return (
          <li key={label} className={`flex items-center gap-1.5 transition-colors ${met ? "text-[#2f7a45]" : "text-subtle"}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              {met ? (
                <path d="M5 12.5 10 17l9-10" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <circle cx="12" cy="12" r="4" fill="currentColor" />
              )}
            </svg>
            {label}
          </li>
        );
      })}
    </ul>
  );
}
