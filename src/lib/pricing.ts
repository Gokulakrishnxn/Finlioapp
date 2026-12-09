/**
 * Pricing content. All prices, limits and fees are placeholders – confirm them before launch.
 * Prices are per month in INR, excluding GST. `yearly` is the monthly price when billed yearly.
 */

export type Plan = {
  id: "starter" | "growth" | "business" | "enterprise";
  name: string;
  blurb: string;
  monthly: number | null;
  yearly: number | null;
  /** Shown instead of a price when monthly is null. */
  priceLabel?: string;
  cta: { label: string; href: string };
  featured?: boolean;
  includesFrom?: string;
  features: string[];
};

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    blurb: "For freelancers and new businesses getting paid for the first time.",
    monthly: 0,
    yearly: 0,
    cta: { label: "Get started free", href: "/signup" },
    features: ["20 invoices a month", "UPI, card and netbanking payments", "Payment links", "1 user", "Finlio AI – 25 questions a month"],
  },
  {
    id: "growth",
    name: "Growth",
    blurb: "For small teams that want invoicing and spend in one place.",
    monthly: 2499,
    yearly: 1999,
    cta: { label: "Start 14-day free trial", href: "/signup" },
    featured: true,
    includesFrom: "Starter",
    features: [
      "Unlimited invoices",
      "Recurring invoices and auto reminders",
      "Tally and Zoho Books sync",
      "10 cards and team budgets",
      "Reimbursements",
      "Up to 10 users",
      "Finlio AI – unlimited questions",
    ],
  },
  {
    id: "business",
    name: "Business",
    blurb: "For growing companies with approvals, policies and more people.",
    monthly: 7999,
    yearly: 6399,
    cta: { label: "Start 14-day free trial", href: "/signup" },
    includesFrom: "Growth",
    features: [
      "Unlimited cards",
      "Multi-step approvals",
      "Custom spend policies",
      "QuickBooks and Xero sync",
      "Finlio AI automations",
      "Up to 50 users",
      "Priority support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    blurb: "For large teams that need custom limits, controls and onboarding.",
    monthly: null,
    yearly: null,
    priceLabel: "Custom",
    cta: { label: "Talk to sales", href: "/#contact" },
    includesFrom: "Business",
    features: ["Unlimited users", "Multiple entities", "SSO and audit logs", "Custom API limits", "Dedicated account manager", "Onboarding and migration help"],
  },
];

/** Comparison table: true = included, false = not included, string = limit or note. */
export type Cell = boolean | string;
export const COMPARISON: { group: string; rows: { label: string; values: [Cell, Cell, Cell, Cell] }[] }[] = [
  {
    group: "Payments & Invoicing",
    rows: [
      { label: "Invoices", values: ["20 / month", "Unlimited", "Unlimited", "Unlimited"] },
      { label: "UPI, cards and netbanking", values: [true, true, true, true] },
      { label: "Payment links", values: [true, true, true, true] },
      { label: "Recurring invoices", values: [false, true, true, true] },
      { label: "Automatic reminders", values: [false, true, true, true] },
      { label: "Accounting sync", values: [false, "Tally, Zoho", "+ QuickBooks, Xero", "All + custom"] },
    ],
  },
  {
    group: "Spend Management",
    rows: [
      { label: "Cards for teams", values: [false, "10 cards", "Unlimited", "Unlimited"] },
      { label: "Team budgets", values: [false, true, true, true] },
      { label: "Reimbursements", values: [false, true, true, true] },
      { label: "Approvals", values: [false, "Single step", "Multi-step", "Custom flows"] },
      { label: "Spend policies", values: [false, "Standard", "Custom", "Custom"] },
    ],
  },
  {
    group: "Finlio AI",
    rows: [
      { label: "Ask anything", values: ["25 / month", "Unlimited", "Unlimited", "Unlimited"] },
      { label: "Cash-flow insights", values: [false, true, true, true] },
      { label: "Automations", values: [false, false, true, true] },
    ],
  },
  {
    group: "Team, security and support",
    rows: [
      { label: "Users", values: ["1", "10", "50", "Unlimited"] },
      { label: "Roles and permissions", values: [false, true, true, true] },
      { label: "SSO and audit logs", values: [false, false, false, true] },
      { label: "Support", values: ["Email", "Chat", "Priority chat", "Dedicated manager"] },
    ],
  },
];

/** Payment processing fees, charged per successful transaction. */
export const FEES: { method: string; fee: string; note?: string }[] = [
  { method: "UPI", fee: "0%", note: "No fee on UPI payments" },
  { method: "RuPay debit cards", fee: "0%" },
  { method: "Domestic cards and netbanking", fee: "1.9%" },
  { method: "Wallets", fee: "1.9%", note: "Paytm, PhonePe and others" },
  { method: "International cards and PayPal", fee: "3.5%" },
];

export const PRICING_FAQS = [
  {
    q: "Is the Starter plan really free?",
    a: "Yes. Starter has no monthly fee and no time limit. You only pay the processing fee on card, netbanking and wallet payments you receive.",
  },
  {
    q: "How does the free trial work?",
    a: "Growth and Business come with a 14-day free trial. No card is needed to start, and you can switch plans or cancel at any time during the trial.",
  },
  {
    q: "Are prices inclusive of GST?",
    a: "No. Prices are shown excluding GST, which is added to your invoice at 18%.",
  },
  {
    q: "Can I change plans later?",
    a: "Yes. Upgrades apply straight away and are charged pro rata. Downgrades take effect at the end of your billing period.",
  },
  {
    q: "What does yearly billing save?",
    a: "Paying yearly saves about 20% compared with paying monthly, billed once a year.",
  },
];
