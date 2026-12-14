"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/components/site/StoreProvider";
import { useQuote } from "@/components/site/useQuote";
import { CouponBox, Totals } from "@/components/site/OrderSummary";
import { formatPrice } from "@/lib/utils";

export default function CartView() {
  const { cart, ready, updateQty, removeFromCart, syncPrices } = useStore();
  const [coupon, setCoupon] = useState("");
  const { quote, loading } = useQuote(ready ? cart : [], coupon);

  useEffect(() => {
    if (quote?.items) syncPrices(quote.items);
  }, [quote, syncPrices]);

  useEffect(() => {
    const saved = sessionStorage.getItem("lb_coupon");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setCoupon(saved);
  }, []);
  useEffect(() => {
    if (coupon) sessionStorage.setItem("lb_coupon", coupon);
    else sessionStorage.removeItem("lb_coupon");
  }, [coupon]);

  if (!ready) return <div className="container-x min-h-[40vh] py-16" />;

  if (!cart.length)
    return (
      <div className="container-x flex flex-col items-center py-24 text-center">
        <span className="grid h-24 w-24 place-items-center rounded-full bg-pink-soft text-pink">
          <ShoppingBag className="h-10 w-10" />
        </span>
        <h2 className="mt-6 font-serif text-3xl font-bold text-ink">Your cart is currently empty</h2>
        <Link href="/shop" className="btn-primary mt-8">
          Return to Shop
        </Link>
      </div>
    );

  return (
    <div className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_400px]">
      <div>
        <div className="hidden grid-cols-[1fr_140px_120px_40px] gap-4 border-b border-line pb-3 text-sm font-bold tracking-wider text-muted uppercase md:grid">
          <span>Product</span>
          <span>Quantity</span>
          <span className="text-right">Total</span>
          <span />
        </div>
        <ul className="divide-y divide-line">
          {cart.map((i) => (
            <li key={i.key} className="grid grid-cols-[80px_1fr] gap-4 py-6 md:grid-cols-[1fr_140px_120px_40px] md:items-center">
              <div className="col-span-2 flex items-center gap-4 md:col-span-1">
                <Link href={`/product/${i.slug}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-cream">
                  {i.image && <Image src={i.image} alt={i.name} fill sizes="80px" className="object-cover" />}
                </Link>
                <div>
                  <Link href={`/product/${i.slug}`} className="font-semibold text-navy hover:text-pink">
                    {i.name}
                  </Link>
                  {i.variantLabel && <p className="text-sm text-muted">{i.variantLabel}</p>}
                  <p className="text-sm font-semibold text-pink">{formatPrice(i.price)}</p>
                </div>
              </div>
              <div className="flex w-fit items-center rounded-full border border-line">
                <button onClick={() => updateQty(i.key, i.qty - 1)} className="p-2.5 hover:text-pink" aria-label="Decrease">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center font-semibold">{i.qty}</span>
                <button onClick={() => updateQty(i.key, i.qty + 1)} className="p-2.5 hover:text-pink" aria-label="Increase">
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <span className="text-right font-bold text-ink">{formatPrice(i.price * i.qty)}</span>
              <button onClick={() => removeFromCart(i.key)} className="justify-self-end p-2 text-muted hover:text-red-500" aria-label="Remove">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        {quote?.problems?.length > 0 && (
          <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-600">{quote.problems.join(" ")}</div>
        )}
        <Link href="/shop" className="btn-outline mt-6">
          ← Continue Shopping
        </Link>
      </div>

      <aside className="h-fit space-y-6 rounded-3xl bg-cream p-7 lg:sticky lg:top-28">
        <h2 className="font-serif text-2xl font-bold text-ink">Cart Totals</h2>
        <CouponBox applied={quote?.couponApplied} error={quote?.couponError} note={quote?.couponNote} onApply={setCoupon} onRemove={() => setCoupon("")} />
        <Totals quote={quote} loading={loading} />
        <Link href="/checkout" className="btn-pink w-full">
          Proceed to Checkout
        </Link>
        <p className="flex items-center justify-center gap-2 text-xs text-muted">
          <ShieldCheck className="h-4 w-4 text-green-600" /> 100% secure checkout with Razorpay
        </p>
      </aside>
    </div>
  );
}
