import { dbConnect, toPlain } from "@/lib/db";
import { Order } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import { bad, handleError, invalidate, isId, json } from "@/lib/api";
import { finalizeOrderStock, restoreOrderStock } from "@/lib/orders";
import { getRazorpayConfig, refundRazorpayPayment } from "@/lib/razorpay";
import { orderEmailHtml, sendMail } from "@/lib/mail";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/utils";

export async function GET(_req, { params }) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { id } = await params;
  if (!isId(id)) return bad("Invalid id", 404);
  await dbConnect();
  const item = await Order.findById(id).populate("user", "name email phone").lean();
  if (!item) return bad("Not found", 404);
  return json({ item: toPlain(item) });
}

export async function PUT(request, { params }) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    if (!isId(id)) return bad("Invalid id", 404);
    const body = await request.json();
    await dbConnect();
    const order = await Order.findById(id);
    if (!order) return bad("Not found", 404);

    const prevStatus = order.status;
    const notes = [];

    if (body.refund) {
      if (order.paymentMethod !== "razorpay" || order.paymentStatus !== "paid" || !order.razorpay?.paymentId)
        return bad("Only paid online orders can be refunded");
      const cfg = await getRazorpayConfig();
      await refundRazorpayPayment(order.razorpay.paymentId, Number(body.refundAmount) || undefined, cfg);
      order.paymentStatus = "refunded";
      notes.push(`Refund initiated${body.refundAmount ? ` (₹${body.refundAmount})` : ""}`);
    }

    if (body.status && ORDER_STATUSES.includes(body.status) && body.status !== order.status) {
      order.status = body.status;
    }
    if (body.paymentStatus && PAYMENT_STATUSES.includes(body.paymentStatus) && body.paymentStatus !== order.paymentStatus) {
      notes.push(`Payment marked ${body.paymentStatus}`);
      order.paymentStatus = body.paymentStatus;
    }
    for (const k of ["courier", "trackingNumber", "trackingUrl", "adminNotes"]) {
      if (body[k] !== undefined) order[k] = body[k];
    }
    if (body.shippingAddress) order.shippingAddress = { ...order.shippingAddress?.toObject?.(), ...body.shippingAddress };

    if (order.status !== prevStatus || notes.length || body.note) {
      order.history.push({
        status: order.status,
        note: [body.note, ...notes].filter(Boolean).join(" · ") || `Status changed to ${order.status}`,
      });
    }
    await order.save();

    // Stock bookkeeping
    if (["cancelled", "returned"].includes(order.status) && !["cancelled", "returned"].includes(prevStatus)) {
      await restoreOrderStock(order._id);
      invalidate("products");
    } else if (
      ["confirmed", "processing", "shipped", "delivered"].includes(order.status) &&
      !order.stockAdjusted
    ) {
      await finalizeOrderStock(order._id);
      invalidate("products");
    }

    if (body.notifyCustomer && order.status !== prevStatus) {
      const o = order.toObject();
      sendMail({
        to: o.customer.email,
        subject: `Your order #${o.orderNumber} is ${o.status} – Lebene`,
        html: orderEmailHtml(o, `Your order is ${o.status}`),
      });
    }
    return json({ item: toPlain(await Order.findById(id).lean()) });
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(_req, { params }) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { id } = await params;
  if (!isId(id)) return bad("Invalid id", 404);
  await dbConnect();
  await Order.findByIdAndDelete(id);
  return json({ ok: true });
}
