import "server-only";
import { getSiteUrl } from "./seo";

/** "Continue with Google" is shown only when both env vars are set. */
export function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID || "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
  return { enabled: Boolean(clientId && clientSecret), clientId, clientSecret };
}

/**
 * Public origin the visitor is using (https://www.example.com). Built from the request so
 * the OAuth cookie and the Google redirect stay on the same host; falls back to the
 * configured Website URL when a reverse proxy hides the real host.
 */
export async function publicOrigin(request) {
  const url = new URL(request.url);
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host).split(",")[0].trim();
  const proto = (request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "")).split(",")[0].trim();
  const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(host);
  if (local && process.env.NODE_ENV === "production") return getSiteUrl();
  return `${proto}://${host}`;
}

export const googleRedirectUri = (origin) => `${origin}/api/auth/google/callback`;

/** Only same-site relative paths are allowed as the post-login destination. */
export function safeNext(next, fallback = "/account") {
  const n = String(next || "");
  return n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\") ? n : fallback;
}

/** Short-lived cookie holding the OAuth state (CSRF protection) and where to go after login. */
export const OAUTH_COOKIE = "lb_oauth";
