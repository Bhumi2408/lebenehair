import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import { User } from "@/lib/models";
import { isAdminRole } from "@/lib/auth";
import { bad, handleError, json } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rateLimit";

/** Body: { email, token, password } – sets a new password using the emailed one-time link. */
export async function POST(request) {
  try {
    if (!rateLimit(`reset:${clientIp(request)}`, { limit: 10, windowMs: 15 * 60 * 1000 }).ok)
      return bad("Too many attempts. Please try again in a few minutes.", 429);

    const { email, token, password } = await request.json();
    const addr = String(email || "").toLowerCase().trim();
    if (!addr || !token) return bad("This reset link is invalid. Please request a new one.");

    await dbConnect();
    const user = await User.findOne({
      email: addr,
      resetTokenHash: crypto.createHash("sha256").update(String(token)).digest("hex"),
      resetTokenExpires: { $gt: new Date() },
    }).select("+resetTokenHash role isBlocked");
    if (!user || user.isBlocked) return bad("This reset link is invalid or has expired. Please request a new one.");

    const min = isAdminRole(user.role) ? 8 : 6;
    if (String(password || "").length < min) return bad(`Password must be at least ${min} characters`);

    user.password = await bcrypt.hash(String(password), 10);
    user.passwordChangedAt = new Date();
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    return json({ ok: true, admin: isAdminRole(user.role) });
  } catch (e) {
    return handleError(e);
  }
}
