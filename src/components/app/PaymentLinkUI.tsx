"use client";

import { useRouter } from "next/navigation";
import {
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
} from "react";
import {
  FormSection,
  Segmented,
  SelectField,
  StickyBar,
  SubmitButton,
  TextArea,
  TextField,
} from "./form";
import { Icon } from "./icons";
import { toast } from "./toast";
import { btn } from "./ui";
import {
  createPaymentLink,
  setLinkActive,
} from "@/app/app/payments/links/actions";
import { money } from "@/lib/format";
import { toPaise } from "@/lib/invoice-math";

export function CopyLinkButton({
  token,
  label = "Copy link",
  size = "md",
}: {
  token: string;
  label?: string;
  size?: "sm" | "md";
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await navigator.clipboard.writeText(
          `${window.location.origin}/pay/${token}`,
        );
        setCopied(true);
        toast("Link copied");
        setTimeout(() => setCopied(false), 1600);
      }}
      className={btn("secondary", size)}
    >
      <Icon name={copied ? "check" : "copy"} size={15} />
      {label && <span>{copied ? "Copied" : label}</span>}
    </button>
  );
}

export function LinkActiveToggle({
  id,
  active,
}: {
  id: string;
  active: boolean;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await setLinkActive(id, !active);
          toast(
            res.ok
              ? active
                ? "Link turned off"
                : "Link turned on"
              : res.error,
            res.ok ? "ok" : "error",
          );
        })
      }
      className={btn(active ? "danger" : "secondary")}
    >
      <Icon name={active ? "pause" : "play"} size={15} />
      {active ? "Turn off" : "Turn on"}
    </button>
  );
}

export function PaymentLinkForm({
  customers,
}: {
  customers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [v, setV] = useState({
    title: "",
    description: "",
    fixed: "fixed" as "fixed" | "open",
    amount: "",
    customer_id: "",
    expires_at: "",
    max_uses: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: "" }));
  };
  const amount = v.fixed === "fixed" ? toPaise(v.amount || 0) : null;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (v.fixed === "fixed" && !amount)
      return setErrors({ amount: "Enter an amount." });
    start(async () => {
      const res = await createPaymentLink({
        title: v.title,
        description: v.description,
        amount: v.fixed === "fixed" ? amount : null,
        customer_id: v.customer_id,
        expires_at: v.expires_at,
        max_uses: v.max_uses ? Number(v.max_uses) : null,
      });
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        return toast(res.error, "error");
      }
      toast("Payment link created");
      router.push(`/app/payments/links/${res.data!.id}`);
    });
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-[1120px]">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <FormSection
            title="What is it for?"
            description="Customers see this on the payment page."
          >
            <div className="grid gap-4">
              <TextField
                label="Title"
                required
                value={v.title}
                onChange={set("title")}
                error={errors.title}
                placeholder="Design workshop – 12 January"
                autoFocus
              />
              <TextArea
                label="Description"
                hint="Optional"
                value={v.description}
                onChange={set("description")}
                error={errors.description}
                placeholder="Includes lunch and course material."
              />
            </div>
          </FormSection>
          <FormSection title="Amount">
            <div className="grid gap-4">
              <div>
                <Segmented
                  value={v.fixed}
                  onChange={(fixed) => setV((x) => ({ ...x, fixed }))}
                  options={[
                    { value: "fixed", label: "Fixed amount" },
                    { value: "open", label: "Customer chooses" },
                  ]}
                />
              </div>
              {v.fixed === "fixed" ? (
                <TextField
                  label="Amount"
                  required
                  prefix="₹"
                  inputMode="decimal"
                  value={v.amount}
                  onChange={set("amount")}
                  error={errors.amount}
                  placeholder="0.00"
                  className="sm:max-w-[240px]"
                />
              ) : (
                <p className="text-[13.5px] text-black/55">
                  Good for donations, tips and advances. Customers enter any
                  amount from ₹1 to ₹10,00,000.
                </p>
              )}
            </div>
          </FormSection>
          <FormSection
            title="Limits"
            description="Optional. Turn the link off automatically."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Expires on"
                type="date"
                value={v.expires_at}
                onChange={set("expires_at")}
                error={errors.expires_at}
              />
              <TextField
                label="Maximum payments"
                inputMode="numeric"
                value={v.max_uses}
                onChange={set("max_uses")}
                error={errors.max_uses}
                placeholder="Unlimited"
              />
              <SelectField
                label="Customer"
                hint="Optional"
                value={v.customer_id}
                onChange={set("customer_id")}
                className="sm:col-span-2"
              >
                <option value="">Anyone with the link</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </SelectField>
            </div>
          </FormSection>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="text-[12px] font-medium tracking-wide text-black/45 uppercase">
            Preview
          </div>
          <div className="theme-light mt-2 rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)]">
            <div className="text-[12.5px] text-black/50">Pay your business</div>
            <div className="mt-1 text-[17px] font-semibold break-words">
              {v.title || "Payment link title"}
            </div>
            {v.description && (
              <p className="mt-1 text-[13px] whitespace-pre-line text-black/55">
                {v.description}
              </p>
            )}
            <div className="tnum mt-3 text-[26px] font-semibold tracking-[-0.02em]">
              {v.fixed === "fixed" ? money(amount ?? 0) : "Any amount"}
            </div>
            <div className="mt-4 flex h-10 items-center justify-center gap-1.5 rounded-[10px] bg-black text-[14px] font-medium text-white">
              <Icon name="lock" size={14} /> Pay
            </div>
            <p className="mt-2 text-center text-[11.5px] text-black/40">
              UPI · Cards · Net banking
            </p>
          </div>
        </aside>
      </div>
      <StickyBar>
        <button
          type="button"
          onClick={() => router.back()}
          className={btn("ghost")}
        >
          Cancel
        </button>
        <SubmitButton pending={pending}>Create link</SubmitButton>
      </StickyBar>
    </form>
  );
}

const noop = () => () => {};

export function LinkUrlField({ token }: { token: string }) {
  const origin = useSyncExternalStore(
    noop,
    () => window.location.origin,
    () => "",
  );
  const url = `${origin}/pay/${token}`;
  return (
    <div className="flex items-center gap-2">
      <input
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
        className="h-10 min-w-0 flex-1 rounded-[10px] border border-line bg-soft px-3 font-mono text-[13px] text-black/70 outline-none"
      />
      <CopyLinkButton token={token} label="Copy" />
    </div>
  );
}
