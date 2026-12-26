import Reveal from "../ui/Reveal";
import CountUp from "../ui/CountUp";
import DriveRow from "../fx/DriveRow";
import ScrollWords from "../fx/ScrollWords";
import type { Dictionary } from "@/content/i18n";

export default function Proof({ t, rtl }: { t: Dictionary; rtl: boolean }) {
  const p = t.proof;
  return (
    <section id="proof" aria-labelledby="proof-title" className="scroll-mt-16 bg-surface/[0.62] sec">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal className="max-w-2xl">
          <h2 id="proof-title" className="h-section text-ink">{p.title}</h2>
        </Reveal>
        <dl className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 lg:mt-14 lg:grid-cols-4 lg:gap-x-10">
          {p.metrics.map((m) => (
            <div key={m.label} className="flex flex-col-reverse justify-end border-t-2 border-brand pt-4">
              <dt>
                <span className="block font-medium leading-snug text-ink">{m.label}</span>
                <span className="mt-0.5 block text-sm text-muted">{m.d}</span>
              </dt>
              <dd className="mb-2">
                <CountUp value={m.value} className="num block whitespace-nowrap font-display text-[2rem] font-semibold tracking-[-0.03em] text-ink sm:text-5xl rtl:text-right" />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* what working with MSG looks like, passing by; the list itself is for screen readers */}
      <div className="mt-12 lg:mt-16">
        <h3 className="sr-only">{p.pillarsTitle}</h3>
        <ul className="sr-only">{p.pillars.map((x) => <li key={x}>{x}</li>)}</ul>
        <DriveRow rtl={rtl} className="border-y border-line py-4">
          {p.pillars.map((x) => (
            <span key={x} aria-hidden="true" className="flex items-center whitespace-nowrap font-display text-2xl font-semibold text-ink lg:text-4xl">
              <span className="mx-6 size-2 rounded-full bg-brand-bright lg:mx-9" />{x}
            </span>
          ))}
        </DriveRow>
      </div>

      <div className="mx-auto mt-12 max-w-7xl px-5 lg:mt-20 lg:px-8">
        <p className="label">{p.visionTitle}</p>
        <blockquote className="mt-4 max-w-5xl font-display text-[1.7rem] font-medium leading-snug tracking-[-0.02em] text-ink sm:text-4xl lg:text-5xl lg:leading-[1.15] rtl:leading-[1.45] rtl:tracking-normal lg:rtl:leading-[1.4]">
          <ScrollWords text={`“${p.vision}”`} />
        </blockquote>
        <p className="mt-5 text-sm text-muted">{p.vision2030}</p>
      </div>
    </section>
  );
}
