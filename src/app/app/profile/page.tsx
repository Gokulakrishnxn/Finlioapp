import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon, type IconName } from "@/components/app/icons";
import { Badge, Card, LinkButton, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { date, dateTime, money, moneyShort, todayIso } from "@/lib/format";
import { docStatus } from "@/lib/status";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Profile />
    </Suspense>
  );
}

const ROLE = { owner: "Owner", admin: "Admin", member: "Member" } as const;
const ACT_ICON: Record<string, { icon: IconName; tone: string }> = {
  created: { icon: "plus", tone: "bg-cream text-black/70" },
  sent: { icon: "send", tone: "bg-info-soft text-info" },
  viewed: { icon: "eye", tone: "bg-violet-soft text-violet" },
  payment: { icon: "check", tone: "bg-ok-soft text-ok" },
  accepted: { icon: "check", tone: "bg-ok-soft text-ok" },
  declined: { icon: "close", tone: "bg-bad-soft text-bad" },
  reminder: { icon: "bell", tone: "bg-warn-soft text-warn" },
  voided: { icon: "trash", tone: "bg-black/[0.05] text-black/50" },
  converted: { icon: "invoice", tone: "bg-cream text-black/70" },
};

function monthKey(iso: string) {
  return iso.slice(0, 7);
}

