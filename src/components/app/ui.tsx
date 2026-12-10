import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import type { Tone } from "@/lib/status";

/* ---------- Buttons ---------- */
const BTN = {
  base: "inline-flex select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] font-medium transition-[background,color,box-shadow,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  size: { sm: "h-8 px-3 text-[13px]", md: "h-9 px-3.5 text-[14px]", lg: "h-11 px-5 text-[15px]" },
  variant: {
    primary: "bg-black text-white hover:bg-black/90 shadow-[0_1px_0_rgba(255,255,255,0.5)_inset,0_6px_16px_-8px_rgba(243,239,234,0.35)]",
    secondary: "bg-white text-black ring-1 ring-inset ring-line hover:bg-cream hover:ring-black/15",
    ghost: "text-black/70 hover:bg-cream hover:text-black",
    danger: "bg-white text-bad ring-1 ring-inset ring-bad-ring hover:bg-bad-soft",
  },
};
export type ButtonVariant = keyof typeof BTN.variant;
export function btn(variant: ButtonVariant = "secondary", size: keyof typeof BTN.size = "md", extra = "") {
  return `${BTN.base} ${BTN.size[size]} ${BTN.variant[variant]} ${extra}`;
}

export function LinkButton({ href, variant = "secondary", size = "md", icon, children, className = "", ...rest }: Omit<ComponentProps<typeof Link>, "className"> & { variant?: ButtonVariant; size?: keyof typeof BTN.size; icon?: IconName; className?: string }) {
  return (
    <Link href={href} className={btn(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </Link>
  );
}

export function Kbd({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <kbd className={`ml-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] px-1 font-sans text-[11px] font-medium ${dark ? "bg-white/15 text-white" : "bg-black/[0.06] text-black/55"}`}>
      {children}
    </kbd>
  );
}

/* ---------- Layout ---------- */
export function PageHeader({ title, description, actions, back }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6 md:mb-8">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1 text-[13px] text-black/55 transition-colors hover:text-black">
          <Icon name="chevronLeft" size={14} />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-semibold tracking-[-0.02em] text-[26px] leading-tight md:text-[30px]">{title}</h1>
          {description && <p className="mt-1.5 text-[14px] text-black/55">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Card({ children, className = "", title, action, padded = true }: { children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode; padded?: boolean }) {
  return (
    <section className={`surface rounded-2xl border border-line bg-white ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-1">
          {title && <h2 className="text-[14px] font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function EmptyState({ icon, title, children, action }: { icon: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-soft px-6 py-14 text-center md:py-20">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-accent shadow-[0_8px_24px_-10px_rgba(232,116,61,0.45)]">
        <Icon name={icon} size={20} />
      </span>
      <h2 className="mt-4 text-[16px] font-semibold">{title}</h2>
      {children && <p className="mt-2 max-w-[380px] text-[14px] leading-[1.55] text-black/55">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ---------- Status ---------- */
const TONE: Record<Tone, string> = {
  gray: "bg-black/[0.05] text-black/60",
  blue: "bg-info-soft text-info",
  green: "bg-ok-soft text-ok",
  amber: "bg-warn-soft text-warn",
  red: "bg-bad-soft text-bad",
  brown: "bg-cream text-espresso",
};
export function Badge({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-[12px] font-medium whitespace-nowrap ${TONE[tone]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {children}
    </span>
  );
}

/* ---------- Forms (uncontrolled-friendly, server-safe) ---------- */
export const inputCls =
  "h-10 w-full min-w-0 rounded-[10px] border border-line bg-soft px-3 text-[14px] text-black placeholder:text-black/30 transition-[border,box-shadow,background] outline-none hover:border-black/20 focus:border-accent/70 focus:bg-white focus:shadow-[0_0_0_3px_var(--focus)] disabled:bg-cream disabled:text-black/50 aria-[invalid=true]:border-bad";

export function Label({ children, htmlFor, required, hint }: { children: ReactNode; htmlFor?: string; required?: boolean; hint?: ReactNode }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-black/80">
        {children}
        {required && <span className="text-bad"> *</span>}
      </label>
      {hint && <span className="text-[12px] text-black/45">{hint}</span>}
    </div>
  );
}

export function FieldError({ children }: { children?: ReactNode }) {
  return children ? <p className="mt-1.5 text-[12.5px] text-bad">{children}</p> : null;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-black/[0.055] ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-3 h-4 w-72" />
      <Skeleton className="mt-8 h-28 w-full rounded-2xl" />
      <Skeleton className="mt-4 h-64 w-full rounded-2xl" />
    </div>
  );
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-cream font-semibold text-espresso"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}
