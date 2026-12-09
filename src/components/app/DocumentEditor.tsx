"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import CustomerForm from "./CustomerForm";
import {
  Dialog,
  FormSection,
  SelectField,
  Spinner,
  StickyBar,
  TextArea,
  TextField,
  Toggle,
} from "./form";
import { Icon } from "./icons";
import { toast } from "./toast";
import { btn, FieldError, inputCls, Label } from "./ui";
import { saveDocument, saveProductFromLine } from "@/app/app/invoices/actions";
import { saveSchedule } from "@/app/app/invoices/recurring/actions";
import { addDays, money, todayIso } from "@/lib/format";
import { GST_RATES, STATES, UNITS, stateName } from "@/lib/gst";
import {
  computeTotals,
  fromPaise,
  isIntraState,
  lineAmount,
  toPaise,
} from "@/lib/invoice-math";

export type EditorCustomer = {
  id: string;
  name: string;
  state_code: string | null;
  email: string | null;
};
export type EditorProduct = {
  id: string;
  name: string;
  description: string | null;
  hsn_sac: string | null;
  unit: string;
  unit_price: number;
  tax_rate: number;
};
export type EditorLine = {
  item_id?: string | null;
  description: string;
  details?: string | null;
  hsn_sac?: string | null;
  quantity: number;
  unit: string;
  unit_price: number;
  discount_pct: number;
  tax_rate: number;
};
export type EditorInitial = {
  customer_id?: string | null;
  issue_date?: string | null;
  due_date?: string | null;
  service_from?: string | null;
  service_to?: string | null;
  place_of_supply?: string | null;
  notes?: string | null;
  terms?: string | null;
  items?: EditorLine[];
  schedule?: {
    name: string;
    frequency: "weekly" | "monthly" | "quarterly" | "yearly";
    start_date: string;
    end_date: string | null;
    due_days: number;
    auto_send: boolean;
  };
};

type Mode = "invoice" | "quote" | "recurring";
type Line = {
  key: number;
  item_id: string | null;
  description: string;
  details: string;
  showDetails: boolean;
  hsn_sac: string;
  quantity: string;
  unit: string;
  price: string;
  discount: string;
  tax_rate: number;
};

let lineSeq = 0;
const blankLine = (tax = 18): Line => ({
  key: ++lineSeq,
  item_id: null,
  description: "",
  details: "",
  showDetails: false,
  hsn_sac: "",
  quantity: "1",
  unit: "nos",
  price: "",
  discount: "",
  tax_rate: tax,
});

const DUE_PRESETS = [0, 7, 15, 30, 45];

