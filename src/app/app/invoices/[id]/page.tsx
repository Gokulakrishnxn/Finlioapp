import type { Metadata } from "next";
import { Suspense } from "react";
import { DocDetail } from "@/components/app/DocPages";
import { PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "Invoice" };

export default function Page(props: PageProps<"/app/invoices/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DocDetail kind="invoice" params={props.params} />
    </Suspense>
  );
}
