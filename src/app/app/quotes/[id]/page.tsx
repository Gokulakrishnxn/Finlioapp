import type { Metadata } from "next";
import { Suspense } from "react";
import { DocDetail } from "@/components/app/DocPages";
import { PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "Quote" };

export default function Page(props: PageProps<"/app/quotes/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DocDetail kind="quote" params={props.params} />
    </Suspense>
  );
}
