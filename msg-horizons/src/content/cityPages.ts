import { facts } from "./facts.ts";
import type { Locale } from "@/content/i18n";
import { pricingAr, pricingEn, type ServicePage } from "./servicePages.ts";

/**
 * One search landing page per city MSG delivers to ("شركة شحن جازان", "delivery company Dammam", ...).
 * The city list and cash on delivery come from facts.coverage; nothing here adds prices, times or hubs
 * beyond facts.ts (the only regional site named is MSG's own Sabya hub).
 */

export type CitySlug = (typeof facts.coverage.cities)[number];
export const CITY_SLUGS = facts.coverage.cities;
export const isCitySlug = (s: string): s is CitySlug => (CITY_SLUGS as readonly string[]).includes(s);

type Region = "riyadh" | "eastern" | "jazan" | "asir" | "madinah" | "jouf" | "najran" | "tabuk";

export const REGIONS: Record<Region, Record<Locale, string>> = {
  riyadh: { en: "Riyadh Region", ar: "منطقة الرياض" },
  eastern: { en: "Eastern Province", ar: "المنطقة الشرقية" },
  jazan: { en: "Jazan Region", ar: "منطقة جازان" },
  asir: { en: "Asir Region", ar: "منطقة عسير" },
  madinah: { en: "Madinah Region", ar: "منطقة المدينة المنورة" },
  jouf: { en: "Al Jouf Region", ar: "منطقة الجوف" },
  najran: { en: "Najran Region", ar: "منطقة نجران" },
  tabuk: { en: "Tabuk Region", ar: "منطقة تبوك" },
};
export const REGION_ORDER: Region[] = ["riyadh", "eastern", "jazan", "asir", "madinah", "jouf", "najran", "tabuk"];

export const CITIES: Record<CitySlug, { en: string; ar: string; region: Region }> = {
  riyadh: { en: "Riyadh", ar: "الرياض", region: "riyadh" },
  "al-kharj": { en: "Al Kharj", ar: "الخرج", region: "riyadh" },
  rumah: { en: "Rumah", ar: "رماح", region: "riyadh" },
  dammam: { en: "Dammam", ar: "الدمام", region: "eastern" },
  khobar: { en: "Khobar", ar: "الخبر", region: "eastern" },
  hofuf: { en: "Hofuf", ar: "الهفوف", region: "eastern" },
  jazan: { en: "Jazan", ar: "جازان", region: "jazan" },
  sabya: { en: "Sabya", ar: "صبيا", region: "jazan" },
  "al-eidabi": { en: "Al-Eidabi", ar: "العيدابي", region: "jazan" },
  abha: { en: "Abha", ar: "أبها", region: "asir" },
  "khamis-mushait": { en: "Khamis Mushait", ar: "خميس مشيط", region: "asir" },
  madinah: { en: "Madinah", ar: "المدينة المنورة", region: "madinah" },
  tabarjal: { en: "Tabarjal", ar: "طبرجل", region: "jouf" },
  najran: { en: "Najran", ar: "نجران", region: "najran" },
  tabuk: { en: "Tabuk", ar: "تبوك", region: "tabuk" },
};

/** other spellings people type for the cities above */
export const CITY_ALIASES: Partial<Record<CitySlug, string[]>> = {
  "al-kharj": ["kharj", "alkharj"],
  khobar: ["al khobar", "alkhobar"],
  hofuf: ["al hofuf", "alhofuf", "ahsa", "al ahsa", "الأحساء"],
  jazan: ["jizan", "gizan", "jizzan", "جيزان"],
  "al-eidabi": ["eidabi", "aidabi", "عيدابي"],
  madinah: ["medina", "al madinah", "المدينة"],
  "khamis-mushait": ["khamis", "خميس"],
};

export const citiesInRegion = (r: Region) => CITY_SLUGS.filter((s) => CITIES[s].region === r);
const neighbours = (slug: CitySlug) => citiesInRegion(CITIES[slug].region).filter((s) => s !== slug);
const list = (lang: Locale, slugs: readonly CitySlug[]) =>
  lang === "ar"
    ? slugs.map((s) => CITIES[s].ar).join("، ").replace(/، ([^،]+)$/, " و$1")
    : slugs.map((s) => CITIES[s].en).join(", ").replace(/, ([^,]+)$/, " and $1");

