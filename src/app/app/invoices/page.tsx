import type { Metadata } from "next";
import { Suspense } from "react";
import { DocList } from "@/components/app/DocPages";
import { PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "Invoices" };

export default function Page(props: PageProps<"/app/invoices">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DocList kind="invoice" searchParams={props.searchParams} />
    </Suspense>
  );
}
