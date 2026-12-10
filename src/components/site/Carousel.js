"use client";

import { Children, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * Lightweight scroll-snap carousel.
 * itemClass controls how many items are visible, e.g. "w-[80%] sm:w-1/2 lg:w-1/4".
 * arrows: "outside" (grey arrows at the edges) | "boxed" (white boxes) | "light" (white arrows on dark bg)
 */
export default function Carousel({ children, itemClass = "w-[80%] sm:w-1/2 lg:w-1/4", gap = "gap-0", arrows = "outside", label = "Carousel" }) {
  const ref = useRef(null);
  const scroll = (dir) => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (dir > 0 && el.scrollLeft >= max - 4) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir < 0 && el.scrollLeft <= 4) el.scrollTo({ left: max, behavior: "smooth" });
    else el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };
  const btn = {
    outside: "text-neutral-400 hover:text-pink",
    boxed: "h-11 w-11 bg-white text-blue shadow-[0_4px_20px_rgba(0,0,0,0.08)] hover:bg-blue hover:text-white",
    light: "text-white hover:text-pink",
  }[arrows];
  // Phones: product/review carousels are swiped (arrows would cover the cards).
  const pos =
    arrows === "light"
      ? { left: "grid -left-1 sm:-left-10", right: "grid -right-1 sm:-right-10" }
      : { left: "hidden sm:grid sm:-left-5", right: "hidden sm:grid sm:-right-5" };
  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={ref} className={`no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth ${gap}`}>
        {Children.map(children, (child) => (
          <div className={`shrink-0 snap-start ${itemClass}`}>{child}</div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => scroll(-1)}
        aria-label="Previous"
        className={`absolute top-1/2 z-10 -translate-y-1/2 place-items-center transition ${pos.left} ${btn}`}
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        aria-label="Next"
        className={`absolute top-1/2 z-10 -translate-y-1/2 place-items-center transition ${pos.right} ${btn}`}
      >
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
}
