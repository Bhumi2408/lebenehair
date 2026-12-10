"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import { formatPrice, priceRange } from "@/lib/utils";

export default function SearchModal({ open, onClose }) {
  const [q, setQ] = useState("");
  const [results, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`, { signal: ctrl.signal });
        const data = await res.json();
        setItems(data.items || []);
      } catch {}
      setLoading(false);
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const items = q.trim().length < 2 ? [] : results;

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    onClose();
    router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 p-4 pt-[10vh] backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={submit} className="flex items-center gap-3 border-b border-line px-5">
          <Search className="h-5 w-5 text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search wigs, toppers, clip-ins, buns…"
            className="h-16 flex-1 bg-transparent text-lg outline-none"
            aria-label="Search products"
          />
          {loading && <Loader2 className="h-5 w-5 animate-spin text-pink" />}
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-cream" aria-label="Close search">
            <X className="h-5 w-5" />
          </button>
        </form>
        <div className="max-h-[60vh] overflow-y-auto p-3">
          {items.length === 0 && q.trim().length >= 2 && !loading && (
            <p className="p-6 text-center text-muted">No products found for “{q}”.</p>
          )}
          {items.length === 0 && q.trim().length < 2 && (
            <div className="flex flex-wrap gap-2 p-4">
              {["Hair Topper", "Wig", "Clip-in", "Ponytail", "Bun", "Tape"].map((s) => (
                <button key={s} onClick={() => setQ(s)} className="rounded-full bg-cream px-4 py-2 text-sm hover:bg-pink-soft hover:text-pink">
                  {s}
                </button>
              ))}
            </div>
          )}
          {items.map((p) => {
            const r = priceRange(p);
            return (
              <Link
                key={p.slug}
                href={`/product/${p.slug}`}
                onClick={onClose}
                className="flex items-center gap-4 rounded-2xl p-2.5 transition hover:bg-cream"
              >
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream">
                  {p.image && <Image src={p.image} alt={p.name} fill sizes="64px" className="object-cover" />}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold text-navy">{p.name}</span>
                  <span className="text-sm text-pink">
                    {r.min === r.max ? formatPrice(r.min) : `${formatPrice(r.min)} – ${formatPrice(r.max)}`}
                  </span>
                </span>
              </Link>
            );
          })}
          {items.length > 0 && (
            <button onClick={submit} className="btn-primary mt-2 w-full">
              View all results
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
