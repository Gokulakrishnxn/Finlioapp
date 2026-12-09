import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LinkActiveToggle, LinkUrlField } from "@/components/app/PaymentLinkUI";
import { Icon } from "@/components/app/icons";
import { Badge, Card, LinkButton, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { date, dateTime, money } from "@/lib/format";
import { linkStatus } from "@/lib/link-status";
import { METHOD_LABEL } from "@/lib/status";

export const metadata: Metadata = { title: "Payment link" };

export default function LinkPage(props: PageProps<"/app/payments/links/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LinkDetail params={props.params} />
    </Suspense>
  );
}

async function LinkDetail({ params }: { params: PageProps<"/app/payments/links/[id]">["params"] }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, business } = await requireBusiness();
  const [{ data: link }, { data: pays }] = await Promise.all([
    supabase
      .from("payment_links")
      .select("id, title, description, amount, active, expires_at, max_uses, uses, public_token, created_at, customer:customers!payment_links_customer_tenant(id, name)")
      .eq("id", id)
      .eq("business_id", business.id)
      .maybeSingle(),
    supabase
      .from("payments")
      .select("id, amount, method, source, status, paid_at, payer_name, payer_email, customer:customers!payments_customer_tenant(name)")
      .eq("business_id", business.id)
      .eq("payment_link_id", id)
      .order("paid_at", { ascending: false }),
  ]);
  if (!link) notFound();
  const s = linkStatus(link);
  const list = pays ?? [];
  const collected = list.filter((p) => p.status === "succeeded").reduce((a, p) => a + p.amount, 0);

  return (
    <div className="animate-rise">
      <PageHeader
        back={{ href: "/app/payments/links", label: "Payment links" }}
        title={
          <span className="flex flex-wrap items-center gap-2.5">
            {link.title} <Badge tone={s.tone}>{s.label}</Badge>
          </span>
        }
        description={`Created ${date(link.created_at)}`}
        actions={
          <>
            <LinkButton href={`/pay/${link.public_token}`} target="_blank" icon="eye">
              Open
            </LinkButton>
            <LinkActiveToggle id={link.id} active={link.active} />
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card title="Share this link">
            <LinkUrlField token={link.public_token} />
            <p className="mt-2 text-[12.5px] text-black/45">
              {s.live ? "Anyone with this link can pay. Paste it into WhatsApp, email or your website." : "This link isn't accepting payments right now."}
            </p>
          </Card>

          <Card title={`Payments (${list.length})`} padded={list.length === 0}>
            {list.length === 0 ? (
              <p className="text-[13.5px] text-black/50">No one has paid through this link yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {list.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8f4ec] text-[#22703d]">
                      <Icon name={p.method === "upi" ? "upi" : p.method === "card" ? "card" : "bank"} size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-medium">{p.customer?.name ?? p.payer_name ?? "Customer"}</div>
                      <div className="truncate text-[12.5px] text-black/50">
                        {dateTime(p.paid_at)} · {METHOD_LABEL[p.method]}
                        {p.payer_email ? ` · ${p.payer_email}` : ""}
                        {p.source === "simulated" && <span className="ml-1.5 rounded bg-[#fdf3e1] px-1 py-px text-[11px] text-[#9a5b06]">test</span>}
                      </div>
                    </div>
                    <div className="tnum text-[14px] font-medium text-[#22703d]">+{money(p.amount)}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="text-[13px] text-black/55">Collected</div>
            <div className="tnum mt-1 text-[26px] font-semibold tracking-[-0.02em]">{money(collected)}</div>
            <div className="text-[12.5px] text-black/45">
              {link.uses} {link.uses === 1 ? "payment" : "payments"}
              {link.max_uses ? ` of ${link.max_uses} allowed` : ""}
            </div>
          </Card>
          <Card title="Details">
            <dl className="space-y-3 text-[13.5px]">
              <Row k="Amount" v={link.amount ? money(link.amount) : "Customer chooses"} />
              <Row k="Customer" v={link.customer ? <Link href={`/app/customers/${link.customer.id}`} className="underline-offset-2 hover:underline">{link.customer.name}</Link> : "Anyone"} />
              <Row k="Expires" v={link.expires_at ? date(link.expires_at) : "Never"} />
              <Row k="Limit" v={link.max_uses ? `${link.max_uses} payments` : "Unlimited"} />
            </dl>
            {link.description && <p className="mt-4 border-t border-line pt-3 text-[13px] whitespace-pre-line text-black/60">{link.description}</p>}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-black/50">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}
