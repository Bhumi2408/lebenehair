"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Full-width promotional banner slider for the shop page (managed from admin → Shop settings). */
export default function ShopBanner({ banners = [] }) {
  const [i, setI] = useState(0);
  const n = banners.length;
  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 5000);
    return () => clearInterval(t);
  }, [n, i]);
  if (!n) return null;
  return (
    <section className="relative aspect-[2.3/1] w-full overflow-hidden bg-[#1a1410] lg:aspect-[3.1/1]" aria-roledescription="carousel" aria-label="Offers">
      {banners.map((b, idx) => {
        const img = (
          <Image
            src={b.image}
            alt={b.alt || ""}
            fill
            priority={idx === 0}
            sizes="100vw"
            className="object-cover"
          />
        );
        return (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-700 ${idx === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
            aria-hidden={idx !== i}
          >
            {b.link ? (
              <Link href={b.link} tabIndex={idx === i ? 0 : -1} aria-label={b.alt || "View offer"}>
                {img}
              </Link>
            ) : (
              img
            )}
          </div>
        );
      })}
      {n > 1 && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              aria-label={`Show banner ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${idx === i ? "w-8 bg-pink" : "w-2 bg-white/70 hover:bg-white"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