function ProductPicker({
  value,
  onChange,
  onPick,
  products,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  onPick: (p: EditorProduct) => void;
  products: EditorProduct[];
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const matches = useMemo(() => {
    const t = value.trim().toLowerCase();
    return (
      t ? products.filter((p) => p.name.toLowerCase().includes(t)) : products
    ).slice(0, 6);
  }, [value, products]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) =>
      ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <input
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setHi(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!open || !matches.length) return;
          if (e.key === "ArrowDown")
            (e.preventDefault(),
              setHi((h) => Math.min(h + 1, matches.length - 1)));
          else if (e.key === "ArrowUp")
            (e.preventDefault(), setHi((h) => Math.max(h - 1, 0)));
          else if (e.key === "Enter") {
            e.preventDefault();
            onPick(matches[hi]!);
            setOpen(false);
          } else if (e.key === "Escape") setOpen(false);
        }}
        placeholder={
          products.length
            ? "Search products or describe the item"
            : "Describe the item"
        }
        aria-label="Item description"
        aria-invalid={invalid}
        className={inputCls}
      />
      {open && matches.length > 0 && (
        <ul
          data-lenis-prevent
          className="animate-pop absolute top-11 right-0 left-0 z-40 max-h-64 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.2)]"
          style={{ transformOrigin: "top" }}
        >
          {matches.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setHi(i)}
                onClick={() => {
                  onPick(p);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left ${i === hi ? "bg-cream" : ""}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[14px]">{p.name}</span>
                  <span className="block truncate text-[12px] text-black/45">
                    {p.hsn_sac ? `HSN/SAC ${p.hsn_sac} · ` : ""}GST {p.tax_rate}
                    %
                  </span>
                </span>
                <span className="tnum shrink-0 text-[13px] text-black/60">
                  {money(p.unit_price)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function DocumentEditor({
  mode,
  id,
  business,
  customers: initialCustomers,
  products,
  initial,
}: {
  mode: Mode;
  id?: string;
  business: {
    state_code: string | null;
    default_due_days: number;
    default_notes: string | null;
    default_terms: string | null;
  };
  customers: EditorCustomer[];
  products: EditorProduct[];
  initial?: EditorInitial;
}) {
  const router = useRouter();
  const today = todayIso();
  const [customers, setCustomers] = useState(initialCustomers);
  const [customerId, setCustomerId] = useState(initial?.customer_id ?? "");
  const [issueDate, setIssueDate] = useState(initial?.issue_date ?? today);
  const [dueDate, setDueDate] = useState(
    initial?.due_date ??
      (mode === "invoice" || mode === "quote"
        ? addDays(today, mode === "quote" ? 30 : business.default_due_days)
        : ""),
  );
  const [showService, setShowService] = useState(!!initial?.service_from);
  const [serviceFrom, setServiceFrom] = useState(initial?.service_from ?? "");
  const [serviceTo, setServiceTo] = useState(initial?.service_to ?? "");
  const [place, setPlace] = useState(
    initial?.place_of_supply ??
      customers.find((c) => c.id === initial?.customer_id)?.state_code ??
      "",
  );
  const [notes, setNotes] = useState(
    initial?.notes ?? (id ? "" : (business.default_notes ?? "")),
  );
  const [terms, setTerms] = useState(
    initial?.terms ?? (id ? "" : (business.default_terms ?? "")),
  );
  const [lines, setLines] = useState<Line[]>(() =>
    initial?.items?.length
      ? initial.items.map((l) => ({
          key: ++lineSeq,
          item_id: l.item_id ?? null,
          description: l.description,
          details: l.details ?? "",
          showDetails: !!l.details,
          hsn_sac: l.hsn_sac ?? "",
          quantity: String(Number(l.quantity)),
          unit: l.unit,
          price: fromPaise(l.unit_price),
          discount: Number(l.discount_pct)
            ? String(Number(l.discount_pct))
            : "",
          tax_rate: Number(l.tax_rate),
        }))
      : [blankLine()],
  );
  const [schedule, setSchedule] = useState(
    initial?.schedule ?? {
      name: "",
      frequency: "monthly" as "weekly" | "monthly" | "quarterly" | "yearly",
      start_date: today,
      end_date: null as string | null,
      due_days: business.default_due_days,
      auto_send: true,
    },
  );
  const [newCustomer, setNewCustomer] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [intent, setIntent] = useState<"draft" | "review">("review");

  const customer = customers.find((c) => c.id === customerId);
  const intra = isIntraState(business.state_code, place);
  const parsedLines = lines.map((l) => ({
    quantity: Number(l.quantity) || 0,
    unit_price: toPaise(l.price || 0) ?? 0,
    discount_pct: Math.min(100, Number(l.discount) || 0),
    tax_rate: l.tax_rate,
  }));
  const totals = computeTotals(parsedLines, intra);

  const pickCustomer = (cid: string) => {
    setCustomerId(cid);
    setErrors((e) => ({ ...e, customer_id: "" }));
    const c = customers.find((x) => x.id === cid);
    if (c?.state_code) setPlace(c.state_code);
    if (mode === "recurring" && c && !schedule.name)
      setSchedule((s) => ({ ...s, name: `${c.name} – monthly retainer` }));
  };
  const setLine = (key: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const move = (i: number, dir: -1 | 1) =>
    setLines((ls) => {
      const j = i + dir;
      if (j < 0 || j >= ls.length) return ls;
      const copy = [...ls];
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
      return copy;
    });

  function payload() {
    return {
      customer_id: customerId,
      issue_date: issueDate,
      due_date: dueDate,
      service_from: showService ? serviceFrom : "",
      service_to: showService ? serviceTo : "",
      place_of_supply: place,
      notes,
      terms,
      items: lines.map((l, i) => ({
        item_id: l.item_id,
        description: l.description,
        details: l.details,
        hsn_sac: l.hsn_sac,
        quantity: l.quantity,
        unit: l.unit,
        unit_price: parsedLines[i]!.unit_price,
        discount_pct: l.discount || 0,
        tax_rate: l.tax_rate,
      })),
    };
  }

  function submit(next: "draft" | "review") {
    setIntent(next);
    start(async () => {
      const res =
        mode === "recurring"
          ? await saveSchedule(id ?? null, schedule, payload())
          : await saveDocument(mode, id ?? null, payload());
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast(res.error, "error");
        return;
      }
      const newId = res.data!.id!;
      if (mode === "recurring") {
        toast(id ? "Schedule updated" : "Recurring invoice scheduled");
        router.push(`/app/invoices/recurring/${newId}`);
      } else if (next === "draft") {
        toast("Draft saved");
        if (!id)
          router.replace(
            `/app/${mode === "quote" ? "quotes" : "invoices"}/${newId}/edit`,
          );
      } else {
        router.push(
          `/app/${mode === "quote" ? "quotes" : "invoices"}/${newId}`,
        );
      }
    });
  }

  async function saveLineAsProduct(l: Line, i: number) {
    if (!l.description.trim()) return toast("Describe the item first", "error");
    const res = await saveProductFromLine({
      name: l.description,
      unit_price: parsedLines[i]!.unit_price,
      tax_rate: l.tax_rate,
      hsn_sac: l.hsn_sac,
      unit: l.unit,
    });
    if (res.ok) {
      setLine(l.key, { item_id: res.data!.id! });
      toast("Saved to products");
    } else toast(res.error, "error");
  }

  const docWord = mode === "quote" ? "Quote" : "Invoice";

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit("review");
        }}
        className="space-y-5"
      >
        {mode === "recurring" && (
          <FormSection
            title="Schedule"
            description="We create the invoice on each run date. With auto-send on, it's emailed to the customer straight away."
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <TextField
                className="sm:col-span-2"
                label="Name"
                required
                value={schedule.name}
                onChange={(e) =>
                  setSchedule((s) => ({ ...s, name: e.target.value }))
                }
                error={errors.name}
                placeholder="Monthly retainer"
              />
              <SelectField
                label="Repeats"
                value={schedule.frequency}
                onChange={(e) =>
                  setSchedule((s) => ({ ...s, frequency: e.target.value as typeof s.frequency }))
                }
              >
                <option value="weekly">Every week</option>
                <option value="monthly">Every month</option>
                <option value="quarterly">Every 3 months</option>
                <option value="yearly">Every year</option>
              </SelectField>
              <TextField
                label="Payment due"
                type="number"
                min={0}
                max={365}
                value={schedule.due_days}
                onChange={(e) =>
                  setSchedule((s) => ({
                    ...s,
                    due_days: Number(e.target.value),
                  }))
                }
                hint="days after issue"
              />
              <TextField
                label="First invoice"
                type="date"
                required
                value={schedule.start_date}
                onChange={(e) =>
                  setSchedule((s) => ({ ...s, start_date: e.target.value }))
                }
                error={errors.start_date}
              />
              <TextField
                label="Ends"
                type="date"
                hint="Optional"
                value={schedule.end_date ?? ""}
                onChange={(e) =>
                  setSchedule((s) => ({
                    ...s,
                    end_date: e.target.value || null,
                  }))
                }
                error={errors.end_date}
              />
              <div className="flex items-end sm:col-span-2">
                <div className="w-full rounded-xl bg-[#f8f7f5] px-4 py-3">
                  <Toggle
                    checked={schedule.auto_send}
                    onChange={(v) =>
                      setSchedule((s) => ({ ...s, auto_send: v }))
                    }
                    label="Send automatically"
                    description="Off: invoices are created as drafts for you to review."
                  />
                </div>
              </div>
            </div>
          </FormSection>
        )}

        <FormSection
          title={
            mode === "recurring" ? "Invoice details" : `${docWord} details`
          }
        >
          <div className="grid gap-4 md:grid-cols-[1.3fr_1fr_1fr]">
            <div>
              <Label required>Customer</Label>
              {customers.length === 0 ? (
                <p className="flex h-10 items-center text-[14px] text-black/55">
                  No customers yet.{" "}
                  <button
                    type="button"
                    onClick={() => setNewCustomer(true)}
                    className="ml-1 font-medium text-black underline underline-offset-4"
                  >
                    Add customer
                  </button>
                </p>
              ) : (
                <div className="flex gap-2">
                  <div className="relative min-w-0 flex-1">
                    <select
                      value={customerId}
                      onChange={(e) => pickCustomer(e.target.value)}
                      aria-label="Customer"
                      aria-invalid={!!errors.customer_id}
                      className={`${inputCls} appearance-none pr-9`}
                    >
                      <option value="">Select customer…</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <Icon
                      name="chevronDown"
                      size={16}
                      className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-black/45"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="New customer"
                    title="New customer"
                    onClick={() => setNewCustomer(true)}
                    className={btn("secondary", "md", "w-10 px-0")}
                  >
                    <Icon name="plus" size={16} />
                  </button>
                </div>
              )}
              <FieldError>{errors.customer_id}</FieldError>
              {customer && !customer.email && (
                <p className="mt-1.5 text-[12.5px] text-[#9a5b06]">
                  This customer has no email – you can still share the link.
                </p>
              )}
            </div>
            {mode !== "recurring" ? (
              <>
                <TextField
                  label={`${docWord} date`}
                  type="date"
                  required
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  error={errors.issue_date}
                />
                <div>
                  <TextField
                    label={mode === "quote" ? "Valid until" : "Due date"}
                    type="date"
                    value={dueDate ?? ""}
                    onChange={(e) => setDueDate(e.target.value)}
                    error={errors.due_date}
                  />
                  {mode === "invoice" && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {DUE_PRESETS.map((d) => {
                        const v = addDays(issueDate || today, d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setDueDate(v)}
                            className={`rounded-full px-2 py-0.5 text-[12px] transition-colors ${dueDate === v ? "bg-black text-white" : "bg-black/[0.05] text-black/60 hover:bg-black/10"}`}
                          >
                            {d === 0 ? "On receipt" : `${d} days`}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="md:col-span-2" />
            )}
            <SelectField
              label="Place of supply"
              hint={place ? (intra ? "CGST + SGST" : "IGST") : undefined}
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              className="md:col-start-1"
            >
              <option value="">Select state…</option>
              {STATES.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </SelectField>
            {mode === "invoice" && (
              <div className="flex items-end md:col-span-2">
                {showService ? (
                  <div className="grid w-full grid-cols-2 gap-3">
                    <TextField
                      label="Service from"
                      type="date"
                      value={serviceFrom}
                      onChange={(e) => setServiceFrom(e.target.value)}
                    />
                    <TextField
                      label="Service to"
                      type="date"
                      value={serviceTo}
                      onChange={(e) => setServiceTo(e.target.value)}
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowService(true)}
                    className={btn("secondary", "sm")}
                  >
                    <Icon name="plus" size={14} /> Specify service period
                  </button>
                )}
              </div>
            )}
          </div>
          {!business.state_code && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#fdf3e1] px-3.5 py-2.5 text-[13px] text-[#7a4805]">
              <Icon name="info" size={16} className="mt-px" />
              <span>
                Add your business state in{" "}
                <a
                  href="/app/settings/business"
                  className="font-medium underline underline-offset-2"
                >
                  Business details
                </a>{" "}
                so we can split GST into CGST + SGST for customers in your
                state.
              </span>
            </p>
          )}
        </FormSection>

        <FormSection title="Line items">
          <div className="hidden grid-cols-[22px_minmax(0,1fr)_72px_84px_112px_92px_76px_112px_32px] gap-2 pb-2 text-[12.5px] font-medium text-black/50 lg:grid">
            <span />
            <span>Description</span>
            <span>Qty</span>
            <span>Unit</span>
            <span className="text-right">Price</span>
            <span>GST</span>
            <span>Disc. %</span>
            <span className="text-right">Amount</span>
            <span />
          </div>
          <ul className="space-y-3 lg:space-y-2">
            {lines.map((l, i) => {
              const amount = lineAmount(parsedLines[i]!);
              const err = (f: string) => errors[`items.${i}.${f}`];
              return (
                <li
                  key={l.key}
                  className="animate-rise rounded-xl border border-line p-3 lg:rounded-none lg:border-0 lg:p-0"
                >
                  <div className="grid grid-cols-2 gap-2 lg:grid-cols-[22px_minmax(0,1fr)_72px_84px_112px_92px_76px_112px_32px] lg:items-start">
                    <div className="hidden flex-col items-center pt-1 lg:flex">
                      <button
                        type="button"
                        aria-label="Move up"
                        disabled={i === 0}
                        onClick={() => move(i, -1)}
                        className="text-black/30 hover:text-black disabled:opacity-0"
                      >
                        <Icon
                          name="chevronDown"
                          size={14}
                          className="rotate-180"
                        />
                      </button>
                      <button
                        type="button"
                        aria-label="Move down"
                        disabled={i === lines.length - 1}
                        onClick={() => move(i, 1)}
                        className="text-black/30 hover:text-black disabled:opacity-0"
                      >
                        <Icon name="chevronDown" size={14} />
                      </button>
                    </div>
                    <div className="col-span-2 min-w-0 lg:col-span-1">
                      <ProductPicker
                        value={l.description}
                        products={products}
                        invalid={!!err("description")}
                        onChange={(v) =>
                          setLine(l.key, { description: v, item_id: null })
                        }
                        onPick={(p) =>
                          setLine(l.key, {
                            item_id: p.id,
                            description: p.name,
                            details: p.description ?? "",
                            showDetails: !!p.description,
                            hsn_sac: p.hsn_sac ?? "",
                            unit: p.unit,
                            price: fromPaise(p.unit_price),
                            tax_rate: Number(p.tax_rate),
                          })
                        }
                      />
                      <FieldError>{err("description")}</FieldError>
                      {l.showDetails && (
                        <textarea
                          value={l.details}
                          onChange={(e) =>
                            setLine(l.key, { details: e.target.value })
                          }
                          rows={2}
                          placeholder="Additional text"
                          aria-label="Additional text"
                          className={`${inputCls} mt-2 h-auto py-2 text-[13px]`}
                        />
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
                        {!l.showDetails && (
                          <button
                            type="button"
                            onClick={() =>
                              setLine(l.key, { showDetails: true })
                            }
                            className="text-black/50 hover:text-black"
                          >
                            + Additional text
                          </button>
                        )}
                        <label className="flex items-center gap-1 text-black/50">
                          HSN/SAC
                          <input
                            value={l.hsn_sac}
                            onChange={(e) =>
                              setLine(l.key, { hsn_sac: e.target.value })
                            }
                            className="w-20 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-black outline-none hover:border-line focus:border-black/40"
                            placeholder="998314"
                          />
                        </label>
                        {!l.item_id && l.description.trim() && (
                          <button
                            type="button"
                            onClick={() => saveLineAsProduct(l, i)}
                            className="text-black/50 hover:text-black"
                          >
                            Save as product
                          </button>
                        )}
                      </div>
                    </div>
                    <TextField
                      aria-label="Quantity"
                      inputMode="decimal"
                      value={l.quantity}
                      onChange={(e) =>
                        setLine(l.key, { quantity: e.target.value })
                      }
                      error={err("quantity")}
                      label={<span className="lg:hidden">Qty</span>}
                    />
                    <div>
                      <Label>
                        <span className="lg:hidden">Unit</span>
                      </Label>
                      <input
                        list="units"
                        aria-label="Unit"
                        value={l.unit}
                        onChange={(e) =>
                          setLine(l.key, { unit: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <TextField
                      aria-label="Price"
                      prefix="₹"
                      inputMode="decimal"
                      placeholder="0.00"
                      value={l.price}
                      onChange={(e) =>
                        setLine(l.key, { price: e.target.value })
                      }
                      className="[&_input]:text-right"
                      label={<span className="lg:hidden">Price</span>}
                    />
                    <div>
                      <Label>
                        <span className="lg:hidden">GST</span>
                      </Label>
                      <div className="relative">
                        <select
                          aria-label="GST rate"
                          value={l.tax_rate}
                          onChange={(e) =>
                            setLine(l.key, { tax_rate: Number(e.target.value) })
                          }
                          className={`${inputCls} appearance-none pr-7`}
                        >
                          {GST_RATES.map((r) => (
                            <option key={r} value={r}>
                              {r}%
                            </option>
                          ))}
                        </select>
                        <Icon
                          name="chevronDown"
                          size={14}
                          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-black/45"
                        />
                      </div>
                    </div>
                    <TextField
                      aria-label="Discount percent"
                      inputMode="decimal"
                      placeholder="0"
                      value={l.discount}
                      onChange={(e) =>
                        setLine(l.key, { discount: e.target.value })
                      }
                      label={<span className="lg:hidden">Discount %</span>}
                    />
                    <div className="flex h-10 items-center justify-end lg:mt-0">
                      <span className="tnum text-[14px] font-medium">
                        {money(amount)}
                      </span>
                    </div>
                    <div className="col-span-2 flex justify-end lg:col-span-1 lg:h-10 lg:items-center">
                      <button
                        type="button"
                        aria-label="Remove line"
                        disabled={lines.length === 1}
                        onClick={() =>
                          setLines((ls) => ls.filter((x) => x.key !== l.key))
                        }
                        className="rounded-lg p-1.5 text-black/35 transition-colors hover:bg-[#fdf3f1] hover:text-[#b42318] disabled:opacity-30"
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <datalist id="units">
            {UNITS.map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
          <FieldError>{errors.items}</FieldError>
          <button
            type="button"
            onClick={() =>
              setLines((ls) => [...ls, blankLine(ls.at(-1)?.tax_rate ?? 18)])
            }
            className={btn("secondary", "sm", "mt-3")}
          >
            <Icon name="plus" size={14} /> Add line item
          </button>
        </FormSection>

        <FormSection title="Notes and total">
          <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
            <div className="space-y-4">
              <TextArea
                label="Notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={`Shown on the ${docWord.toLowerCase()} below the line items`}
              />
              <TextArea
                label="Terms"
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                placeholder="Payment terms, late fees, bank details…"
              />
            </div>
            <div className="h-fit rounded-xl bg-[#f8f7f5] p-4 text-[14px]">
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-black/60">Subtotal</dt>
                  <dd className="tnum">{money(totals.subtotal)}</dd>
                </div>
                {totals.discount_total > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-black/60">Discount</dt>
                    <dd className="tnum">−{money(totals.discount_total)}</dd>
                  </div>
                )}
                {totals.byRate
                  .filter((r) => r.rate > 0)
                  .map((r) =>
                    intra ? (
                      <div key={r.rate} className="space-y-2">
                        <div className="flex justify-between">
                          <dt className="text-black/60">CGST {r.rate / 2}%</dt>
                          <dd className="tnum">
                            {money(Math.round(r.tax / 2))}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-black/60">SGST {r.rate / 2}%</dt>
                          <dd className="tnum">
                            {money(r.tax - Math.round(r.tax / 2))}
                          </dd>
                        </div>
                      </div>
                    ) : (
                      <div key={r.rate} className="flex justify-between">
                        <dt className="text-black/60">IGST {r.rate}%</dt>
                        <dd className="tnum">{money(r.tax)}</dd>
                      </div>
                    ),
                  )}
              </dl>
              <div className="mt-3 flex items-baseline justify-between border-t border-black/10 pt-3">
                <span className="font-semibold">Total</span>
                <span className="tnum text-[22px] font-semibold tracking-[-0.01em]">
                  {money(totals.total)}
                </span>
              </div>
              {place && (
                <p className="mt-2 text-[12px] text-black/45">
                  Place of supply: {stateName(place)}
                </p>
              )}
            </div>
          </div>
        </FormSection>

        <StickyBar
          left={
            <button
              type="button"
              onClick={() => router.back()}
              className={btn("ghost")}
            >
              Cancel
            </button>
          }
        >
          {mode !== "recurring" && (
            <button
              type="button"
              disabled={pending}
              onClick={() => submit("draft")}
              className={btn("secondary")}
            >
              {pending && intent === "draft" && <Spinner />}
              Save draft
            </button>
          )}
          <button type="submit" disabled={pending} className={btn("primary")}>
            {pending && intent === "review" && <Spinner />}
            {mode === "recurring"
              ? id
                ? "Save schedule"
                : "Create schedule"
              : "Continue to review"}
            {mode !== "recurring" && <Icon name="arrowRight" size={15} />}
          </button>
        </StickyBar>
      </form>

      <Dialog
        open={newCustomer}
        onClose={() => setNewCustomer(false)}
        title="New customer"
        width={620}
      >
        <CustomerForm
          compact
          onSaved={(cid, name, st) => {
            setCustomers((cs) =>
              [
                ...cs,
                { id: cid, name, state_code: st || null, email: null },
              ].sort((a, b) => a.name.localeCompare(b.name)),
            );
            setCustomerId(cid);
            if (st) setPlace(st);
            setNewCustomer(false);
          }}
        />
      </Dialog>
    </>
  );
}
