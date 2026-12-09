import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon, type IconName } from "@/components/app/icons";
import { Badge, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  const { supabase, business: b, user } = await requireBusiness();
  const { data: r } = await supabase.from("reminder_settings").select("enabled").eq("business_id", b.id).maybeSingle();
  const checks = [!!b.gstin, !!b.address_line1 && !!b.state_code, !!(b.upi_id || b.bank_account_number), !!b.logo_url || b.brand_color !== "#000000"];
  const done = checks.filter(Boolean).length;

  const cards: { href: string; icon: IconName; title: string; body: string; status?: { ok: boolean; label: string } }[] = [
    { href: "/app/settings/business", icon: "building", title: "Business details", body: "Name, GSTIN, PAN and address on your invoices.", status: { ok: checks[0] && checks[1], label: checks[0] && checks[1] ? "Complete" : "Add GSTIN & address" } },
    { href: "/app/settings/bank", icon: "bank", title: "Bank & UPI", body: "Where customers send money for invoices.", status: { ok: checks[2], label: checks[2] ? (b.upi_id ? "UPI added" : "Bank added") : "Not set up" } },
    { href: "/app/settings/branding", icon: "palette", title: "Branding", body: "Logo and colour for invoices and payment pages.", status: { ok: checks[3], label: checks[3] ? "Customised" : "Default" } },
    { href: "/app/settings/preferences", icon: "sliders", title: "Preferences", body: `Numbering (${b.invoice_prefix}${String(b.next_invoice_number).padStart(4, "0")}), payment terms and default notes.` },
    { href: "/app/settings/reminders", icon: "bell", title: "Reminders", body: "Automatic emails before and after the due date.", status: { ok: !!r?.enabled, label: r?.enabled ? "On" : "Off" } },
    { href: "/app/settings/emails", icon: "mail", title: "Email log", body: "Every invoice, reminder and receipt sent from Finlio." },
    { href: "/app/settings/profile", icon: "user", title: "Profile", body: `Your name and password · ${user.email}` },
  ];

  return (
    <div className="animate-rise">
      <PageHeader title="Settings" description={b.name} />
      {done < checks.length && (
        <div className="mb-6 rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-semibold">Finish setting up your workspace</div>
              <div className="text-[13px] text-black/55">Complete details make invoices look professional and get you paid faster.</div>
            </div>
            <span className="tnum text-[13px] text-black/55">
              {done} of {checks.length}
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/[0.06]">
            <div className="h-full rounded-full bg-[#22703d] transition-all" style={{ width: `${(done / checks.length) * 100}%` }} />
          </div>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="group flex flex-col rounded-2xl border border-line bg-white p-5 transition-all hover:border-black/20 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)]">
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-black/75">
                <Icon name={c.icon} size={19} />
              </span>
              {c.status && <Badge tone={c.status.ok ? "green" : "amber"}>{c.status.label}</Badge>}
            </div>
            <div className="mt-4 flex items-center gap-1 text-[15px] font-semibold">
              {c.title}
              <Icon name="chevronRight" size={15} className="text-black/30 transition-transform group-hover:translate-x-0.5" />
            </div>
            <p className="mt-1 text-[13px] text-black/55">{c.body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
