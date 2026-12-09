/** Small app-window mockup of a Finlio invoice, used in the Products menu. */
export default function InvoicePreview() {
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
        <span className="text-subtle">Invoices</span>
        <span className="text-line">/</span>
        <span className="font-medium">INV-2026-0128</span>
        <span className="ml-auto flex h-7 w-28 items-center gap-2 rounded-md border border-line px-2 text-subtle">
          <svg width="12" height="12" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Search
          <span className="ml-auto rounded bg-cream px-1 text-[10px]">⌘K</span>
        </span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-espresso text-[14px] leading-none text-white">
          +
        </span>
      </div>

      <div className="grid h-full grid-cols-[150px_1fr]">
        {/* Sidebar */}
        <div className="border-r border-line p-3 text-[12px]">
          <div className="px-2 pb-2 font-medium">Invoices</div>
          <div className="rounded-md bg-cream px-2 py-1.5 font-medium">All invoices</div>
          <div className="px-2 py-1.5 text-subtle">Recurring</div>
          <div className="px-2 py-1.5 text-subtle">Payments</div>
          <div className="px-2 py-1.5 text-subtle">Accounting sync</div>
        </div>

        {/* Invoice detail */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-medium tracking-[-0.3px]">INV-2026-0128</span>
            <span className="flex items-center gap-1 rounded-full bg-[#ecf5ee] px-2 py-0.5 text-[11px] font-medium text-[#2f7a45]">
              <svg width="11" height="11" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="m8 12 3 3 5-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
              Paid
            </span>
          </div>
          <div className="mt-3 grid grid-cols-[1fr_150px] gap-3">
            <div className="rounded-lg border border-line p-3">
              <div className="h-1 rounded-full bg-espresso" />
              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-2/3 rounded bg-cream" />
                <div className="h-1.5 w-1/2 rounded bg-cream" />
                <div className="h-1.5 w-3/4 rounded bg-cream" />
              </div>
              <div className="mt-3 flex justify-between border-t border-line pt-2 text-[11px]">
                <span className="text-subtle">Total</span>
                <span className="font-medium">₹48,500.00</span>
              </div>
            </div>
            <div className="space-y-1.5 text-[11px]">
              {[
                ["Date", "24.07.2026"],
                ["Due", "23.08.2026"],
                ["Synced", "Tally · Zoho"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between rounded-md bg-cream px-2 py-1.5">
                  <span className="text-subtle">{k}</span>
                  <span>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
