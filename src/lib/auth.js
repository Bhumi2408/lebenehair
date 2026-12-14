import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "lb_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s && process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set in production");
  }
  return new TextEncoder().encode(s || "dev-only-insecure-secret-change-me");
}

export async function signSession(user) {
  return new SignJWT({ sub: String(user._id), role: user.role, name: user.name, email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user) {
  const token = await signSession(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Read the current session (runtime API - call outside "use cache"). */
export async function getSession() {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

export function isAdminRole(role) {
  return role === "admin" || role === "manager";
}

/**
 * For admin route handlers: returns { session } or { error: Response }.
 * The role is re-checked against the database on every call, so blocking a
 * staff member or removing their role takes effect immediately (not when
 * their 30-day login cookie expires).
 * Pass { adminOnly: true } for actions managers must not perform
 * (payment keys, staff accounts, demo import…).
 */
export async function requireAdmin({ adminOnly = false } = {}) {
  const session = await getSession();
  const unauthorized = { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  if (!session || !isAdminRole(session.role)) return unauthorized;
  const { dbConnect } = await import("./db");
  const { User } = await import("./models");
  await dbConnect();
  const user = await User.findById(session.sub).select("role isBlocked name email passwordChangedAt").lean();
  if (!user || user.isBlocked || !isAdminRole(user.role)) return unauthorized;
  // A password reset signs out every admin session that was started before it.
  if (user.passwordChangedAt && Math.floor(new Date(user.passwordChangedAt).getTime() / 1000) > Number(session.iat || 0))
    return unauthorized;
  if (adminOnly && user.role !== "admin") {
    return { error: Response.json({ error: "Only the store admin can do this. Ask an admin for access." }, { status: 403 }) };
  }
  return { session: { ...session, role: user.role, name: user.name, email: user.email } };
}

export async function requireUser() {
  const session = await getSession();
  if (!session) return { error: Response.json({ error: "Please login first" }, { status: 401 }) };
  return { session };
}
