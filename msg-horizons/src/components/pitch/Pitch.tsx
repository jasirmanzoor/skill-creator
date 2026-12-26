"use client";

import type { Dictionary, Locale } from "@/content/i18n";
import { pitchCopy } from "@/content/pitch";
import { whatsappLink } from "@/content/facts";
import TrackedLink from "../ui/TrackedLink";
import Image from "next/image";
import MotionGallery from "../ui/MotionGallery";
import { CheckIcon, WhatsAppIcon } from "../ui/icons";

const cross = (
  <span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#e5735c]/30">
    <svg viewBox="0 0 24 24" className="size-2.5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M7 7l10 10M17 7 7 17" /></svg>
  </span>
);
const check = (
  <span className="grid size-4 shrink-0 place-items-center rounded-full bg-brand-bright/30">
    <CheckIcon className="size-3" />
  </span>
);

/** one MSG photograph for each hard part, in the order of the rows */
const PHOTOS = [
  { src: "/media/msg/floor-sorting.webp", pos: "72% 60%" },
  { src: "/media/msg/hub-racks.webp", pos: "50% 60%" },
  { src: "/media/photos/van-desert-msg.webp", pos: "60% 55%" },
  { src: "/media/photos/courier-route-msg.webp", pos: "40% 40%" },
  { src: "/media/msg/outlet-counter-msg.webp", pos: "50% 45%" },
  { src: "/media/photos/manpower-msg.webp", pos: "50% 40%" },
];

const GALLERY: Record<Locale, { prev: string; next: string; go: string }> = {
  en: { prev: "Previous", next: "Next", go: "Go to {n}" },
  ar: { prev: "السابق", next: "التالي", go: "انتقل إلى {n}" },
};

/**
 * Why MSG, as one gallery (Framer's "Motion Gallery", ui/MotionGallery): the six hard parts of selling online, one card
 * each. Every card shows where the business gets stuck on its own, crossed out, and MSG's answer over a photograph of
 * MSG doing it. It replaced a twelve-panel scroll timeline, so the section is now about one screen tall.
 */
export default function Pitch({ t, lang }: { t: Dictionary; lang: Locale }) {
  const c = pitchCopy[lang];
  const g = GALLERY[lang];
  const total = String(c.rows.length).padStart(2, "0");
  const card = (i: number, active: boolean) => {
    const r = c.rows[i];
    return (
      <article className={`relative size-full overflow-hidden rounded-[22px] bg-[#0b1326] ring-1 ring-white/10 transition-[opacity,filter] duration-500 sm:rounded-[28px] ${active ? "" : "opacity-55 [filter:saturate(0.6)]"}`} dir={lang === "ar" ? "rtl" : "ltr"}>
        <Image src={PHOTOS[i].src} alt="" fill sizes="(min-width:1024px) 980px, 85vw" className="pointer-events-none select-none object-cover" style={{ objectPosition: PHOTOS[i].pos }} draggable={false} />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,19,38,0.7)_0%,rgba(11,19,38,0.15)_34%,rgba(11,19,38,0.25)_55%,rgba(11,19,38,0.94)_100%)]" />
        {/* on your own */}
        <div className="absolute inset-x-0 top-0 flex flex-wrap items-center gap-x-3 gap-y-2 p-5 sm:p-7">
          <span className="num font-mono text-xs font-semibold tracking-[0.14em] text-white/75" dir="ltr">{String(i + 1).padStart(2, "0")} / {total}</span>
          <span className="inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 text-xs font-semibold text-[#ffb3a3] ring-1 ring-[#e5735c]/40 backdrop-blur-md">
            {cross}{c.toggle[0]}
          </span>
          <span className="basis-full text-[15px] text-white/80 line-through decoration-[#e5735c]/70 decoration-2 sm:basis-auto sm:text-base">{r.pain}</span>
        </div>
        {/* with MSG */}
        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8 lg:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-bright/20 px-3 py-1.5 text-xs font-semibold text-brand-mint ring-1 ring-brand-bright/40 backdrop-blur-md">
            {check}{c.toggle[1]}
          </span>
          <p className={`mt-3 font-display text-[clamp(2.2rem,6vw,4.6rem)] font-semibold leading-none ${lang === "ar" ? "leading-[1.25]" : "tracking-[-0.04em]"}`}>{r.win}</p>
          <p className="mt-2 max-w-xl text-base leading-snug text-white/85 text-pretty sm:mt-3 sm:text-xl">{r.fix}</p>
        </div>
      </article>
    );
  };

  return (
    <section id="why" data-theme="dark" aria-labelledby="why-title" className="on-dark relative isolate scroll-mt-16 bg-pitch pb-14 pt-16 text-white lg:pb-24 lg:pt-24">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_40%_at_80%_0%,rgba(0,157,248,0.16),transparent_70%)]" />
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-bright rtl:tracking-normal">{c.eyebrow}</p>
        <div className="mt-3 grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <h2 id="why-title" className="h-scene">{c.title}</h2>
          <p className="max-w-xl text-lg leading-relaxed text-white/80 text-pretty lg:justify-self-end">{c.lead}</p>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-[96rem] px-0 lg:mt-14 lg:px-6">
        <div className="lg:px-2">
          <MotionGallery
            count={c.rows.length}
            render={card}
            label={c.toggleLabel}
            rtl={lang === "ar"}
            labels={{ prev: g.prev, next: g.next, go: (n) => g.go.replace("{n}", String(n)) }}
          />
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl px-5 max-lg:hidden lg:px-8">
        <div className="flex flex-col gap-6 rounded-3xl bg-white p-6 text-teal-deep ring-1 ring-white sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl rtl:tracking-normal">{c.close}</p>
            <p className="mt-2 text-teal-deep/75">{c.closeLead}</p>
          </div>
          <TrackedLink href={whatsappLink(t.wa.general)} target="_blank" rel="noopener noreferrer" event="whatsapp_click" props={{ location: "pitch" }}
            className="inline-flex min-h-12 shrink-0 items-center gap-2 self-start rounded-full px-5 py-3.5 font-semibold text-teal-deep ring-1 ring-teal/25 transition-colors hover:bg-sea-50 lg:self-auto">
            <WhatsAppIcon className="size-5 text-whatsapp" /> {c.talk}
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
