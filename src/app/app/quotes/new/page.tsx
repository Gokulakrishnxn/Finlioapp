import type { Metadata } from "next";
import { Suspense } from "react";
import { DocNew } from "@/components/app/DocPages";
import { PageSkeleton } from "@/components/app/ui";

export const metadata: Metadata = { title: "New quote" };

export default function Page(props: PageProps<"/app/quotes/new">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DocNew kind="quote" searchParams={props.searchParams} />
    </Suspense>
  );
}
