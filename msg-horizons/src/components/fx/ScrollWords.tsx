"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** A sentence that lights up word by word as it is scrolled through; plainly there under reduced motion. */
export default function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "end 52%"] });
  const words = text.split(" ");
  if (reduce) return <span className={className}>{text}</span>;
  return (
    <span ref={ref} className={`block ${className}`}>
      {words.map((w, i) => <Word key={i} p={scrollYProgress} at={i / words.length} step={1 / words.length}>{w}</Word>)}
    </span>
  );
}

function Word({ p, at, step, children }: { p: MotionValue<number>; at: number; step: number; children: string }) {
  // never fainter than readable: the unread words are quieter, not hidden
  const opacity = useTransform(p, [at, Math.min(1, at + step * 2)], [0.62, 1]);
  return <><motion.span style={{ opacity }}>{children}</motion.span>{" "}</>;
}