/** Where the city is run from: MSG's Riyadh headquarters, or its own Sabya hub for the Jazan Region. */
const base = (slug: CitySlug, lang: Locale) => {
  const r = CITIES[slug].region;
  if (r === "jazan") return lang === "ar" ? "مستودع ام اس جي في صبيا" : "MSG's own hub in Sabya";
  return lang === "ar" ? "مقر ام اس جي في الرياض" : "MSG's headquarters in Riyadh";
};

export const cityChrome: Record<Locale, { section: string; hubTitle: string; hubDescription: string; hubH1: string; hubLead: string; hubLink: string; checkTitle: string; checkHint: string; yes: string; no: string; ask: string; wa: string }> = {
  en: {
    section: "Delivery cities",
    hubTitle: "Delivery Cities in Saudi Arabia, with Cash on Delivery",
    hubDescription: `MSG Horizons delivers in ${CITY_SLUGS.length} cities across Saudi Arabia, all with cash on delivery: ${list("en", CITY_SLUGS)}.`,
    hubH1: "Where MSG Horizons delivers",
    hubLead: `Shipping, delivery and cash on delivery in ${CITY_SLUGS.length} cities across eight regions of the Kingdom, run by 1,000+ couriers, 100+ vehicles and 24/7 operations.`,
    hubLink: "Delivery cities",
    checkTitle: "Is my city covered?",
    checkHint: "Type a city, e.g. Dammam",
    yes: "Yes, MSG delivers in {city}",
    no: `{city} is not one of MSG's ${CITY_SLUGS.length} delivery cities yet. Tell us what you ship there and we'll tell you what is possible.`,
    ask: "Ask about {city}",
    wa: "Hello MSG Horizons, I would like to deliver in {city}. It is not on your list of cities. Can you help?",
  },
  ar: {
    section: "مدن التوصيل",
    hubTitle: "مدن التوصيل في السعودية مع الدفع عند الاستلام",
    hubDescription: `توصل ام اس جي هورايزونز في ${CITY_SLUGS.length} مدينة في السعودية، جميعها مع الدفع عند الاستلام: ${list("ar", CITY_SLUGS)}.`,
    hubH1: "أين توصل ام اس جي هورايزونز",
    hubLead: `شحن وتوصيل ودفع عند الاستلام في ${CITY_SLUGS.length} مدينة في ثماني مناطق من المملكة، بأكثر من 1,000 مندوب و100 مركبة وتشغيل على مدار الساعة.`,
    hubLink: "مدن التوصيل",
    checkTitle: "هل تغطون مدينتي؟",
    checkHint: "اكتب المدينة، مثال: الدمام",
    yes: "نعم، توصل ام اس جي في {city}",
    no: `{city} ليست ضمن مدن التوصيل الـ${CITY_SLUGS.length} لدى ام اس جي حالياً. أخبرنا بما تشحنه إليها لنوضح لك الممكن.`,
    ask: "اسأل عن {city}",
    wa: "مرحباً ام اس جي هورايزونز، أرغب في التوصيل في {city}، وهي ليست ضمن قائمة مدنكم. هل يمكنكم المساعدة؟",
  },
};

