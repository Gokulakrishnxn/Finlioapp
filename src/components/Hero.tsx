"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

type Scene = {
  phrase: string;
  /** Background: three warm tones for the gradient "photo" (base, light, shadow). */
  tones: [string, string, string];
  /** Optional: drop an mp4 in /public/hero and set e.g. "/hero/payments.mp4" to use real footage. */
  video?: string;
  card: { label: string; value: string; delta: string };
  chips: { icon: ReactNode; text: string }[];
};

const I = {
  check: (
    <>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="m8.5 12.2 2.4 2.3 4.6-4.8" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  toggle: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <circle cx="16" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </>
  ),
  chart: <path d="M4 18 9.5 12l3.5 3.5L20 8M20 8h-4.5M20 8v4.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  shield: (
    <>
      <path d="M12 3.5 5 6.5v5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9v-5l-7-3Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  doc: (
    <>
      <rect x="5.5" y="3.5" width="13" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M9 9h6M9 12.5h6M9 16h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  bolt: <path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12L13 3Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />,
};

const SCENES: Scene[] = [
  {
    phrase: "getting paid faster",
    tones: ["#bdb3a1", "#e9e0cf", "#7f6c55"],
    card: { label: "Paid this month", value: "₹12,48,500", delta: "+18.4%" },
    chips: [
      { icon: I.check, text: "Invoice INV-0128 paid – ₹48,500" },
      { icon: I.bolt, text: "Payment reminder sent automatically" },
      { icon: I.doc, text: "Synced to Tally and Zoho Books" },
    ],
  },
  {
    phrase: "smarter invoicing",
    tones: ["#a8ae9b", "#dfe4d4", "#5f6b55"],
    card: { label: "Invoices sent", value: "1,204", delta: "This month" },
    chips: [
      { icon: I.doc, text: "Recurring invoice scheduled for 1 Aug" },
      { icon: I.check, text: "GST calculated automatically" },
      { icon: I.card, text: "Payment link opened by client" },
    ],
  },
  {
    phrase: "controlled team spend",
    tones: ["#5a463a", "#9a7a60", "#22170f"],
    card: { label: "Marketing budget", value: "₹3,20,000", delta: "80% used" },
    chips: [
      { icon: I.card, text: "Card issued to the Design team" },
      { icon: I.chart, text: "Marketing budget 80% used" },
      { icon: I.shield, text: "Out-of-policy spend blocked" },
    ],
  },
  {
    phrase: "easy reimbursements",
    tones: ["#cbbda6", "#f0e7d6", "#957d5f"],
    card: { label: "Reimbursed", value: "₹2,840", delta: "Approved" },
    chips: [
      { icon: I.doc, text: "Receipt scanned – ₹2,840" },
      { icon: I.check, text: "Reimbursement approved by manager" },
      { icon: I.bolt, text: "Paid out to Priya S. in 1 day" },
    ],
  },
  {
    phrase: "AI-powered finance",
    tones: ["#8f9daa", "#d7dee6", "#4b5a6a"],
    card: { label: "Auto-reconciled", value: "312", delta: "Finlio AI" },
    chips: [
      { icon: I.spark, text: "Finlio AI matched 312 transactions" },
      { icon: I.shield, text: "Unusual spend flagged – ₹18,000" },
      { icon: I.doc, text: "Draft invoice ready for review" },
    ],
  },
  {
    phrase: "less financial admin",
    tones: ["#b57b5c", "#ecc8aa", "#683621"],
    card: { label: "Month-end close", value: "2 days", delta: "−8 days" },
    chips: [
      { icon: I.check, text: "Books closed in 2 days" },
      { icon: I.doc, text: "Statements shared with your accountant" },
      { icon: I.chart, text: "View your end-of-day report" },
    ],
  },
];

const CYCLE_MS = 3200;
const SLIDE_MS = 700;
const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

