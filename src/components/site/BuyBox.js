"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, Heart, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Truck, Zap } from "lucide-react";
import { useStore } from "./StoreProvider";
import { discountPercent, formatPrice, priceRange, sellingPrice, variantPricing } from "@/lib/utils";

export default function BuyBox({ product, shipping, codEnabled = true }) {
  const { addToCart, toggleWishlist, inWishlist, ready } = useStore();
  const router = useRouter();
  const variants = product.variants || [];
  const [variantId, setVariantId] = useState(variants.length === 1 ? variants[0]._id : "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  const variant = variants.find((v) => v._id === variantId);
  const pricing = variantPricing(product, variant);
  const price = sellingPrice(pricing);
  const off = discountPercent(pricing);
  const range = priceRange(product);
  const stock = variant ? variant.stock : product.stock;
  const out = product.trackStock && (variants.length ? variant && stock <= 0 : stock <= 0);
  const image = variant?.image || product.images?.[0]?.url;
  const showRange = variants.length && !variant && range.min !== range.max;

  function add(buyNow) {
    if (variants.length && !variant) {
      setError(`Please select ${product.optionName || "an option"}`);
      document.getElementById("variant-picker")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setError("");
    addToCart(
      {
        productId: product._id,
        variantId: variant?._id || "",
        name: product.name,
        slug: product.slug,
        image,
        variantLabel: variant ? `${product.optionName ? product.optionName + ": " : ""}${variant.label}` : "",
        price,
        mrp: pricing.price,
      },
      qty,
      { open: !buyNow }
    );
    if (buyNow) router.push("/checkout");
  }

  const wished = ready && inWishlist(product._id);
  const priceEl = showRange ? (
    <span className="text-[28px] font-bold text-pink">
      {formatPrice(range.min)} – {formatPrice(range.max)}
    </span>
  ) : (
    <>
      <span className="text-[28px] font-bold text-pink">{formatPrice(variants.length && !variant ? range.min : price)}</span>
      {off > 0 && (
        <>
          <del className="text-lg text-muted">{formatPrice(pricing.price)}</del>
          <span className="bg-pink-soft px-2.5 py-1 text-xs font-bold text-pink">SAVE {off}%</span>
        </>
      )}
    </>
  );

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-3">{priceEl}</div>
      <p className="mt-1 text-xs text-muted">Inclusive of all taxes</p>

      {variants.length > 0 && (
        <div id="variant-picker" className="mt-7">
          <p className="mb-3 text-sm font-semibold text-ink">
            {product.optionName || "Option"}: <span className="font-normal text-muted">{variant?.label || "Please choose"}</span>
          </p>
          <div className="flex flex-wrap gap-2.5">
            {variants.map((v) => {
              const vOut = product.trackStock && v.stock <= 0;
              const vPrice = sellingPrice(variantPricing(product, v));
              return (
                <button
                  key={v._id}
                  disabled={vOut}
                  onClick={() => {
                    setVariantId(v._id);
                    setError("");
                  }}
                  className={`min-w-[96px] border px-4 py-2.5 text-left text-sm transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${
                    v._id === variantId ? "border-blue bg-blue text-white" : "border-[#ddd] bg-white text-ink hover:border-pink"
                  }`}
                >
                  <span className="block font-semibold">{v.label}</span>
                  <span className={`text-xs ${v._id === variantId ? "text-white/80" : "text-muted"}`}>{formatPrice(vPrice)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {product.trackStock && (!variants.length || variant) && (
        <p className={`mt-5 flex items-center gap-2 text-sm font-semibold ${out ? "text-red-500" : stock <= 5 ? "text-orange-500" : "text-green-600"}`}>
          <span className={`h-2 w-2 rounded-full ${out ? "bg-red-500" : stock <= 5 ? "bg-orange-500" : "bg-green-600"}`} />
          {out ? "Out of stock" : stock <= 5 ? `Hurry! Only ${stock} left` : "In stock, ready to ship"}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-stretch gap-3">
        <div className="flex items-center border border-[#ddd] bg-white">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-3.5 hover:text-pink sm:px-4" aria-label="Decrease quantity">
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center font-bold" aria-live="polite">
            {qty}
          </span>
          <button onClick={() => setQty((q) => Math.min(99, q + 1))} className="px-3 py-3.5 hover:text-pink sm:px-4" aria-label="Increase quantity">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button disabled={out} onClick={() => add(false)} className="lb-btn-blue min-w-0 flex-1 !px-4 !py-3.5 whitespace-nowrap not-italic sm:flex-none sm:!px-8">
          <ShoppingBag className="h-4 w-4" /> Add to Cart
        </button>
        <button
          onClick={() => toggleWishlist({ productId: product._id, name: product.name, slug: product.slug, image: product.images?.[0]?.url, price: range.min })}
          className={`grid w-[54px] place-items-center border transition ${wished ? "border-pink bg-pink text-white" : "border-[#ddd] bg-white hover:border-pink hover:text-pink"}`}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`h-5 w-5 ${wished ? "fill-current" : ""}`} />
        </button>
      </div>
      <button disabled={out} onClick={() => add(true)} className="lb-btn-pink mt-3 w-full !py-3.5 not-italic">
        <Zap className="h-4 w-4" /> Buy It Now
      </button>
      {error && <p className="mt-3 text-sm font-semibold text-red-500">{error}</p>}

      <div className="mt-7 grid grid-cols-2 gap-px overflow-hidden border border-[#e8e8e8] bg-[#e8e8e8] text-[13px]">
        {[
          [Truck, shipping?.freeAbove ? `Free shipping above ${formatPrice(shipping.freeAbove)}` : "Fast delivery across India"],
          [ShieldCheck, codEnabled ? "Secure payments · COD available" : "100% secure payments"],
          [RotateCcw, "Easy support on damaged items"],
          [BadgeCheck, "Quality checked before dispatch"],
        ].map(([Icon, text]) => (
          <p key={text} className="flex items-center gap-3 bg-white p-4">
            <Icon className="h-5 w-5 shrink-0 text-pink" /> {text}
          </p>
        ))}
      </div>

      {/* Sticky mobile purchase bar */}
      <div id="mobile-buybar" className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-[#e5e5e5] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{product.name}</p>
          <p className="text-[17px] font-bold text-pink">{formatPrice(variants.length && !variant ? range.min : price)}</p>
        </div>
        <button disabled={out} onClick={() => add(false)} className="flex items-center gap-2 bg-blue px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
          <ShoppingBag className="h-4 w-4" /> {out ? "Sold out" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
