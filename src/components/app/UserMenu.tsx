"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { Avatar } from "./ui";

export default function UserMenu({ name, email, compact = false }: { name: string; email: string; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Account"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={compact ? "rounded-full ring-offset-2 transition hover:ring-2 hover:ring-line" : "flex w-full items-center gap-3 rounded-[10px] p-1.5 text-left hover:bg-cream"}
      >
        <Avatar name={name} size={compact ? 30 : 36} />
        {!compact && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-medium">{name}</span>
              <span className="block truncate text-[12.5px] text-black/50">{email}</span>
            </span>
            <Icon name="chevronsUpDown" size={16} className="text-black/40" />
          </>
        )}
      </button>
      {open && (
        <div className={`animate-pop absolute z-50 w-60 rounded-xl border border-line bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.18)] ${compact ? "bottom-0 left-11" : "bottom-14 left-0"}`}>
          <div className="px-2.5 py-2">
            <div className="truncate text-[14px] font-medium">{name}</div>
            <div className="truncate text-[12.5px] text-black/50">{email}</div>
          </div>
          <div className="my-1 h-px bg-line" />
          <Link href="/app/settings/profile" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] hover:bg-cream">
            <Icon name="user" size={16} className="text-black/55" /> Profile
          </Link>
          <Link href="/app/settings" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] hover:bg-cream">
            <Icon name="settings" size={16} className="text-black/55" /> Settings
          </Link>
          <Link href="/" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] hover:bg-cream">
            <Icon name="globe" size={16} className="text-black/55" /> finlio website
          </Link>
          <div className="my-1 h-px bg-line" />
          <form action="/auth/signout" method="post">
            <button type="submit" className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-[#b42318] hover:bg-[#fdf3f1]">
              <Icon name="logout" size={16} /> Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
