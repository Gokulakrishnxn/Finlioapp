import type { Metadata } from "next";
import { Suspense } from "react";
import { DocNew } from "@/components/app/DocPages";
import { PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "New invoice" };

export default function Page(props: PageProps<"/app/invoices/new">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DocNew kind="invoice" searchParams={props.searchParams} />
    </Suspense>
  );
}
