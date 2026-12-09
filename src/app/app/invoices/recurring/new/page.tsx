import type { Metadata } from "next";
import { Suspense } from "react";
import { editorData } from "@/components/app/DocPages";
import DocumentEditor from "@/components/app/DocumentEditor";
import { PageHeader, PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "New recurring invoice" };

export default function NewRecurringPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewRecurring />
    </Suspense>
  );
}

async function NewRecurring() {
  const { business, customers, products } = await editorData();
  return (
    <div className="animate-rise">
      <PageHeader title="New recurring invoice" back={{ href: "/app/invoices/recurring", label: "Recurring" }} />
      <DocumentEditor mode="recurring" business={business} customers={customers} products={products} />
    </div>
  );
}
