"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

function buildUrl(basePath, params, patch) {
  const sp = new URLSearchParams();
  const merged = { ...params, ...patch };
  for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
  const s = sp.toString();
  return s ? `${basePath}?${s}` : basePath;
}

export function SortSelect({ basePath, params, value }) {
  const router = useRouter();
  return (
    <select
      value={value || "default"}
      onChange={(e) => router.push(buildUrl(basePath, params, { sort: e.target.value === "default" ? "" : e.target.value, page: "" }))}
      className="border border-[#ddd] bg-white px-4 py-2.5 text-sm text-ink-soft outline-none focus:border-blue"
      aria-label="Sort products"
    >
      <option value="default">Default sorting</option>
      <option value="popularity">Sort by popularity</option>
      <option value="rating">Sort by average rating</option>
      <option value="latest">Sort by latest</option>
      <option value="price-asc">Sort by price: low to high</option>
      <option value="price-desc">Sort by price: high to low</option>
    </select>
  );
}

export function PriceFilter({ basePath, params }) {
  const router = useRouter();
  const [min, setMin] = useState(params.min || "");
  const [max, setMax] = useState(params.max || "");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(buildUrl(basePath, params, { min, max, page: "" }));
      }}
      className="space-y-3"
    >
      <div className="flex items-center gap-2">
        <input type="number" min="0" placeholder="Min ₹" value={min} onChange={(e) => setMin(e.target.value)} className="input !py-2 text-sm" aria-label="Minimum price" />
        <span className="text-muted">–</span>
        <input type="number" min="0" placeholder="Max ₹" value={max} onChange={(e) => setMax(e.target.value)} className="input !py-2 text-sm" aria-label="Maximum price" />
      </div>
      <div className="flex gap-2">
        <button className="btn-primary flex-1 !py-2.5 text-sm">Apply</button>
        {(params.min || params.max) && (
          <button
            type="button"
            onClick={() => router.push(buildUrl(basePath, params, { min: "", max: "", page: "" }))}
            className="btn-outline !px-4 !py-2.5 text-sm"
          >
            Reset
          </button>
        )}
      </div>
    </form>
  );
}

export function MobileFilters({ children, always = false }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className={`inline-flex items-center gap-2 border border-[#ddd] bg-white px-4 py-2.5 text-sm font-medium text-ink transition hover:border-blue hover:text-blue ${always ? "" : "lg:hidden"}`}>
        <SlidersHorizontal className="h-4 w-4" /> Filters
      </button>
      {open && (
        <div className={`fixed inset-0 z-[60] bg-black/50 ${always ? "" : "lg:hidden"}`} onClick={() => setOpen(false)}>
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm overflow-y-auto bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Filters</h2>
              <button onClick={() => setOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div onClick={(e) => e.target.closest("a") && setOpen(false)}>{children}</div>
          </div>
        </div>
      )}
    </>
  );
}
