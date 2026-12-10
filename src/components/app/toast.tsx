"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

type T = { id: number; message: string; tone: "ok" | "error" };
let seq = 0;

/** Fire-and-forget toast from any client component. */
export function toast(message: string, tone: T["tone"] = "ok") {
  window.dispatchEvent(new CustomEvent("finlio:toast", { detail: { id: ++seq, message, tone } }));
}

export function Toaster() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const t = (e as CustomEvent<T>).detail;
      setItems((xs) => [...xs.slice(-2), t]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== t.id)), 3800);
    };
    window.addEventListener("finlio:toast", on);
    return () => window.removeEventListener("finlio:toast", on);
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 flex-col items-center gap-2">
      {items.map((t) => (
        <div key={t.id} className="animate-rise pointer-events-auto flex items-center gap-2.5 rounded-xl bg-black px-4 py-2.5 text-[14px] text-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.4)]">
          <span className={`flex h-5 w-5 items-center justify-center rounded-full text-snow ${t.tone === "ok" ? "bg-ok-strong" : "bg-bad"}`}>
            <Icon name={t.tone === "ok" ? "check" : "alert"} size={12} strokeWidth={2.4} />
          </span>
          {t.message}
        </div>
      ))}
    </div>
  );
}
