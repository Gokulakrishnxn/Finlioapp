import Link from "next/link";
import type { Product } from "@/lib/products";
import AppWindow from "./AppWindow";

/** Product page hero: centered headline, intro, two actions, a trust line and a large app window. */
export default function ProductHero({ product }: { product: Product }) {
  const { hero } = product;

  return (
    <section className="overflow-hidden pt-[54px]">
      <div className="mx-auto max-w-[1000px] px-4 pt-16 text-center md:pt-[104px]">
        <h3 className="t-eyebrow animate-fade-up inline-flex items-center gap-2">
          {hero.eyebrow}
          {product.badge && (
            <span className="rounded-full bg-espresso px-2 py-0.5 font-sans text-[11px] normal-case text-white">{product.badge}</span>
          )}
        </h3>
        <h1 className="t-product-hero animate-fade-up mx-auto mt-4 max-w-[900px] !font-medium [animation-delay:80ms]">{hero.title}</h1>
        <p className="animate-fade-up mx-auto mt-6 max-w-[640px] text-[17px] leading-[1.5] text-muted [animation-delay:160ms] md:text-[20px]">
          {hero.intro}
        </p>
        <div className="animate-fade-up mt-9 flex flex-wrap justify-center gap-3 [animation-delay:240ms] md:gap-4">
          <Link href="/signup" className="btn btn-primary">
            Get started for free
          </Link>
          <Link href="#features" className="btn border border-line bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:bg-cream">
            Explore features
          </Link>
        </div>
        <p className="animate-fade-up mt-7 flex items-center justify-center gap-2 text-[14px] text-subtle [animation-delay:320ms] md:text-[15px]">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="text-espresso">
            <path d="M12 3.5 5 6.5v5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9v-5l-7-3ZM9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {hero.trust}
        </p>
      </div>

      <div className="animate-fade-up mx-auto mt-12 max-w-[1180px] px-3 [animation-delay:420ms] md:mt-16 md:px-10">
        <AppWindow kind={product.preview} />
      </div>
    </section>
  );
}
