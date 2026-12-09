import Link from "next/link";
import { notFound } from "next/navigation";
import DocActions from "./DocActions";
import DocTable from "./DocTable";
import DocumentEditor, { type EditorLine } from "./DocumentEditor";
import InvoicePaper from "./InvoicePaper";
import SearchInput from "./SearchInput";
import { Icon } from "./icons";
import { Badge, Card, EmptyState, Kbd, LinkButton, PageHeader } from "./ui";
import { requireBusiness } from "@/lib/dal";
import { date, dateTime, money } from "@/lib/format";
import { docStatus, METHOD_LABEL } from "@/lib/status";

type Kind = "invoice" | "quote";
type SP = Promise<Record<string, string | string[] | undefined>>;
const word = (k: Kind) => (k === "quote" ? "quote" : "invoice");
const base = (k: Kind) => (k === "quote" ? "/app/quotes" : "/app/invoices");

const TABS: Record<Kind, { key: string; label: string }[]> = {
  invoice: [
    { key: "all", label: "All" },
    { key: "draft", label: "Drafts" },
    { key: "open", label: "Open" },
    { key: "overdue", label: "Overdue" },
    { key: "paid", label: "Paid" },
    { key: "void", label: "Void" },
  ],
  quote: [
    { key: "all", label: "All" },
    { key: "draft", label: "Drafts" },
    { key: "sent", label: "Sent" },
    { key: "accepted", label: "Accepted" },
    { key: "declined", label: "Declined" },
    { key: "converted", label: "Invoiced" },
  ],
};

