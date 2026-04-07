import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Lightweight admin client for domain lookups (no cookies needed)
function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

export async function proxy(request) {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;
  const hostname = request.headers.get("host") ?? "";

  // Strip port for local dev
  const host = hostname.split(":")[0];

  const appHost = (process.env.NEXT_PUBLIC_APP_URL ?? "localhost")
    .replace(/https?:\/\//, "")
    .split(":")[0];

  const isAppDomain = host === appHost || host === "localhost" || host === "127.0.0.1";

  // ─── Custom domain / subdomain routing ─────────────────────────────────────
  if (!isAppDomain) {
    const admin = getAdminClient();

    // Check if this host is a shop's custom domain
    let shopSlug = null;

    // 1. Look up exact custom domain match
    const { data: byDomain } = await admin
      .from("shops")
      .select("slug, storefront_enabled")
      .eq("storefront_custom_domain", host)
      .single();

    if (byDomain?.storefront_enabled) {
      shopSlug = byDomain.slug;
    }

    // 2. Check if it's a subdomain of our app domain (shopname.swiftpos.lk)
    if (!shopSlug && host.endsWith(`.${appHost}`)) {
      const sub = host.replace(`.${appHost}`, "");
      // Skip known subdomains
      if (!["www", "app", "api", "admin"].includes(sub)) {
        const { data: bySub } = await admin
          .from("shops")
          .select("slug, storefront_enabled")
          .eq("slug", sub)
          .single();
        if (bySub?.storefront_enabled) shopSlug = bySub.slug;
      }
    }

    if (shopSlug) {
      // Rewrite to our internal /store/[slug] route
      const url = nextUrl.clone();
      // Preserve the path (so /products still works on custom domain)
      url.pathname = `/store/${shopSlug}${pathname === "/" ? "" : pathname}`;
      const res = NextResponse.rewrite(url);
      // Pass shop slug via header so pages can read it
      res.headers.set("x-shop-slug", shopSlug);
      return res;
    }

    // Unknown host — show 404
    return NextResponse.rewrite(new URL("/not-found", nextUrl));
  }

  // ─── Main app domain — normal auth flow ────────────────────────────────────
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  const isAuthPage = ["/login", "/register", "/forgot-password", "/accept-invite"]
    .some((p) => pathname.startsWith(p));
  const isStorefront = pathname.startsWith("/store/");
  const isApi = pathname.startsWith("/api/");
  const isMarketing = pathname === "/" || ["/hardware", "/about", "/contact"].some((p) => pathname.startsWith(p));
  const isOnboarding = pathname.startsWith("/onboarding");

  if (!user && !isAuthPage && !isStorefront && !isApi && !isMarketing && !isOnboarding) {
    const url = nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && isAuthPage) {
    const url = nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons|fonts|manifest.json|sw.js).*)",
  ],
};
