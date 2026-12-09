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
  const name =
    (user.user_metadata?.full_name as string | undefined) ||
    user.email!.split("@")[0]!;
  return <UserMenu name={name} email={user.email!} compact={compact} />;
}

/** The shell is static; anything that reads the session streams in behind Suspense. */
/** Shown while the shell (which reads the URL to highlight navigation) streams in. */
function ShellFallback() {
  return (
    <div className="flex min-h-dvh bg-[#fbfaf8]">
      <div className="hidden w-[60px] shrink-0 border-r border-line bg-white md:block" />
      <div className="flex-1 px-4 py-6 sm:px-8">
        <PageSkeleton />
      </div>
    </div>
  );
}

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AppShell
        workspace={
          <Suspense
            fallback={
              <Skeleton className="inline-block h-4 w-24 align-middle" />
            }
          >
            <WorkspaceName />
          </Suspense>
        }
        account={
          <Suspense fallback={<Skeleton className="h-11 w-full" />}>
            <Account />
          </Suspense>
        }
        accountCompact={
          <Suspense
            fallback={<Skeleton className="h-[30px] w-[30px] rounded-full" />}
          >
            <Account compact />
          </Suspense>
        }
      >
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
      </AppShell>
    </Suspense>
  );
}
