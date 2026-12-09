import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RunNowButton } from "@/components/app/RecurringActions";
import { Icon } from "@/components/app/icons";
import { Badge, Card, EmptyState, LinkButton, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { date, money } from "@/lib/format";
import { FREQ_LABEL } from "@/lib/recurring";

export const metadata: Metadata = { title: "Recurring invoices" };

export default function RecurringPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Recurring />
    </Suspense>
  );
}

const MONTHLY = { weekly: 52 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 } as const;

async function Recurring() {
  const { supabase, business } = await requireBusiness();
  const { data } = await supabase
    .from("recurring_schedules")
    .select("id, name, frequency, next_run_date, end_date, total, active, auto_send, last_run_at, customer:customers!recurring_customer_tenant(name)")
    .eq("business_id", business.id)
    .order("active", { ascending: false })
    .order("next_run_date");
  const list = data ?? [];

  if (list.length === 0) {
    return (
      <div className="animate-rise">
        <PageHeader title="Recurring invoices" />
        <EmptyState
          icon="recurring"
          title="Bill retainers on autopilot"
          action={
            <LinkButton href="/app/invoices/recurring/new" variant="primary" icon="plus">
              New recurring invoice
            </LinkButton>
          }
        >
          Set it once and Finlio creates the invoice every week, month, quarter or year, and can email it to your customer for you.
        </EmptyState>
      </div>
    );
  }

  const active = list.filter((s) => s.active);
  const mrr = active.reduce((a, s) => a + s.total * MONTHLY[s.frequency], 0);
  const next = active[0];

  return (
    <div className="animate-rise">
      <PageHeader
        title="Recurring invoices"
        description="Schedules run every morning. Invoices are created on their run date."
        actions={
          <>
            <RunNowButton />
            <LinkButton href="/app/invoices/recurring/new" variant="primary" icon="plus">
              New schedule
            </LinkButton>
          </>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <div className="text-[13px] text-black/55">Active schedules</div>
          <div className="tnum mt-1 text-[26px] font-semibold tracking-[-0.02em]">{active.length}</div>
          <div className="text-[12.5px] text-black/45">{list.length - active.length} paused</div>
        </Card>
        <Card>
          <div className="text-[13px] text-black/55">Billed per month</div>
          <div className="tnum mt-1 text-[26px] font-semibold tracking-[-0.02em]">{money(Math.round(mrr))}</div>
          <div className="text-[12.5px] text-black/45">Across active schedules</div>
        </Card>
        <Card>
          <div className="text-[13px] text-black/55">Next invoice</div>
          <div className="mt-1 text-[20px] font-semibold tracking-[-0.01em]">{next ? date(next.next_run_date) : "—"}</div>
          <div className="truncate text-[12.5px] text-black/45">{next ? `${next.customer?.name} · ${money(next.total)}` : "No active schedules"}</div>
        </Card>
      </div>

      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {list.map((s) => (
          <li key={s.id}>
            <Link href={`/app/invoices/recurring/${s.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#fbfaf9] md:px-5">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${s.active ? "bg-cream text-black/70" : "bg-black/[0.04] text-black/35"}`}>
                <Icon name={s.active ? "recurring" : "pause"} size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[14px] font-medium">{s.name}</span>
                  {!s.active && <Badge>Paused</Badge>}
                  {s.active && s.auto_send && <Badge tone="blue">Auto-send</Badge>}
                </div>
                <div className="truncate text-[13px] text-black/50">
                  {s.customer?.name} · {FREQ_LABEL[s.frequency]}
                </div>
              </div>
              <div className="hidden w-36 text-right sm:block">
                <div className="text-[13px] text-black/70">{s.active ? date(s.next_run_date) : "—"}</div>
                <div className="text-[12px] text-black/45">next invoice</div>
              </div>
              <div className="tnum w-28 text-right text-[14px] font-medium">{money(s.total)}</div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
