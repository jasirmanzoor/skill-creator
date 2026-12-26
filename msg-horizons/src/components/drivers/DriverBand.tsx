import { driversCopy } from "@/content/drivers";
import type { Locale } from "@/content/i18n";
import { ArrowIcon } from "../ui/icons";

/** A line for drivers near the end of the homepage: the rest of the page speaks to businesses. */
export default function DriverBand({ lang }: { lang: Locale }) {
  const c = driversCopy[lang].band;
  return (
    <section data-theme="dark" aria-labelledby="drivers-title" className="bg-[#006bb6] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-center sm:justify-between lg:px-8 lg:py-14">
        <div>
          <h2 id="drivers-title" className="font-display text-3xl font-semibold tracking-[-0.025em] text-balance sm:text-4xl rtl:tracking-normal">{c.t}</h2>
          <p className="mt-2 text-lg text-white/90">{c.d}</p>
        </div>
        <a href={`/${lang}/drivers`} className="btn-primary on-dark inline-flex shrink-0 items-center justify-center gap-2 px-6 py-3.5">{c.cta} <ArrowIcon className="size-4 rtl:rotate-180" /></a>
      </div>
    </section>
  );
}
