import type { Metadata } from "next";
import { Suspense } from "react";
import { DocList } from "@/components/app/DocPages";
import { PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "Quotes" };

export default function Page(props: PageProps<"/app/quotes">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DocList kind="quote" searchParams={props.searchParams} />
    </Suspense>
  );
}
