import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ScheduleControls } from "@/components/app/RecurringActions";
import { Badge, Card, LinkButton, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { date, money, todayIso } from "@/lib/format";
import { FREQ_LABEL } from "@/lib/recurring";
import { docStatus } from "@/lib/status";

export const metadata: Metadata = { title: "Recurring invoice" };

type Line = { description: string; quantity: number; unit: string; unit_price: number; tax_rate: number; amount: number };

export default function SchedulePage(props: PageProps<"/app/invoices/recurring/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Schedule params={props.params} />
    </Suspense>
  );
}

async function Schedule({ params }: { params: PageProps<"/app/invoices/recurring/[id]">["params"] }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, business } = await requireBusiness();
  const [{ data: s }, { data: invoices }] = await Promise.all([
    supabase.from("recurring_schedules").select("*, customer:customers!recurring_customer_tenant(id, name, email)").eq("id", id).eq("business_id", business.id).maybeSingle(),
    supabase
      .from("invoices")
      .select("id, number, status, kind, issue_date, due_date, total, amount_paid")
      .eq("business_id", business.id)
      .eq("recurring_schedule_id", id)
      .order("issue_date", { ascending: false })
      .limit(50),
  ]);
  if (!s) notFound();
  const lines = (s.line_items as Line[]) ?? [];
  const today = todayIso();
  const ended = !!s.end_date && s.next_run_date > s.end_date;
  const billed = (invoices ?? []).reduce((a, i) => a + i.total, 0);

  return (
    <div className="animate-rise">
      <PageHeader
        back={{ href: "/app/invoices/recurring", label: "Recurring" }}
        title={
          <span className="flex flex-wrap items-center gap-2.5">
            {s.name} {ended ? <Badge>Ended</Badge> : s.active ? <Badge tone="green">Active</Badge> : <Badge>Paused</Badge>}
          </span>
        }
        description={`${FREQ_LABEL[s.frequency]} · ${s.customer?.name ?? ""}`}
        actions={
          <>
            <LinkButton href={`/app/invoices/recurring/${s.id}/edit`} icon="edit">
              Edit
            </LinkButton>
            <ScheduleControls id={s.id} active={s.active} />
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card title="Each invoice contains" padded={false}>
            <table className="w-full text-[13.5px]">
              <thead>
                <tr className="border-b border-line text-left text-[12px] text-black/45">
                  <th className="px-5 py-2 font-medium">Item</th>
                  <th className="px-3 py-2 text-right font-medium">Qty</th>
                  <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">Rate</th>
                  <th className="px-5 py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {lines.map((l, i) => (
                  <tr key={i}>
                    <td className="px-5 py-2.5">
                      {l.description}
                      <span className="ml-1.5 text-[12px] text-black/40">GST {l.tax_rate}%</span>
                    </td>
                    <td className="tnum px-3 py-2.5 text-right text-black/60">
                      {l.quantity} {l.unit}
                    </td>
                    <td className="tnum hidden px-3 py-2.5 text-right text-black/60 sm:table-cell">{money(l.unit_price)}</td>
                    <td className="tnum px-5 py-2.5 text-right">{money(l.amount)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-line text-[13px]">
                <Tot k="Subtotal" v={s.subtotal - s.discount_total} />
                {s.igst > 0 ? <Tot k="IGST" v={s.igst} /> : (
                  <>
                    <Tot k="CGST" v={s.cgst} />
                    <Tot k="SGST" v={s.sgst} />
                  </>
                )}
                <tr className="text-[14.5px] font-semibold">
                  <td colSpan={3} className="px-5 pt-1 pb-4 text-right">Total</td>
                  <td className="tnum px-5 pt-1 pb-4 text-right">{money(s.total)}</td>
                </tr>
              </tfoot>
            </table>
          </Card>

          <Card title={`Invoices created (${invoices?.length ?? 0})`} padded={!invoices?.length}>
            {!invoices?.length ? (
              <p className="text-[13.5px] text-black/50">The first invoice will be created on {date(s.next_run_date)}.</p>
            ) : (
              <ul className="divide-y divide-line">
                {invoices.map((inv) => {
                  const st = docStatus(inv, today);
                  return (
                    <li key={inv.id}>
                      <Link href={`/app/invoices/${inv.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-[#fbfaf9]">
                        <span className="w-28 shrink-0 font-mono text-[13px]">{inv.number ?? "Draft"}</span>
                        <span className="flex-1 text-[13px] text-black/55">{date(inv.issue_date)}</span>
                        <Badge tone={st.tone}>{st.label}</Badge>
                        <span className="tnum w-24 text-right text-[14px] font-medium">{money(inv.total)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="text-[13px] text-black/55">Next invoice</div>
            <div className="mt-1 text-[22px] font-semibold tracking-[-0.01em]">{ended ? "Schedule ended" : s.active ? date(s.next_run_date) : "Paused"}</div>
            <div className="text-[12.5px] text-black/45">{s.auto_send ? `Emailed to ${s.customer?.email ?? "the customer"} automatically` : "Created as a draft for you to review"}</div>
          </Card>
          <Card title="Schedule">
            <dl className="space-y-3 text-[13.5px]">
              <Row k="Customer" v={s.customer ? <Link href={`/app/customers/${s.customer.id}`} className="underline-offset-2 hover:underline">{s.customer.name}</Link> : "—"} />
              <Row k="Repeats" v={FREQ_LABEL[s.frequency]} />
              <Row k="Started" v={date(s.start_date)} />
              <Row k="Ends" v={s.end_date ? date(s.end_date) : "Never"} />
              <Row k="Payment due" v={s.due_days === 0 ? "On receipt" : `${s.due_days} days after issue`} />
              <Row k="Last run" v={s.last_run_at ? date(s.last_run_at) : "Not yet"} />
              <Row k="Billed so far" v={money(billed)} />
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Tot({ k, v }: { k: string; v: number }) {
  return (
    <tr className="text-black/60">
      <td colSpan={3} className="px-5 pt-3 pb-0 text-right">{k}</td>
      <td className="tnum px-5 pt-3 pb-0 text-right">{money(v)}</td>
    </tr>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-black/50">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}
