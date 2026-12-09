import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import ResetPasswordForm, { ResetPasswordSkeleton } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set a new password – Finlio",
  description: "Choose a new password for your Finlio account.",
  robots: { index: false },
};

/** Opened from the reset email: /reset-password?token=… */
export default function ResetPasswordPage(props: PageProps<"/reset-password">) {
  return (
    <AuthShell
      switchText="Remembered it?"
      switchLabel="Log in"
      switchHref="/login"
      panel={{
        eyebrow: "Account security",
        title: "One step and you're back in",
        chips: ["Reset links work only once", "Other devices are signed out", "Two-factor sign-in available"],
        quote: {
          text: "Security was the first thing our auditors asked about. Finlio made that conversation short.",
          who: "Head of finance, SaaS company",
        },
      }}
    >
      {/* The token comes from the URL, so it's read at request time behind a Suspense boundary. */}
      <Suspense fallback={<ResetPasswordSkeleton />}>
        <ResetPasswordForm searchParams={props.searchParams} />
      </Suspense>
    </AuthShell>
  );
}
