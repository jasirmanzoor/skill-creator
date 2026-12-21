"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export type VisualTab = {
  id: string;
  title: string;
  text: string;
  icon: React.ReactNode;
  extra?: React.ReactNode;
  image: { src: string; pos?: string };
  href: string;
  cta: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Photo compartments side by side, after Framer's "Visual Tabs" (Vertical Compartments): each tab is a full-height
 * slice of its photograph with its name; the photo drifts closer under the pointer, and choosing a tab opens it across
 * the width with its story while the others fold to slim edges. On phones the slices stack and open downward.
 */
export default function VisualTabs({ items, label, closeLabel }: { items: VisualTab[]; label: string; closeLabel: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);
  const [hover, setHover] = useState<number | null>(null);
  const t = reduce ? { duration: 0 } : { duration: 0.6, ease: [0.65, 0, 0.35, 1] as const };

  return (
    <div role="list" aria-label={label} className="flex h-[46rem] flex-col gap-1.5 sm:h-[40rem] lg:h-[36rem] lg:flex-row lg:gap-2">
      {items.map((it, i) => {
        const on = open === i;
        const folded = open !== null && !on;
        return (
          <motion.div
            key={it.id}
            role="listitem"
            initial={false}
            animate={{ flexGrow: on ? 12 : 1 }}
            transition={t}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className="relative min-h-0 min-w-0 basis-0 overflow-hidden rounded-2xl bg-[#0b1326] ring-1 ring-white/10"
          >
            <motion.div className="absolute inset-0" animate={{ scale: hover === i || on ? 1.06 : 1 }} transition={reduce ? { duration: 0 } : { duration: 0.9, ease: "easeOut" }}>
              <Image src={it.image.src} alt="" fill sizes="(min-width:1024px) 70vw, 100vw" className="object-cover" style={{ objectPosition: it.image.pos }} />
            </motion.div>
            <div aria-hidden="true" className={`absolute inset-0 transition-colors duration-500 ${on ? "bg-[linear-gradient(90deg,rgba(11,19,38,0.92)_0%,rgba(11,19,38,0.6)_45%,rgba(11,19,38,0.1)_100%)] max-lg:bg-[linear-gradient(0deg,rgba(11,19,38,0.95)_0%,rgba(11,19,38,0.55)_55%,rgba(11,19,38,0.15)_100%)] rtl:bg-[linear-gradient(270deg,rgba(11,19,38,0.92)_0%,rgba(11,19,38,0.6)_45%,rgba(11,19,38,0.1)_100%)]" : "bg-[#0b1326]/55 hover:bg-[#0b1326]/35"}`} />

            {/* the tab itself: number and name, standing upright while it is a slice */}
            <button
              type="button"
              onClick={() => setOpen(on ? null : i)}
              aria-expanded={on}
              aria-controls={`vt-${it.id}`}
              className={`absolute inset-0 flex text-start text-white outline-offset-[-4px] ${on ? "pointer-events-none opacity-0" : ""}`}
            >
              <span className={`flex size-full items-center gap-3 px-4 lg:flex-col lg:items-center lg:justify-end lg:px-0 lg:pb-6 ${folded ? "max-lg:py-0" : "max-lg:py-3"}`}>
                <span className="num font-mono text-xs text-brand-mint lg:order-2" dir="ltr">{pad(i + 1)}</span>
                <span className={`font-display font-semibold leading-tight tracking-[-0.01em] lg:[writing-mode:vertical-rl] lg:rotate-180 rtl:tracking-normal ${folded ? "text-sm lg:text-[13px]" : "text-base lg:text-lg"}`}>{it.title}</span>
                <span className="ms-auto grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-brand-mint ring-1 ring-white/20 lg:order-first lg:mb-auto lg:ms-0 lg:mt-5 [&_svg]:size-4">{it.icon}</span>
              </span>
            </button>

            {/* the story, once open */}
            <div id={`vt-${it.id}`} hidden={!on} className="absolute inset-0 flex flex-col justify-end p-5 text-white sm:p-8 lg:max-w-[min(36rem,70%)] lg:justify-center lg:p-12">
              {on ? (
                <motion.div initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: reduce ? 0 : 0.25 }}>
                  <p className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-brand-mint ring-1 ring-white/20 [&_svg]:size-5">{it.icon}</span>
                    <span className="num font-mono text-xs tracking-[0.16em] text-white/70" dir="ltr">{pad(i + 1)} / {pad(items.length)}</span>
                  </p>
                  <h3 data-mask-skip className="mt-4 font-display text-[clamp(1.8rem,3.6vw,3.2rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance rtl:leading-[1.25] rtl:tracking-normal">{it.title}</h3>
                  <p className="mt-3 max-w-md text-base leading-relaxed text-white/85 text-pretty sm:text-lg">{it.text}</p>
                  {it.extra ? <div className="mt-5">{it.extra}</div> : null}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link href={it.href} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 font-semibold text-teal-deep transition-transform hover:-translate-y-0.5">
                      {it.cta}
                      <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </Link>
                    <button type="button" onClick={() => setOpen(null)} className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-white/80 ring-1 ring-white/25 transition-colors hover:bg-white/10">
                      {closeLabel}
                    </button>
                  </div>
                </motion.div>
              ) : null}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
