import Link from "next/link";
import type { ReactNode } from "react";

/** Minimal chrome for pages a business's customers see: their brand first, Finlio only in the footer. */
export default function PublicFrame({ business, children }: { business?: { name: string; logo_url?: string | null; brand_color?: string | null }; children: ReactNode }) {
  const accent = business?.brand_color && business.brand_color !== "#000000" ? business.brand_color : "#3b281d";
  return (
    <div className="min-h-dvh bg-[#f6f4f1] text-black">
      <header className="no-print border-b border-black/[0.06] bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center gap-3 px-4 sm:px-6">
          {business &&
            (business.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={business.logo_url} alt="" className="h-7 max-w-[120px] object-contain" />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-lg text-[13px] font-semibold text-white" style={{ background: accent }}>
                {business.name.slice(0, 1).toUpperCase()}
              </span>
            ))}
          <span className="truncate text-[15px] font-semibold">{business?.name ?? "Finlio"}</span>
        </div>
      </header>
      <main className="mx-auto max-w-[1120px] px-4 py-6 sm:px-6 sm:py-10">{children}</main>
      <footer className="no-print pb-10 text-center text-[12.5px] text-black/45">
        Secure payments by{" "}
        <Link href="/" className="font-medium text-black/70 hover:text-black">
          Finlio
        </Link>
      </footer>
    </div>
  );
}

export function PublicSkeleton() {
  return (
    <div className="min-h-dvh bg-[#f6f4f1]">
      <div className="h-14 border-b border-black/[0.06] bg-white/80" />
      <div className="mx-auto grid max-w-[1120px] gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="h-[640px] animate-pulse rounded-2xl bg-white" />
        <div className="h-[320px] animate-pulse rounded-2xl bg-white" />
      </div>
    </div>
  );
}
