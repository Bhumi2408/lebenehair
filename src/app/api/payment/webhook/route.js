import { dbConnect } from "@/lib/db";
import { Order } from "@/lib/models";
import { finalizeOrderStock, refundPaymentForCancelledOrder } from "@/lib/orders";
import { getRazorpayConfig, verifyWebhookSignature } from "@/lib/razorpay";
import { invalidate } from "@/lib/api";

// Configure in Razorpay Dashboard → Webhooks: https://your-domain/api/payment/webhook
// Events: payment.captured, payment.failed, refund.processed
export async function POST(request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  const cfg = await getRazorpayConfig();
  if (!cfg.webhookSecret || !verifyWebhookSignature(raw, signature, cfg.webhookSecret)) {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }
  const event = JSON.parse(raw);
  await dbConnect();
  const payment = event?.payload?.payment?.entity;
  const rzpOrderId = payment?.order_id;
  if (!rzpOrderId) return Response.json({ ok: true });
  const order = await Order.findOne({ "razorpay.orderId": rzpOrderId });
  if (!order) return Response.json({ ok: true });

  if (event.event === "payment.captured" && order.status === "cancelled" && !["paid", "refunded"].includes(order.paymentStatus)) {
    await refundPaymentForCancelledOrder(order, { orderId: rzpOrderId, paymentId: payment.id });
  } else if (event.event === "payment.captured" && order.paymentStatus !== "paid") {
    order.paymentStatus = "paid";
    if (order.status === "pending") order.status = "confirmed";
    order.razorpay.paymentId = payment.id;
    order.history.push({ status: order.status, note: `Payment captured via webhook (${payment.id})` });
    await order.save();
    await finalizeOrderStock(order._id);
    invalidate("products");
  } else if (event.event === "payment.failed" && order.paymentStatus === "pending") {
    order.paymentStatus = "failed";
    order.history.push({ status: order.status, note: `Payment failed: ${payment.error_description || ""}` });
    await order.save();
  } else if (event.event === "refund.processed") {
    order.paymentStatus = "refunded";
    order.history.push({ status: order.status, note: "Refund processed" });
    await order.save();
  }
  return Response.json({ ok: true });
}
