import type { Metadata } from "next";
import { Suspense } from "react";
import { PreferencesForm } from "@/components/app/SettingsForms";
import { PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Preferences" };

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
      <PageHeader title="Preferences" description="Defaults for new invoices and quotes." back={{ href: "/app/settings", label: "Settings" }} />
      <PreferencesForm b={business} />
    </div>
  );
}
