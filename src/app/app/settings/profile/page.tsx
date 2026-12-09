import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileForm } from "@/components/app/SettingsForms";
import { PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const { user } = await requireBusiness();
  return (
    <div className="animate-rise mx-auto max-w-[760px]">
      <PageHeader title="Profile" description="Your personal sign-in details." back={{ href: "/app/settings", label: "Settings" }} />
      <ProfileForm name={(user.user_metadata?.full_name as string | undefined) ?? ""} email={user.email ?? ""} />
    </div>
  );
}
