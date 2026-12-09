/** Small app-window mockup of the Finlio AI assistant, used in the Products menu. */
function Sparkle({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5ZM19 15.5c.3 2 1.2 2.9 3 3.2-1.8.3-2.7 1.2-3 3.2-.3-2-1.2-2.9-3-3.2 1.8-.3 2.7-1.2 3-3.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function AIPreview() {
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
        <span className="flex items-center gap-1 font-medium">
          <Sparkle /> Finlio AI
        </span>
        <span className="ml-auto rounded-full bg-cream px-2.5 py-1 text-[11px] text-subtle">New chat</span>
      </div>

      {/* Conversation */}
      <div className="space-y-3 p-4 text-[12px] leading-[1.45]">
        <div className="ml-auto w-fit max-w-[75%] rounded-2xl rounded-br-md bg-espresso px-3 py-2 text-white">
          Why did software spend jump in July?
        </div>

        <div className="flex gap-2.5">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cream text-espresso">
            <Sparkle />
          </span>
          <div className="min-w-0 flex-1">
            <p>
              Software spend rose <span className="font-medium">₹38,400 (+46%)</span>. Most of it comes from two new
              annual plans:
            </p>
            <div className="mt-2 divide-y divide-line rounded-lg border border-line">
              {[
                ["Figma – annual renewal", "₹24,000"],
                ["Notion – 12 new seats", "₹10,800"],
                ["Other subscriptions", "₹3,600"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between px-2.5 py-1.5">
                  <span className="text-muted">{k}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-1.5">
              {["Set a budget alert", "Show unused seats"].map((a) => (
                <span key={a} className="rounded-full border border-line px-2.5 py-1 text-[11px]">
                  {a}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-subtle">
          <Sparkle size={11} />
          Ask Finlio AI anything…
          <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-espresso text-[11px] text-white">
            ↑
          </span>
        </div>
      </div>
    </div>
  );
}
