import type { Locale } from "@/content/i18n";

/** Hero (first screen) copy. Prices come from content/redsea.ts; nothing here states a price. */
export type HeroLane = "intra" | "inter" | "sabya";

type Copy = {
  live: string;
  title: string[];
  lead: string;
  ctaTalk: string;
  ctaPrice: string;
  quote: {
    title: string;
    lanes: Record<HeroLane, string>;
    orders: string;
    perMonth: string;
    perOrder: string;
    monthly: string;
    cur: string;
    /** the two volume tiers on the rate card */
    under: string;
    from: string;
    note: string;
    cta: string;
    wa: string;
  };
  /** the first screen's invitation to scroll */
  scroll: string;
  /** names the four stages' rail */
  rail: string;
};

export const heroCopy: Record<Locale, Copy> = {
  en: {
    live: "Operating now · Riyadh · 24/7",
    title: ["You have something to sell.", "We already have the drivers."],
    lead: "Have a product, an idea or a shop that should be selling online? MSG runs the storage, shipping and delivery, with the licences, compliance and people already in place.",
    ctaTalk: "Talk to MSG on WhatsApp",
    ctaPrice: "See your price",
    scroll: "Scroll to follow one order",
    rail: "One order through MSG",
    quote: {
      title: "Price a delivery in 10 seconds",
      lanes: { intra: "Same city", inter: "City to city", sabya: "Sabya → cities" },
      orders: "Orders a month",
      perMonth: "a month",
      perOrder: "Approx. per order",
      monthly: "Approx. per month",
      cur: "SAR",
      under: "Under 299 a month",
      from: "299 or more",
      note: "Approximate, per 1 kg order, from MSG's rate card. Cash on delivery and returns are confirmed in your quote.",
      cta: "Get this quote on WhatsApp",
      wa: "Hello MSG Horizons, I ship about {n} orders a month ({lane}). Your website shows about SAR {rate} per order. Please send my quote.",
    },
  },
  ar: {
    live: "نعمل الآن · الرياض · على مدار الساعة",
    title: ["لديك ما تبيعه.", "ولدينا المناديب بالفعل."],
    lead: "لديك منتج أو فكرة أو متجر يجب أن يبيع أونلاين؟ ام اس جي تتولى التخزين والشحن والتوصيل، مع التراخيص والامتثال والفريق جاهزة مسبقاً.",
    ctaTalk: "تحدث مع ام اس جي عبر واتساب",
    ctaPrice: "شاهد سعرك",
    scroll: "مرّر لتتابع رحلة طلب واحد",
    rail: "رحلة طلب واحد مع ام اس جي",
    quote: {
      title: "احسب تكلفة التوصيل في 10 ثوانٍ",
      lanes: { intra: "داخل المدينة", inter: "بين المدن", sabya: "صبيا ← المدن" },
      orders: "الطلبات شهرياً",
      perMonth: "شهرياً",
      perOrder: "تقريباً للطلب",
      monthly: "تقريباً شهرياً",
      cur: "ريال",
      under: "أقل من 299 شهرياً",
      from: "299 فأكثر",
      note: "سعر تقريبي لطلب وزنه 1 كجم، من جدول أسعار ام اس جي. الدفع عند الاستلام والمرتجعات تُؤكَّد في عرض السعر.",
      cta: "اطلب هذا السعر عبر واتساب",
      wa: "مرحباً ام اس جي هورايزونز، أشحن نحو {n} طلب شهرياً ({lane}). يعرض موقعكم نحو {rate} ريال للطلب. أرسلوا لي عرض السعر.",
    },
  },
};
