import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Sign up – Finlio",
  description: "Create a free Finlio account for payments and invoicing, spend management and Finlio AI.",
};

export default function SignupPage() {
  return (
    <AuthShell
      switchText="Already have an account?"
      switchLabel="Log in"
      switchHref="/login"
      panel={{
        eyebrow: "Get started free",
        title: "Your finances, running themselves",
        chips: ["Send your first invoice in minutes", "Cards and budgets for every team", "Finlio AI included on every plan"],
        quote: {
          text: "We moved invoicing and team spend onto Finlio in a week. Month-end close went from days to an afternoon.",
          who: "Finance lead, growing design studio",
        },
      }}
    >
      <SignupForm />
    </AuthShell>
  );
}
