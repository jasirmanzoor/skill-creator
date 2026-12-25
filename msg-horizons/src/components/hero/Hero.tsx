"use client";

import RaysLayer from "../fx/RaysLayer";
import { SPRING_SMOOTH } from "@/lib/motion";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { heroCopy, type HeroLane } from "@/content/hero";
import { experience, NEED_STAGES, NEEDS_BY_STAGE } from "@/content/experience";
import { scrollToY } from "@/lib/scroller";
import { whatsappLink } from "@/content/facts";
import { RATE_CARD, rateFor, TIER_FROM, type Lane } from "@/content/redsea";
import type { Dictionary, Locale } from "@/content/i18n";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { usePlan } from "../PlanContext";
import TrackedLink from "../ui/TrackedLink";
import { WhatsAppIcon } from "../ui/icons";
import { STAGE_COUNT } from "./HeroMap";
import { NeedIcon, StageCard } from "../operation/StageParts";
import QuoteCard from "./QuoteCard";
import Reel from "./Reel";
import Typewriter from "../ui/typewriter";
import { Chip, CommandBackdrop, ConsoleWindow, Depth, fadeUp, OrderTicker, PartnerLine, Strengths, VanIcon } from "./Command";

/*
 * The scroll through the hero: the walk-in (the film pushing out to the network) takes the first WALK of it, the
 * network console holds for HOLD, then one order's four stages (set up, store, deliver, settle) share the rest,
 * played inside the same console. It is plain scroll: nothing snaps or glides on its own.
 */
const WALK = 0.213, HOLD = 0.123, STEP = (1 - WALK - HOLD) / STAGE_COUNT;
const stageAt = (v: number) => (v < WALK + HOLD ? -1 : Math.min(STAGE_COUNT - 1, Math.floor((v - WALK - HOLD) / STEP)));
/** the console's resting tilt toward the visitor (degrees); it eases to about half while an order plays */
const TILT = { x: 9, y: 13 };
const RATE_LANE: Record<HeroLane, Lane> = { intra: "intra", inter: "inter", sabya: "sabyaMajor" };


/**
 * First screen: MSG's brand film (Reel), behind the promise. Scrolling pushes the camera into the film, and the view
 * pulls out to MSG's network as a control console: the network
 * live on the map, one order walking through every step MSG owns, the price from MSG's own rate card and the
 * verified figures under it. Scrolling on, the same console plays one order through set up, store, deliver and
 * settle: the map's camera goes where each stage happens, the stage's card comes forward, its answers take the
 * copy column and a rail under it tracks the order. Under reduced motion the scenes simply stack.
 */
