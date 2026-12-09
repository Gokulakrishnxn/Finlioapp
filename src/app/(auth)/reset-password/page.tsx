import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import ResetPasswordForm, { ResetPasswordSkeleton } from "@/components/auth/ResetPasswordForm";
import { getUser } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Set a new password – Finlio",
  description: "Choose a new password for your Finlio account.",
  robots: { index: false },
};

/** The email link goes through /auth/confirm, which signs the user into a recovery session and lands here. */
async function ResetGate() {
  const user = await getUser();
  return <ResetPasswordForm canReset={!!user} />;
}

export default function ResetPasswordPage() {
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
      {/* The session comes from cookies, so it's read at request time behind a Suspense boundary. */}
      <Suspense fallback={<ResetPasswordSkeleton />}>
        <ResetGate />
      </Suspense>
    </AuthShell>
  );
}
