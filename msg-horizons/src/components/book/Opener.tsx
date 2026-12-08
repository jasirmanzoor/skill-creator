import { fmt, type Locale } from "@/content/i18n";
import { bookCopy, CHAPTERS } from "@/content/chapters";
import ScrollExpand from "../fx/ScrollExpand";
import MaskWord from "../fx/MaskWord";
import ReelBackdrop from "../fx/ReelBackdrop";

/** each chapter's opening plate: one of MSG's own photographs (public/media/msg) */
export const PLATE: Record<string, { src: string; pos: string; srcAr?: string }> = {
  why: { src: "/media/photos/seller.webp", pos: "50% 45%" }, // a seller packing an order at home: the problems MSG takes off their hands
  estimate: { src: "/media/photos/price-en.webp", srcAr: "/media/photos/price-ar.webp", pos: "50% 50%" }, // MSG's rate set against SMSA, Aramex and iMile (names only)
  planner: { src: "/media/photos/plan-fleet.webp", pos: "85% 30%" }, // MSG vans on a Riyadh highway, plan → dispatch → track → deliver (supplied by MSG)
  "live-tracking": { src: "/media/photos/van-desert.webp", pos: "74% 62%" }, // the van in the new livery, on the road out of town
  fleet: { src: "/media/photos/van-road.webp", pos: "50% 60%" },
  proof: { src: "/media/msg/hub-team-scan.webp", pos: "50% 40%" }, // a parcel scanned on the racks: standards you can check
  enterprise: { src: "/media/photos/sorting.webp", pos: "50% 50%" },
  contact: { src: "/media/msg/facade-sky.jpg", pos: "50% 70%" },
};

/**
 * A chapter opens on a plate (React Bits' ScrollExpand): the chapter's name, cut out of the brand film, over a framed
 * photograph. Scrolling in, the frame opens to the whole screen and the name gives way to the chapter's promise;
 * then the chapter itself begins. The cover chapter has its own hero and no plate.
 */
export default function Opener({ n, lang }: { n: number; lang: Locale }) {
  const ch = CHAPTERS[n];
  const plate = PLATE[ch.id];
  if (!plate) return null;
  const c = bookCopy[lang];
  const label = fmt(c.chapter, { n: n + 1, total: CHAPTERS.length });
  return (
    <ScrollExpand
      src={lang === "ar" && plate.srcAr ? plate.srcAr : plate.src}
      mediaPosition={plate.pos}
      startWidth={50}
      startHeight={58}
      mobileStart={[86, 50]}
      startRadius={28}
      shape="hex"
      mediaZoom={1.25}
      scrollDistance={0.45}
      holdDistance={0.08}
      overlayScrim={0.5}
      className="chapter-plate"
      backdrop={<ReelBackdrop />}
      title={
        <div className="w-[min(86vw,44rem)] text-center text-white">
          <p className="num mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-mint rtl:tracking-normal">{label}</p>
          <MaskWord text={ch.title[lang]} lang={lang} scale={0.12} className="w-full font-display" fallbackClassName="block font-display text-[clamp(2.4rem,7vw,5rem)] font-semibold leading-[1.2]" />
        </div>
      }
    >
      <div className="mx-auto grid h-full max-w-7xl content-end px-5 pb-44 text-white lg:px-8 lg:pb-32">
        <p className="num text-xs font-semibold uppercase tracking-[0.2em] text-brand-mint rtl:tracking-normal">{label}</p>
        <p className="mt-3 max-w-3xl font-display text-[clamp(2.2rem,5.5vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance rtl:leading-[1.3] rtl:tracking-normal">{ch.title[lang]}</p>
        <p className="mt-4 max-w-xl text-lg text-white/85">{ch.hint[lang]}</p>
      </div>
    </ScrollExpand>
  );
}
