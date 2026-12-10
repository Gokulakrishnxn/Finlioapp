import { date, money } from "@/lib/format";
import { stateName } from "@/lib/gst";

export type PaperBusiness = {
  name: string;
  legal_name?: string | null;
  gstin?: string | null;
  email?: string | null;
  phone?: string | null;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state_code?: string | null;
  postal_code?: string | null;
  upi_id?: string | null;
  bank_account_name?: string | null;
  bank_account_number?: string | null;
  bank_ifsc?: string | null;
  bank_name?: string | null;
  logo_url?: string | null;
  brand_color?: string | null;
};
export type PaperCustomer = Omit<PaperBusiness, "upi_id" | "bank_account_name" | "bank_account_number" | "bank_ifsc" | "bank_name" | "logo_url" | "brand_color" | "legal_name" | "phone"> & { contact_name?: string | null };
export type PaperDoc = {
  kind: "invoice" | "quote";
  number: string | null;
  status: string;
  issue_date: string;
  due_date: string | null;
  service_from?: string | null;
  service_to?: string | null;
  place_of_supply: string | null;
  subtotal: number;
  discount_total: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  amount_paid: number;
  notes: string | null;
  terms: string | null;
};
export type PaperItem = { description: string; details: string | null; hsn_sac: string | null; quantity: number; unit: string; unit_price: number; discount_pct: number; tax_rate: number; amount: number };

function address(p: { address_line1?: string | null; address_line2?: string | null; city?: string | null; postal_code?: string | null; state_code?: string | null }) {
  return [p.address_line1, p.address_line2, [p.city, p.postal_code].filter(Boolean).join(" "), stateName(p.state_code)].filter(Boolean);
}

