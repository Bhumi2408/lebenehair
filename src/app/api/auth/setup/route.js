import bcrypt from "bcryptjs";
import { connection } from "next/server";
import { dbConnect } from "@/lib/db";
import { User } from "@/lib/models";
import { setSessionCookie } from "@/lib/auth";
import { bad, handleError, json } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rateLimit";

// First-run setup: lets you create the first admin when none exists.
export async function GET() {
  await connection();
  try {
    await dbConnect();
    const count = await User.countDocuments({ role: { $in: ["admin", "manager"] } });
    return json({ needsSetup: count === 0, db: true, needsKey: count === 0 && Boolean(process.env.ADMIN_SETUP_KEY) });
  } catch (e) {
    return json({ needsSetup: false, db: false, error: e.message });
  }
}

export async function POST(request) {
  try {
    if (!rateLimit(`setup:${clientIp(request)}`, { limit: 5 }).ok) return bad("Too many attempts. Try again later.", 429);
    await dbConnect();
    const count = await User.countDocuments({ role: { $in: ["admin", "manager"] } });
    if (count > 0) return bad("Admin already exists. Please login.", 403);
    const { name, email, password, setupKey } = await request.json();
    // Optional extra protection for a fresh deployment: if ADMIN_SETUP_KEY is set,
    // the first admin can only be created by someone who knows it.
    if (process.env.ADMIN_SETUP_KEY && setupKey !== process.env.ADMIN_SETUP_KEY) return bad("Invalid setup key", 403);
    if (!name || !email || !password) return bad("All fields are required");
    if (password.length < 8) return bad("Password must be at least 8 characters");
    const existing = await User.findOne({ email: email.toLowerCase() });
    const hash = await bcrypt.hash(password, 10);
    const user = existing
      ? await User.findByIdAndUpdate(existing._id, { name, password: hash, role: "admin" }, { returnDocument: "after" })
      : await User.create({ name, email, password: hash, role: "admin" });
    await setSessionCookie(user);
    return json({ ok: true }, 201);
  } catch (e) {
    return handleError(e);
  }
}
