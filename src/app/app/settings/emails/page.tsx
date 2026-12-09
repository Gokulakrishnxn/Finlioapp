import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EmailRow } from "@/components/app/EmailRow";
import { EmptyState, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Email log" };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "invoice_sent", label: "Invoices" },
  { key: "quote_sent", label: "Quotes" },
  { key: "reminder", label: "Reminders" },
  { key: "receipt", label: "Receipts" },
] as const;

export default function Page(props: PageProps<"/app/settings/emails">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Section({ searchParams }: { searchParams: PageProps<"/app/settings/emails">["searchParams"] }) {
  const sp = await searchParams;
  const kind = FILTERS.find((f) => f.key === sp.kind)?.key ?? "all";
  const { supabase, business } = await requireBusiness();
  let q = supabase.from("email_outbox").select("id, kind, to_email, subject, body, status, created_at, invoice_id").eq("business_id", business.id).order("created_at", { ascending: false }).limit(200);
  if (kind !== "all") q = q.eq("kind", kind);
  const { data } = await q;
  const list = data ?? [];
  return (
    <div className="animate-rise">
      <PageHeader title="Email log" description="Every email Finlio sent on your behalf." back={{ href: "/app/settings", label: "Settings" }} />
      <div className="mb-4 flex gap-1 overflow-x-auto">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/app/settings/emails" : `/app/settings/emails?kind=${f.key}`}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] transition-colors ${kind === f.key ? "bg-black font-medium text-white" : "text-black/60 hover:bg-cream"}`}
          >
            {f.label}
          </Link>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState icon="mail" title={kind === "all" ? "No emails yet" : "Nothing here"}>
          When you send an invoice or a reminder goes out, it shows up here with its full text.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {list.map((m) => (
            <EmailRow key={m.id} m={m} />
          ))}
        </ul>
      )}
    </div>
  );
}