/** The invoice as the customer sees it: an A4-proportioned sheet. Used in the app, on the public page and for print/PDF. */
export default function InvoicePaper({ doc, items, business, customer }: { doc: PaperDoc; items: PaperItem[]; business: PaperBusiness; customer: PaperCustomer }) {
  const isQuote = doc.kind === "quote";
  const title = isQuote ? "Quotation" : business.gstin ? "Tax invoice" : "Invoice";
  const due = doc.total - doc.amount_paid;
  const intra = doc.cgst + doc.sgst > 0;
  const rates = [...new Set(items.map((i) => Number(i.tax_rate)))].filter((r) => r > 0);
  const accent = business.brand_color && business.brand_color !== "#000000" ? business.brand_color : "#3b281d";

  return (
    <article className="theme-light print-area relative overflow-hidden rounded-2xl border border-line bg-white text-[13px] leading-[1.5] text-black shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)] print:rounded-none print:border-0 print:shadow-none">
      <div className="h-1.5" style={{ background: accent }} />
      <div className="p-6 sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            {business.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={business.logo_url} alt={business.name} className="mb-3 h-10 max-w-[180px] object-contain object-left" />
            ) : (
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-[18px] font-semibold text-white" style={{ background: accent }}>
                {business.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="text-[15px] font-semibold">{business.legal_name || business.name}</div>
            {address(business).map((l) => (
              <div key={l} className="text-black/60">
                {l}
              </div>
            ))}
            {business.gstin && <div className="text-black/60">GSTIN {business.gstin}</div>}
            {(business.email || business.phone) && <div className="text-black/60">{[business.email, business.phone].filter(Boolean).join(" · ")}</div>}
          </div>
          <div className={`text-left sm:text-right ${doc.status === "paid" || doc.status === "void" ? "sm:pr-16" : ""}`}>
            <div className="text-[22px] font-semibold tracking-[-0.02em]">{title}</div>
            <div className="mt-1 font-mono text-[13px] text-black/60">{doc.number ?? "DRAFT"}</div>
          </div>
        </header>

        <div className="mt-8 grid gap-6 sm:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <div className="text-[11.5px] font-medium tracking-wide text-black/45 uppercase">{isQuote ? "Prepared for" : "Bill to"}</div>
            <div className="mt-1 text-[14px] font-semibold">{customer.name}</div>
            {customer.contact_name && <div className="text-black/60">Attn: {customer.contact_name}</div>}
            {address(customer).map((l) => (
              <div key={l} className="text-black/60">
                {l}
              </div>
            ))}
            {customer.gstin && <div className="text-black/60">GSTIN {customer.gstin}</div>}
          </div>
          <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1 self-start">
            <dt className="text-black/50">{isQuote ? "Quote date" : "Invoice date"}</dt>
            <dd className="text-right">{date(doc.issue_date)}</dd>
            {doc.due_date && (
              <>
                <dt className="text-black/50">{isQuote ? "Valid until" : "Due date"}</dt>
                <dd className="text-right">{date(doc.due_date)}</dd>
              </>
            )}
            {doc.service_from && (
              <>
                <dt className="text-black/50">Service period</dt>
                <dd className="text-right">
                  {date(doc.service_from)} – {date(doc.service_to)}
                </dd>
              </>
            )}
            {doc.place_of_supply && (
              <>
                <dt className="text-black/50">Place of supply</dt>
                <dd className="text-right">
                  {stateName(doc.place_of_supply)} ({doc.place_of_supply})
                </dd>
              </>
            )}
          </dl>
        </div>

        <div className="mt-8 -mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[520px] border-collapse">
            <thead>
              <tr className="border-y border-black/10 text-left text-[11.5px] tracking-wide text-black/50 uppercase">
                <th className="py-2 pr-2 font-medium">Item</th>
                <th className="py-2 pr-2 font-medium">HSN/SAC</th>
                <th className="py-2 pr-2 text-right font-medium">Qty</th>
                <th className="py-2 pr-2 text-right font-medium">Rate</th>
                <th className="py-2 pr-2 text-right font-medium">GST</th>
                <th className="py-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i} className="border-b border-black/[0.06] align-top">
                  <td className="py-2.5 pr-2">
                    <div className="font-medium">{it.description}</div>
                    {it.details && <div className="whitespace-pre-line text-black/55">{it.details}</div>}
                    {Number(it.discount_pct) > 0 && <div className="text-[12px] text-black/45">Discount {Number(it.discount_pct)}%</div>}
                  </td>
                  <td className="py-2.5 pr-2 font-mono text-[12px] text-black/55">{it.hsn_sac ?? "—"}</td>
                  <td className="tnum py-2.5 pr-2 text-right whitespace-nowrap">
                    {Number(it.quantity)} {it.unit}
                  </td>
                  <td className="tnum py-2.5 pr-2 text-right">{money(it.unit_price)}</td>
                  <td className="tnum py-2.5 pr-2 text-right">{Number(it.tax_rate)}%</td>
                  <td className="tnum py-2.5 text-right font-medium">{money(it.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_280px]">
          <div className="order-2 space-y-4 sm:order-1">
            {!isQuote && (business.upi_id || business.bank_account_number) && (
              <div>
                <div className="text-[11.5px] font-medium tracking-wide text-black/45 uppercase">Payment details</div>
                <div className="mt-1 space-y-0.5 text-black/70">
                  {business.upi_id && <div>UPI: {business.upi_id}</div>}
                  {business.bank_account_number && (
                    <>
                      <div>
                        {business.bank_name ? `${business.bank_name} · ` : ""}A/c {business.bank_account_number}
                      </div>
                      {business.bank_ifsc && <div>IFSC {business.bank_ifsc}</div>}
                      {business.bank_account_name && <div>{business.bank_account_name}</div>}
                    </>
                  )}
                </div>
              </div>
            )}
            {doc.notes && (
              <div>
                <div className="text-[11.5px] font-medium tracking-wide text-black/45 uppercase">Notes</div>
                <p className="mt-1 whitespace-pre-line text-black/70">{doc.notes}</p>
              </div>
            )}
            {doc.terms && (
              <div>
                <div className="text-[11.5px] font-medium tracking-wide text-black/45 uppercase">Terms</div>
                <p className="mt-1 whitespace-pre-line text-black/70">{doc.terms}</p>
              </div>
            )}
          </div>
          <dl className="order-1 space-y-1.5 sm:order-2">
            <div className="flex justify-between">
              <dt className="text-black/55">Subtotal</dt>
              <dd className="tnum">{money(doc.subtotal)}</dd>
            </div>
            {doc.discount_total > 0 && (
              <div className="flex justify-between">
                <dt className="text-black/55">Discount</dt>
                <dd className="tnum">−{money(doc.discount_total)}</dd>
              </div>
            )}
            {intra ? (
              <>
                <div className="flex justify-between">
                  <dt className="text-black/55">CGST{rates.length === 1 ? ` ${rates[0]! / 2}%` : ""}</dt>
                  <dd className="tnum">{money(doc.cgst)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-black/55">SGST{rates.length === 1 ? ` ${rates[0]! / 2}%` : ""}</dt>
                  <dd className="tnum">{money(doc.sgst)}</dd>
                </div>
              </>
            ) : (
              doc.igst > 0 && (
                <div className="flex justify-between">
                  <dt className="text-black/55">IGST{rates.length === 1 ? ` ${rates[0]}%` : ""}</dt>
                  <dd className="tnum">{money(doc.igst)}</dd>
                </div>
              )
            )}
            <div className="flex justify-between border-t border-black/10 pt-2 text-[15px] font-semibold">
              <dt>Total</dt>
              <dd className="tnum">{money(doc.total)}</dd>
            </div>
            {doc.amount_paid > 0 && (
              <>
                <div className="flex justify-between text-[#22703d]">
                  <dt>Paid</dt>
                  <dd className="tnum">−{money(doc.amount_paid)}</dd>
                </div>
                <div className="flex justify-between font-semibold">
                  <dt>Amount due</dt>
                  <dd className="tnum">{money(due)}</dd>
                </div>
              </>
            )}
          </dl>
        </div>
      </div>
      {doc.status === "paid" && (
        <div className="pointer-events-none absolute top-16 right-[-46px] rotate-[35deg] bg-[#22703d] px-14 py-1 text-[12px] font-semibold tracking-[0.2em] text-white uppercase">Paid</div>
      )}
      {doc.status === "void" && (
        <div className="pointer-events-none absolute top-16 right-[-46px] rotate-[35deg] bg-black/60 px-14 py-1 text-[12px] font-semibold tracking-[0.2em] text-white uppercase">Void</div>
      )}
    </article>
  );
}
