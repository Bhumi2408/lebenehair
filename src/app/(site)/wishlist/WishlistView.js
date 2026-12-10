"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { useStore } from "@/components/site/StoreProvider";
import { formatPrice } from "@/lib/utils";

export default function WishlistView() {
  const { wishlist, toggleWishlist, ready } = useStore();
  if (!ready) return <div className="min-h-[40vh]" />;
  if (!wishlist.length)
    return (
      <div className="container-x flex flex-col items-center py-24 text-center">
        <span className="grid h-24 w-24 place-items-center rounded-full bg-pink-soft text-pink">
          <Heart className="h-10 w-10" />
        </span>
        <h2 className="mt-6 font-serif text-3xl font-bold text-ink">Your wishlist is empty</h2>
        <Link href="/shop" className="btn-primary mt-8">
          Discover Products
        </Link>
      </div>
    );
  return (
    <div className="container-x grid grid-cols-2 gap-6 py-14 md:grid-cols-3 lg:grid-cols-4">
      {wishlist.map((w) => (
        <div key={w.productId} className="group relative">
          <Link href={`/product/${w.slug}`} className="relative block aspect-square overflow-hidden rounded-2xl bg-cream">
            {w.image && <Image src={w.image} alt={w.name} fill sizes="25vw" className="object-cover transition group-hover:scale-105" />}
          </Link>
          <button
            onClick={() => toggleWishlist(w)}
            className="absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white shadow hover:bg-pink hover:text-white"
            aria-label="Remove"
          >
            <X className="h-4 w-4" />
          </button>
          <Link href={`/product/${w.slug}`} className="mt-3 block font-semibold text-navy hover:text-pink">
            {w.name}
          </Link>
          <p className="text-sm font-bold">{formatPrice(w.price)}</p>
          <Link href={`/product/${w.slug}`} className="btn-primary mt-3 w-full !py-2.5 text-sm">
            View Product
          </Link>
        </div>
      ))}
    </div>
  );
}
