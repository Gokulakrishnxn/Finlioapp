import type { PreviewKind } from "@/lib/products";

/** Large app-window mockup for a product page hero: window chrome, top bar, icon rail, sidebar and a product screen. */

const RAIL = [
  "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
  "M3 6h18v12H3zM3 10h18",
  "M4 8h13l-3-3M20 16H7l3 3",
  "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21c0-4 3-6 7-6s7 2 7 6",
];

const SCREENS: Record<PreviewKind, { crumb: string; item: string; railActive: number; nav: string[]; active: number }> = {
  invoice: { crumb: "Invoices", item: "INV-2026-0128", railActive: 1, nav: ["All invoices", "Recurring invoices", "Payment links", "Accounting sync"], active: 0 },
  spend: { crumb: "Spend", item: "Budgets", railActive: 2, nav: ["Overview", "Budgets", "Cards", "Reimbursements", "Approvals"], active: 1 },
  ai: { crumb: "Finlio AI", item: "New chat", railActive: 0, nav: ["Ask Finlio AI", "Insights", "Automations", "History"], active: 0 },
};

function Icon({ d, size = 18 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Paid({ label = "Paid" }: { label?: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-[#ecf5ee] px-3 py-1 text-[14px] font-medium text-[#2f7a45]">
      <Icon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12l3 3 5-6" size={16} />
      {label}
    </span>
  );
}

function InvoiceScreen() {
  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-medium tracking-[-0.4px] md:text-[22px]">INV-2026-0128</h2>
        <Paid />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="rounded-xl border border-line p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] md:p-6">
          <div className="h-1 rounded-full bg-espresso" />
          <div className="mt-6 flex justify-between gap-6 text-[11px] leading-[1.5] text-subtle">
            <div>
              <div className="font-medium text-black">Acme Studio Pvt Ltd</div>
              <div>12 MG Road</div>
              <div>Bengaluru 560001</div>
              <div>GSTIN 29ABCDE1234F1Z5</div>
            </div>
            <div className="text-right">
              <div className="font-medium text-black">Northwind Traders</div>
              <div>4 Park Street</div>
              <div>Kolkata 700016</div>
            </div>
          </div>
          <div className="mt-8 text-[15px] font-medium">Invoice INV-2026-0128</div>
          <div className="mt-4 divide-y divide-line border-y border-line text-[13px]">
            {[
              ["Brand identity design", "₹32,000.00"],
              ["Website design – 6 pages", "₹9,100.00"],
              ["GST 18%", "₹7,400.00"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2.5">
                <span className="text-muted">{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-[14px] font-medium">
            <span>Total</span>
            <span>₹48,500.00</span>
          </div>
        </div>
        <div className="space-y-5">
          <div className="space-y-3 rounded-xl bg-cream p-4 text-[14px]">
            {[
              ["Date", "24.07.2026"],
              ["Due", "23.08.2026"],
              ["Total", "₹48,500.00"],
              ["Paid via", "UPI"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span className="text-subtle">{k}</span>
                <span className="font-medium">{v}</span>
              </div>
            ))}
          </div>
          <div className="text-[13px]">
            <div className="font-medium">Activity</div>
            <ul className="mt-3 space-y-3 text-muted">
              {[
                ["Payment received and matched", "26 Jul"],
                ["Synced to Tally", "26 Jul"],
                ["Reminder sent", "25 Jul"],
                ["Invoice sent to client", "24 Jul"],
              ].map(([t, d]) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-espresso" />
                  <span>{t}</span>
                  <span className="ml-auto text-subtle">{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

function SpendScreen() {
  const rows: [string, string, string, number, string][] = [
    ["Marketing", "₹2,40,000", "₹1,86,400", 78, "#3b281d"],
    ["Design", "₹1,20,000", "₹64,800", 54, "#8a6a52"],
    ["Engineering tools", "₹3,00,000", "₹2,91,000", 97, "#d9622b"],
    ["Travel", "₹80,000", "₹22,400", 28, "#a9b3a0"],
  ];
  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-[20px] font-medium tracking-[-0.4px] md:text-[22px]">Budgets · July 2026</h2>
        <span className="rounded-full bg-espresso px-3 py-1.5 text-[13px] font-medium text-white">New budget</span>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          ["Total budget", "₹7,40,000"],
          ["Spent so far", "₹5,64,600"],
          ["Blocked out of policy", "₹18,000"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-cream p-4">
            <div className="text-[13px] text-subtle">{k}</div>
            <div className="mt-1 text-[22px] font-medium tracking-[-0.5px]">{v}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-xl border border-line">
        <div className="hidden grid-cols-[1.4fr_1fr_1fr_1.4fr] border-b border-line px-4 py-2.5 text-[12px] text-subtle md:grid">
          <span>Team</span>
          <span>Budget</span>
          <span>Spent</span>
          <span>Usage</span>
        </div>
        {rows.map(([team, budget, spent, pct, color]) => (
          <div key={team} className="grid grid-cols-2 items-center gap-2 border-b border-line px-4 py-3.5 text-[14px] last:border-0 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
            <span className="font-medium">{team}</span>
            <span className="hidden text-muted md:block">{budget}</span>
            <span className="text-right text-muted md:text-left">{spent}</span>
            <span className="col-span-2 flex items-center gap-3 md:col-span-1">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream">
                <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
              </span>
              <span className="w-9 text-right text-[12px] text-subtle">{pct}%</span>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function AIScreen() {
  return (
    <div className="mx-auto max-w-[720px]">
      <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-cream px-4 py-3 text-[14px]">
        Which clients are late on payments this month, and how much is outstanding?
      </div>
      <div className="mt-6 flex gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-espresso text-white">
          <Icon d="M12 3c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5C9.1 9.9 11.4 7.6 12 3Z" size={16} />
        </span>
        <div className="min-w-0 flex-1 text-[14px] leading-[1.6]">
          <p>
            Three clients are past due, with <span className="font-medium">₹1,42,300</span> outstanding in total.
          </p>
          <div className="mt-4 rounded-xl border border-line">
            {[
              ["Northwind Traders", "12 days late", "₹68,000"],
              ["Blue Lotus Cafe", "6 days late", "₹42,300"],
              ["Kite Logistics", "3 days late", "₹32,000"],
            ].map(([c, l, v]) => (
              <div key={c} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0">
                <span className="min-w-0 truncate font-medium">{c}</span>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#fbeee6] px-2 py-0.5 text-[12px] text-[#b24f1f]">{l}</span>
                <span className="ml-auto">{v}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-muted">Want me to send a polite reminder to all three?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-espresso px-3 py-1.5 text-[13px] text-white">Send reminders</span>
            <span className="rounded-full border border-line px-3 py-1.5 text-[13px]">Show invoices</span>
          </div>
        </div>
      </div>
      <div className="mt-8 flex items-center gap-3 rounded-2xl border border-line px-4 py-3 text-[14px] text-subtle">
        Ask anything about your finances…
        <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-full bg-espresso text-white">↑</span>
      </div>
    </div>
  );
}

export default function AppWindow({ kind }: { kind: PreviewKind }) {
  const s = SCREENS[kind];
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-t-2xl border border-b-0 border-line bg-white shadow-[0_30px_80px_-40px_rgba(59,40,29,0.35)]">
      {/* Window chrome */}
      <div className="relative flex h-10 items-center px-4">
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-3 w-3 rounded-full bg-[#e3e0dc]" />
          ))}
        </div>
        <span className="absolute left-1/2 -translate-x-1/2 rounded-md bg-cream px-3 py-0.5 text-[13px] text-subtle">app.finlio.com</span>
      </div>

      {/* App top bar */}
      <div className="flex h-14 items-center gap-3 whitespace-nowrap border-y border-line px-4 text-[14px] md:px-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-espresso text-[14px] font-semibold text-white">f</span>
        <span className="hidden text-line sm:inline">/</span>
        <span className="hidden font-medium sm:inline">Acme Studio</span>
        <span className="text-line">/</span>
        <span className="text-subtle">{s.crumb}</span>
        <span className="hidden text-line md:inline">/</span>
        <span className="hidden font-medium md:inline">{s.item}</span>
        <span className="ml-auto hidden h-9 w-[260px] items-center gap-2 rounded-lg border border-line px-3 text-subtle lg:flex">
          <Icon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4" size={16} />
          Search
          <span className="ml-auto rounded bg-cream px-1.5 text-[11px]">⌘K</span>
        </span>
        <span className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-[18px] leading-none text-white lg:ml-0">+</span>
      </div>

      <div className="flex h-[480px] md:h-[560px]">
        {/* Icon rail */}
        <div className="hidden w-[58px] shrink-0 flex-col items-center gap-5 border-r border-line pt-5 text-subtle md:flex">
          {RAIL.map((d, i) => (
            <span key={d} className={i === s.railActive ? "text-black" : ""}>
              <Icon d={d} size={20} />
            </span>
          ))}
        </div>
        {/* Sidebar */}
        <div className="hidden w-[240px] shrink-0 border-r border-line p-3 text-[15px] lg:block">
          <div className="px-3 pb-3 pt-1 font-medium">{s.crumb}</div>
          {s.nav.map((n, i) => (
            <div key={n} className={`rounded-lg px-3 py-2 ${i === s.active ? "bg-cream font-medium" : "text-muted"}`}>
              {n}
            </div>
          ))}
        </div>
        {/* Main */}
        <div className="min-w-0 flex-1 overflow-hidden p-4 md:p-8">
          {kind === "invoice" && <InvoiceScreen />}
          {kind === "spend" && <SpendScreen />}
          {kind === "ai" && <AIScreen />}
        </div>
      </div>
    </div>
  );
}
