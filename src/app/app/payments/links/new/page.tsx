import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentLinkForm } from "@/components/app/PaymentLinkUI";
import { PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "New payment link" };

export default function NewLinkPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewLink />
    </Suspense>
  );
}

async function NewLink() {
  const { supabase, business } = await requireBusiness();
  const { data: customers } = await supabase.from("customers").select("id, name").eq("business_id", business.id).eq("archived", false).order("name");
  return (
    <div className="animate-rise">
      <PageHeader title="New payment link" back={{ href: "/app/payments/links", label: "Payment links" }} />
      <PaymentLinkForm customers={customers ?? []} />
    </div>
  );
}
