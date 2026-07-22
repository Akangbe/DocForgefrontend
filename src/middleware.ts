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

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/resumes/:path*",
    "/cover-letters/:path*",
    "/sops/:path*",
    "/subscription/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/ats-review/:path*",
    "/login",
    "/register",
  ],
};
