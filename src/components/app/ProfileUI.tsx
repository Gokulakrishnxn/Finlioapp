"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import {
  changePassword,
  signOutEverywhere,
  updateProfile,
} from "@/app/app/settings/actions";
import { Dialog, Spinner, SubmitButton, TextField } from "./form";
import { Icon, type IconName } from "./icons";
import { toast } from "./toast";
import { btn } from "./ui";

/* ------------------------------------------------------------ Building blocks */
function Panel({
  id,
  icon,
  title,
  description,
  children,
  footer,
}: {
  id: string;
  icon: IconName;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-white"
    >
      <div className="flex items-start gap-3 px-5 pt-5 md:px-6 md:pt-6">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-cream text-black/70">
          <Icon name={icon} size={17} />
        </span>
        <div>
          <h2 className="text-[15px] font-semibold">{title}</h2>
          {description && (
            <p className="mt-0.5 text-[13px] text-black/55">{description}</p>
          )}
        </div>
      </div>
      <div className="px-5 pt-5 pb-5 md:px-6 md:pb-6">{children}</div>
      {footer && (
        <div className="flex items-center justify-end gap-2 border-t border-line bg-[#fbfaf9] px-5 py-3 md:px-6">
          {footer}
        </div>
      )}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 text-[13.5px]">
      <span className="text-black/55">{label}</span>
      <span className="min-w-0 text-right font-medium">{children}</span>
    </div>
  );
}

/* ------------------------------------------------------------ Personal details */
export function DetailsPanel({
  initial,
  email,
  verified,
}: {
  initial: { full_name: string; job_title: string; phone: string };
  email: string;
  verified: boolean;
}) {
  const [v, setV] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);
  const field = (k: keyof typeof v) => ({
    value: v[k],
    error: errors[k],
    onChange: (e: { target: { value: string } }) => {
      setV((x) => ({ ...x, [k]: e.target.value }));
      setErrors((x) => ({ ...x, [k]: "" }));
    },
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await updateProfile(v);
          if (!res.ok) {
            setErrors(res.fieldErrors ?? {});
            return toast(res.error, "error");
          }
          setSaved(v);
          toast("Profile updated");
        });
      }}
    >
      <Panel
        id="details"
        icon="user"
        title="Personal details"
        description="Your name appears in the app and on emails your team sends."
        footer={
          <>
            {dirty && (
              <button
                type="button"
                onClick={() => (setV(saved), setErrors({}))}
                className={btn("ghost")}
              >
                Discard
              </button>
            )}
            <SubmitButton pending={pending} disabled={!dirty}>
              Save changes
            </SubmitButton>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Full name"
            required
            autoComplete="name"
            {...field("full_name")}
          />
          <TextField
            label="Job title"
            hint="Optional"
            placeholder="Founder, Accountant…"
            {...field("job_title")}
          />
          <TextField
            label="Phone"
            hint="Optional"
            type="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            {...field("phone")}
          />
          <div>
            <TextField label="Email" value={email} readOnly disabled />
            <p className="mt-1.5 flex items-center gap-1 text-[12.5px] text-black/50">
              {verified ? (
                <>
                  <Icon name="check" size={13} className="text-[#22703d]" />{" "}
                  Verified · used to sign in
                </>
              ) : (
                "Not verified yet"
              )}
            </p>
          </div>
        </div>
      </Panel>
    </form>
  );
}

/* ------------------------------------------------------------ Password */
function strength(p: string) {
  if (!p) return { score: 0, label: "", color: "" };
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  const score = Math.min(4, Math.max(1, s - (p.length < 8 ? 1 : 0)));
  return [
    { score: 1, label: "Weak", color: "#b42318" },
    { score: 2, label: "Fair", color: "#d9622b" },
    { score: 3, label: "Good", color: "#9a7a00" },
    { score: 4, label: "Strong", color: "#22703d" },
  ][score - 1];
}

