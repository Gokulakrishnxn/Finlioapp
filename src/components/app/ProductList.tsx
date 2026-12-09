"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type FormEvent } from "react";
import { Dialog, SelectField, SubmitButton, TextArea, TextField } from "./form";
import { Icon } from "./icons";
import { toast } from "./toast";
import { btn, EmptyState, Kbd, PageHeader } from "./ui";
import { saveProduct, setProductArchived } from "@/app/app/products/actions";
import { money } from "@/lib/format";
import { GST_RATES, UNITS } from "@/lib/gst";
import { fromPaise, toPaise } from "@/lib/invoice-math";

export type Product = { id: string; name: string; description: string | null; hsn_sac: string | null; unit: string; unit_price: number; tax_rate: number; archived: boolean; uses: number };

function ProductForm({ product, onDone }: { product: Product | null; onDone: () => void }) {
  const [v, setV] = useState({
    name: product?.name ?? "",
    description: product?.description ?? "",
    hsn_sac: product?.hsn_sac ?? "",
    unit: product?.unit ?? "nos",
    price: product ? String(fromPaise(product.unit_price)) : "",
    tax_rate: String(product?.tax_rate ?? 18),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k === "price" ? "unit_price" : k]: "" }));
  };
  const gross = (toPaise(v.price || 0) ?? 0) * (1 + Number(v.tax_rate) / 100);

  function submit(e: FormEvent) {
    e.preventDefault();
    const unit_price = toPaise(v.price || 0);
    if (unit_price == null) return setErrors({ unit_price: "Enter a valid price." });
    start(async () => {
      const res = await saveProduct(product?.id ?? null, { name: v.name, description: v.description, hsn_sac: v.hsn_sac, unit: v.unit, unit_price, tax_rate: Number(v.tax_rate) });
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        return toast(res.error, "error");
      }
      toast(product ? "Product updated" : "Product added");
      onDone();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField label="Name" required value={v.name} onChange={set("name")} error={errors.name} placeholder="Website design retainer" autoFocus />
      <TextArea label="Description" hint="Optional" value={v.description} onChange={set("description")} error={errors.description} placeholder="Shown under the item on invoices" />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Price" required prefix="₹" inputMode="decimal" value={v.price} onChange={set("price")} error={errors.unit_price} placeholder="0.00" />
        <SelectField label="Per" value={v.unit} onChange={set("unit")}>
          {UNITS.map((u) => (
            <option key={u}>{u}</option>
          ))}
        </SelectField>
        <SelectField label="GST rate" value={v.tax_rate} onChange={set("tax_rate")}>
          {GST_RATES.map((r) => (
            <option key={r} value={r}>
              {r}%
            </option>
          ))}
        </SelectField>
        <TextField label="HSN / SAC" hint="Optional" inputMode="numeric" value={v.hsn_sac} onChange={set("hsn_sac")} error={errors.hsn_sac} placeholder="998314" />
      </div>
      <p className="rounded-lg bg-[#f8f7f5] px-3 py-2 text-[13px] text-black/60">
        Customers pay <span className="tnum font-medium text-black">{money(Math.round(gross))}</span> per {v.unit} including GST.
      </p>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onDone} className={btn("ghost")}>
          Cancel
        </button>
        <SubmitButton pending={pending}>{product ? "Save changes" : "Add product"}</SubmitButton>
      </div>
    </form>
  );
}

