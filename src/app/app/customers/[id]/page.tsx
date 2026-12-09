import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CustomerActions from "@/components/app/CustomerActions";
import DocTable from "@/components/app/DocTable";
import { Avatar, Badge, Card, LinkButton, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { date, money } from "@/lib/format";
import { stateName } from "@/lib/gst";
import { METHOD_LABEL } from "@/lib/status";

export const metadata: Metadata = { title: "Customer" };

export default function CustomerPage(props: PageProps<"/app/customers/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Customer params={props.params} />
    </Suspense>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-[14px]">
      <dt className="text-black/50">{label}</dt>
      <dd className="min-w-0 text-right break-words">{children || <span className="text-black/30">—</span>}</dd>
    </div>
  );
}

async function Customer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, business } = await requireBusiness();
  const [{ data: c }, { data: docs }, { data: payments }] = await Promise.all([
    supabase.from("customers").select("*").eq("id", id).eq("business_id", business.id).maybeSingle(),
    supabase
      .from("invoice_overview")
      .select("id, kind, number, status, customer_name, issue_date, due_date, total, amount_due, is_overdue")
      .eq("business_id", business.id)
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
    supabase.from("payments").select("id, amount, method, paid_at, invoice_id, source").eq("business_id", business.id).eq("customer_id", id).order("paid_at", { ascending: false }).limit(20),
  ]);
  if (!c) notFound();

  const rows = docs ?? [];
  const invoices = rows.filter((r) => r.kind === "invoice");
  const open = invoices.filter((r) => r.status === "sent" || r.status === "partially_paid");
  const outstanding = open.reduce((s, r) => s + (r.amount_due ?? 0), 0);
  const overdue = open.filter((r) => r.is_overdue).reduce((s, r) => s + (r.amount_due ?? 0), 0);
  const paid = (payments ?? []).reduce((s, p) => s + p.amount, 0);

  return (
    <div className="animate-rise">
      <Link href="/app/customers" className="mb-3 inline-flex items-center gap-1 text-[13px] text-black/55 hover:text-black">
        ‹ Customers
      </Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={c.name} size={48} />
          <div className="min-w-0">
            <h1 className="truncate text-[24px] font-semibold tracking-[-0.02em] md:text-[28px]">{c.name}</h1>
            <div className="mt-0.5 flex items-center gap-2 text-[13.5px] text-black/55">
              {c.type === "company" ? "Company" : "Individual"}
              {c.archived && <Badge>Archived</Badge>}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <CustomerActions id={c.id} archived={c.archived} hasDocs={rows.length > 0} />
          <LinkButton href={`/app/customers/${c.id}/edit`} icon="edit">
            Edit
          </LinkButton>
          <LinkButton href={`/app/invoices/new?customer=${c.id}`} variant="primary" icon="plus">
            New invoice
          </LinkButton>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Outstanding", value: outstanding },
          { label: "Overdue", value: overdue, red: overdue > 0 },
          { label: "Paid to date", value: paid, green: true },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-white px-5 py-4">
            <div className="text-[13px] text-black/55">{s.label}</div>
            <div className={`tnum mt-1 text-[20px] font-semibold ${s.red ? "text-[#b42318]" : s.green && s.value ? "text-[#22703d]" : ""}`}>{money(s.value)}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-5">
          <div>
            <h2 className="mb-3 text-[15px] font-semibold">Invoices & quotes</h2>
            {rows.length ? (
              <DocTable rows={rows} showCustomer={false} />
            ) : (
              <p className="rounded-2xl bg-[#f8f7f5] px-5 py-8 text-center text-[14px] text-black/55">No invoices for {c.name} yet.</p>
            )}
          </div>
          {!!payments?.length && (
            <div>
              <h2 className="mb-3 text-[15px] font-semibold">Payments</h2>
              <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between px-5 py-3 text-[14px]">
                    <span>
                      {METHOD_LABEL[p.method]} <span className="text-black/45">· {date(p.paid_at)}</span>
                    </span>
                    <span className="tnum font-medium text-[#22703d]">+{money(p.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <Card title="Details">
          <dl className="-mt-1 divide-y divide-line">
            <Row label="Contact">{c.contact_name}</Row>
            <Row label="Email">{c.email}</Row>
            <Row label="Phone">{c.phone}</Row>
            <Row label="GSTIN">{c.gstin && <span className="font-mono text-[13px]">{c.gstin}</span>}</Row>
            <Row label="Address">{[c.address_line1, c.address_line2, [c.city, c.postal_code].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</Row>
            <Row label="State">{stateName(c.state_code)}</Row>
          </dl>
          {c.notes && <p className="mt-3 rounded-xl bg-cream px-3 py-2.5 text-[13.5px] whitespace-pre-line text-black/70">{c.notes}</p>}
        </Card>
      </div>
    </div>
  );
}
