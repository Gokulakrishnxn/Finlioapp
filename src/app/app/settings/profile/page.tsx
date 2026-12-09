import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import {
  DetailsPanel,
  PasswordPanel,
  ProfilePanel,
  ProfileRow,
  SessionsPanel,
} from "@/components/app/ProfileUI";
import { Icon } from "@/components/app/icons";
import { Badge, PageHeader, PageSkeleton } from "@/components/app/ui";
import { requireBusiness } from "@/lib/dal";
import { date, dateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Profile />
    </Suspense>
  );
}

const ROLE = { owner: "Owner", admin: "Admin", member: "Member" } as const;

function deviceFrom(ua: string) {
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Chrome\//.test(ua)
      ? "Chrome"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Safari\//.test(ua)
          ? "Safari"
          : "Browser";
  const os = /iPhone|iPad/.test(ua)
    ? "iOS"
    : /Android/.test(ua)
      ? "Android"
      : /Mac OS X/.test(ua)
        ? "macOS"
        : /Windows/.test(ua)
          ? "Windows"
          : /Linux/.test(ua)
            ? "Linux"
            : "";
  return os ? `${browser} on ${os}` : browser;
}

async function Profile() {
  const { supabase, user, business, role } = await requireBusiness();
  const meta = user.user_metadata ?? {};
  const name =
    (meta.full_name as string | undefined) || user.email!.split("@")[0]!;
  const ua = (await headers()).get("user-agent") ?? "";
  const [{ count: invoices }, { count: quotes }] = await Promise.all([
    supabase
      .from("invoices")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id)
      .eq("created_by", user.id)
      .eq("kind", "invoice"),
    supabase
      .from("invoices")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id)
      .eq("created_by", user.id)
      .eq("kind", "quote"),
  ]);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  const accent =
    business.brand_color && business.brand_color !== "#000000"
      ? business.brand_color
      : "#3b281d";

  const SECTIONS = [
    { href: "#details", label: "Personal details", icon: "user" },
    { href: "#password", label: "Password", icon: "lock" },
    { href: "#sessions", label: "Sessions", icon: "globe" },
    { href: "#workspace", label: "Workspace", icon: "building" },
  ] as const;

  return (
    <div className="animate-rise mx-auto max-w-[1040px]">
      <PageHeader
        title="Profile"
        back={{ href: "/app/settings", label: "Settings" }}
      />

      {/* Identity header */}
      <section className="relative mb-6 overflow-hidden rounded-2xl border border-line bg-white">
        <div
          className="h-24 md:h-28"
          style={{
            background: `linear-gradient(120deg, ${accent} 0%, ${accent}cc 45%, #d9622b 140%)`,
          }}
        >
          <svg className="h-full w-full opacity-[0.12]" aria-hidden="true">
            <defs>
              <pattern
                id="dots"
                width="18"
                height="18"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="2" cy="2" r="1.4" fill="#fff" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
        </div>
        <div className="flex flex-col gap-4 px-5 pb-5 md:flex-row md:items-end md:px-6 md:pt-4 md:pb-6">
          <span
            className="-mt-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white text-[28px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,0.35)] md:-mt-16 md:h-24 md:w-24 md:text-[32px]"
            style={{ background: accent }}
          >
            {initials || "?"}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-[22px] font-semibold tracking-[-0.02em]">
                {name}
              </h2>
              <Badge tone="brown">
                {ROLE[role as keyof typeof ROLE] ?? role}
              </Badge>
            </div>
            <p className="mt-0.5 truncate text-[13.5px] text-black/55">
              {meta.job_title ? `${meta.job_title} · ` : ""}
              {business.name} · {user.email}
            </p>
          </div>
          <dl className="grid grid-cols-3 divide-x divide-line rounded-xl border border-line text-center md:w-[340px]">
            {[
              ["Invoices", invoices ?? 0],
              ["Quotes", quotes ?? 0],
              ["Member since", date(user.created_at).replace(/^\d+\s/, "")],
            ].map(([k, v]) => (
              <div key={k} className="px-3 py-2.5">
                <dd className="tnum text-[16px] font-semibold">{v}</dd>
                <dt className="text-[11.5px] text-black/50">{k}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav
          className="hidden lg:sticky lg:top-6 lg:block lg:self-start"
          aria-label="Profile sections"
        >
          <ul className="space-y-0.5">
            {SECTIONS.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] text-black/65 transition-colors hover:bg-cream hover:text-black"
                >
                  <Icon name={s.icon} size={15} /> {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-6">
          <DetailsPanel
            email={user.email ?? ""}
            verified={!!user.email_confirmed_at}
            initial={{
              full_name: (meta.full_name as string | undefined) ?? "",
              job_title: (meta.job_title as string | undefined) ?? "",
              phone: (meta.phone as string | undefined) ?? "",
            }}
          />
          <PasswordPanel />
          <SessionsPanel
            device={deviceFrom(ua)}
            lastSignIn={
              user.last_sign_in_at ? dateTime(user.last_sign_in_at) : "recently"
            }
          />
          <ProfilePanel
            id="workspace"
            icon="building"
            title="Workspace"
            description="The business you're working in."
          >
            <div className="divide-y divide-line">
              <ProfileRow label="Business">{business.name}</ProfileRow>
              <ProfileRow label="Your role">
                {ROLE[role as keyof typeof ROLE] ?? role}
              </ProfileRow>
              <ProfileRow label="GSTIN">
                {business.gstin ? (
                  <span className="font-mono">{business.gstin}</span>
                ) : (
                  <span className="text-black/40">Not added</span>
                )}
              </ProfileRow>
            </div>
            <Link
              href="/app/settings/business"
              className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium hover:underline"
            >
              Edit business details <Icon name="arrowRight" size={14} />
            </Link>
          </ProfilePanel>
        </div>
      </div>
    </div>
  );
}
