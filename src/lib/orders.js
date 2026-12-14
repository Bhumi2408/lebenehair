import "server-only";
import mongoose from "mongoose";
import { dbConnect } from "./db";
import { Counter, Coupon, Order, Product, Setting } from "./models";
import { DEFAULT_SETTINGS } from "./defaults";
import { deepMerge, sellingPrice, variantPricing } from "./utils";

export async function getShippingSettings() {
  await dbConnect();
  const doc = await Setting.findOne({ key: "shipping" }).lean();
  return deepMerge(DEFAULT_SETTINGS.shipping, doc?.value || {});
}

/**
 * Re-prices a cart from the database (never trust client prices).
 * cartItems: [{ productId, variantId?, qty }]
 */
export async function priceCart(cartItems = []) {
  await dbConnect();
  const ids = [...new Set(cartItems.map((i) => i.productId))];
  const products = await Product.find({ _id: { $in: ids }, status: "published" }).lean();
  const map = Object.fromEntries(products.map((p) => [String(p._id), p]));
  const items = [];
  const problems = [];

  for (const ci of cartItems) {
    const p = map[ci.productId];
    const qty = Math.max(1, Math.min(Number(ci.qty) || 1, 99));
    if (!p) {
      problems.push(`A product in your cart is no longer available.`);
      continue;
    }
    let variant = null;
    if (p.variants?.length) {
      variant = p.variants.find((v) => String(v._id) === String(ci.variantId));
      if (!variant) {
        problems.push(`Please choose an option for ${p.name}.`);
        continue;
      }
    }
    const price = sellingPrice(variantPricing(p, variant));
    const stock = variant ? variant.stock : p.stock;
    if (p.trackStock && stock < qty) {
      problems.push(`Only ${Math.max(stock, 0)} left of ${p.name}${variant ? ` (${variant.label})` : ""}.`);
      continue;
    }
    items.push({
      product: p._id,
      name: p.name,
      slug: p.slug,
      image: variant?.image || p.images?.[0]?.url || "",
      variant: variant ? `${p.optionName ? p.optionName + ": " : ""}${variant.label}` : "",
      variantId: variant ? String(variant._id) : "",
      sku: variant?.sku || p.sku || "",
      price,
      qty,
      total: price * qty,
    });
  }
  const subtotal = items.reduce((s, i) => s + i.total, 0);
  return { items, subtotal, problems };
}

/**
 * Mongo filter for a customer's earlier real orders – matched by account, checkout email or phone.
 * Cancelled orders and unpaid (abandoned) online payments do not count.
 */
function pastOrdersFilter({ userId, email, phone } = {}) {
  const who = [];
  if (userId && mongoose.Types.ObjectId.isValid(String(userId))) who.push({ user: new mongoose.Types.ObjectId(String(userId)) });
  for (const e of [email].flat().filter(Boolean)) who.push({ "customer.email": String(e).toLowerCase().trim() });
  const digits = String(phone || "").replace(/\D/g, "").slice(-10);
  // Phones are stored as typed ("+91 98765 43210", "9876543210"…): match the last 10 digits.
  if (digits.length === 10) who.push({ "customer.phone": { $regex: `${digits.split("").join("\\D*")}$` } });
  if (!who.length) return null;
  return {
    $and: [
      { $or: who },
      { status: { $ne: "cancelled" } },
      { $or: [{ paymentMethod: "cod" }, { paymentStatus: { $in: ["paid", "refunded"] } }] },
    ],
  };
}

/**
 * Checks a coupon and works out the discount.
 * `customer` = { userId, email, phone } – needed for "first order only" / "once per customer" coupons.
 * Without it (a guest on the cart page) such a coupon is accepted provisionally with a `note`;
 * checkout always passes the customer, so the rule is enforced before an order is created.
 */
