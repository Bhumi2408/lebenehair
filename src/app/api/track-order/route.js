import { dbConnect, toPlain } from "@/lib/db";
import { Order } from "@/lib/models";
import { bad, handleError, json } from "@/lib/api";

export async function POST(request) {
  try {
    const { orderNumber, contact, token } = await request.json();
    if (!orderNumber) return bad("Please enter your order number");
    await dbConnect();
    const order = await Order.findOne({ orderNumber: String(orderNumber).trim().toUpperCase() })
      .select("-razorpay.signature -adminNotes -user")
      .lean();
    if (!order) return bad("Order not found. Please check the order number.", 404);
    const c = String(contact || "").trim().toLowerCase();
    const orderPhone = String(order.customer?.phone || "").replace(/\D/g, "").slice(-10);
    const givenPhone = c.replace(/\D/g, "").slice(-10);
    const ok =
      (token && token === order.accessToken) ||
      (c && c === order.customer?.email) ||
      (orderPhone.length === 10 && givenPhone === orderPhone);
    if (!ok) return bad("Order details do not match. Use the email or phone used at checkout.", 403);
    delete order.accessToken;
    return json({ order: toPlain(order) });
  } catch (e) {
    return handleError(e);
  }
}
