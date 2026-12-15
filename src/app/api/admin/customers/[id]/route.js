import bcrypt from "bcryptjs";
import { dbConnect, toPlain } from "@/lib/db";
import { Order, User } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import { bad, handleError, isId, json } from "@/lib/api";
import { placedOrders } from "@/lib/utils";

export async function GET(_req, { params }) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { id } = await params;
  if (!isId(id)) return bad("Invalid id", 404);
  await dbConnect();
  const user = await User.findById(id).lean();
  if (!user) return bad("Not found", 404);
  const orders = await Order.find(placedOrders({ $or: [{ user: id }, { "customer.email": user.email }] }))
    .sort({ createdAt: -1 })
    .select("orderNumber total status paymentStatus createdAt")
    .lean();
  return json({ item: toPlain(user), orders: toPlain(orders) });
}

export async function PUT(request, { params }) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    if (!isId(id)) return bad("Invalid id", 404);
    const b = await request.json();
    await dbConnect();
    const target = await User.findById(id).select("role").lean();
    if (!target) return bad("Not found", 404);
    const targetIsStaff = target.role === "admin" || target.role === "manager";
    if (targetIsStaff && auth.session.role !== "admin") return bad("Only admins can edit staff accounts", 403);
    if (id === auth.session.sub && b.isBlocked) return bad("You cannot block your own account");
    if (b.role !== undefined && !["customer", "manager", "admin"].includes(b.role)) return bad("Invalid role");
    if (target.role === "admin" && b.role !== undefined && b.role !== "admin") {
      const admins = await User.countDocuments({ role: "admin", isBlocked: { $ne: true } });
      if (admins <= 1) return bad("At least one active admin is required");
    }
    const update = {};
    for (const k of ["name", "phone", "isBlocked"]) if (b[k] !== undefined) update[k] = b[k];
    if (b.role !== undefined) {
      if (auth.session.role !== "admin") return bad("Only admins can change roles", 403);
      if (id === auth.session.sub && b.role !== "admin") return bad("You cannot remove your own admin role");
      update.role = b.role;
    }
    if (b.password) {
      if (b.password.length < 6) return bad("Password must be at least 6 characters");
      update.password = await bcrypt.hash(b.password, 10);
    }
    const item = await User.findByIdAndUpdate(id, update, { returnDocument: "after" }).lean();
    return json({ item: toPlain(item) });
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(_req, { params }) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { id } = await params;
  if (!isId(id)) return bad("Invalid id", 404);
  if (id === auth.session.sub) return bad("You cannot delete your own account");
  await dbConnect();
  const target = await User.findById(id).select("role").lean();
  if (!target) return bad("Not found", 404);
  if ((target.role === "admin" || target.role === "manager") && auth.session.role !== "admin")
    return bad("Only admins can delete staff accounts", 403);
  await User.findByIdAndDelete(id);
  return json({ ok: true });
}