export async function applyCoupon(code, subtotal, customer = null) {
  if (!code) return { discount: 0 };
  await dbConnect();
  const c = await Coupon.findOne({ code: String(code).toUpperCase().trim(), isActive: true }).lean();
  const now = new Date();
  if (!c) return { error: "Invalid coupon code" };
  if (c.startsAt && new Date(c.startsAt) > now) return { error: "This coupon is not active yet" };
  if (c.expiresAt && new Date(c.expiresAt) < now) return { error: "This coupon has expired" };
  if (c.usageLimit && c.usedCount >= c.usageLimit) return { error: "This coupon has reached its usage limit" };
  if (c.minOrder && subtotal < c.minOrder) return { error: `Minimum order of ₹${c.minOrder} required` };

  let note;
  if (c.firstOrderOnly || c.oncePerCustomer) {
    const filter = pastOrdersFilter(customer || {});
    if (!filter) {
      note = c.firstOrderOnly
        ? "This coupon is valid on your first order only – we'll confirm at checkout."
        : "This coupon can be used once per customer – we'll confirm at checkout.";
    } else {
      if (c.firstOrderOnly && (await Order.exists(filter)))
        return { error: "Invalid coupon: this code is valid on your first order only." };
      if (c.oncePerCustomer && (await Order.exists({ $and: [...filter.$and, { couponCode: c.code }] })))
        return { error: "Invalid coupon: you have already used this code." };
    }
  }

  let discount = c.type === "percent" ? (subtotal * c.value) / 100 : c.value;
  if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
  discount = Math.min(Math.round(discount * 100) / 100, subtotal);
  return { discount, coupon: c, note };
}

export function computeTotals({ subtotal, discount = 0, shippingSettings, paymentMethod, codCharge = 0 }) {
  const afterDiscount = Math.max(subtotal - discount, 0);
  const free = shippingSettings.freeAbove && afterDiscount >= Number(shippingSettings.freeAbove);
  const shipping = subtotal === 0 || free ? 0 : Number(shippingSettings.flatRate || 0);
  const cod = paymentMethod === "cod" ? Number(codCharge || 0) : 0;
  const taxPct = Number(shippingSettings.taxPercent || 0);
  const tax = taxPct && !shippingSettings.taxInclusive ? Math.round(afterDiscount * taxPct) / 100 : 0;
  const total = Math.round((afterDiscount + shipping + cod + tax) * 100) / 100;
  return { shipping, codCharge: cod, tax, total };
}

export async function nextOrderNumber() {
  await dbConnect();
  const c = await Counter.findByIdAndUpdate(
    "order",
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true, setDefaultsOnInsert: true }
  );
  return `LB${10000 + c.seq}`;
}

/** Puts stock back when a confirmed order is cancelled/returned (idempotent). */
export async function restoreOrderStock(orderId) {
  const order = await Order.findOneAndUpdate(
    { _id: orderId, stockAdjusted: true },
    { $set: { stockAdjusted: false } },
    { returnDocument: "after" }
  ).lean();
  if (!order) return;
  for (const it of order.items) {
    const p = await Product.findById(it.product);
    if (!p) continue;
    p.salesCount = Math.max((p.salesCount || 0) - it.qty, 0);
    if (p.trackStock) {
      if (p.variants?.length) {
        const v = p.variants.find((x) => `${p.optionName ? p.optionName + ": " : ""}${x.label}` === it.variant);
        if (v) v.stock = (v.stock || 0) + it.qty;
      } else {
        p.stock = (p.stock || 0) + it.qty;
      }
    }
    await p.save();
  }
}

/** Decrements stock & bumps sales once an order is confirmed (idempotent). */
export async function finalizeOrderStock(orderId) {
  const order = await Order.findOneAndUpdate(
    { _id: orderId, stockAdjusted: false },
    { $set: { stockAdjusted: true } },
    { returnDocument: "after" }
  ).lean();
  if (!order) return;
  for (const it of order.items) {
    const p = await Product.findById(it.product);
    if (!p) continue;
    p.salesCount = (p.salesCount || 0) + it.qty;
    if (p.trackStock) {
      if (p.variants?.length) {
        const v = p.variants.find((x) => `${p.optionName ? p.optionName + ": " : ""}${x.label}` === it.variant);
        if (v) v.stock = Math.max((v.stock || 0) - it.qty, 0);
      } else {
        p.stock = Math.max((p.stock || 0) - it.qty, 0);
      }
    }
    await p.save();
  }
  if (order.couponCode) {
    await Coupon.updateOne({ code: order.couponCode }, { $inc: { usedCount: 1 } });
  }
}

