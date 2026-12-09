import type { Enums } from "@/lib/supabase/types";

export type DocStatus = Enums<"doc_status">;
export type Tone = "gray" | "blue" | "green" | "amber" | "red" | "brown";

/** Display status: "overdue" is derived from the due date, never stored. */
export function docStatus(s: { status: DocStatus; kind?: string | null; due_date?: string | null; is_overdue?: boolean | null }, today?: string) {
  const overdue =
    s.is_overdue ?? (s.kind !== "quote" && (s.status === "sent" || s.status === "partially_paid") && !!s.due_date && !!today && s.due_date < today);
  if (overdue) return { label: "Overdue", tone: "red" as Tone };
  const map: Record<DocStatus, { label: string; tone: Tone }> = {
    draft: { label: "Draft", tone: "gray" },
    sent: { label: s.kind === "quote" ? "Sent" : "Open", tone: "blue" },
    partially_paid: { label: "Partially paid", tone: "amber" },
    paid: { label: "Paid", tone: "green" },
    void: { label: "Void", tone: "gray" },
    accepted: { label: "Accepted", tone: "green" },
    declined: { label: "Declined", tone: "red" },
    converted: { label: "Invoiced", tone: "brown" },
  };
  return map[s.status];
}

export const METHOD_LABEL: Record<Enums<"payment_method">, string> = {
  upi: "UPI",
  card: "Card",
  netbanking: "Net banking",
  wallet: "Wallet",
  bank_transfer: "Bank transfer",
  cash: "Cash",
  cheque: "Cheque",
  other: "Other",
};
