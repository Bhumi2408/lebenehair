"use client";

import { useEffect, useState } from "react";

function diff(target) {
  const ms = Math.max(new Date(target).getTime() - Date.now(), 0);
  return {
    Days: Math.floor(ms / 86400000),
    Hours: Math.floor((ms / 3600000) % 24),
    Minutes: Math.floor((ms / 60000) % 60),
    Seconds: Math.floor((ms / 1000) % 60),
  };
}

/** If no target is set (or it has passed), counts down a rolling 30-day offer. */
export default function Countdown({ target }) {
  const [t, setT] = useState(null);

  useEffect(() => {
    let end = target ? new Date(target) : null;
    if (!end || isNaN(end) || end < new Date()) {
      end = new Date();
      end.setDate(end.getDate() + 30 - (end.getDate() % 30));
      end.setHours(23, 59, 59, 0);
    }
    const tick = () => setT(diff(end));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  const units = t || { Days: 0, Hours: 0, Minutes: 0, Seconds: 0 };
  return (
    <div className="flex gap-3.5">
      {Object.entries(units).map(([k, v]) => (
        <div key={k} className="w-[68px] bg-white py-2 text-center">
          <span className="block text-[17px] font-bold text-ink" suppressHydrationWarning>
            {t ? String(v).padStart(2, "0") : "--"}
          </span>
          <span className="text-[12px] text-ink-soft">{k}</span>
        </div>
      ))}
    </div>
  );
}
