import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CopyLinkButton } from "@/components/app/PaymentLinkUI";
import { Icon } from "@/components/app/icons";
import { Badge, EmptyState, LinkButton, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { date, money } from "@/lib/format";
import { linkStatus } from "@/lib/link-status";

export const metadata: Metadata = { title: "Payment links" };

export default function LinksPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Links />
    </Suspense>
  );
}

async function Links() {
  const { supabase, business } = await requireBusiness();
  const [{ data: links }, { data: pays }] = await Promise.all([
    supabase
      .from("payment_links")
      .select("id, title, amount, active, expires_at, max_uses, uses, public_token, created_at, customer:customers!payment_links_customer_tenant(name)")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false }),
    supabase.from("payments").select("payment_link_id, amount").eq("business_id", business.id).eq("status", "succeeded").not("payment_link_id", "is", null),
  ]);
  const collected = new Map<string, number>();
  for (const p of pays ?? []) collected.set(p.payment_link_id!, (collected.get(p.payment_link_id!) ?? 0) + p.amount);
  const list = links ?? [];

  const header = (
    <PageHeader
      title="Payment links"
      description="Share a link on WhatsApp, email or your website and get paid without an invoice."
      actions={
        list.length > 0 && (
          <LinkButton href="/app/payments/links/new" variant="primary" icon="plus">
            New payment link
          </LinkButton>
        )
      }
    />
  );

  if (list.length === 0) {
    return (
      <div className="animate-rise">
        {header}
        <EmptyState
          icon="link"
          title="Create your first payment link"
          action={
            <LinkButton href="/app/payments/links/new" variant="primary" icon="plus">
              New payment link
            </LinkButton>
          }
        >
          A link takes a fixed amount or lets the customer choose. Customers pay with UPI, cards or net banking.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="animate-rise">
      {header}
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {list.map((l) => {
          const s = linkStatus(l);
          return (
            <li key={l.id} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#fbfaf9] md:px-5">
              <Link href={`/app/payments/links/${l.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-black/70">
                  <Icon name="link" size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[14px] font-medium">{l.title}</span>
                    <Badge tone={s.tone}>{s.label}</Badge>
                  </div>
                  <div className="truncate text-[13px] text-black/50">
                    {l.amount ? money(l.amount) : "Any amount"} · {l.uses} {l.uses === 1 ? "payment" : "payments"}
                    {l.max_uses ? ` of ${l.max_uses}` : ""}
                    {l.customer ? ` · ${l.customer.name}` : ""}
                    {l.expires_at ? ` · expires ${date(l.expires_at)}` : ""}
                  </div>
                </div>
                <div className="hidden text-right sm:block">
                  <div className="tnum text-[14px] font-medium">{money(collected.get(l.id) ?? 0)}</div>
                  <div className="text-[12px] text-black/45">collected</div>
                </div>
              </Link>
              {s.live && <CopyLinkButton token={l.public_token} label="" size="sm" />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
