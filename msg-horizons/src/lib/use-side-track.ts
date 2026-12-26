"use client";

import { useCallback, useState, type RefObject } from "react";
import { useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { scrollToY } from "./scroller";

/** of the stretch between two stops, how much is travel; the rest the stop simply holds still, so it can be read */
const MOVE = 0.7;

/** 0 → stops-1 along the track for a raw 0 → 1 of scroll, resting a moment at every stop */
export function railPosition(p: number, stops: number) {
  const s = Math.min(1, Math.max(0, p)) * (stops - 1);
  const i = Math.min(stops - 2, Math.floor(s));
  const t = Math.min(1, Math.max(0, (s - i - (1 - MOVE) / 2) / MOVE));
  return i + t * t * (3 - 2 * t);
}

/**
 * Page scroll turned sideways: the section holds the screen while its stops pass across it, then lets the page go on.
 * `pos` is where the track is (0 at the first stop), `index` the stop nearest the middle, and `go(i)` scrolls the page
 * to a stop. It reads the page's own scroll and never takes the wheel or the finger.
 */
export function useSideTrack(section: RefObject<HTMLElement | null>, stops: number): { pos: MotionValue<number>; index: number; go: (i: number) => void } {
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const pos = useTransform(scrollYProgress, (p) => railPosition(p, stops));
  const [index, setIndex] = useState(0);
  useMotionValueEvent(pos, "change", (v) => {
    const i = Math.round(v);
    setIndex((x) => (x === i ? x : i));
  });
  const go = useCallback((i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + (el.offsetHeight - window.innerHeight) * (i / (stops - 1)));
  }, [section, stops]);
  return { pos, index, go };
}
