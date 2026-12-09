import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset your password – Finlio",
  description: "Get a link to reset your Finlio password.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      switchText="Remembered it?"
      switchLabel="Log in"
      switchHref="/login"
      panel={{
        eyebrow: "Account security",
        title: "Back into your account in a minute",
        chips: ["Reset links expire after 30 minutes", "Your data stays encrypted", "Two-factor sign-in available"],
        quote: {
          text: "Security was the first thing our auditors asked about. Finlio made that conversation short.",
          who: "Head of finance, SaaS company",
        },
      }}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
