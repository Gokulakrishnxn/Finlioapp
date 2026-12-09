import type { Metadata } from "next";
import { Suspense } from "react";
import { DocEdit } from "@/components/app/DocPages";
import { PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "Edit invoice" };

export default function Page(props: PageProps<"/app/invoices/[id]/edit">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DocEdit kind="invoice" params={props.params} />
    </Suspense>
  );
}
