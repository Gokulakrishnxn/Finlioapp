import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SearchInput from "@/components/app/SearchInput";
import { Avatar, EmptyState, Kbd, LinkButton, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { money } from "@/lib/format";
import { stateName } from "@/lib/gst";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage(props: PageProps<"/app/customers">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Customers searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Customers({ searchParams }: { searchParams: PageProps<"/app/customers">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const archived = sp.view === "archived";
  const { supabase, business } = await requireBusiness();

  let query = supabase.from("customers").select("id, type, name, email, gstin, state_code, city").eq("business_id", business.id).eq("archived", archived).order("name");
  if (q) {
    const like = `%${q.replace(/[%_,()]/g, " ")}%`;
    query = query.or(`name.ilike.${like},email.ilike.${like},gstin.ilike.${like}`);
  }
  const [{ data: customers }, { data: open }, { count: total }] = await Promise.all([
    query,
    supabase.from("invoice_overview").select("customer_id, amount_due, is_overdue").eq("business_id", business.id).eq("kind", "invoice").in("status", ["sent", "partially_paid"]),
    supabase.from("customers").select("id", { count: "exact", head: true }).eq("business_id", business.id),
  ]);

  const due = new Map<string, { due: number; overdue: boolean }>();
  for (const r of open ?? []) {
    const d = due.get(r.customer_id!) ?? { due: 0, overdue: false };
    d.due += r.amount_due ?? 0;
    d.overdue ||= !!r.is_overdue;
    due.set(r.customer_id!, d);
  }

  if (!total) {
    return (
      <div className="animate-rise">
        <PageHeader title="Customers" />
        <EmptyState
          icon="customers"
          title="No customers yet"
          action={
            <LinkButton href="/app/customers/new" variant="primary" icon="plus">
              New customer <Kbd dark>C</Kbd>
            </LinkButton>
          }
        >
          Add your first customer, whether a company or an individual. Add their GSTIN and we fill in the state for you.
        </EmptyState>
      </div>
    );
  }

  const rows = customers ?? [];
  return (
    <div className="animate-rise">
      <PageHeader
        title="Customers"
        actions={
          <LinkButton href="/app/customers/new" variant="primary" icon="plus">
            New customer
          </LinkButton>
        }
      />
      <div className="mb-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1">
          {[
            { label: "Active", href: "/app/customers", on: !archived },
            { label: "Archived", href: "/app/customers?view=archived", on: archived },
          ].map((t) => (
            <Link key={t.label} href={t.href} className={`rounded-full px-3 py-1.5 text-[13px] transition-colors ${t.on ? "bg-black font-medium text-white" : "text-black/60 hover:bg-cream"}`}>
              {t.label}
            </Link>
          ))}
        </div>
        <SearchInput placeholder="Search customers" />
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl bg-[#f8f7f5] px-5 py-10 text-center text-[14px] text-black/55">{q ? `No customers match “${q}”.` : "No archived customers."}</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {rows.map((c) => {
            const d = due.get(c.id);
            return (
              <li key={c.id}>
                <Link href={`/app/customers/${c.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#fbfaf9] md:px-5">
                  <Avatar name={c.name} size={34} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium">{c.name}</div>
                    <div className="truncate text-[13px] text-black/50">{[c.email, c.city || stateName(c.state_code)].filter(Boolean).join(" · ") || (c.type === "company" ? "Company" : "Individual")}</div>
                  </div>
                  <div className="hidden w-40 truncate font-mono text-[12.5px] text-black/50 lg:block">{c.gstin ?? ""}</div>
                  <div className="tnum w-32 text-right">
                    {d ? (
                      <>
                        <div className={`text-[14px] font-medium ${d.overdue ? "text-[#b42318]" : ""}`}>{money(d.due)}</div>
                        <div className="text-[12px] text-black/45">{d.overdue ? "overdue" : "outstanding"}</div>
                      </>
                    ) : (
                      <span className="text-[13px] text-black/35">—</span>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
