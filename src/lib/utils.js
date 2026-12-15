// Helpers safe to use on both server and client.

export function slugify(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function formatPrice(n) {
  const v = Number(n || 0);
  return "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPriceShort(n) {
  const v = Number(n || 0);
  return "₹" + v.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

/** Price actually charged for a product or variant. */
export function sellingPrice(item) {
  if (!item) return 0;
  const p = Number(item.price || 0);
  const s = Number(item.salePrice || 0);
  return s > 0 && s < p ? s : p;
}

export function discountPercent(item) {
  const p = Number(item?.price || 0);
  const s = sellingPrice(item);
  if (!p || s >= p) return 0;
  return Math.round(((p - s) / p) * 100);
}

/** {price, salePrice} for a product + optional variant (variant values override). */
export function variantPricing(product, variant) {
  if (!variant) return { price: Number(product?.price || 0), salePrice: Number(product?.salePrice || 0) };
  if (variant.price) return { price: Number(variant.price), salePrice: Number(variant.salePrice || 0) };
  return {
    price: Number(product?.price || 0),
    salePrice: Number(variant.salePrice || product?.salePrice || 0),
  };
}

/** Price range across variants (or the product itself). */
export function priceRange(product) {
  const vs = product?.variants || [];
  if (!vs.length) return { min: sellingPrice(product), max: sellingPrice(product) };
  const prices = vs.map((v) => sellingPrice(variantPricing(product, v)));
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function isPlainObject(v) {
  return v && typeof v === "object" && !Array.isArray(v);
}

/** Deep merge: arrays from `override` replace arrays in `base`. */
export function deepMerge(base, override) {
  if (!isPlainObject(base)) return override === undefined ? base : override;
  const out = { ...base };
  if (!isPlainObject(override)) return out;
  for (const [k, v] of Object.entries(override)) {
    if (v === undefined || v === null) continue;
    out[k] = isPlainObject(v) && isPlainObject(base[k]) ? deepMerge(base[k], v) : v;
  }
  return out;
}

export function stripHtml(html = "") {
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncate(str = "", n = 160) {
  const s = String(str);
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
}

export function formatDate(d, opts = { day: "numeric", month: "short", year: "numeric" }) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-IN", opts);
}

export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function productImage(product, i = 0) {
  return product?.images?.[i]?.url || "/c1-1.jpg";
}

export function readingTime(html = "") {
  const words = stripHtml(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Very small sanitizer for admin-authored HTML: strips scripts & inline handlers. */
export function sanitizeHtml(html = "") {
  return String(html)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

/**
 * An order only counts as "placed" once it is Cash on Delivery or its online payment went through
 * (paid, or paid and later refunded). Online orders whose payment is still pending / failed –
 * the customer closed the payment window – stay out of order lists, counts and tracking.
 * They are kept in the database: if Razorpay confirms the payment later (webhook) they appear.
 */
export const PLACED_ORDER_FILTER = {
  $or: [{ paymentMethod: { $ne: "razorpay" } }, { paymentStatus: { $in: ["paid", "refunded"] } }],
};

/** Mongo filter for the opposite: online orders that were never paid. */
export const UNPAID_ONLINE_FILTER = { paymentMethod: "razorpay", paymentStatus: { $in: ["pending", "failed"] } };

/** Same rule as PLACED_ORDER_FILTER, for an order object. */
export function isPlacedOrder(order) {
  return order?.paymentMethod !== "razorpay" || ["paid", "refunded"].includes(order?.paymentStatus);
}

/** Combines filters with $and (so several $or clauses don't overwrite each other). */
export function placedOrders(filter = {}) {
  return { $and: [PLACED_ORDER_FILTER, filter] };
}

/* ---------------- Cancellation & returns ---------------- */

/** Customers can cancel an order themselves until it is shipped. */
export const CANCELLABLE_STATUSES = ["pending", "confirmed", "processing"];

/** Days after delivery during which a return / refund can be requested. */
export const RETURN_WINDOW_DAYS = 7;

export const RETURN_KINDS = {
  return: "Return",
  refund: "Refund",
};

export const CANCEL_REASONS = [
  "Ordered by mistake",
  "Want to change size / colour",
  "Found a better price elsewhere",
  "Delivery is taking too long",
  "Other",
];

export const RETURN_REASONS = [
  "Damaged / defective product",
  "Wrong item received",
  "Item missing from the package",
  "Product not as described",
  "Quality not as expected",
  "Other",
];

/** When the order was delivered (falls back to the timeline for older orders). */
export function deliveredDate(order) {
  if (!order) return null;
  if (order.deliveredAt) return new Date(order.deliveredAt);
  const h = [...(order.history || [])].reverse().find((x) => x.status === "delivered");
  if (h?.at) return new Date(h.at);
  return order.status === "delivered" && order.updatedAt ? new Date(order.updatedAt) : null;
}

/** Last moment a return / refund may be requested, or null if not delivered yet. */
export function returnDeadline(order) {
  const d = deliveredDate(order);
  return d ? new Date(d.getTime() + RETURN_WINDOW_DAYS * 86400000) : null;
}

export function canCancelOrder(order) {
  return Boolean(order) && CANCELLABLE_STATUSES.includes(order.status);
}

/** Only one request per order: once it is submitted (and later approved or rejected) no new one is allowed. */
export function canRequestReturn(order, now = Date.now()) {
  if (!order || order.status !== "delivered") return false;
  if (order.returnRequest?.status) return false;
  const end = returnDeadline(order);
  return Boolean(end) && now <= end.getTime();
}

/* ---------------- Login messages ---------------- */

/** Messages for ?authError=… after "Continue with Google". */
export const AUTH_ERRORS = {
  google_unavailable: "Google login is not available right now.",
  google_cancelled: "Google sign-in was cancelled.",
  google_state: "Your Google sign-in session expired. Please try again.",
  google_failed: "Google sign-in failed. Please try again.",
  google_unverified: "Your Google email address is not verified.",
  blocked: "Your account has been blocked. Please contact support.",
  staff_password: "This is a staff account. Please log in with your email and password.",
};
