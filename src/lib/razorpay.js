import "server-only";
import crypto from "node:crypto";
import { dbConnect } from "./db";
import { Setting } from "./models";

/** Razorpay credentials: admin settings take priority, then environment variables. */
export async function getRazorpayConfig() {
  await dbConnect();
  const doc = await Setting.findOne({ key: "payment" }).lean();
  const v = doc?.value || {};
  return {
    enabled: v.razorpayEnabled !== false,
    keyId: v.razorpayKeyId || process.env.RAZORPAY_KEY_ID || "",
    keySecret: v.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || "",
    webhookSecret: v.razorpayWebhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET || "",
    codEnabled: v.codEnabled !== false,
    codCharge: Number(v.codCharge || 0),
    codMaxOrder: Number(v.codMaxOrder || 0),
  };
}

async function rzpFetch(path, { method = "GET", body } = {}, cfg) {
  const auth = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64");
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.description || `Razorpay error (${res.status})`);
  }
  return data;
}

export async function createRazorpayOrder({ amount, receipt, notes }, cfg) {
  return rzpFetch(
    "/orders",
    {
      method: "POST",
      body: { amount: Math.round(amount * 100), currency: "INR", receipt, notes },
    },
    cfg
  );
}

export async function refundRazorpayPayment(paymentId, amount, cfg) {
  return rzpFetch(
    `/payments/${paymentId}/refund`,
    { method: "POST", body: amount ? { amount: Math.round(amount * 100) } : {} },
    cfg
  );
}

export function verifyPaymentSignature({ orderId, paymentId, signature }, keySecret) {
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return safeEqual(expected, signature);
}

export function verifyWebhookSignature(rawBody, signature, webhookSecret) {
  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}

function safeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
