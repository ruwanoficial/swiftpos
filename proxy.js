import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { PLATFORM_HOST } from "./lib/utils/domains.mjs";

const RESERVED_SUBDOMAINS = new Set([
  "www",
  "app",
  "api",
  "admin",
  "dashboard",
  "locations",
  "store",
]);

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}

function normalizeHost(value) {
  return (value ?? "")
    .toLowerCase()
    .split(",")[0]
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .split(":")[0]
    .replace(/\.$/, "");
}

function getAppHosts() {
  const hosts = new Set(["localhost", "127.0.0.1", PLATFORM_HOST]);

  for (const value of [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_URL,
    process.env.NEXT_PUBLIC_APP_DOMAIN,
  ]) {
    const host = normalizeHost(value);
    if (host) hosts.add(host);
  }

  for (const value of (process.env.APP_DOMAINS ?? "").split(",")) {
    const host = normalizeHost(value);
    if (host) hosts.add(host);
  }

  for (const host of [...hosts]) {
    if (host.includes(".") && host !== "127.0.0.1")
      hosts.add(host.startsWith("www.") ? host.slice(4) : "www." + host);
  }
  return hosts;
}

function getStorefrontPath(shopSlug, pathname) {
  const existingPrefix = `/store/${shopSlug}`;

  if (
    pathname === existingPrefix ||
    pathname.startsWith(`${existingPrefix}/`)
  ) {
    return pathname;
  }

  return `${existingPrefix}${pathname === "/" ? "" : pathname}`;
}

function getStorefrontVisiblePath(shopSlug, pathname) {
  const existingPrefix = `/store/${shopSlug}`;

  if (pathname === existingPrefix) return "/";
  if (pathname.startsWith(`${existingPrefix}/`)) {
    return pathname.slice(existingPrefix.length) || "/";
  }

  return null;
}

async function findShopByDomain(admin, column, host, options = {}) {
  const { includeWwwVariants = true, requireStorefrontEnabled = false } =
    options;
  const withoutWww = host.startsWith("www.") ? host.slice(4) : null;
  const withWww = host.startsWith("www.") ? null : `www.${host}`;
  const domains = includeWwwVariants
    ? [host, withoutWww, withWww].filter(Boolean)
    : [host];

  let query = admin.from("shops").select("id, slug").in(column, domains);

  if (requireStorefrontEnabled) {
    query = query.eq("storefront_enabled", true);
  }

  const { data, error } = await query.maybeSingle();
  // Pre-phase-13 shops can still serve a public storefront.
  if (column === "pos_custom_domain" && error?.code === "42703" &&
      error.message?.includes("pos_custom_domain")) return null;
  if (error) throw new Error("Unable to resolve shop domain: " + error.code);

  return data ?? null;
}

function rewriteToStorefront(request, shopSlug, host) {
  const { nextUrl } = request;
  const url = nextUrl.clone();
  url.pathname = getStorefrontPath(shopSlug, nextUrl.pathname);
  // Keep links relative to the tenant domain and avoid a second proxy
  // pass redirecting an internal rewrite back to the visible URL.
  const headers = new Headers(request.headers);
  headers.set("x-storefront-route", shopSlug);
  const res = NextResponse.rewrite(url, { request: { headers } });
  res.headers.set("x-shop-slug", shopSlug);
  res.headers.set("x-storefront-domain", host);
  return res;
}

