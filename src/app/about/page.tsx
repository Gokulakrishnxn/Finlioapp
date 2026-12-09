import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "About us – Finlio",
  description: "Finlio builds payments, spend management and AI for growing Indian businesses – so finances run themselves while founders focus on growth.",
};

/* ------------------------------------------------------------------ data */

const STATS = [
  ["12,000+", "businesses run their finances on Finlio"],
  ["₹4,800 Cr", "in payments collected every year"],
  ["2 days", "average time to close the books"],
  ["120+", "people across three offices"],
];

const STORY = [
  ["2023", "The idea", "Two founders tired of chasing invoices on WhatsApp start building a better way to get paid in Bengaluru."],
  ["2024", "First invoice paid", "Payments & Invoicing launches with UPI, cards and net banking. The first 1,000 businesses sign up in a month."],
  ["2025", "Spend joins in", "Spend Management brings cards, budgets and one-day reimbursements, so money coming in and going out lives in one place."],
  ["2026", "Finlio AI", "Finlio AI starts reconciling transactions and answering questions about cash – with the receipts to prove it."],
];

const VALUES = [
  {
    title: "Make it effortless",
    body: "If something takes a finance team an afternoon, we want it to take a click. Every feature has to remove work, not add it.",
    d: "M12 3c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5C9.1 9.9 11.4 7.6 12 3Z",
  },
  {
    title: "Earn trust every day",
    body: "We move people's money. That means clear pricing, no surprises and security that never takes a shortcut.",
    d: "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3ZM9 12l2 2 4-4",
  },
  {
    title: "Build for India first",
    body: "UPI, GST, TDS and Tally aren't edge cases for us – they're the starting point. Local detail is what makes it work.",
    d: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  },
  {
    title: "Own the outcome",
    body: "We measure success by our customers getting paid faster and closing their books sooner – not by features shipped.",
    d: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  },
];

const TEAM = [
  ["Aarav Menon", "Co-founder & CEO", ["#c9b59c", "#6e5640"]],
  ["Ishita Sharma", "Co-founder & CTO", ["#d0a88a", "#7a3f26"]],
  ["Kabir Nair", "Head of Product", ["#a9b3a0", "#4f5b47"]],
  ["Priya Desai", "Head of Risk & Compliance", ["#8f9daa", "#3d4a58"]],
  ["Vikram Rao", "Head of Engineering", ["#9c7c62", "#3b281d"]],
  ["Nisha Kapoor", "Head of Customer Success", ["#c4a7a0", "#6d3f3a"]],
] as const;

const OFFICES = [
  ["Bengaluru", "Headquarters", "Indiranagar, Bengaluru 560038"],
  ["Mumbai", "Payments & partnerships", "Lower Parel, Mumbai 400013"],
  ["New Delhi", "Sales & support", "Connaught Place, New Delhi 110001"],
];

/* ------------------------------------------------------------------ bits */

function Arrow() {
  return <span aria-hidden="true">›</span>;
}

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path d={d} stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("");
}