export function cityPage(slug: CitySlug, lang: Locale): ServicePage {
  const c = CITIES[slug];
  const region = REGIONS[c.region][lang];
  const near = neighbours(slug);
  if (lang === "ar") {
    const name = c.ar;
    return {
      scene: "last-mile",
      persona: "seller",
      metaTitle: `شركة شحن وتوصيل في ${name} | الدفع عند الاستلام`,
      metaDescription: `شركة شحن وتوصيل طلبات في ${name}، ${region}، مع الدفع عند الاستلام: ام اس جي هورايزونز بأكثر من 1,000 مندوب و100 مركبة وتتبع لحظي وتشغيل على مدار الساعة.`,
      keywords: [`شركة شحن ${name}`, `شركة توصيل ${name}`, `شركات توصيل في ${name}`, `توصيل طلبات ${name}`, `الدفع عند الاستلام ${name}`, `مناديب توصيل ${name}`],
      eyebrow: `التوصيل في ${name}`,
      h1: `شركة شحن وتوصيل في ${name}`,
      lead: `توصل ام اس جي هورايزونز الطرود وطلبات المتاجر الإلكترونية إلى عملائك في ${name} وتحصّل المبلغ عند الاستلام نيابة عنك، مع تتبع لحظي لكل شحنة، انطلاقاً من ${base(slug, "ar")}.`,
      included: [
        { t: `توصيل من الباب إلى الباب في ${name}`, d: "استلام طلباتك وتوصيلها إلى أبواب عملائك بسرعة ودقة." },
        { t: "الدفع عند الاستلام", d: `يحصّل مناديب ام اس جي المبلغ من عملائك في ${name} عند التسليم.` },
        { t: "تتبع لحظي", d: "مراقبة كل شحنة لحظياً، مع دعم سريع الاستجابة على مدار الساعة." },
        { t: "طاقة للذروات", d: "مناديب مؤهلون مسبقاً للحملات والمواسم والأيام المزدحمة." },
      ],
      forWho: ["البائعون عبر الإنترنت ومتاجر التواصل الاجتماعي", "العلامات التجارية الإلكترونية المتنامية", "تجار التجزئة والمنشآت", "منصات التوصيل التي تحتاج مناديب"],
      faqs: [
        { q: `هل توصل ام اس جي هورايزونز في ${name}؟`, a: `نعم. ${name} من المدن التي تخدمها ام اس جي في ${region}، مع الدفع عند الاستلام${near.length ? `، إلى جانب ${list("ar", near)}` : ""}.` },
        { q: `هل يستطيع عملائي في ${name} الدفع عند الاستلام؟`, a: "نعم. يحصّل مناديب ام اس جي المبلغ عند الباب، وتُتفق شروط التسوية معك في عرضك." },
        { q: "ما المدن الأخرى التي تخدمها ام اس جي؟", a: `${list("ar", CITY_SLUGS.filter((s) => s !== slug))}.` },
        { q: `كم تكلفة الشحن إلى ${name}؟`, a: pricingAr },
      ],
      related: [],
    };
  }
  const name = c.en;
  return {
    scene: "last-mile",
    persona: "seller",
    metaTitle: `Shipping & Delivery Company in ${name} | Cash on Delivery`,
    metaDescription: `Shipping and order delivery in ${name}, ${region}, with cash on delivery: MSG Horizons, with 1,000+ couriers, 100+ vehicles, real-time tracking and 24/7 operations.`,
    keywords: [`shipping company ${name}`, `delivery company ${name}`, `delivery companies in ${name}`, `courier ${name}`, `cash on delivery ${name}`, `parcel delivery ${name}`],
    eyebrow: `Delivery in ${name}`,
    h1: `Shipping and delivery company in ${name}`,
    lead: `MSG Horizons delivers parcels and online-store orders to your customers in ${name} and collects cash on delivery for you, with real-time tracking on every shipment, run from ${base(slug, "en")}.`,
    included: [
      { t: `Door-to-door delivery in ${name}`, d: "Your orders collected and delivered to your customers' doors, fast and accurately." },
      { t: "Cash on delivery", d: `MSG's couriers collect payment from your customers in ${name} at handover.` },
      { t: "Real-time tracking", d: "Every shipment monitored in real time, backed by responsive 24/7 support." },
      { t: "Peak capacity", d: "Pre-qualified couriers planned ahead for campaigns, seasons and busy days." },
    ],
    forWho: ["Online sellers and social-media stores", "Growing e-commerce brands", "Retailers and enterprises", "Delivery platforms needing courier capacity"],
    faqs: [
      { q: `Does MSG Horizons deliver in ${name}?`, a: `Yes. ${name} is one of the cities MSG serves in the ${region}, with cash on delivery${near.length ? `, alongside ${list("en", near)}` : ""}.` },
      { q: `Can my customers in ${name} pay cash on delivery?`, a: "Yes. MSG's couriers collect payment at the door, and settlement terms are agreed with you in your proposal." },
      { q: "Which other cities does MSG serve?", a: `${list("en", CITY_SLUGS.filter((s) => s !== slug))}.` },
      { q: `How much does shipping to ${name} cost?`, a: pricingEn },
    ],
    related: [],
  };
}

/** Links under "related": nearby cities first, then the services a seller in that city needs. */
export function cityRelated(slug: CitySlug, lang: Locale) {
  const near = neighbours(slug).map((s) => ({ href: `/delivery/${s}`, label: cityPage(s, lang).h1 }));
  const svc = lang === "ar"
    ? [{ href: "/services/cash-on-delivery-saudi-arabia", label: "شحن بالدفع عند الاستلام في أنحاء السعودية" }, { href: "/delivery", label: "كل مدن التوصيل" }]
    : [{ href: "/services/cash-on-delivery-saudi-arabia", label: "Cash on delivery shipping across Saudi Arabia" }, { href: "/delivery", label: "All delivery cities" }];
  return [...near, ...svc];
}
