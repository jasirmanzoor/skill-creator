"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** A row wider than the screen that travels sideways as the page scrolls past it. It rests when the page rests. */
export default function DriveRow({ children, rtl = false, className = "" }: { children: ReactNode; rtl?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", rtl ? "55%" : "-55%"]);
  return (
    <div ref={box} className={`overflow-x-clip ${className}`}>
      <motion.div style={reduce ? undefined : { x }} className="flex w-max items-center will-change-transform">{children}</motion.div>
    </div>
  );
}
