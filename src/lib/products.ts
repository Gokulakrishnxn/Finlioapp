/**
 * Content for Finlio's three products. Product pages, the nav menu, the home page and the
 * footer all read from here, so copy changes only need to happen once.
 */

export type PreviewKind = "invoice" | "spend" | "ai";
export type Tone = "green" | "red" | "amber" | "neutral";

/** A row in a mock UI card. `pct` draws a progress bar under the row. */
export type MockRow = { label: string; sub?: string; value: string; tag?: string; tone?: Tone; pct?: number };

export type Product = {
  slug: string;
  name: string;
  /** One-liner used in the nav menu and product cards. */
  short: string;
  badge?: string;
  preview: PreviewKind;
  hero: {
    eyebrow: string;
    title: string;
    intro: string;
    /** Gradient tones for the hero panel: base, light, shadow. */
    tones: [string, string, string];
    chips: { icon: string; text: string }[];
    /** Short reassurance line under the hero buttons. */
    trust: string;
  };
  stats: { value: string; label: string }[];
  featuresTitle: string;
  features: { icon: string; title: string; desc: string }[];
  sections: {
    eyebrow: string;
    title: string;
    body: string;
    bullets: string[];
    mock: { title: string; meta?: string; rows: MockRow[]; note?: { text: string; tone: Tone } };
  }[];
  steps: { title: string; desc: string }[];
  quote: { text: string; who: string; brand: string; tones: [string, string] };
  faqs: { q: string; a: string }[];
  cta: { title: string; body: string };
};

/* SVG path data (24×24, stroked) shared by chips and feature icons. */
export const ICONS = {
  check: "M5 12.5 10 17l9-10",
  doc: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  repeat: "M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4",
  sync: "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4",
  card: "M3 6h18v12H3zM3 10h18",
  bars: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  shield: "M12 3.5 5 6.5v5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9v-5l-7-3ZM9 12l2 2 4-4",
  bolt: "M13 3 5.5 13.5H12L11 21l7.5-10.5H12z",
  spark: "M12 3c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5C9.1 9.9 11.4 7.6 12 3Z",
  chat: "M4 5h16v11H9l-5 4z",
  chart: "M4 18 9.5 12l3.5 3.5L20 8M20 8h-4.5M20 8v4.5",
  users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 1 0 0-6M22 21c0-3-2-5-5-5.5",
  rupee: "M6 4h12M6 9h12M14 20 7 13h3a4 4 0 0 0 0-9",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4",
} as const;

