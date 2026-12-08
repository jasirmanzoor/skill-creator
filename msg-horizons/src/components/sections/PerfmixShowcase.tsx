"use client";

/* eslint-disable @next/next/no-img-element -- the store's own banners, pre-sized webp */
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { facts } from "@/content/facts";
import type { Locale } from "@/content/i18n";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const S = facts.ownStore;
const RATIO = 1440 / 685; // every banner on perfmix.com's home page has this shape

type Panel = { id: string; src: string; href: string; title: Record<Locale, string>; step: Record<Locale, string>; cta: Record<Locale, string> };

/** The store's own home-page sections, in the order they appear on perfmix.com, each paired with the part MSG runs. */
const PANELS: Panel[] = [
  { id: "womens", src: "/media/perfmix/womens.webp", href: S.categories.womens,
    title: { en: "Women's perfumes", ar: "عطور نسائية" },
    step: { en: "Stored on MSG's racks, counted and ready to pick.", ar: "على رفوف ام اس جي، معدودة وجاهزة للتجهيز." },
    cta: { en: "Shop women's perfumes", ar: "تسوّق العطور النسائية" } },
  { id: "unisex", src: "/media/perfmix/unisex.webp", href: S.categories.unisex,
    title: { en: "Unisex perfumes", ar: "عطور للجنسين" },
    step: { en: "Scanned, picked and packed by MSG's crews.", ar: "تمسحها فرق ام اس جي وتجهّزها وتغلّفها." },
    cta: { en: "Shop unisex perfumes", ar: "تسوّق العطور للجنسين" } },
  { id: "sets", src: "/media/perfmix/sets.webp", href: S.url,
    title: { en: "Perfume sets", ar: "أطقم العطور" },
    step: { en: "Out with MSG's own vans and in-house drivers.", ar: "تخرج مع مركبات ام اس جي ومناديبها." },
    cta: { en: "Shop perfume sets", ar: "تسوّق أطقم العطور" } },
  { id: "childrens", src: "/media/perfmix/childrens.webp", href: S.url,
    title: { en: "Children's perfumes", ar: "عطور الأطفال" },
    step: { en: "Tracked live to the door, cash on delivery collected.", ar: "تتبّع مباشر حتى الباب، وتحصيل عند الاستلام." },
    cta: { en: "Shop children's perfumes", ar: "تسوّق عطور الأطفال" } },
  { id: "mens", src: "/media/perfmix/mens.webp", href: S.categories.mens,
    title: { en: "Men's perfumes", ar: "عطور رجالية" },
    step: { en: "Every collection, one MSG line behind it.", ar: "كل المجموعات، وخلفها خط ام اس جي واحد." },
    cta: { en: "Shop men's perfumes", ar: "تسوّق العطور الرجالية" } },
];
const N = PANELS.length;
const WIPE = 0.24; // share of a panel's scroll spent wiping the next one in

const copy = {
  en: { label: "Perfmix, section by section", newTab: "opens in a new tab", run: "MSG runs" },
  ar: { label: "بيرفمكس، قسماً بقسم", newTab: "يفتح في تبويب جديد", run: "تديرها ام اس جي" },
};

