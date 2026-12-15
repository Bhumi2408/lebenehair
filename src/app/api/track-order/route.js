import { dbConnect } from "@/lib/db";
import { Order } from "@/lib/models";
import { bad, handleError, json } from "@/lib/api";
import { orderContactMatches, publicOrder } from "@/lib/orders";
import { isPlacedOrder } from "@/lib/utils";

export async function POST(request) {
  try {
    const { orderNumber, contact, token } = await request.json();
    if (!orderNumber) return bad("Please enter your order number");
    await dbConnect();
    const order = await Order.findOne({ orderNumber: String(orderNumber).trim().toUpperCase() }).lean();
    // An online order whose payment never went through was not placed.
    if (!order || !isPlacedOrder(order)) return bad("Order not found. Please check the order number.", 404);
    if (!orderContactMatches(order, { contact, token }))
      return bad("Order details do not match. Use the email or phone used at checkout.", 403);
    return json({ order: publicOrder(order) });
  } catch (e) {
    return handleError(e);
  }
}
