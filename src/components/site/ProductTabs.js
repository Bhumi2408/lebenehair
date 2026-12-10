"use client";

import { useState } from "react";
import Carousel from "./Carousel";
import MiniProductCard from "./MiniProductCard";

/** Homepage "Chosen with care" category tabs. tabs: [{ name, slug, products: [] }] */
export default function ProductTabs({ tabs = [] }) {
  const [active, setActive] = useState(0);
  if (!tabs.length) return null;
  const current = tabs[active];
  return (
    <div>
      <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 sm:flex-wrap sm:justify-center" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={t.slug}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`shrink-0 px-7 py-3.5 font-serif text-[17px] text-white italic transition-colors ${
              i === active ? "bg-pink" : "bg-blue hover:bg-pink"
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>
      <div className="mt-7" role="tabpanel">
        {current.products.length ? (
          <Carousel key={current.slug} itemClass="w-1/2 px-1.5 sm:w-1/3 sm:px-2 lg:w-1/4" label={current.name}>
            {current.products.map((p) => (
              <MiniProductCard key={p._id} product={p} />
            ))}
          </Carousel>
        ) : (
          <p className="py-10 text-center text-muted">Products coming soon.</p>
        )}
      </div>
    </div>
  );
}
