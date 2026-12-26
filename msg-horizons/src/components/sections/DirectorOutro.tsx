"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { Locale } from "@/content/i18n";
import { CITIES, CITY_SLUGS } from "@/content/cityPages";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import Logo from "../ui/Logo";
import LanyardPass from "../ui/LanyardPass";

const NAME = "Jasir Manzoor";
const EMAIL = "abdullah@msg-horizons.com";
const copy: Record<Locale, { eyebrow: string; role: string; roleShort: string; quote: [string, string]; label: string; cities: string; services: string; flip: string; tier: string; story: { title: string; text: string; alt: string } }> = {
  en: {
    eyebrow: "Leadership", role: "Operations Director, MSG Horizons", roleShort: "Operations Director",
    quote: ["Turning strategy into action.", "Delivering excellence every day."],
    label: "Jasir Manzoor's MSG Horizons pass", cities: "Delivering to", services: "Services", flip: "Turn the pass over", tier: "Executive",
    story: {
      title: "I slept where the work was.",
      text: "Earlier in my career we were launching a new last-mile system and building one of the largest delivery networks in the Kingdom. That is the standard I brought to MSG.",
      alt: "Jasir Manzoor asleep in an office chair on a warehouse floor, a sleep mask on and a phone in hand, a laptop open on the chair beside",
    },
  },
  ar: {
    eyebrow: "القيادة", role: "مدير العمليات، ام اس جي هورايزونز", roleShort: "مدير العمليات",
    quote: ["نحوّل الاستراتيجية إلى عمل.", "ونقدّم التميّز كل يوم."],
    label: "بطاقة Jasir Manzoor في ام اس جي هورايزونز", cities: "نوصل إلى", services: "الخدمات", flip: "اقلب البطاقة", tier: "تنفيذي",
    story: {
      title: "كنت أنام حيث العمل.",
      text: "في محطة سابقة من مسيرتي كنا نطلق نظاماً جديداً لتوصيل الميل الأخير ونبني واحدة من أكبر شبكات التوصيل في المملكة. هذا هو المستوى الذي جئت به إلى ام اس جي.",
      alt: "Jasir Manzoor نائماً على كرسي مكتب في أرضية مستودع، بقناع نوم وهاتف في اليد، وبجانبه حاسوب محمول مفتوح",
    },
  },
};

/**
 * A strip of end credits that rolls slowly upward, like a film's: set on its side so it fits the narrow margin beside
 * the pass. Its run is doubled so the roll never ends; under reduced motion it stands still.
 */
