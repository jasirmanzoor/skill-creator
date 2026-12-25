"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CITIES, REGIONS, REGION_ORDER, citiesInRegion, type CitySlug } from "@/content/cityPages";
import { CITY_XY, MAP_H, MAP_W } from "@/content/cityXY";
import { facts } from "@/content/facts";
import type { Locale } from "@/content/i18n";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import CityCheck from "../CityCheck";
import { ArrowIcon } from "../ui/icons";

type Region = (typeof REGION_ORDER)[number];
const N = facts.coverage.cities.length;

const copy: Record<Locale, { title: string; lead: string; from: Record<"riyadh" | "sabya", string>; all: string; map: string }> = {
  en: {
    title: `${N} cities. Cash on delivery in every one.`,
    lead: "Choose a region to see how your orders reach it.",
    from: { riyadh: "From MSG's headquarters in Riyadh", sabya: "From MSG's own hub in Sabya" },
    all: "See all delivery cities",
    map: `Map of Saudi Arabia with the ${N} cities MSG delivers to`,
  },
  ar: {
    title: `${N} مدينة، والدفع عند الاستلام فيها جميعاً.`,
    lead: "اختر منطقة لترى كيف تصل إليها طلباتك.",
    from: { riyadh: "من مقر ام اس جي في الرياض", sabya: "من مركز ام اس جي في صبيا" },
    all: "كل مدن التوصيل",
    map: `خريطة السعودية وعليها ${N} مدينة توصل إليها ام اس جي`,
  },
};

/** the Jazan Region runs from MSG's Sabya hub, everywhere else from Riyadh (content/cityPages) */
const baseOf = (r: Region) => (r === "jazan" ? "sabya" : "riyadh");
const arc = (a: CitySlug, b: CitySlug) => {
  const [x1, y1] = CITY_XY[a], [x2, y2] = CITY_XY[b];
  const lift = Math.hypot(x2 - x1, y2 - y1) * 0.22;
  return `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - lift} ${x2} ${y2}`;
};

/**
 * Where MSG delivers: the Kingdom as a field of dots with every delivery city on it. The regions take turns, each
 * drawing its routes out of the site that serves it, until the visitor picks one; every city links to its own page.
 */
