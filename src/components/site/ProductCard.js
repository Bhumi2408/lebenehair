"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { useStore } from "./StoreProvider";
import Stars from "./Stars";
import { discountPercent, formatPrice, priceRange, sellingPrice } from "@/lib/utils";

export default function ProductCard({ product, priority = false }) {
  const { addToCart, toggleWishlist, inWishlist, ready } = useStore();
  const hasVariants = product.variants?.length > 0;
  const range = priceRange(product);
  const off = hasVariants ? 0 : discountPercent(product);
  const img1 = product.images?.[0]?.url || "/c1-1.jpg";
  const img2 = product.images?.[1]?.url;
  const outOfStock = product.trackStock && !hasVariants && product.stock <= 0;
  const wished = ready && inWishlist(product._id);
  const href = `/product/${product.slug}`;

  const wishItem = { productId: product._id, name: product.name, slug: product.slug, image: img1, price: range.min };

  function add() {
    addToCart(
      {
        productId: product._id,
        variantId: "",
        name: product.name,
        slug: product.slug,
        image: img1,
        variantLabel: "",
        price: sellingPrice(product),
        mrp: product.price,
      },
      1
    );
  }

  const actionCls =
    "flex w-full items-center justify-center gap-2 bg-blue py-3 text-[13px] font-semibold tracking-wide text-white uppercase transition-colors hover:bg-pink disabled:bg-neutral-400";

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#e9e9e9] bg-white transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-[0_22px_45px_-18px_rgba(0,73,150,0.35)]">
      <div className="relative aspect-square overflow-hidden bg-[#f6f6f6]">
        <Link href={href} aria-label={product.name} tabIndex={-1}>
          <Image
            src={img1}
            alt={product.images?.[0]?.alt || product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition duration-700 group-hover:scale-[1.06] ${img2 ? "group-hover:opacity-0" : ""}`}
          />
          {img2 && (
            <Image
              src={img2}
              alt={product.images?.[1]?.alt || ""}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition duration-700 group-hover:scale-[1.06] group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {off > 0 && <span className="bg-pink px-2.5 py-1 text-[11px] font-bold tracking-wide text-white">-{off}%</span>}
          {product.isNewArrival && <span className="bg-blue px-2.5 py-1 text-[11px] font-bold tracking-wide text-white">NEW</span>}
          {outOfStock && <span className="bg-ink px-2.5 py-1 text-[11px] font-bold tracking-wide text-white">SOLD OUT</span>}
        </div>

        <button
          onClick={() => toggleWishlist(wishItem)}
          className={`absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full shadow-md transition duration-300 ${
            wished ? "bg-pink text-white" : "bg-white text-ink hover:bg-pink hover:text-white lg:translate-x-12 lg:group-hover:translate-x-0"
          }`}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-current" : ""}`} />
        </button>

        {/* Desktop quick action slides up on hover */}
        <div className="absolute inset-x-0 bottom-0 hidden translate-y-full transition duration-300 group-hover:translate-y-0 lg:block">
          {hasVariants || outOfStock ? (
            <Link href={href} className={actionCls}>
              <SlidersHorizontal className="h-4 w-4" /> {outOfStock ? "View Details" : "Select Options"}
            </Link>
          ) : (
            <button onClick={add} className={actionCls}>
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 pt-4 pb-4 text-center">
        {product.category?.name && <span className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">{product.category.name}</span>}
        <h3 className="mt-1 font-sans text-[16px] leading-snug font-semibold">
          <Link href={href} className="line-clamp-2 text-blue transition hover:text-pink">
            {product.name}
          </Link>
        </h3>
        {product.ratingCount > 0 && (
          <div className="mt-1.5 flex items-center justify-center gap-1.5">
            <Stars value={product.ratingAvg} size="h-3.5 w-3.5" />
            <span className="text-xs text-muted">({product.ratingCount})</span>
          </div>
        )}
        <div className="mt-auto flex flex-wrap items-baseline justify-center gap-x-2 pt-2.5">
          {hasVariants && range.min !== range.max ? (
            <span className="text-[16px] font-bold text-pink">
              {formatPrice(range.min)} – {formatPrice(range.max)}
            </span>
          ) : (
            <>
              <span className="text-[16px] font-bold text-pink">{formatPrice(hasVariants ? range.min : sellingPrice(product))}</span>
              {off > 0 && <del className="text-[13px] text-muted">{formatPrice(product.price)}</del>}
            </>
          )}
        </div>
      </div>

      {/* Mobile / tablet action (no hover) */}
      <div className="border-t border-[#eee] lg:hidden">
        {hasVariants || outOfStock ? (
          <Link href={href} className="block py-3 text-center text-[13px] font-semibold text-blue">
            {outOfStock ? "View Details" : "Select Options"}
          </Link>
        ) : (
          <button onClick={add} className="flex w-full items-center justify-center gap-2 py-3 text-[13px] font-semibold text-blue">
            <ShoppingBag className="h-4 w-4" /> Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}
