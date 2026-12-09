import type { Product, Tone } from "@/lib/products";

const TAG: Record<Tone, string> = {
  green: "bg-[#ecf5ee] text-[#2f7a45]",
  red: "bg-[#fdecea] text-[#c0392b]",
  amber: "bg-[#fdf3e2] text-[#a3620a]",
  neutral: "bg-cream text-black/70",
};

const BAR: Record<Tone, string> = {
  green: "#2f7a45",
  red: "#c0392b",
  amber: "#d9622b",
  neutral: "#3b281d",
};

type Mock = Product["sections"][number]["mock"];

/** A small product-UI card built from data, used in the deep-dive sections. */
export default function MockCard({ mock }: { mock: Mock }) {
  return (
    <div className="w-full max-w-[520px] rounded-2xl bg-white p-5 shadow-[0_30px_60px_-35px_rgba(0,0,0,0.4)] md:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="text-[17px] tracking-[-0.4px] md:text-[19px]">{mock.title}</div>
        {mock.meta && <div className="shrink-0 pt-1 text-[12px] text-subtle">{mock.meta}</div>}
      </div>

      <div className="mt-5 divide-y divide-line border-y border-line">
        {mock.rows.map((r) => (
          <div key={r.label} className="py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-[14px] tracking-[-0.2px]">{r.label}</div>
                {r.sub && (
                  <div className={`mt-0.5 truncate text-[12px] ${r.tone === "red" && !r.tag ? "text-[#c0392b]" : "text-subtle"}`}>
                    {r.sub}
                  </div>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-[14px] font-medium tracking-[-0.2px]">{r.value}</span>
                {r.tag && (
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${TAG[r.tone ?? "neutral"]}`}>{r.tag}</span>
                )}
              </div>
            </div>
            {r.pct !== undefined && (
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-cream">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${r.pct}%`, background: BAR[r.tone ?? "neutral"] }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {mock.note && (
        <div className={`mt-4 rounded-lg px-3 py-2.5 text-[12px] ${TAG[mock.note.tone]}`}>{mock.note.text}</div>
      )}
    </div>
  );
}
