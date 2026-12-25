"use client";

import { SPRING_UI } from "@/lib/motion";
import NumberFlow from "@number-flow/react";
import { motion } from "motion/react";
import { useId } from "react";
import { heroCopy, type HeroLane } from "@/content/hero";
import { RATE_CARD, rateFor, TIER_FROM, type Lane } from "@/content/redsea";
import { orderKeys } from "@/lib/order-keys";
import { whatsappLink } from "@/content/facts";
import type { Locale } from "@/content/i18n";
import { track } from "@/lib/analytics";
import TrackedLink from "../ui/TrackedLink";
import { WhatsAppIcon } from "../ui/icons";

const RATE_LANE: Record<HeroLane, Lane> = { intra: "intra", inter: "inter", sabya: "sabyaMajor" };
const MIN = 20, MAX = 3000;
const toOrders = (t: number) => Math.round(MIN * Math.pow(MAX / MIN, t) / 10) * 10 || MIN;
const toSlider = (n: number) => Math.log(n / MIN) / Math.log(MAX / MIN);

/** The ten-second price: pick a lane and a monthly volume, read the approximate rate from MSG's rate card. */
export default function QuoteCard({
  lang, reduce, lane, onLane, orders, onOrders, className = "",
}: {
  lang: Locale; reduce: boolean; lane: HeroLane; onLane: (l: HeroLane) => void; orders: number; onOrders: (n: number) => void; className?: string;
}) {
  const c = heroCopy[lang];
  const id = useId();
  const rate = rateFor(RATE_LANE[lane], orders);
  const monthly = rate * orders;
  const wa = whatsappLink(c.quote.wa.replace("{lane}", c.quote.lanes[lane]).replace("{n}", String(orders)).replace("{rate}", String(rate)));
  const card = RATE_CARD[RATE_LANE[lane]];
  const tiers = [
    { on: orders < TIER_FROM, t: c.quote.under, v: card.walkin },
    { on: orders >= TIER_FROM, t: c.quote.from, v: card.t299 },
  ];
  return (
    <aside
      data-rate-card
      aria-labelledby={`${id}-q`}
      className={`relative overflow-hidden rounded-3xl border border-white/70 bg-white/90 p-5 text-teal-deep shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] backdrop-blur-xl ${className}`}
    >
      <div className="relative grid gap-4 sm:grid-cols-[1.1fr_1fr] sm:items-start">
        <div>
          <p id={`${id}-q`} className="font-display text-lg font-semibold">{c.quote.title}</p>
          <div role="radiogroup" aria-label={c.quote.title} className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-sea-100 p-1">
            {(["intra", "inter", "sabya"] as const).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={lane === k}
                onClick={() => { onLane(k); track("planner_step", { step: "hero_quote", value: k }); }}
                className="tap relative rounded-full px-2 py-2 text-[12px] font-semibold leading-tight">
                {lane === k ? <motion.span layoutId={`${id}-lane`} transition={{ type: "spring", ...SPRING_UI }} className="absolute inset-0 rounded-full bg-white shadow-[0_4px_14px_-6px_rgba(28,44,81,0.5)]" /> : null}
                <span className={`relative ${lane === k ? "text-teal-deep" : "text-teal-deep/70"}`}>{c.quote.lanes[k]}</span>
              </button>
            ))}
          </div>
          <label htmlFor={`${id}-n`} className="mt-4 flex items-baseline justify-between text-sm text-teal-deep/80">
            {c.quote.orders}
            <output htmlFor={`${id}-n`} className="num font-display text-lg font-semibold text-teal-deep">{orders.toLocaleString("en-US")}</output>
          </label>
          <input id={`${id}-n`} type="range" min={0} max={1000} value={Math.round(toSlider(orders) * 1000)} dir="ltr"
            aria-valuetext={`${orders.toLocaleString("en-US")} ${c.quote.perMonth}`}
            onKeyDown={(e) => orderKeys(e, orders, toOrders, toSlider, onOrders)}
            onChange={(e) => onOrders(toOrders(Number(e.target.value) / 1000))} className="est-range mt-1 w-full" />
        </div>

        <div>
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-teal-deep p-4 text-white">
            <div>
              <p className="text-xs text-white/70">{c.quote.perOrder}</p>
              <p data-hero-rate={rate} className="num mt-0.5 font-display text-3xl font-semibold">
                <Money cur={c.quote.cur} ar={lang === "ar"} approx>{reduce ? rate : <NumberFlow value={rate} locales="en-US" />}</Money>
              </p>
            </div>
            <div>
              <p className="text-xs text-white/70">{c.quote.monthly}</p>
              <p className="num mt-1.5 font-display text-xl font-semibold text-brand-mint">
                <Money cur={c.quote.cur} ar={lang === "ar"}>{reduce ? monthly.toLocaleString("en-US") : <NumberFlow value={monthly} locales="en-US" format={{ useGrouping: true }} />}</Money>
              </p>
            </div>
          </div>
          {/* both prices, always: the volume rate is never shown as if everyone pays it */}
          <dl className="mt-2 grid grid-cols-2 gap-1 text-xs">
            {tiers.map((x) => (
              <div key={x.t} data-tier={x.on || undefined} className={`flex flex-col rounded-lg px-2.5 py-1.5 ${x.on ? "bg-sea-100 font-semibold text-teal-deep" : "text-teal-deep/75"}`}>
                <dt>{x.t}</dt>
                <dd className="num"><Money cur={c.quote.cur} ar={lang === "ar"} small>{x.v}</Money></dd>
              </div>
            ))}
          </dl>
          <TrackedLink href={wa} target="_blank" rel="noopener noreferrer" event="whatsapp_click" props={{ location: "hero_quote" }}
            className="mt-3 flex items-center justify-center gap-2 min-h-11 rounded-xl bg-whatsapp px-4 py-3 text-sm font-semibold text-white transition-transform active:scale-[0.98]">
            <WhatsAppIcon className="size-4" /> {c.quote.cta}
          </TrackedLink>
        </div>
        <p className="text-xs leading-snug text-teal-deep/70 sm:col-span-2">{c.quote.note}</p>
      </div>
    </aside>
  );
}

function Money({ cur, ar, approx = false, small = false, children }: { cur: string; ar: boolean; approx?: boolean; small?: boolean; children: React.ReactNode }) {
  return (
    <span dir={ar ? "rtl" : "ltr"} className="inline-flex items-baseline gap-1">
      {approx ? <span className="text-base opacity-80">≈</span> : null}
      {ar ? null : <span className={small ? "" : "text-sm opacity-80"}>{cur}</span>}
      {children}
      {ar ? <span className={small ? "" : "text-sm opacity-80"}>{cur}</span> : null}
    </span>
  );
}
