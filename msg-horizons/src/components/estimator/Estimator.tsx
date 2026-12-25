"use client";

import { SPRING_UI } from "@/lib/motion";
import { LayoutGroup, motion } from "motion/react";
import { roadmapCopy, SEGMENTS, type Segment } from "@/content/roadmap";
import type { Locale } from "@/content/i18n";
import { orderKeys } from "@/lib/order-keys";
import { ordersFromSlider, sliderFromOrders, AREAS, type SizerInput } from "@/lib/sizer";
import { approxCost } from "@/lib/estimate";
import { heroCopy } from "@/content/hero";
import { whatsappLink } from "@/content/facts";
import { track } from "@/lib/analytics";
import { WhatsAppIcon } from "../ui/icons";
import { MustList, QuoteBlock } from "../planner/Covered";

/**
 * The full estimate: profile, volume, cash share, area and storage in; the price per order and per month out, from
 * MSG's rate card, ready to send on WhatsApp. It prices only: the plan builder is its own chapter.
 */
export default function Estimator({
  lang, segment, onSegment, net, onNet,
}: {
  lang: Locale; segment: Segment; onSegment: (s: Segment) => void; net: SizerInput; onNet: (v: SizerInput) => void;
}) {
  const c = roadmapCopy[lang];
  const e = c.est;
  const cost = approxCost(net);
  const message = heroCopy[lang].quote.wa.replace("{n}", cost.orders.toLocaleString("en-US")).replace("{lane}", e.areas[net.area]).replace("{rate}", String(cost.perOrder));
  const set = <K extends keyof SizerInput>(k: K, v: SizerInput[K]) => onNet({ ...net, [k]: v });

  return (
    <div id="estimator" className="sea-glass relative scroll-mt-24 overflow-hidden rounded-3xl p-5 sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 end-[-10%] size-[28rem] rounded-full bg-sea-100 blur-3xl" />
      <LayoutGroup>
            <div className="relative grid gap-8 lg:grid-cols-[1.25fr_1fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal rtl:tracking-normal">{e.eyebrow}</p>
                <h3 className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] text-teal-deep rtl:tracking-normal">{e.title}</h3>

                <p className="mt-6 text-sm font-medium text-teal-deep/85">{e.profile}</p>
                <div role="radiogroup" aria-label={e.profile} className="mt-2 flex flex-wrap gap-2">
                  {SEGMENTS.map((id) => {
                    const on = id === segment;
                    return (
                      <button key={id} type="button" role="radio" aria-checked={on} onClick={() => onSegment(id)} className="tap relative rounded-full px-3.5 py-2 text-sm transition-colors">
                        {on ? <motion.span layoutId="est-seg" transition={{ type: "spring", ...SPRING_UI }} className="absolute inset-0 rounded-full bg-teal shadow-[var(--shadow-teal)]" /> : <span className="absolute inset-0 rounded-full border border-teal/23" />}
                        <span className={`relative ${on ? "text-white" : "text-teal-deep/80"}`}>{c.gate.segments[id].t}</span>
                      </button>
                    );
                  })}
                </div>

                <Range label={e.orders} value={`${net.orders.toLocaleString("en-US")} ${e.ordersUnit}`} min={0} max={1000} step={1}
                  current={Math.round(sliderFromOrders(net.orders) * 1000)} onChange={(v) => set("orders", ordersFromSlider(v / 1000))}
                  onKeyDown={(ev) => orderKeys(ev, net.orders, ordersFromSlider, sliderFromOrders, (n) => set("orders", n))} />
                <Range label={e.cod} value={`${net.cod}%`} min={0} max={100} step={5} current={net.cod} onChange={(v) => set("cod", v)} />

                <p className="mt-6 text-sm font-medium text-teal-deep/85">{e.area}</p>
                <div role="radiogroup" aria-label={e.area} className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-white/75 p-1">
                  {AREAS.map((a) => (
                    <button key={a} type="button" role="radio" aria-checked={net.area === a} onClick={() => set("area", a)} className="tap relative rounded-lg px-2 py-2 text-sm">
                      {net.area === a ? <motion.span layoutId="est-area" className="absolute inset-0 rounded-lg bg-white ring-1 ring-teal/28" transition={{ type: "spring", ...SPRING_UI }} /> : null}
                      <span className={`relative ${net.area === a ? "text-teal-deep" : "text-teal-deep/75"}`}>{e.areas[a]}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-teal-deep/85">{e.stock}</p>
                  <button type="button" role="switch" aria-checked={net.stock} aria-label={e.stock} onClick={() => set("stock", !net.stock)}
                    className={`tap relative h-7 w-12 rounded-full transition-colors ${net.stock ? "bg-teal" : "bg-white ring-1 ring-teal/25"}`}>
                    <motion.span layout transition={{ type: "spring", ...SPRING_UI }} className={`absolute top-1 size-5 rounded-full bg-white shadow ${net.stock ? "end-1" : "start-1"}`} />
                  </button>
                </div>
              </div>

              {/* live read-out */}
              <motion.div layout className="relative self-start rounded-2xl border border-white bg-sea-100/80 p-5 shadow-[0_24px_48px_-28px_rgba(10,90,153,0.5)] backdrop-blur-md">
                <div><QuoteBlock net={net} lang={lang} tone="tint" /></div>
                <div className="mt-4"><MustList lang={lang} compact /></div>
                <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { location: "estimator" })}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp px-5 py-3.5 font-semibold text-white">
                  <WhatsAppIcon className="size-5" /> {c.plan.whatsapp}
                </a>
                <p className="mt-3 text-xs text-teal-deep/65">{c.plan.example}</p>
              </motion.div>
            </div>
      </LayoutGroup>
    </div>
  );
}

function Range({ label, value, min, max, step, current, onChange, onKeyDown }: { label: string; value: string; min: number; max: number; step: number; current: number; onChange: (v: number) => void; onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void }) {
  return (
    <div className="mt-6">
      <div className="flex items-end justify-between gap-4">
        <label className="text-sm font-medium text-teal-deep/85">{label}</label>
        <output className="num font-display text-2xl font-semibold text-teal-deep">{value}</output>
      </div>
      <input type="range" aria-label={label} aria-valuetext={value} min={min} max={max} step={step} value={current}
        onKeyDown={onKeyDown} onChange={(ev) => onChange(+ev.target.value)} className="est-range mt-2 w-full" />
    </div>
  );
}
