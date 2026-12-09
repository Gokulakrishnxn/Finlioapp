"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { changePassword, saveReminders, saveSettings, updateProfile, type SettingsInput, type SettingsSection } from "@/app/app/settings/actions";
import { FormSection, SelectField, SubmitButton, TextArea, TextField, Toggle } from "./form";
import { Icon } from "./icons";
import { toast } from "./toast";
import { btn } from "./ui";
import { STATES, isGstin, stateFromGstin } from "@/lib/gst";

type Str = Record<string, string>;

/** Small form-state helper shared by every settings section. */
function useForm<T extends Str>(initial: T) {
  const [v, setV] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);
  const field = (k: keyof T & string) => ({
    value: v[k],
    error: errors[k],
    onChange: (e: { target: { value: string } }) => {
      setV((x) => ({ ...x, [k]: e.target.value }));
      setErrors((x) => ({ ...x, [k]: "" }));
    },
  });
  const run = (fn: () => Promise<{ ok: boolean; error?: string; fieldErrors?: Record<string, string> }>, msg = "Changes saved") =>
    start(async () => {
      const res = await fn();
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        return toast(res.error ?? "Something went wrong", "error");
      }
      setSaved(v);
      toast(msg);
    });
  return { v, setV, field, errors, pending, dirty, run, reset: () => (setV(saved), setErrors({})) };
}

function SaveRow({ pending, dirty, onReset, label = "Save changes" }: { pending: boolean; dirty: boolean; onReset: () => void; label?: string }) {
  return (
    <div className="flex items-center justify-end gap-2 pt-2">
      {dirty && (
        <button type="button" onClick={onReset} className={btn("ghost")}>
          Discard
        </button>
      )}
      <SubmitButton pending={pending} disabled={!dirty}>
        {label}
      </SubmitButton>
    </div>
  );
}

function section<S extends SettingsSection>(s: S, data: SettingsInput<S>) {
  return () => saveSettings(s, data);
}

const nul = (v: string | number | null | undefined) => (v == null ? "" : String(v));

/* ------------------------------------------------------------ Business */
export function BusinessForm({ b }: { b: Record<string, string | number | null> }) {
  const f = useForm({
    name: nul(b.name), legal_name: nul(b.legal_name), gstin: nul(b.gstin), pan: nul(b.pan), email: nul(b.email), phone: nul(b.phone),
    address_line1: nul(b.address_line1), address_line2: nul(b.address_line2), city: nul(b.city), state_code: nul(b.state_code), postal_code: nul(b.postal_code),
  });
  const gstState = isGstin(f.v.gstin) ? stateFromGstin(f.v.gstin) : null;
  function submit(e: FormEvent) {
    e.preventDefault();
    f.run(section("business", f.v));
  }
  return (
    <form onSubmit={submit} className="space-y-6">
      <FormSection title="Business" description="Shown at the top of every invoice and quote.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Display name" required {...f.field("name")} />
          <TextField label="Legal name" hint="If different" {...f.field("legal_name")} placeholder="Acme Studio Private Limited" />
          <TextField label="Email" type="email" {...f.field("email")} placeholder="billing@yourcompany.in" />
          <TextField label="Phone" type="tel" {...f.field("phone")} placeholder="+91 98765 43210" />
        </div>
      </FormSection>
      <FormSection title="Tax registration" description="Your GSTIN decides whether invoices charge CGST + SGST or IGST.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <TextField label="GSTIN" {...f.field("gstin")} placeholder="27ABCDE1234F1Z5" className="font-mono uppercase" maxLength={15} />
            {gstState && gstState !== f.v.state_code && (
              <button type="button" onClick={() => f.setV((x) => ({ ...x, state_code: gstState }))} className="mt-1.5 text-[12.5px] font-medium text-[#1f5fbf] hover:underline">
                Set state to match GSTIN
              </button>
            )}
          </div>
          <TextField label="PAN" {...f.field("pan")} placeholder="ABCDE1234F" maxLength={10} className="uppercase" />
        </div>
      </FormSection>
      <FormSection title="Address">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Address line 1" {...f.field("address_line1")} className="sm:col-span-2" />
          <TextField label="Address line 2" {...f.field("address_line2")} className="sm:col-span-2" />
          <TextField label="City" {...f.field("city")} />
          <TextField label="PIN code" inputMode="numeric" maxLength={6} {...f.field("postal_code")} />
          <SelectField label="State" {...f.field("state_code")} className="sm:col-span-2">
            <option value="">Select a state</option>
            {STATES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </SelectField>
        </div>
      </FormSection>
      <SaveRow pending={f.pending} dirty={f.dirty} onReset={f.reset} />
    </form>
  );
}

/* ------------------------------------------------------------ Bank & UPI */
export function BankForm({ b }: { b: Record<string, string | number | null> }) {
  const f = useForm({ upi_id: nul(b.upi_id), bank_account_name: nul(b.bank_account_name), bank_account_number: nul(b.bank_account_number), bank_ifsc: nul(b.bank_ifsc), bank_name: nul(b.bank_name) });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        f.run(section("bank", f.v));
      }}
      className="space-y-6"
    >
      <FormSection title="UPI" description="Printed on invoices with a QR code customers can scan from any UPI app.">
        <TextField label="UPI ID" {...f.field("upi_id")} placeholder="yourbusiness@hdfcbank" className="sm:max-w-sm" />
      </FormSection>
      <FormSection title="Bank account" description="For customers who prefer NEFT, RTGS or IMPS.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Account holder" {...f.field("bank_account_name")} />
          <TextField label="Bank name" {...f.field("bank_name")} placeholder="HDFC Bank" />
          <TextField label="Account number" inputMode="numeric" {...f.field("bank_account_number")} className="font-mono" />
          <TextField label="IFSC" maxLength={11} {...f.field("bank_ifsc")} placeholder="HDFC0001234" className="font-mono uppercase" />
        </div>
      </FormSection>
      <div className="flex items-start gap-2.5 rounded-xl bg-[#f8f7f5] px-4 py-3 text-[13px] text-black/60">
        <Icon name="lock" size={16} className="mt-px shrink-0" />
        Only people in your workspace can see these details. Customers see them on invoices you send.
      </div>
      <SaveRow pending={f.pending} dirty={f.dirty} onReset={f.reset} />
    </form>
  );
}

