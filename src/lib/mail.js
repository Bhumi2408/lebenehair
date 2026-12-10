import "server-only";
import { formatPrice } from "./utils";

/**
 * Sends email via SMTP when SMTP_HOST is configured. Silently skips otherwise,
 * so the store works without email set up.
 */
export async function sendMail({ to, subject, html }) {
  if (!process.env.SMTP_HOST || !to) return false;
  try {
    const nodemailer = (await import("nodemailer")).default;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
    return true;
  } catch (e) {
    console.error("[mail] failed:", e.message);
    return false;
  }
}

export function orderEmailHtml(order, heading = "Thank you for your order!") {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #eee">${i.name}${
          i.variant ? ` <small>(${i.variant})</small>` : ""
        } × ${i.qty}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${formatPrice(
          i.total
        )}</td></tr>`
    )
    .join("");
  return `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222">
    <div style="background:#004996;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0">
      <h2 style="margin:0">${heading}</h2>
      <p style="margin:6px 0 0">Order #${order.orderNumber}</p>
    </div>
    <div style="border:1px solid #eee;border-top:0;padding:20px 24px;border-radius:0 0 12px 12px">
      <p>Hi ${order.customer?.name || ""},</p>
      <p>Order status: <b style="color:#e736a1;text-transform:capitalize">${order.status}</b> · Payment: <b>${
        order.paymentMethod === "cod" ? "Cash on Delivery" : "Online"
      } (${order.paymentStatus})</b></p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
        <tr><td style="padding:8px">Subtotal</td><td style="padding:8px;text-align:right">${formatPrice(order.subtotal)}</td></tr>
        ${order.discount ? `<tr><td style="padding:8px">Discount</td><td style="padding:8px;text-align:right">-${formatPrice(order.discount)}</td></tr>` : ""}
        <tr><td style="padding:8px">Shipping</td><td style="padding:8px;text-align:right">${formatPrice(order.shipping + (order.codCharge || 0))}</td></tr>
        <tr><td style="padding:8px;font-weight:bold">Total</td><td style="padding:8px;text-align:right;font-weight:bold">${formatPrice(order.total)}</td></tr>
      </table>
      ${order.trackingNumber ? `<p>Tracking: <b>${order.courier || ""} ${order.trackingNumber}</b></p>` : ""}
      <p style="color:#777;font-size:13px">Need help? Just reply to this email.</p>
    </div>
  </div>`;
}

/** Where admin notifications go: Settings → Shipping & Tax → notification email, else ADMIN_NOTIFY_EMAIL. */
export async function adminNotifyEmail() {
  try {
    const { dbConnect } = await import("./db");
    const { Setting } = await import("./models");
    await dbConnect();
    const doc = await Setting.findOne({ key: "shipping" }).lean();
    return doc?.value?.orderNotifyEmail || process.env.ADMIN_NOTIFY_EMAIL || "";
  } catch {
    return process.env.ADMIN_NOTIFY_EMAIL || "";
  }
}

export function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
