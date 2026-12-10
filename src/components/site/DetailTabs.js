"use client";

import { useEffect, useState } from "react";

/** Product page tabs. tabs: [{ key, label, content }] – content is rendered on the server. */
export default function DetailTabs({ tabs = [] }) {
  const [active, setActive] = useState(tabs[0]?.key);
  useEffect(() => {
    const open = () => {
      const k = window.location.hash.slice(1);
      if (tabs.some((t) => t.key === k)) setActive(k);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [tabs]);
  return (
    <div>
      <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-[#e5e5e5]" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={active === t.key}
            aria-controls={`panel-${t.key}`}
            onClick={() => setActive(t.key)}
            className={`-mb-px shrink-0 border-b-2 px-5 py-4 font-serif text-[18px] transition ${
              active === t.key ? "border-pink text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} id={`panel-${t.key}`} role="tabpanel" aria-labelledby={`tab-${t.key}`} hidden={active !== t.key} className="pt-8">
          {t.content}
        </div>
      ))}
    </div>
  );
}
