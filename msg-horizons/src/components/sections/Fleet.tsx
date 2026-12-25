import OpsClock from "../fleet/OpsClock";
import FleetTrack from "../fleet/FleetTrack";
import { msgFleet } from "@/content/scenes";
import type { Dictionary, Locale } from "@/content/i18n";

/** MSG's own fleet and sites, driving past sideways (fleet/FleetTrack), with what they stand for as the last card. */
export default function Fleet({ t, lang }: { t: Dictionary; lang: Locale }) {
  const f = t.fleet;
  return (
    <section id="fleet" aria-labelledby="fleet-title" className="scroll-mt-16 bg-surface/[0.62]">
      <FleetTrack
        lang={lang}
        cards={msgFleet.scenes.map((x) => ({ src: x.src, pos: x.pos, alt: x.alt[lang], caption: x.caption[lang], tag: x.tag[lang] }))}
        features={f.features}
        head={
          <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-10 px-5 lg:px-8">
            <div>
              <h2 id="fleet-title" className="h-section text-ink">{f.title}</h2>
              <p className="mt-3 max-w-xl text-muted text-pretty lg:text-lg">{f.lead}</p>
            </div>
            <div className="shrink-0 max-lg:hidden"><OpsClock now={f.clockNow} running={f.clockRunning} sub={f.clockSub} lang={lang} /></div>
          </div>
        }
      />
    </section>
  );
}
