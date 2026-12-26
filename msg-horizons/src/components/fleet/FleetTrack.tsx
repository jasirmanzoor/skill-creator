"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import type { Locale } from "@/content/i18n";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useSideTrack } from "@/lib/use-side-track";

export type FleetCard = { src: string; pos?: string; alt: string; caption: string; tag: string };

/**
 * The fleet drives past: the section holds the screen while MSG's photographs, then what they stand for, travel across
 * it, the card in the middle upright and the others leaning away. It runs the opposite way to the hero's route.
 * Under reduced motion it is a row to swipe.
 */
export default function FleetTrack({ lang, head, cards, features }: { lang: Locale; head: ReactNode; cards: FleetCard[]; features: { t: string; d: string }[] }) {
  const section = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const stops = cards.length + 1;
  const { pos } = useSideTrack(section, stops);
  const s = lang === "ar" ? -1 : 1; // cards enter from the start edge and leave by the end edge
  // one step is a card and the gap after it (the CSS lengths below)
  const x = useTransform(pos, (v) => `calc(${s * v} * (var(--card) + var(--gap)))`);
  const items: ReactNode[] = [
    ...cards.map((c, i) => (
      <figure key={c.src} className="absolute inset-0 overflow-hidden rounded-[1.75rem] bg-[#0b1326] text-white">
        <Image src={c.src} alt={c.alt} fill sizes="(min-width:1024px) 60vw, 82vw" className="object-cover" style={{ objectPosition: c.pos }} />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,19,38,0.4)_0%,rgba(11,19,38,0)_30%,rgba(11,19,38,0)_50%,rgba(11,19,38,0.9)_100%)]" />
        <span className="absolute start-5 top-5 rounded-full bg-black/45 px-3 py-1.5 text-xs font-semibold lg:start-7 lg:top-7">{c.tag}</span>
        <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 lg:p-8">
          <span className="font-display text-[clamp(1.7rem,3.6vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] rtl:leading-[1.3] rtl:tracking-normal">{c.caption}</span>
          <span className="num shrink-0 pb-1 text-sm text-white/85" dir="ltr">{i + 1} / {cards.length}</span>
        </figcaption>
      </figure>
    )),
    <dl key="features" data-theme="dark" className="absolute inset-0 grid content-center gap-x-10 gap-y-4 overflow-hidden rounded-[1.75rem] bg-[#142240] p-6 text-white sm:grid-cols-2 lg:gap-y-10 lg:p-12">
      {features.map((f) => (
        <div key={f.t}>
          <dt className="font-display text-lg font-semibold lg:text-2xl">{f.t}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-white/80 lg:text-base">{f.d}</dd>
        </div>
      ))}
    </dl>,
  ];
  const size = "[--card:min(82vw,24rem)] [--gap:0.9rem] lg:[--card:min(62vw,64rem)] lg:[--gap:2rem]";

  if (reduce) {
    return (
      <div className={`${size} py-16`}>
        {head}
        <ul tabIndex={0} aria-label={cards[0].tag} className="mt-8 flex snap-x snap-mandatory gap-[var(--gap)] overflow-x-auto px-5 pb-3 lg:px-8">
          {items.map((it, i) => <li key={i} className="relative h-[min(60svh,34rem)] w-[var(--card)] shrink-0 snap-center">{it}</li>)}
        </ul>
      </div>
    );
  }
  return (
    <div data-track-room="" ref={section} className={`relative h-[235svh] lg:h-[270svh] ${size}`}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center gap-5 overflow-clip pb-24 pt-20 lg:gap-8 lg:pb-8 lg:pt-20">
        <div className="shrink-0">{head}</div>
        <div className="relative min-h-0 flex-1 max-lg:max-h-[30rem]">
          <motion.ul data-track="" style={{ x }} className="absolute inset-y-0 start-[calc(50%-var(--card)/2)] w-[var(--card)] will-change-transform">
            {items.map((it, i) => <Lean key={i} i={i} pos={pos} s={s}>{it}</Lean>)}
          </motion.ul>
        </div>
      </div>
    </div>
  );
}

function Lean({ i, pos, s, children }: { i: number; pos: MotionValue<number>; s: number; children: ReactNode }) {
  const off = useTransform(pos, (v) => Math.max(-1, Math.min(1, v - i)));
  const rotate = useTransform(off, (v) => v * s * 5);
  const scale = useTransform(off, (v) => 1 - Math.abs(v) * 0.08);
  return (
    <motion.li className="absolute inset-y-0 w-full" style={{ insetInlineStart: `calc(${-i} * (var(--card) + var(--gap)))`, rotate, scale }}>
      {children}
    </motion.li>
  );
}
