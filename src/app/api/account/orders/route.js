import { dbConnect } from "@/lib/db";
import { Order } from "@/lib/models";
import { requireUser } from "@/lib/auth";
import { publicOrder } from "@/lib/orders";
import { placedOrders } from "@/lib/utils";

export async function GET() {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  await dbConnect();
  // Only real orders: COD, or online orders whose payment went through.
  const orders = await Order.find(
    placedOrders({
      $or: [{ user: auth.session.sub }, { "customer.email": auth.session.email }],
    })
  )
    .sort({ createdAt: -1 })
    .lean();
  return Response.json({ orders: orders.map(publicOrder) });
}
