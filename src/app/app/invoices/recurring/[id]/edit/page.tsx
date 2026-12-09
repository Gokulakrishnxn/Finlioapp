import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { editorData } from "@/components/app/DocPages";
import DocumentEditor, { type EditorLine } from "@/components/app/DocumentEditor";
import { PageHeader, PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "Edit recurring invoice" };

export default function EditRecurringPage(props: PageProps<"/app/invoices/recurring/[id]/edit">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditRecurring params={props.params} />
    </Suspense>
  );
}

async function EditRecurring({ params }: { params: PageProps<"/app/invoices/recurring/[id]/edit">["params"] }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, business, customers, products } = await editorData();
  const { data: s } = await supabase.from("recurring_schedules").select("*").eq("id", id).eq("business_id", business.id).maybeSingle();
  if (!s) notFound();
  return (
    <div className="animate-rise">
      <PageHeader title={`Edit ${s.name}`} back={{ href: `/app/invoices/recurring/${id}`, label: s.name }} />
      <DocumentEditor
        mode="recurring"
        id={id}
        business={business}
        customers={customers}
        products={products}
        initial={{
          customer_id: s.customer_id,
          place_of_supply: s.place_of_supply,
          notes: s.notes,
          terms: s.terms,
          items: (s.line_items as EditorLine[]) ?? [],
          schedule: { name: s.name, frequency: s.frequency, start_date: s.start_date, end_date: s.end_date, due_days: s.due_days, auto_send: s.auto_send },
        }}
      />
    </div>
  );
}
