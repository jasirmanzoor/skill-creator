import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Logo from "@/components/ui/Logo";
import CityCheck from "@/components/CityCheck";
import Footer from "@/components/Footer";
import { ArrowIcon } from "@/components/ui/icons";
import { getDictionary, isLocale } from "@/content/i18n";
import { pageChrome } from "@/content/servicePages";
import { CITIES, REGIONS, REGION_ORDER, cityChrome, citiesInRegion } from "@/content/cityPages";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    title: cityChrome[lang].hubTitle,
    description: cityChrome[lang].hubDescription,
    alternates: { canonical: `/${lang}/delivery`, languages: { en: "/en/delivery", ar: "/ar/delivery", "x-default": "/en/delivery" } },
  };
}

/** Every city MSG delivers to, grouped by region; each links to its own search landing page. */
export default async function DeliveryCities({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const c = pageChrome[lang];
  const k = cityChrome[lang];
  const other = lang === "en" ? "ar" : "en";
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          <a href={`/${lang}`} className="rounded" aria-label="MSG Horizons"><Logo /></a>
          <nav className="flex items-center gap-2 sm:gap-4">
            <a href={`/${other}/delivery`} hrefLang={other} className="rounded px-2 py-1 text-sm text-muted hover:text-ink">{c.langSwitch}</a>
            <a href={`/${lang}?build=1#planner`} className="whitespace-nowrap rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-3">{t.mobileBar.plan}</a>
          </nav>
        </div>
      </header>
      <main id="main" className="bg-paper">
        <section className="mx-auto max-w-7xl px-5 pb-10 pt-16 lg:px-8">
          <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl rtl:tracking-normal">{k.hubH1}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">{k.hubLead}</p>
          <CityCheck lang={lang} className="mt-8 max-w-xl" />
        </section>
        <div className="mx-auto grid max-w-7xl gap-x-8 gap-y-12 px-5 pb-24 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          {REGION_ORDER.map((r) => (
            <section key={r} aria-labelledby={`region-${r}`}>
              <h2 id={`region-${r}`} className="text-sm font-semibold text-brand">{REGIONS[r][lang]}</h2>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {citiesInRegion(r).map((s) => (
                  <li key={s}>
                    <a href={`/${lang}/delivery/${s}`} className="group flex min-h-12 items-center justify-between gap-3 py-3 font-medium text-ink hover:text-brand">
                      {CITIES[s][lang]}
                      <ArrowIcon className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Footer t={t} lang={lang} />
    </>
  );
}
