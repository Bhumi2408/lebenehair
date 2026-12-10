"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { CheckCircle2, Info, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatPrice } from "@/lib/utils";

export default function StoreUI({ freeAbove = 0 }) {
  const { cart, cartOpen, setCartOpen, updateQty, removeFromCart, subtotal, toast } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  const remaining = freeAbove ? Math.max(freeAbove - subtotal, 0) : 0;
  const progress = freeAbove ? Math.min((subtotal / freeAbove) * 100, 100) : 100;

  return (
    <>
      <div
        className={`fixed inset-0 z-[55] bg-black/50 transition-opacity ${cartOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setCartOpen(false)}
      />
      <aside
        className={`fixed inset-y-0 right-0 z-[56] flex w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          cartOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Shopping cart"
        aria-hidden={!cartOpen}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-serif text-2xl font-bold text-ink">Your Bag</h2>
          <button onClick={() => setCartOpen(false)} className="rounded-full p-2 hover:bg-cream" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {freeAbove > 0 && cart.length > 0 && (
          <div className="border-b border-line bg-pink-soft/60 px-6 py-3 text-sm">
            {remaining > 0 ? (
              <p>
                Add <b className="text-pink">{formatPrice(remaining)}</b> more for <b>FREE shipping</b>
              </p>
            ) : (
              <p className="font-semibold text-navy">🎉 You&apos;ve unlocked FREE shipping!</p>
            )}
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-pink transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full bg-pink-soft text-pink">
                <ShoppingBag className="h-9 w-9" />
              </span>
              <p className="mt-4 font-serif text-xl font-bold text-ink">Your bag is empty</p>
              <p className="mt-1 text-sm text-muted">Find something you&apos;ll love.</p>
              <Link href="/shop" onClick={() => setCartOpen(false)} className="btn-primary mt-6">
                Start Shopping
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {cart.map((i) => (
                <li key={i.key} className="flex gap-4 py-4">
                  <Link
                    href={`/product/${i.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-cream"
                  >
                    {i.image && <Image src={i.image} alt={i.name} fill sizes="80px" className="object-cover" />}
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <Link
                      href={`/product/${i.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="line-clamp-2 font-semibold text-navy hover:text-pink"
                    >
                      {i.name}
                    </Link>
                    {i.variantLabel && <span className="text-xs text-muted">{i.variantLabel}</span>}
                    <span className="mt-1 text-sm font-semibold text-pink">{formatPrice(i.price)}</span>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-line">
                        <button onClick={() => updateQty(i.key, i.qty - 1)} className="p-2 hover:text-pink" aria-label="Decrease">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                        <button onClick={() => updateQty(i.key, i.qty + 1)} className="p-2 hover:text-pink" aria-label="Increase">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button onClick={() => removeFromCart(i.key)} className="p-2 text-muted hover:text-red-500" aria-label="Remove">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-line px-6 py-5">
            <div className="mb-4 flex items-center justify-between text-lg">
              <span className="font-semibold">Subtotal</span>
              <span className="font-bold text-navy">{formatPrice(subtotal)}</span>
            </div>
            <p className="mb-4 text-xs text-muted">Shipping & discounts calculated at checkout.</p>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={() => setCartOpen(false)} className="btn-outline">
                View Cart
              </Link>
              <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn-pink">
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>

      {/* Toast */}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] -translate-x-1/2">
        {toast && (
          <div
            key={toast.id}
            className="animate-fade-up flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-2xl"
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-pink" />
            ) : (
              <Info className="h-4 w-4 text-pink" />
            )}
            {toast.message}
          </div>
        )}
      </div>
    </>
  );
}