export async function proxy(request) {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;
  // Email clients and sandboxed previews fetch the logo without a session.
  if (pathname === "/ceylonra-mail.png") return NextResponse.next();
  if (pathname.startsWith("/themes/haven/") || pathname.startsWith("/themes/torque/") || pathname.startsWith("/themes/soma/") || pathname.startsWith("/themes/signal/") || pathname.startsWith("/themes/carepoint/") || pathname.startsWith("/themes/newline/") || pathname.startsWith("/themes/atelier/") || pathname.startsWith("/themes/freshmart/")) return NextResponse.next();
  const host = normalizeHost(
    request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
  );
  const appHosts = getAppHosts();
  const matchingAppHost = !appHosts.has(host) && [...appHosts].find((appHost) =>
    host.endsWith(`.${appHost}`),
  );
  const isAppDomain =
    appHosts.has(host) ||
    host.endsWith(".vercel.app") ||
    Boolean(matchingAppHost);
  let posDomainShop = null;
  let isTenantPosDomain = false;

  if (!isAppDomain) {
    const admin = getAdminClient();
    try {
      posDomainShop = await findShopByDomain(admin, "pos_custom_domain", host, {
        includeWwwVariants: false,
      });

      const website = await findShopByDomain(
        admin,
        "storefront_custom_domain",
        host,
        { requireStorefrontEnabled: true },
      );
      if (website && posDomainShop)
        return new NextResponse("Domain configuration conflict", {
          status: 409,
        });
      if (posDomainShop?.slug) {
        isTenantPosDomain = true;
      } else {
        const storefrontShop = website;

        if (storefrontShop?.slug) {
          const visiblePath = getStorefrontVisiblePath(
            storefrontShop.slug,
            pathname,
          );
          if (visiblePath) {
            if (
              request.headers.get("x-storefront-route") === storefrontShop.slug
            )
              return NextResponse.next();
            const url = nextUrl.clone();
            url.pathname = visiblePath;
            return NextResponse.redirect(url);
          }

          return rewriteToStorefront(request, storefrontShop.slug, host);
        }

        return new NextResponse("Domain not found", { status: 404 });
      }
    } catch (error) {
      console.error(error.message);
      return new NextResponse("Shop domain temporarily unavailable", {
        status: 503,
      });
    }
  }

  if (matchingAppHost) {
    const subdomain = host.slice(0, -1 * `.${matchingAppHost}`.length);

    if (subdomain && !RESERVED_SUBDOMAINS.has(subdomain)) {
      const admin = getAdminClient();
      const { data: bySubdomain } = await admin
        .from("shops")
        .select("slug")
        .eq("slug", subdomain)
        .eq("storefront_enabled", true)
        .maybeSingle();

      if (bySubdomain?.slug) {
        const visiblePath = getStorefrontVisiblePath(
          bySubdomain.slug,
          pathname,
        );
        if (visiblePath) {
          if (request.headers.get("x-storefront-route") === bySubdomain.slug)
            return NextResponse.next();
          const url = nextUrl.clone();
          url.pathname = visiblePath;
          return NextResponse.redirect(url);
        }

        return rewriteToStorefront(request, bySubdomain.slug, host);
      }
    }
  }

  if (pathname === "/robots.txt" || pathname === "/sitemap.xml") return NextResponse.next();
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthPage = [
    "/login",
    "/register",
    "/forgot-password",
    "/accept-invite",
  ].some((p) => pathname.startsWith(p));
  const isStorefront = pathname.startsWith("/store/");
  const isApi = pathname.startsWith("/api/");
  const isMarketing =
    !isTenantPosDomain &&
    (pathname === "/" ||
      ["/hardware", "/about", "/contact"].some((p) => pathname.startsWith(p)));
  const isOnboarding = pathname.startsWith("/onboarding");

  if (isTenantPosDomain && pathname === "/") {
    const url = nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  if (
    !user &&
    !pathname.startsWith("/auth/callback/") &&
    !isAuthPage &&
    !isStorefront &&
    !isApi &&
    !isMarketing &&
    !isOnboarding
  ) {
    const url = nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && isTenantPosDomain && posDomainShop?.id) {
    const { data: profile } = await supabase
      .from("users")
      .select("shop_id")
      .eq("id", user.id)
      .single();

    if (profile?.shop_id && profile.shop_id !== posDomainShop.id) {
      return new NextResponse("This POS domain belongs to another shop", {
        status: 403,
      });
    }
  }

  if (
    user?.email &&
    user.email === process.env.SUPER_ADMIN_EMAIL?.trim() &&
    (isAuthPage || isOnboarding || pathname === "/dashboard")
  ) {
    const url = nextUrl.clone();
    url.pathname = "/admin";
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
