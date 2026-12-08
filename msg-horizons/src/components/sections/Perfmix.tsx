"use client";

import Image from "next/image";
import { facts } from "@/content/facts";
import type { Locale } from "@/content/i18n";
import PerfmixShowcase from "./PerfmixShowcase";

type Copy = {
  eyebrow: string; title: string; titleAccent: string; lead: string; visit: string; newTab: string;
  steps: { t: string; d: string }[];
  next: string; nextCta: string; separate: string; hint: string;
};

const copy: Record<Locale, Copy> = {
  en: {
    eyebrow: "Launched on MSG",
    title: "Perfmix went live",
    titleAccent: "on MSG's infrastructure.",
    lead: "Perfmix, MSG's own perfume and beauty store, launched on the same hub, crews, fleet and licences that MSG offers every seller. It is the proof that the route from idea to doorstep works.",
    visit: "Visit perfmix.com",
    newTab: "opens in a new tab",
    steps: [
      { t: "Stored", d: "Stock on MSG's racks at the hub" },
      { t: "Packed", d: "Picked and packed by MSG's crews" },
      { t: "Delivered", d: "MSG's own vans and drivers" },
      { t: "Tracked & paid", d: "Live tracking, cash collected" },
    ],
    next: "Your brand could be next.",
    nextCta: "Build my plan",
    separate: "Perfmix is a separate store at perfmix.com; its product pictures are its own.",
    hint: "Scroll through the store, section by section.",
  },
  ar: {
    eyebrow: "انطلق مع ام اس جي",
    title: "بيرفمكس انطلق",
    titleAccent: "على بنية ام اس جي.",
    lead: "بيرفمكس، متجر ام اس جي للعطور ومنتجات التجميل، انطلق على المركز والفرق والأسطول والتراخيص نفسها التي تقدّمها ام اس جي لكل بائع. وهو الدليل على أن الطريق من الفكرة إلى الباب يعمل.",
    visit: "زيارة perfmix.com",
    newTab: "يفتح في تبويب جديد",
    steps: [
      { t: "تخزين", d: "المخزون على رفوف ام اس جي في المركز" },
      { t: "تجهيز", d: "يُجهَّز ويُغلَّف بفرق ام اس جي" },
      { t: "توصيل", d: "مركبات ام اس جي ومناديبها" },
      { t: "تتبّع وتحصيل", d: "تتبّع مباشر وتحصيل النقد" },
    ],
    next: "علامتك قد تكون التالية.",
    nextCta: "ابنِ خطتي",
    separate: "بيرفمكس متجر مستقل على perfmix.com، وصور منتجاته من المتجر نفسه.",
    hint: "مرّر عبر المتجر، قسماً بقسم.",
  },
};

const S = facts.ownStore;

/**
 * Perfmix, MSG's own store, as MSG's launch story: what MSG put under it (stored, packed, delivered, tracked and
 * paid), then the store's own home page, section by section, full screen (PerfmixShowcase), each section linking out
 * to that collection. It ends on the plan builder. No price, promotion or shipping claim of the store is repeated.
 */
export default function Perfmix({ lang }: { lang: Locale }) {
  const c = copy[lang];
  return (
    <section id="perfmix" aria-labelledby="perfmix-title" data-theme="dark" className="relative isolate overflow-clip bg-[#0b1730] py-24 text-white lg:py-32">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(55%_50%_at_80%_10%,rgba(0,157,248,0.20),transparent_70%),radial-gradient(45%_45%_at_10%_90%,rgba(196,30,58,0.14),transparent_70%)]" />
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-bright rtl:tracking-normal">{c.eyebrow}</p>
            <div className="mt-5 inline-flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
              <Image src="/media/perfmix/wordmark.png" alt={S.name} width={500} height={78} priority className="h-6 w-auto" />
            </div>
            <h2 id="perfmix-title" data-mask-skip className="h-section mt-6 text-balance">
              {c.title} <span className="text-brand-mint">{c.titleAccent}</span>
            </h2>
            <p className="mt-5 max-w-xl text-lg text-white/75 text-pretty">{c.lead}</p>
            <a href={S.url} target="_blank" rel="noopener" className="group mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-white px-6 py-3 font-semibold text-[#0b1730] transition-transform hover:-translate-y-0.5">
              {c.visit}
              <span className="sr-only"> ({c.newTab})</span>
              <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
            </a>
          </div>
          {/* what MSG put under the launch */}
          <ol className="grid grid-cols-2 gap-3">
            {c.steps.map((s, i) => (
              <li key={s.t} className="relative rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/12">
                <span className="num font-mono text-[11px] text-brand-bright" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-2 font-display text-lg font-semibold">{s.t}</p>
                <p className="mt-1 text-sm text-white/70">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <p className="mx-auto mt-14 max-w-7xl px-5 text-xs text-white/55 lg:px-8">{c.hint}</p>
      <div className="mt-4">
        <PerfmixShowcase lang={lang} />
      </div>

      <div className="mx-auto mt-14 flex max-w-7xl flex-col items-start justify-between gap-5 px-5 sm:flex-row sm:items-center lg:px-8">
        <p className="font-display text-2xl font-semibold sm:text-3xl">{c.next}</p>
        <button type="button" data-plan-open className="btn-primary on-dark px-6 py-3.5">{c.nextCta}</button>
      </div>
      <p className="mx-auto mt-8 max-w-7xl px-5 text-xs text-white/50 lg:px-8">{c.separate}</p>
    </section>
  );
}
