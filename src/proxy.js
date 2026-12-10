import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Never fall back to a known secret in production – otherwise anyone could forge an admin cookie.
const RAW_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-only-insecure-secret-change-me");
const SECRET = RAW_SECRET ? new TextEncoder().encode(RAW_SECRET) : null;

// Admin-managed redirects, refreshed every 60s.
let redirectCache = { at: 0, map: null };

async function getRedirects(origin) {
  if (redirectCache.map && Date.now() - redirectCache.at < 60_000) return redirectCache.map;
  try {
    const res = await fetch(`${origin}/api/redirects`, { cache: "no-store" });
    const { items = [] } = await res.json();
    redirectCache = { at: Date.now(), map: new Map(items.map((r) => [r.from, r])) };
  } catch {
    redirectCache = { at: Date.now(), map: redirectCache.map || new Map() };
  }
  return redirectCache.map;
}

async function getRole(request) {
  const token = request.cookies.get("lb_session")?.value;
  if (!token || !SECRET) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload.role || null;
  } catch {
    return null;
  }
}

export async function proxy(request) {
  const { pathname, origin } = request.nextUrl;

  // Protect the admin panel (route handlers re-check authorization themselves).
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    const role = await getRole(request);
    if (role !== "admin" && role !== "manager") {
      const url = new URL("/admin/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) return NextResponse.next();

  // SEO redirects managed from Admin → SEO → Redirects
  const map = await getRedirects(origin);
  if (map?.size) {
    const key = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const r = map.get(key) || map.get(decodeURIComponent(key));
    if (r && r.to && r.to !== key) {
      const dest = /^https?:\/\//i.test(r.to) ? r.to : new URL(r.to, request.url);
      return NextResponse.redirect(dest, r.type === 302 ? 302 : 301);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|uploads|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|css|js|txt|xml|woff2?)$).*)",
  ],
};
