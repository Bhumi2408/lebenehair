import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { User } from "@/lib/models";
import { isAdminRole, setSessionCookie } from "@/lib/auth";
import { OAUTH_COOKIE, googleConfig, googleRedirectUri, publicOrigin, safeNext } from "@/lib/oauth";

/**
 * Google sends the visitor back here after consent.
 * Register this exact URL in Google Cloud Console → Credentials → OAuth client → Authorized redirect URIs.
 */
export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const origin = await publicOrigin(request);
  const store = await cookies();
  let saved = {};
  try {
    saved = JSON.parse(store.get(OAUTH_COOKIE)?.value || "{}");
  } catch {}
  store.delete({ name: OAUTH_COOKIE, path: "/api/auth/google" });

  const fail = (code) => NextResponse.redirect(`${origin}/account?authError=${code}`, 302);

  const cfg = googleConfig();
  if (!cfg.enabled) return fail("google_unavailable");
  if (sp.get("error")) return fail("google_cancelled");
  const code = sp.get("code");
  const state = sp.get("state");
  if (!code || !state || !saved.state || state.length !== saved.state.length || !crypto.timingSafeEqual(Buffer.from(state), Buffer.from(saved.state)))
    return fail("google_state");

  try {
    // 1. Exchange the one-time code for tokens (server to server, using the client secret).
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: googleRedirectUri(origin),
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });
    const tokens = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokens.access_token) {
      console.error("[google] token exchange failed:", tokens.error, tokens.error_description);
      return fail("google_failed");
    }

    // 2. Read the verified Google profile.
    const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
      cache: "no-store",
    });
    const info = await infoRes.json().catch(() => ({}));
    const email = String(info.email || "").toLowerCase().trim();
    if (!infoRes.ok || !info.sub || !email) return fail("google_failed");
    if (info.email_verified !== true && info.email_verified !== "true") return fail("google_unverified");

    // 3. Find or create the account (an existing email account is linked to Google).
    await dbConnect();
    let user = (await User.findOne({ googleId: info.sub })) || (await User.findOne({ email }));
    if (user) {
      if (user.isBlocked) return fail("blocked");
      // Admin / manager accounts must use email + password – Google login is for customers only.
      if (isAdminRole(user.role)) return fail("staff_password");
      if (!user.googleId) user.googleId = info.sub;
    } else {
      user = new User({
        name: String(info.name || email.split("@")[0]).slice(0, 80),
        email,
        googleId: info.sub,
        role: "customer",
        // Google accounts get a random password; "Forgot password" can set a real one later.
        password: await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10),
      });
    }
    user.lastLoginAt = new Date();
    await user.save();
    await setSessionCookie(user);

    const dest = safeNext(saved.next, "/account");
    // Never send a Google session into the admin area.
    return NextResponse.redirect(`${origin}${dest.startsWith("/admin") ? "/account" : dest}`, 302);
  } catch (e) {
    console.error("[google]", e);
    return fail("google_failed");
  }
}
