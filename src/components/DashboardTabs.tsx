"use client";

import { useEffect, useState } from "react";

const TABS = [
  {
    title: "Ask anything",
    body: "Ask Finlio AI about revenue, spend or unpaid invoices in plain language – and get answers with the receipts attached.",
  },
  {
    title: "Cash-flow insights",
    body: "Finlio AI forecasts your cash flow from open invoices and upcoming spend, and tells you what to change before it matters.",
  },
  {
    title: "Automations",
    body: "Let Finlio AI chase late invoices, match every transaction and flag unusual spend while you get on with your day.",
  },
];

const DURATION = 6000;

function Panel({ tab }: { tab: number }) {
  if (tab === 0) {
    return (
      <div className="flex min-h-[460px] flex-col p-6 text-[14px] leading-[1.45] md:p-8">
        <div className="text-[18px] tracking-[-0.4px]">Finlio AI</div>
        <div className="mt-6 ml-auto w-fit max-w-[75%] rounded-2xl rounded-br-md bg-espresso px-4 py-2.5 text-white">
          Which clients still owe us money, and how much?
        </div>
        <div className="mt-5 flex gap-3">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sand text-[13px]">✦</span>
          <div className="min-w-0 flex-1">
            <p>
              You have <span className="font-medium">₹3,84,200</span> outstanding across 4 invoices. Two are overdue:
            </p>
            <div className="mt-3 divide-y divide-line rounded-xl border border-line">
              {[
                ["Northwind Traders", "INV-0119 · 12 days overdue", "₹1,48,000", true],
                ["Lumos Design", "INV-0124 · 4 days overdue", "₹96,200", true],
                ["Atlas Labs", "INV-0127 · due in 6 days", "₹84,000", false],
                ["Veda Foods", "INV-0128 · due in 14 days", "₹56,000", false],
              ].map(([n, d, v, late]) => (
                <div key={n as string} className="flex items-center justify-between px-4 py-2.5">
                  <div>
                    <div className="text-[13px]">{n}</div>
                    <div className={`text-[12px] ${late ? "text-[#c0392b]" : "text-subtle"}`}>{d}</div>
                  </div>
                  <span className="text-[13px] font-medium">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Send reminders to overdue clients", "Forecast this month"].map((a) => (
                <span key={a} className="rounded-full border border-line px-3 py-1.5 text-[12px]">
                  {a}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-auto flex items-center gap-2 rounded-xl border border-line px-4 py-3 text-[13px] text-subtle">
          Ask Finlio AI anything…
          <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-espresso text-[12px] text-white">↑</span>
        </div>
      </div>
    );
  }
  if (tab === 1) {
    return (
      <div className="p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[12px] text-subtle">● Cash in bank</div>
            <div className="mt-1 text-[24px] tracking-[-0.6px] md:text-[30px] md:tracking-[-0.8px]">₹21,25,304.41</div>
          </div>
          <div className="sm:text-right">
            <div className="text-[12px] text-subtle">AI forecast · 30 days</div>
            <div className="mt-1 text-[24px] tracking-[-0.6px] md:text-[30px] md:tracking-[-0.8px]">₹40,04,531</div>
          </div>
        </div>
        <svg viewBox="0 0 600 220" preserveAspectRatio="none" className="mt-6 h-[160px] w-full md:h-[220px]" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1="0" x2="600" y1={20 + i * 60} y2={20 + i * 60} stroke="#eee" />
          ))}
          <path
            d="M0 200 C60 190 90 170 140 165 S220 140 270 130 360 100 410 92 480 70 600 40"
            stroke="#c9c3bc"
            strokeWidth="2"
            strokeDasharray="4 5"
            fill="none"
          />
          <path
            d="M0 205 C50 198 80 185 130 176 S210 160 260 140 330 120 380 112"
            stroke="#3b6fd6"
            strokeWidth="2.5"
            fill="none"
          />
          <circle cx="380" cy="112" r="5" fill="#3b6fd6" />
        </svg>
        <div className="mt-4 grid grid-cols-2 gap-4">
          {[
            ["Invoices paid on time", "86%"],
            ["Spend vs budget", "92%"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-line p-4">
              <div className="text-[12px] text-subtle">{k}</div>
              <div className="mt-1 text-[22px] tracking-[-0.5px]">{v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3 p-6 md:p-8">
      <div className="text-[18px] tracking-[-0.4px]">Automations by Finlio AI</div>
      {[
        ["Chase overdue invoices", "Every 3 days · 12 sent this week", true],
        ["Flag unusual spend", "Anomaly detection · 3 flagged this week", true],
        ["Auto-match receipts", "OCR + bank feed · 312 matched", true],
        ["Draft recurring invoices", "1st of every month · review before sending", false],
      ].map(([t, d, on]) => (
        <div key={t as string} className="flex items-center justify-between rounded-xl border border-line p-4">
          <div>
            <div className="text-[14px]">{t}</div>
            <div className="mt-0.5 text-[12px] text-subtle">{d}</div>
          </div>
          <span className={`flex h-6 w-10 items-center rounded-full p-0.5 ${on ? "bg-espresso" : "bg-line"}`}>
            <span className={`h-5 w-5 rounded-full bg-white transition-transform ${on ? "translate-x-4" : ""}`} />
          </span>
        </div>
      ))}
    </div>
  );
}

export default function DashboardTabs() {
  const [tab, setTab] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setTab((v) => (v + 1) % TABS.length), DURATION);
    return () => window.clearTimeout(t);
  }, [tab, cycle]);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[390px_1fr] lg:gap-[60px]">
      <div className="flex min-w-0 flex-col">
        <h3 className="t-eyebrow">Finlio AI</h3>
        <p className="t-h3 mt-4">Your finance team’s smartest member</p>
        <p className="mt-4 text-[18px] leading-[1.3] tracking-[-0.36px]">
          Finlio AI works across your invoices, payments and spend – answering questions, reconciling transactions and drafting invoices for you.
        </p>

        <ul className="mt-auto pt-12">
          {TABS.map((t, i) => (
            <li key={t.title} className="relative border-t border-line">
              {i === tab && (
                <span
                  key={`${tab}-${cycle}`}
                  className="absolute -top-px left-0 h-px w-full origin-left bg-black"
                  style={{ animation: `progress ${DURATION}ms linear both` }}
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setTab(i);
                  setCycle((c) => c + 1);
                }}
                className="block w-full py-4 text-left"
              >
                <span className="text-[16px] font-medium tracking-[-0.3px]">{t.title}</span>
                <span
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                    i === tab ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <span className="overflow-hidden">
                    <span className="block pt-2 text-[14px] leading-[1.4] text-muted">{t.body}</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0 rounded-2xl bg-sand p-3 md:p-10">
        <div key={tab} className="animate-fade-up min-h-[460px] rounded-xl bg-white shadow-[0_20px_60px_-30px_rgba(0,0,0,0.25)]">
          <Panel tab={tab} />
        </div>
      </div>
    </div>
  );
}
