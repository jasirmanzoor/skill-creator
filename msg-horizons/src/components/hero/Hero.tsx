"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { heroCopy } from "@/content/hero";
import { experience, NEED_STAGES, NEEDS_BY_STAGE, type NeedStage } from "@/content/experience";
import { whatsappLink } from "@/content/facts";
import type { Dictionary, Locale } from "@/content/i18n";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useSideTrack } from "@/lib/use-side-track";
import RaysLayer from "../fx/RaysLayer";
import TrackedLink from "../ui/TrackedLink";
import { ArrowIcon, WhatsAppIcon } from "../ui/icons";
import { NeedIcon } from "../operation/StageParts";
import Reel from "./Reel";

type NeedsC = (typeof experience)["en"]["needs"];

/** MSG's own photographs, one per stage: the hub, its racks, the fleet and the outlet counter */
const PHOTO: Record<NeedStage, { src: string; pos: string }> = {
  setup: { src: "/media/msg/sabya-front.webp", pos: "50% 12%" },
  store: { src: "/media/msg/sabya-floor.webp", pos: "36% 50%" },
  deliver: { src: "/media/msg/livery-yard.webp", pos: "80% 50%" },
  settle: { src: "/media/msg/outlet-counter-msg.webp", pos: "30% 50%" },
};
/** the film, then the four stages */
const STOPS = 1 + NEED_STAGES.length;

/**
 * First screen: MSG's brand film (Reel) behind the promise. Scrolling on, the page travels sideways instead of down:
 * the film slides away and one order goes through MSG's four stages, set up, store, deliver and settle, each a
 * full-screen photograph with its answers, a van running along the route under them. Then the page goes on down.
 * Under reduced motion the film and the four stages simply follow one another.
 */
