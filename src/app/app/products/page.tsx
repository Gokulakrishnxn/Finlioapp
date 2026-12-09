import type { Metadata } from "next";
import { Suspense } from "react";
import ProductList from "@/components/app/ProductList";
import { PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage(props: PageProps<"/app/products">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Products searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Products({ searchParams }: { searchParams: PageProps<"/app/products">["searchParams"] }) {
  const sp = await searchParams;
  const { supabase, business } = await requireBusiness();
  const [{ data: items }, { data: usage }] = await Promise.all([
    supabase.from("items").select("id, name, description, hsn_sac, unit, unit_price, tax_rate, archived").eq("business_id", business.id).order("name"),
    supabase.from("invoice_items").select("item_id").eq("business_id", business.id).not("item_id", "is", null),
  ]);
  const used: Record<string, number> = {};
  for (const u of usage ?? []) used[u.item_id!] = (used[u.item_id!] ?? 0) + 1;
  return <ProductList items={(items ?? []).map((i) => ({ ...i, tax_rate: Number(i.tax_rate), uses: used[i.id] ?? 0 }))} openNew={sp.new === "1"} />;
}
