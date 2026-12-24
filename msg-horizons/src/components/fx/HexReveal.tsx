"use client";

import { useEffect, useRef } from "react";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

type Props = {
  src: string;
  /** object-position of the photo */
  pos?: string;
  className?: string;
  children?: React.ReactNode;
};

/**
 * A photo that opens out of the MSG mark's hexagon as it scrolls into view. Unlike a pinned scene it never holds the
 * page: the frame is fully open by the time it reaches the upper part of the screen, so a chapter's plate costs less
 * than one screen of scrolling. Without JavaScript, or under reduced motion, the photo is simply there, fully open.
 */
export default function HexReveal({ src, pos = "50% 50%", className = "", children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = box.current, f = frame.current, m = img.current;
    if (!el || !f || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, near = false;
    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const t = clamp01((vh * 0.92 - r.top) / (vh * 0.62)); // 0 as its edge appears, 1 with the plate well in view
      const e = 1 - (1 - t) ** 3;
      if (e >= 1) {
        f.style.clipPath = "none";
        m.style.transform = "none";
        return;
      }
      const W = f.clientWidth, H = f.clientHeight;
      const x = W * 0.22 * (1 - e), y = H * 0.16 * (1 - e), q = 0.29 * (H - 2 * y) * (1 - e);
      const p = (a: number, b: number) => `${a.toFixed(1)}px ${b.toFixed(1)}px`;
      f.style.clipPath = `polygon(${p(x, H / 2)}, ${p(x + q, y)}, ${p(W - x - q, y)}, ${p(W - x, H / 2)}, ${p(W - x - q, H - y)}, ${p(x + q, H - y)})`;
      m.style.transform = `scale(${(1 + 0.22 * (1 - e)).toFixed(4)})`;
    };
    const ask = () => { if (near && !raf) raf = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; ask(); }, { rootMargin: "25% 0px" });
    draw();
    io.observe(el);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <div ref={box} className={`relative overflow-hidden ${className}`}>
      <div ref={frame} className="absolute inset-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- transformed every frame; next/image adds nothing here */}
        <img ref={img} src={src} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" style={{ objectPosition: pos }} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,19,38,0.28)_0%,rgba(11,19,38,0.12)_35%,rgba(11,19,38,0.88)_100%)]" />
      </div>
      {children}
    </div>
  );
}
