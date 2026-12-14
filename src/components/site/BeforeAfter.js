"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export default function BeforeAfter({ before, after, alt = "Hair transformation", beforeAlt, afterAlt }) {
  const [pos, setPos] = useState(50);
  const ref = useRef(null);
  const dragging = useRef(false);

  const update = (clientX) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(Math.max(((clientX - r.left) / r.width) * 100, 0), 100));
  };

  return (
    <div
      ref={ref}
      className="relative aspect-[4/5] cursor-ew-resize touch-none overflow-hidden bg-[#a47c65] select-none"
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && update(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
    >
      <Image src={after} alt={afterAlt || `${alt} – after`} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before} alt={beforeAlt || `${alt} – before`} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
      </div>
      <span className="absolute bottom-[8%] left-4 bg-white/25 px-4 py-2 text-[13px] font-medium tracking-wider text-white backdrop-blur-[2px]">Before</span>
      <span className="absolute right-4 bottom-[8%] bg-white/25 px-4 py-2 text-[13px] font-medium tracking-wider text-white backdrop-blur-[2px]">After</span>
      <div className="absolute inset-y-0 w-[2px] bg-white" style={{ left: `calc(${pos}% - 1px)` }}>
        <span className="absolute bottom-[8%] left-1/2 h-4 w-4 -translate-x-1/2 translate-y-1/2 rotate-45 bg-white shadow" />
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        className="sr-only"
        aria-label="Compare before and after"
      />
    </div>
  );
}
