import { dbConnect, toPlain } from "@/lib/db";
import { Order } from "@/lib/models";
import { requireUser } from "@/lib/auth";

export async function GET() {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  await dbConnect();
  const orders = await Order.find({
    $or: [{ user: auth.session.sub }, { "customer.email": auth.session.email }],
  })
    .sort({ createdAt: -1 })
    .select("-razorpay -adminNotes -accessToken -history")
    .lean();
  return Response.json({ orders: toPlain(orders) });
}
