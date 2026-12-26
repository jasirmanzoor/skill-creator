"use client";

import { motion } from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";
import { EASE_OUT, SPRING_UI } from "@/lib/motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * Several long stories in the room of one: a row of tabs, one story on show, the next sliding in from the side it sits
 * on. On a phone the row itself swipes sideways. Every panel stays in the page for search; arrow keys move the tabs.
 */
export default function DeckTabs({ label, tabs, rtl = false }: { label: string; tabs: { id: string; t: string; body: ReactNode }[]; rtl?: boolean }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(0);
  const reduce = useReducedMotion();
  const uid = useId();
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (k: number, focus = false) => {
    const next = (k + tabs.length) % tabs.length;
    if (next !== i) { setDir(Math.sign(next - i)); setI(next); }
    const b = btns.current[next];
    if (focus) b?.focus({ preventScroll: true });
    // bring the tab to the middle of the row without moving the page
    const row = b?.closest<HTMLElement>("[role=tablist]");
    if (b && row) row.scrollBy({ left: b.getBoundingClientRect().left + b.offsetWidth / 2 - row.getBoundingClientRect().left - row.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <div>
      <div role="tablist" aria-label={label} className="relative -mx-5 flex gap-1 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
        onKeyDown={(e) => {
          const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          e.preventDefault();
          pick(i + step * (rtl ? -1 : 1), true);
        }}>
        {tabs.map((x, k) => (
          <button key={x.id} ref={(el) => { btns.current[k] = el; }} type="button" role="tab" id={`${uid}-t${k}`} aria-controls={`${uid}-p${k}`} aria-selected={k === i} tabIndex={k === i ? 0 : -1} onClick={() => pick(k)}
            className={`relative min-h-12 shrink-0 whitespace-nowrap rounded-full px-5 font-semibold transition-colors ${k === i ? "text-white" : "text-teal-deep/75 hover:text-teal-deep"}`}>
            {k === i ? <motion.span layoutId={`${uid}-on`} transition={{ type: "spring", ...SPRING_UI }} className="absolute inset-0 rounded-full bg-teal" /> : null}
            <span className="relative">{x.t}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 overflow-x-clip lg:mt-10">
        {tabs.map((x, k) => (
          <motion.div key={x.id} role="tabpanel" id={`${uid}-p${k}`} aria-labelledby={`${uid}-t${k}`} hidden={k !== i}
            initial={false}
            animate={k === i && dir && !reduce ? { opacity: [0, 1], x: [dir * (rtl ? -1 : 1) * 90, 0] } : { opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}>
            {x.body}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
