import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CollectionsChart from "@/components/app/CollectionsChart";
import { Icon } from "@/components/app/icons";
import { Avatar, Badge, Card, EmptyState, Kbd, LinkButton, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { addDays, date, money, todayIso } from "@/lib/format";
import { docStatus } from "@/lib/status";

export const metadata: Metadata = { title: "Overview" };

function Stat({ label, value, tone }: { label: string; value: number; tone?: "green" | "red" }) {
  return (
    <div className="min-w-0">
      <div className="text-[13px] text-black/55">{label}</div>
      <div className={`tnum mt-1 truncate text-[20px] font-semibold tracking-[-0.01em] ${tone === "green" ? "text-ok" : tone === "red" && value > 0 ? "text-bad" : ""}`}>{money(value)}</div>
    </div>
  );
}

export default function OverviewPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const { supabase, business } = await requireBusiness();
  const today = todayIso();
  const since30 = addDays(today, -30);
  const sixMonthsAgo = `${today.slice(0, 7)}-01`;
  const start = new Date(`${sixMonthsAgo}T00:00:00Z`);
  start.setUTCMonth(start.getUTCMonth() - 5);

  const [open, payments, recent, customers] = await Promise.all([
    supabase
      .from("invoice_overview")
      .select("id, number, customer_id, customer_name, amount_due, due_date, is_overdue")
      .eq("business_id", business.id)
      .eq("kind", "invoice")
      .in("status", ["sent", "partially_paid"]),
    supabase.from("payments").select("amount, paid_at").eq("business_id", business.id).eq("status", "succeeded").gte("paid_at", start.toISOString()),
    supabase
      .from("invoice_overview")
      .select("id, kind, number, status, customer_name, total, due_date, is_overdue, created_at")
      .eq("business_id", business.id)
      .eq("kind", "invoice")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("customers").select("id", { count: "exact", head: true }).eq("business_id", business.id),
  ]);

  const openRows = open.data ?? [];
  const openTotal = openRows.reduce((s, r) => s + (r.amount_due ?? 0), 0);
  const overdueTotal = openRows.filter((r) => r.is_overdue).reduce((s, r) => s + (r.amount_due ?? 0), 0);
  const pays = payments.data ?? [];
  const paid30 = pays.filter((p) => p.paid_at.slice(0, 10) >= since30).reduce((s, p) => s + p.amount, 0);

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(start);
    d.setUTCMonth(start.getUTCMonth() + i);
    const key = d.toISOString().slice(0, 7);
    return {
      month: key,
      label: d.toLocaleString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }),
      amount: pays.filter((p) => p.paid_at.slice(0, 7) === key).reduce((s, p) => s + p.amount, 0),
    };
  });

  // Outstanding per customer
  const byCustomer = new Map<string, { id: string; name: string; due: number; overdue: number; count: number }>();
  for (const r of openRows) {
    const c = byCustomer.get(r.customer_id!) ?? { id: r.customer_id!, name: r.customer_name ?? "", due: 0, overdue: 0, count: 0 };
    c.due += r.amount_due ?? 0;
    if (r.is_overdue) c.overdue += r.amount_due ?? 0;
    c.count += 1;
    byCustomer.set(c.id, c);
  }
  const outstanding = [...byCustomer.values()].sort((a, b) => b.due - a.due).slice(0, 8);

  const hasCustomers = (customers.count ?? 0) > 0;
  const recentRows = recent.data ?? [];
  const setup = [
    { done: !!(business.gstin && business.address_line1 && business.state_code), label: "Add your business details", hint: "Name, GSTIN and address for your invoices", href: "/app/settings/business" },
    { done: !!(business.upi_id || business.bank_account_number), label: "Add bank or UPI details", hint: "So customers know where to pay", href: "/app/settings/bank" },
    { done: hasCustomers, label: "Add your first customer", hint: "Company or individual", href: "/app/customers/new" },
    { done: recentRows.length > 0, label: "Create your first invoice", hint: "GST is calculated for you", href: "/app/invoices/new" },
  ];
  const setupLeft = setup.filter((s) => !s.done).length;

  return (
    <div className="animate-rise">
      <PageHeader
        title="Overview"
        actions={
          <LinkButton href="/app/invoices/new" variant="primary" icon="plus">
            New invoice
          </LinkButton>
        }
      />

      <Card className="mb-5">
        <div className="mb-3 text-[13px] text-black/55">Overview</div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Stat label="Open" value={openTotal} />
          <Stat label="Overdue" value={overdueTotal} tone="red" />
          <Stat label="Paid, 30 days" value={paid30} tone="green" />
        </div>
      </Card>

      {setupLeft > 0 && (
        <Card className="mb-5" title={`Get set up · ${setup.length - setupLeft} of ${setup.length} done`}>
          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-black/[0.06]">
            <div className="h-full rounded-full bg-gradient-to-r from-[#d65f28] to-[#f39a62] transition-[width] duration-700" style={{ width: `${((setup.length - setupLeft) / setup.length) * 100}%` }} />
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {setup.map((s) => (
              <li key={s.label}>
                <Link href={s.href} className={`group flex items-center gap-3 rounded-xl border p-3 transition-colors ${s.done ? "border-transparent bg-soft" : "border-line hover:border-black/25 hover:bg-hover"}`}>
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${s.done ? "bg-ok text-snow" : "border border-black/20"}`}>
                    {s.done && <Icon name="check" size={14} strokeWidth={2.2} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[14px] font-medium ${s.done ? "text-black/45 line-through" : ""}`}>{s.label}</span>
                    <span className="block truncate text-[12.5px] text-black/50">{s.hint}</span>
                  </span>
                  {!s.done && <Icon name="arrowRight" size={16} className="text-black/30 transition-transform group-hover:translate-x-0.5 group-hover:text-black" />}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {!hasCustomers ? (
        <EmptyState
          icon="customers"
          title="No customers yet"
          action={
            <LinkButton href="/app/customers/new" variant="primary" icon="plus">
              New customer
            </LinkButton>
          }
        >
          Once you create customers and send invoices, you&apos;ll see their outstanding amounts and payment history here.
        </EmptyState>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <Card title="Outstanding by customer" padded={false}>
            {outstanding.length === 0 ? (
              <p className="px-5 pt-2 pb-6 text-[14px] text-black/55">Nothing outstanding. Every sent invoice is paid. 🎉</p>
            ) : (
              <ul className="px-2 pt-2 pb-2">
                {outstanding.map((c) => (
                  <li key={c.id}>
                    <Link href={`/app/customers/${c.id}`} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-cream">
                      <Avatar name={c.name} size={32} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium">{c.name}</span>
                        <span className="block text-[12.5px] text-black/50">
                          {c.count} open invoice{c.count === 1 ? "" : "s"}
                          {c.overdue > 0 && <span className="text-bad"> · {money(c.overdue)} overdue</span>}
                        </span>
                      </span>
                      <span className="tnum text-[14px] font-medium">{money(c.due)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <CollectionsChart data={months} />
          </Card>
          <Card
            className="lg:col-span-2"
            title="Recent invoices"
            padded={false}
            action={
              <Link href="/app/invoices" className="text-[13px] text-black/55 hover:text-black">
                View all
              </Link>
            }
          >
            {recentRows.length === 0 ? (
              <div className="px-5 pt-2 pb-6 text-[14px] text-black/55">
                No invoices yet. Press <Kbd>C</Kbd> then <Kbd>I</Kbd> to create one.
              </div>
            ) : (
              <ul className="px-2 pt-2 pb-2">
                {recentRows.map((r) => {
                  const st = docStatus({ status: r.status!, kind: r.kind, is_overdue: r.is_overdue });
                  return (
                    <li key={r.id}>
                      <Link href={`/app/invoices/${r.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-0.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-cream sm:grid-cols-[110px_1fr_auto_auto]">
                        <span className="text-[13.5px] font-medium">{r.number ?? "Draft"}</span>
                        <span className="order-3 truncate text-[13.5px] text-black/60 sm:order-none">{r.customer_name}</span>
                        <span className="order-4 justify-self-end sm:order-none">
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </span>
                        <span className="tnum text-right text-[14px] font-medium sm:w-32">{money(r.total)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      )}
      <p className="mt-6 text-[12.5px] text-black/40">Updated {date(today)}</p>
    </div>
  );
}
