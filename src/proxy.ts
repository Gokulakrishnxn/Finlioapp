import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { PRODUCTS } from "@/lib/products";

const SLUGS = new Set(PRODUCTS.map((p) => p.slug));

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Product pages stream, so a missing product would otherwise get a 200 status with the not-found UI.
  // Checking the slug here, before rendering starts, lets unknown products return a real 404.
  if (pathname.startsWith("/products/")) {
    const slug = pathname.split("/")[2];
    if (slug && !SLUGS.has(slug)) {
      return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
    }
    return;
  }

  // Refresh the Supabase session cookie and gate the app.
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const redirectTo = (path: string) => {
    const r = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  if (!user && (pathname === "/app" || pathname.startsWith("/app/"))) {
    return redirectTo(`/login?next=${encodeURIComponent(pathname + search)}`);
  }
  if (user && (pathname === "/login" || pathname === "/signup")) {
    return redirectTo("/app");
  }
  return response;
}

export const config = {
  matcher: ["/products/:slug", "/app", "/app/:path*", "/login", "/signup", "/reset-password"],
};
