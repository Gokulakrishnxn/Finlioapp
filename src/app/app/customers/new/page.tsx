import type { Metadata } from "next";
import CustomerForm from "@/components/app/CustomerForm";
import { PageHeader } from "@/components/app/ui";

export const metadata: Metadata = { title: "New customer" };

export default function NewCustomerPage() {
  return (
    <div className="animate-rise max-w-[760px]">
      <PageHeader title="New customer" back={{ href: "/app/customers", label: "Customers" }} />
      <CustomerForm />
    </div>
  );
}
