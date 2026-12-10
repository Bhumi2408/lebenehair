import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import { User } from "@/lib/models";
import { setSessionCookie, isAdminRole } from "@/lib/auth";
import { bad, handleError, json } from "@/lib/api";
import { clientIp, rateLimit, resetRateLimit } from "@/lib/rateLimit";

export async function POST(request) {
  try {
    const { email, password, admin } = await request.json();
    if (!email || !password) return bad("Email and password are required");
    const key = `login:${clientIp(request)}:${String(email).toLowerCase().trim()}`;
    const rl = rateLimit(key, { limit: 8, windowMs: 15 * 60 * 1000 });
    if (!rl.ok) return bad(`Too many login attempts. Please try again in ${Math.ceil(rl.retryAfter / 60)} minute(s).`, 429);
    await dbConnect();
    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return bad("Invalid email or password", 401);
    }
    if (user.isBlocked) return bad("Your account has been blocked. Please contact support.", 403);
    if (admin && !isAdminRole(user.role)) return bad("You do not have admin access", 403);
    resetRateLimit(key);
    user.lastLoginAt = new Date();
    await user.save();
    await setSessionCookie(user);
    return json({ user: { name: user.name, email: user.email, role: user.role } });
  } catch (e) {
    return handleError(e);
  }
}