export default function Coverage({ lang }: { lang: Locale }) {
  const c = copy[lang];
  const reduce = useReducedMotion();
  const box = useRef<HTMLElement>(null);
  const [region, setRegion] = useState<Region>("riyadh");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || reduce || touched) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => setRegion((r) => REGION_ORDER[(REGION_ORDER.indexOf(r) + 1) % REGION_ORDER.length]), 2800);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); window.clearInterval(timer); };
  }, [reduce, touched]);

  const deck = useRef<HTMLUListElement>(null);
  const pick = (r: Region) => { setTouched(true); setRegion(r); };
  // the swiped-to card is the region on the map
  const onSwipe = () => {
    const el = deck.current;
    if (!el || !touched) return;
    const mid = el.getBoundingClientRect().left + el.clientWidth / 2;
    let best: Region = region, d = Infinity;
    for (const li of el.querySelectorAll<HTMLElement>("[data-region]")) {
      const b = li.getBoundingClientRect(), gap = Math.abs(b.left + b.width / 2 - mid);
      if (gap < d) { d = gap; best = li.dataset.region as Region; }
    }
    setRegion(best);
  };
  // while the regions take turns by themselves, their cards follow (inside the row: the page itself never moves)
  useEffect(() => {
    const el = deck.current, li = el?.querySelector<HTMLElement>(`[data-region="${region}"]`);
    if (!el || !li || touched || !el.clientWidth) return;
    const b = li.getBoundingClientRect(), e = el.getBoundingClientRect();
    el.scrollBy({ left: b.left + b.width / 2 - e.left - el.clientWidth / 2, behavior: "smooth" });
  }, [region, touched]);
  const base = baseOf(region);
  const on = citiesInRegion(region);
  const [lx, ly] = on.reduce(([x, y], s) => [x + CITY_XY[s][0] / on.length, Math.min(y, CITY_XY[s][1])], [0, MAP_H]);

  return (
    <section ref={box} id="coverage" data-theme="dark" aria-labelledby="coverage-title" className="on-dark scroll-mt-16 bg-pitch sec text-white">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
          <div className="lg:order-2">
            <h2 id="coverage-title" className="h-section">{c.title}</h2>
            <CityCheck lang={lang} className="mt-6" />
            <p className="mt-8 text-lg text-white/75 max-lg:hidden">{c.lead}</p>
            <ul className="mt-4 border-t border-white/15 max-lg:hidden">{REGION_ORDER.map((r) => <Row key={r} r={r} lang={lang} lit={r === region} pick={pick} />)}</ul>
          </div>

          <figure className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }} dir="ltr">
              {/* eslint-disable-next-line @next/next/no-img-element -- a static vector file */}
              <img src="/media/brand/ksa-dots.svg" alt="" loading="lazy" decoding="async" width={MAP_W} height={MAP_H} className="absolute inset-0 size-full" />
              <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label={c.map} className="absolute inset-0 size-full overflow-visible">
                {on.filter((s) => s !== base).map((s, i) => (
                  <motion.path key={`${region}-${s}`} d={arc(base, s)} fill="none" stroke="#009df8" strokeWidth="4" strokeLinecap="round"
                    initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }} />
                ))}
                {facts.coverage.cities.map((s) => {
                  const lit = s === base || on.includes(s);
                  return <circle key={s} cx={CITY_XY[s][0]} cy={CITY_XY[s][1]} r={lit ? 9 : 6} fill={lit ? "#fff" : "#7fcbfb"} stroke={lit ? "#009df8" : "#142240"} strokeWidth={lit ? 5 : 3} className="transition-all duration-500" />;
                })}
              </svg>
              <p aria-hidden="true" dir={lang === "ar" ? "rtl" : "ltr"} className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-[#fff] px-3 py-1.5 text-sm font-semibold text-[#1c2c51] transition-[left,top] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ left: `${Math.min(88, Math.max(14, (lx / MAP_W) * 100))}%`, top: `${(ly / MAP_H) * 100 - 3.5}%` }}>
                {REGIONS[region][lang]}
              </p>
            </div>
            <figcaption className="mt-4 text-sm text-white/75">{c.from[base]}</figcaption>
          </figure>

          <ul ref={deck} onScroll={onSwipe} onPointerDown={() => setTouched(true)} className="-mx-5 -mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
            {REGION_ORDER.map((r) => (
              <li key={r} data-region={r} className={`w-[72vw] max-w-xs shrink-0 snap-center rounded-2xl p-4 ring-1 transition-colors duration-300 ${r === region ? "bg-white/12 ring-brand-bright" : "bg-white/[0.04] ring-white/15"}`}>
                <button type="button" aria-pressed={r === region} onClick={() => pick(r)} className={`tap block w-full text-start font-semibold ${r === region ? "text-brand-mint" : "text-white/85"}`}>{REGIONS[r][lang]}</button>
                <span className="mt-1 flex flex-wrap gap-x-4">
                  {citiesInRegion(r).map((s) => (
                    <a key={s} href={`/${lang}/delivery/${s}`} onFocus={() => pick(r)} className="inline-flex min-h-11 items-center underline decoration-white/40 underline-offset-4">{CITIES[s][lang]}</a>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <a href={`/${lang}/delivery`} className="btn-primary on-dark mt-8 inline-flex items-center gap-2 px-6 py-3.5">{c.all} <ArrowIcon className="size-4 rtl:rotate-180" /></a>
      </div>
    </section>
  );
}

function Row({ r, lang, lit, pick }: { r: Region; lang: Locale; lit: boolean; pick: (r: Region) => void }) {
  return (
    <li className={`grid grid-cols-[minmax(0,9.5rem)_1fr] items-center gap-x-3 border-b border-white/15 transition-colors duration-500 ${lit ? "bg-white/[0.07]" : ""}`} onPointerEnter={(e) => { if (e.pointerType === "mouse") pick(r); }}>
      <button type="button" aria-pressed={lit} onClick={() => pick(r)} className={`min-h-12 px-3 py-2 text-start text-sm font-semibold transition-colors ${lit ? "text-brand-mint" : "text-white/75"}`}>{REGIONS[r][lang]}</button>
      <span className="flex flex-wrap gap-x-4 px-2">
        {citiesInRegion(r).map((s) => (
          <a key={s} href={`/${lang}/delivery/${s}`} onFocus={() => pick(r)} className="inline-flex min-h-11 items-center underline decoration-white/25 underline-offset-4 hover:decoration-white">{CITIES[s][lang]}</a>
        ))}
      </span>
    </li>
  );
}
