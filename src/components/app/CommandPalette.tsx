"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon, type IconName } from "./icons";
import { ALL_ITEMS, CREATE } from "./nav";
import { searchAll, type SearchHit } from "@/app/app/search-action";

type Entry = { href: string; title: string; subtitle?: string; icon: IconName; group: string };

const STATIC: Entry[] = [
  ...ALL_ITEMS.flatMap((i) => [
    { href: i.href, title: i.label, icon: i.icon, group: "Go to" },
    ...(i.sub ?? []).filter((s) => s.href !== i.href).map((s) => ({ href: s.href, title: s.label, subtitle: i.label, icon: i.icon, group: "Go to" })),
  ]),
  ...CREATE.map((c) => ({ href: c.href, title: `New ${c.label.toLowerCase()}`, icon: c.icon, group: "Create" })),
];

const HIT_ICON: Record<SearchHit["kind"], IconName> = { customer: "customers", invoice: "invoice", quote: "quote" };

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setHits([]);
      setIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setHits([]);
      return;
    }
    let live = true;
    const t = setTimeout(async () => {
      const res = await searchAll(q).catch(() => []);
      if (live) setHits(res);
    }, 160);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [q]);

  const entries = useMemo(() => {
    const term = q.trim().toLowerCase();
    const stat = term ? STATIC.filter((e) => `${e.title} ${e.subtitle ?? ""}`.toLowerCase().includes(term)) : STATIC.slice(0, 12);
    const found: Entry[] = hits.map((h) => ({ href: h.href, title: h.title, subtitle: h.subtitle, icon: HIT_ICON[h.kind], group: "Results" }));
    return [...found, ...stat];
  }, [q, hits]);

  useEffect(() => setIndex(0), [entries.length]);

  if (!open) return null;

  const go = (e: Entry | undefined) => {
    if (!e) return;
    onClose();
    router.push(e.href);
  };

  let lastGroup = "";
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="animate-fade absolute inset-0 bg-black/25 backdrop-blur-[2px]" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Search" className="animate-pop relative w-full max-w-[560px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_64px_-12px_rgba(0,0,0,0.3)]">
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          <Icon name="search" size={18} className="text-black/45" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setIndex((i) => Math.min(i + 1, entries.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setIndex((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(entries[index]);
              }
            }}
            placeholder="Search customers, invoices, or jump to…"
            className="h-[52px] flex-1 bg-transparent text-[15px] outline-none placeholder:text-black/40"
            aria-label="Search"
          />
          <kbd className="rounded-md bg-black/[0.06] px-1.5 py-0.5 text-[11px] text-black/50">Esc</kbd>
        </div>
        <ul data-lenis-prevent className="max-h-[360px] overflow-y-auto p-1.5" role="listbox">
          {entries.length === 0 && <li className="px-3 py-8 text-center text-[14px] text-black/50">No results for “{q}”</li>}
          {entries.map((e, i) => {
            const header = e.group !== lastGroup ? e.group : null;
            lastGroup = e.group;
            return (
              <li key={`${e.group}-${e.href}-${i}`}>
                {header && <div className="px-2.5 pt-2.5 pb-1 text-[11.5px] font-medium text-black/40">{header}</div>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === index}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => go(e)}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left ${i === index ? "bg-cream" : ""}`}
                >
                  <Icon name={e.icon} size={17} className="text-black/55" />
                  <span className="min-w-0 flex-1 truncate text-[14px]">{e.title}</span>
                  {e.subtitle && <span className="max-w-[45%] truncate text-[12.5px] text-black/45">{e.subtitle}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
