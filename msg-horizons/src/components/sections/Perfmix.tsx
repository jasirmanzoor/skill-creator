"use client";

/* eslint-disable @next/next/no-img-element -- the store's own banners, pre-sized webp */
import { useEffect, useRef, useState } from "react";
import { facts } from "@/content/facts";
import type { Locale } from "@/content/i18n";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Copy = {
  eyebrow: string; title: string; titleAccent: string; lead: string; visit: string; newTab: string; window: string;
  steps: { t: string; d: string }[];
  next: string; nextCta: string; separate: string;
};

const copy: Record<Locale, Copy> = {
  en: {
    eyebrow: "Launched on MSG",
    title: "Perfmix went live",
    titleAccent: "on MSG's infrastructure.",
    lead: "Perfmix, MSG's own perfume and beauty store, runs on the same hub, crews, fleet and licences MSG offers every seller: the proof that the route from idea to doorstep works.",
    visit: "Visit perfmix.com",
    newTab: "opens in a new tab",
    window: "Perfmix's home page",
    steps: [
      { t: "Stored", d: "Stock on MSG's racks at the Sabya hub, counted and ready to pick." },
      { t: "Packed", d: "Scanned, picked and packed by MSG's own crews." },
      { t: "Delivered", d: "MSG's own vans and in-house drivers, to the door." },
      { t: "Tracked & paid", d: "Tracked live, cash on delivery collected and paid back." },
    ],
    next: "Your brand could be next.",
    nextCta: "Build my plan",
    separate: "Perfmix is a separate store at perfmix.com; its pictures are its own.",
  },
  ar: {
    eyebrow: "انطلق مع ام اس جي",
    title: "بيرفمكس انطلق",
    titleAccent: "على بنية ام اس جي.",
    lead: "بيرفمكس، متجر ام اس جي للعطور ومنتجات التجميل، يعمل على المركز والفرق والأسطول والتراخيص نفسها التي تقدّمها ام اس جي لكل بائع: الدليل على أن الطريق من الفكرة إلى الباب يعمل.",
    visit: "زيارة perfmix.com",
    newTab: "يفتح في تبويب جديد",
    window: "الصفحة الرئيسية لبيرفمكس",
    steps: [
      { t: "تخزين", d: "المخزون على رفوف ام اس جي في مركز صبيا، معدود وجاهز للتجهيز." },
      { t: "تجهيز", d: "تمسحه فرق ام اس جي وتجهّزه وتغلّفه." },
      { t: "توصيل", d: "مركبات ام اس جي ومناديبها، حتى الباب." },
      { t: "تتبّع وتحصيل", d: "تتبّع مباشر، وتحصيل النقد عند الاستلام وتحويله." },
    ],
    next: "علامتك قد تكون التالية.",
    nextCta: "ابنِ خطتي",
    separate: "بيرفمكس متجر مستقل على perfmix.com، وصوره من المتجر نفسه.",
  },
};

const S = facts.ownStore;
// the store's own home-page banners, in its order
const BANNERS = ["womens", "unisex", "sets", "childrens", "mens"].map((n) => `/media/perfmix/${n}.webp`);

const ICONS = [
  <path key="s" d="M3 21V9l9-6 9 6v12M7 21v-8h10v8M7 17h10" />,
  <g key="p"><path d="M21 8 12 3 3 8v8l9 5 9-5Z" /><path d="m3 8 9 5 9-5M12 13v8" /></g>,
  <g key="d"><path d="M14 18V6H2v12h2M14 9h4l4 4v5h-2" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></g>,
  <g key="t"><path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></g>,
];

