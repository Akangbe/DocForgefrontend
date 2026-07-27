import { NextResponse, type NextRequest } from "next/server";

const REFRESH_TOKEN_COOKIE = "docforge_refresh_token";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/profile",
  "/resumes",
  "/cover-letters",
  "/sops",
  "/subscription",
  "/settings",
  "/admin",
  "/ats-review",
];

const AUTH_ONLY_PREFIXES = ["/login", "/register"];

/**
 * Resolves the host a visitor actually typed, which is what identifies the
 * workspace on a white-label domain.
 *
 * `host` is rewritten by some proxies and load balancers, so the forwarded
 * chain is preferred where present. `x-forwarded-host` may carry a
 * comma-separated list when several proxies are in front; the first entry is
 * the original client-facing host.
 */
function resolveTenantHost(request: NextRequest): string | undefined {
  const forwarded = request.headers.get("x-forwarded-host");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("host") ?? request.nextUrl.host ?? undefined;
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = !!request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthOnly = AUTH_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthOnly && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  /* Multi-tenancy: the edge establishes *which* workspace a request belongs
     to and passes it down; it deliberately does not decide whether that
     workspace may be served. That decision needs the tenant API, and calling
     it from middleware would put a network round trip in front of every
     request, including static assets. The root layout resolves and gates on
     it once per render instead. */
  const requestHeaders = new Headers(request.headers);
  const host = resolveTenantHost(request);
  if (host) requestHeaders.set("x-docforge-host", host);

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    /* The auth rules only need the app routes, but the tenant host header has
       to reach every rendered page — the marketing site and auth screens are
       branded too. Static assets and image optimisation are excluded so the
       middleware never runs for them. */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|webmanifest)$).*)",
  ],
};
