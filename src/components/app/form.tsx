"use client";

import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { Icon } from "./icons";
import { FieldError, Label, btn, inputCls } from "./ui";

type Base = { label?: ReactNode; error?: string; hint?: ReactNode; required?: boolean; className?: string };

export function TextField({ label, error, hint, required, className = "", prefix, ...rest }: Base & ComponentProps<"input"> & { prefix?: ReactNode }) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={id} required={required} hint={hint}>
          {label}
        </Label>
      )}
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[14px] text-black/45">{prefix}</span>}
        <input id={id} aria-invalid={!!error} className={`${inputCls} ${prefix ? "pl-7" : ""}`} {...rest} />
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
}

export function SelectField({ label, error, hint, required, className = "", children, ...rest }: Base & ComponentProps<"select">) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={id} required={required} hint={hint}>
          {label}
        </Label>
      )}
      <div className="relative">
        <select id={id} aria-invalid={!!error} className={`${inputCls} appearance-none pr-9`} {...rest}>
          {children}
        </select>
        <Icon name="chevronDown" size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-black/45" />
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
}

export function TextArea({ label, error, hint, required, className = "", ...rest }: Base & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={id} required={required} hint={hint}>
          {label}
        </Label>
      )}
      <textarea id={id} aria-invalid={!!error} className={`${inputCls} h-auto min-h-[84px] resize-y py-2.5 leading-[1.5]`} {...rest} />
      <FieldError>{error}</FieldError>
    </div>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; description?: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="block text-[14px] font-medium">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] text-black/55">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition-colors duration-200 ${checked ? "bg-accent shadow-[0_0_12px_-2px_rgba(232,116,61,0.6)]" : "bg-black/15"}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-snow shadow transition-transform duration-200 ${checked ? "translate-x-4" : ""}`} />
      </button>
    </label>
  );
}

/** Two big choice cards, like "Company / Individual". */
export function ChoiceCards<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon: Parameters<typeof Icon>[0]["name"] }[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5" role="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`flex flex-col items-center gap-1.5 rounded-xl border py-4 text-[14px] font-medium transition-all ${on ? "border-accent/70 bg-white shadow-[0_0_0_3px_var(--focus)]" : "border-line bg-soft text-black/60 hover:border-black/20"}`}
          >
            <Icon name={o.icon} size={20} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options, size = "md" }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; size?: "sm" | "md" }) {
  return (
    <div className="inline-flex rounded-[10px] bg-black/[0.05] p-0.5" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={`rounded-[8px] font-medium transition-all ${size === "sm" ? "px-2.5 py-1 text-[12.5px]" : "px-3 py-1.5 text-[13.5px]"} ${o.value === value ? "bg-cream text-black shadow-[0_1px_2px_rgba(0,0,0,0.3)] ring-1 ring-line" : "text-black/55 hover:text-black"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function FormSection({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 md:p-6">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {description && <p className="mt-1 text-[13px] text-black/55">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Sticky action bar at the bottom of long forms (Cancel · secondary · primary). */
export function StickyBar({ children, left }: { children: ReactNode; left?: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-30 -mx-4 mt-6 border-t border-line bg-canvas/80 px-4 py-3 backdrop-blur-xl md:-mx-8 md:px-8 lg:-mx-10 lg:px-10">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-2">
        <div className="min-w-0">{left}</div>
        <div className="flex items-center gap-2">{children}</div>
      </div>
    </div>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} />;
}

export function SubmitButton({ pending, children, variant = "primary", ...rest }: ComponentProps<"button"> & { pending?: boolean; variant?: "primary" | "secondary" | "danger" }) {
  return (
    <button type="submit" disabled={pending || rest.disabled} className={btn(variant)} {...rest}>
      {pending && <Spinner />}
      {children}
    </button>
  );
}

export function Dialog({ open, onClose, title, description, children, width = 460 }: { open: boolean; onClose: () => void; title: string; description?: ReactNode; children: ReactNode; width?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>("input,select,textarea,button")?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-4">
      <div className="animate-fade absolute inset-0 bg-ink/60 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-lenis-prevent
        className="animate-rise surface relative max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-line bg-white p-5 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.35)] sm:rounded-2xl sm:p-6"
        style={{ maxWidth: width }}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[17px] font-semibold">{title}</h2>
            {description && <p className="mt-1 text-[13.5px] text-black/55">{description}</p>}
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="-m-1 rounded-lg p-1 text-black/45 hover:bg-cream hover:text-black">
            <Icon name="close" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
