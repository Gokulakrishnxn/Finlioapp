import Link from "next/link";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import DashboardTabs from "@/components/DashboardTabs";
import PaymentLogo, { PAYMENT_METHODS } from "@/components/PaymentLogo";
import Footer from "@/components/Footer";
import { productHref } from "@/lib/products";

/* ------------------------------------------------------------------ data */

const LOGOS = ["Northwind", "KETTO", "brightline", "Monsoon&Co", "ATLAS", "fieldnote", "Lumos", "Veda"];

/** Feature index under the hero: everything here belongs to one of the three products. */
const FEATURES = [
  ["Invoicing", productHref("payments-invoicing"), "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"],
  ["Payment links", productHref("payments-invoicing"), "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"],
  ["Recurring invoices", productHref("payments-invoicing"), "M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4"],
  ["Payment reminders", productHref("payments-invoicing"), "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"],
  ["Accounting sync", productHref("payments-invoicing"), "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"],
  ["Cards for teams", productHref("spend-management"), "M3 6h18v12H3zM3 10h18"],
  ["Smart budgets", productHref("spend-management"), "M4 20V10M10 20V4M16 20v-7M22 20H2"],
  ["Reimbursements", productHref("spend-management"), "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"],
  ["Spend approvals", productHref("spend-management"), "M5 12.5 10 17l9-10"],
  ["Finlio AI", productHref("finlio-ai"), "M12 3c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5C9.1 9.9 11.4 7.6 12 3Z"],
];

const CUSTOMERS = [
  {
    brand: "MONSOON & CO",
    tones: ["#c9b59c", "#6e5640"],
    quote: "We closed our books in two days instead of two weeks. Finlio quietly does the work our team used to dread.",
    who: "Ananya Rao — COO, Monsoon & Co",
  },
  {
    brand: "KETTO CAFÉ",
    tones: ["#9c7c62", "#3b281d"],
    quote: "Our invoices now chase themselves. Clients pay by UPI from the link and Finlio marks them paid instantly.",
    who: "Rohan Iyer — founder of Ketto Café",
  },
  {
    brand: "BRIGHTLINE",
    tones: ["#a9b3a0", "#4f5b47"],
    quote: "Every team has its own card and budget. Nobody asks finance for approval any more – the rules do it for us.",
    who: "Lena Fischer — Head of Finance, Brightline",
  },
  {
    brand: "ATLAS LABS",
    tones: ["#8f9daa", "#3d4a58"],
    quote: "I ask Finlio AI where our money went this month and get an answer in seconds, with the receipts attached.",
    who: "Sam Okafor — CFO, Atlas Labs",
  },
  {
    brand: "FIELDNOTE",
    tones: ["#d0a88a", "#7a3f26"],
    quote: "Reimbursements used to take three weeks. Now the team snaps a receipt and gets paid in a day.",
    who: "Meera Pillai — co-founder of Fieldnote",
  },
];


/* ------------------------------------------------------------------ bits */

