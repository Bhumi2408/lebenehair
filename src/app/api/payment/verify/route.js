import { dbConnect } from "@/lib/db";
import { Order } from "@/lib/models";
import { finalizeOrderStock, refundPaymentForCancelledOrder } from "@/lib/orders";
import { getRazorpayConfig, verifyPaymentSignature } from "@/lib/razorpay";
import { sendMail, orderEmailHtml, adminNotifyEmail } from "@/lib/mail";
import { bad, handleError, invalidate, isId, json } from "@/lib/api";

export async function POST(request) {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature, failed, reason } =
      await request.json();
    if (!isId(orderId)) return bad("Invalid order");
    await dbConnect();
    const order = await Order.findById(orderId);
    if (!order) return bad("Order not found", 404);

    if (failed) {
      if (order.paymentStatus !== "paid") {
        order.paymentStatus = "failed";
        order.history.push({ status: order.status, note: `Payment failed: ${reason || "cancelled"}` });
        await order.save();
      }
      return json({ ok: false });
    }

    const cfg = await getRazorpayConfig();
    if (order.razorpay?.orderId !== razorpay_order_id) return bad("Order mismatch");
    const valid = verifyPaymentSignature(
      { orderId: razorpay_order_id, paymentId: razorpay_payment_id, signature: razorpay_signature },
      cfg.keySecret
    );
    if (!valid) return bad("Payment verification failed. If money was deducted, it will be refunded.");

    if (order.status === "cancelled" && !["paid", "refunded"].includes(order.paymentStatus)) {
      await refundPaymentForCancelledOrder(order, {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
      });
      return bad("This order was cancelled before the payment completed, so the amount is being refunded to you.", 409);
    }

    if (order.paymentStatus !== "paid") {
      order.paymentStatus = "paid";
      order.status = "confirmed";
      order.razorpay = { orderId: razorpay_order_id, paymentId: razorpay_payment_id, signature: razorpay_signature };
      order.history.push({ status: "confirmed", note: `Payment received (${razorpay_payment_id})` });
      await order.save();
      await finalizeOrderStock(order._id);
      invalidate("products");
      const o = order.toObject();
      sendMail({ to: o.customer.email, subject: `Order #${o.orderNumber} confirmed – Lebene`, html: orderEmailHtml(o) });
      const adminTo = await adminNotifyEmail();
      if (adminTo)
        sendMail({
          to: adminTo,
          subject: `New paid order #${o.orderNumber} (₹${o.total})`,
          html: orderEmailHtml(o, "New order received"),
        });
    }
    return json({ ok: true, orderNumber: order.orderNumber, token: order.accessToken });
  } catch (e) {
    return handleError(e);
  }
}
