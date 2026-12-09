"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./icons";

/** Search box that keeps `?q=` in the URL (debounced). */
export default function SearchInput({ placeholder = "Search…" }: { placeholder?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams(params.toString());
      if (q.trim()) next.set("q", q.trim());
      else next.delete("q");
      if (next.toString() !== params.toString()) router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
    }, 220);
    return () => clearTimeout(t);
  }, [q, params, pathname, router]);
  return (
    <div className="relative w-full sm:w-[260px]">
      <Icon name="search" size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-black/40" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-[10px] border border-line bg-white pr-3 pl-9 text-[14px] outline-none transition-[border,box-shadow] placeholder:text-black/40 hover:border-black/25 focus:border-black focus:shadow-[0_0_0_3px_rgba(0,0,0,0.06)]"
      />
    </div>
  );
}
