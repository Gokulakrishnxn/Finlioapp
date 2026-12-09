import type { IconName } from "./icons";

export type NavItem = { href: string; label: string; icon: IconName; exact?: boolean; sub?: { href: string; label: string; exact?: boolean }[] };

export const NAV: { group?: string; items: NavItem[] }[] = [
  { items: [{ href: "/app", label: "Overview", icon: "overview", exact: true }] },
  {
    group: "Sales",
    items: [
      {
        href: "/app/invoices",
        label: "Invoices",
        icon: "invoice",
        sub: [
          { href: "/app/invoices", label: "All invoices" },
          { href: "/app/invoices/recurring", label: "Recurring invoices" },
        ],
      },
      { href: "/app/quotes", label: "Quotes", icon: "quote" },
      {
        href: "/app/payments",
        label: "Payments",
        icon: "payments",
        sub: [
          { href: "/app/payments", label: "All payments" },
          { href: "/app/payments/links", label: "Payment links" },
        ],
      },
      { href: "/app/customers", label: "Customers", icon: "customers" },
      { href: "/app/products", label: "Products", icon: "products" },
    ],
  },
];

export const SETTINGS: NavItem = {
  href: "/app/settings",
  label: "Settings",
  icon: "settings",
  sub: [
    { href: "/app/settings", label: "All settings", exact: true },
    { href: "/app/settings/business", label: "Business details" },
    { href: "/app/settings/bank", label: "Bank & UPI" },
    { href: "/app/settings/branding", label: "Branding" },
    { href: "/app/settings/preferences", label: "Preferences" },
    { href: "/app/settings/reminders", label: "Reminders" },
    { href: "/app/settings/emails", label: "Email log" },
    { href: "/app/settings/profile", label: "Profile" },
  ],
};

export const PROFILE: NavItem = { href: "/app/profile", label: "Profile", icon: "user" };

export const ALL_ITEMS = [...NAV.flatMap((g) => g.items), SETTINGS, PROFILE];

export const CREATE: { href: string; label: string; icon: IconName; key: string }[] = [
  { href: "/app/invoices/new", label: "Invoice", icon: "invoice", key: "I" },
  { href: "/app/quotes/new", label: "Quote", icon: "quote", key: "Q" },
  { href: "/app/customers/new", label: "Customer", icon: "customers", key: "C" },
  { href: "/app/products?new=1", label: "Product", icon: "products", key: "P" },
  { href: "/app/payments/links/new", label: "Payment link", icon: "link", key: "L" },
  { href: "/app/invoices/recurring/new", label: "Recurring invoice", icon: "recurring", key: "R" },
];

export function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
}

/** The section (top-level item) the path belongs to. */
export function sectionFor(pathname: string) {
  return ALL_ITEMS.filter((i) => isActive(pathname, i.href, i.exact)).sort((a, b) => b.href.length - a.href.length)[0];
}

/** Active sub-item: the longest matching href wins (so /invoices/recurring beats /invoices). */
export function activeSub(pathname: string, item: NavItem | undefined) {
  if (!item?.sub) return undefined;
  return item.sub.filter((s) => isActive(pathname, s.href, s.exact)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
