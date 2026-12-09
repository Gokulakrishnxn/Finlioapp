import type { Metadata } from "next";
import { Suspense } from "react";
import { RemindersForm } from "@/components/app/SettingsForms";
import { PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Reminders" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const { supabase, business } = await requireBusiness();
  const { data } = await supabase.from("reminder_settings").select("enabled, days_before_due, on_due, days_after_due").eq("business_id", business.id).maybeSingle();
  return (
    <div className="animate-rise mx-auto max-w-[760px]">
      <PageHeader title="Reminders" description="Finlio nudges customers so you don't have to." back={{ href: "/app/settings", label: "Settings" }} />
      <RemindersForm r={data ?? { enabled: true, days_before_due: [3], on_due: true, days_after_due: [3, 7, 14] }} />
    </div>
  );
}
