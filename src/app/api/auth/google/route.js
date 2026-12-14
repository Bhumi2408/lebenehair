import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { OAUTH_COOKIE, googleConfig, googleRedirectUri, publicOrigin, safeNext } from "@/lib/oauth";

/**
 * Starts "Continue with Google" (customers only – the admin panel uses email + password). Query: ?next=/checkout
 * Sends the visitor to Google's consent screen; Google returns to /api/auth/google/callback.
 */
export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const origin = await publicOrigin(request);
  const cfg = googleConfig();
  if (!cfg.enabled) {
    return NextResponse.redirect(`${origin}/account?authError=google_unavailable`, 302);
  }

  const state = crypto.randomBytes(24).toString("hex");
  const store = await cookies();
  store.set(OAUTH_COOKIE, JSON.stringify({ state, next: safeNext(sp.get("next"), "/account") }), {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: 10 * 60,
  });

  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: googleRedirectUri(origin),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`, 302);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