/* ------------------------------------------------------------------ page */

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 pt-[54px]">
        {/* Hero */}
        <section className="px-4 pt-16 md:px-[60px] md:pt-[104px]">
          <div className="mx-auto max-w-[900px] text-center">
            <h3 className="t-eyebrow animate-fade-up">About Finlio</h3>
            <h1 className="t-product-hero animate-fade-up mt-4 [animation-delay:80ms]">We make money work for the people who run businesses</h1>
            <p className="animate-fade-up mx-auto mt-6 max-w-[620px] text-[17px] leading-[1.5] text-muted [animation-delay:160ms] md:text-[20px]">
              Getting paid, controlling spend and knowing where your cash is should be effortless. We&apos;re building the finance platform that makes it so.
            </p>
            <div className="animate-fade-up mt-8 flex flex-wrap justify-center gap-3 [animation-delay:240ms]">
              <Link href="/signup" className="btn btn-primary">
                Get started
              </Link>
              <a href="#careers" className="btn btn-secondary">
                Join the team
              </a>
            </div>
          </div>

          {/* Banner */}
          <div className="animate-fade-up relative mx-auto mt-14 h-[340px] max-w-[1320px] overflow-hidden rounded-2xl bg-espresso [animation-delay:320ms] md:mt-20 md:h-[520px]">
            <div aria-hidden="true" className="animate-drift absolute -left-[10%] -top-[30%] h-[80%] w-[60%] rounded-full bg-[#9a7a60] opacity-70 blur-3xl" />
            <div aria-hidden="true" className="animate-drift absolute -bottom-[35%] -right-[10%] h-[80%] w-[60%] rounded-full bg-accent opacity-40 blur-3xl [animation-delay:-7s]" />
            <div className="relative flex h-full flex-col justify-end p-6 text-white md:p-12">
              <div className="flex flex-col items-start gap-[11px]">
                {["Invoices that chase themselves", "Budgets that enforce themselves", "Books that close themselves"].map((t, i) => (
                  <div
                    key={t}
                    className="glass-chip flex items-center gap-3"
                    style={{ animation: "chip-in 650ms cubic-bezier(0.2, 0.75, 0.25, 1) both", animationDelay: `${600 + i * 500}ms` }}
                  >
                    <Icon d="M5 12.5 10 17l9-10" size={20} />
                    <span className="text-[15px] md:text-[16px]">{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <Reveal className="mx-auto grid max-w-[1320px] gap-8 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <div>
              <h3 className="t-eyebrow">Our mission</h3>
              <h2 className="t-h2 mt-4">Give every business the finance team it can&apos;t yet afford</h2>
            </div>
            <div className="space-y-5 text-[17px] leading-[1.55] text-muted lg:pt-10">
              <p>
                Most growing businesses in India still run their money on spreadsheets, bank portals and reminders sent by hand. Founders lose hours every week to work that
                software should do for them.
              </p>
              <p>
                Finlio brings payments, invoicing, spend management and AI together in one place. Invoices get paid by UPI from a link, team spend stays inside its
                budget, and the books reconcile themselves – so the people running the business can get back to growing it.
              </p>
            </div>
          </Reveal>
        </section>

        {/* Stats */}
        <section className="px-4 pt-20 md:px-[60px] md:pt-[100px]">
          <Reveal className="mx-auto grid max-w-[1320px] grid-cols-2 border-l border-t border-line lg:grid-cols-4">
            {STATS.map(([n, label]) => (
              <div key={label} className="border-b border-r border-line px-5 py-8 md:px-8 md:py-12">
                <div className="whitespace-nowrap text-[28px] leading-none tracking-[-0.03em] sm:text-[34px] md:text-[56px]">{n}</div>
                <p className="mt-3 max-w-[220px] text-[14px] leading-[1.4] text-muted md:text-[15px]">{label}</p>
              </div>
            ))}
          </Reveal>
        </section>

        {/* Story */}
        <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <Reveal className="mx-auto max-w-[1320px] rounded-2xl bg-cream px-5 py-12 md:px-12 md:py-16">
            <h3 className="t-eyebrow">Our story</h3>
            <h2 className="t-h3 mt-4 max-w-[640px]">From chasing one unpaid invoice to running finance for thousands of businesses</h2>
            <ol className="relative mt-12 grid gap-10 md:grid-cols-4 md:gap-6">
              <span aria-hidden="true" className="absolute top-[7px] right-0 left-0 hidden h-px bg-black/15 md:block" />
              {STORY.map(([year, title, body], i) => (
                <li key={year} className="relative pl-7 md:pl-0">
                  <span aria-hidden="true" className="absolute top-[7px] bottom-[-40px] left-[7px] w-px bg-black/15 md:hidden" />
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 left-0 h-[15px] w-[15px] rounded-full border-[3px] border-cream md:relative md:block ${i === STORY.length - 1 ? "bg-accent" : "bg-espresso"}`}
                  />
                  <div className="font-mono text-[13px] font-medium text-subtle md:mt-5">{year}</div>
                  <h4 className="mt-1 text-[19px] tracking-[-0.3px]">{title}</h4>
                  <p className="mt-2 text-[15px] leading-[1.5] text-muted">{body}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>

        {/* Values */}
        <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <div className="mx-auto max-w-[1320px]">
            <Reveal className="max-w-[700px]">
              <h3 className="t-eyebrow">What we believe</h3>
              <h2 className="t-h2 mt-4">The values behind every decision we make</h2>
            </Reveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((v, i) => (
                <Reveal key={v.title} as="article" delay={i * 80} className="flex flex-col rounded-2xl bg-sand p-7 md:min-h-[300px]">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-espresso">
                    <Icon d={v.d} />
                  </span>
                  <h4 className="mt-auto pt-10 text-[21px] tracking-[-0.4px]">{v.title}</h4>
                  <p className="mt-2 text-[15px] leading-[1.5] text-muted">{v.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <div className="mx-auto max-w-[1320px]">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-[640px]">
                <h3 className="t-eyebrow">Leadership</h3>
                <h2 className="t-h2 mt-4">The people building Finlio</h2>
              </div>
              <a href="#careers" className="py-2 text-[15px] tracking-[-0.3px] text-accent hover:underline">
                We&apos;re hiring <Arrow />
              </a>
            </Reveal>
            <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
              {TEAM.map(([name, role, [from, to]], i) => (
                <Reveal key={name} delay={(i % 3) * 80}>
                  <div
                    className="group relative flex aspect-[4/5] items-end md:aspect-[5/4] overflow-hidden rounded-2xl p-5"
                    style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}
                  >
                    <div aria-hidden="true" className="absolute -top-10 -right-10 h-48 w-48 rounded-full bg-white/15 blur-2xl transition-transform duration-700 group-hover:scale-125" />
                    <span className="relative text-[56px] leading-none font-medium tracking-[-0.04em] text-white/90 md:text-[88px]">{initials(name)}</span>
                  </div>
                  <h4 className="mt-4 text-[18px] tracking-[-0.3px] md:text-[20px]">{name}</h4>
                  <p className="text-[14px] text-muted md:text-[15px]">{role}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Offices */}
        <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
          <div className="mx-auto max-w-[1320px]">
            <Reveal className="max-w-[640px]">
              <h3 className="t-eyebrow">Our offices</h3>
              <h2 className="t-h2 mt-4">Made in India, for India</h2>
            </Reveal>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {OFFICES.map(([city, team, address], i) => (
                <Reveal key={city} as="article" delay={i * 80} className="rounded-2xl border border-line p-7 transition-colors hover:bg-cream">
                  <div className="t-eyebrow !text-[11px] text-subtle">{team}</div>
                  <h4 className="mt-3 text-[28px] tracking-[-0.6px]">{city}</h4>
                  <p className="mt-6 text-[15px] text-muted">{address}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Careers CTA */}
        <section id="careers" className="scroll-mt-20 px-2 pt-24 md:px-5 md:pt-[140px]">
          <Reveal className="relative overflow-hidden rounded-2xl bg-black px-6 py-20 text-center text-white md:py-[110px]">
            <div aria-hidden="true" className="animate-drift absolute -top-[40%] left-[10%] h-[80%] w-[50%] rounded-full bg-espresso opacity-80 blur-3xl" />
            <div aria-hidden="true" className="animate-drift absolute -right-[10%] -bottom-[50%] h-[80%] w-[50%] rounded-full bg-accent opacity-30 blur-3xl [animation-delay:-7s]" />
            <div className="relative mx-auto max-w-[760px]">
              <h3 className="t-eyebrow !text-white/70">Careers</h3>
              <h2 className="t-h2 mt-4">Help us make finance effortless for every business</h2>
              <p className="mx-auto mt-5 max-w-[540px] text-[17px] leading-[1.5] text-white/70">
                We&apos;re looking for engineers, designers and finance experts who care about the details. Work on problems that matter to thousands of businesses.
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Link href="/#contact" className="btn bg-white text-black hover:bg-white/90">
                  Get in touch
                </Link>
                <Link href="/signup" className="btn border border-white/25 text-white hover:bg-white/10">
                  Try Finlio free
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
