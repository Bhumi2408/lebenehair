import { dbConnect, toPlain } from "@/lib/db";
import { Order } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import { bad, handleError, invalidate, isId, json } from "@/lib/api";
import { finalizeOrderStock, isOnlinePaid, restoreOrderStock } from "@/lib/orders";
import { getRazorpayConfig, refundRazorpayPayment } from "@/lib/razorpay";
import { escapeHtml, orderEmailHtml, sendMail } from "@/lib/mail";
import { ORDER_STATUSES, PAYMENT_STATUSES, RETURN_KINDS, formatPrice } from "@/lib/utils";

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
    let decision = null;

    if (body.refund) {
      if (!isOnlinePaid(order)) return bad("Only paid online orders can be refunded");
      const cfg = await getRazorpayConfig();
      await refundRazorpayPayment(order.razorpay.paymentId, Number(body.refundAmount) || undefined, cfg);
      order.paymentStatus = "refunded";
      notes.push(`Refund initiated${body.refundAmount ? ` (₹${body.refundAmount})` : ""}`);
    }

    // Approve / reject a customer's return or refund request.
    if (body.returnDecision) {
      const d = body.returnDecision;
      const rr = order.returnRequest;
      if (!rr || rr.status !== "pending") return bad("There is no pending return / refund request on this order.");
      const label = RETURN_KINDS[rr.kind] || "Return";
      const note = String(d.note || "").trim().slice(0, 1000);

      if (d.action === "reject") {
        rr.status = "rejected";
        notes.push(`${label} request rejected${note ? ` – ${note}` : ""}`);
      } else if (d.action === "approve") {
        const amount = Number(d.refundAmount) || 0;
        if (amount < 0 || amount > order.total) return bad(`Refund amount must be between ₹1 and ${formatPrice(order.total)}.`);
        if (d.refund) {
          if (isOnlinePaid(order)) {
            const cfg = await getRazorpayConfig();
            await refundRazorpayPayment(order.razorpay.paymentId, amount || undefined, cfg);
            notes.push(`Refund of ${formatPrice(amount || order.total)} initiated via Razorpay`);
          } else {
            notes.push(`Refund of ${formatPrice(amount || order.total)} marked as paid manually`);
          }
          order.paymentStatus = "refunded";
          rr.refundAmount = amount || order.total;
        }
        rr.status = "approved";
        if (rr.kind === "return") order.status = "returned";
        notes.unshift(`${label} request approved${note ? ` – ${note}` : ""}`);
      } else {
        return bad("Invalid action");
      }
      rr.adminNote = note;
      rr.resolvedAt = new Date();
      decision = rr.status;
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

    if (order.status !== prevStatus) {
      // The 7-day return window starts from the delivery date.
      if (order.status === "delivered") order.deliveredAt = new Date();
      if (order.status === "cancelled" && !order.cancellation?.by)
        order.cancellation = { by: "admin", reason: String(body.note || "Cancelled by the store").slice(0, 500), at: new Date() };
    }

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

    const o = order.toObject();
    if (decision) {
      const rr = o.returnRequest;
      const label = RETURN_KINDS[rr.kind] || "Return";
      sendMail({
        to: o.customer?.email,
        subject: `Your ${label.toLowerCase()} request for order #${o.orderNumber} was ${decision} – Lebene`,
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222">
<h2 style="color:#004996">${label} request ${decision}</h2>
<p>Hi ${escapeHtml(o.customer?.name || "")},</p>
<p>Your ${label.toLowerCase()} request for order <b>#${o.orderNumber}</b> has been <b>${decision}</b>.</p>
${rr.adminNote ? `<p>Message from our team: ${escapeHtml(rr.adminNote)}</p>` : ""}
${rr.refundAmount ? `<p>Refund amount: <b>${formatPrice(rr.refundAmount)}</b>. It usually reaches your account in 5–7 working days.</p>` : ""}
<p style="color:#777;font-size:13px">Need help? Just reply to this email.</p></div>`,
      });
    } else if (body.notifyCustomer && order.status !== prevStatus) {
      sendMail({
        to: o.customer.email,
        subject: `Your order #${o.orderNumber} is ${o.status} – Lebene`,
        html: orderEmailHtml(o, `Your order is ${o.status}`),
      });
    }
    return json({ item: toPlain(await Order.findById(id).populate("user", "name email phone").lean()) });
  } catch (e) {
    return handleError(e);
  }
}

// Orders are financial records, so they cannot be deleted from the admin panel.
// Cancel the order instead (this also restores stock).
