import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import { User } from "@/lib/models";
import { setSessionCookie } from "@/lib/auth";
import { bad, handleError, json } from "@/lib/api";

export async function POST(request) {
  try {
    const { name, email, phone, password } = await request.json();
    if (!name || !email || !password) return bad("Name, email and password are required");
    if (String(password).length < 6) return bad("Password must be at least 6 characters");
    if (!/^\S+@\S+\.\S+$/.test(email)) return bad("Please enter a valid email");
    await dbConnect();
    const exists = await User.exists({ email: email.toLowerCase() });
    if (exists) return bad("An account with this email already exists. Please login.", 409);
    const user = await User.create({
      name,
      email,
      phone,
      password: await bcrypt.hash(password, 10),
      role: "customer",
    });
    await setSessionCookie(user);
    return json({ user: { name: user.name, email: user.email, role: user.role } }, 201);
  } catch (e) {
    return handleError(e);
  }
}
