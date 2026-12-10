"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useStore } from "./StoreProvider";
import { sellingPrice } from "@/lib/utils";

export function SpotlightGallery({ images = [], name }) {
  const [active, setActive] = useState(0);
  if (!images.length) return null;
  return (
    <div className="relative aspect-[652/730] w-full overflow-hidden bg-white">
      {images.map((src, i) => (
        <Image
          key={src + i}
          src={src}
          alt={i === 0 ? name : `${name} – view ${i + 1}`}
          fill
          sizes="(max-width:1024px) 100vw, 50vw"
          className={`object-cover transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {images.length > 1 && (
        <div className="absolute inset-x-0 bottom-6 flex justify-center gap-4">
          {images.slice(0, 5).map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              className={`relative h-16 w-[72px] overflow-hidden rounded-md border-2 bg-white transition ${i === active ? "border-blue" : "border-white/70 hover:border-blue"}`}
            >
              <Image src={src} alt="" fill sizes="72px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SpotlightBuy({ product }) {
  const { addToCart } = useStore();
  const cls = "lb-btn-white !px-7 !py-3.5";
  const outOfStock = product.trackStock && !product.variants?.length && product.stock <= 0;
  if (product.variants?.length || outOfStock)
    return (
      <Link href={`/product/${product.slug}`} className={cls}>
        <ShoppingBag className="h-4 w-4" /> {outOfStock ? "View Product" : "Select Options"}
      </Link>
    );
  return (
    <button
      type="button"
      className={cls}
      onClick={() =>
        addToCart(
          {
            productId: product._id,
            variantId: "",
            name: product.name,
            slug: product.slug,
            image: product.images?.[0]?.url || "",
            variantLabel: "",
            price: sellingPrice(product),
            mrp: product.price,
          },
          1
        )
      }
    >
      <ShoppingBag className="h-4 w-4" /> Add To Bag
    </button>
  );
}

export function TrendingBuy({ product }) {
  const { addToCart } = useStore();
  const cls = "inline-flex shrink-0 items-center justify-center bg-pink px-5 py-3 text-[12px] font-bold tracking-wide whitespace-nowrap text-white uppercase transition hover:bg-blue sm:px-7 sm:py-3.5 sm:text-[13px]";
  if (product.variants?.length)
    return (
      <Link href={`/product/${product.slug}`} className={cls}>
        Select Options
      </Link>
    );
  return (
    <button
      type="button"
      className={cls}
      onClick={() =>
        addToCart(
          {
            productId: product._id,
            variantId: "",
            name: product.name,
            slug: product.slug,
            image: product.images?.[0]?.url || "",
            variantLabel: "",
            price: sellingPrice(product),
            mrp: product.price,
          },
          1
        )
      }
    >
      Add to Cart
    </button>
  );
}
