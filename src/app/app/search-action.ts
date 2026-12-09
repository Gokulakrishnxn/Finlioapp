"use server";

import { requireBusiness } from "@/lib/dal";

export type SearchHit = { href: string; title: string; subtitle: string; kind: "customer" | "invoice" | "quote" };

/** ⌘K search across customers and documents (RLS keeps it to the user's business). */
export async function searchAll(q: string): Promise<SearchHit[]> {
  const term = q.trim().replace(/[%_,()]/g, " ").slice(0, 60);
  if (term.length < 2) return [];
  const { supabase, business } = await requireBusiness();
  const like = `%${term}%`;
  const [customers, docs] = await Promise.all([
    supabase.from("customers").select("id, name, email").eq("business_id", business.id).or(`name.ilike.${like},email.ilike.${like}`).limit(5),
    supabase
      .from("invoice_overview")
      .select("id, kind, number, customer_name, total, status")
      .eq("business_id", business.id)
      .or(`number.ilike.${like},customer_name.ilike.${like}`)
      .order("created_at", { ascending: false })
      .limit(6),
  ]);
  const inr = (p: number | null) => "₹" + ((p ?? 0) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 });
  return [
    ...(customers.data ?? []).map((c) => ({ href: `/app/customers/${c.id}`, title: c.name, subtitle: c.email ?? "Customer", kind: "customer" as const })),
    ...(docs.data ?? []).map((d) => ({
      href: `/app/${d.kind === "quote" ? "quotes" : "invoices"}/${d.id}`,
      title: d.number ?? "Draft",
      subtitle: `${d.customer_name} · ${inr(d.total)}`,
      kind: (d.kind ?? "invoice") as "invoice" | "quote",
    })),
  ];
}
