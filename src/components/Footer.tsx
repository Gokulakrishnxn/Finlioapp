import Link from "next/link";
import Logo from "./Logo";
import { PRODUCTS, productHref } from "@/lib/products";

const [pay, spend] = PRODUCTS.map((p) => productHref(p.slug));

const COLUMNS: { heading: string; links: [string, string][] }[] = [
  {
    heading: "Products",
    links: PRODUCTS.map((p) => [p.name.replace(" Software", ""), productHref(p.slug)] as [string, string]),
  },
  {
    heading: "Features",
    links: [
      ["Invoicing", pay],
      ["Payment links", pay],
      ["Recurring invoices", pay],
      ["Cards for teams", spend],
      ["Smart budgets", spend],
      ["Reimbursements", spend],
      ["Accounting sync", pay],
    ],
  },
  {
    heading: "Developers",
    links: [
      ["Documentation", "/#developers"],
      ["API reference", "/#developers"],
      ["Integrations", "/#developers"],
      ["MCP server", "/#developers"],
      ["Status", "#"],
    ],
  },
  {
    heading: "Resources",
    links: [
      ["Help centre", "/#contact"],
      ["Guides", "#"],
      ["Customer stories", "/#customers"],
      ["Changelog", "#"],
    ],
  },
  {
    heading: "Company",
    links: [
      ["About us", "/about"],
      ["Pricing", "/pricing"],
      ["Security", "#"],
      ["Contact sales", "/#contact"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="px-4 pb-10 pt-20 md:px-[60px]">
      <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
        {COLUMNS.map((col) => (
          <div key={col.heading}>
            <div className="t-eyebrow !text-[11px] text-subtle">{col.heading}</div>
            <ul className="mt-4 space-y-2">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-[13px] tracking-[-0.2px] transition-opacity hover:opacity-60">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-20 flex flex-col gap-4 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] tracking-[-0.33px] text-subtle">
          <Logo className="!text-[20px] text-black" />
          <span>© 2026 Finlio</span>
          <Link href="#" className="py-2 hover:text-black">User agreement</Link>
          <Link href="#" className="py-2 hover:text-black">Privacy statement</Link>
          <Link href="#" className="py-2 hover:text-black">Cookie policy</Link>
        </div>
        <span className="text-[13px] text-subtle">English (India)</span>
      </div>
    </footer>
  );
}
