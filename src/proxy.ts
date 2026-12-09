import { NextResponse, type NextRequest } from "next/server";
import { PRODUCTS } from "@/lib/products";

const SLUGS = new Set(PRODUCTS.map((p) => p.slug));

/**
 * Product pages stream, so a missing product would otherwise get a 200 status with the not-found UI.
 * Checking the slug here, before rendering starts, lets unknown products return a real 404.
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug && !SLUGS.has(slug)) {
    return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
  }
}

export const config = {
  matcher: "/products/:slug",
};