export default function Hero() {
  // `slot` walks 0..SCENES.length; the last slot is a copy of the first so the loop is seamless.
  const [slot, setSlot] = useState(0);
  const [instant, setInstant] = useState(false);
  const scene = slot % SCENES.length;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = window.setInterval(() => {
      setInstant(false);
      setSlot((s) => s + 1);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (slot !== SCENES.length) return;
    const t = window.setTimeout(() => {
      setInstant(true);
      setSlot(0);
    }, SLIDE_MS + 20);
    return () => window.clearTimeout(t);
  }, [slot]);

  const phrases = [...SCENES.map((s) => s.phrase), SCENES[0].phrase];

  return (
    <section className="pt-[54px]">
      {/* Copy */}
      <div className="px-4 pt-16 md:px-[60px] md:pt-[122px]">
        <h3 className="t-eyebrow animate-fade-up">Invoicing, spend and AI for growing businesses</h3>

        <div className="mt-[9px] flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
          <h1 className="t-hero animate-fade-up [animation-delay:80ms]" aria-label={`The platform for ${SCENES[scene].phrase}`}>
            <span className="block" aria-hidden="true">
              The platform for
            </span>
            {/* Rotating line: 1.06em per step, clipped to one line */}
            <span className="mt-[0.05em] block h-[1.11em] overflow-hidden" aria-hidden="true">
              <span
                className="block"
                style={{
                  transform: `translateY(${-slot * 1.06}em)`,
                  transition: instant ? "none" : `transform ${SLIDE_MS}ms ${EASE}`,
                }}
              >
                {phrases.map((p, i) => (
                  <span key={i} className="block h-[1.06em] whitespace-nowrap">
                    {p}
                  </span>
                ))}
              </span>
            </span>
          </h1>

          <div className="animate-fade-up w-full max-w-[520px] [animation-delay:160ms] xl:mb-[17px] xl:max-w-[341px]">
            <p className="t-body">
              Payments and invoicing, spend management and Finlio AI in one place – so your finances run themselves
              while you grow.
            </p>
            <div className="mt-[21px] flex flex-wrap gap-3 whitespace-nowrap md:gap-[23px]">
              <Link href="/signup" className="btn btn-primary">
                Get started now
              </Link>
              <Link href="#contact" className="btn btn-secondary">
                Contact sales
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Media */}
      <div className="animate-fade-up px-2 pt-10 [animation-delay:240ms] md:px-5 md:pt-[58px]">
        <div className="relative h-[520px] overflow-hidden rounded-2xl bg-black md:h-[680px]">
          {SCENES.map((s, i) => (
            <div
              key={s.phrase}
              aria-hidden="true"
              className="absolute inset-0 transition-opacity duration-[900ms] ease-out"
              style={{ opacity: i === scene ? 1 : 0, background: s.tones[0] }}
            >
              {s.video ? (
                <video className="h-full w-full object-cover" src={s.video} autoPlay muted loop playsInline />
              ) : (
                <>
                  <div
                    className="animate-drift absolute -left-[10%] -top-[25%] h-[85%] w-[65%] rounded-full blur-3xl"
                    style={{ background: s.tones[1] }}
                  />
                  <div
                    className="animate-drift absolute -bottom-[35%] right-[0%] h-[95%] w-[60%] rounded-full opacity-80 blur-3xl [animation-delay:-7s]"
                    style={{ background: s.tones[2] }}
                  />
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_38%,rgba(255,255,255,0.32),transparent_55%)]" />
                  <div className="absolute inset-0 opacity-[0.10] [background-image:radial-gradient(#000_0.6px,transparent_0.6px)] [background-size:5px_5px]" />
                </>
              )}
            </div>
          ))}

          {/* Chips: re-mounted per scene so each set animates in, staggered */}
          <div key={scene} className="absolute left-4 top-6 flex flex-col items-start gap-[11px] md:left-10 md:top-[67px]">
            {SCENES[scene].chips.map((c, i) => (
              <div
                key={c.text}
                className="glass-chip flex items-center gap-3 !py-4 md:!py-[21px]"
                style={{
                  animation: `chip-in 650ms cubic-bezier(0.2, 0.75, 0.25, 1) both`,
                  animationDelay: `${i * 900}ms`,
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
                  {c.icon}
                </svg>
                <span className="text-[15px] md:text-[17px]">{c.text}</span>
              </div>
            ))}
          </div>

          {/* Product card, crossfades with the scene */}
          <div className="absolute bottom-4 left-4 right-4 md:bottom-10 md:left-auto md:right-10">
            {SCENES.map((s, i) => (
              <div
                key={s.phrase}
                aria-hidden={i !== scene}
                className="absolute bottom-0 right-0 w-full rounded-2xl bg-white/95 p-5 md:w-[300px] md:p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)] backdrop-blur transition-all duration-700 ease-out"
                style={{
                  opacity: i === scene ? 1 : 0,
                  transform: i === scene ? "none" : "translateY(16px)",
                  transitionDelay: i === scene ? "300ms" : "0ms",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="t-eyebrow !text-[11px] text-subtle">{s.card.label}</span>
                  <span className="rounded-full bg-[#ecf5ee] px-2 py-0.5 text-[12px] font-medium text-[#2f7a45]">
                    {s.card.delta}
                  </span>
                </div>
                <div className="mt-2 text-[34px] tracking-[-1px]">{s.card.value}</div>
                <svg viewBox="0 0 240 48" className="mt-3 h-12 w-full" aria-hidden="true">
                  <path
                    d="M0 40 C30 36 40 30 60 32 S100 20 120 22 160 10 180 14 220 4 240 6"
                    stroke={s.tones[2]}
                    strokeWidth="2"
                    fill="none"
                  />
                </svg>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