/** the stage's size, so a banner can cover it and pan across exactly what is cropped */
function useStage(ref: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ w: 1280, h: 800 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

function Layer({ i, p, panel, lang, stage }: { i: number; p: MotionValue<number>; panel: Panel; lang: Locale; stage: { w: number; h: number } }) {
  const rtl = lang === "ar";
  const c = copy[lang];
  // cover the stage, then pan from the bottles to the store's own title as the panel scrolls by
  const imgH = Math.max(stage.h, stage.w / RATIO) * 1.04;
  const imgW = imgH * RATIO;
  const over = Math.max(0, imgW - stage.w);
  const a = (i - WIPE) / N, s = i / N, e = (i + 1) / N;
  const start = i === 0 ? 0 : a;
  const x = useTransform(p, [start, e], [0, -over]);
  const y = useTransform(p, [start, e], [-(imgH - stage.h) * 0.2, -(imgH - stage.h) * 0.8]);
  const scale = useTransform(p, [start, s, e], [1.22, 1.1, 1]);
  const rot = useTransform(p, [start, s], [i % 2 ? 1.6 : -1.6, 0]);
  const blur = useTransform(p, [start, start + (s - start) * 0.6, s], [10, 3, 0]);
  const filter = useTransform(blur, (b) => `blur(${b.toFixed(1)}px)`);
  // the wipe comes in from the reading side's end, with a bright edge riding it
  const wipe = useTransform(p, [a, s], [100, 0]);
  const clip = useTransform(wipe, (w) => (i === 0 ? "inset(0 0 0 0)" : rtl ? `inset(0 ${w}% 0 0)` : `inset(0 0 0 ${w}%)`));
  const edge = useTransform(wipe, (w) => `${rtl ? 100 - w : w}%`);
  const edgeOn = useTransform(p, [a, a + 0.01, s - 0.01, s], [0, 1, 1, 0]);
  // the caption arrives after the wipe and leaves before the next one
  const cap = useTransform(p, [s, s + 0.06, e - WIPE / N - 0.02, e - WIPE / N + 0.04], [0, 1, 1, i === N - 1 ? 1 : 0]);
  const capY = useTransform(cap, [0, 1], [28, 0]);
  return (
    <motion.div className="absolute inset-0 overflow-hidden bg-white" style={{ clipPath: clip, zIndex: i + 1 }}>
      <motion.img
        src={panel.src}
        alt={`${panel.title[lang]} · ${S.name}`}
        draggable={false}
        className="absolute left-0 top-0 max-w-none origin-center select-none will-change-transform"
        style={{ width: imgW, height: imgH, x, y, scale, rotate: rot, filter }}
      />
      {i > 0 && (
        <motion.span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-24 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(0,157,248,0.45)_45%,rgba(11,23,48,0.9)_50%,rgba(0,157,248,0.45)_55%,transparent)]" style={{ left: edge, opacity: edgeOn }} />
      )}
      <motion.div className="absolute bottom-40 start-4 end-4 max-w-md rounded-3xl bg-[#0b1730]/90 p-5 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-md sm:bottom-24 sm:start-10 sm:end-auto sm:p-6" style={{ opacity: cap, y: capY }}>
        <p className="num font-mono text-xs uppercase tracking-[0.18em] text-brand-mint rtl:font-sans rtl:tracking-normal">
          {S.name} · <span dir="ltr">{String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</span>
        </p>
        <h3 data-mask-skip className="mt-2 font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.03em] rtl:leading-[1.3] rtl:tracking-normal">{panel.title[lang]}</h3>
        <p className="mt-2 text-sm text-white/85 sm:text-base"><span className="font-semibold text-brand-mint">{c.run}:</span> {panel.step[lang]}</p>
        <a href={panel.href} target="_blank" rel="noopener" className="group mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0b1730] transition-transform hover:-translate-y-0.5">
          {panel.cta[lang]}
          <span className="sr-only"> ({c.newTab})</span>
          <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
        </a>
        <div aria-hidden="true" className="mt-5 flex gap-1.5">{PANELS.map((x, k) => <Pip key={x.id} i={k} p={p} />)}</div>
      </motion.div>
    </motion.div>
  );
}

function Pip({ i, p }: { i: number; p: MotionValue<number> }) {
  const fill = useTransform(p, [i / N, (i + 1) / N], [0, 1]);
  return (
    <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
      <motion.span className="block h-full origin-left bg-brand-mint rtl:origin-right" style={{ scaleX: fill }} />
    </span>
  );
}

/**
 * Perfmix's own home page, section by section, full screen: as the visitor scrolls, each of the store's category
 * banners wipes in over the last and the camera pans across it, from the bottles to the store's own title, zooming
 * out as it goes, while a caption says which part of the order MSG runs. The banners and their titles are the store's
 * own. Under reduced motion the same banners stand still, one after another.
 */
export default function PerfmixShowcase({ lang }: { lang: Locale }) {
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stage = useStage(stageRef);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const c = copy[lang];

  if (reduce) {
    return (
      <div role="region" aria-label={c.label} className="mx-auto grid max-w-7xl gap-6 px-5 lg:px-8">
        {PANELS.map((x, i) => (
          <figure key={x.id} className="overflow-hidden rounded-3xl bg-white ring-1 ring-white/10">
            <img src={x.src} alt={`${x.title[lang]} · ${S.name}`} className="aspect-[1440/685] w-full object-cover" />
            <figcaption className="flex flex-col gap-3 bg-[#0b1730] p-5 sm:flex-row sm:items-center sm:justify-between">
              <span><span className="num font-mono text-xs text-brand-mint" dir="ltr">{String(i + 1).padStart(2, "0")}</span> <span className="font-display text-xl font-semibold">{x.title[lang]}</span><span className="block text-sm text-white/75">{x.step[lang]}</span></span>
              <a href={x.href} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-[#0b1730]">{x.cta[lang]}<span className="sr-only"> ({c.newTab})</span></a>
            </figcaption>
          </figure>
        ))}
      </div>
    );
  }

  return (
    <div ref={track} role="region" aria-label={c.label} className="relative" style={{ height: `${N * 115 + 30}svh` }}>
      <div ref={stageRef} className="sticky top-0 h-svh w-full overflow-hidden bg-[#0b1730]">
        {PANELS.map((x, i) => <Layer key={x.id} i={i} p={scrollYProgress} panel={x} lang={lang} stage={stage} />)}
      </div>
    </div>
  );
}
