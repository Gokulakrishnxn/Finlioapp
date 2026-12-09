"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Dialog, SelectField, Spinner, TextField } from "./form";
import { Icon, type IconName } from "./icons";
import { toast } from "./toast";
import { btn } from "./ui";
import { deleteDraft, duplicateDocument, recordPayment, sendDocument, setQuoteStatus, voidDocument } from "@/app/app/invoices/actions";
import { fromPaise, toPaise } from "@/lib/invoice-math";
import { todayIso } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/status";

type Doc = { id: string; kind: "invoice" | "quote"; status: string; public_token: string; amount_due: number; converted_invoice_id: string | null; customer_email: string | null };

function MoreMenu({ items }: { items: { label: string; icon: IconName; onClick: () => void; danger?: boolean }[] }) {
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
      <button type="button" aria-label="More actions" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={btn("secondary", "md", "w-9 px-0")}>
        <Icon name="more" size={18} strokeWidth={2.6} />
      </button>
      {open && (
        <div role="menu" className="animate-pop absolute right-0 top-11 z-40 w-52 rounded-xl border border-line bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.18)]">
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                it.onClick();
              }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[14px] ${it.danger ? "text-[#b42318] hover:bg-[#fdf3f1]" : "hover:bg-cream"}`}
            >
              <Icon name={it.icon} size={16} className={it.danger ? "" : "text-black/55"} />
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DocActions({ doc }: { doc: Doc }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [pay, setPay] = useState({ amount: fromPaise(doc.amount_due), method: "bank_transfer", paid_on: todayIso(), note: "" });
  const [payErr, setPayErr] = useState<Record<string, string>>({});
  const path = doc.kind === "quote" ? "quotes" : "invoices";
  const link = typeof window === "undefined" ? `/i/${doc.public_token}` : `${window.location.origin}/i/${doc.public_token}`;

  const run = (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    start(async () => {
      await fn();
      setBusy(null);
    });
  };

  const send = () =>
    run("send", async () => {
      const res = await sendDocument(doc.id);
      if (!res.ok) return toast(res.error, "error");
      await navigator.clipboard?.writeText(`${window.location.origin}/i/${doc.public_token}`).catch(() => {});
      toast(doc.customer_email ? `Sent ${res.data!.number} to ${doc.customer_email} · link copied` : `${res.data!.number} finalised · link copied`);
    });
  const copy = async () => {
    await navigator.clipboard?.writeText(link).catch(() => {});
    toast("Link copied");
  };
  const duplicate = (asKind?: "invoice") =>
    run("dup", async () => {
      const res = await duplicateDocument(doc.id, asKind);
      if (!res.ok) return toast(res.error, "error");
      toast(asKind ? "Converted to invoice" : "Duplicated as draft");
      router.push(`/app/${asKind ? "invoices" : path}/${res.data!.id}/edit`);
    });
  const voidIt = () => {
    if (!confirm("Void this document? It stays in your records but can't be paid.")) return;
    run("void", async () => {
      const res = await voidDocument(doc.id);
      toast(res.ok ? "Voided" : res.error, res.ok ? "ok" : "error");
    });
  };
  const remove = () => {
    if (!confirm("Delete this draft? This can't be undone.")) return;
    run("del", async () => {
      const res = await deleteDraft(doc.id);
      if (!res.ok) return toast(res.error, "error");
      toast("Draft deleted");
      router.push(`/app/${path}`);
    });
  };
  const quoteStatus = (s: "accepted" | "declined") =>
    run(s, async () => {
      const res = await setQuoteStatus(doc.id, s);
      toast(res.ok ? `Marked as ${s}` : res.error, res.ok ? "ok" : "error");
    });
  const submitPayment = () =>
    run("pay", async () => {
      const amount = toPaise(pay.amount);
      if (!amount) return setPayErr({ amount: "Enter an amount." });
      const res = await recordPayment(doc.id, { ...pay, amount, method: pay.method as keyof typeof METHOD_LABEL });
      if (!res.ok) {
        setPayErr(res.fieldErrors ?? {});
        return toast(res.error, "error");
      }
      setPayOpen(false);
      toast("Payment recorded");
    });

  const s = doc.status;
  const more: { label: string; icon: IconName; onClick: () => void; danger?: boolean }[] = [];
  if (s !== "draft") more.push({ label: "Copy public link", icon: "link", onClick: copy });
  if (s !== "draft" && s !== "void") more.push({ label: "View as customer", icon: "eye", onClick: () => window.open(`/i/${doc.public_token}`, "_blank") });
  more.push({ label: "Print / PDF", icon: "printer", onClick: () => window.print() });
  more.push({ label: "Duplicate", icon: "copy", onClick: () => duplicate() });
  if (doc.kind === "quote" && ["sent", "declined"].includes(s)) more.push({ label: "Mark as accepted", icon: "check", onClick: () => quoteStatus("accepted") });
  if (doc.kind === "quote" && ["sent", "accepted"].includes(s)) more.push({ label: "Mark as declined", icon: "close", onClick: () => quoteStatus("declined") });
  if (s === "draft") more.push({ label: "Delete draft", icon: "trash", onClick: remove, danger: true });
  else if (s !== "void" && s !== "paid" && s !== "converted") more.push({ label: "Void", icon: "close", onClick: voidIt, danger: true });

  const spin = (k: string) => (pending && busy === k ? <Spinner /> : null);

  return (
    <div className="flex flex-wrap items-center gap-2 no-print">
      {s === "draft" && (
        <>
          <button type="button" onClick={() => router.push(`/app/${path}/${doc.id}/edit`)} className={btn("secondary")}>
            <Icon name="edit" size={16} /> Edit
          </button>
          <button type="button" disabled={pending} onClick={send} className={btn("primary")}>
            {spin("send") ?? <Icon name="send" size={15} />} {doc.customer_email ? "Send" : "Finalise"} {doc.kind}
          </button>
        </>
      )}
      {doc.kind === "invoice" && (s === "sent" || s === "partially_paid") && (
        <>
          <button type="button" disabled={pending} onClick={send} className={btn("secondary")} title="Email the invoice again">
            {spin("send") ?? <Icon name="send" size={15} />} Resend
          </button>
          <button type="button" onClick={() => setPayOpen(true)} className={btn("primary")}>
            <Icon name="wallet" size={16} /> Record payment
          </button>
        </>
      )}
      {doc.kind === "quote" && (s === "sent" || s === "accepted") && (
        <button type="button" disabled={pending} onClick={() => duplicate("invoice")} className={btn("primary")}>
          {spin("dup") ?? <Icon name="invoice" size={16} />} Convert to invoice
        </button>
      )}
      {doc.kind === "quote" && s === "converted" && doc.converted_invoice_id && (
        <button type="button" onClick={() => router.push(`/app/invoices/${doc.converted_invoice_id}`)} className={btn("primary")}>
          View invoice <Icon name="arrowRight" size={15} />
        </button>
      )}
      {(s === "paid" || s === "void") && (
        <button type="button" onClick={() => window.print()} className={btn("secondary")}>
          <Icon name="download" size={16} /> Download PDF
        </button>
      )}
      <MoreMenu items={more} />

      <Dialog open={payOpen} onClose={() => setPayOpen(false)} title="Record payment" description="For payments received outside Finlio – bank transfer, cash, cheque.">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitPayment();
          }}
          className="space-y-4"
        >
          <TextField label="Amount" prefix="₹" inputMode="decimal" value={pay.amount} onChange={(e) => setPay((p) => ({ ...p, amount: e.target.value }))} error={payErr.amount} />
          <div className="grid grid-cols-2 gap-3">
            <SelectField label="Method" value={pay.method} onChange={(e) => setPay((p) => ({ ...p, method: e.target.value }))}>
              {Object.entries(METHOD_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </SelectField>
            <TextField label="Received on" type="date" value={pay.paid_on} max={todayIso()} onChange={(e) => setPay((p) => ({ ...p, paid_on: e.target.value }))} error={payErr.paid_on} />
          </div>
          <TextField label="Reference" hint="Optional" placeholder="UTR / cheque number" value={pay.note} onChange={(e) => setPay((p) => ({ ...p, note: e.target.value }))} />
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setPayOpen(false)} className={btn("ghost")}>
              Cancel
            </button>
            <button type="submit" disabled={pending} className={btn("primary")}>
              {spin("pay")} Record payment
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
