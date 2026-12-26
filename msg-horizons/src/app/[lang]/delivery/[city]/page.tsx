import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServicePageView from "@/components/ServicePageView";
import { SITE_URL, facts } from "@/content/facts";
import { getDictionary, isLocale, type Locale } from "@/content/i18n";
import { pageChrome } from "@/content/servicePages";
import { CITIES, CITY_SLUGS, REGIONS, cityChrome, cityPage, cityRelated, isCitySlug, type CitySlug } from "@/content/cityPages";

type Props = { params: Promise<{ lang: string; city: string }> };

export function generateStaticParams() {
  return CITY_SLUGS.map((city) => ({ city }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, city } = await params;
  if (!isLocale(lang) || !isCitySlug(city)) return {};
  const pg = cityPage(city, lang);
  const path = `/${lang}/delivery/${city}`;
  return {
    title: pg.metaTitle,
    description: pg.metaDescription,
    keywords: pg.keywords,
    alternates: {
      canonical: path,
      languages: { en: `/en/delivery/${city}`, ar: `/ar/delivery/${city}`, "x-default": `/en/delivery/${city}` },
    },
    openGraph: { images: [`/${lang}/opengraph-image`],
      type: "website",
      siteName: facts.name,
      url: path,
      title: pg.metaTitle,
      description: pg.metaDescription,
      locale: lang === "ar" ? "ar_SA" : "en_SA",
    },
  };
}

function jsonLd(lang: Locale, city: CitySlug) {
  const pg = cityPage(city, lang);
  const url = `${SITE_URL}/${lang}/delivery/${city}`;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: pg.h1,
        description: pg.metaDescription,
        serviceType: lang === "ar" ? "شحن وتوصيل مع الدفع عند الاستلام" : "Shipping and delivery with cash on delivery",
        url,
        inLanguage: lang,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: {
          "@type": "City",
          name: CITIES[city][lang],
          containedInPlace: { "@type": "AdministrativeArea", name: REGIONS[CITIES[city].region][lang] },
        },
        audience: pg.forWho.map((a) => ({ "@type": "BusinessAudience", name: a })),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: pg.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: pageChrome[lang].home, item: `${SITE_URL}/${lang}` },
          { "@type": "ListItem", position: 2, name: cityChrome[lang].section, item: `${SITE_URL}/${lang}/delivery` },
          { "@type": "ListItem", position: 3, name: pg.eyebrow, item: url },
        ],
      },
    ],
  }).replace(/</g, "\\u003c");
}

export default async function CityPage({ params }: Props) {
  const { lang, city } = await params;
  if (!isLocale(lang) || !isCitySlug(city)) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(lang, city) }} />
      <ServicePageView
        t={getDictionary(lang)}
        lang={lang}
        pg={cityPage(city, lang)}
        path={`/delivery/${city}`}
        section={{ href: "/delivery", label: cityChrome[lang].section }}
        related={cityRelated(city, lang)}
      />
    </>
  );
}
