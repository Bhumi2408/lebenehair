import { Order } from "@/lib/models";
import { getSession } from "@/lib/auth";
import { bad, handleError, invalidate, json } from "@/lib/api";
import { findCustomerOrder, isOnlinePaid, publicOrder, refundOnlinePayment, restoreOrderStock } from "@/lib/orders";
import { adminNotifyEmail, escapeHtml, orderEmailHtml, sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { CANCELLABLE_STATUSES } from "@/lib/utils";

/**
 * Customer cancels their own order. Allowed only until the order is shipped.
 * Body: { orderNumber, reason, contact?, token? } – contact/token are needed for guests.
 */
export async function POST(request) {
  try {
    if (!rateLimit(`order-cancel:${clientIp(request)}`, { limit: 15, windowMs: 15 * 60 * 1000 }).ok)
      return bad("Too many attempts. Please try again in a few minutes.", 429);

    const { orderNumber, contact, token, reason } = await request.json();
    const session = await getSession();
    const found = await findCustomerOrder({ orderNumber, contact, token }, session);
    if (!found) return bad("Order not found or the details do not match.", 404);

    if (!CANCELLABLE_STATUSES.includes(found.status)) {
      if (found.status === "cancelled") return bad("This order is already cancelled.");
      return bad("This order has already been shipped, so it can no longer be cancelled. You can request a return within 7 days of delivery.");
    }

    const why = String(reason || "").trim().slice(0, 500) || "No reason given";
    // Atomic: fails if the admin shipped the order a moment ago.
    const order = await Order.findOneAndUpdate(
      { _id: found._id, status: { $in: CANCELLABLE_STATUSES } },
      {
        $set: { status: "cancelled", cancellation: { by: "customer", reason: why, at: new Date() } },
        $push: { history: { status: "cancelled", note: `Cancelled by customer – ${why}`, at: new Date() } },
      },
      { returnDocument: "after" }
    );
    if (!order) return bad("This order can no longer be cancelled. Please refresh the page.", 409);

    await restoreOrderStock(order._id);
    invalidate("products");

    let refundNote = "";
    if (isOnlinePaid(order)) {
      const r = await refundOnlinePayment(order._id);
      refundNote = r.ok
        ? "Refund of the full amount initiated to the original payment method"
        : `Automatic refund failed (${r.error}) – please refund manually`;
      await Order.updateOne({ _id: order._id }, { $push: { history: { status: "cancelled", note: refundNote, at: new Date() } } });
    }

    const fresh = await Order.findById(order._id).lean();
    notify(fresh, why, refundNote);
    return json({ order: publicOrder(fresh), refunded: fresh.paymentStatus === "refunded" });
  } catch (e) {
    return handleError(e);
  }
}

async function notify(o, reason, refundNote) {
  try {
    sendMail({
      to: o.customer?.email,
      subject: `Order #${o.orderNumber} cancelled – Lebene`,
      html: orderEmailHtml(
        o,
        o.paymentStatus === "refunded" ? "Your order is cancelled & refund initiated" : "Your order has been cancelled"
      ),
    });
    const adminTo = await adminNotifyEmail();
    if (adminTo)
      sendMail({
        to: adminTo,
        subject: `Order #${o.orderNumber} cancelled by customer`,
        html: `<p>Order <b>#${o.orderNumber}</b> was cancelled by the customer.</p><p>Reason: ${escapeHtml(reason)}</p>${
          refundNote ? `<p>${escapeHtml(refundNote)}</p>` : ""
        }`,
      });
  } catch (e) {
    console.error("[mail]", e);
  }
}