/* ------------------------------------------------------------------ */
/* Customer self-service: cancellation & return / refund requests      */
/* ------------------------------------------------------------------ */

const normPhone = (v) => String(v || "").replace(/\D/g, "").slice(-10);

/** Same rules as Track Order: access token, checkout email or checkout phone. */
export function orderContactMatches(order, { contact, token } = {}) {
  if (!order) return false;
  if (token && order.accessToken && token === order.accessToken) return true;
  const c = String(contact || "").trim().toLowerCase();
  if (!c) return false;
  if (c === String(order.customer?.email || "").toLowerCase()) return true;
  const phone = normPhone(order.customer?.phone);
  return phone.length === 10 && normPhone(c) === phone;
}

/**
 * Loads (as a mongoose document) an order the visitor is allowed to manage:
 * the logged-in owner, or a guest who gives the access token / checkout email / phone.
 */
export async function findCustomerOrder({ orderNumber, contact, token }, session) {
  const num = String(orderNumber || "").trim().toUpperCase();
  if (!num) return null;
  await dbConnect();
  const order = await Order.findOne({ orderNumber: num });
  if (!order) return null;
  const owner =
    session &&
    ((order.user && String(order.user) === String(session.sub)) ||
      (session.email && String(session.email).toLowerCase() === String(order.customer?.email || "").toLowerCase()));
  return owner || orderContactMatches(order, { contact, token }) ? order : null;
}

/** Order data that is safe to show to the customer. */
export function publicOrder(order) {
  const o = JSON.parse(JSON.stringify(order?.toObject ? order.toObject() : order));
  if (!o) return o;
  delete o.razorpay;
  delete o.adminNotes;
  delete o.accessToken;
  delete o.user;
  delete o.stockAdjusted;
  return o;
}

export function isOnlinePaid(order) {
  return order?.paymentMethod === "razorpay" && order.paymentStatus === "paid" && Boolean(order.razorpay?.paymentId);
}

/**
 * Refunds a paid Razorpay order (full amount unless `amount` is given) and marks it refunded.
 * Never throws: returns { ok, error }.
 */
export async function refundOnlinePayment(orderId, amount) {
  try {
    const { getRazorpayConfig, refundRazorpayPayment } = await import("./razorpay");
    await dbConnect();
    const order = await Order.findById(orderId).lean();
    if (!isOnlinePaid(order)) return { ok: false, error: "Order is not a paid online order" };
    const cfg = await getRazorpayConfig();
    await refundRazorpayPayment(order.razorpay.paymentId, Number(amount) || undefined, cfg);
    await Order.updateOne({ _id: orderId }, { $set: { paymentStatus: "refunded" } });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e?.message || "Refund failed" };
  }
}

/**
 * A payment arrived for an order the customer had already cancelled (e.g. they cancelled
 * while the Razorpay window was still open): record it and refund it straight away.
 */
export async function refundPaymentForCancelledOrder(order, payment) {
  order.paymentStatus = "paid";
  order.razorpay = { ...(order.razorpay?.toObject?.() || order.razorpay || {}), ...payment };
  order.history.push({ status: "cancelled", note: `Payment received after the order was cancelled (${payment.paymentId})` });
  await order.save();
  const r = await refundOnlinePayment(order._id);
  await Order.updateOne(
    { _id: order._id },
    {
      $push: {
        history: {
          status: "cancelled",
          note: r.ok ? "Full refund initiated automatically" : `Automatic refund failed (${r.error}) – please refund manually`,
          at: new Date(),
        },
      },
    }
  );
  return r;
}