export default function Hero({ t, lang }: { t: Dictionary; lang?: Locale }) {
  const L: Locale = lang ?? "en";
  const c = heroCopy[L];
  const rtl = L === "ar";
  const reduce = useReducedMotion();
  const staged = !reduce;
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  // the price being built is shared with the rest of the page (PlanContext)
  const { quote, setQuote } = usePlan();
  const lane: HeroLane = quote.lane === "intra" || quote.lane === "inter" ? quote.lane : "sabya";
  const orders = quote.orders;
  const rate = rateFor(RATE_LANE[lane], orders);
  const setLane = (l: HeroLane) => setQuote({ lane: RATE_LANE[l] });
  const setOrders = (n: number) => setQuote({ orders: n });
  const [beat, setBeat] = useState(1);
  const [stage, setStage] = useState(-1);
  const [priceOpen, setPriceOpen] = useState(false);
  const inStage = staged && beat === 3 && stage >= 0;
  const n = experience[L].needs;
  const guide = experience[L].journey.ui.guideItems;

  // the walk-in is driven by scroll through the (tall) section
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  // copied into plain motion values so every layer reads the same progress
  const p = useMotionValue(0);
  // how far through the four stages the scroll is (0 → 1), for the stage rail's fill
  const sp = useMotionValue(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const w = Math.min(1, v / WALK);
    p.set(w);
    const b = w < 0.2 ? 1 : w < 0.4 ? 2 : 3;
    setBeat((x) => (x === b ? x : b));
    const s = stageAt(v);
    setStage((x) => (x === s ? x : s));
    if (b !== 3 || s >= 0) setPriceOpen(false); // the quote belongs to the network view
    sp.set(Math.max(0, (v - WALK - HOLD) / (1 - WALK - HOLD)));
  });
  // the stage rail jumps to the middle of a stage's stretch of scroll
  const goStage = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + (el.offsetHeight - window.innerHeight) * (WALK + HOLD + (i + 0.5) * STEP));
  };

  // the opening (see "Hero opening" in globals.css) yields to the first scroll, touch or key press
  useEffect(() => {
    const el = section.current;
    if (!el || !staged || el.dataset.intro === "skip") return;
    const skip = () => { el.dataset.intro = "skip"; off(); };
    const onScroll = () => { if (window.scrollY > 24) skip(); };
    const off = () => {
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(done);
    };
    const done = window.setTimeout(skip, 4200); // it has finished: later re-renders must never replay it
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    window.addEventListener("keydown", skip);
    window.addEventListener("scroll", onScroll, { passive: true });
    return off;
  }, [staged]);

  // the header picks its colours from the section under it; tell it when the scene changes
  useEffect(() => { window.dispatchEvent(new Event("scroll")); }, [beat]);

  useEffect(() => {
    if (!priceOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPriceOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [priceOpen]);

  // pointer parallax: the console leans toward the pointer
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { ...SPRING_SMOOTH }), sy = useSpring(my, { ...SPRING_SMOOTH });
  const onMove = (e: React.PointerEvent) => {
    if (!staged || e.pointerType !== "mouse" || !frame.current) return;
    const r = frame.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  // the push into the film
  const zk = useTransform(p, [0.05, 0.6], [0, 1], { clamp: true });
  const zoom = useTransform(() => 1 + 1.8 * zk.get() ** 3);
  // no filter at all until the walk-in begins: a standing blur(0px) keeps this full-screen layer on the slow filter path
  const facadeFx = useTransform(p, (v) => {
    // and none again once the veil has covered the film: a hidden full-screen blur still costs every frame
    if (v <= 0.15 || v >= 0.6) return "none";
    const k = Math.min(1, (v - 0.15) / 0.35);
    return `blur(${10 * k}px) brightness(${1 - 0.7 * k})`;
  });
  const veil = useTransform(p, [0.3, 0.55], [0, 1]);
  const uiOut = useTransform(p, [0, 0.06, 0.2], [1, 1, 0]);
  const uiY = useTransform(p, [0, 0.2], [0, -70]);
  const hint = useTransform(p, [0, 0.05], [1, 0]);


  // out to the network: the console rises out of the night and settles, tilted toward the visitor
  const cO = useTransform(p, [0.4, 0.75], [0, 1]);
  const cBack = useTransform(p, [0.3, 0.55], [0, 1]);
  const cLift = useTransform(p, [0.4, 1], [70, 0]);
  const cScale = useTransform(p, [0.4, 1], [0.9, 1]);
  const tiltTo = useMotionValue(1);
  useEffect(() => { tiltTo.set(inStage ? 0.45 : 1); }, [inStage, tiltTo]);
  const tiltK = useSpring(tiltTo, { stiffness: 60, damping: 18 });
  const rise = useTransform(p, [0.4, 1], [1.8, 1]); // the console comes in steeper and settles to its lean
  const dir = rtl ? -1 : 1;
  const ry = useTransform(() => (-TILT.y * dir + sx.get() * 7) * tiltK.get());
  const rx = useTransform(() => (TILT.x * rise.get() - sy.get() * 6) * tiltK.get());

  // "Price a delivery": the quote opens over the console on wide screens; phones go to the card below the hero
  const openPrice = (e: React.MouseEvent) => {
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    e.preventDefault();
    setPriceOpen(true);
  };

  // the opening is MSG's brand film; scrolling pushes the camera into it on the way into the hub
  const facade = <Reel zoom={staged ? zoom : undefined} fx={staged ? facadeFx : undefined} idle={staged && beat !== 1} lang={L} />;

  const money = (v: number) => (rtl ? `≈ ${v} ${c.quote.cur}` : `≈ ${c.quote.cur} ${v}`);
  const promise = (
    <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 text-white sm:px-5 lg:px-8 lg:pb-24">
      <div>
        <p className="hi hi-fade inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur" style={{ ["--hi" as string]: "0s" }}>
          <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-brand-bright/70 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-brand-bright" /></span>
          {c.live}
        </p>
        <h1 id="hero-title" data-mask-skip className="mt-4 font-display text-[clamp(2.3rem,4.6vw,3.9rem)] font-semibold leading-[1.02] tracking-[-0.03em] [word-spacing:0.06em] text-balance [text-shadow:0_2px_30px_rgba(0,0,0,0.45)] rtl:[word-spacing:normal] rtl:leading-[1.25] rtl:tracking-normal">
          <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em] lg:whitespace-nowrap"><span className="hi hi-line block" style={{ ["--hi" as string]: "0s" }}>{c.title[0]}</span></span>
          <span className="-mb-[0.16em] block overflow-hidden pb-[0.16em] text-brand-mint lg:whitespace-nowrap"><span className="hi hi-line block" style={{ ["--hi" as string]: "0.08s" }}>{c.title[1]}</span></span>
        </h1>
      </div>
      <div className="lg:mt-2 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-10">
      <div>
        <p className="hi hi-rise mt-4 max-w-xl text-base leading-relaxed text-white/85 text-pretty sm:text-lg" style={{ ["--hi" as string]: "0.15s" }}>{c.lead}</p>
        {/* phones: the price is on the first screen; the full card waits below the hero */}
        <aside data-rate-card aria-label={c.quote.title} className="hi hi-rise mt-4 lg:hidden" style={{ ["--hi" as string]: "0.2s" }}>
          <a href="#hero-quote" className="inline-flex max-w-full flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-2xl bg-white/95 px-4 py-2.5 text-sm text-teal-deep shadow-[var(--shadow-float)]">
            <span className="text-teal-deep/75">{c.quote.perOrder}</span>
            <span className="num font-display text-lg font-semibold" dir={rtl ? "rtl" : "ltr"}>{money(rate)}</span>
            <span className="flex basis-full items-center gap-1.5 text-teal-deep/75">
              {c.quote.lanes[lane]} · <span className="num" dir="ltr">{orders.toLocaleString("en-US")}</span> {c.quote.perMonth}
              <svg viewBox="0 0 24 24" className="size-3.5 text-teal" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
            </span>
            {orders < TIER_FROM ? <span className="basis-full text-teal-deep/75">{c.quote.from}: <span className="num font-semibold text-teal-deep" dir={rtl ? "rtl" : "ltr"}>{money(RATE_CARD[RATE_LANE[lane]].t299)}</span></span> : null}
          </a>
        </aside>
        <div className="hi hi-rise mt-6 flex flex-wrap items-center gap-3" style={{ ["--hi" as string]: "0.25s" }}>
          <TrackedLink href={whatsappLink(t.wa.general)} target="_blank" rel="noopener noreferrer" event="whatsapp_click" props={{ location: "hero" }}
            className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3.5 font-semibold text-white shadow-[var(--shadow-float)] transition-transform hover:-translate-y-0.5 active:translate-y-0">
            <WhatsAppIcon className="size-5" /> {c.ctaTalk}
          </TrackedLink>
        </div>
      </div>
      <QuoteCard lang={L} reduce={reduce} lane={lane} onLane={setLane} orders={orders} onOrders={setOrders} className="hi hi-rise hidden [--hi:0.3s] lg:block" />
      </div>
    </div>
  );


  /* ---- the network console ---- */

  const overview = (
    <div className="text-white">
      <p className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3 py-1.5 text-[11px] font-semibold text-white/85 ring-1 ring-white/15 sm:text-xs">
        <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-brand-bright/70 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-brand-bright" /></span>
        {c.command.eyebrow}
      </p>
      {/* the second line types itself, so the film-filled heading effect leaves this one alone (it would freeze the words) */}
      <h2 data-mask-skip className="mt-3 font-display text-[clamp(1.9rem,min(4vw,7svh),3.7rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:mt-4 rtl:leading-[1.25] rtl:tracking-normal">
        <span className="block">{c.command.title[0]}</span>
        <span className="block bg-[linear-gradient(90deg,#a8dcff,#5fb3ec)] bg-clip-text text-transparent rtl:bg-[linear-gradient(270deg,#a8dcff,#5fb3ec)]"><Typewriter words={c.command.typed} cursorClassName="bg-[#a8dcff]" /></span>
      </h2>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/80 text-pretty sm:mt-4 sm:text-lg">
        <span className="sm:hidden">{c.command.leadShort}</span><span className="max-sm:hidden">{c.command.lead}</span>
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
        <a href="#hero-quote" onClick={openPrice} aria-haspopup="dialog" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-semibold text-teal-deep shadow-[0_10px_40px_-10px_rgba(168,220,255,0.6)] transition-transform hover:-translate-y-0.5 sm:py-3.5">
          {c.command.ctaPrice}
          <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </a>
        <TrackedLink href={whatsappLink(t.wa.general)} target="_blank" rel="noopener noreferrer" event="whatsapp_click" props={{ location: "hero_console" }}
          aria-label={c.ctaTalk}
          className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-3 font-semibold text-white transition-transform hover:-translate-y-0.5 sm:py-3.5">
          <WhatsAppIcon className="size-5" /> <span className="max-sm:hidden">{c.ctaTalk}</span><span className="sm:hidden">{c.command.waShort}</span>
        </TrackedLink>
      </div>
      <div className="mt-7 max-lg:hidden"><PartnerLine c={c} /></div>
    </div>
  );

  const priceChip = (
    <aside data-rate-card aria-label={c.command.price.t}>
      <button type="button" onClick={() => setPriceOpen(true)} aria-haspopup="dialog" aria-expanded={priceOpen}
        className="group block w-[15.5rem] rounded-2xl bg-white p-3.5 text-start text-teal-deep shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] ring-1 ring-black/5 transition-transform hover:-translate-y-0.5">
        <span className="block text-[11px] font-semibold text-teal">{c.command.price.t}</span>
        <span className="mt-1 flex items-baseline gap-1.5 font-display font-semibold">
          <span className="text-base opacity-80">≈</span>
          {rtl ? null : <span className="text-sm opacity-80">{c.quote.cur}</span>}
          <span className="num text-3xl" dir="ltr">{reduce ? rate : <NumberFlow value={rate} locales="en-US" />}</span>
          {rtl ? <span className="text-sm opacity-80">{c.quote.cur}</span> : null}
          <span className="font-sans text-xs font-normal text-teal-deep/70">{c.command.price.per}</span>
        </span>
        <span className="mt-0.5 block text-[11px] text-teal-deep/70">{c.quote.lanes[lane]} · <span className="num" dir="ltr">{orders.toLocaleString("en-US")}</span> {c.quote.perMonth}</span>
        <span className="mt-2.5 flex items-center justify-between border-t border-teal/10 pt-2 text-[12px] font-semibold text-teal">
          {c.command.price.open}
          <svg viewBox="0 0 24 24" className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </button>
    </aside>
  );

  // a layer pinned to the console that comes and goes with the view: in, it settles; out, it drops back and tips
  const swap = (on: boolean) =>
    `transition-[opacity,translate,rotate] duration-500 ease-[cubic-bezier(.23,1,.32,1)] ${on ? "translate-y-0 rotate-0 opacity-100" : "pointer-events-none translate-y-4 rotate-[-2deg] opacity-0"}`;

  const console3d = (
    <div className={`relative mx-auto w-full max-w-[640px] transition-[width] duration-700 ${inStage ? "max-lg:w-[min(100%,calc(17svh*1100/850+1rem))]" : "max-lg:w-[min(100%,calc(25svh*1100/850+1rem))]"} lg:my-12 lg:w-[min(100%,calc((100svh-25rem)*1100/850))] [perspective:1700px]`}>
      <motion.div style={staged ? { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" } : undefined} className="relative">
        <ConsoleWindow c={c} lang={L} lane={lane} onLane={setLane} map={!staged || beat >= 2} title={c.command.console} stage={inStage ? stage : -1} />
        {/* front, lower corner: the order card over the network; each stage's own card while the order plays */}
        <Depth z={90} className="absolute -bottom-12 -start-10 hidden h-0 w-[17.5rem] lg:block xl:-start-14">
          <div aria-hidden={inStage || undefined} className={`absolute inset-x-0 bottom-0 ${swap(!inStage)}`}>
            <OrderTicker c={c} run={staged && beat === 3 && !inStage} reduce={reduce} />
          </div>
          {staged
            ? NEED_STAGES.map((st, i) => (
                <div key={st} aria-hidden={stage !== i || !inStage || undefined} className={`absolute inset-x-0 bottom-0 ${swap(inStage && stage === i)}`}>
                  <div className="motion-safe:animate-[op-float_6s_var(--ease-ambient)_infinite_alternate] [&>div]:p-3.5 [&>div]:text-[13px] [&>div]:shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]">
                    <StageCard stage={st} c={n} guide={guide} />
                  </div>
                </div>
              ))
            : null}
        </Depth>
        <Depth z={120} className={`absolute -top-10 end-3 hidden transition-opacity duration-200 lg:block ${priceOpen ? "opacity-0" : ""}`}>{priceChip}</Depth>
        <Depth z={60} className="absolute -bottom-14 end-2 hidden lg:block">
          <div aria-hidden={(inStage && stage !== 2) || undefined} className={swap(!inStage || stage === 2)}>
            <Chip icon={VanIcon} t={c.command.fleet.t} d={c.command.fleet.d} />
          </div>
        </Depth>
      </motion.div>
      {/* the ten-second price, opened over the console */}
      <AnimatePresence>
        {priceOpen ? (
          <motion.div {...fadeUp} role="dialog" aria-modal="false" aria-label={c.quote.title} className="absolute inset-x-0 top-4 z-20 hidden lg:block">
            <div className="relative">
              <QuoteCard lang={L} reduce={reduce} lane={lane} onLane={setLane} orders={orders} onOrders={setOrders} />
              <button type="button" onClick={() => setPriceOpen(false)} aria-label={c.command.price.close} autoFocus
                className="absolute -end-3 -top-3 grid size-9 place-items-center rounded-full bg-white text-teal-deep shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)] ring-1 ring-black/5 transition-colors hover:bg-sea-100">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );

  const scene = (
    <div className={`relative mx-auto grid h-full max-w-7xl grid-rows-[1fr_auto] px-4 pt-[4.5rem] transition-[padding] duration-700 ${inStage ? "pb-[9.5rem]" : "pb-[5.5rem]"} sm:px-5 lg:px-8 lg:pb-[5.75rem] lg:pt-20`}>
      <div className="grid content-center items-center gap-4 max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-6 xl:gap-10">
        <div className="order-2 grid min-w-0 grid-cols-[minmax(0,1fr)] [grid-template-areas:'s'] lg:order-1">
          <Panel on={!inStage}>{overview}</Panel>
          {staged ? (
            <div aria-hidden={inStage ? undefined : true} inert={!inStage} className={`[grid-area:s] transition-opacity duration-500 ${inStage ? "opacity-100" : "pointer-events-none opacity-0"}`}>
              <p className="text-xs font-semibold text-brand-mint sm:text-sm">{c.kingdom.title}</p>
              <FlowHeading n={n} label={c.kingdom.rail} stage={inStage ? stage : -1} onStage={goStage} progress={sp} />
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)] overflow-hidden [grid-template-areas:'s'] sm:mt-3 lg:mt-5">
                {NEED_STAGES.map((st, i) => (
                  <Slide key={st} at={inStage ? i - stage : i + 1} rtl={rtl}>
                    <StageCopy n={n} st={st} i={i} on={inStage && stage === i} dark bare />
                  </Slide>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        <div className="order-1 lg:order-2 lg:ps-6 xl:ps-10">{console3d}</div>
      </div>
      <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(.2,.7,.2,1)] ${inStage ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="mt-4 border-t border-white/12 pt-3.5 lg:mt-6 lg:pt-5">
            <Panel on={!inStage}><Strengths c={c} go={!staged || beat === 3} reduce={reduce} ar={rtl} /></Panel>
          </div>
        </div>
      </div>
    </div>
  );

  if (!staged) {
    return (
      <section id="hero" ref={section} aria-labelledby="hero-title" className="relative bg-deep">
        <div ref={frame} data-theme="dark" className="relative h-[100svh] min-h-[640px] overflow-hidden [container-type:size]">
          {facade}
          <RaysLayer />
          <Scrim />
          <div className="absolute inset-0 pt-20">{promise}</div>
        </div>
        <div data-theme="dark" className="relative min-h-[100svh] overflow-hidden">
          <CommandBackdrop />
          <div className="relative">{scene}</div>
        </div>
        <div id="sellers" className="relative scroll-mt-16 bg-white py-16"><StagesStacked lang={L} /></div>
        <div id="hero-quote" className="scroll-mt-20 px-4 pb-12 pt-2 lg:hidden"><QuoteCard lang={L} reduce={reduce} lane={lane} onLane={setLane} orders={orders} onOrders={setOrders} /></div>
      </section>
    );
  }

  return (
    <>
    <section id="hero" ref={section} suppressHydrationWarning aria-labelledby="hero-title" className="relative h-[330svh] bg-deep lg:h-[430svh]">
      {/* runs before first paint: a returning visitor, or a page restored part-way down, skips the opening */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_GATE }} />
      {/* where "one order through MSG" begins: the first of the four stages, to the end of the hero */}
      <div id="sellers" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-[88svh] lg:top-[124svh]" />
      <div
        ref={frame}
        data-theme="dark"
        onPointerMove={onMove}
        onPointerLeave={() => { mx.set(0); my.set(0); }}
        className="sticky top-0 h-[100svh] overflow-hidden [container-type:size]"
      >
        {facade}
        <motion.div aria-hidden="true" style={{ opacity: veil }} className="absolute inset-0 z-[2] bg-[#0b1326]" />
        {/* the site's light falls through the walk-in too (it replaced the drifting dust) */}
        <RaysLayer className="z-[3]" />

        <motion.div style={{ opacity: cBack }} className="absolute inset-0 z-[4]"><CommandBackdrop stars={beat >= 2} /></motion.div>

        {/* scene copy */}
        <motion.div style={{ opacity: uiOut, y: uiY }} inert={beat !== 1} className="absolute inset-0 z-[5] pt-20">
          <Scrim />
          {promise}
        </motion.div>
        <motion.div style={{ opacity: cO, y: cLift, scale: cScale }} inert={beat !== 3} className="absolute inset-0 z-[6]">
          {scene}
        </motion.div>

        <motion.p aria-hidden="true" style={{ opacity: hint }} className="pointer-events-none absolute inset-x-0 bottom-3 z-[7] hidden flex-col items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80 lg:flex rtl:tracking-normal">
          <span className="hi hi-fade" style={{ ["--hi" as string]: "1.2s" }}>{c.facade.hint}</span>
          <span className="hi hi-fade block h-7 w-px overflow-hidden bg-white/25" style={{ ["--hi" as string]: "1.2s" }}><span className="block h-3 w-px animate-[hero-drip_1.6s_var(--ease-ambient)_infinite] bg-white" /></span>
        </motion.p>
      </div>
    </section>
    {/* on phones the ten-second price follows the hero */}
    <div id="hero-quote" className="relative scroll-mt-20 bg-white px-4 pb-12 pt-8 lg:hidden">
      <QuoteCard lang={L} reduce={reduce} lane={lane} onLane={setLane} orders={orders} onOrders={setOrders} />
    </div>
    </>
  );
}

/** darkens the lower part of a photo so the copy over it stays readable */
function Scrim() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,19,38,0.55)_0%,rgba(11,19,38,0)_22%,rgba(11,19,38,0)_42%,rgba(11,19,38,0.82)_100%)] lg:bg-[linear-gradient(180deg,rgba(11,19,38,0.5)_0%,rgba(11,19,38,0)_20%,rgba(11,19,38,0)_45%,rgba(11,19,38,0.85)_100%)]" />
  );
}


const INTRO_GATE = `try{var s=document.currentScript.parentElement;if(sessionStorage.getItem("msg-intro")||window.scrollY>40)s.dataset.intro="skip";else sessionStorage.setItem("msg-intro","1")}catch(e){}`;



/** one layer of the copy column; the others wait, hidden and inert, in the same grid cell */
function Panel({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <div
      aria-hidden={on ? undefined : true}
      inert={!on}
      className={`[grid-area:s] transition-[opacity,translate] duration-700 ease-[cubic-bezier(.2,.7,.2,1)] ${on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}
    >
      {children}
    </div>
  );
}

type NeedsC = (typeof experience)["en"]["needs"];
type Stage = (typeof NEED_STAGES)[number];

/** one stage's answers; `dark` sets them on the network console's night */
function StageCopy({ n, st, i, on, dark = false, bare = false }: { n: NeedsC; st: Stage; i: number; on: boolean; dark?: boolean; bare?: boolean }) {
  if (bare) {
    return (
      <div className="text-white">
        <p className="flex items-center gap-3 text-white/80 sm:text-lg">
          <span className="num font-display text-sm font-semibold text-brand-bright" dir="ltr">0{i + 1} / 0{NEED_STAGES.length}</span>
          <span className="text-pretty">{n.stages[st].d}</span>
          <span className="ms-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/90 max-sm:hidden">
            <span className="size-1.5 rounded-full bg-brand-bright" />{n.owner}
          </span>
        </p>
        <StageAnswers n={n} st={st} on={on} dark />
        {st === "settle" ? <p className="mt-3 text-xs text-white/70 max-lg:hidden">{n.note}</p> : null}
      </div>
    );
  }
  return (
    <div className={dark ? "text-white" : undefined}>
      <p className={`flex items-baseline gap-3 ${dark ? "text-brand-bright" : "text-teal"}`}>
        <span className="num font-display text-sm font-semibold" dir="ltr">0{i + 1} / 0{NEED_STAGES.length}</span>
        <span className={`h-px flex-1 ${dark ? "bg-white/15" : "bg-teal/20"}`} />
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${dark ? "bg-white/10 text-white/90" : "bg-sea-100"}`}>
          <span className={`size-1.5 rounded-full ${dark ? "bg-brand-bright" : "bg-teal"}`} />
          {n.owner}
        </span>
      </p>
      <h3 className="mt-2 font-display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl rtl:tracking-normal">{n.stages[st].t}</h3>
      <p className={`mt-1 sm:text-lg ${dark ? "text-white/75" : "text-teal-deep/70"}`}>{n.stages[st].d}</p>
      <StageAnswers n={n} st={st} on={on} dark={dark} />
      {st === "settle" ? <p className={`mt-3 text-xs max-lg:hidden ${dark ? "text-white/70" : "text-teal-deep/75"}`}>{n.note}</p> : null}
    </div>
  );
}

/** a stage's answers, each with its icon, arriving one after another */
function StageAnswers({ n, st, on, dark }: { n: NeedsC; st: Stage; on: boolean; dark: boolean }) {
  return (
      <ul data-stage-answers data-inview={on || undefined} className={`needs-grid mt-3 divide-y border-y lg:mt-5 ${dark ? "divide-white/10 border-white/10" : "divide-teal/10 border-teal/10"}`}>
        {NEEDS_BY_STAGE[st].map((id, k) => (
          <li
            key={id}
            className={`flex items-start gap-3 py-2 transition-[opacity,translate] duration-700 sm:py-2.5 lg:gap-4 lg:py-3.5 ${on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
            style={{ transitionDelay: on ? `${150 + k * 90}ms` : "0ms" }}
          >
            <span className={`inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-white sm:size-9 lg:size-11 [&_svg]:size-6 lg:[&_svg]:size-7 ${dark ? "bg-white/[0.08] text-brand-bright ring-1 ring-white/15" : "bg-gradient-to-br from-teal to-teal-deep shadow-[0_10px_20px_-10px_rgba(28,44,81,0.8)]"}`}>
              <NeedIcon id={id} />
            </span>
            <div className="min-w-0 flex-1">
              <h4 className={`text-sm max-lg:hidden ${dark ? "text-white/70" : "text-teal-deep/70"}`}>{n.items[id].q}</h4>
              <p className="font-display text-[14px] font-semibold leading-snug text-pretty sm:text-lg lg:mt-0.5 xl:text-xl">{n.items[id].a}</p>
            </div>
          </li>
        ))}
      </ul>
  );
}

/**
 * The order's flow as the scene's heading: set up → store → deliver → settle in display type, the stage the order is
 * in lit, the others waiting, a light running under each as the scroll carries the order through it. Each word jumps
 * to its stage.
 */
function FlowHeading({ n, label, stage, onStage, progress }: { n: NeedsC; label: string; stage: number; onStage: (i: number) => void; progress: MotionValue<number> }) {
  return (
    <nav aria-label={label} className="mt-1.5 sm:mt-2">
      <h3 className="sr-only">{NEED_STAGES.map((st) => n.stages[st].t).join(" → ")}</h3>
      <ol className="flex flex-wrap items-end gap-x-1.5 gap-y-1 font-display text-[clamp(1.05rem,5.3vw,2.3rem)] sm:gap-x-2 font-semibold leading-[1.05] tracking-[-0.035em] lg:text-[clamp(1.7rem,2.5vw,2.6rem)] rtl:tracking-normal">
        {NEED_STAGES.map((st, i) => (
          <li key={st} className="flex items-end gap-1.5 sm:gap-2">
            <button type="button" onClick={() => onStage(i)} aria-current={i === stage ? "step" : undefined}
              className={`tap group relative pb-2 text-start transition-colors duration-500 ${i === stage ? "text-white" : i < stage ? "text-white/45 hover:text-white/80" : "text-white/25 hover:text-white/70"}`}>
              {n.stages[st].t}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-[3px] overflow-hidden rounded-full bg-white/10">
                <StageFill p={progress} i={i} dark />
              </span>
            </button>
            {i < NEED_STAGES.length - 1 ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" className={`mb-[0.55em] size-[0.5em] shrink-0 transition-colors duration-500 rtl:-scale-x-100 ${i < stage ? "text-brand-bright" : "text-white/25"}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * One stage's answers in the copy column. Stages travel along the flow: the one in play sits in place, the ones done
 * have slid out toward the start and the ones to come wait toward the end, so scrolling on moves the order forward
 * and scrolling back brings it back the way it came.
 */
function Slide({ at, rtl, children }: { at: number; rtl: boolean; children: React.ReactNode }) {
  const on = at === 0;
  const dx = (at < 0 ? -1 : 1) * (rtl ? -1 : 1);
  return (
    <div
      aria-hidden={on ? undefined : true}
      inert={!on}
      className="[grid-area:s] transition-[opacity,transform,filter] duration-[800ms] ease-[cubic-bezier(.22,1,.36,1)]"
      style={on ? undefined : { opacity: 0, transform: `translateX(${dx * 14}%)`, filter: "blur(6px)", pointerEvents: "none" }}
    >
      {children}
    </div>
  );
}

/** one quarter of the stages' scroll: empty before its stage, filling during it, full after */
function StageFill({ p, i, dark = false }: { p: MotionValue<number>; i: number; dark?: boolean }) {
  const transform = useTransform(p, (v) => `scaleX(${Math.min(1, Math.max(0, v * NEED_STAGES.length - i)).toFixed(4)})`);
  return <motion.span className={`block h-full origin-left rounded-full rtl:origin-right ${dark ? "bg-brand-bright shadow-[0_0_12px_rgba(0,157,248,0.8)]" : "bg-teal"}`} style={{ transform }} />;
}

/** reduced motion: the same four stages, one after another */
function StagesStacked({ lang }: { lang: Locale }) {
  const n = experience[lang].needs;
  const guide = experience[lang].journey.ui.guideItems;
  return (
    <div className="mx-auto max-w-7xl px-4 text-teal-deep sm:px-5 lg:px-8">
      <h2 className="h-section">{n.title}</h2>
      <p className="mt-3 max-w-2xl text-lg text-teal-deep/75 text-pretty">{n.lead}</p>
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {NEED_STAGES.map((st, i) => (
          <article key={st} className="flex flex-col gap-5">
            <StageCopy n={n} st={st} i={i} on />
            <StageCard stage={st} c={n} guide={guide} />
          </article>
        ))}
      </div>
    </div>
  );
}