export function PasswordPanel() {
  const empty = { current: "", password: "", confirm: "" };
  const [v, setV] = useState(empty);
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const s = strength(v.password);
  const field = (k: keyof typeof v) => ({
    value: v[k],
    error: errors[k],
    type: show ? "text" : "password",
    onChange: (e: { target: { value: string } }) => {
      setV((x) => ({ ...x, [k]: e.target.value }));
      setErrors((x) => ({ ...x, [k]: "" }));
    },
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await changePassword(v);
          if (!res.ok) {
            setErrors(res.fieldErrors ?? {});
            return toast(res.error, "error");
          }
          setV(empty);
          toast("Password changed");
        });
      }}
    >
      <Panel
        id="password"
        icon="lock"
        title="Password"
        description="Use at least 8 characters. A longer phrase is stronger than a short, complex one."
        footer={
          <>
            <button
              type="button"
              onClick={() => setShow((x) => !x)}
              className={`${btn("ghost")} mr-auto`}
            >
              <Icon name="eye" size={15} /> {show ? "Hide" : "Show"} passwords
            </button>
            <SubmitButton
              pending={pending}
              disabled={!v.current || !v.password || !v.confirm}
            >
              Update password
            </SubmitButton>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Current password"
            autoComplete="current-password"
            {...field("current")}
            className="sm:col-span-2 sm:max-w-[calc(50%-8px)]"
          />
          <div>
            <TextField
              label="New password"
              autoComplete="new-password"
              {...field("password")}
            />
            {v.password && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex flex-1 gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="h-1 flex-1 rounded-full transition-colors"
                      style={{
                        background: i <= s.score ? s.color : "rgba(0,0,0,0.08)",
                      }}
                    />
                  ))}
                </div>
                <span
                  className="w-12 text-right text-[12px] font-medium"
                  style={{ color: s.color }}
                >
                  {s.label}
                </span>
              </div>
            )}
          </div>
          <TextField
            label="Confirm new password"
            autoComplete="new-password"
            {...field("confirm")}
          />
        </div>
      </Panel>
    </form>
  );
}

/* ------------------------------------------------------------ Sessions */
export function SessionsPanel({
  lastSignIn,
  device,
}: {
  lastSignIn: string;
  device: string;
}) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  return (
    <Panel
      id="sessions"
      icon="globe"
      title="Sessions"
      description="Where you're signed in to Finlio."
    >
      <div className="flex items-center gap-3 rounded-xl border border-line px-4 py-3">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f4ec] text-[#22703d]">
          <Icon name="globe" size={16} />
          <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#22a055]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[14px] font-medium">
            {device}{" "}
            <span className="whitespace-nowrap rounded-full bg-[#e8f4ec] px-2 py-px text-[11px] font-medium text-[#22703d]">
              This device
            </span>
          </div>
          <div className="text-[12.5px] text-black/50">
            Signed in {lastSignIn.replace(/, /, " · ")}
          </div>
        </div>
        <form action="/auth/signout" method="post">
          <button className={btn("secondary", "sm")}>
            <Icon name="logout" size={14} /> Sign out
          </button>
        </form>
      </div>
      <div className="mt-4 flex flex-col gap-3 rounded-xl bg-[#f8f7f5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-black/60">
          Lost a device or signed in on a shared computer? End every session at
          once.
        </p>
        <button
          type="button"
          onClick={() => setConfirm(true)}
          className={`${btn("danger", "sm")} shrink-0`}
        >
          Sign out everywhere
        </button>
      </div>
      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Sign out of all devices?"
        description="You'll be signed out here too, and need your password to sign back in."
      >
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className={btn("ghost")}
            onClick={() => setConfirm(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            className={btn("danger")}
            onClick={() =>
              start(async () => {
                const res = await signOutEverywhere();
                if (!res.ok) return toast(res.error, "error");
                router.push("/login");
              })
            }
          >
            {pending && <Spinner />}
            Sign out everywhere
          </button>
        </div>
      </Dialog>
    </Panel>
  );
}

export { Row as ProfileRow, Panel as ProfilePanel };