/* ---------------------------------------------------------------- List */
export async function DocList({ kind, searchParams }: { kind: Kind; searchParams: SP }) {
  const sp = await searchParams;
  const tab = typeof sp.status === "string" ? sp.status : "all";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const { supabase, business } = await requireBusiness();

  let query = supabase
    .from("invoice_overview")
    .select("id, kind, number, status, customer_name, issue_date, due_date, total, amount_due, is_overdue")
    .eq("business_id", business.id)
    .eq("kind", kind)
    .order("created_at", { ascending: false })
    .limit(200);
  if (tab === "open") query = query.in("status", ["sent", "partially_paid"]).eq("is_overdue", false);
  else if (tab === "overdue") query = query.eq("is_overdue", true);
  else if (tab !== "all") query = query.eq("status", tab as "draft");
  if (q) {
    const like = `%${q.replace(/[%_,()]/g, " ")}%`;
    query = query.or(`number.ilike.${like},customer_name.ilike.${like}`);
  }
  const [{ data: rows }, { count }] = await Promise.all([query, supabase.from("invoices").select("id", { count: "exact", head: true }).eq("business_id", business.id).eq("kind", kind)]);

  const title = kind === "quote" ? "Quotes" : "Invoices";
  const newBtn = (
    <LinkButton href={`${base(kind)}/new`} variant="primary" icon="plus">
      New {word(kind)}
    </LinkButton>
  );

  if (!count) {
    return (
      <div className="animate-rise">
        <PageHeader title={title} />
        <EmptyState
          icon={kind === "quote" ? "quote" : "invoice"}
          title={`No ${word(kind)}s yet`}
          action={
            <LinkButton href={`${base(kind)}/new`} variant="primary" icon="plus">
              New {word(kind)} <Kbd dark>{kind === "quote" ? "Q" : "I"}</Kbd>
            </LinkButton>
          }
        >
          {kind === "quote" ? "Create quotes, accept them online, and convert them into invoices." : "Create and send GST invoices your customers can pay online."}
        </EmptyState>
      </div>
    );
  }

  const list = rows ?? [];
  const sum = list.reduce((s, r) => s + (r.status === "void" ? 0 : (r.total ?? 0)), 0);
  return (
    <div className="animate-rise">
      <PageHeader title={title} actions={newBtn} />
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
          {TABS[kind].map((t) => (
            <Link
              key={t.key}
              href={t.key === "all" ? base(kind) : `${base(kind)}?status=${t.key}`}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] transition-colors ${tab === t.key ? "bg-black font-medium text-white" : "text-black/60 hover:bg-cream"}`}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <SearchInput placeholder={`Search ${word(kind)}s`} />
      </div>
      {list.length ? (
        <>
          <DocTable rows={list} />
          <p className="mt-3 text-right text-[13px] text-black/50">
            {list.length} {word(kind)}
            {list.length === 1 ? "" : "s"} · <span className="tnum font-medium text-black">{money(sum)}</span>
          </p>
        </>
      ) : (
        <p className="rounded-2xl bg-[#f8f7f5] px-5 py-10 text-center text-[14px] text-black/55">{q ? `Nothing matches “${q}”.` : `No ${word(kind)}s here.`}</p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Editor data */
export async function editorData() {
  const { supabase, business } = await requireBusiness();
  const [{ data: customers }, { data: products }] = await Promise.all([
    supabase.from("customers").select("id, name, state_code, email").eq("business_id", business.id).eq("archived", false).order("name"),
    supabase.from("items").select("id, name, description, hsn_sac, unit, unit_price, tax_rate").eq("business_id", business.id).eq("archived", false).order("name"),
  ]);
  return { supabase, business, customers: customers ?? [], products: products ?? [] };
}

export async function DocNew({ kind, searchParams }: { kind: Kind; searchParams: SP }) {
  const sp = await searchParams;
  const { business, customers, products } = await editorData();
  const preset = typeof sp.customer === "string" ? sp.customer : undefined;
  return (
    <div className="animate-rise">
      <PageHeader title={`New ${word(kind)}`} back={{ href: base(kind), label: kind === "quote" ? "Quotes" : "Invoices" }} />
      {!business.upi_id && !business.bank_account_number && kind === "invoice" && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-[#fdf3e1] px-4 py-3 text-[13.5px] text-[#7a4805]">
          <Icon name="alert" size={17} className="mt-px" />
          <span>
            Add your bank account or UPI ID in{" "}
            <Link href="/app/settings/bank" className="font-medium underline underline-offset-2">
              Settings
            </Link>{" "}
            so it prints on your invoices. You can save drafts at any time.
          </span>
        </div>
      )}
      <DocumentEditor
        mode={kind}
        business={business}
        customers={customers}
        products={products}
        initial={preset ? { customer_id: preset, place_of_supply: customers.find((c) => c.id === preset)?.state_code ?? null } : undefined}
      />
    </div>
  );
}

export async function DocEdit({ kind, params }: { kind: Kind; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, business, customers, products } = await editorData();
  const [{ data: doc }, { data: items }] = await Promise.all([
    supabase.from("invoices").select("*").eq("id", id).eq("business_id", business.id).eq("kind", kind).maybeSingle(),
    supabase.from("invoice_items").select("*").eq("invoice_id", id).eq("business_id", business.id).order("position"),
  ]);
  if (!doc) notFound();
  if (doc.status !== "draft") {
    return (
      <div className="animate-rise">
        <PageHeader title={`Edit ${word(kind)}`} back={{ href: `${base(kind)}/${id}`, label: doc.number ?? "Back" }} />
        <EmptyState icon="info" title="This document has been sent" action={<LinkButton href={`${base(kind)}/${id}`}>Back to {word(kind)}</LinkButton>}>
          Sent documents can&apos;t be edited, so your records stay consistent. Void it and duplicate it to make changes.
        </EmptyState>
      </div>
    );
  }
  return (
    <div className="animate-rise">
      <PageHeader title={`Edit draft ${word(kind)}`} back={{ href: `${base(kind)}/${id}`, label: "Draft" }} />
      <DocumentEditor mode={kind} id={id} business={business} customers={customers} products={products} initial={{ ...doc, items: (items ?? []) as EditorLine[] }} />
    </div>
  );
}

/* ---------------------------------------------------------------- Detail */
export async function DocDetail({ kind, params }: { kind: Kind; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, business } = await requireBusiness();
  const [{ data: doc }, { data: items }, { data: activity }, { data: payments }] = await Promise.all([
    supabase.from("invoice_overview").select("*").eq("id", id).eq("business_id", business.id).maybeSingle(),
    supabase.from("invoice_items").select("*").eq("invoice_id", id).eq("business_id", business.id).order("position"),
    supabase.from("activity").select("id, type, message, created_at").eq("invoice_id", id).eq("business_id", business.id).order("created_at", { ascending: false }).limit(30),
    supabase.from("payments").select("id, amount, method, source, paid_at, note, gateway_ref").eq("invoice_id", id).eq("business_id", business.id).order("paid_at", { ascending: false }),
  ]);
  if (!doc || doc.kind !== kind) notFound();
  const { data: customer } = await supabase.from("customers").select("*").eq("id", doc.customer_id!).single();
  const st = docStatus({ status: doc.status!, kind: doc.kind, is_overdue: doc.is_overdue });

  return (
    <div className="animate-rise">
      <PageHeader
        back={{ href: base(kind), label: kind === "quote" ? "Quotes" : "Invoices" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {doc.number ?? `Draft ${word(kind)}`}
            <Badge tone={st.tone}>{st.label}</Badge>
          </span>
        }
        description={
          <>
            <Link href={`/app/customers/${doc.customer_id}`} className="hover:text-black hover:underline">
              {doc.customer_name}
            </Link>{" "}
            · {money(doc.total)}
            {doc.due_date && kind === "invoice" && <> · due {date(doc.due_date)}</>}
          </>
        }
        actions={
          <DocActions
            doc={{
              id: doc.id!,
              kind,
              status: doc.status!,
              public_token: doc.public_token!,
              amount_due: doc.amount_due ?? 0,
              converted_invoice_id: doc.converted_invoice_id,
              customer_email: doc.customer_email,
            }}
          />
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <InvoicePaper
            doc={{ ...doc, kind, status: doc.status!, issue_date: doc.issue_date!, subtotal: doc.subtotal!, discount_total: doc.discount_total!, cgst: doc.cgst!, sgst: doc.sgst!, igst: doc.igst!, total: doc.total!, amount_paid: doc.amount_paid! }}
            items={items ?? []}
            business={business}
            customer={customer!}
          />
        </div>
        <div className="space-y-5 no-print">
          {kind === "invoice" && doc.status !== "draft" && (
            <Card>
              <div className="text-[13px] text-black/55">Amount due</div>
              <div className={`tnum mt-1 text-[26px] font-semibold tracking-[-0.02em] ${doc.is_overdue ? "text-[#b42318]" : ""}`}>{money(doc.amount_due)}</div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/[0.06]">
                <div className="h-full rounded-full bg-[#22703d] transition-[width] duration-700" style={{ width: `${doc.total ? Math.min(100, ((doc.amount_paid ?? 0) / doc.total) * 100) : 0}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-[12.5px] text-black/50">
                <span>{money(doc.amount_paid)} paid</span>
                <span>of {money(doc.total)}</span>
              </div>
              {doc.first_viewed_at && <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-black/55"><Icon name="eye" size={14} /> Viewed {dateTime(doc.first_viewed_at)}</p>}
            </Card>
          )}
          {doc.status === "draft" && (
            <Card>
              <p className="text-[13.5px] leading-[1.55] text-black/65">
                This is a draft. {kind === "invoice" ? "Sending" : "Sending the quote"} gives it a number{doc.customer_email ? `, emails ${doc.customer_email}` : ""} and creates a link your customer can open{kind === "invoice" ? " and pay" : " and accept"}.
              </p>
            </Card>
          )}
          {!!payments?.length && (
            <Card title="Payments" padded={false}>
              <ul className="px-5 pt-1 pb-3">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3 border-b border-line py-2.5 last:border-0">
                    <div className="min-w-0">
                      <div className="text-[13.5px]">
                        {METHOD_LABEL[p.method]}
                        {p.source === "simulated" && <span className="ml-1.5 rounded bg-[#fdf3e1] px-1 py-px text-[11px] text-[#9a5b06]">test</span>}
                      </div>
                      <div className="truncate text-[12px] text-black/45">{p.note || p.gateway_ref || date(p.paid_at)}</div>
                    </div>
                    <span className="tnum text-[13.5px] font-medium text-[#22703d]">+{money(p.amount)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card title="Activity" padded={false}>
            <ol className="relative px-5 pt-2 pb-4">
              {(activity ?? []).map((a, i, arr) => (
                <li key={a.id} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < arr.length - 1 && <span className="absolute top-4 left-[5px] h-full w-px bg-line" />}
                  <span className={`relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border-2 border-white ring-1 ${a.type === "payment" ? "bg-[#22703d] ring-[#22703d]/30" : a.type === "viewed" ? "bg-[#2457a6] ring-[#2457a6]/30" : "bg-black/25 ring-black/10"}`} />
                  <div className="min-w-0">
                    <div className="text-[13.5px]">{a.message}</div>
                    <div className="text-[12px] text-black/45">{dateTime(a.created_at)}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
