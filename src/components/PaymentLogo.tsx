import type { CSSProperties, ReactNode } from "react";
import { BRAND_PATHS } from "@/lib/brand-paths";

/**
 * Logos for the payment methods Finlio accepts. Visa, Mastercard, Amex, Paytm, PhonePe, Google Pay,
 * Apple Pay and PayPal use the official marks (see brand-paths.ts). UPI and RuPay are not in Simple Icons,
 * so they are drawn here in their brand colours – swap in the official SVGs from NPCI's brand kit before launch.
 * Netbanking and NEFT are not brands, so they get a generic icon with a label.
 */

export type PaymentMethod =
  | "upi"
  | "visa"
  | "rupay"
  | "mastercard"
  | "gpay"
  | "phonepe"
  | "amex"
  | "paytm"
  | "netbanking"
  | "neft"
  | "applepay"
  | "paypal";

export const PAYMENT_METHODS: { id: PaymentMethod; name: string }[] = [
  { id: "upi", name: "UPI" },
  { id: "visa", name: "Visa" },
  { id: "rupay", name: "RuPay" },
  { id: "mastercard", name: "Mastercard" },
  { id: "gpay", name: "Google Pay" },
  { id: "phonepe", name: "PhonePe" },
  { id: "amex", name: "American Express" },
  { id: "paytm", name: "Paytm" },
  { id: "netbanking", name: "Netbanking" },
  { id: "neft", name: "NEFT" },
  { id: "applepay", name: "Apple Pay" },
  { id: "paypal", name: "PayPal" },
];

function Mark({ d, color, className }: { d: string; color: string; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={d} fill={color} />
    </svg>
  );
}

/** Orange and green arrows used by NPCI marks (UPI, RuPay). */
function NpciArrows({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 14 20" className={className} aria-hidden="true">
      <path d="M2 1 9 10l-7 9z" fill="#F37021" />
      <path d="M6 1l7 9-7 9z" fill="#098041" />
    </svg>
  );
}

function GoogleG({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3a7.2 7.2 0 0 1-10.7-3.8h-4v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z" />
    </svg>
  );
}

function Labelled({ icon, label }: { icon: string; label: string }) {
  return (
    <span className="flex flex-col items-center gap-[4cqw] text-[#3b281d]">
      <svg viewBox="0 0 24 24" className="h-[30cqw] w-[30cqw]" aria-hidden="true">
        <path d={icon} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[12cqw] font-semibold tracking-[-0.02em]">{label}</span>
    </span>
  );
}

const BANK = "M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18";
const TRANSFER = "M4 8h14l-3-3M20 16H6l3 3";

const LOGOS: Record<PaymentMethod, ReactNode> = {
  upi: (
    <span className="flex items-center gap-[3%]">
      <span className="text-[27cqw] font-extrabold italic leading-none tracking-[-0.02em] text-[#6D6E71]">UPI</span>
      <NpciArrows className="h-[26cqw] w-auto" />
    </span>
  ),
  visa: <Mark d={BRAND_PATHS.visa} color="#1A1F71" className="w-[68%]" />,
  rupay: (
    <span className="flex items-center gap-[2px]">
      <span className="text-[20cqw] font-extrabold italic leading-none tracking-[-0.03em] text-[#1B3281]">RuPay</span>
      <NpciArrows className="h-[18cqw] w-auto" />
    </span>
  ),
  mastercard: (
    <svg viewBox="0 0 38 24" className="w-[62%]" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#EB001B" />
      <circle cx="26" cy="12" r="11" fill="#F79E1B" />
      <path d="M19 3.5a11 11 0 0 1 0 17 11 11 0 0 1 0-17Z" fill="#FF5F00" />
    </svg>
  ),
  gpay: (
    <span className="flex items-center gap-[5%]">
      <GoogleG className="h-[27cqw] w-[27cqw]" />
      <span className="text-[25cqw] font-medium leading-none tracking-[-0.01em] text-[#5F6368]">Pay</span>
    </span>
  ),
  phonepe: (
    <span className="flex flex-col items-center gap-[4cqw]">
      <Mark d={BRAND_PATHS.phonepe} color="#5F259F" className="w-[40%]" />
      <span className="text-[13cqw] font-bold tracking-[-0.02em] text-[#5F259F]">PhonePe</span>
    </span>
  ),
  amex: <Mark d={BRAND_PATHS.americanexpress} color="#2E77BC" className="w-[62%]" />,
  paytm: <Mark d={BRAND_PATHS.paytm} color="#20336B" className="w-[72%]" />,
  netbanking: <Labelled icon={BANK} label="Netbanking" />,
  neft: <Labelled icon={TRANSFER} label="NEFT" />,
  applepay: <Mark d={BRAND_PATHS.applepay} color="#000000" className="w-[66%]" />,
  paypal: (
    <span className="flex flex-col items-center gap-[4cqw]">
      <Mark d={BRAND_PATHS.paypal} color="#002991" className="w-[34%]" />
      <span className="text-[15cqw] font-extrabold italic tracking-[-0.02em]">
        <span className="text-[#003087]">Pay</span>
        <span className="text-[#009CDE]">Pal</span>
      </span>
    </span>
  ),
};

/** A white logo tile for one payment method. Logos are sized in container units, so they scale with the tile. */
export default function PaymentLogo({
  method,
  name,
  className = "",
  style,
}: {
  method: PaymentMethod;
  name: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div role="img" aria-label={name} title={name} style={style}
      className={`@container flex items-center justify-center bg-white ${className}`}
    >
      {LOGOS[method]}
    </div>
  );
}
