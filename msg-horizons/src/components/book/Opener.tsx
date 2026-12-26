"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { fmt, type Locale } from "@/content/i18n";
import { bookCopy, CHAPTERS } from "@/content/chapters";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Van } from "../hero/Hero";

/** each chapter's photograph on the site map (PushMenu, SideMap) */
export const PLATE: Record<string, { src: string; pos: string }> = {
  why: { src: "/media/msg/hub-open.webp", pos: "50% 55%" },
  estimate: { src: "/media/photos/van-road-msg.webp", pos: "50% 62%" },
  planner: { src: "/media/photos/plan-fleet-msg.webp", pos: "85% 30%" },
  "live-tracking": { src: "/media/photos/van-desert-msg.webp", pos: "74% 62%" },
  fleet: { src: "/media/msg/hub-aerial.webp", pos: "50% 50%" },
  proof: { src: "/media/msg/hub-team.webp", pos: "60% 55%" },
  enterprise: { src: "/media/photos/sorting.webp", pos: "50% 50%" },
  contact: { src: "/media/msg/facade.jpg", pos: "50% 45%" },
};

/**
 * A chapter opens on a road sign rather than a picture: its name and promise in large type that drive across the page
 * as you scroll, every other chapter the other way, with an MSG van on the road under them. It is about a sixth of a
 * screen tall. The cover has its own hero and the profile its own book, so neither has one.
 */
export default function Opener({ n, lang }: { n: number; lang: Locale }) {
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });
  const back = n % 2 === 1; // odd chapters drive the other way
  const s = lang === "ar" ? 1 : -1;
  const x = useTransform(scrollYProgress, [0, 1], back ? [`${s * 34}%`, "0%"] : ["0%", `${s * 34}%`]);
  const van = useTransform(scrollYProgress, [0.05, 0.95], back ? [`${-s * 100}%`, "0%"] : ["0%", `${-s * 100}%`]);
  const ch = CHAPTERS[n];
  if (!PLATE[ch.id]) return null;
  const run = (
    <>
      <span>{ch.title[lang]}</span>
      <span className="text-brand-bright">{ch.hint[lang]}</span>
    </>
  );
  return (
    <div ref={box} data-theme="dark" className="relative overflow-x-clip bg-pitch pt-5 text-white lg:pt-8">
      <p className="sr-only">{fmt(bookCopy[lang].chapter, { n: n + 1, total: CHAPTERS.length })}: {ch.title[lang]}. {ch.hint[lang]}</p>
      <motion.div aria-hidden="true" style={reduce ? undefined : { x }}
        className="flex w-max items-baseline gap-x-[0.5em] whitespace-nowrap px-5 font-display text-[clamp(2.6rem,7vw,5.5rem)] font-semibold leading-[1.15] tracking-[-0.04em] will-change-transform rtl:leading-[1.4] rtl:tracking-normal">
        {run}{run}{run}
      </motion.div>
      <div aria-hidden="true" className="relative mt-1 h-9 border-b-2 border-dashed border-white/25 lg:h-11">
        <motion.span style={reduce ? undefined : { x: van }} className="absolute inset-x-0 bottom-0">
          <Van className={`h-8 w-13 lg:h-10 lg:w-16 ${back === (lang === "ar") ? "" : "-scale-x-100"}`} />
        </motion.span>
      </div>
    </div>
  );
}
