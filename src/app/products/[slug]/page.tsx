import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import ProductHero from "@/components/product/ProductHero";
import MockCard from "@/components/product/MockCard";
import ProductPreview from "@/components/product/ProductPreview";
import { PRODUCTS, getProduct, productHref } from "@/lib/products";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/products/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name} – Finlio`,
    description: product.hero.intro,
  };
}

function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ProductPage(props: PageProps<"/products/[slug]">) {
  // The nav and footer are part of the instant shell; the product content reads the slug inside Suspense.
  return (
    <>
      <Navbar />
      <Suspense fallback={<main className="min-h-screen flex-1" />}>
        <ProductContent params={props.params} />
      </Suspense>
      <Footer />
    </>
  );
}

async function ProductContent({
  params,
}: {
  params: PageProps<"/products/[slug]">["params"];
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const others = PRODUCTS.filter((p) => p.slug !== product.slug);

  return (
    <main className="flex-1">
      <ProductHero product={product} />

      {/* Stats */}
      <section className="px-4 pt-14 md:px-[60px] md:pt-[82px]">
        <Reveal className="grid border-y border-line md:grid-cols-3">
          {product.stats.map((s, i) => (
            <div
              key={s.label}
              className={`py-8 md:px-10 md:py-12 ${i > 0 ? "border-t border-line md:border-l md:border-t-0" : ""} ${
                i === 0 ? "md:pl-0" : ""
              }`}
            >
              <div className="text-[44px] leading-none tracking-[-1.6px] md:text-[60px] md:tracking-[-2px]">
                {s.value}
              </div>
              <div className="mt-3 max-w-[280px] text-[15px] leading-[1.35] tracking-[-0.3px] text-muted">
                {s.label}
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Features */}
      <section
        id="features"
        className="scroll-mt-20 px-4 pt-24 md:px-[60px] md:pt-[140px]"
      >
        <Reveal className="mx-auto max-w-[760px] text-center">
          <h3 className="t-eyebrow">Features</h3>
          <h2 className="t-h2 mt-4">{product.featuresTitle}</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 lg:gap-5">
          {product.features.map((f, i) => (
            <Reveal
              key={f.title}
              delay={(i % 3) * 80}
              as="article"
              className="rounded-2xl bg-sand p-7 md:p-8"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-espresso">
                <Icon d={f.icon} />
              </span>
              <h3 className="mt-6 text-[20px] tracking-[-0.4px] md:text-[22px]">
                {f.title}
              </h3>
              <p className="mt-2 text-[15px] leading-[1.4] tracking-[-0.3px] text-muted">
                {f.desc}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Deep-dive sections, alternating sides */}
      <section className="space-y-5 px-2 pt-24 md:px-5 md:pt-[140px]">
        {product.sections.map((s, i) => (
          <Reveal
            key={s.title}
            className="grid grid-cols-1 items-center [&>*]:min-w-0 gap-10 rounded-2xl bg-cream px-5 py-12 md:px-14 md:py-20 lg:grid-cols-2 lg:gap-16"
          >
            <div className={i % 2 === 1 ? "lg:order-2" : ""}>
              <h3 className="t-eyebrow">{s.eyebrow}</h3>
              <h2 className="t-h3 mt-4 max-w-[520px]">{s.title}</h2>
              <p className="mt-4 max-w-[480px] text-[17px] leading-[1.4] tracking-[-0.34px] text-muted">
                {s.body}
              </p>
              <ul className="mt-8 max-w-[480px]">
                {s.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex items-center gap-3 border-t border-line py-3.5 text-[15px] tracking-[-0.3px] last:border-b"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-espresso text-white">
                      <Icon d="M6 12.5 10 16l8-8.5" size={12} />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div
              className={`flex justify-center ${i % 2 === 1 ? "lg:order-1 lg:justify-start" : "lg:justify-end"}`}
            >
              <MockCard mock={s.mock} />
            </div>
          </Reveal>
        ))}
      </section>

      {/* How it works */}
      <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
        <Reveal className="mx-auto max-w-[720px] text-center">
          <h3 className="t-eyebrow">How it works</h3>
          <h2 className="t-h2 mt-4">Up and running in an afternoon</h2>
        </Reveal>
        <ol className="mx-auto mt-12 grid max-w-[1100px] gap-8 md:mt-16 md:grid-cols-3">
          {product.steps.map((st, i) => (
            <Reveal
              key={st.title}
              as="li"
              delay={i * 100}
              className="border-t border-black pt-6"
            >
              <span className="font-mono text-[13px] text-subtle">
                0{i + 1}
              </span>
              <h3 className="mt-3 text-[22px] tracking-[-0.5px]">{st.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.4] tracking-[-0.3px] text-muted">
                {st.desc}
              </p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Quote */}
      <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
        <Reveal className="grid items-center gap-8 md:grid-cols-[minmax(0,420px)_1fr] md:gap-16">
          <div
            className="relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl p-6"
            style={{
              background: `radial-gradient(120% 90% at 30% 20%, ${product.quote.tones[0]}, ${product.quote.tones[1]})`,
            }}
          >
            <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
            <span className="relative text-[13px] font-medium tracking-[0.12em] text-white">
              {product.quote.brand}
            </span>
          </div>
          <figure>
            <blockquote className="font-serif text-[26px] leading-[1.25] tracking-[-0.3px] md:text-[36px]">
              “{product.quote.text}”
            </blockquote>
            <figcaption className="mt-6 text-[14px] text-subtle">
              {product.quote.who}
            </figcaption>
          </figure>
        </Reveal>
      </section>

      {/* FAQ */}
      <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
        <div className="grid gap-10 lg:grid-cols-[390px_1fr] lg:gap-[60px]">
          <Reveal>
            <h3 className="t-eyebrow">FAQ</h3>
            <h2 className="t-h3 mt-4">
              Questions about {product.name.replace(" Software", "")}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.4] text-muted">
              Can’t find what you’re looking for?{" "}
              <Link href="/#contact" className="text-accent hover:underline">
                Talk to our team ›
              </Link>
            </p>
          </Reveal>
          <Reveal delay={100} className="border-t border-line">
            {product.faqs.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] tracking-[-0.4px] md:text-[19px] [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream text-[18px] leading-none transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-[640px] pb-6 text-[15px] leading-[1.5] tracking-[-0.2px] text-muted">
                  {f.a}
                </p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section id="signup" className="px-2 pt-24 md:px-5 md:pt-[140px]">
        <Reveal className="relative overflow-hidden rounded-2xl bg-espresso px-6 py-16 text-white md:px-20 md:py-24">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#7a5a45] opacity-50 blur-3xl"
          />
          <div className="relative flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="t-h2 max-w-[760px]">{product.cta.title}</h2>
              <p className="mt-4 text-[16px] tracking-[-0.3px] text-white/70">
                {product.cta.body}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 whitespace-nowrap">
              <Link
                href="/signup"
                className="btn bg-white text-espresso hover:opacity-90"
              >
                Get started free
              </Link>
              <Link
                href="/#contact"
                className="btn border border-white/25 hover:bg-white/10"
              >
                Talk to sales
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Other products */}
      <section className="px-4 pt-24 md:px-[60px] md:pt-[140px]">
        <Reveal>
          <h3 className="t-eyebrow">More from Finlio</h3>
        </Reveal>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {others.map((p, i) => (
            <Reveal key={p.slug} delay={i * 100} className="min-w-0">
              <Link
                href={productHref(p.slug)}
                className="group flex h-full flex-col overflow-hidden rounded-2xl bg-cream transition-colors hover:bg-[#f2eeea]"
              >
                <div className="flex items-start justify-between gap-6 px-7 pb-5 pt-7">
                  <div>
                    <div className="flex items-center gap-2 text-[22px] tracking-[-0.5px]">
                      {p.name}
                      {p.badge && (
                        <span className="rounded-full bg-espresso px-2 py-0.5 text-[11px] font-medium tracking-normal text-white">
                          {p.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 max-w-[460px] text-[14px] leading-[1.4] tracking-[-0.2px] text-muted">
                      {p.short}
                    </p>
                  </div>
                  <span className="mt-1 shrink-0 text-[20px] transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>
                <div className="mt-auto h-[220px] overflow-hidden pl-7">
                  <div className="w-[560px] transition-transform duration-500 ease-out group-hover:-translate-y-1">
                    <ProductPreview kind={p.preview} />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
