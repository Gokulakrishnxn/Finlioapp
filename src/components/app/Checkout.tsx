"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Spinner, TextField } from "./form";
import { Icon } from "./icons";
import { btn } from "./ui";
import { payInvoice, payLink } from "@/app/(public)/actions";
import { money } from "@/lib/format";
import { toPaise } from "@/lib/invoice-math";

const METHODS = [
  { key: "upi", label: "UPI", icon: "upi" },
  { key: "card", label: "Card", icon: "card" },
  { key: "netbanking", label: "Net banking", icon: "bank" },
] as const;
const BANKS = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra Bank", "Other bank"];

/** Test-mode checkout. No real payment details are collected: a gateway replaces this later. */
export default function Checkout({ kind, token, amount, payee }: { kind: "invoice" | "link"; token: string; amount: number | null; payee: string }) {
  const router = useRouter();
  const [method, setMethod] = useState<(typeof METHODS)[number]["key"]>("upi");
  const [bank, setBank] = useState(BANKS[0]);
  const [custom, setCustom] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ amount: number; ref: string } | null>(null);
  const [pending, start] = useTransition();

  const payable = amount ?? toPaise(custom || 0) ?? 0;

  const pay = () =>
    start(async () => {
      setError("");
      if (!amount && payable < 100) return setError("Enter an amount of at least ₹1.");
      const res = kind === "invoice" ? await payInvoice(token, method, { name, email }) : await payLink(token, amount ? null : payable, method, { name, email });
      if (!res.ok) return setError(res.error);
      setDone(res.data!);
      router.refresh();
    });

  if (done) {
    return (
      <div className="animate-pop text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f3ec] text-[#22703d]">
          <Icon name="check" size={28} strokeWidth={2.4} />
        </div>
        <h2 className="mt-4 text-[20px] font-semibold tracking-[-0.01em]">Payment successful</h2>
        <p className="mt-1 text-[14px] text-black/60">
          {money(done.amount)} paid to {payee}
        </p>
        <dl className="mt-5 space-y-1.5 rounded-xl bg-[#f8f7f5] p-4 text-left text-[13px]">
          <div className="flex justify-between">
            <dt className="text-black/55">Reference</dt>
            <dd className="font-mono">{done.ref}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-black/55">Method</dt>
            <dd>{METHODS.find((m) => m.key === method)?.label}</dd>
          </div>
        </dl>
        <p className="mt-4 text-[12px] text-black/45">This was a test payment – no money moved.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        pay();
      }}
      className="space-y-4"
    >
      {amount == null && <TextField label="Amount" prefix="₹" inputMode="decimal" placeholder="0.00" required value={custom} onChange={(e) => setCustom(e.target.value)} />}
      <div role="tablist" aria-label="Payment method" className="grid grid-cols-3 gap-1 rounded-xl bg-black/[0.05] p-1">
        {METHODS.map((m) => (
          <button
            key={m.key}
            type="button"
            role="tab"
            aria-selected={method === m.key}
            onClick={() => setMethod(m.key)}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[13px] transition-all ${method === m.key ? "bg-white font-medium shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "text-black/60 hover:text-black"}`}
          >
            <Icon name={m.icon} size={15} /> {m.label}
          </button>
        ))}
      </div>

      <div key={method} className="animate-fade rounded-xl border border-dashed border-black/15 px-4 py-3.5 text-[13px] text-black/60">
        {method === "upi" && <p>In test mode you don&apos;t need a UPI app. A real UPI request or QR code will appear here once payments go live.</p>}
        {method === "card" && <p>In test mode no card details are needed. Card entry will appear here once payments go live.</p>}
        {method === "netbanking" && (
          <label className="block">
            <span className="mb-1.5 block text-black/70">Choose your bank</span>
            <select value={bank} onChange={(e) => setBank(e.target.value)} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-[14px] text-black outline-none focus:border-black/40">
              {BANKS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Your name" hint="Optional" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        <TextField label="Email for receipt" hint="Optional" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </div>

      {error && (
        <p role="alert" className="animate-fade rounded-lg bg-[#fdf3f1] px-3 py-2 text-[13px] text-[#b42318]">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className={btn("primary", "lg", "w-full")}>
        {pending ? <Spinner /> : <Icon name="lock" size={15} />}
        Pay {payable ? money(payable) : ""}
      </button>
      <p className="text-center text-[12px] text-black/45">Test payment · no money will move</p>
    </form>
  );
}
