import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import DriverForm from "@/components/drivers/DriverForm";
import Footer from "@/components/Footer";
import Logo from "@/components/ui/Logo";
import { CheckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { driversCopy } from "@/content/drivers";
import { facts } from "@/content/facts";
import { getDictionary, isLocale } from "@/content/i18n";
import { pageChrome } from "@/content/servicePages";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const m = driversCopy[lang].meta;
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: `/${lang}/drivers`, languages: { en: "/en/drivers", ar: "/ar/drivers", "x-default": "/en/drivers" } },
    openGraph: { images: [`/${lang}/opengraph-image`], type: "website", siteName: facts.name, url: `/${lang}/drivers`, title: m.title, description: m.description, locale: lang === "ar" ? "ar_SA" : "en_SA" },
  };
}

/** Drive with MSG: what a delivery driver gets, what they need, and a short application that goes out by WhatsApp. */
export default async function Drivers({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const c = driversCopy[lang];
  const chrome = pageChrome[lang];
  const other = lang === "en" ? "ar" : "en";
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          <a href={`/${lang}`} className="rounded" aria-label="MSG Horizons"><Logo /></a>
          <nav className="flex items-center gap-2 sm:gap-4">
            <a href={`/${other}/drivers`} hrefLang={other} lang={other} className="inline-flex min-h-11 items-center rounded px-2 text-sm text-muted hover:text-ink">{chrome.langSwitch}</a>
            <a href="#apply" className="btn-primary whitespace-nowrap px-4 py-2.5 text-sm sm:px-5">{c.form.title}</a>
          </nav>
        </div>
      </header>
      <main id="main" className="bg-paper">
        <section data-theme="dark" className="relative isolate overflow-hidden bg-pitch text-white">
          {/* the van stands on the side the headline leaves free, so its logo stays in view; on phones it rides above the text */}
          <Image src={lang === "ar" ? "/media/photos/van-road-msg.webp" : "/media/photos/van-desert-msg.webp"} alt="" fill priority sizes="100vw" className={`-z-10 object-cover max-sm:-translate-y-[25%] max-sm:[mask-image:linear-gradient(#000_72%,transparent)] ${lang === "ar" ? "object-[24%_60%] sm:origin-right sm:scale-[1.13]" : "object-[82%_60%]"}`} />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(11,19,38,0.25)_0%,rgba(11,19,38,0.2)_35%,rgba(11,19,38,0.92)_100%)]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,19,38,0.72),transparent_62%)] rtl:bg-[linear-gradient(270deg,rgba(11,19,38,0.72),transparent_62%)]" />
          <div className="mx-auto flex min-h-[78svh] max-w-7xl flex-col justify-end px-5 pb-12 pt-40 lg:px-8 lg:pb-16">
            <h1 className="max-w-4xl font-display text-[clamp(2.7rem,7vw,5.6rem)] font-semibold leading-[1] tracking-[-0.035em] text-balance rtl:leading-[1.25] rtl:tracking-normal">
              {c.h1[0]} <span className="block text-brand-mint">{c.h1[1]}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/90 text-pretty">{c.lead}</p>
            <a href="#apply" className="mt-7 inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-whatsapp px-6 py-3.5 font-semibold text-white transition-transform hover:-translate-y-0.5"><WhatsAppIcon className="size-5" /> {c.form.title}</a>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
            {c.terms.map((x) => (
              <div key={x.t} className="border-t-2 border-brand py-5">
                <dt className="font-display text-xl font-semibold text-ink text-balance">{x.t}</dt>
                <dd className="mt-2 text-muted text-pretty">{x.d}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="bg-sea-100">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20 lg:px-8 lg:py-20">
            <div className="max-lg:order-2">
              <h2 className="h-section text-ink">{c.stepsTitle}</h2>
              <ol className="mt-8">
                {c.steps.map((s, i) => (
                  <li key={s.t} className="relative grid grid-cols-[2.25rem_1fr] gap-4 pb-7 last:pb-0">
                    {i < c.steps.length - 1 ? <span aria-hidden="true" className="absolute bottom-0 start-[1.06rem] top-9 w-0.5 bg-brand/25" /> : null}
                    <span className="num grid size-9 place-items-center rounded-full bg-deep text-sm font-semibold text-white">{i + 1}</span>
                    <div>
                      <h3 className="pt-1 font-display text-lg font-semibold text-ink">{s.t}</h3>
                      <p className="mt-1 text-muted text-pretty">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div id="apply" className="scroll-mt-24">
              <div className="mb-5">
                <h2 className="font-display text-xl font-semibold text-ink">{c.needTitle}</h2>
                <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-ink">
                  {c.need.map((x) => <li key={x} className="flex items-center gap-2"><CheckIcon className="size-5 shrink-0 text-brand" />{x}</li>)}
                </ul>
              </div>
              <DriverForm lang={lang} />
              <p className="mt-5 text-ink">
                {c.form.or}{" "}
                <a href={`tel:${facts.contact.phoneE164}`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">{c.form.call} <span className="num" dir="ltr">{facts.contact.phoneDisplay}</span></a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer t={getDictionary(lang)} lang={lang} />
    </>
  );
}
