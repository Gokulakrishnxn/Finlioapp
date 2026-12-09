import type { Metadata } from "next";
import { Suspense } from "react";
import AppShell from "@/components/app/AppShell";
import UserMenu from "@/components/app/UserMenu";
import { PageSkeleton, Skeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = {
  title: { default: "Finlio", template: "%s – Finlio" },
  robots: { index: false },
};

async function WorkspaceName() {
  const { business } = await requireBusiness();
  return <>{business.name}</>;
}

async function Account({ compact }: { compact?: boolean }) {
  const { user } = await requireBusiness();
  const name = (user.user_metadata?.full_name as string | undefined) || user.email!.split("@")[0]!;
  return <UserMenu name={name} email={user.email!} compact={compact} />;
}

/** The shell is static; anything that reads the session streams in behind Suspense. */
export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <AppShell
      workspace={
        <Suspense fallback={<Skeleton className="inline-block h-4 w-24 align-middle" />}>
          <WorkspaceName />
        </Suspense>
      }
      account={
        <Suspense fallback={<Skeleton className="h-11 w-full" />}>
          <Account />
        </Suspense>
      }
      accountCompact={
        <Suspense fallback={<Skeleton className="h-[30px] w-[30px] rounded-full" />}>
          <Account compact />
        </Suspense>
      }
    >
      <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
    </AppShell>
  );
}