export default function ProductList({ items, openNew }: { items: Product[]; openNew: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [editing, setEditing] = useState<Product | "new" | null>(openNew ? "new" : null);
  const [view, setView] = useState<"active" | "archived">("active");
  const [q, setQ] = useState("");
  const [, start] = useTransition();

  const close = () => {
    setEditing(null);
    if (openNew) router.replace(pathname, { scroll: false });
  };
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((i) => i.archived === (view === "archived") && (!s || i.name.toLowerCase().includes(s) || i.hsn_sac?.includes(s)));
  }, [items, view, q]);

  const archive = (p: Product) =>
    start(async () => {
      const res = await setProductArchived(p.id, !p.archived);
      toast(res.ok ? (p.archived ? "Product restored" : "Product archived") : res.error, res.ok ? "ok" : "error");
    });

  const newBtn = (
    <button type="button" onClick={() => setEditing("new")} className={btn("primary")}>
      <Icon name="plus" size={16} /> New product
    </button>
  );

  return (
    <div className="animate-rise">
      <PageHeader title="Products" description="Things you sell often. Add them to invoices in one click." actions={items.length > 0 && newBtn} />

      {items.length === 0 ? (
        <EmptyState
          icon="products"
          title="No products yet"
          action={
            <button type="button" onClick={() => setEditing("new")} className={btn("primary")}>
              <Icon name="plus" size={16} /> New product <Kbd dark>P</Kbd>
            </button>
          }
        >
          Save the services and goods you bill for, with their price, GST rate and HSN/SAC code, so invoices take seconds.
        </EmptyState>
      ) : (
        <>
          <div className="mb-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-1">
              {(["active", "archived"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setView(t)}
                  className={`rounded-full px-3 py-1.5 text-[13px] capitalize transition-colors ${view === t ? "bg-black font-medium text-white" : "text-black/60 hover:bg-cream"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <label className="relative block sm:w-72">
              <Icon name="search" size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-black/40" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="h-9 w-full rounded-[10px] border border-line bg-white pr-3 pl-9 text-[14px] outline-none placeholder:text-black/40 focus:border-black/40"
              />
            </label>
          </div>

          {rows.length === 0 ? (
            <p className="rounded-2xl bg-[#f8f7f5] px-5 py-10 text-center text-[14px] text-black/55">{q ? `No products match “${q}”.` : "No archived products."}</p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-line bg-white">
              <table className="w-full border-collapse text-[14px]">
                <thead className="hidden border-b border-line bg-[#fbfaf9] text-left text-[12px] text-black/50 md:table-header-group">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Name</th>
                    <th className="px-3 py-2.5 font-medium">HSN/SAC</th>
                    <th className="px-3 py-2.5 text-right font-medium">GST</th>
                    <th className="px-3 py-2.5 text-right font-medium">Price</th>
                    <th className="w-12 px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((p) => (
                    <tr key={p.id} className="group cursor-pointer transition-colors hover:bg-[#fbfaf9]" onClick={() => setEditing(p)}>
                      <td className="px-4 py-3 md:px-5">
                        <div className="font-medium">{p.name}</div>
                        <div className="truncate text-[13px] text-black/50">
                          {p.description || (p.uses ? `Used on ${p.uses} line${p.uses === 1 ? "" : "s"}` : "Not used yet")}
                          <span className="md:hidden"> · {p.tax_rate}% GST</span>
                        </div>
                      </td>
                      <td className="hidden px-3 py-3 font-mono text-[12.5px] text-black/55 md:table-cell">{p.hsn_sac ?? "—"}</td>
                      <td className="tnum hidden px-3 py-3 text-right md:table-cell">{p.tax_rate}%</td>
                      <td className="tnum px-3 py-3 text-right whitespace-nowrap">
                        {money(p.unit_price)}
                        <span className="text-[12.5px] text-black/45"> / {p.unit}</span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          type="button"
                          aria-label={p.archived ? `Restore ${p.name}` : `Archive ${p.name}`}
                          title={p.archived ? "Restore" : "Archive"}
                          onClick={(e) => {
                            e.stopPropagation();
                            archive(p);
                          }}
                          className="rounded-lg p-1.5 text-black/40 opacity-100 transition hover:bg-cream hover:text-black md:opacity-0 md:group-hover:opacity-100"
                        >
                          <Icon name={p.archived ? "recurring" : "trash"} size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Dialog open={editing !== null} onClose={close} title={editing === "new" ? "New product" : "Edit product"} width={520}>
        {editing !== null && <ProductForm key={editing === "new" ? "new" : editing.id} product={editing === "new" ? null : editing} onDone={close} />}
      </Dialog>
    </div>
  );
}