export const PRODUCTS: Product[] = [
  /* ------------------------------------------------------------------ Payments & Invoicing */
  {
    slug: "payments-invoicing",
    name: "Payments & Invoicing",
    short: "Send payments, create invoices, and sync your accounting tools.",
    preview: "invoice",
    hero: {
      eyebrow: "Payments & Invoicing",
      title: "Invoices that get paid on time",
      intro:
        "Create GST-ready invoices in seconds, let clients pay by UPI, card or bank transfer, and watch every payment reconcile itself in your books.",
      tones: ["#bdb3a1", "#e9e0cf", "#7f6c55"],
      chips: [
        { icon: ICONS.check, text: "INV-0128 paid by UPI – ₹48,500" },
        { icon: ICONS.bell, text: "Reminder sent to Northwind Traders" },
        { icon: ICONS.sync, text: "Payment synced to Tally" },
      ],
      trust: "GST-ready invoices, no credit card required",
    },
    stats: [
      { value: "2×", label: "faster payments with pay-by-link invoices" },
      { value: "86%", label: "of invoices paid on or before the due date" },
      { value: "0", label: "manual entries to reconcile your books" },
    ],
    featuresTitle: "Everything you need to bill clients and get paid",
    features: [
      { icon: ICONS.doc, title: "GST-ready invoices", desc: "Branded invoices with GSTIN, HSN/SAC codes and tax split calculated for you." },
      { icon: ICONS.link, title: "Payment links", desc: "Every invoice carries a link to pay by UPI, card, netbanking or bank transfer." },
      { icon: ICONS.repeat, title: "Recurring invoices", desc: "Retainers and subscriptions bill themselves on the schedule you set." },
      { icon: ICONS.bell, title: "Automatic reminders", desc: "Polite nudges before and after the due date, so you never have to chase." },
      { icon: ICONS.sync, title: "Accounting sync", desc: "Invoices and payments flow into Tally, Zoho Books, QuickBooks and Xero." },
      { icon: ICONS.users, title: "Client portal", desc: "Clients see every invoice, receipt and statement in one secure place." },
    ],
    sections: [
      {
        eyebrow: "Create",
        title: "A professional invoice in under a minute",
        body: "Pick a client, add line items, and Finlio fills in tax, totals and due dates. Save templates for the work you bill again and again.",
        bullets: ["CGST, SGST and IGST worked out automatically", "Your logo, colours and payment terms", "Multi-currency for overseas clients"],
        mock: {
          title: "INV-2026-0128",
          meta: "Acme Studio → Northwind Traders",
          rows: [
            { label: "Brand identity design", sub: "SAC 998391", value: "₹40,000" },
            { label: "CGST 9%", value: "₹3,600" },
            { label: "SGST 9%", value: "₹3,600" },
            { label: "Total due", sub: "Due 23 Aug 2026", value: "₹47,200", tag: "Sent", tone: "neutral" },
          ],
        },
      },
      {
        eyebrow: "Collect",
        title: "Let clients pay the way they want",
        body: "Each invoice has a secure payment page. Clients pay in two taps, and the invoice is marked paid the moment money lands.",
        bullets: ["UPI, cards, netbanking and bank transfer", "Partial payments and advances", "Instant payment receipts for your clients"],
        mock: {
          title: "Payments today",
          meta: "Auto-matched to invoices",
          rows: [
            { label: "Northwind Traders", sub: "UPI · INV-0128", value: "₹47,200", tag: "Paid", tone: "green" },
            { label: "Lumos Design", sub: "Card · INV-0124", value: "₹96,200", tag: "Paid", tone: "green" },
            { label: "Atlas Labs", sub: "Bank transfer · INV-0127", value: "₹42,000", tag: "Partial", tone: "amber" },
            { label: "Veda Foods", sub: "INV-0129 · due in 14 days", value: "₹56,000", tag: "Open", tone: "neutral" },
          ],
        },
      },
      {
        eyebrow: "Reconcile",
        title: "Books that close themselves",
        body: "Payments are matched to invoices and pushed to your accounting software with the right ledgers, so month-end takes hours, not weeks.",
        bullets: ["Two-way sync with your accounting tool", "Bank statement matching", "Export GSTR-1 ready reports"],
        mock: {
          title: "Accounting sync",
          meta: "Last synced 2 minutes ago",
          rows: [
            { label: "Tally Prime", sub: "312 entries this month", value: "Connected", tag: "Live", tone: "green" },
            { label: "Bank feed · HDFC", sub: "Matched 98% automatically", value: "Connected", tag: "Live", tone: "green" },
            { label: "GSTR-1 · July", sub: "Ready to file", value: "Export", tag: "Ready", tone: "neutral" },
          ],
          note: { text: "All July invoices reconciled", tone: "green" },
        },
      },
    ],
    steps: [
      { title: "Add your business", desc: "Enter your GSTIN and bank details – we set up your invoice template for you." },
      { title: "Send your first invoice", desc: "Email or WhatsApp it to your client with a payment link attached." },
      { title: "Get paid and reconciled", desc: "Money lands in your account and your books update themselves." },
    ],
    quote: {
      text: "Our invoices now chase themselves. Clients pay by UPI from the link and Finlio marks them paid instantly.",
      who: "Rohan Iyer — founder of Ketto Café",
      brand: "KETTO CAFÉ",
      tones: ["#9c7c62", "#3b281d"],
    },
    faqs: [
      { q: "Are Finlio invoices GST-compliant?", a: "Yes. Invoices include your GSTIN, place of supply, HSN/SAC codes and the correct CGST, SGST or IGST split. You can export GSTR-1 ready reports at any time." },
      { q: "How do my clients pay?", a: "Every invoice has a secure payment page where clients can pay by UPI, debit or credit card, netbanking or bank transfer." },
      { q: "When does the money reach my account?", a: "Payments settle to your bank account on the next working day. Bank transfers to your account are matched as soon as they arrive." },
      { q: "Which accounting tools do you support?", a: "Tally, Zoho Books, QuickBooks and Xero, with a CSV export for anything else." },
    ],
    cta: { title: "Send your first invoice today", body: "Free to start. No credit card required." },
  },

  /* ------------------------------------------------------------------ Spend Management */
  {
    slug: "spend-management",
    name: "Spend Management Software",
    short: "Self-enforcing expense management with intelligent budgets, employee reimbursements, and cards for teams.",
    preview: "spend",
    hero: {
      eyebrow: "Spend Management",
      title: "Spend control that runs itself",
      intro:
        "Give every team a card and a budget, let the rules approve what's in policy, and reimburse employees in days – without a single spreadsheet.",
      tones: ["#5a463a", "#9a7a60", "#22170f"],
      chips: [
        { icon: ICONS.card, text: "Card issued to the Design team" },
        { icon: ICONS.shield, text: "Out-of-policy spend blocked – ₹18,000" },
        { icon: ICONS.check, text: "Reimbursement approved – ₹2,840" },
      ],
      trust: "Bank-grade security, set up in under a day",
    },
    stats: [
      { value: "1 day", label: "to reimburse employees, down from three weeks" },
      { value: "100%", label: "of card spend matched to receipts" },
      { value: "12 hrs", label: "of finance time saved every week" },
    ],
    featuresTitle: "Control every rupee before it's spent",
    features: [
      { icon: ICONS.card, title: "Cards for teams", desc: "Virtual and physical cards for teams, projects or single vendors." },
      { icon: ICONS.bars, title: "Smart budgets", desc: "Budgets by team, project or vendor that update in real time as people spend." },
      { icon: ICONS.shield, title: "Self-enforcing policies", desc: "Spend outside the rules is blocked or routed for approval automatically." },
      { icon: ICONS.receipt, title: "Receipt capture", desc: "Snap a photo or forward an email – receipts are read and matched for you." },
      { icon: ICONS.rupee, title: "Reimbursements", desc: "Employees submit claims from their phone and get paid with the next payout." },
      { icon: ICONS.users, title: "Approval flows", desc: "Multi-level approvals by amount, team or category, right from Slack or email." },
    ],
    sections: [
      {
        eyebrow: "Budgets",
        title: "Budgets that enforce themselves",
        body: "Set a budget once and Finlio keeps every card and claim inside it. Teams see what's left; finance sees everything, live.",
        bullets: ["Budgets by team, project, vendor or event", "Alerts at 50%, 80% and 100%", "Roll over or reset each month or quarter"],
        mock: {
          title: "Budgets · Q3 2026",
          meta: "Acme Studio",
          rows: [
            { label: "Marketing", sub: "₹3,20,000 of ₹4,00,000", value: "80%", pct: 80 },
            { label: "Travel", sub: "₹96,400 of ₹1,50,000", value: "64%", pct: 64 },
            { label: "Software", sub: "₹1,12,000 of ₹1,20,000", value: "93%", pct: 93, tone: "red" },
          ],
          note: { text: "Software is near its limit – new spend needs approval", tone: "red" },
        },
      },
      {
        eyebrow: "Cards",
        title: "A card for every team, with limits you set",
        body: "Issue virtual cards in seconds and physical cards in days. Lock them to a vendor, a category or a single subscription.",
        bullets: ["Per-card spend limits and merchant locks", "Freeze or cancel a card instantly", "One card per subscription to stop surprise renewals"],
        mock: {
          title: "Cards",
          meta: "8 active",
          rows: [
            { label: "Design team", sub: "•••• 4821 · Physical", value: "₹42,000 left", tag: "Active", tone: "green" },
            { label: "Figma subscription", sub: "•••• 9013 · Virtual · locked to Figma", value: "₹2,000 / mo", tag: "Active", tone: "green" },
            { label: "Offsite Goa", sub: "•••• 5570 · Virtual · expires 30 Sep", value: "₹1,20,000 left", tag: "Active", tone: "green" },
            { label: "Old ads card", sub: "•••• 1182 · Virtual", value: "—", tag: "Frozen", tone: "neutral" },
          ],
        },
      },
      {
        eyebrow: "Reimbursements",
        title: "Reimbursements in a day, not three weeks",
        body: "Employees snap a receipt, Finlio reads it and checks it against policy, and approved claims are paid out automatically.",
        bullets: ["Mileage, per diem and out-of-pocket claims", "Duplicate and policy checks built in", "Paid to employees' bank accounts in one batch"],
        mock: {
          title: "Claims this week",
          meta: "Auto-checked against policy",
          rows: [
            { label: "Priya S. · Client lunch", sub: "Café Madras · receipt matched", value: "₹2,840", tag: "Approved", tone: "green" },
            { label: "Arjun M. · Cab to airport", sub: "Uber · within policy", value: "₹1,260", tag: "Approved", tone: "green" },
            { label: "Sam O. · Hotel upgrade", sub: "Over ₹6,000/night limit", value: "₹9,400", tag: "Review", tone: "amber" },
          ],
        },
      },
    ],
    steps: [
      { title: "Set your policies", desc: "Choose budgets, limits and who approves what – or start from our templates." },
      { title: "Issue cards to your team", desc: "Virtual cards are ready in seconds; physical cards arrive in a few days." },
      { title: "Let the rules do the work", desc: "In-policy spend sails through, receipts match themselves, and claims get paid." },
    ],
    quote: {
      text: "Every team has its own card and budget. Nobody asks finance for approval any more – the rules do it for us.",
      who: "Lena Fischer — Head of Finance, Brightline",
      brand: "BRIGHTLINE",
      tones: ["#a9b3a0", "#4f5b47"],
    },
    faqs: [
      { q: "What kinds of cards can I issue?", a: "Unlimited virtual cards and physical cards for your team. Each card can have its own limit, merchant lock and expiry date." },
      { q: "How do self-enforcing policies work?", a: "You set rules such as limits per category or per person. Spend that breaks a rule is declined at the card, or routed to the right approver before money moves." },
      { q: "How fast are reimbursements paid?", a: "Approved claims are paid in the next payout run, which you can schedule daily or weekly." },
      { q: "Does it work with my accounting software?", a: "Yes. Every card transaction and claim syncs to Tally, Zoho Books, QuickBooks or Xero with the receipt attached." },
    ],
    cta: { title: "Put your spend on autopilot", body: "Set up budgets and cards for your team in an afternoon." },
  },

  /* ------------------------------------------------------------------ Finlio AI */
  {
    slug: "finlio-ai",
    name: "Finlio AI",
    short: "Ask anything about your money – Finlio AI reconciles transactions, flags unusual spend, and drafts invoices for you.",
    badge: "New",
    preview: "ai",
    hero: {
      eyebrow: "Finlio AI",
      title: "Your finance team's smartest member",
      intro:
        "Ask questions about your money in plain language, and let Finlio AI reconcile transactions, flag unusual spend and draft invoices – all within the permissions you set.",
      tones: ["#8f9daa", "#d7dee6", "#4b5a6a"],
      chips: [
        { icon: ICONS.spark, text: "Finlio AI matched 312 transactions" },
        { icon: ICONS.shield, text: "Unusual spend flagged – ₹18,000" },
        { icon: ICONS.doc, text: "Draft invoice ready for review" },
      ],
      trust: "Works only within the permissions you set",
    },
    stats: [
      { value: "95%", label: "of transactions reconciled without a human" },
      { value: "10 sec", label: "to answer questions that used to take a report" },
      { value: "3×", label: "faster month-end close" },
    ],
    featuresTitle: "An assistant that knows your finances inside out",
    features: [
      { icon: ICONS.chat, title: "Ask anything", desc: "“Who owes us money?” “Why did travel spend jump?” Get answers with sources." },
      { icon: ICONS.sync, title: "Auto-reconciliation", desc: "Matches payments, invoices, receipts and bank lines – and explains each match." },
      { icon: ICONS.search, title: "Anomaly detection", desc: "Flags duplicate payments, unusual vendors and spend that breaks the pattern." },
      { icon: ICONS.doc, title: "Draft invoices", desc: "Turns a sentence or a timesheet into a ready-to-send invoice for your review." },
      { icon: ICONS.chart, title: "Cash-flow forecasts", desc: "Predicts the next 30–90 days from open invoices, budgets and recurring spend." },
      { icon: ICONS.lock, title: "Permission-aware", desc: "Only sees and does what each user is allowed to – every action is logged." },
    ],
    sections: [
      {
        eyebrow: "Ask",
        title: "Answers in seconds, with the receipts attached",
        body: "Ask Finlio AI about revenue, spend, clients or vendors in plain language. Every answer links back to the invoices and transactions behind it.",
        bullets: ["Works across invoices, payments and spend", "Follow-up questions keep the context", "Share answers with your team or accountant"],
        mock: {
          title: "Which clients still owe us money?",
          meta: "Finlio AI",
          rows: [
            { label: "Northwind Traders", sub: "INV-0119 · 12 days overdue", value: "₹1,48,000", tone: "red", tag: "Overdue" },
            { label: "Lumos Design", sub: "INV-0124 · 4 days overdue", value: "₹96,200", tone: "red", tag: "Overdue" },
            { label: "Atlas Labs", sub: "INV-0127 · due in 6 days", value: "₹84,000", tag: "Open", tone: "neutral" },
          ],
          note: { text: "₹3,84,200 outstanding across 4 invoices", tone: "neutral" },
        },
      },
      {
        eyebrow: "Reconcile",
        title: "Reconciliation that explains itself",
        body: "Finlio AI matches every bank line to an invoice, receipt or card payment. When it's unsure, it asks – and learns from your answer.",
        bullets: ["Handles partial, split and combined payments", "Confidence score on every match", "Learns your vendors and naming over time"],
        mock: {
          title: "Bank reconciliation · July",
          meta: "312 of 318 matched",
          rows: [
            { label: "NEFT NORTHWIND TRAD", sub: "Matched to INV-0119 (partial)", value: "₹74,000", tag: "99%", tone: "green" },
            { label: "UPI/LUMOSDESIGN", sub: "Matched to INV-0124", value: "₹96,200", tag: "98%", tone: "green" },
            { label: "POS 4821 FIGMA", sub: "Matched to card receipt", value: "₹2,000", tag: "97%", tone: "green" },
            { label: "IMPS 99182 RK ENT", sub: "Which invoice is this for?", value: "₹18,000", tag: "Ask", tone: "amber" },
          ],
        },
      },
      {
        eyebrow: "Act",
        title: "From insight to action in one click",
        body: "Finlio AI doesn't just tell you what's happening – it drafts the reminder, the invoice or the budget change, and waits for your approval.",
        bullets: ["Draft invoices from a sentence or timesheet", "Send reminders to overdue clients", "Every action needs your approval first"],
        mock: {
          title: "Suggested actions",
          meta: "Waiting for your approval",
          rows: [
            { label: "Send reminders to 2 overdue clients", sub: "Northwind Traders, Lumos Design", value: "Review", tag: "Draft", tone: "neutral" },
            { label: "Create August retainer for Veda Foods", sub: "Based on last 3 invoices", value: "₹56,000", tag: "Draft", tone: "neutral" },
            { label: "Flag duplicate payment to RK Enterprises", sub: "Same amount paid twice on 14 Jul", value: "₹18,000", tag: "Alert", tone: "red" },
          ],
        },
      },
    ],
    steps: [
      { title: "Connect your accounts", desc: "Finlio AI works on the invoices, payments and spend already in Finlio and your bank feed." },
      { title: "Ask your first question", desc: "Type it like you'd ask your accountant – no reports or filters needed." },
      { title: "Approve what it suggests", desc: "Review drafts, matches and alerts, and let Finlio AI handle the rest." },
    ],
    quote: {
      text: "I ask Finlio AI where our money went this month and get an answer in seconds, with the receipts attached.",
      who: "Sam Okafor — CFO, Atlas Labs",
      brand: "ATLAS LABS",
      tones: ["#8f9daa", "#3d4a58"],
    },
    faqs: [
      { q: "Is my financial data used to train AI models?", a: "No. Your data is used only to answer your questions and run your automations, and it is never used to train shared models." },
      { q: "Can Finlio AI move money on its own?", a: "No. Finlio AI drafts invoices, reminders and changes, but anything that sends money or messages needs approval from someone with permission." },
      { q: "What can I ask it?", a: "Anything about your invoices, payments, budgets, cards and claims – for example who owes you money, where spend increased, or what cash you'll have next month." },
      { q: "Does it work with AI agents like Claude?", a: "Yes. Our MCP server lets agents such as Claude or Cursor use Finlio within the permissions you grant." },
    ],
    cta: { title: "Meet your new finance teammate", body: "Finlio AI is included with every Finlio plan." },
  },
];

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export const productHref = (slug: string) => `/products/${slug}`;
