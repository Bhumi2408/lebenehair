import { Order } from "@/lib/models";
import { getSession } from "@/lib/auth";
import { bad, handleError, json } from "@/lib/api";
import { findCustomerOrder, publicOrder } from "@/lib/orders";
import { saveReturnMedia } from "@/lib/storage";
import { adminNotifyEmail, escapeHtml, sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { RETURN_KINDS, RETURN_WINDOW_DAYS, canRequestReturn, formatDate, returnDeadline } from "@/lib/utils";

const MAX_FILES = 6;
const MAX_TOTAL = 120 * 1024 * 1024;

/**
 * Customer raises a return / refund request (multipart form) within 7 days of delivery.
 * Fields: orderNumber, kind ("return" | "refund"), reason, details, files[] (photos / videos),
 * plus contact or token for guests. Nothing is refunded until an admin approves the request.
 */
export async function POST(request) {
  try {
    if (!rateLimit(`order-return:${clientIp(request)}`, { limit: 10, windowMs: 15 * 60 * 1000 }).ok)
      return bad("Too many attempts. Please try again in a few minutes.", 429);

    const form = await request.formData();
    const get = (k) => String(form.get(k) || "").trim();
    const kind = get("kind");
    const reason = get("reason").slice(0, 200);
    const details = get("details").slice(0, 2000);
    const files = form.getAll("files").filter((f) => typeof f === "object" && f.size);

    if (!RETURN_KINDS[kind]) return bad("Please choose Return or Refund.");
    if (!reason) return bad("Please select a reason.");
    if (!files.length) return bad("Please add at least one photo or video of the product.");
    if (files.length > MAX_FILES) return bad(`You can attach up to ${MAX_FILES} files.`);
    if (files.reduce((s, f) => s + f.size, 0) > MAX_TOTAL) return bad("Files are too large in total (max 120MB).");

    const session = await getSession();
    const order = await findCustomerOrder({ orderNumber: get("orderNumber"), contact: get("contact"), token: get("token") }, session);
    if (!order) return bad("Order not found or the details do not match.", 404);

    if (!canRequestReturn(order)) {
      const prev = order.returnRequest?.status;
      if (prev === "pending") return bad("A request for this order is already under review.");
      if (prev === "approved") return bad("A request for this order has already been approved. Only one request is allowed per order.");
      if (prev === "rejected") return bad("A request for this order was already reviewed and rejected. Only one request is allowed per order.");
      if (order.status !== "delivered") return bad("A return or refund can be requested only after the order is delivered.");
      return bad(`The ${RETURN_WINDOW_DAYS}-day return window for this order closed on ${formatDate(returnDeadline(order))}.`);
    }

    const media = [];
    for (const f of files) media.push(await saveReturnMedia(f));

    const now = new Date();
    const updated = await Order.findOneAndUpdate(
      {
        _id: order._id,
        status: "delivered",
        returnRequest: null, // only one request per order, ever
      },
      {
        $set: { returnRequest: { kind, reason, details, media, status: "pending", requestedAt: now } },
        $push: {
          history: { status: "delivered", note: `${RETURN_KINDS[kind]} requested by customer – ${reason}`, at: now },
        },
      },
      { returnDocument: "after", runValidators: true }
    ).lean();
    if (!updated) return bad("A request for this order is already under review.", 409);

    notifyAdmin(updated, request);
    return json({ order: publicOrder(updated) }, 201);
  } catch (e) {
    return handleError(e);
  }
}

async function notifyAdmin(o, request) {
  try {
    const adminTo = await adminNotifyEmail();
    if (!adminTo) return;
    const r = o.returnRequest;
    const origin = new URL(request.url).origin;
    sendMail({
      to: adminTo,
      subject: `${RETURN_KINDS[r.kind]} request for order #${o.orderNumber}`,
      html: `<p><b>${escapeHtml(o.customer?.name || "A customer")}</b> requested a <b>${RETURN_KINDS[r.kind].toLowerCase()}</b> for order <b>#${o.orderNumber}</b>.</p>
<p>Reason: ${escapeHtml(r.reason)}</p>${r.details ? `<p>${escapeHtml(r.details)}</p>` : ""}
<p>${r.media.length} photo/video attached. <a href="${origin}/admin/orders/${o._id}">Review it in the admin panel →</a></p>`,
    });
  } catch (e) {
    console.error("[mail]", e);
  }
}
