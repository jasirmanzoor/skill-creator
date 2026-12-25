"use client";

import { useEffect, useState } from "react";

/** Riyadh time, ticking, whatever hour the visitor arrives */
export function RiyadhClock({ label }: { label: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const tick = () => setNow(f.format(new Date()));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => { window.clearTimeout(first); window.clearInterval(id); };
  }, []);
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/75">
      {label}
      <span className="num tabular-nums text-white" dir="ltr">{now ?? "--:--:--"}</span>
    </span>
  );
}
