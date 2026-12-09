import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Checkout from "@/components/app/Checkout";
import InvoicePaper, { type PaperBusiness, type PaperCustomer, type PaperDoc, type PaperItem } from "@/components/app/InvoicePaper";
import { Icon } from "@/components/app/icons";
import { Badge } from "@/components/app/ui";
import PublicFrame, { PublicSkeleton } from "@/components/public/PublicFrame";
import { PrintButton, QuoteResponse, ViewTracker } from "@/components/public/PublicActions";
import { date, dateTime, money } from "@/lib/format";
import { docStatus, type DocStatus } from "@/lib/status";
import { createPublicClient } from "@/lib/supabase/public";

export const metadata: Metadata = { title: "Invoice", robots: { index: false, follow: false } };

type Payload = {
  document: PaperDoc & { id: string; status: DocStatus; amount_due: number; paid_at: string | null; is_overdue: boolean };
  items: PaperItem[];
  business: PaperBusiness;
  customer: PaperCustomer;
  payments_mode: "simulated" | "gateway";
};

async function load(token: string) {
  if (!/^[a-f0-9]{16,64}$/.test(token)) return null;
  const { data, error } = await createPublicClient().rpc("public_document", { p_token: token });
  if (error || !data) return null;
  return data as unknown as Payload;
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-6">{children}</div>;
}

function Notice({ icon, tone, title, body }: { icon: "check" | "alert" | "info" | "clock"; tone: "green" | "gray" | "red"; title: string; body: React.ReactNode }) {
  const colors = { green: "bg-[#e8f3ec] text-[#22703d]", gray: "bg-black/[0.05] text-black/60", red: "bg-[#fdf3f1] text-[#b42318]" }[tone];
  return (
    <div className="text-center">
      <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${colors}`}>
        <Icon name={icon} size={24} strokeWidth={2.2} />
      </div>
      <h2 className="mt-3 text-[17px] font-semibold">{title}</h2>
      <p className="mt-1 text-[13.5px] leading-[1.55] text-black/60">{body}</p>
    </div>
  );
}

async function PublicDocument({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = await load(token);
  if (!data) notFound();
  const { document: doc, business, customer, items } = data;
  const isQuote = doc.kind === "quote";
  const st = docStatus({ status: doc.status, kind: doc.kind, is_overdue: doc.is_overdue });
  const payable = !isQuote && (doc.status === "sent" || doc.status === "partially_paid") && doc.amount_due > 0;
  const online = data.payments_mode === "simulated";

  let side: React.ReactNode;
  if (payable && online) {
    side = (
      <>
        <div className="mb-5">
          <div className="text-[13px] text-black/55">{doc.amount_paid > 0 ? "Balance due" : "Amount due"}</div>
          <div className={`tnum mt-0.5 text-[30px] font-semibold tracking-[-0.02em] ${doc.is_overdue ? "text-[#b42318]" : ""}`}>{money(doc.amount_due)}</div>
          {doc.due_date && <div className="text-[13px] text-black/55">{doc.is_overdue ? `Was due ${date(doc.due_date)}` : `Due ${date(doc.due_date)}`}</div>}
        </div>
        <Checkout kind="invoice" token={token} amount={doc.amount_due} payee={business.name} />
      </>
    );
  } else if (payable) {
    side = <Notice icon="info" tone="gray" title={`${money(doc.amount_due)} due`} body="Pay using the bank or UPI details on the invoice. Online payment isn't available for this invoice yet." />;
  } else if (doc.status === "paid") {
    side = <Notice icon="check" tone="green" title="Paid in full" body={<>Thank you! {money(doc.total)} was received{doc.paid_at ? ` on ${dateTime(doc.paid_at)}` : ""}.</>} />;
  } else if (doc.status === "void") {
    side = <Notice icon="alert" tone="gray" title={`This ${isQuote ? "quote" : "invoice"} was cancelled`} body={`Nothing is due. Contact ${business.name} if you have questions.`} />;
  } else if (isQuote && doc.status === "sent") {
    side = (
      <>
        <div className="mb-5">
          <div className="text-[13px] text-black/55">Quote total</div>
          <div className="tnum mt-0.5 text-[30px] font-semibold tracking-[-0.02em]">{money(doc.total)}</div>
          {doc.due_date && <div className="text-[13px] text-black/55">Valid until {date(doc.due_date)}</div>}
        </div>
        <QuoteResponse token={token} />
        <p className="mt-3 text-center text-[12px] text-black/45">{business.name} will be notified of your answer.</p>
      </>
    );
  } else if (doc.status === "accepted" || doc.status === "converted") {
    side = <Notice icon="check" tone="green" title="Quote accepted" body={`${business.name} will follow up with an invoice.`} />;
  } else {
    side = <Notice icon="alert" tone="red" title="Quote declined" body={`Changed your mind? Get in touch with ${business.name}.`} />;
  }

  return (
    <PublicFrame business={business}>
      <ViewTracker token={token} />
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-2.5 text-[20px] font-semibold tracking-[-0.01em] sm:text-[22px]">
            {isQuote ? "Quote" : "Invoice"} {doc.number}
            <Badge tone={st.tone}>{st.label}</Badge>
          </h1>
          <p className="mt-0.5 text-[13.5px] text-black/55">
            From {business.name} to {customer.name}
          </p>
        </div>
        <PrintButton />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="order-2 min-w-0 lg:order-1">
          <InvoicePaper doc={doc} items={items} business={business} customer={customer} />
        </div>
        <div className="no-print order-1 lg:sticky lg:top-6 lg:order-2">
          <Panel>{side}</Panel>
          {(business.email || business.phone) && (
            <p className="mt-3 px-1 text-[12.5px] text-black/50">
              Questions? Contact {business.name} at {[business.email, business.phone].filter(Boolean).join(" or ")}.
            </p>
          )}
        </div>
      </div>
    </PublicFrame>
  );
}

export default function Page(props: PageProps<"/i/[token]">) {
  return (
    <Suspense fallback={<PublicSkeleton />}>
      <PublicDocument params={props.params} />
    </Suspense>
  );
}