function Arrow() {
  return <span aria-hidden="true">›</span>;
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path d={d} stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ page */

export default function Home() {
  return (
    <>
      <Navbar />

      <main className="flex-1">
        <Hero />

        {/* Logos + product index */}
        <section className="px-4 pt-14 md:px-[60px] md:pt-[82px]">
          <Reveal className="grid grid-cols-2 items-center gap-y-6 sm:grid-cols-4 md:grid-cols-8 md:gap-y-8">
            {LOGOS.map((l) => (
              <span key={l} className="text-center text-[20px] font-semibold tracking-[-0.6px] text-black/35 md:text-[22px]">
                {l}
              </span>
            ))}
          </Reveal>

          <Reveal delay={100} className="mt-14 grid grid-cols-2 border-l border-t border-line md:mt-[72px] md:grid-cols-5">
            {FEATURES.map(([label, href, d]) => (
              <Link
                key={label}
                href={href}
                className="group flex h-14 items-center gap-2 border-b border-r border-line px-3 text-[13px] leading-tight tracking-[-0.3px] transition-colors hover:bg-cream md:h-16 md:gap-3 md:px-5 md:text-[14px]"
              >
                <Icon d={d} />
                {label}
                <span className="ml-auto opacity-0 transition-opacity group-hover:opacity-100">
                  <Arrow />
                </span>
              </Link>
            ))}
          </Reveal>
        </section>

        {/* Two product cards */}
        <section id="products" className="grid gap-5 px-4 pt-14 md:px-[60px] md:pt-[60px] lg:grid-cols-2">
          <Reveal as="article" className="relative flex h-[560px] flex-col overflow-hidden rounded-2xl bg-sand p-8 md:h-[600px] md:p-10">
            <h3 className="t-eyebrow !text-[11px]">Payments & Invoicing</h3>
            <h2 className="t-h4 mt-3 max-w-[480px]">Send invoices, get paid by UPI or card, and sync your books</h2>
            <Link href={productHref("payments-invoicing")} className="mt-2 self-start py-2 text-[15px] tracking-[-0.3px] text-accent hover:underline">
              Explore Payments & Invoicing <Arrow />
            </Link>
            <div className="absolute -bottom-8 left-1/2 grid w-[112%] -translate-x-1/2 -rotate-[8deg] grid-cols-4 gap-3 sm:-bottom-10 sm:grid-cols-6 md:gap-4">
              {PAYMENT_METHODS.map((m, i) => (
                <PaymentLogo
                  key={m.id}
                  method={m.id}
                  name={m.name}
                  className="aspect-square rounded-[22px] shadow-[0_12px_30px_-12px_rgba(0,0,0,0.35)] transition-transform duration-500 hover:-translate-y-2"
                  style={{ transitionDelay: `${(i % 6) * 30}ms` }}
                />
              ))}
            </div>
          </Reveal>

          <Reveal as="article" delay={120} className="relative flex h-[560px] flex-col overflow-hidden rounded-2xl bg-sand p-8 md:h-[600px] md:p-10">
            <h3 className="t-eyebrow !text-[11px]">Spend Management</h3>
            <h2 className="t-h4 mt-3 max-w-[480px]">Budgets that enforce themselves, and reimbursements in a day</h2>
            <Link href={productHref("spend-management")} className="mt-2 self-start py-2 text-[15px] tracking-[-0.3px] text-accent hover:underline">
              Explore Spend Management <Arrow />
            </Link>
            <div className="absolute bottom-0 left-1/2 flex origin-bottom -translate-x-1/2 scale-[0.72] items-end gap-6 sm:scale-90 md:scale-100">
              {/* budget widget */}
              <div className="mb-14 w-[250px] -rotate-[5deg] rounded-2xl bg-white p-5 shadow-[0_30px_50px_-20px_rgba(0,0,0,0.35)]">
                <div className="text-[11px] uppercase tracking-[0.12em] text-subtle">Budgets · Q3</div>
                {[
                  ["Marketing", 80, "#3b281d"],
                  ["Travel", 64, "#d9622b"],
                  ["Software", 93, "#c0392b"],
                ].map(([n, pct, c]) => (
                  <div key={n as string} className="mt-4">
                    <div className="flex justify-between text-[13px]">
                      <span>{n}</span>
                      <span className="text-subtle">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: c as string }} />
                    </div>
                  </div>
                ))}
                <div className="mt-4 rounded-lg bg-[#fdecea] px-3 py-2 text-[11px] text-[#c0392b]">
                  Software near limit – new spend needs approval
                </div>
              </div>
              {/* phone: receipt → reimbursement */}
              <div className="mb-[-40px] w-[190px] rotate-[5deg] rounded-[34px] bg-[#1b1b1b] p-2.5 shadow-[0_30px_50px_-20px_rgba(0,0,0,0.5)]">
                <div className="flex h-[370px] flex-col rounded-[26px] bg-white p-4">
                  <div className="text-[11px] text-subtle">Reimbursement</div>
                  <div className="mt-3 flex h-[120px] flex-col justify-between rounded-xl bg-cream p-3 text-[10px] text-subtle">
                    <span>Receipt · Café Madras</span>
                    <span className="space-y-1">
                      <span className="block h-1 w-3/4 rounded bg-[#e3ddd5]" />
                      <span className="block h-1 w-1/2 rounded bg-[#e3ddd5]" />
                    </span>
                    <span className="text-right text-[13px] font-medium text-black">₹2,840</span>
                  </div>
                  <div className="mt-3 text-[13px]">Client lunch</div>
                  <div className="text-[11px] text-subtle">Priya S. · Sales</div>
                  <div className="mt-auto rounded-full bg-[#ecf5ee] py-2 text-center text-[12px] font-medium text-[#2f7a45]">
                    ✓ Approved · paid tomorrow
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Cards for teams (Spend Management) */}
        <section className="overflow-x-clip px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <Reveal className="mx-auto max-w-[720px] text-center">
            <h3 className="t-eyebrow">Cards for teams</h3>
            <h2 className="t-h2 mt-4">Give every team a card, with limits that enforce themselves</h2>
          </Reveal>

          <Reveal delay={100} className="relative mx-auto mt-6 h-[250px] max-w-[760px] sm:h-[340px] md:mt-10 md:h-[420px]">
            <div className="absolute inset-0 origin-top scale-[0.55] sm:scale-[0.8] md:scale-100">
            {[
              ["#5b4636", "#2b1f17", -28, -230],
              ["#1d1d1d", "#000", -16, -120],
              ["#f4f1ec", "#d9d2c7", -4, -10],
              ["#f39a4a", "#d96a1f", 8, 100],
              ["#e9d6ff", "#a7e3ff", 20, 210],
            ].map(([a, b, rot, x], i) => (
              <div
                key={i}
                className="group absolute left-1/2 top-[40px] h-[290px] w-[180px] rounded-[16px] shadow-[0_30px_50px_-25px_rgba(0,0,0,0.5)] transition-transform duration-500 hover:-translate-y-4"
                style={{
                  background: `linear-gradient(155deg, ${a}, ${b})`,
                  transform: `translateX(calc(-50% + ${x}px)) rotate(${rot}deg)`,
                  zIndex: i,
                }}
              >
                <span
                  className={`absolute bottom-5 left-4 origin-bottom-left -rotate-90 translate-x-5 text-[22px] font-semibold tracking-[-1px] ${
                    i === 2 || i === 4 ? "text-black" : "text-white"
                  }`}
                >
                  finlio
                </span>
                <span className="absolute right-4 top-4 h-6 w-8 rounded-md bg-gradient-to-br from-[#e8d9a8] to-[#b8a46a]" />
              </div>
            ))}
            </div>
          </Reveal>

          <Reveal delay={150} className="mx-auto max-w-[480px] text-center text-[16px] tracking-[-0.3px]">
            {["Set budgets by team, project or vendor", "Block out-of-policy spend before it happens", "Reimburse employees in days, not weeks"].map(
              (t) => (
                <div key={t} className="border-t border-line py-4 last:border-b">
                  {t}
                </div>
              ),
            )}
            <Link href={productHref("spend-management")} className="mt-4 inline-block py-2 text-[15px] text-accent hover:underline">
              Explore Spend Management <Arrow />
            </Link>
          </Reveal>
        </section>

        {/* Dashboard */}
        <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <Reveal>
            <DashboardTabs />
          </Reveal>
        </section>

        {/* Customers */}
        <section id="customers" className="pt-24 md:pt-[140px]">
          <Reveal className="mx-auto max-w-[720px] px-4 text-center">
            <h3 className="t-eyebrow">Our customers</h3>
            <h2 className="t-h2 mt-4">Built for growing businesses. Loved by their finance teams.</h2>
          </Reveal>

          <Reveal delay={100} className="mt-14 overflow-hidden">
            <div className="animate-marquee flex w-max gap-5 px-2.5">
              {[...CUSTOMERS, ...CUSTOMERS].map((c, i) => (
                <figure key={i} className="w-[340px] shrink-0 md:w-[480px]">
                  <div
                    className="relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl p-6"
                    style={{ background: `radial-gradient(120% 90% at 30% 20%, ${c.tones[0]}, ${c.tones[1]})` }}
                  >
                    <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
                    <span className="relative text-[13px] font-medium tracking-[0.12em] text-white">{c.brand}</span>
                  </div>
                  <blockquote className="mt-5 font-serif text-[16px] leading-[1.3] tracking-[-0.1px] text-[#5e5e5e]">
                    “{c.quote}”
                  </blockquote>
                  <figcaption className="mt-3 text-[12px] text-subtle">{c.who}</figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Developers */}
        <section id="developers" className="px-2 pt-24 md:px-5 md:pt-[140px]">
          <Reveal className="relative overflow-hidden rounded-2xl bg-black px-6 pb-8 pt-20 text-center text-white md:pb-10 md:pt-[110px]">
            {/* glowing orb with scan lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[250px] h-[760px] w-[760px] -translate-x-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 50% 35%, #ffb36b 0%, #f2772e 22%, #8f3410 48%, #2a0d03 70%, transparent 72%)",
                WebkitMaskImage: "repeating-linear-gradient(180deg, #000 0 3px, transparent 3px 6px)",
                maskImage: "repeating-linear-gradient(180deg, #000 0 3px, transparent 3px 6px)",
              }}
            />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black to-transparent" />

            <div className="relative mx-auto max-w-[800px]">
              <h2 className="t-h2">Connects to the tools you already use</h2>
              <p className="mx-auto mt-6 max-w-[548px] text-[16px] leading-[1.4] tracking-[-0.1px] text-white/80">
                Invoices, payments and expenses sync with Tally, Zoho Books, QuickBooks and Xero. Build on Finlio with our
                API and webhooks – test keys straight away, no sales call needed.
              </p>
              <Link href="/#developers" className="mt-4 inline-block py-2 text-[15px] text-[#ffb36b] hover:underline">
                View documentation <Arrow />
              </Link>
            </div>

            <div className="relative mx-auto mt-[180px] flex max-w-[1200px] md:mt-[260px] flex-col items-start justify-between gap-6 rounded-2xl border border-white/10 bg-white/[0.06] p-6 text-left backdrop-blur-md md:flex-row md:items-center md:p-8">
              <div>
                <div className="text-[18px] tracking-[-0.4px]">Deploy agents with our MCP server</div>
                <p className="mt-1 max-w-[560px] text-[14px] leading-[1.4] text-white/70">
                  Connect Claude, Cursor or other AI agents to Finlio and let them automate your finances – within the
                  permissions you grant.
                </p>
              </div>
              <pre className="max-w-full overflow-x-auto rounded-xl bg-black/60 px-4 py-3 font-mono text-[11px] text-white/80 md:text-[12px]">
                npx @finlio/mcp-server --key=test_•••
              </pre>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
    </>
  );
}
