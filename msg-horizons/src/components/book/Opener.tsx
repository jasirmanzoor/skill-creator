import { fmt, type Locale } from "@/content/i18n";
import { bookCopy, CHAPTERS } from "@/content/chapters";
import { heroCopy } from "@/content/hero";
import { RATE_CARD } from "@/content/redsea";
import HexReveal from "../fx/HexReveal";

/** each chapter's opening plate: one of MSG's own photographs (public/media) */
export const PLATE: Record<string, { src: string; pos: string }> = {
  why: { src: "/media/msg/hub-open.webp", pos: "50% 55%" },
  estimate: { src: "/media/photos/van-road.webp", pos: "50% 62%" },
  planner: { src: "/media/photos/plan-fleet.webp", pos: "85% 30%" }, // MSG vans on a Riyadh highway, plan → dispatch → track → deliver (supplied by MSG)
  "live-tracking": { src: "/media/photos/van-desert.webp", pos: "74% 62%" }, // the van in the new livery, on the road out of town
  fleet: { src: "/media/msg/hub-aerial.webp", pos: "50% 50%" },
  proof: { src: "/media/msg/hub-team.webp", pos: "60% 55%" },
  enterprise: { src: "/media/photos/sorting.webp", pos: "50% 50%" },
  contact: { src: "/media/msg/facade.jpg", pos: "50% 45%" },
};

/**
 * A chapter opens on a plate: one of MSG's photographs opening out of the mark's hexagon (fx/HexReveal), with the
 * chapter's number, name and promise. It scrolls with the page rather than holding it. The cover chapter has its own
 * hero, and the profile its own book, so neither has a plate.
 */
export default function Opener({ n, lang }: { n: number; lang: Locale }) {
  const ch = CHAPTERS[n];
  const plate = PLATE[ch.id];
  if (!plate) return null;
  const label = fmt(bookCopy[lang].chapter, { n: n + 1, total: CHAPTERS.length });
  return (
    <div data-theme="dark" className="bg-pitch text-white">
      <HexReveal src={plate.src} pos={plate.pos} className="h-[42svh] min-h-[19rem] lg:h-[60svh]">
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end gap-6 px-5 pb-10 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:pb-14">
          <div>
            <p className="num text-xs font-semibold text-brand-mint">{label}</p>
            <p className="mt-2 max-w-3xl font-display text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[1] tracking-[-0.035em] text-balance rtl:leading-[1.25] rtl:tracking-normal">{ch.title[lang]}</p>
            <p className="mt-3 max-w-xl text-lg text-white/85">{ch.hint[lang]}</p>
          </div>
          {ch.id === "estimate" ? <PricePlate lang={lang} /> : null}
        </div>
      </HexReveal>
    </div>
  );
}

const card: Record<Locale, { t: string; basis: string }> = {
  en: { t: "From MSG's rate card", basis: "Approx. per 1 kg order, same city" },
  ar: { t: "من جدول أسعار ام اس جي", basis: "تقريباً لطلب وزنه 1 كجم داخل المدينة" },
};

/** MSG's same-city rate at both volumes, so neither is mistaken for the other */
function PricePlate({ lang }: { lang: Locale }) {
  const c = card[lang];
  const q = heroCopy[lang].quote;
  const rows = [{ t: q.under, v: RATE_CARD.intra.walkin }, { t: q.from, v: RATE_CARD.intra.t299 }];
  return (
    <aside data-rate-card aria-label={c.t} className="w-full max-w-sm rounded-2xl bg-[#fff] p-5 text-[#1c2c51] max-lg:max-w-[19rem] max-lg:p-4">
      <p className="text-sm font-semibold text-[#006bb6]">{c.t}</p>
      <dl className="mt-1 divide-y divide-[#1c2c51]/15">
        {rows.map((r) => (
          <div key={r.t} className="flex items-baseline justify-between gap-4 py-1.5">
            <dt className="text-sm">{r.t}</dt>
            <dd className="font-semibold">≈ {lang === "ar" ? null : `${q.cur} `}<span className="num font-display text-2xl tracking-[-0.03em] lg:text-3xl" dir="ltr">{r.v}</span>{lang === "ar" ? ` ${q.cur}` : null}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-[#1c2c51]/75">{c.basis}</p>
    </aside>
  );
}
