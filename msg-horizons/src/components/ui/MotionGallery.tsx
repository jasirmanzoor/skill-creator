"use client";

import { animate, motion, useInView, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * An endless gallery of cards, after Framer's "Motion Gallery": the cards ride a loop, the one in the middle comes to
 * rest centred, and a sideways swipe, a sideways trackpad stroke, the arrows, the arrow keys or the dots turn it. Unlike
 * the original it never takes the page's vertical scroll (a phone swipe up or down still moves the page), and it is
 * silent. Under reduced motion it moves without the spring.
 */
export default function MotionGallery({ count, render, label, labels, rtl = false }: {
  count: number;
  render: (i: number, active: boolean) => React.ReactNode;
  label: string;
  labels: { prev: string; next: string; go: (n: number) => string };
  rtl?: boolean;
}) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.2 });
  const [w, setW] = useState(1100);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const phone = w < 640;
  const gap = phone ? 12 : 20;
  const itemW = Math.round(phone ? w * 0.84 : Math.min(w * 0.72, 980));
  const itemH = Math.round(phone ? itemW * 1.22 : itemW * (9 / 16));
  const size = itemW + gap;

  const spring = useMemo(() => ({ stiffness: 275, damping: 27.5, mass: 0.8 }), []);
  const base = useMotionValue(0);
  const off = useSpring(base, spring);
  const [index, setIndex] = useState(0);
  useEffect(() => off.on("change", (v) => {
    const i = Math.round(-v / size);
    setIndex(((i % count) + count) % count);
  }), [off, size, count]);

  const to = useCallback((target: number) => {
    if (reduce) { base.jump(target); off.jump(target); return; }
    animate(base, target, { type: "spring", ...spring });
  }, [base, off, reduce, spring]);
  const snap = useCallback(() => to(Math.round(base.get() / size) * size), [base, size, to]);
  // forward is to the reading direction's end
  const step = useCallback((d: number) => to((Math.round(base.get() / size) - d * (rtl ? -1 : 1)) * size), [base, size, to, rtl]);
  const goTo = (i: number) => {
    const cur = Math.round(-base.get() / size);
    const wrapped = ((cur % count) + count) % count;
    let diff = i - wrapped;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    to(base.get() - diff * size);
  };

  // sideways trackpad strokes turn it; vertical wheel is left to the page
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let t = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      base.set(base.get() - e.deltaX * 0.8);
      window.clearTimeout(t);
      t = window.setTimeout(snap, 150);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => { el.removeEventListener("wheel", onWheel); window.clearTimeout(t); };
  }, [base, snap]);

  // touch: a swipe that starts sideways drags the cards; one that starts vertically scrolls the page
  const touch = useRef<{ x: number; y: number; o: number; lock: "x" | "y" | null } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    touch.current = { x: e.clientX, y: e.clientY, o: base.get(), lock: null };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = touch.current;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.lock && Math.hypot(dx, dy) > 8) s.lock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (s.lock === "x") base.set(s.o + dx);
  };
  const onPointerUp = () => {
    const s = touch.current;
    touch.current = null;
    if (!s || s.lock !== "x") return;
    const moved = base.get() - s.o;
    if (Math.abs(moved) > size * 0.18) to((Math.round(s.o / size) + Math.sign(moved)) * size);
    else snap();
  };

  const arrow = (d: number, name: string) => (
    <button type="button" onClick={() => step(d)} aria-label={name}
      className="tap grid size-11 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-white/20">
      <svg viewBox="0 0 24 24" className={`size-5 ${d < 0 ? "rotate-180" : ""} rtl:-scale-x-100`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </button>
  );

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(rtl ? -1 : 1); if (e.key === "ArrowLeft") step(rtl ? 1 : -1); }}>
      <motion.div
        ref={box}
        dir="ltr"
        initial={false}
        animate={seen || reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative overflow-hidden [touch-action:pan-y]"
        style={{ height: itemH }}
      >
        {Array.from({ length: count }, (_, i) => (
          <Item key={i} i={i} n={count} size={size} w={w} itemW={itemW} itemH={itemH} off={off} active={i === index} onFocus={() => goTo(i)}>
            {render(i, i === index)}
          </Item>
        ))}
      </motion.div>
      <div className="mt-5 flex items-center justify-between gap-4 px-5 lg:px-0">
        <div className="flex gap-2">
          {Array.from({ length: count }, (_, i) => (
            <button key={i} type="button" onClick={() => goTo(i)} aria-label={labels.go(i + 1)} aria-current={i === index || undefined}
              className="tap grid h-6 place-items-center">
              <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-7 bg-brand-bright" : "w-2 bg-white/35"}`} />
            </button>
          ))}
        </div>
        <div className="flex gap-2">{arrow(-1, labels.prev)}{arrow(1, labels.next)}</div>
      </div>
    </div>
  );
}

/** one card on the loop: placed by the shared offset, wrapped so it always takes the short way round */
function Item({ i, n, size, w, itemW, itemH, off, active, onFocus, children }: {
  i: number; n: number; size: number; w: number; itemW: number; itemH: number; off: MotionValue<number>; active: boolean; onFocus: () => void; children: React.ReactNode;
}) {
  const x = useTransform(off, (v) => {
    const total = n * size;
    let p = (((i * size + v) % total) + total) % total;
    if (p > total / 2) p -= total;
    return w / 2 - itemW / 2 + p;
  });
  return (
    <motion.div
      aria-hidden={active ? undefined : true}
      onFocusCapture={onFocus}
      className="absolute left-0 top-0 will-change-transform"
      style={{ x, width: itemW, height: itemH }}
    >
      {children}
    </motion.div>
  );
}
