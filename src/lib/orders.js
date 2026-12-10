import "server-only";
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

export async function applyCoupon(code, subtotal) {
  if (!code) return { discount: 0 };
  await dbConnect();
  const c = await Coupon.findOne({ code: String(code).toUpperCase().trim(), isActive: true }).lean();
  const now = new Date();
  if (!c) return { error: "Invalid coupon code" };
  if (c.startsAt && new Date(c.startsAt) > now) return { error: "This coupon is not active yet" };
  if (c.expiresAt && new Date(c.expiresAt) < now) return { error: "This coupon has expired" };
  if (c.usageLimit && c.usedCount >= c.usageLimit) return { error: "This coupon has reached its usage limit" };
  if (c.minOrder && subtotal < c.minOrder) return { error: `Minimum order of ₹${c.minOrder} required` };
  let discount = c.type === "percent" ? (subtotal * c.value) / 100 : c.value;
  if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
  discount = Math.min(Math.round(discount * 100) / 100, subtotal);
  return { discount, coupon: c };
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
