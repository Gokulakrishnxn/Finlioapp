"use client";

import { useState } from "react";

type Point = { label: string; month: string; amount: number }; // amount in paise

const inr = (p: number) => "₹" + Math.round(p / 100).toLocaleString("en-IN");
const short = (p: number) => {
  const r = p / 100;
  if (r >= 1e7) return `₹${(r / 1e7).toFixed(1)}Cr`;
  if (r >= 1e5) return `₹${(r / 1e5).toFixed(1)}L`;
  if (r >= 1e3) return `₹${(r / 1e3).toFixed(0)}k`;
  return `₹${Math.round(r)}`;
};

/** Single-series monthly bars: one ink, rounded data-ends on the baseline, hover tooltip, table fallback. */
export default function CollectionsChart({ data }: { data: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const max = Math.max(...data.map((d) => d.amount), 1);
  const H = 140;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[14px] font-semibold">Collected, last 6 months</h2>
        <button type="button" onClick={() => setTable((t) => !t)} className="text-[12.5px] text-black/50 underline-offset-4 hover:text-black hover:underline">
          {table ? "Show chart" : "Show table"}
        </button>
      </div>
      {table ? (
        <table className="w-full text-[13px]">
          <tbody>
            {data.map((d) => (
              <tr key={d.month} className="border-t border-line first:border-0">
                <td className="py-1.5 text-black/60">{d.label}</td>
                <td className="tnum py-1.5 text-right">{inr(d.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative" onMouseLeave={() => setHover(null)}>
          <div className="relative flex items-end gap-[2px] border-b border-black/15" style={{ height: H }}>
            {data.map((d, i) => {
              const h = d.amount ? Math.max(4, (d.amount / max) * (H - 18)) : 0;
              return (
                <div key={d.month} className="relative flex h-full flex-1 items-end justify-center" onMouseEnter={() => setHover(i)}>
                  {/* hit target is the full column, larger than the mark */}
                  <div
                    className={`w-[min(36px,60%)] rounded-t-[4px] transition-[height,background] duration-500 ease-out ${hover === i ? "bg-black" : "bg-espresso"} ${hover !== null && hover !== i ? "opacity-40" : ""}`}
                    style={{ height: h }}
                  />
                  {hover === i && (
                    <div className="animate-fade pointer-events-none absolute z-10 -translate-y-2 whitespace-nowrap rounded-lg bg-black px-2.5 py-1.5 text-[12px] text-white shadow-lg" style={{ bottom: h }}>
                      <div className="text-white/60">{d.label}</div>
                      <div className="tnum font-medium">{inr(d.amount)}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-[2px]">
            {data.map((d, i) => (
              <div key={d.month} className={`flex-1 text-center text-[11.5px] ${hover === i ? "text-black" : "text-black/45"}`}>
                {d.label.slice(0, 3)}
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute top-0 right-0 text-[11px] text-black/35">{short(max)}</div>
        </div>
      )}
    </div>
  );
}
