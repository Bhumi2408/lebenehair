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
