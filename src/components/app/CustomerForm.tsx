"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { ChoiceCards, FormSection, SelectField, StickyBar, SubmitButton, TextArea, TextField } from "./form";
import { toast } from "./toast";
import { btn } from "./ui";
import { saveCustomer, type CustomerInput } from "@/app/app/customers/actions";
import { STATES, stateFromGstin } from "@/lib/gst";

type Customer = Required<{ [K in keyof CustomerInput]: string }> & { type: "company" | "individual" };

const EMPTY: Customer = {
  type: "company", name: "", contact_name: "", email: "", phone: "", gstin: "",
  address_line1: "", address_line2: "", city: "", state_code: "", postal_code: "", notes: "",
};

/** Create / edit a customer. `onSaved` lets the invoice editor create one inline. */
export default function CustomerForm({ id, initial, onSaved, compact = false }: { id?: string; initial?: Partial<Record<keyof Customer, string | null>>; onSaved?: (id: string, name: string, stateCode: string) => void; compact?: boolean }) {
  const router = useRouter();
  const [v, setV] = useState<Customer>(() => {
    const base = { ...EMPTY };
    for (const [k, val] of Object.entries(initial ?? {})) (base as Record<string, string>)[k] = val ?? "";
    return base;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const set = (k: keyof Customer) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setV((x) => {
      const next = { ...x, [k]: value };
      // A GSTIN starts with the state code: fill the state in for the user.
      if (k === "gstin") {
        const st = stateFromGstin(value);
        if (st && !x.state_code) next.state_code = st;
      }
      return next;
    });
    setErrors((x) => ({ ...x, [k]: "" }));
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    start(async () => {
      const res = await saveCustomer(id ?? null, v);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        toast(res.error, "error");
        return;
      }
      toast(id ? "Customer updated" : "Customer created");
      if (onSaved) onSaved(res.data!.id!, v.name, v.state_code);
      else router.push(`/app/customers/${res.data!.id}`);
    });
  }

  const company = v.type === "company";
  const fields = (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField className="sm:col-span-2" label={company ? "Company name" : "Full name"} required value={v.name} onChange={set("name")} error={errors.name} placeholder={company ? "Acme Technologies Pvt Ltd" : "Priya Sharma"} autoFocus={!compact} />
      {company && <TextField label="Contact person" value={v.contact_name} onChange={set("contact_name")} placeholder="Rahul Mehta" />}
      <TextField label="GSTIN" hint="Optional" value={v.gstin} onChange={set("gstin")} error={errors.gstin} placeholder="29ABCDE1234F1Z5" className={company ? "" : "sm:col-span-2"} style={{ textTransform: "uppercase" }} />
      <TextField label="Email" type="email" value={v.email} onChange={set("email")} error={errors.email} placeholder="accounts@acme.in" hint="Invoices are sent here" />
      <TextField label="Phone" type="tel" value={v.phone} onChange={set("phone")} placeholder="+91 98765 43210" />
    </div>
  );
  const address = (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField className="sm:col-span-2" label="Address" value={v.address_line1} onChange={set("address_line1")} placeholder="Building, street" />
      <TextField className="sm:col-span-2" value={v.address_line2} onChange={set("address_line2")} placeholder="Area, landmark (optional)" aria-label="Address line 2" />
      <TextField label="City" value={v.city} onChange={set("city")} placeholder="Bengaluru" />
      <TextField label="PIN code" inputMode="numeric" value={v.postal_code} onChange={set("postal_code")} error={errors.postal_code} placeholder="560001" />
      <SelectField className="sm:col-span-2" label="State" hint="Decides CGST + SGST or IGST" value={v.state_code} onChange={set("state_code")}>
        <option value="">Select state…</option>
        {STATES.map(([code, name]) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </SelectField>
    </div>
  );

  if (compact) {
    return (
      <form onSubmit={submit} className="space-y-4">
        <ChoiceCards value={v.type} onChange={(t) => setV((x) => ({ ...x, type: t }))} options={[{ value: "company", label: "Company", icon: "building" }, { value: "individual", label: "Individual", icon: "user" }]} />
        {fields}
        {address}
        <div className="flex justify-end gap-2 pt-1">
          <SubmitButton pending={pending}>Create customer</SubmitButton>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <FormSection title="Type">
        <div className="max-w-md">
          <ChoiceCards value={v.type} onChange={(t) => setV((x) => ({ ...x, type: t }))} options={[{ value: "company", label: "Company", icon: "building" }, { value: "individual", label: "Individual", icon: "user" }]} />
        </div>
      </FormSection>
      <FormSection title="Details">{fields}</FormSection>
      <FormSection title="Billing address">{address}</FormSection>
      <FormSection title="Notes" description="Only visible to your team.">
        <TextArea value={v.notes} onChange={set("notes")} placeholder="Payment preferences, PO numbers…" aria-label="Notes" />
      </FormSection>
      <StickyBar>
        <button type="button" onClick={() => router.back()} className={btn("ghost")}>
          Cancel
        </button>
        <SubmitButton pending={pending}>{id ? "Save changes" : "Create customer"}</SubmitButton>
      </StickyBar>
    </form>
  );
}