/* ------------------------------------------------------------ Branding */
const SWATCHES = ["#000000", "#3b281d", "#1f5fbf", "#0f766e", "#15803d", "#b45309", "#d9622b", "#be123c", "#7c3aed", "#475569"];

export function BrandingForm({ b }: { b: { name: string; logo_url: string | null; brand_color: string } }) {
  const f = useForm({ logo_url: nul(b.logo_url), brand_color: b.brand_color });
  const color = /^#[0-9a-fA-F]{6}$/.test(f.v.brand_color) ? f.v.brand_color : "#000000";
  const [logoOk, setLogoOk] = useState(true);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        f.run(section("branding", f.v));
      }}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
    >
      <div className="space-y-6">
        <FormSection title="Logo" description="A square or wide PNG/SVG works best. Paste a public https link.">
          <TextField label="Logo URL" {...f.field("logo_url")} onBlur={() => setLogoOk(true)} placeholder="https://yourcompany.in/logo.png" />
        </FormSection>
        <FormSection title="Brand colour" description="Used for headings and the pay button on invoices and payment pages.">
          <div className="flex flex-wrap gap-2">
            {SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                onClick={() => f.setV((x) => ({ ...x, brand_color: c }))}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-105 ${color.toLowerCase() === c ? "ring-2 ring-black ring-offset-2" : ""}`}
                style={{ background: c }}
              >
                {color.toLowerCase() === c && <Icon name="check" size={15} className="text-white" />}
              </button>
            ))}
          </div>
          <div className="mt-4 flex items-end gap-3">
            <label className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-[10px] border border-line" style={{ background: color }}>
              <input type="color" value={color} onChange={(e) => f.setV((x) => ({ ...x, brand_color: e.target.value }))} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Pick a custom colour" />
            </label>
            <TextField label="Hex" {...f.field("brand_color")} maxLength={7} className="w-36 font-mono" />
          </div>
        </FormSection>
        <SaveRow pending={f.pending} dirty={f.dirty} onReset={f.reset} />
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="text-[12px] font-medium tracking-wide text-black/45 uppercase">Preview</div>
        <div className="mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)]">
          <div className="h-1.5" style={{ background: color }} />
          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              {f.v.logo_url && logoOk ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.v.logo_url} alt="" onError={() => setLogoOk(false)} className="h-9 max-w-[140px] object-contain" />
              ) : (
                <span className="text-[15px] font-semibold">{b.name}</span>
              )}
              <span className="text-[20px] font-semibold tracking-[-0.02em]" style={{ color }}>
                Invoice
              </span>
            </div>
            <div className="mt-5 space-y-1.5">
              <div className="h-2 w-3/4 rounded bg-black/[0.06]" />
              <div className="h-2 w-1/2 rounded bg-black/[0.06]" />
              <div className="h-2 w-2/3 rounded bg-black/[0.06]" />
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-line pt-3 text-[13px]">
              <span className="text-black/55">Amount due</span>
              <span className="tnum font-semibold">₹24,780.00</span>
            </div>
            <div className="mt-4 flex h-10 items-center justify-center rounded-[10px] text-[14px] font-medium text-white" style={{ background: color }}>
              Pay now
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}

/* ------------------------------------------------------------ Preferences */
export function PreferencesForm({ b }: { b: { invoice_prefix: string; next_invoice_number: number; quote_prefix: string; next_quote_number: number; default_due_days: number; default_notes: string | null; default_terms: string | null } }) {
  const f = useForm({
    invoice_prefix: b.invoice_prefix,
    next_invoice_number: String(b.next_invoice_number),
    quote_prefix: b.quote_prefix,
    next_quote_number: String(b.next_quote_number),
    default_due_days: String(b.default_due_days),
    default_notes: nul(b.default_notes),
    default_terms: nul(b.default_terms),
  });
  const preview = (p: string, n: string) => `${p}${String(Number(n) || 1).padStart(4, "0")}`;
  const DUE = ["0", "7", "15", "30", "45", "60"];
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        f.run(
          section("preferences", {
            ...f.v,
            next_invoice_number: Number(f.v.next_invoice_number),
            next_quote_number: Number(f.v.next_quote_number),
            default_due_days: Number(f.v.default_due_days),
          }),
        );
      }}
      className="space-y-6"
    >
      <FormSection title="Numbering" description="Numbers are given when a document is sent, so drafts never leave gaps.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Invoice prefix" {...f.field("invoice_prefix")} className="font-mono" />
          <TextField label="Next invoice number" inputMode="numeric" {...f.field("next_invoice_number")} hint={preview(f.v.invoice_prefix, f.v.next_invoice_number)} />
          <TextField label="Quote prefix" {...f.field("quote_prefix")} className="font-mono" />
          <TextField label="Next quote number" inputMode="numeric" {...f.field("next_quote_number")} hint={preview(f.v.quote_prefix, f.v.next_quote_number)} />
        </div>
      </FormSection>
      <FormSection title="Payment terms" description="The default due date for new invoices. You can change it per invoice.">
        <SelectField label="Due" {...f.field("default_due_days")} className="sm:max-w-xs">
          {[...new Set([...DUE, f.v.default_due_days])].map((d) => (
            <option key={d} value={d}>
              {d === "0" ? "On receipt" : `${d} days after issue`}
            </option>
          ))}
        </SelectField>
      </FormSection>
      <FormSection title="Default text" description="Pre-filled on every new invoice and quote.">
        <div className="grid gap-4">
          <TextArea label="Notes" {...f.field("default_notes")} placeholder="Thank you for your business!" />
          <TextArea label="Terms & conditions" {...f.field("default_terms")} placeholder="Payment within the due date. Late payments attract 1.5% interest per month." rows={5} />
        </div>
      </FormSection>
      <SaveRow pending={f.pending} dirty={f.dirty} onReset={f.reset} />
    </form>
  );
}

/* ------------------------------------------------------------ Reminders */
type Rem = { enabled: boolean; days_before_due: number[]; on_due: boolean; days_after_due: number[] };

function DayChips({ value, onChange, options, suffix, disabled }: { value: number[]; onChange: (v: number[]) => void; options: number[]; suffix: string; disabled?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-2 ${disabled ? "pointer-events-none opacity-40" : ""}`}>
      {options.map((d) => {
        const on = value.includes(d);
        return (
          <button
            key={d}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== d) : [...value, d].sort((a, b) => a - b))}
            className={`rounded-full border px-3 py-1.5 text-[13px] transition-colors ${on ? "border-black bg-black text-white" : "border-line text-black/65 hover:border-black/30"}`}
          >
            {d} {d === 1 ? "day" : "days"} {suffix}
          </button>
        );
      })}
    </div>
  );
}

