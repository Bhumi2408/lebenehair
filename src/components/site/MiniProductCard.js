import Image from "next/image";
import Link from "next/link";
import { formatPrice, priceRange } from "@/lib/utils";

/** Compact product card used in homepage carousels (image, name, price). */
export default function MiniProductCard({ product }) {
  const r = priceRange(product);
  const img = product.images?.[0];
  return (
    <Link href={`/product/${product.slug}`} className="lb-card group block h-full">
      <div className="relative aspect-square overflow-hidden bg-white">
        <Image
          src={img?.url || "/c1-1.jpg"}
          alt={img?.alt || product.name}
          fill
          sizes="(max-width:640px) 80vw, (max-width:1024px) 50vw, 25vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
      </div>
      <div className="bg-[#fafafa] px-3 pt-4 pb-5 text-center">
        <h3 className="line-clamp-2 min-h-[2.6em] font-sans text-[14px] leading-tight font-semibold text-blue transition group-hover:text-pink sm:line-clamp-1 sm:min-h-0 sm:text-[17px]">{product.name}</h3>
        <p className="mt-1.5 text-[16px] font-medium text-pink">
          {r.min === r.max ? formatPrice(r.min) : `${formatPrice(r.min)} – ${formatPrice(r.max)}`}
        </p>
      </div>
    </Link>
  );
}
