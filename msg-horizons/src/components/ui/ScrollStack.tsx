"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export type StackItem = { src: string; pos?: string; alt: string; caption: string; tag?: string };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A scroll stack: full-width photo cards that pin one after another as the page scrolls, each new card sliding up
 * over the last while the ones beneath settle back, shrink a little and fade away, so the stack always shows the card
 * in play with the edges of the ones before it. Plain page scroll drives it (nothing is taken from the wheel). Under
 * reduced motion the cards simply follow one another.
 */
export default function ScrollStack({ items, label, lang }: { items: StackItem[]; label: string; lang: "en" | "ar" }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 12%", "end end"] });
  const n = items.length;
  return (
    <section aria-label={label}>
      <div ref={box} className="relative">
        {items.map((it, i) => (
          <Card key={it.src} it={it} i={i} n={n} p={scrollYProgress} reduce={reduce} lang={lang} />
        ))}
      </div>
    </section>
  );
}

function Card({ it, i, n, p, reduce, lang }: { it: StackItem; i: number; n: number; p: MotionValue<number>; reduce: boolean; lang: "en" | "ar" }) {
  // how many cards have come over this one (0 while it is the one in play, fractional between)
  const depth = useTransform(p, (v) => Math.max(0, v * (n - 1) - i));
  const scale = useTransform(depth, (d) => 1 - 0.045 * Math.min(d, 3));
  const opacity = useTransform(depth, (d) => (d < 1.2 ? 1 : Math.max(0, 1 - (d - 1.2) / 1.1)));
  const filter = useTransform(depth, (d) => (d < 0.05 ? "none" : `blur(${(Math.min(d, 2.5) * 2.4).toFixed(2)}px) brightness(${(1 - Math.min(d, 2) * 0.22).toFixed(3)})`));
  // the photo inside drifts as its card rises, so each card arrives with a little depth of its own
  const drift = useTransform(p, [Math.max(0, (i - 1) / (n - 1)), Math.min(1, (i + 0.4) / (n - 1))], ["-6%", "0%"]);
  const last = i === n - 1;
  return (
    <div
      className={`sticky ${last ? "" : "mb-[38svh] lg:mb-[46svh]"}`}
      style={{ top: `calc(5.5rem + ${Math.min(i, 4) * 14}px)`, zIndex: i + 1 }}
    >
      <motion.figure
        style={reduce ? undefined : { scale, opacity, filter }}
        className="relative mx-auto h-[min(64svh,34rem)] origin-top overflow-hidden rounded-[22px] bg-[#0b1326] shadow-[0_40px_80px_-40px_rgba(11,19,38,0.75)] ring-1 ring-black/5 will-change-transform sm:rounded-[28px] lg:h-[min(72svh,42rem)]"
      >
        <motion.div style={reduce ? undefined : { y: drift }} className="absolute inset-[-7%_0]">
          <Image src={it.src} alt={it.alt} fill sizes="(min-width:1280px) 1200px, 100vw" className="object-cover" style={{ objectPosition: it.pos }} />
        </motion.div>
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,19,38,0.35)_0%,rgba(11,19,38,0)_28%,rgba(11,19,38,0)_52%,rgba(11,19,38,0.88)_100%)]" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-6">
          {it.tag ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-brand-bright" />{it.tag}
            </span>
          ) : <span />}
          <span className="num rounded-full bg-black/30 px-3 py-1.5 font-mono text-xs font-semibold tracking-[0.14em] text-white/90 backdrop-blur-md" dir="ltr">{pad(i + 1)} / {pad(n)}</span>
        </div>
        <figcaption className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8 lg:p-10">
          <span className={`block font-display text-[clamp(1.6rem,4.2vw,3.4rem)] font-semibold leading-[1.02] text-balance ${lang === "ar" ? "leading-[1.3]" : "tracking-[-0.035em]"}`}>{it.caption}</span>
          <span aria-hidden="true" className="mt-4 block h-px w-full bg-gradient-to-r from-white/50 via-white/15 to-transparent rtl:bg-gradient-to-l" />
        </figcaption>
      </motion.figure>
    </div>
  );
}
