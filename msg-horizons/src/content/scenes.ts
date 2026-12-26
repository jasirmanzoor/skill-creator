/**
 * DISPATCH-DAY SCENES — AI-generated images of an ordinary dispatch day (24 Oct 2026, see docs/CONTENT-NOTES.md).
 * No MSG branding was added to them, and they stay out of the real-photo gallery in content/media.ts. Shown without an
 * "Illustrative" badge at MSG's request (26 Oct 2026). Replace each with MSG's own shot of the same moment when it arrives.
 */
export type Scene = {
  src: string;
  pos?: string;
  alt: { en: string; ar: string };
  caption: { en: string; ar: string };
};

export const dispatchDay = {
  title: { en: "A dispatch day, start to door.", ar: "يوم توزيع، من البداية حتى الباب." },
  badge: { en: "Illustrative", ar: "صورة توضيحية" },
  note: {
    en: "Illustrative images of a typical dispatch day, not photographs of MSG’s fleet or sites.",
    ar: "صور توضيحية ليوم توزيع معتاد، وليست صوراً لأسطول ام اس جي أو مواقعها.",
  },
  scenes: [
    {
      src: "/media/illustrative/fleet-parked-msg.webp",
      pos: "30% 60%",
      alt: { en: "A row of white delivery vans parked outside a warehouse at sunrise", ar: "صف من شاحنات التوصيل البيضاء متوقفة أمام مستودع عند الشروق" },
      caption: { en: "Before the first run: the fleet, parked and ready", ar: "قبل أول رحلة: الأسطول متوقف وجاهز" },
    },
    {
      src: "/media/illustrative/dispatch-loading-msg.webp",
      pos: "55% 50%",
      alt: { en: "Warehouse staff loading parcels from racking into a van at the loading bay", ar: "عمال المستودع يحمّلون الطرود من الرفوف إلى شاحنة عند رصيف التحميل" },
      caption: { en: "Picked, packed and loaded at the bay", ar: "تجهيز وتغليف وتحميل عند الرصيف" },
    },
    {
      src: "/media/illustrative/van-leaving-msg.webp",
      pos: "55% 55%",
      alt: { en: "A white van leaving a logistics yard onto a town road with mountains behind", ar: "شاحنة بيضاء تغادر ساحة لوجستية إلى طريق في المدينة والجبال خلفها" },
      caption: { en: "Out of the gate, onto the route", ar: "خارج البوابة، على المسار" },
    },
    {
      src: "/media/illustrative/handover.webp",
      pos: "50% 50%",
      alt: { en: "A courier handing a parcel to a customer at a villa door", ar: "مندوب يسلّم طرداً لعميل عند باب فيلا" },
      caption: { en: "At the door, into the customer’s hands", ar: "عند الباب، في يد العميل" },
    },
  ] satisfies Scene[],
};

/**
 * FLEET AT WORK: MSG's own fleet (photographs supplied by MSG, 26 Dec 2026, with the official livery applied digitally; plates blurred), everyday scenes of the
 * fleet at work (generated photographs; MSG logo applied digitally) and the long-haul truck in MSG's new livery. They stay out of the real-photo gallery in content/media.ts.
 */
export const hiaceFleet = {
  title: { en: "The fleet at work, every day.", ar: "الأسطول في العمل، كل يوم." },
  scenes: [
    {
      src: "/media/msg/livery-side.webp",
      pos: "45% 55%",
      alt: { en: "A Toyota Hiace van in MSG Horizons livery, white and navy with a blue stripe, in a fleet yard at night", ar: "مركبة تويوتا هايس بهوية ام اس جي هورايزونز، أبيض وكحلي بشريط أزرق، في ساحة المركبات ليلاً" },
      caption: { en: "MSG's own vans, ready before the first run", ar: "مركبات ام اس جي جاهزة قبل أول رحلة" },
    },
    {
      src: "/media/msg/livery-front.webp",
      pos: "50% 60%",
      alt: { en: "Refrigerated vans in MSG Horizons livery, lined up in the fleet yard", ar: "مركبات مبرّدة بهوية ام اس جي هورايزونز مصطفة في الساحة" },
      caption: { en: "Lined up for the morning", ar: "مصطفة لرحلات الصباح" },
    },
    {
      src: "/media/msg/truck-loading.webp",
      pos: "40% 55%",
      alt: { en: "Wrapped pallets inside an open box truck, a worker with a pallet jack at its tail lift", ar: "طبالي مغلّفة داخل شاحنة صندوقية مفتوحة، وعامل مع رافعة طبالي عند بابها الخلفي" },
      caption: { en: "Out for dispatch", ar: "في طريقها للتوزيع" },
    },
    {
      src: "/media/photos/van-road-msg.webp",
      pos: "40% 60%",
      alt: { en: "A white delivery van on a wide Riyadh road at golden hour", ar: "شاحنة توصيل بيضاء على طريق واسع في الرياض وقت الغروب" },
      caption: { en: "On the road across the city", ar: "على الطريق عبر المدينة" },
    },
    {
      src: "/media/msg/land-freight-truck-msg.webp",
      pos: "40% 55%",
      alt: { en: "A long-haul truck in MSG livery on a mountain highway", ar: "شاحنة نقل طويل بشعار ام اس جي على طريق جبلي" },
      caption: { en: "Long haul, between regions", ar: "النقل الطويل بين المناطق" },
    },
  ] satisfies Scene[],
};

/** MSG's own fleet and sites, from photographs MSG supplied on 26 Dec 2026 (number plates blurred; the van's livery is applied digitally). For the fleet gallery (ui/ScrollStack). */
export const msgFleet = {
  title: { en: "MSG's fleet and sites", ar: "أسطول ام اس جي ومواقعها" },
  prev: { en: "Previous photo", ar: "الصورة السابقة" },
  next: { en: "Next photo", ar: "الصورة التالية" },
  scenes: [
    { src: "/media/msg/livery-side.webp", pos: "84% 8%", tag: { en: "Fleet", ar: "الأسطول" }, alt: { en: "A van in MSG Horizons livery: white cab, navy sides, a blue stripe and the MSG logo", ar: "مركبة بهوية ام اس جي هورايزونز: مقدمة بيضاء وجوانب كحلية وشريط أزرق وشعار ام اس جي" }, caption: { en: "In MSG's colours", ar: "بألوان ام اس جي" } },
    { src: "/media/msg/sabya-street.webp", pos: "24% 50%", tag: { en: "Sabya hub", ar: "مركز صبيا" }, alt: { en: "The MSG Horizons warehouse in Sabya from the street, its door open under the MSG sign", ar: "مستودع ام اس جي هورايزونز في صبيا من الشارع، وبابه مفتوح تحت لوحة ام اس جي" }, caption: { en: "The Sabya warehouse", ar: "مستودع صبيا" } },
    { src: "/media/msg/naseem-outlet.webp", pos: "84% 40%", tag: { en: "Al Naseem, Riyadh", ar: "النسيم، الرياض" }, alt: { en: "An iMile van parked by the shops on the street of MSG's iMile franchise outlet in Al Naseem, Riyadh", ar: "مركبة iMile أمام المحلات في شارع منفذ امتياز iMile الذي تديره ام اس جي في حي النسيم بالرياض" }, caption: { en: "Our new iMile franchise outlet", ar: "منفذنا الجديد بامتياز iMile" } },
  ],
};
