"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "./icons";
import { Badge } from "./ui";
import { dateTime } from "@/lib/format";

const KIND: Record<string, { label: string; icon: IconName }> = {
  invoice_sent: { label: "Invoice", icon: "invoice" },
  quote_sent: { label: "Quote", icon: "quote" },
  reminder: { label: "Reminder", icon: "bell" },
  receipt: { label: "Receipt", icon: "check" },
  payment_link: { label: "Payment link", icon: "link" },
};
const STATUS = { queued: { label: "Queued", tone: "amber" }, simulated: { label: "Test mode", tone: "gray" }, sent: { label: "Delivered", tone: "green" }, failed: { label: "Failed", tone: "red" } } as const;

export function EmailRow({ m }: { m: { id: string; kind: string; to_email: string; subject: string; body: string; status: keyof typeof STATUS; created_at: string; invoice_id: string | null } }) {
  const [open, setOpen] = useState(false);
  const k = KIND[m.kind] ?? { label: m.kind, icon: "mail" as IconName };
  return (
    <li>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#fbfaf9] md:px-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-black/70">
          <Icon name={k.icon} size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-medium">{m.subject}</div>
          <div className="truncate text-[13px] text-black/50">
            {k.label} · to {m.to_email}
          </div>
        </div>
        <span className="hidden sm:inline">
          <Badge tone={STATUS[m.status].tone}>{STATUS[m.status].label}</Badge>
        </span>
        <span className="hidden w-40 text-right text-[12.5px] text-black/50 md:block">{dateTime(m.created_at)}</span>
        <Icon name="chevronDown" size={16} className={`shrink-0 text-black/35 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="animate-fade border-t border-line bg-[#fbfaf9] px-4 py-4 md:px-5 md:pl-[68px]">
          <pre className="font-sans text-[13.5px] leading-[1.6] whitespace-pre-wrap text-black/75">{m.body}</pre>
          {m.invoice_id && (
            <Link href={`/app/invoices/${m.invoice_id}`} className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium hover:underline">
              View document <Icon name="arrowRight" size={14} />
            </Link>
          )}
        </div>
      )}
    </li>
  );
}
