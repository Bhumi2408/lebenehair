import { dbConnect, toPlain } from "@/lib/db";
import { Order, User } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { bad, handleError, json } from "@/lib/api";
import { placedOrders } from "@/lib/utils";

export async function GET(request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    await dbConnect();
    const sp = new URL(request.url).searchParams;
    const page = Math.max(Number(sp.get("page")) || 1, 1);
    const limit = Math.min(Number(sp.get("limit")) || 20, 200);
    const q = sp.get("q");
    const query = {};
    if (sp.get("staff")) query.role = { $in: ["admin", "manager"] };
    else if (["customer", "manager", "admin"].includes(sp.get("role"))) query.role = sp.get("role");
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(query),
    ]);
    const stats = await Order.aggregate([
      { $match: placedOrders({ "customer.email": { $in: users.map((u) => u.email) }, status: { $nin: ["cancelled"] } }) },
      { $group: { _id: "$customer.email", orders: { $sum: 1 }, spent: { $sum: "$total" } } },
    ]);
    const map = Object.fromEntries(stats.map((s) => [s._id, s]));
    const items = users.map((u) => ({ ...u, orders: map[u.email]?.orders || 0, spent: map[u.email]?.spent || 0 }));
    return json({ items: toPlain(items), total, page, pages: Math.ceil(total / limit) });
  } catch (e) {
    return handleError(e);
  }
}

// Create staff/admin or customer accounts from the admin panel.
export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    await dbConnect();
    const { name, email, phone, password, role = "customer" } = await request.json();
    if (!name || !email || !password) return bad("Name, email and password are required");
    if (!["customer", "manager", "admin"].includes(role)) return bad("Invalid role");
    if (auth.session.role !== "admin" && role !== "customer") return bad("Only admins can create staff accounts", 403);
    if (password.length < (role === "customer" ? 6 : 8)) return bad(`Password must be at least ${role === "customer" ? 6 : 8} characters`);
    const user = await User.create({ name, email, phone, role, password: await bcrypt.hash(password, 10) });
    const { password: _p, ...rest } = user.toObject();
    return json({ item: toPlain(rest) }, 201);
  } catch (e) {
    return handleError(e);
  }
}
