import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/app/icons";
import { Card, EmptyState, LinkButton, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { date, money, todayIso } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/status";

export const metadata: Metadata = { title: "Payments" };

const TABS = [
  { key: "all", label: "All" },
  { key: "invoices", label: "Invoices" },
  { key: "links", label: "Payment links" },
  { key: "manual", label: "Recorded manually" },
] as const;

export default function PaymentsPage(props: PageProps<"/app/payments">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Payments searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Payments({ searchParams }: { searchParams: PageProps<"/app/payments">["searchParams"] }) {
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.tab)?.key ?? "all";
  const { supabase, business } = await requireBusiness();

  let query = supabase
    .from("payments")
    .select("id, amount, method, source, status, paid_at, payer_name, note, gateway_ref, customer:customers!payments_customer_tenant(id, name), invoice:invoices!payments_invoice_tenant(id, number), link:payment_links!payments_link_tenant(id, title)")
    .eq("business_id", business.id)
    .order("paid_at", { ascending: false })
    .limit(200);
  if (tab === "invoices") query = query.not("invoice_id", "is", null);
  if (tab === "links") query = query.not("payment_link_id", "is", null);
  if (tab === "manual") query = query.eq("source", "manual");

  const monthStart = `${todayIso().slice(0, 8)}01`;
  const [{ data: rows }, { data: month }, { count: total }] = await Promise.all([
    query,
    supabase.from("payments").select("amount, method").eq("business_id", business.id).eq("status", "succeeded").gte("paid_at", `${monthStart}T00:00:00+05:30`),
    supabase.from("payments").select("id", { count: "exact", head: true }).eq("business_id", business.id),
  ]);

  if (!total) {
    return (
      <div className="animate-rise">
        <PageHeader title="Payments" />
        <EmptyState
          icon="payments"
          title="No payments yet"
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <LinkButton href="/app/invoices/new" variant="primary" icon="plus">
                New invoice
              </LinkButton>
              <LinkButton href="/app/payments/links/new" icon="link">
                Create payment link
              </LinkButton>
            </div>
          }
        >
          Payments appear here when customers pay an invoice or a payment link online, or when you record a payment by hand.
        </EmptyState>
      </div>
    );
  }

  const m = month ?? [];
  const received = m.reduce((s, p) => s + p.amount, 0);
  const byMethod = Object.entries(
    m.reduce<Record<string, number>>((acc, p) => {
      acc[p.method] = (acc[p.method] ?? 0) + p.amount;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const list = rows ?? [];

  return (
    <div className="animate-rise">
      <PageHeader
        title="Payments"
        description="Every rupee you've received, from invoices, payment links and manual entries."
        actions={
          <LinkButton href="/app/payments/links/new" variant="primary" icon="link">
            New payment link
          </LinkButton>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-[1fr_1fr_1.4fr]">
        <Card>
          <div className="text-[13px] text-black/55">Received this month</div>
          <div className="tnum mt-1 text-[26px] font-semibold tracking-[-0.02em]">{money(received)}</div>
        </Card>
        <Card>
          <div className="text-[13px] text-black/55">Payments this month</div>
          <div className="tnum mt-1 text-[26px] font-semibold tracking-[-0.02em]">{m.length}</div>
          <div className="text-[12.5px] text-black/45">{m.length ? `${money(Math.round(received / m.length))} on average` : "None yet this month"}</div>
        </Card>
        <Card>
          <div className="text-[13px] text-black/55">By method, this month</div>
          {byMethod.length === 0 ? (
            <p className="mt-2 text-[13px] text-black/45">Nothing received yet this month.</p>
          ) : (
            <>
              <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-black/[0.06]">
                {byMethod.map(([k, v], i) => (
                  <span key={k} style={{ width: `${(v / received) * 100}%`, background: ["#3b281d", "#d9622b", "#9a7a60", "#c9b59c", "#6e5640"][i % 5] }} />
                ))}
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-black/60">
                {byMethod.map(([k, v], i) => (
                  <li key={k} className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: ["#3b281d", "#d9622b", "#9a7a60", "#c9b59c", "#6e5640"][i % 5] }} />
                    {METHOD_LABEL[k as keyof typeof METHOD_LABEL]} <span className="tnum text-black/45">{Math.round((v / received) * 100)}%</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === "all" ? "/app/payments" : `/app/payments?tab=${t.key}`}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] transition-colors ${tab === t.key ? "bg-black font-medium text-white" : "text-black/60 hover:bg-cream"}`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="rounded-2xl bg-[#f8f7f5] px-5 py-10 text-center text-[14px] text-black/55">No payments in this view.</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {list.map((p) => {
            const href = p.invoice ? `/app/invoices/${p.invoice.id}` : p.link ? `/app/payments/links/${p.link.id}` : p.customer ? `/app/customers/${p.customer.id}` : null;
            const inner = (
              <>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e8f4ec] text-[#22703d]">
                  <Icon name={p.method === "upi" ? "upi" : p.method === "card" ? "card" : p.method === "netbanking" || p.method === "bank_transfer" ? "bank" : "wallet"} size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-medium">{p.customer?.name ?? p.payer_name ?? "Customer"}</div>
                  <div className="truncate text-[13px] text-black/50">
                    {p.invoice ? `Invoice ${p.invoice.number}` : p.link ? `Link · ${p.link.title}` : p.note || "Payment"} · {METHOD_LABEL[p.method]}
                    {p.source === "simulated" && <span className="ml-1.5 rounded bg-[#fdf3e1] px-1 py-px text-[11px] text-[#9a5b06]">test</span>}
                  </div>
                </div>
                <div className="hidden w-28 text-right text-[13px] text-black/50 sm:block">{date(p.paid_at)}</div>
                <div className="tnum w-28 text-right text-[14px] font-medium text-[#22703d]">+{money(p.amount)}</div>
              </>
            );
            return (
              <li key={p.id}>
                {href ? (
                  <Link href={href} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#fbfaf9] md:px-5">
                    {inner}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-3 md:px-5">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