export function RemindersForm({ r }: { r: Rem }) {
  const [v, setV] = useState(r);
  const [saved, setSaved] = useState(r);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);
  const timeline = [...v.days_before_due.map((d) => ({ d: -d, label: `${d}d before` })), ...(v.on_due ? [{ d: 0, label: "Due date" }] : []), ...v.days_after_due.map((d) => ({ d, label: `${d}d after` }))].sort((a, b) => a.d - b.d);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await saveReminders(v);
          if (!res.ok) return toast(res.error, "error");
          setSaved(v);
          toast("Reminder settings saved");
        });
      }}
      className="space-y-6"
    >
      <FormSection title="Automatic reminders">
        <Toggle checked={v.enabled} onChange={(enabled) => setV((x) => ({ ...x, enabled }))} label="Email customers about unpaid invoices" description="Sent at 9 am to the customer's billing email. Paid and void invoices are skipped." />
      </FormSection>
      <FormSection title="Before the due date">
        <DayChips value={v.days_before_due} onChange={(days_before_due) => setV((x) => ({ ...x, days_before_due }))} options={[1, 3, 5, 7]} suffix="before" disabled={!v.enabled} />
      </FormSection>
      <FormSection title="On the due date">
        <div className={v.enabled ? "" : "pointer-events-none opacity-40"}>
          <Toggle checked={v.on_due} onChange={(on_due) => setV((x) => ({ ...x, on_due }))} label="Remind on the day it's due" />
        </div>
      </FormSection>
      <FormSection title="When overdue">
        <DayChips value={v.days_after_due} onChange={(days_after_due) => setV((x) => ({ ...x, days_after_due }))} options={[1, 3, 7, 14, 30]} suffix="after" disabled={!v.enabled} />
      </FormSection>

      {v.enabled && timeline.length > 0 && (
        <div className="rounded-2xl bg-[#f8f7f5] p-5">
          <div className="text-[13px] font-medium text-black/60">Your customer receives</div>
          <ol className="mt-4 flex items-start overflow-x-auto pb-1">
            {timeline.map((t, i) => (
              <li key={t.label} className="flex min-w-[84px] flex-1 flex-col items-center text-center">
                <div className="flex w-full items-center">
                  <span className={`h-px flex-1 ${i === 0 ? "bg-transparent" : "bg-black/15"}`} />
                  <span className={`h-3 w-3 shrink-0 rounded-full ${t.d === 0 ? "bg-[#d9622b]" : t.d > 0 ? "bg-[#b42318]" : "bg-black/60"}`} />
                  <span className={`h-px flex-1 ${i === timeline.length - 1 ? "bg-transparent" : "bg-black/15"}`} />
                </div>
                <span className="mt-2 text-[12px] text-black/60">{t.label}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <SaveRow pending={pending} dirty={dirty} onReset={() => setV(saved)} />
    </form>
  );
}

/* ------------------------------------------------------------ Profile */
export function ProfileForm({ name, email }: { name: string; email: string }) {
  const f = useForm({ full_name: name });
  const p = useForm({ password: "", confirm: "" });
  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          f.run(() => updateProfile(f.v), "Profile updated");
        }}
      >
        <FormSection title="Your details">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Full name" required {...f.field("full_name")} autoComplete="name" />
            <TextField label="Email" value={email} readOnly disabled hint="Used to sign in" />
          </div>
          <SaveRow pending={f.pending} dirty={f.dirty} onReset={f.reset} />
        </FormSection>
      </form>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          p.run(async () => {
            const res = await changePassword(p.v);
            if (res.ok) p.setV({ password: "", confirm: "" });
            return res;
          }, "Password changed");
        }}
      >
        <FormSection title="Password" description="At least 8 characters.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="New password" type="password" autoComplete="new-password" {...p.field("password")} />
            <TextField label="Confirm password" type="password" autoComplete="new-password" {...p.field("confirm")} />
          </div>
          <SaveRow pending={p.pending} dirty={!!p.v.password} onReset={p.reset} label="Change password" />
        </FormSection>
      </form>
    </div>
  );
}

export function SettingsCard({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-[760px]">{children}</div>;
}