export default function Hero({ t, lang }: { t: Dictionary; lang?: Locale }) {
  const L: Locale = lang ?? "en";
  const c = heroCopy[L];
  const n = experience[L].needs;
  const rtl = L === "ar";
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const { pos, index, go } = useSideTrack(section, STOPS);
  const x = useTransform(pos, (v) => `${(rtl ? 1 : -1) * v * 100}%`);
  const railIn = useTransform(pos, [0.35, 0.9], [0, 1]);
  const hint = useTransform(pos, [0, 0.12], [1, 0]);

  // the first screen comes first: the next picture along is fetched once the page has loaded, the rest at the first move
  const [photos, setPhotos] = useState(0);
  useEffect(() => {
    let t = 0;
    const first = () => { t = window.setTimeout(() => setPhotos((n) => Math.max(n, 1)), 900); };
    if (document.readyState === "complete") first();
    else window.addEventListener("load", first, { once: true });
    return () => { window.clearTimeout(t); window.removeEventListener("load", first); };
  }, []);
  useEffect(() => {
    const on = () => { setPhotos(NEED_STAGES.length); off(); };
    const events = ["scroll", "wheel", "touchstart", "keydown", "pointermove"] as const;
    const off = () => events.forEach((e) => window.removeEventListener(e, on));
    events.forEach((e) => window.addEventListener(e, on, { passive: true, once: true }));
    return off;
  }, []);

  // the opening (see "Hero opening" in globals.css) yields to the first scroll, touch or key press
  useEffect(() => {
    const el = section.current;
    if (!el || reduce || el.dataset.intro === "skip") return;
    const skip = () => { el.dataset.intro = "skip"; off(); };
    const onScroll = () => { if (window.scrollY > 24) skip(); };
    const done = window.setTimeout(skip, 4200); // it has finished: later re-renders must never replay it
    const off = () => {
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(done);
    };
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    window.addEventListener("keydown", skip);
    window.addEventListener("scroll", onScroll, { passive: true });
    return off;
  }, [reduce]);

  const promise = (
    <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 text-white sm:px-5 lg:px-8 lg:pb-24">
      <p className="hi hi-fade inline-flex items-center gap-2 self-start rounded-full bg-black/35 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur" style={{ ["--hi" as string]: "0s" }}>
        <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-brand-bright/70 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-brand-bright" /></span>
        {c.live}
      </p>
      <h1 id="hero-title" data-mask-skip className="mt-4 font-display text-[clamp(2.3rem,4.6vw,3.9rem)] font-semibold leading-[1.02] tracking-[-0.03em] [word-spacing:0.06em] text-balance [text-shadow:0_2px_30px_rgba(0,0,0,0.45)] rtl:[word-spacing:normal] rtl:leading-[1.25] rtl:tracking-normal">
        <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em] lg:whitespace-nowrap"><span className="hi hi-line block" style={{ ["--hi" as string]: "0s" }}>{c.title[0]}</span></span>
        <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em] text-brand-mint lg:whitespace-nowrap"><span className="hi hi-line block" style={{ ["--hi" as string]: "0.08s" }}>{c.title[1]}</span></span>
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 text-pretty sm:text-lg">{c.lead}</p>
      <div className="hi hi-rise mt-6 flex flex-wrap items-center gap-3" style={{ ["--hi" as string]: "0.25s" }}>
        <TrackedLink href={whatsappLink(t.wa.general)} target="_blank" rel="noopener noreferrer" event="whatsapp_click" props={{ location: "hero" }}
          className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3.5 font-semibold text-white shadow-[var(--shadow-float)] transition-transform hover:-translate-y-0.5 active:translate-y-0">
          <WhatsAppIcon className="size-5" /> {c.ctaTalk}
        </TrackedLink>
        <a href="#estimate" className="inline-flex items-center gap-2 rounded-full bg-white/12 px-6 py-3.5 font-semibold text-white ring-1 ring-white/35 backdrop-blur transition-colors hover:bg-white/20">
          {c.ctaPrice}
        </a>
      </div>
    </div>
  );

  if (reduce) {
    return (
      <section id="hero" ref={section} aria-labelledby="hero-title" className="relative bg-deep">
        <div data-theme="dark" className="relative h-[100svh] min-h-[640px] overflow-hidden">
          <Reel lang={L} />
          <Scrim />
          <div className="absolute inset-0 pt-20">{promise}</div>
        </div>
        <div id="sellers" data-theme="dark" className="scroll-mt-16">
          {NEED_STAGES.map((st, i) => (
            <div key={st} className="relative h-[86svh] min-h-[36rem] overflow-hidden"><Stage n={n} st={st} i={i} on load /></div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="hero" data-track-room="" ref={section} suppressHydrationWarning aria-labelledby="hero-title" className="relative h-[290svh] bg-deep lg:h-[340svh]">
      {/* runs before first paint: a returning visitor, or a page restored part-way down, skips the opening */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
      {/* where "one order through MSG" begins: the first stage, a quarter of the way along the track */}
      <div id="sellers" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-[calc(47.5svh+64px)] lg:top-[calc(60svh+64px)]" />
      <div data-theme="dark" className="sticky top-0 h-[100svh] overflow-clip">
        <motion.div data-track="" style={{ x }} className="flex h-full will-change-transform">
          <div inert={index !== 0} className="relative h-full w-full shrink-0 overflow-hidden">
            <Slow pos={pos} at={0} rtl={rtl}><Reel idle={index > 0} lang={L} /></Slow>
            <RaysLayer className="z-[3]" />
            <Scrim />
            <div className="absolute inset-0 z-[5] pt-20">{promise}</div>
          </div>
          {NEED_STAGES.map((st, i) => (
            <div key={st} className="relative h-full w-full shrink-0 overflow-hidden">
              <Stage n={n} st={st} i={i} on={index === i + 1} load={photos > i} pos={pos} rtl={rtl} />
            </div>
          ))}
        </motion.div>

        {/* the route: the four stages as stops, a van carrying the order along them */}
        <motion.nav aria-label={c.rail} inert={index === 0} style={{ opacity: railIn }} className="absolute inset-x-0 bottom-[6rem] z-10 lg:bottom-9">
          <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8">
            <Route pos={pos} rtl={rtl} />
            <ol className="grid grid-cols-4">
              {NEED_STAGES.map((st, i) => (
                <li key={st}>
                  <button type="button" onClick={() => go(i + 1)} aria-current={index === i + 1 ? "step" : undefined}
                    className={`tap w-full pt-2.5 text-start text-sm font-semibold transition-colors duration-300 lg:text-base ${index === i + 1 ? "text-white" : "text-white/60 hover:text-white"}`}>
                    {n.stages[st].t}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </motion.nav>

        <motion.p aria-hidden="true" style={{ opacity: hint }} className="pointer-events-none absolute inset-x-0 bottom-3 z-[7] hidden flex-col items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80 lg:flex rtl:tracking-normal">
          <span className="hi hi-fade" style={{ ["--hi" as string]: "1.2s" }}>{c.scroll}</span>
          <ArrowIcon className="size-4 motion-safe:animate-pulse rtl:rotate-180" />
        </motion.p>
      </div>
    </section>
  );
}

/** the picture inside a panel moves slower than the panel, so the track has depth */
function Slow({ pos, at, rtl, children }: { pos: MotionValue<number>; at: number; rtl: boolean; children: React.ReactNode }) {
  const x = useTransform(pos, (v) => `${(rtl ? -1 : 1) * Math.max(-1, Math.min(1, v - at)) * 32}%`);
  return <motion.div style={{ x }} className="absolute inset-0">{children}</motion.div>;
}

/** one stage of the order: a full-screen photograph, the stage's name set large, and MSG's answers */
function Stage({ n, st, i, on, load, pos, rtl = false }: { n: NeedsC; st: NeedStage; i: number; on: boolean; load: boolean; pos?: MotionValue<number>; rtl?: boolean }) {
  const photo = load ? <Image src={PHOTO[st].src} alt="" fill loading="eager" sizes="(min-width:1024px) 100vw, 170vw" className="object-cover" style={{ objectPosition: PHOTO[st].pos }} /> : null;
  return (
    <article className="absolute inset-0 bg-[#0b1326] text-white">
      {/* on a phone the picture keeps the top of the screen, whole, and the words sit under it */}
      <div className="absolute inset-x-0 top-0 h-[56%] overflow-hidden lg:h-full">{pos ? <Slow pos={pos} at={i + 1} rtl={rtl}>{photo}</Slow> : photo}</div>
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[56.5%] bg-[linear-gradient(180deg,rgba(11,19,38,0.6)_0%,rgba(11,19,38,0)_24%,rgba(11,19,38,0)_52%,#0b1326_98%)] lg:h-full lg:bg-[linear-gradient(180deg,rgba(11,19,38,0.6)_0%,rgba(11,19,38,0)_26%,rgba(11,19,38,0.3)_50%,rgba(11,19,38,0.94)_100%)]" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end gap-4 px-4 pb-[11.5rem] sm:px-5 lg:grid lg:grid-cols-[1fr_minmax(0,30rem)] lg:content-end lg:items-end lg:gap-16 lg:px-8 lg:pb-36">
        <div>
          <p className="flex items-center gap-3 text-sm font-semibold text-brand-mint sm:text-base">
            <span className="num" dir="ltr">0{i + 1} / 0{NEED_STAGES.length}</span>
            <span>{n.stages[st].d}</span>
          </p>
          <h2 data-mask-skip className="mt-1 font-display text-[clamp(4.2rem,21vw,6.5rem)] font-semibold leading-[0.92] tracking-[-0.05em] lg:text-[clamp(7rem,11vw,11rem)] rtl:text-[clamp(3.4rem,16vw,5rem)] rtl:leading-[1.2] rtl:tracking-normal lg:rtl:text-[clamp(5rem,8vw,8rem)]">{n.stages[st].t}</h2>
        </div>
        <ul data-stage-answers data-inview={on || undefined} className="needs-grid divide-y divide-white/15 border-t border-white/15 lg:rounded-3xl lg:border lg:bg-[#0b1326]/80 lg:px-6 lg:py-2">
          {NEEDS_BY_STAGE[st].map((id) => (
            <li key={id} className="flex items-center gap-3.5 py-2.5 lg:gap-4 lg:py-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-bright ring-1 ring-white/20 lg:size-12 [&_svg]:size-6 lg:[&_svg]:size-7"><NeedIcon id={id} /></span>
              <span className="min-w-0">
                <span className="block text-sm text-white/75 max-lg:hidden">{n.items[id].q}</span>
                <span className="block text-[15px] font-semibold leading-snug text-pretty lg:text-lg">{n.items[id].a}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/** the line under the stages: it fills as the order moves, with MSG's van at its head */
function Route({ pos, rtl }: { pos: MotionValue<number>; rtl: boolean }) {
  // the four stops sit at the start of each quarter; the van leaves the first one as the first stage arrives
  const k = useTransform(pos, (v) => Math.min(1, Math.max(0, (v - 1) / NEED_STAGES.length + 0.09)));
  const scaleX = useTransform(k, (v) => v);
  const van = useTransform(k, (v) => `${(rtl ? -1 : 1) * v * 100}%`);
  return (
    <div aria-hidden="true" className="relative h-7">
      <span className="absolute inset-x-0 bottom-0 border-b-2 border-dashed border-white/30" />
      <motion.span style={{ scaleX }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand-bright rtl:origin-right" />
      <motion.span style={{ x: van }} className="absolute inset-x-0 bottom-0.5">
        <Van className="-ms-5 h-6 w-10 text-white rtl:-scale-x-100" />
      </motion.span>
    </div>
  );
}

/** a delivery van from the side, facing the way the page travels */
export function Van({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 24" className={className} aria-hidden="true">
      <path d="M3 4.5A2.5 2.5 0 0 1 5.5 2h19c3 0 5.4 1.2 7.2 3.6L35 10l2.6 1.3A2.5 2.5 0 0 1 39 13.5V18a1.5 1.5 0 0 1-1.5 1.5H3Z" fill="currentColor" />
      <path d="M25.5 4.5h-1V10h7.7l-2-3c-1.2-1.7-2.7-2.5-4.7-2.5Z" fill="#142240" />
      <path d="m11 7 4 4-4 4h3l4-4-4-4Z" fill="#009df8" />
      <circle cx="11" cy="19.5" r="3.7" fill="#142240" stroke="currentColor" strokeWidth="1.4" /><circle cx="31" cy="19.5" r="3.7" fill="#142240" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** darkens the lower part of a photo so the copy over it stays readable */
function Scrim() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,19,38,0.55)_0%,rgba(11,19,38,0)_22%,rgba(11,19,38,0)_42%,rgba(11,19,38,0.82)_100%)] lg:bg-[linear-gradient(180deg,rgba(11,19,38,0.5)_0%,rgba(11,19,38,0)_20%,rgba(11,19,38,0)_45%,rgba(11,19,38,0.85)_100%)]" />
  );
}

const INTRO_GATE = `try{var s=document.currentScript.parentElement;if(sessionStorage.getItem("msg-intro")||window.scrollY>40)s.dataset.intro="skip";else sessionStorage.setItem("msg-intro","1")}catch(e){}`;
