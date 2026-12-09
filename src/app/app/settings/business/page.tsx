import type { Metadata } from "next";
import { Suspense } from "react";
import { BusinessForm } from "@/components/app/SettingsForms";
import { PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Business details" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const { business } = await requireBusiness();
  return (
    <div className="animate-rise mx-auto max-w-[760px]">
      <PageHeader title="Business details" description="How your business appears on invoices, quotes and payment pages." back={{ href: "/app/settings", label: "Settings" }} />
      <BusinessForm b={business} />
    </div>
  );
}
