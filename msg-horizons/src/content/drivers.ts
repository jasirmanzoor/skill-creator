import type { Locale } from "./i18n";

/**
 * "Drive with MSG": the page for delivery drivers. Terms as confirmed by MSG on 20 and 21 Dec 2026: drivers only, no
 * vehicle needed (MSG provides the vehicle and the fuel), a valid iqama and a valid Saudi licence, a guaranteed fixed
 * salary tied to days present, paid every 15 days, no target, and a daily incentive on top. No amounts and no client
 * names are published here until MSG confirms them for the website.
 */
type Copy = {
  link: string;
  meta: { title: string; description: string };
  h1: [string, string];
  lead: string;
  terms: { t: string; d: string }[];
  needTitle: string;
  need: string[];
  stepsTitle: string;
  steps: { t: string; d: string }[];
  form: {
    title: string; lead: string; name: string; city: string; cityHint: string; cityOther: string; sentTitle: string; sent: string; again: string; iqama: string; licence: string; start: string;
    startOptions: string[]; submit: string; privacy: string; required: string; both: string; or: string; call: string;
    /** the WhatsApp message */
    message: (v: { name: string; city: string; start: string }) => string;
  };
  band: { t: string; d: string; cta: string };
};

export const driversCopy: Record<Locale, Copy> = {
  en: {
    link: "Drive with MSG",
    meta: {
      title: "Delivery Driver Jobs in Saudi Arabia, Vehicle and Fuel Provided",
      description: "Drive with MSG Horizons. No vehicle needed: MSG provides the vehicle and the fuel. Guaranteed fixed salary paid every 15 days, plus a daily delivery incentive. Valid iqama and Saudi driving licence required.",
    },
    h1: ["No vehicle needed.", "Hop in, drive and deliver."],
    lead: "MSG gives you the vehicle and pays for the fuel. You bring a valid iqama and a valid driving licence.",
    terms: [
      { t: "Vehicle and fuel, provided", d: "You never use your own car or pay for petrol." },
      { t: "Guaranteed fixed salary", d: "A fixed salary for the days you are present, with no delivery target." },
      { t: "Paid every 15 days", d: "Two pay days a month." },
      { t: "Daily delivery incentive", d: "Extra pay on top of your salary on high-delivery days." },
    ],
    needTitle: "What you need",
    need: ["A valid iqama", "A valid Saudi driving licence"],
    stepsTitle: "From message to first delivery",
    steps: [
      { t: "Send your details", d: "Fill in the short form. It opens WhatsApp with your message ready to send." },
      { t: "Talk to MSG", d: "The team contacts you about your city, the work and the pay." },
      { t: "Show your documents", d: "MSG checks your iqama and driving licence." },
      { t: "Accept your offer", d: "Read and accept the offer and the undertaking that comes with it." },
      { t: "Collect your vehicle", d: "Start delivering." },
    ],
    form: {
      title: "Apply on WhatsApp",
      lead: "It takes under a minute.",
      name: "Your name",
      city: "Your city",
      cityHint: "Choose your city",
      cityOther: "Another city",
      iqama: "My iqama is valid",
      licence: "My Saudi driving licence is valid",
      start: "When can you start?",
      startOptions: ["Immediately", "Within two weeks", "Within a month"],
      submit: "Continue on WhatsApp",
      sentTitle: "One step left: press send in WhatsApp",
      sent: "Your message is ready there. MSG receives your details only when you send it.",
      again: "WhatsApp did not open? Open it here",
      privacy: "Nothing is stored on this website. Your details go to MSG only when you send the WhatsApp message.",
      required: "Please fill this in.",
      both: "You need both a valid iqama and a valid licence to apply.",
      or: "Prefer to talk?",
      call: "Call",
      message: ({ name, city, start }) => `Hello MSG Horizons, I would like to work as a delivery driver.\nName: ${name}\nCity: ${city}\nValid iqama: yes\nValid Saudi driving licence: yes\nCan start: ${start}`,
    },
    band: { t: "Want to drive with MSG?", d: "No vehicle needed. MSG provides the vehicle and the fuel.", cta: "See driver jobs" },
  },
  ar: {
    link: "انضم إلينا كسائق",
    meta: {
      title: "وظائف سائقي توصيل في السعودية، السيارة والوقود علينا",
      description: "انضم إلى ام اس جي هورايزونز كسائق توصيل. لا تحتاج إلى سيارة: نوفر لك السيارة والوقود. راتب ثابت مضمون يُصرف كل 15 يوماً، مع حافز يومي على التوصيل. يلزم إقامة سارية ورخصة قيادة سعودية سارية.",
    },
    h1: ["لا تحتاج إلى سيارة.", "اركب وانطلق ووصّل."],
    lead: "ام اس جي توفر لك السيارة وتدفع الوقود. كل ما عليك إقامة سارية ورخصة قيادة سارية.",
    terms: [
      { t: "السيارة والوقود علينا", d: "لا تستخدم سيارتك ولا تدفع ثمن البنزين." },
      { t: "راتب ثابت مضمون", d: "راتب ثابت عن أيام حضورك، دون هدف توصيل مطلوب." },
      { t: "الصرف كل 15 يوماً", d: "موعدان للراتب كل شهر." },
      { t: "حافز توصيل يومي", d: "مبلغ إضافي فوق راتبك في الأيام عالية التوصيل." },
    ],
    needTitle: "ما الذي تحتاجه",
    need: ["إقامة سارية", "رخصة قيادة سعودية سارية"],
    stepsTitle: "من أول رسالة إلى أول توصيلة",
    steps: [
      { t: "أرسل بياناتك", d: "املأ النموذج القصير، وسيفتح واتساب برسالة جاهزة للإرسال." },
      { t: "تحدث مع ام اس جي", d: "يتواصل معك الفريق بشأن مدينتك وطبيعة العمل والراتب." },
      { t: "قدّم مستنداتك", d: "تتحقق ام اس جي من إقامتك ورخصة قيادتك." },
      { t: "اقبل عرضك", d: "اقرأ العرض والتعهد المرفق به ثم وافق عليهما." },
      { t: "استلم سيارتك", d: "وابدأ التوصيل." },
    ],
    form: {
      title: "قدّم عبر واتساب",
      lead: "أقل من دقيقة.",
      name: "اسمك",
      city: "مدينتك",
      cityHint: "اختر مدينتك",
      cityOther: "مدينة أخرى",
      iqama: "إقامتي سارية",
      licence: "رخصة قيادتي السعودية سارية",
      start: "متى يمكنك البدء؟",
      startOptions: ["فوراً", "خلال أسبوعين", "خلال شهر"],
      submit: "المتابعة عبر واتساب",
      sentTitle: "بقيت خطوة واحدة: اضغط إرسال في واتساب",
      sent: "رسالتك جاهزة هناك، ولا تصل بياناتك إلى ام اس جي إلا بعد إرسالها.",
      again: "لم يفتح واتساب؟ افتحه من هنا",
      privacy: "لا يُحفظ شيء في هذا الموقع. تصل بياناتك إلى ام اس جي فقط عندما ترسل رسالة واتساب.",
      required: "يرجى تعبئة هذا الحقل.",
      both: "يلزم أن تكون الإقامة ورخصة القيادة ساريتين للتقديم.",
      or: "تفضّل الاتصال؟",
      call: "اتصل",
      message: ({ name, city, start }) => `السلام عليكم، أرغب في العمل سائق توصيل مع ام اس جي هورايزونز.\nالاسم: ${name}\nالمدينة: ${city}\nإقامة سارية: نعم\nرخصة قيادة سعودية سارية: نعم\nموعد البدء: ${start}`,
    },
    band: { t: "تريد العمل سائقاً مع ام اس جي؟", d: "لا تحتاج إلى سيارة. نوفر لك السيارة والوقود.", cta: "وظائف السائقين" },
  },
};
