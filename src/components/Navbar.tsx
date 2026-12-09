"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import InvoicePreview from "./InvoicePreview";
import SpendPreview from "./SpendPreview";
import AIPreview from "./AIPreview";
import { PRODUCTS, productHref, type PreviewKind } from "@/lib/products";

type MenuCol = { heading: string; items: string[] };
type Feature = { title: string; desc: string; preview: PreviewKind; badge?: string; href: string };
type NavLink = { label: string; href: string; menu?: MenuCol[]; features?: Feature[] };

const NAV: NavLink[] = [
  {
    label: "Products",
    href: "/#products",
    features: PRODUCTS.map((p) => ({
      title: p.name,
      desc: p.short,
      preview: p.preview,
      badge: p.badge,
      href: productHref(p.slug),
    })),
  },
  {
    label: "Solutions",
    href: "/#customers",
    menu: [
      { heading: "By team", items: ["Founders", "Finance teams", "Accountants & CAs", "Operations"] },
      { heading: "By size", items: ["Freelancers", "Startups", "Growing businesses"] },
    ],
  },
  {
    label: "Resources",
    href: "/#developers",
    menu: [
      { heading: "Learn", items: ["Help centre", "Guides", "Customer stories"] },
      { heading: "Build", items: ["Documentation", "API reference", "Integrations", "MCP server"] },
    ],
  },
  { label: "Customers", href: "/#customers" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  const active = NAV.find((n) => n.label === openMenu && (n.menu || n.features));

  return (
    <header
      className="fixed inset-x-0 top-0 z-50"
      onMouseLeave={() => setOpenMenu(null)}
    >
      <div
        className={`relative bg-white transition-shadow duration-300 ${
          scrolled || active ? "shadow-[0_1px_0_rgba(0,0,0,0.06)]" : ""
        }`}
      >
        <nav className="mx-auto flex h-[54px] items-center px-4 md:px-[60px]">
          <Logo />

          <ul className="ml-[58px] hidden items-center gap-8 lg:flex">
            {NAV.map((item) => (
              <li key={item.label} onMouseEnter={() => setOpenMenu(item.menu || item.features ? item.label : null)}>
                <Link
                  href={item.href}
                  aria-expanded={item.menu || item.features ? openMenu === item.label : undefined}
                  onFocus={() => setOpenMenu(item.menu || item.features ? item.label : null)}
                  className={`t-nav block py-[18px] transition-opacity ${
                    openMenu && openMenu !== item.label ? "opacity-50" : "opacity-100"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="ml-auto hidden items-center lg:flex" onMouseEnter={() => setOpenMenu(null)}>
            <Link href="/#contact" className="t-nav transition-opacity hover:opacity-60">
              Contact
            </Link>
            <Link href="/login" className="t-nav ml-[31px] transition-opacity hover:opacity-60">
              Login
            </Link>
            <Link
              href="/signup"
              className="t-nav ml-[25px] inline-flex h-[34px] items-center rounded-[55px] bg-black px-[15px] text-white transition-colors hover:bg-[#2b2b2b]"
            >
              Sign up
            </Link>
          </div>

          <button
            type="button"
            className="ml-auto flex h-10 w-10 items-center justify-center lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              {mobileOpen ? (
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              ) : (
                <path d="M4 9h16M4 15h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </nav>

        {/* Desktop mega menu */}
        <div
          className={`absolute inset-x-0 top-full hidden overflow-hidden bg-white transition-[max-height,opacity] duration-300 ease-out lg:block ${
            active ? "max-h-[560px] opacity-100 shadow-[0_24px_40px_-24px_rgba(0,0,0,0.18)]" : "pointer-events-none max-h-0 opacity-0"
          }`}
        >
          {active?.menu && (
            <div key={active.label} className="animate-fade-up flex gap-24 px-[60px] pb-12 pl-[190px] pt-6">
              {active.menu.map((col) => (
                <div key={col.heading}>
                  <div className="t-eyebrow !text-[11px] text-subtle">{col.heading}</div>
                  <ul className="mt-4 space-y-3">
                    {col.items.map((i) => (
                      <li key={i}>
                        <Link
                          href={active.href}
                          onClick={() => setOpenMenu(null)}
                          className="text-[20px] tracking-[-0.4px] transition-opacity hover:opacity-60"
                        >
                          {i}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {active?.features && (
            <div
              key={active.label}
              className="animate-fade-up grid gap-5 px-[60px] pb-10 pt-4"
              style={{ gridTemplateColumns: `repeat(${active.features.length}, minmax(0, 1fr))` }}
            >
              {active.features.map((f, i) => (
                <Link
                  key={f.title}
                  href={f.href}
                  onClick={() => setOpenMenu(null)}
                  style={{ animationDelay: `${i * 60}ms` }}
                  className="animate-fade-up group flex flex-col overflow-hidden rounded-2xl bg-cream transition-colors hover:bg-[#f2eeea]"
                >
                  <div className="flex items-start justify-between gap-6 px-7 pb-5 pt-6">
                    <div>
                      <div className="flex items-center gap-2 text-[20px] tracking-[-0.4px]">
                        {f.title}
                        {f.badge && (
                          <span className="rounded-full bg-espresso px-2 py-0.5 text-[11px] font-medium tracking-normal text-white">
                            {f.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 max-w-[420px] text-[14px] leading-[1.4] tracking-[-0.2px] text-muted">{f.desc}</p>
                    </div>
                    <span className="mt-1 shrink-0 text-[18px] transition-transform group-hover:translate-x-1">→</span>
                  </div>
                  <div className="mt-auto h-[200px] overflow-hidden pl-7">
                    {/* Previews are drawn at ~560px wide and scaled to fit the narrower column */}
                    <div className="transition-transform duration-500 ease-out group-hover:-translate-y-1">
                      <div className="w-[560px] origin-top-left scale-[0.72]">
                        {f.preview === "invoice" ? (
                          <InvoicePreview />
                        ) : f.preview === "spend" ? (
                          <SpendPreview />
                        ) : (
                          <AIPreview />
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div data-lenis-prevent className="fixed inset-x-0 bottom-0 top-[54px] overflow-y-auto overscroll-contain bg-white px-4 pb-10 lg:hidden">
          <ul className="divide-y divide-line">
            {NAV.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-4 text-[28px] tracking-[-0.8px]"
                >
                  {item.label}
                </Link>
                {item.features && (
                  <ul className="-mt-1 space-y-1 pb-4">
                    {item.features.map((f) => (
                      <li key={f.title}>
                        <Link
                          href={f.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 rounded-xl bg-cream px-4 py-3"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-[16px] tracking-[-0.3px]">
                              {f.title}
                              {f.badge && (
                                <span className="rounded-full bg-espresso px-1.5 py-0.5 text-[10px] font-medium text-white">
                                  {f.badge}
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 block text-[13px] leading-snug text-muted">{f.desc}</span>
                          </span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <Link href="/login" onClick={() => setMobileOpen(false)} className="btn btn-secondary">
              Login
            </Link>
            <Link href="/signup" onClick={() => setMobileOpen(false)} className="btn btn-primary">
              Sign up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
