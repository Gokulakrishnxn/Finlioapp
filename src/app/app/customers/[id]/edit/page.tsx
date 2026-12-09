import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CustomerForm from "@/components/app/CustomerForm";
import { PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Edit customer" };

export default function EditCustomerPage(props: PageProps<"/app/customers/[id]/edit">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Edit params={props.params} />
    </Suspense>
  );
}

async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, business } = await requireBusiness();
  const { data: c } = await supabase.from("customers").select("*").eq("id", id).eq("business_id", business.id).maybeSingle();
  if (!c) notFound();
  return (
    <div className="animate-rise max-w-[760px]">
      <PageHeader title={`Edit ${c.name}`} back={{ href: `/app/customers/${id}`, label: c.name }} />
      <CustomerForm id={id} initial={c} />
    </div>
  );
}
