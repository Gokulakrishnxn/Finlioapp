import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandingForm } from "@/components/app/SettingsForms";
import { PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Branding" };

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
    <div className="animate-rise mx-auto max-w-[1120px]">
      <PageHeader title="Branding" description="Make invoices and payment pages look like yours." back={{ href: "/app/settings", label: "Settings" }} />
      <BrandingForm b={business} />
    </div>
  );
}
