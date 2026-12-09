import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Checkout from "@/components/app/Checkout";
import { Icon } from "@/components/app/icons";
import PublicFrame, { PublicSkeleton } from "@/components/public/PublicFrame";
import { money } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/public";

export const metadata: Metadata = { title: "Pay", robots: { index: false, follow: false } };

type Payload = {
  link: { title: string; description: string | null; amount: number | null; currency: string; available: boolean };
  business: { name: string; logo_url: string | null; brand_color: string | null; email: string | null; gstin: string | null };
  payments_mode: "simulated" | "gateway";
};

async function PaymentLink({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{16,64}$/.test(token)) notFound();
  const { data, error } = await createPublicClient().rpc("public_payment_link", { p_token: token });
  if (error || !data) notFound();
  const { link, business, payments_mode } = data as unknown as Payload;
  const open = link.available && payments_mode === "simulated";

  return (
    <PublicFrame business={business}>
      <div className="mx-auto max-w-[440px]">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)] sm:p-8">
          <div className="text-[13px] text-black/55">Pay {business.name}</div>
          <h1 className="mt-1 text-[20px] font-semibold tracking-[-0.01em]">{link.title}</h1>
          {link.description && <p className="mt-1.5 text-[14px] leading-[1.55] whitespace-pre-line text-black/60">{link.description}</p>}
          {link.amount != null && <div className="tnum mt-4 text-[32px] font-semibold tracking-[-0.02em]">{money(link.amount)}</div>}
          <div className="my-6 h-px bg-black/[0.07]" />
          {open ? (
            <Checkout kind="link" token={token} amount={link.amount} payee={business.name} />
          ) : (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.05] text-black/60">
                <Icon name="alert" size={24} />
              </div>
              <h2 className="mt-3 text-[17px] font-semibold">{link.available ? "Online payments are off" : "This link is no longer active"}</h2>
              <p className="mt-1 text-[13.5px] text-black/60">
                {business.email ? `Contact ${business.name} at ${business.email} for another way to pay.` : `Contact ${business.name} for another way to pay.`}
              </p>
            </div>
          )}
        </div>
        {business.gstin && <p className="mt-3 text-center text-[12px] text-black/45">GSTIN {business.gstin}</p>}
      </div>
    </PublicFrame>
  );
}

export default function Page(props: PageProps<"/pay/[token]">) {
  return (
    <Suspense fallback={<PublicSkeleton />}>
      <PaymentLink params={props.params} />
    </Suspense>
  );
}
