/** Small app-window mockup of Finlio spend management, used in the Products menu. */
const BUDGETS = [
  { name: "Marketing", spent: "₹3,20,000", limit: "₹4,00,000", pct: 80, color: "#3b281d" },
  { name: "Travel", spent: "₹96,400", limit: "₹1,50,000", pct: 64, color: "#d9622b" },
  { name: "Software", spent: "₹1,12,000", limit: "₹1,20,000", pct: 93, color: "#c0392b" },
];

export default function SpendPreview() {
  return (
    <div
      aria-hidden="true"
      className="h-[300px] overflow-hidden rounded-tl-xl border-l border-t border-line bg-white shadow-[0_20px_50px_-30px_rgba(0,0,0,0.35)]"
    >
      {/* Window chrome */}
      <div className="relative flex h-8 items-center border-b border-line px-3">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e3e0dc]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e3e0dc]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e3e0dc]" />
        </div>
        <span className="absolute left-1/2 -translate-x-1/2 rounded-md bg-cream px-3 py-0.5 text-[11px] text-subtle">
          app.finlio.com
        </span>
      </div>

      {/* App top bar */}
      <div className="flex h-11 items-center gap-2 whitespace-nowrap border-b border-line px-4 text-[12px]">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-espresso text-[10px] font-semibold text-white">
          f
        </span>
        <span className="text-line">/</span>
        <span className="font-medium">Acme Studio</span>
        <span className="text-line">/</span>
        <span className="text-subtle">Spend</span>
        <span className="text-line">/</span>
        <span className="font-medium">Budgets</span>
        <span className="ml-auto rounded-full bg-cream px-2.5 py-1 text-[11px]">Q3 2026</span>
      </div>

      <div className="grid grid-cols-[1fr_170px] gap-4 p-4">
        {/* Budgets */}
        <div className="space-y-2.5">
          {BUDGETS.map((b) => (
            <div key={b.name} className="rounded-lg border border-line p-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium">{b.name}</span>
                <span className="text-subtle">
                  {b.spent} <span className="opacity-60">/ {b.limit}</span>
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream">
                <div className="h-full rounded-full" style={{ width: `${b.pct}%`, background: b.color }} />
              </div>
              {b.pct > 90 && <div className="mt-1.5 text-[10px] text-[#c0392b]">Limit reached soon · new spend needs approval</div>}
            </div>
          ))}
        </div>

        {/* Team card + reimbursement */}
        <div className="space-y-2.5">
          <div className="relative h-[92px] rounded-lg bg-gradient-to-br from-[#5b4636] to-[#2b1f17] p-2.5 text-white">
            <div className="text-[9px] uppercase tracking-[0.12em] opacity-60">Team card</div>
            <div className="mt-1 text-[11px]">Design team</div>
            <span className="absolute right-2.5 top-2.5 h-3.5 w-5 rounded-sm bg-gradient-to-br from-[#e8d9a8] to-[#b8a46a]" />
            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between">
              <span className="text-[10px] opacity-70">•••• 4821</span>
              <span className="text-[13px] font-semibold tracking-[-0.5px]">finlio</span>
            </div>
          </div>
          <div className="rounded-lg bg-cream p-2.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="font-medium">Reimbursement</span>
              <span className="rounded-full bg-[#ecf5ee] px-1.5 py-0.5 text-[10px] font-medium text-[#2f7a45]">Approved</span>
            </div>
            <div className="mt-1 text-subtle">Priya S. · Client lunch</div>
            <div className="mt-1 font-medium">₹2,840.00</div>
          </div>
        </div>
      </div>
    </div>
  );
}
