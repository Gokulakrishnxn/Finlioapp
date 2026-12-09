import type { Metadata } from "next";
import { Suspense } from "react";
import { BankForm } from "@/components/app/SettingsForms";
import { PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Bank & UPI" };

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
      <PageHeader title="Bank & UPI" description="Payment details printed on your invoices." back={{ href: "/app/settings", label: "Settings" }} />
      <BankForm b={business} />
    </div>
  );
}
