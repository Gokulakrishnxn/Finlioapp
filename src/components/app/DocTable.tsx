import Link from "next/link";
import { Badge } from "./ui";
import { date, money } from "@/lib/format";
import { docStatus, type DocStatus } from "@/lib/status";

export type DocRow = {
  id: string | null;
  kind: "invoice" | "quote" | null;
  number: string | null;
  status: DocStatus | null;
  customer_name: string | null;
  issue_date: string | null;
  due_date: string | null;
  total: number | null;
  amount_due: number | null;
  is_overdue: boolean | null;
};

/** Invoice / quote list: a table from md up, stacked rows on phones. */
export default function DocTable({ rows, showCustomer = true }: { rows: DocRow[]; showCustomer?: boolean }) {
  const base = (r: DocRow) => `/app/${r.kind === "quote" ? "quotes" : "invoices"}/${r.id}`;
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <table className="hidden w-full text-[14px] md:table">
        <thead>
          <tr className="border-b border-line text-left text-[12.5px] text-black/50">
            <th className="py-2.5 pl-5 font-medium">Number</th>
            {showCustomer && <th className="py-2.5 font-medium">Customer</th>}
            <th className="py-2.5 font-medium">Status</th>
            <th className="py-2.5 font-medium">Date</th>
            <th className="py-2.5 font-medium">{rows[0]?.kind === "quote" ? "Valid until" : "Due"}</th>
            <th className="py-2.5 pr-5 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const st = docStatus({ status: r.status!, kind: r.kind, is_overdue: r.is_overdue });
            return (
              <tr key={r.id} className="group relative border-b border-line transition-colors last:border-0 hover:bg-[#fbfaf9]">
                <td className="py-3 pl-5 font-medium">
                  <Link href={base(r)} className="after:absolute after:inset-0">
                    {r.number ?? <span className="text-black/45">Draft</span>}
                  </Link>
                </td>
                {showCustomer && <td className="max-w-[240px] truncate py-3 text-black/70">{r.customer_name}</td>}
                <td className="py-3">
                  <Badge tone={st.tone}>{st.label}</Badge>
                </td>
                <td className="py-3 text-black/60">{date(r.issue_date)}</td>
                <td className={`py-3 ${r.is_overdue ? "text-[#b42318]" : "text-black/60"}`}>{date(r.due_date)}</td>
                <td className="tnum py-3 pr-5 text-right">
                  <div className="font-medium">{money(r.total)}</div>
                  {r.status === "partially_paid" && <div className="text-[12px] text-black/50">{money(r.amount_due)} due</div>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <ul className="divide-y divide-line md:hidden">
        {rows.map((r) => {
          const st = docStatus({ status: r.status!, kind: r.kind, is_overdue: r.is_overdue });
          return (
            <li key={r.id}>
              <Link href={base(r)} className="flex items-center gap-3 px-4 py-3 active:bg-cream">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-medium">{r.number ?? "Draft"}</span>
                    <Badge tone={st.tone}>{st.label}</Badge>
                  </div>
                  <div className="mt-0.5 truncate text-[13px] text-black/55">
                    {showCustomer ? `${r.customer_name} · ` : ""}
                    {date(r.issue_date)}
                  </div>
                </div>
                <div className="tnum text-[14px] font-medium">{money(r.total)}</div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
