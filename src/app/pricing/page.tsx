import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import PlanCards from "@/components/pricing/PlanCards";
import PaymentLogo from "@/components/PaymentLogo";
import { COMPARISON, FEES, PLANS, PRICING_FAQS, type Cell } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Pricing – Finlio",
  description: "Simple plans for payments and invoicing, spend management and Finlio AI. Start free, upgrade as your team grows.",
};

function CellValue({ v }: { v: Cell }) {
  if (v === true)
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" className="mx-auto" role="img" aria-label="Included">
        <path d="M5 12.5 10 17l9-10" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (v === false)
    return (
      <span className="text-subtle" aria-label="Not included">
        –
      </span>
    );
  return <span>{v}</span>;
}

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 pt-[54px]">
        {/* Hero + plans */}
        <section className="px-4 pt-16 md:px-[60px] md:pt-[104px]">
          <div className="mx-auto max-w-[820px] text-center">
            <h3 className="t-eyebrow animate-fade-up">Pricing</h3>
            <h1 className="t-product-hero animate-fade-up mt-4 !font-medium [animation-delay:80ms]">Simple pricing that grows with you</h1>
            <p className="animate-fade-up mx-auto mt-6 max-w-[600px] text-[17px] leading-[1.5] text-muted [animation-delay:160ms] md:text-[20px]">
              Start free with invoicing and payments. Add cards, budgets and Finlio AI when your team needs them.
            </p>
          </div>
          <div className="animate-fade-up mx-auto mt-10 max-w-[1320px] [animation-delay:240ms]">
            <PlanCards plans={PLANS} />
          </div>
          <p className="mt-6 text-center text-[13px] text-subtle">All prices in INR, excluding 18% GST.</p>
        </section>

        {/* Payment fees */}
        <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <Reveal className="mx-auto grid max-w-[1320px] gap-10 rounded-2xl bg-cream px-5 py-10 md:px-12 md:py-14 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <div>
              <h3 className="t-eyebrow">Payment fees</h3>
              <h2 className="t-h3 mt-4 max-w-[460px]">Pay only when you get paid</h2>
              <p className="mt-4 max-w-[440px] text-[16px] leading-[1.5] text-muted">
                No setup fees and no hidden charges – one transparent fee per successful payment, on every plan.
              </p>
              <div className="mt-8 grid max-w-[420px] grid-cols-4 gap-2.5">
                {(
                  [
                    ["upi", "UPI"],
                    ["rupay", "RuPay"],
                    ["visa", "Visa"],
                    ["mastercard", "Mastercard"],
                    ["gpay", "Google Pay"],
                    ["phonepe", "PhonePe"],
                    ["paytm", "Paytm"],
                    ["paypal", "PayPal"],
                  ] as const
                ).map(([id, name]) => (
                  <PaymentLogo
                    key={id}
                    method={id}
                    name={name}
                    className="aspect-[4/3] rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-transform duration-300 hover:-translate-y-1"
                  />
                ))}
              </div>
            </div>
            <ul className="self-center divide-y divide-line rounded-xl bg-white px-5 md:px-6">
              {FEES.map((f) => (
                <li key={f.method} className="flex items-center justify-between gap-4 py-4 transition-transform duration-300 hover:translate-x-1">
                  <div className="min-w-0">
                    <div className="text-[15px] tracking-[-0.2px]">{f.method}</div>
                    {f.note && <div className="mt-0.5 text-[13px] text-subtle">{f.note}</div>}
                  </div>
                  <span className="shrink-0 text-[22px] tracking-[-0.5px]">{f.fee}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* Comparison */}
        <section id="compare" className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <Reveal className="mx-auto max-w-[760px] text-center">
            <h3 className="t-eyebrow">Compare plans</h3>
            <h2 className="t-h2 mt-4">Everything in each plan</h2>
          </Reveal>

          <Reveal className="mx-auto mt-12 max-w-[1320px]">
            <p className="mb-3 text-[13px] text-subtle md:hidden">Swipe sideways to see every plan →</p>
            <div className="overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[600px] border-collapse text-left text-[13px] md:min-w-[720px] md:text-[14px]">
                <caption className="sr-only">Features included in each Finlio plan</caption>
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className="sticky left-0 z-10 w-[132px] bg-white px-4 py-5 font-normal text-subtle shadow-[1px_0_0_var(--line)] md:w-[30%] md:px-5 md:shadow-none">
                      Plans
                    </th>
                    {PLANS.map((p) => (
                      <th key={p.id} scope="col" className={`px-3 py-5 text-center md:px-4 ${p.featured ? "bg-cream" : ""}`}>
                        <div className="text-[17px] font-medium tracking-[-0.3px]">{p.name}</div>
                        <Link href={p.cta.href} className="mt-1 inline-block py-1 text-[13px] font-normal text-accent hover:underline">
                          {p.monthly === null ? "Talk to sales" : p.monthly === 0 ? "Start free" : "Try free"}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                {COMPARISON.map((g) => (
                  <tbody key={g.group}>
                    <tr>
                      <th colSpan={5} scope="colgroup" className="bg-[#faf8f6] px-4 pb-3 pt-6 text-left md:px-5">
                        <span className="t-eyebrow !text-[11px]">{g.group}</span>
                      </th>
                    </tr>
                    {g.rows.map((r) => (
                      <tr key={r.label} className="border-t border-line transition-colors hover:bg-[#faf8f6] [&>th]:transition-colors [&:hover>th]:bg-[#faf8f6]">
                        <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-3.5 font-normal shadow-[1px_0_0_var(--line)] md:px-5 md:shadow-none">
                          {r.label}
                        </th>
                        {r.values.map((v, i) => (
                          <td key={i} className={`whitespace-nowrap px-3 py-3.5 text-center md:px-4 ${PLANS[i].featured ? "bg-cream" : ""}`}>
                            <CellValue v={v} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          </Reveal>
        </section>

        {/* FAQ */}
        <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <div className="mx-auto grid max-w-[1320px] gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
            <Reveal>
              <h3 className="t-eyebrow">FAQ</h3>
              <h2 className="t-h2 mt-4">Pricing questions</h2>
              <p className="mt-4 max-w-[360px] text-[16px] leading-[1.5] text-muted">
                Can&apos;t find what you need?{" "}
                <Link href="/#contact" className="text-black underline underline-offset-4">
                  Talk to our team
                </Link>
                .
              </p>
            </Reveal>
            <Reveal delay={100} className="border-t border-line">
              {PRICING_FAQS.map((f) => (
                <details key={f.q} className="smooth group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] tracking-[-0.4px] md:text-[19px] [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream text-[18px] leading-none transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="max-w-[640px] pb-6 text-[15px] leading-[1.5] tracking-[-0.2px] text-muted">{f.a}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </section>

        {/* CTA */}
        <section className="px-2 pt-24 md:px-5 md:pt-[140px]">
          <Reveal className="relative overflow-hidden rounded-2xl bg-black px-6 py-16 text-white md:px-20 md:py-24">
            <div aria-hidden="true" className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#7a5a45] opacity-50 blur-3xl" />
            <div className="relative flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="t-h2 max-w-[700px]">Start free today</h2>
                <p className="mt-4 text-[16px] tracking-[-0.3px] text-white/70">No credit card required. Upgrade when your team grows.</p>
              </div>
              <div className="flex flex-wrap gap-3 whitespace-nowrap">
                <Link href="/signup" className="btn bg-white text-black hover:opacity-90">
                  Get started free
                </Link>
                <Link href="/#contact" className="btn border border-white/25 hover:bg-white/10">
                  Talk to sales
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
