"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";
import { CREATE, NAV, PROFILE, SETTINGS, activeSub, isActive, sectionFor } from "./nav";
import CommandPalette from "./CommandPalette";
import { Toaster } from "./toast";
import { Kbd } from "./ui";

function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
}

function useOutside(ref: React.RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, open, close]);
}

function CreateMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useOutside(ref, open, () => setOpen(false));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (open) {
        const item = CREATE.find((c) => c.key === e.key.toUpperCase());
        if (item) {
          e.preventDefault();
          setOpen(false);
          router.push(item.href);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, router]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Create new"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-snow transition-transform hover:scale-105 active:scale-95"
      >
        <Icon name="plus" size={18} strokeWidth={2} className={`transition-transform duration-200 ${open ? "rotate-45" : ""}`} />
      </button>
      {open && (
        <div role="menu" className="animate-pop surface absolute right-0 top-10 z-50 w-60 rounded-xl border border-line bg-white p-1.5">
          <div className="px-2.5 pt-1.5 pb-1 text-[12px] font-medium text-black/45">Create new</div>
          {CREATE.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] transition-colors hover:bg-cream"
            >
              <Icon name={c.icon} size={17} className="text-black/60" />
              <span className="flex-1">{c.label}</span>
              <Kbd>{c.key}</Kbd>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Rail({ pathname, account }: { pathname: string; account: ReactNode }) {
  const items = NAV.flatMap((g) => g.items);
  return (
    <nav aria-label="Main" className="sticky top-14 hidden h-[calc(100dvh-56px)] w-[52px] shrink-0 flex-col items-center border-r border-line bg-canvas py-4 md:flex">
      <div className="flex flex-col items-center gap-1.5">
        {items.map((item) => {
          const active = isActive(pathname, item.href, item.exact);
          return (
            <div key={item.href}>
              <Link
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`group relative flex h-9 w-9 items-center justify-center rounded-[10px] transition-colors ${active ? "text-black" : "text-black/35 hover:bg-cream hover:text-black/80"}`}
              >
                <Icon name={item.icon} size={19} strokeWidth={active ? 1.8 : 1.6} />
                <span className="pointer-events-none absolute left-11 z-50 whitespace-nowrap rounded-md border border-line bg-white px-2 py-1 text-[12px] font-medium text-black opacity-0 transition-opacity delay-150 group-hover:opacity-100">
                  {item.label}
                </span>
              </Link>
            </div>
          );
        })}
      </div>
      <div className="mt-auto">{account}</div>
    </nav>
  );
}

function SubNav({ pathname }: { pathname: string }) {
  const section = sectionFor(pathname);
  if (!section?.sub) return null;
  const current = activeSub(pathname, section);
  return (
    <>
      {/* Desktop: secondary sidebar */}
      <aside className="sticky top-14 hidden h-[calc(100dvh-56px)] w-[236px] shrink-0 border-r border-line bg-canvas lg:block">
        <div className="flex h-[52px] items-center border-b border-line px-5 text-[15px] font-medium">{section.label}</div>
        <ul className="space-y-1 p-2.5">
          {section.sub.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                aria-current={current === s.href ? "page" : undefined}
                className={`block rounded-[9px] px-3 py-2 text-[14px] transition-colors ${current === s.href ? "bg-cream font-medium text-black" : "text-black/50 hover:bg-cream/60 hover:text-black"}`}
              >
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      {/* Tablet / phone: tabs above the content */}
      <div className="sticky top-12 z-20 border-b md:top-14 border-line bg-canvas/85 backdrop-blur-xl lg:hidden">
        <div className="flex gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none] md:px-6">
          {section.sub.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] transition-colors ${current === s.href ? "bg-accent font-medium text-snow" : "text-black/60 hover:bg-cream"}`}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

function MobileDrawer({ open, onClose, pathname, account }: { open: boolean; onClose: () => void; pathname: string; account: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, onClose]);

  const link = (href: string, label: string, icon: Parameters<typeof Icon>[0]["name"], exact?: boolean) => {
    const active = isActive(pathname, href, exact);
    return (
      <Link
        key={href}
        href={href}
        onClick={onClose}
        className={`flex items-center gap-3 rounded-[10px] px-2.5 py-2.5 text-[15px] transition-colors ${active ? "bg-accent/10 font-medium text-accent" : "hover:bg-cream"}`}
      >
        <Icon name={icon} size={19} className="text-black/70" />
        {label}
      </Link>
    );
  };

  return (
    <div className={`fixed inset-0 z-[60] md:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-ink/60 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        data-lenis-prevent
        className={`absolute inset-y-0 left-0 flex w-[min(320px,85vw)] flex-col border-r border-line bg-white transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex-1 overflow-y-auto p-3">
          {NAV.map((g, i) => (
            <div key={i} className={i ? "mt-5" : ""}>
              {g.group && <div className="px-2.5 pb-1.5 text-[12.5px] font-medium text-black/45">{g.group}</div>}
              {g.items.map((it) => link(it.href, it.label, it.icon, it.exact))}
            </div>
          ))}
          <div className="mt-5">
            {link(PROFILE.href, PROFILE.label, PROFILE.icon)}
            {link(SETTINGS.href, SETTINGS.label, SETTINGS.icon)}
          </div>
        </div>
        <div className="border-t border-line p-3">{account}</div>
      </div>
    </div>
  );
}

export default function AppShell({ workspace, account, accountCompact, children }: { workspace: ReactNode; account: ReactNode; accountCompact: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const section = sectionFor(pathname);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      } else if (e.key === "/" && !isTyping(e)) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const current = section ? activeSub(pathname, section) : undefined;
  const subLabel = section?.sub?.find((x) => x.href === current && x.href !== section.href)?.label;

  return (
    <div className="app-dark bg-canvas flex min-h-dvh flex-col text-[14px]">
      <header className="sticky top-0 z-40 flex h-12 shrink-0 items-center gap-2 border-b border-line bg-canvas/85 px-3 backdrop-blur-xl md:h-14 md:gap-3 md:px-4">
        <button type="button" aria-label="Open navigation" onClick={() => setDrawer(true)} className="-ml-1 flex h-8 w-8 items-center justify-center rounded-lg text-black/70 hover:bg-cream md:hidden">
          <Icon name="sidebar" size={18} />
        </button>
        <Link href="/app" aria-label="Finlio overview" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-accent text-[15px] font-semibold leading-none tracking-[-0.04em] text-snow md:ml-1">
          f
        </Link>
        <span className="hidden text-[18px] font-light text-black/15 md:inline">/</span>
        <Link href="/app/settings/business" className="flex min-w-0 items-center gap-1.5 rounded-lg px-1.5 py-1 text-[14px] font-medium hover:bg-cream">
          <Icon name="building" size={15} className="shrink-0 text-black/50" />
          <span className="truncate">{workspace}</span>
          <Icon name="chevronsUpDown" size={14} className="hidden shrink-0 text-black/35 sm:block" />
        </Link>
        {section && section.href !== "/app" && (
          <>
            <span className="hidden text-[18px] font-light text-black/15 sm:inline">/</span>
            <Link href={section.href} className={`hidden truncate text-[14px] sm:inline ${subLabel ? "text-black/50 hover:text-black" : "font-medium"}`}>
              {section.label}
            </Link>
            {subLabel && (
              <>
                <span className="hidden text-[18px] font-light text-black/15 md:inline">/</span>
                <span className="hidden truncate text-[14px] font-medium md:inline">{subLabel}</span>
              </>
            )}
          </>
        )}

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPalette(true)}
            className="hidden h-8 w-[260px] items-center gap-2 rounded-[10px] border border-line bg-white/60 px-2.5 text-[13px] text-black/45 transition-colors hover:border-black/20 hover:text-black/70 md:flex"
          >
            <Icon name="search" size={15} />
            Search
            <span className="ml-auto">
              <Kbd>⌘K</Kbd>
            </span>
          </button>
          <button type="button" aria-label="Search" onClick={() => setPalette(true)} className="flex h-8 w-8 items-center justify-center rounded-lg text-black/70 hover:bg-cream md:hidden">
            <Icon name="search" size={18} />
          </button>
          <Link
            href="/app/settings"
            aria-label="Settings"
            className={`hidden h-8 w-8 items-center justify-center rounded-lg transition-colors sm:flex ${pathname.startsWith("/app/settings") ? "bg-cream text-black" : "text-black/60 hover:bg-cream hover:text-black"}`}
          >
            <Icon name="settings" size={17} />
          </Link>
          <CreateMenu />
        </div>
      </header>

      <div className="flex flex-1">
        <Rail pathname={pathname} account={accountCompact} />
        <div className="flex min-w-0 flex-1 flex-col lg:flex-row">
          <SubNav pathname={pathname} />
          <main className="min-w-0 flex-1 px-4 pt-6 pb-24 md:px-8 md:pt-8 lg:px-10">
            <div className="mx-auto w-full max-w-[1120px]">{children}</div>
          </main>
        </div>
      </div>

      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} pathname={pathname} account={account} />
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <Toaster />
    </div>
  );
}
