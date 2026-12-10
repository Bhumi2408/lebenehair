"use client";

import Image from "next/image";
import { useState } from "react";
import { ZoomIn } from "lucide-react";

export default function ProductGallery({ images = [], name }) {
  const list = images.length ? images : [{ url: "/c1-1.jpg", alt: name }];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(null);
  const cur = list[active] || list[0];

  return (
    <div className="flex flex-col-reverse gap-4 sm:flex-row">
      {list.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto sm:max-h-[600px] sm:flex-col sm:overflow-y-auto">
          {list.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-[#f6f6f6] transition ${
                i === active ? "border-pink" : "border-transparent opacity-70 hover:opacity-100"
              }`}
              aria-label={`Show image ${i + 1}`}
            >
              <Image src={img.url} alt={img.alt || name} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div
        className="group relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-2xl border border-[#ececec] bg-[#f6f6f6]"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <Image
          src={cur.url}
          alt={cur.alt || name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-transform duration-200"
          style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
        <span className="absolute right-4 bottom-4 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink shadow transition group-hover:opacity-0">
          <ZoomIn className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}
