import type { Metadata } from "next";
import { Suspense } from "react";
import { DocEdit } from "@/components/app/DocPages";
import { PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "Edit quote" };

export default function Page(props: PageProps<"/app/quotes/[id]/edit">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DocEdit kind="quote" params={props.params} />
    </Suspense>
  );
}