function Credits({ title, items, side }: { title: string; items: string[]; side: "start" | "end" }) {
  const run = (
    <span className="flex flex-col items-center gap-7 pb-7">
      <span className="font-semibold text-brand-mint/80">{title}</span>
      {items.map((x) => <span key={x}>{x}</span>)}
      <span aria-hidden="true" className="h-px w-3 bg-white/30" />
    </span>
  );
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-y-6 ${side === "start" ? "start-0" : "end-0"} w-7 overflow-hidden [mask-image:linear-gradient(180deg,transparent,#000_18%,#000_82%,transparent)] sm:w-9 lg:w-10`}>
      <div className="flex flex-col items-center whitespace-nowrap font-display text-[12px] uppercase tracking-[0.28em] text-white/45 [&>span>span]:[writing-mode:vertical-rl] motion-safe:animate-[credits-roll_70s_linear_infinite] sm:text-[13px] lg:text-sm rtl:tracking-normal">
        {run}{run}
      </div>
    </div>
  );
}

/**
 * The outro before the footer: MSG's Operations Director on an MSG staff pass hanging from a branded lanyard
 * (ui/LanyardPass, after Kern's Lanyard Pass). The strap carries MSG and his name and title; the pass shows his
 * portrait, name and position, and turns over to his line.
 */
export default function DirectorOutro({ lang, services }: { lang: Locale; services: string[] }) {
  const c = copy[lang];
  const reduce = useReducedMotion();
  // the closing lines glide up into place one after another, slowly, like a film's last titles
  const title = (d: number) => (reduce ? {} : {
    initial: { opacity: 0, y: 90 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 2.4, delay: d, ease: [0.16, 1, 0.3, 1] as const },
  });
  const cities = CITY_SLUGS.map((s) => CITIES[s][lang]);
  const front = (
    <span className="flex size-full flex-col bg-[#0b1730] text-white">
      <span className="flex items-center justify-between px-5 pb-3 pt-6">
        <Logo inverted variant="horizontal" height={22} />
        <span className="rounded-full bg-[#c9a24a]/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#e6c77a] ring-1 ring-[#c9a24a]/50 rtl:tracking-normal">{c.tier}</span>
      </span>
      <span className="relative mx-5 flex-1 overflow-hidden rounded-xl">
        <Image src="/leadership/coo.jpg" alt="" fill sizes="304px" className="object-cover [object-position:50%_18%]" draggable={false} />
        <span className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(11,23,48,0.9),transparent)]" />
      </span>
      <span className="px-5 pb-5 pt-4">
        <span className="block font-display text-[1.6rem] font-semibold leading-none tracking-[-0.02em]" dir="ltr">{NAME}</span>
        <span className="mt-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7fcbfb] rtl:tracking-normal">{c.roleShort}</span>
        <span className="mt-3 flex items-center gap-2">
          <span className="h-[3px] w-8 rounded-full bg-[#009df8]" />
          <span className="h-[3px] w-4 rounded-full bg-[#c9a24a]" />
          <span className="ms-auto flex items-center gap-1.5 text-[10.5px] text-white/80" dir="ltr">
            <svg viewBox="0 0 24 24" className="size-3.5 text-[#7fcbfb]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
            {EMAIL}
          </span>
        </span>
      </span>
    </span>
  );
  const back = (
    <span className="flex size-full flex-col justify-between bg-[linear-gradient(160deg,#13264a,#070f1f)] p-6 text-white">
      <Logo inverted variant="mark" height={34} />
      <span>
        <span className="block font-display text-2xl font-semibold leading-snug">{c.quote[0]} <span className="text-[#7fcbfb]">{c.quote[1]}</span></span>
        <span className="mt-5 block h-[2px] w-10 bg-[#c9a24a]" />
        <span className="mt-3 block font-semibold" dir="ltr">{NAME}</span>
        <span className="block text-xs text-white/65">{c.role}</span>
      </span>
    </span>
  );
  return (
    <section aria-labelledby="director-title" data-theme="dark" className="relative overflow-hidden bg-[#0b1326] px-5 py-14 text-white lg:px-8 lg:py-16">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(45%_60%_at_70%_30%,rgba(0,157,248,0.16),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="order-2 lg:order-1">
          <motion.p {...title(0)} className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-bright rtl:tracking-normal">{c.eyebrow}</motion.p>
          <motion.p {...title(0.25)} className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-balance rtl:tracking-normal">
            {c.quote[0]}{" "}
            <motion.span {...title(0.9)} className="inline-block text-brand-mint">{c.quote[1]}</motion.span>
          </motion.p>
          <motion.h2 {...title(1.4)} id="director-title" data-mask-skip className="mt-6 font-display text-xl font-semibold rtl:text-right" dir="ltr">{NAME}</motion.h2>
          <motion.p {...title(1.6)} className="mt-1 text-sm text-white/65">{c.role}</motion.p>
          <a href={`mailto:${EMAIL}`} dir="ltr" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20">
            <svg viewBox="0 0 24 24" className="size-4 text-brand-mint" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
            {EMAIL}
          </a>
          {/* the Operations Director's own story: a picture from earlier in their career, not an MSG site */}
          <motion.figure {...title(0.4)} data-director-story className="mt-9 flex max-w-xl items-center gap-5 border-t border-white/12 pt-8 sm:gap-7">
            <span className="relative block aspect-[4/5] w-32 shrink-0 -rotate-3 overflow-hidden rounded-xl shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)] ring-1 ring-white/20 sm:w-40">
              <Image src="/leadership/floor-story.webp" alt={c.story.alt} fill sizes="160px" className="object-cover" />
            </span>
            <figcaption>
              <span className="block font-display text-xl font-semibold leading-snug text-balance sm:text-2xl">{c.story.title}</span>
              <span className="mt-2.5 block text-sm leading-relaxed text-white/75">{c.story.text}</span>
            </figcaption>
          </motion.figure>
        </div>
        <div className="relative order-1 h-[42rem] sm:h-[44rem] lg:order-2">
          <Credits title={c.cities} items={cities} side="start" />
          <Credits title={c.services} items={services} side="end" />
          <LanyardPass front={front} back={back} strapText={`MSG HORIZONS · ${NAME.toUpperCase()}`} label={c.label} flipLabel={c.flip} />
        </div>
      </div>
    </section>
  );
}
