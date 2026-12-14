"use client";

import { useEffect, useState } from "react";

/**
 * Server-side price check for the cart (prices, coupon, shipping, payment methods).
 * `contact` = { email, phone } from the checkout form, so first-order / once-per-customer
 * coupons can be checked for guests too.
 */
export function useQuote(cart, couponCode, paymentMethod = "razorpay", contact = {}) {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const email = contact.email || "";
  const phone = contact.phone || "";
  const key = JSON.stringify(cart.map((i) => [i.productId, i.variantId, i.qty])) + couponCode + paymentMethod + (couponCode ? email + phone : "");

  useEffect(() => {
    if (!cart.length) return;
    const ctrl = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show a spinner while the request is in flight
    setLoading(true);
    fetch("/api/checkout/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((i) => ({ productId: i.productId, variantId: i.variantId, qty: i.qty })),
        couponCode,
        paymentMethod,
        email: couponCode ? email : undefined,
        phone: couponCode ? phone : undefined,
      }),
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((d) => {
        setQuote(d);
        setLoading(false);
      })
      .catch(() => {});
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { quote: cart.length ? quote : null, loading: cart.length ? loading : false };
}
