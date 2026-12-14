"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export default function HeroSlider({ slides = [] }) {
  const [i, setI] = useState(0);
  const n = slides.length;
  const go = useCallback((d) => setI((v) => (v + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => go(1), 6000);
    return () => clearInterval(t);
  }, [go, n, i]);

  if (!n) return null;

  return (
    <section className="relative h-[78vh] min-h-[520px] overflow-hidden bg-navy-deep sm:h-[88vh] lg:max-h-[820px]" aria-roledescription="carousel">
      {slides.map((s, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-1000 ${idx === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-hidden={idx !== i}
        >
          <Image
            src={s.image}
            alt={s.imageAlt || s.heading || "LeBene hair"}
            fill
            priority={idx === 0}
            sizes="100vw"
            className={`object-cover transition-transform duration-[7000ms] ${idx === i ? "scale-110" : "scale-100"}`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
          <div className="container-x relative flex h-full items-center">
            <div key={`${idx}-${i}`} className={`max-w-2xl text-white ${idx === i ? "animate-fade-up" : ""}`}>
              {s.eyebrow && <p className="eyebrow !text-white before:!bg-pink">{s.eyebrow}</p>}
              {s.heading &&
                (idx === 0 ? (
                  <h1 className="mt-4 font-serif text-4xl leading-[1.1] font-bold sm:text-6xl lg:text-7xl">{s.heading}</h1>
                ) : (
                  <h2 className="mt-4 font-serif text-4xl leading-[1.1] font-bold sm:text-6xl lg:text-7xl">{s.heading}</h2>
                ))}
              {s.subheading && <p className="mt-5 max-w-xl text-lg text-white/85 sm:text-xl">{s.subheading}</p>}
              {s.buttonText && (
                <Link href={s.buttonLink || "/shop"} className="btn-pink mt-8">
                  {s.buttonText} <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      ))}

      {n > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            className="absolute top-1/2 left-4 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/40 text-white backdrop-blur transition hover:bg-pink md:grid"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => go(1)}
            className="absolute top-1/2 right-4 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/40 text-white backdrop-blur transition hover:bg-pink md:grid"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setI(idx)}
                className={`h-2 rounded-full transition-all ${idx === i ? "w-8 bg-pink" : "w-2 bg-white/60"}`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