/** a small window onto the store's home page: its banners turn over slowly while it is on screen */
function StoreWindow({ c }: { c: Copy }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLAnchorElement>(null);
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (reduce || !seen) return;
    const id = window.setInterval(() => setAt((n) => (n + 1) % BANNERS.length), 3400);
    return () => window.clearInterval(id);
  }, [reduce, seen]);
  return (
    <a ref={box} href={S.url} target="_blank" rel="noopener" aria-label={`${c.window}: ${c.visit} (${c.newTab})`}
      className="group block overflow-hidden rounded-2xl bg-white/10 p-1.5 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)] ring-1 ring-white/25 transition-transform duration-300 hover:-translate-y-1">
      <div className="overflow-hidden rounded-xl bg-white">
        <div className="flex items-center gap-3 border-b border-black/5 bg-[#f3f5f9] px-4 py-2.5" dir="ltr">
          <span aria-hidden="true" className="flex gap-1.5"><i className="size-2.5 rounded-full bg-[#d5dae4]" /><i className="size-2.5 rounded-full bg-[#d5dae4]" /><i className="size-2.5 rounded-full bg-[#d5dae4]" /></span>
          <span className="mx-auto rounded-full bg-white px-4 py-1 font-mono text-xs text-[#556079] ring-1 ring-black/5">perfmix.com</span>
          <svg viewBox="0 0 24 24" className="size-4 text-[#556079] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
        </div>
        <div className="relative aspect-[1440/685] overflow-hidden">
          {BANNERS.map((src, i) => (
            <img key={src} src={src} alt="" aria-hidden="true" loading="lazy" decoding="async"
              className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[1200ms] ease-out ${i === at ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`} />
          ))}
        </div>
      </div>
    </a>
  );
}

/**
 * Perfmix, MSG's own store, told as MSG's capability: the four parts of every order MSG runs behind it, beside a
 * small window onto the store's home page that links out to perfmix.com, where the store itself lives. Styled like
 * the services list above it. No price, promotion or shipping claim of the store is repeated.
 */
export default function Perfmix({ lang }: { lang: Locale }) {
  const c = copy[lang];
  return (
    <section id="perfmix" aria-labelledby="perfmix-title" data-theme="dark" className="relative scroll-mt-16 border-t border-white/10 bg-deep pb-24 pt-24 text-white lg:pb-32 lg:pt-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-bright rtl:tracking-normal">{c.eyebrow}</p>
        <div className="mt-3 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <h2 id="perfmix-title" className="h-section text-balance">
            {c.title} <span className="text-brand-mint">{c.titleAccent}</span>
          </h2>
          <p className="max-w-md text-lg text-white/75 text-pretty lg:justify-self-end">{c.lead}</p>
        </div>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <StoreWindow c={c} />
            <a href={S.url} target="_blank" rel="noopener" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-teal-deep transition-transform duration-200 hover:-translate-y-0.5">
              {c.visit}
              <span className="sr-only"> ({c.newTab})</span>
              <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
            </a>
            <p className="mt-4 text-xs text-white/50">{c.separate}</p>
          </div>

          {/* what MSG runs behind every Perfmix order, in the services list's form */}
          <ol className="relative">
            {c.steps.map((s, i) => (
              <li key={s.t} className="relative grid grid-cols-[2.75rem_1fr] gap-x-4 py-6 sm:grid-cols-[4rem_1fr] sm:gap-x-8 lg:py-7">
                {i === 0 ? <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-white/15" /> : null}
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-white/15" />
                <span aria-hidden="true" dir="ltr" className="pt-2 font-mono text-sm tabular-nums text-brand-bright sm:text-base">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0">
                  <p className="flex items-center gap-3 font-display text-[clamp(1.4rem,2.6vw,2.2rem)] font-semibold leading-[1.1] tracking-[-0.03em] rtl:leading-[1.35] rtl:tracking-normal">
                    <span aria-hidden="true" className="hidden size-10 shrink-0 place-items-center rounded-xl bg-brand-bright/15 text-brand-bright ring-1 ring-brand-bright/40 sm:grid">
                      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONS[i]}</svg>
                    </span>
                    {s.t}
                  </p>
                  <p className="max-w-[34rem] pt-2 text-base leading-relaxed text-white/75 text-pretty sm:text-lg">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <p className="font-display text-2xl font-semibold sm:text-3xl">{c.next}</p>
          <button type="button" data-plan-open className="btn-primary on-dark px-6 py-3.5">{c.nextCta}</button>
        </div>
      </div>
    </section>
  );
}
