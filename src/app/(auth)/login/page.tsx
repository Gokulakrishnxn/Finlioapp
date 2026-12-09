import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Log in – Finlio",
  description: "Log in to your Finlio account.",
};

export default function LoginPage() {
  return (
    <AuthShell
      switchText="New to Finlio?"
      switchLabel="Sign up"
      switchHref="/signup"
      panel={{
        eyebrow: "Finlio",
        title: "Good to see you again",
        chips: ["3 invoices paid since your last visit", "Marketing budget is 78% used", "Finlio AI reconciled 312 transactions"],
        quote: {
          text: "Finlio is the first thing I open every morning. Everything I need to know about our cash is right there.",
          who: "Founder, e-commerce brand",
        },
      }}
    >
      <LoginForm />
    </AuthShell>
  );
}
