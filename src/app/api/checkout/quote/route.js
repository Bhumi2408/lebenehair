import { applyCoupon, computeTotals, getShippingSettings, priceCart } from "@/lib/orders";
import { getRazorpayConfig } from "@/lib/razorpay";
import { handleError, json } from "@/lib/api";

export async function POST(request) {
  try {
    const { items = [], couponCode, paymentMethod = "razorpay" } = await request.json();
    const [{ items: priced, subtotal, problems }, shippingSettings, pay] = await Promise.all([
      priceCart(items),
      getShippingSettings(),
      getRazorpayConfig(),
    ]);
    const c = await applyCoupon(couponCode, subtotal);
    const discount = c.error ? 0 : c.discount;
    const totals = computeTotals({
      subtotal,
      discount,
      shippingSettings,
      paymentMethod,
      codCharge: pay.codCharge,
    });
    return json({
      items: priced,
      subtotal,
      discount,
      couponError: couponCode ? c.error || null : null,
      couponApplied: couponCode && !c.error ? String(couponCode).toUpperCase() : null,
      problems,
      ...totals,
      freeAbove: Number(shippingSettings.freeAbove || 0),
      methods: {
        razorpay: pay.enabled && Boolean(pay.keyId && pay.keySecret),
        cod: pay.codEnabled && (!pay.codMaxOrder || subtotal <= pay.codMaxOrder),
      },
    });
  } catch (e) {
    return handleError(e);
  }
}
