"use client";

import Link from "next/link";
import { useState } from "react";
import Reveal from "@/components/Reveal";
import type { Plan } from "@/lib/pricing";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function Check({ light }: { light?: boolean }) {
  return (
    <span
      className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ${light ? "bg-white/15" : "bg-cream"}`}
    >
      <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 12.5 10 17l9-10"
          stroke="currentColor"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/** Monthly / yearly switch plus the four plan cards. */
export default function PlanCards({ plans }: { plans: Plan[] }) {
  const [yearly, setYearly] = useState(true);

  return (
    <>
      <div className="flex justify-center">
        <div
          role="radiogroup"
          aria-label="Billing period"
          className="relative grid grid-cols-2 rounded-full bg-cream p-1 text-[14px] font-medium"
        >
          {/* Sliding indicator */}
          <span
            aria-hidden="true"
            className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-transform duration-500 ease-[cubic-bezier(0.2,0.75,0.25,1)]"
            style={{ transform: yearly ? "translateX(100%)" : "none" }}
          />
          {[
            ["Monthly", false],
            ["Yearly", true],
          ].map(([label, value]) => (
            <button
              key={String(label)}
              type="button"
              role="radio"
              aria-checked={yearly === value}
              onClick={() => setYearly(value as boolean)}
              className={`relative z-10 flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 transition-colors duration-300 ${yearly === value ? "text-black" : "text-muted hover:text-black"}`}
            >
              {label}
              {value && (
                <span className="rounded-full bg-[#ecf5ee] px-2 py-0.5 text-[12px] text-[#2f7a45]">
                  Save 20%
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((p, i) => {
          const price = yearly ? p.yearly : p.monthly;
          const dark = p.featured;
          return (
            <Reveal key={p.id} delay={i * 90} className="h-full">
              <article
                className={`group h-full relative flex flex-col overflow-hidden rounded-2xl p-6 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.75,0.25,1)] hover:-translate-y-1.5 md:p-7 ${
                  dark
                    ? "bg-black text-white hover:shadow-[0_30px_60px_-25px_rgba(0,0,0,0.55)]"
                    : "border border-line bg-white hover:shadow-[0_24px_50px_-30px_rgba(0,0,0,0.3)]"
                }`}
              >
                {dark && (
                  <span
                    aria-hidden="true"
                    className="animate-glow pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#9a7a60] blur-3xl"
                  />
                )}
                <div className="relative flex items-center justify-between gap-3">
                  <h2 className="text-[22px] tracking-[-0.5px]">{p.name}</h2>
                  {dark && (
                    <span className="rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-black">
                      Most popular
                    </span>
                  )}
                </div>
                <p
                  className={`mt-2 min-h-[42px] text-[14px] leading-[1.45] ${dark ? "text-white/70" : "text-muted"}`}
                >
                  {p.blurb}
                </p>

                <div className="mt-6 flex items-end gap-1.5">
                  <span
                    key={`${p.id}-${yearly}`}
                    className="animate-price text-[44px] leading-none tracking-[-1.5px]"
                  >
                    {price === null
                      ? p.priceLabel
                      : price === 0
                        ? "₹0"
                        : inr(price)}
                  </span>
                  {price !== null && (
                    <span
                      className={`pb-1 text-[14px] ${dark ? "text-white/60" : "text-subtle"}`}
                    >
                      {price === 0 ? "forever" : "/ month"}
                    </span>
                  )}
                </div>
                <p
                  key={`${p.id}-note-${yearly}`}
                  className={`animate-fade-up mt-2 min-h-[20px] text-[13px] ${dark ? "text-white/60" : "text-subtle"}`}
                >
                  {price === null
                    ? "Tailored to your team"
                    : price === 0
                      ? "No card required"
                      : yearly
                        ? `${inr(price * 12)} billed yearly, plus GST`
                        : "Billed monthly, plus GST"}
                </p>

                <Link
                  href={p.cta.href}
                  className={`btn relative mt-6 w-full ${dark ? "bg-white text-black hover:opacity-90" : p.monthly === null ? "btn-secondary" : "btn-primary"}`}
                >
                  {p.cta.label}
                  <span
                    aria-hidden="true"
                    className="ml-1.5 inline-block transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>

                <div
                  className={`relative mt-7 border-t pt-6 ${dark ? "border-white/15" : "border-line"}`}
                >
                  <p
                    className={`text-[13px] font-medium ${dark ? "text-white/80" : ""}`}
                  >
                    {p.includesFrom
                      ? `Everything in ${p.includesFrom}, plus:`
                      : "Includes:"}
                  </p>
                  <ul className="mt-4 space-y-3 text-[14px] leading-[1.4]">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2.5">
                        <Check light={dark} />
                        <span className={dark ? "text-white/90" : ""}>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </>
  );
}