async function Profile() {
  const { supabase, user, business, role } = await requireBusiness();
  const meta = user.user_metadata ?? {};
  const name = (meta.full_name as string | undefined) || user.email!.split("@")[0]!;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  const accent = business.brand_color && business.brand_color !== "#000000" ? business.brand_color : "#e8743d";
  const today = todayIso();

  const { data: docs } = await supabase
    .from("invoice_overview")
    .select("id, kind, number, status, issue_date, due_date, total, amount_paid, amount_due, is_overdue, customer_name, created_at")
    .eq("business_id", business.id)
    .eq("created_by", user.id)
    .order("created_at", { ascending: false })
    .limit(500);
  const all = docs ?? [];
  const ids = all.slice(0, 100).map((d) => d.id!);
  const { data: acts } = ids.length
    ? await supabase.from("activity").select("id, type, message, created_at, invoice_id").eq("business_id", business.id).in("invoice_id", ids).order("created_at", { ascending: false }).limit(12)
    : { data: [] as { id: string; type: string; message: string; created_at: string; invoice_id: string | null }[] };
  const numberOf = new Map(all.map((d) => [d.id, d]));

  const invoices = all.filter((d) => d.kind === "invoice" && d.status !== "draft" && d.status !== "void");
  const quotes = all.filter((d) => d.kind === "quote");
  const invoiced = invoices.reduce((a, d) => a + (d.total ?? 0), 0);
  const collected = invoices.reduce((a, d) => a + (d.amount_paid ?? 0), 0);
  const outstanding = invoices.reduce((a, d) => a + (d.amount_due ?? 0), 0);
  const overdue = invoices.filter((d) => d.is_overdue).length;
  const won = quotes.filter((q) => q.status === "accepted" || q.status === "converted").length;
  const decided = won + quotes.filter((q) => q.status === "declined").length;

  // Last six months of invoicing, oldest first.
  const months: { key: string; label: string; total: number }[] = [];
  const now = new Date(`${today}T00:00:00Z`);
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push({ key: d.toISOString().slice(0, 7), label: d.toLocaleString("en-IN", { month: "short", timeZone: "UTC" }), total: 0 });
  }
  for (const d of invoices) {
    const m = months.find((x) => x.key === monthKey(d.issue_date ?? ""));
    if (m) m.total += d.total ?? 0;
  }
  const peak = Math.max(...months.map((m) => m.total), 1);
  const thisMonth = months[5].total;
  const lastMonth = months[4].total;
  const change = lastMonth ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100) : null;

  const STATS = [
    { label: "Invoiced", value: moneyShort(invoiced), sub: `${invoices.length} invoices`, icon: "invoice" as IconName },
    { label: "Collected", value: moneyShort(collected), sub: invoiced ? `${Math.round((collected / invoiced) * 100)}% of invoiced` : "Nothing yet", icon: "wallet" as IconName },
    { label: "Outstanding", value: moneyShort(outstanding), sub: overdue ? `${overdue} overdue` : "Nothing overdue", icon: "clock" as IconName, warn: overdue > 0 },
    { label: "Quote win rate", value: decided ? `${Math.round((won / decided) * 100)}%` : "—", sub: `${quotes.length} quotes sent`, icon: "quote" as IconName },
  ];

  return (
    <div className="animate-rise mx-auto max-w-[1120px]">
      {/* Cover + identity */}
      <section className="relative overflow-hidden rounded-3xl border border-line bg-white">
        <div className="relative h-36 md:h-44" style={{ background: `linear-gradient(115deg, ${accent} 0%, ${accent}e6 40%, #d9622b 130%)` }}>
          <svg className="absolute inset-0 h-full w-full opacity-[0.14]" aria-hidden="true">
            <defs>
              <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M28 0H0V28" fill="none" stroke="#fff" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
          <div className="absolute -right-16 -bottom-24 h-64 w-64 rounded-full bg-snow/10 blur-2xl" />
          <div className="absolute top-4 right-4 flex gap-2">
            <LinkButton href="/app/settings/profile" size="sm" icon="edit" className="bg-ink/25 text-snow ring-snow/25 backdrop-blur hover:bg-ink/40">
              Edit profile
            </LinkButton>
          </div>
        </div>
        <div className="px-5 pb-6 md:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:gap-6">
            <span
              className="relative z-10 -mt-14 flex h-28 w-28 shrink-0 items-center justify-center rounded-[28px] border-[5px] border-white text-[38px] font-semibold tracking-[-0.02em] text-snow shadow-[0_14px_30px_-12px_rgba(0,0,0,0.45)] md:-mt-16 md:h-32 md:w-32 md:text-[44px]"
              style={{ background: `linear-gradient(145deg, ${accent}, #0c0b0a)` }}
            >
              {initials}
            </span>
            <div className="min-w-0 flex-1 md:pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em] md:text-[30px]">{name}</h1>
                <Badge tone="brown">{ROLE[role as keyof typeof ROLE] ?? role}</Badge>
              </div>
              <p className="mt-1 text-[14.5px] text-black/60">
                {meta.job_title ? (
                  <>
                    {meta.job_title as string} at <span className="font-medium text-black/80">{business.name}</span>
                  </>
                ) : (
                  business.name
                )}
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-black/55">
                <li className="flex items-center gap-1.5">
                  <Icon name="mail" size={14} /> {user.email}
                </li>
                {meta.phone && (
                  <li className="flex items-center gap-1.5">
                    <Icon name="user" size={14} /> {meta.phone as string}
                  </li>
                )}
                {business.city && (
                  <li className="flex items-center gap-1.5">
                    <Icon name="building" size={14} /> {business.city}
                  </li>
                )}
                <li className="flex items-center gap-1.5">
                  <Icon name="calendar" size={14} /> Joined {date(user.created_at).replace(/^\d+\s/, "")}
                </li>
              </ul>
            </div>
            <div className="flex gap-2 md:pb-1">
              <LinkButton href="/app/invoices/new" variant="primary" icon="plus">
                New invoice
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-white p-4 md:p-5">
            <div className="flex items-center justify-between text-[13px] text-black/55">
              {s.label}
              <Icon name={s.icon} size={16} className="text-black/30" />
            </div>
            <div className="tnum mt-2 text-[22px] font-semibold tracking-[-0.02em] md:text-[26px]">{s.value}</div>
            <div className={`mt-0.5 text-[12.5px] ${s.warn ? "font-medium text-bad" : "text-black/45"}`}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          {/* Chart */}
          <Card
            title="Your invoicing, last 6 months"
            action={
              change !== null && (
                <span className={`text-[12.5px] font-medium ${change >= 0 ? "text-ok" : "text-bad"}`}>
                  {change >= 0 ? "▲" : "▼"} {Math.abs(change)}% vs last month
                </span>
              )
            }
          >
            <div className="tnum text-[13px] text-black/50">
              This month <span className="ml-1 text-[15px] font-semibold text-black">{money(thisMonth)}</span>
            </div>
            <div className="mt-5 grid h-44 grid-cols-6 items-end gap-3 md:gap-5">
              {months.map((m, i) => (
                <div key={m.key} className="group flex h-full flex-col items-center justify-end gap-2">
                  <span className="tnum text-[11px] text-black/45 opacity-0 transition-opacity group-hover:opacity-100">{m.total ? moneyShort(m.total) : ""}</span>
                  <div
                    className="w-full max-w-[48px] rounded-t-lg transition-all"
                    style={{ height: `${Math.max(3, (m.total / peak) * 100)}%`, background: i === 5 ? `linear-gradient(180deg, ${accent}, ${accent}aa)` : "color-mix(in oklab, var(--color-black) 12%, transparent)" }}
                    title={money(m.total)}
                  />
                  <span className={`text-[12px] ${i === 5 ? "font-medium text-black" : "text-black/45"}`}>{m.label}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent documents */}
          <Card title="Recently created by you" padded={all.length === 0} action={all.length > 0 && <Link href="/app/invoices" className="text-[13px] text-black/55 hover:text-black">View all</Link>}>
            {all.length === 0 ? (
              <div className="py-4 text-center">
                <p className="text-[13.5px] text-black/50">Invoices and quotes you create show up here.</p>
                <LinkButton href="/app/invoices/new" variant="primary" icon="plus" className="mt-3">
                  Create your first invoice
                </LinkButton>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {all.slice(0, 6).map((d) => {
                  const st = docStatus({ status: d.status!, kind: d.kind, is_overdue: d.is_overdue }, today);
                  return (
                    <li key={d.id}>
                      <Link href={`/app/${d.kind === "quote" ? "quotes" : "invoices"}/${d.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-hover">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-black/65">
                          <Icon name={d.kind === "quote" ? "quote" : "invoice"} size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[14px] font-medium">{d.customer_name}</div>
                          <div className="truncate text-[12.5px] text-black/50">
                            <span className="font-mono">{d.number ?? "Draft"}</span> · {date(d.issue_date)}
                          </div>
                        </div>
                        <Badge tone={st.tone}>{st.label}</Badge>
                        <span className="tnum hidden w-28 text-right text-[14px] font-medium sm:block">{money(d.total)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          {/* Activity */}
          <Card title="Activity">
            {!acts?.length ? (
              <p className="text-[13.5px] text-black/50">When customers view, accept or pay your documents, you&apos;ll see it here.</p>
            ) : (
              <ol className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px before:bg-line">
                {acts.map((a) => {
                  const k = ACT_ICON[a.type] ?? { icon: "info" as IconName, tone: "bg-cream text-black/60" };
                  const doc = a.invoice_id ? numberOf.get(a.invoice_id) : undefined;
                  return (
                    <li key={a.id} className="relative flex gap-3">
                      <span className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white ${k.tone}`}>
                        <Icon name={k.icon} size={14} />
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <div className="text-[13.5px] leading-snug">{a.message}</div>
                        <div className="mt-0.5 text-[12px] text-black/45">
                          {doc && (
                            <Link href={`/app/${doc.kind === "quote" ? "quotes" : "invoices"}/${doc.id}`} className="font-mono hover:underline">
                              {doc.number ?? "Draft"}
                            </Link>
                          )}
                          {doc && " · "}
                          {dateTime(a.created_at)}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>

          {/* About */}
          <Card title="About">
            <dl className="space-y-3 text-[13.5px]">
              {[
                ["Workspace", business.name],
                ["Role", ROLE[role as keyof typeof ROLE] ?? role],
                ["Email", user.email],
                ["Last sign-in", user.last_sign_in_at ? dateTime(user.last_sign_in_at) : "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-black/50">{k}</dt>
                  <dd className="min-w-0 truncate text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 grid gap-1 border-t border-line pt-3">
              {[
                { href: "/app/settings/profile", label: "Edit profile & password", icon: "user" as IconName },
                { href: "/app/settings/business", label: "Business details", icon: "building" as IconName },
                { href: "/app/settings", label: "All settings", icon: "settings" as IconName },
              ].map((l) => (
                <Link key={l.href} href={l.href} className="-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-2 text-[13.5px] text-black/70 hover:bg-cream hover:text-black">
                  <Icon name={l.icon} size={15} /> <span className="flex-1">{l.label}</span>
                  <Icon name="chevronRight" size={14} className="text-black/30" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
