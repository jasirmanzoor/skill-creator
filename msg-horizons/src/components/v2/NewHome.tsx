"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Logo from "@/components/ui/Logo";
import { ArrowIcon, CheckIcon, MailIcon, PhoneIcon, ServiceIcon, WhatsAppIcon } from "@/components/ui/icons";
import { facts, whatsappLink } from "@/content/facts";
import { PARTNER_TEXT, RATE_CARD, TIER_FROM } from "@/content/redsea";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/* ---------- content: every figure comes from facts.ts and the rate card ---------- */
const VERBS = ["deliver", "store", "staff", "haul", "track"];
const STATS = [[facts.metrics.couriers.display, "couriers"], [facts.metrics.vehicles.display, "vehicles"], [facts.metrics.operations.display, "operations"], [`${PARTNER_TEXT.length}`, "network partners"]];
const WHO = [
  { id: "me", tab: "Just me", title: "Send a parcel today.", price: `SAR ${RATE_CARD.intra.walkin}`, note: `in-city, 1 kg next-day · SAR ${RATE_CARD.inter.walkin} between cities`, ticks: ["Drop it at our outlet", "Delivered next day", "Tracked live"], img: "/media/msg/outlet-counter.webp", cta: "Book on WhatsApp" },
  { id: "shop", tab: "My shop", title: "Ship more. Pay less.", price: `SAR ${RATE_CARD.intra.t299}`, note: `in-city from ${TIER_FROM} orders a month · SAR ${RATE_CARD.inter.t299} between cities`, ticks: ["Pickup from your store", "Cash on delivery collected", "Live tracking for your customers"], img: "/media/photos/seller.webp", cta: "Get my rate" },
  { id: "co", tab: "My company", title: "Storage, fleet and crews. On contract.", price: facts.metrics.vehicles.display, note: "vehicles, with in-house drivers", ticks: ["Racked storage, picked and packed", "Dedicated vans and drivers", `Crews across ${facts.roles} roles`], img: "/media/msg/hub-aisles.webp", cta: "Plan a contract" },
  { id: "brand", tab: "My brand", title: "Capacity that plugs into your network.", price: facts.metrics.couriers.display, note: "couriers, working 24/7", ticks: ["Couriers, fleet and peak manpower", "Last mile across the Kingdom", "Scaled up for every peak"], img: "/media/photos/sorting.webp", cta: "Talk to our team" },
];
const INFRA = [
  { img: "/media/msg/fleet-yard.webp", v: facts.metrics.vehicles.display, l: "vehicles on the road", cls: "md:col-span-2 md:row-span-2" },
  { img: "/media/msg/hub-floor.webp", v: `${facts.sabyaHub.areaM2.toLocaleString("en-US")} m²`, l: "Sabya hub", cls: "md:col-span-2" },
  { img: "/media/msg/hub-racks.webp", v: "24/7", l: "operations", cls: "" },
  { img: "/media/photos/riyadh-night.webp", v: "Riyadh", l: "headquarters", cls: "" },
];
const PEOPLE = [
  { img: "/media/photos/courier-clean.webp", role: "Drivers", line: `${facts.metrics.couriers.display} couriers on the road` },
  { img: "/media/photos/warehousing.webp", role: "Warehouse helpers", line: "Sort, pick, pack, load" },
  { img: "/media/photos/manpower.webp", role: "Team leaders", line: "Every crew has a lead on site" },
];
const SERVICES = [
  ["last-mile", "Last-mile delivery", "last-mile-delivery-saudi-arabia"],
  ["tracking", "E-commerce delivery", "ecommerce-delivery-saudi-arabia"],
  ["warehousing", "Warehousing", "warehousing-storage-riyadh"],
  ["land-freight", "Land freight", "land-freight-saudi-arabia"],
  ["fleet", "Fleet management", "fleet-management-saudi-arabia"],
  ["manpower", "Manpower", "delivery-drivers-manpower-saudi-arabia"],
];
const WA = whatsappLink("Hello MSG, I'd like a price.");

/* ---------- motion ---------- */
const ease = [0.16, 1, 0.3, 1] as const;
function Rise({ children, d = 0, className = "" }: { children: React.ReactNode; d?: number; className?: string }) {
  const still = useReducedMotion();
  return (
    <motion.div className={className} initial={still ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 0.9, delay: d, ease }}>
      {children}
    </motion.div>
  );
}
const Btn = ({ href, children, light = false }: { href: string; children: React.ReactNode; light?: boolean }) => (
  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener"
    className={`group inline-flex h-14 items-center gap-3 rounded-full px-7 text-[15px] font-semibold transition duration-300 hover:-translate-y-0.5 ${light ? "bg-white text-ink hover:bg-silver" : "bg-brand-bright text-white shadow-glow hover:bg-brand"}`}>
    {children}<ArrowIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
  </a>
);

export default function NewHome() {
  const still = useReducedMotion();
  const [v, setV] = useState(0);
  const [who, setWho] = useState(0);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setV((n) => (n + 1) % VERBS.length), 2200);
    return () => clearInterval(id);
  }, [still]);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const w = WHO[who];

  return (
    <div className="relative z-10 bg-paper font-sans text-ink">
      <style>{`@keyframes kb{from{transform:scale(1.14)}to{transform:scale(1)}}@keyframes mq{to{transform:translateX(-50%)}}`}</style>

      {/* nav */}
      <header className={`fixed inset-x-0 top-0 z-50 transition duration-500 ${solid ? "bg-pitch/80 backdrop-blur-xl" : ""}`}>
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">
          <a href="#top" aria-label="MSG Horizons"><Logo inverted height={30} /></a>
          <div className="hidden items-center gap-8 text-sm font-medium text-white/75 md:flex">
            {[["Ship", "#who"], ["Network", "#network"], ["People", "#people"], ["Services", "#services"]].map(([l, h]) => <a key={h} href={h} className="transition hover:text-white">{l}</a>)}
          </div>
          <a href={WA} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-ink transition hover:bg-silver">
            <WhatsAppIcon className="size-4 text-whatsapp" />Get a price
          </a>
        </nav>
      </header>

      {/* hero */}
      <section id="top" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-night text-white">
        <Image src="/media/msg/fleet-hub-front.webp" alt="MSG vans ready at the hub" fill priority sizes="100vw" className="object-cover opacity-70" style={still ? undefined : { animation: "kb 14s cubic-bezier(.16,1,.3,1) both" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-night/20" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-10 pt-40 md:px-8">
          <p className="mb-6 flex items-center gap-2 text-sm font-medium tracking-wide text-white/70"><span className="size-2 animate-pulse rounded-full bg-brand-bright shadow-glow" />Operating now · Riyadh · Sabya</p>
          <h1 className="font-display text-[clamp(3.6rem,11vw,10.5rem)] font-semibold leading-[0.88] tracking-[-0.045em]">
            We{" "}
            <span className="relative inline-flex overflow-hidden pb-[0.08em] align-bottom text-brand-bright">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={VERBS[v]} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.7, ease }}>{VERBS[v]}.</motion.span>
              </AnimatePresence>
            </span>
          </h1>
          <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md text-xl text-white/75">One parcel or a nationwide brand. Logistics across Saudi Arabia.</p>
            <div className="flex flex-wrap gap-3"><Btn href="#who">Get a price</Btn><Btn href={WA} light>WhatsApp us</Btn></div>
          </div>
          <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-4">
            {STATS.map(([n, l], i) => (
              <Rise key={l} d={0.1 * i} className="bg-night/70 p-5 backdrop-blur md:p-6">
                <dt className="font-display text-4xl font-semibold tracking-tight md:text-5xl">{n}</dt>
                <dd className="mt-1 text-sm text-white/60">{l}</dd>
              </Rise>
            ))}
          </dl>
        </div>
      </section>

      {/* who is shipping */}
      <section id="who" className="scroll-mt-20 py-24 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Rise><h2 className="font-display text-[clamp(2.6rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.04em]">Who&rsquo;s shipping?</h2></Rise>
          <Rise d={0.1} className="mt-10 grid grid-cols-2 gap-1 rounded-3xl bg-subtle p-1.5 md:inline-flex md:rounded-full">
            {WHO.map((o, i) => (
              <button key={o.id} onClick={() => setWho(i)} className={`relative shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition md:px-7 md:text-base ${i === who ? "text-white" : "text-muted hover:text-ink"}`}>
                {i === who && <motion.span layoutId="pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", bounce: 0.15, duration: 0.6 }} />}
                <span className="relative">{o.tab}</span>
              </button>
            ))}
          </Rise>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <AnimatePresence mode="wait">
              <motion.div key={w.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, ease }} className="flex flex-col justify-between rounded-[2rem] bg-surface p-8 shadow-card md:p-12">
                <div>
                  <h3 className="font-display text-4xl font-semibold leading-tight tracking-[-0.03em] md:text-5xl">{w.title}</h3>
                  <p className="mt-8 font-display text-7xl font-semibold tracking-[-0.04em] text-brand md:text-8xl">{w.price}</p>
                  <p className="mt-2 text-muted">{w.note}</p>
                  <ul className="mt-8 space-y-3">{w.ticks.map((t) => <li key={t} className="flex items-center gap-3 text-lg"><CheckIcon className="size-5 text-brand" />{t}</li>)}</ul>
                </div>
                <div className="mt-10"><Btn href={WA}>{w.cta}</Btn></div>
              </motion.div>
            </AnimatePresence>
            <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] bg-ink">
              <AnimatePresence initial={false}>
                <motion.div key={w.img} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease }} className="absolute inset-0">
                  <Image src={w.img} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* network */}
      <section id="network" className="scroll-mt-20 bg-pitch py-24 text-white md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Rise><h2 className="max-w-4xl font-display text-[clamp(2.6rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.04em]">Built to carry <span className="text-brand-bright">the load.</span></h2></Rise>
          <div className="mt-14 grid auto-rows-[260px] gap-4 md:grid-cols-4">
            {INFRA.map((c, i) => (
              <Rise key={c.l} d={0.08 * i} className={`group relative overflow-hidden rounded-[1.75rem] ${c.cls}`}>
                <Image src={c.img} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                  <p className="font-display text-5xl font-semibold tracking-[-0.04em] md:text-6xl">{c.v}</p>
                  <p className="mt-1 text-white/70">{c.l}</p>
                </div>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      {/* people */}
      <section id="people" className="scroll-mt-20 py-24 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Rise className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="font-display text-[clamp(2.6rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.04em]">The people<br />who do the work.</h2>
            <p className="max-w-xs text-lg text-muted">Sourced, screened, onboarded and trained. Ready for every peak.</p>
          </Rise>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {PEOPLE.map((p, i) => (
              <Rise key={p.role} d={0.1 * i} className="group relative aspect-[3/4] overflow-hidden rounded-[1.75rem] bg-ink text-white">
                <Image src={p.img} alt={p.role} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <p className="font-display text-4xl font-semibold tracking-[-0.03em]">{p.role}</p>
                  <p className="mt-1 text-white/75">{p.line}</p>
                </div>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      {/* services */}
      <section id="services" className="scroll-mt-20 border-t border-line py-24 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <Rise><h2 className="font-display text-[clamp(2.6rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.04em]">One partner.<br /><span className="text-muted">Every mile.</span></h2></Rise>
          <ul>
            {SERVICES.map(([icon, name, slug], i) => (
              <Rise key={slug} d={0.05 * i}>
                <a href={`/en/services/${slug}`} className="group flex items-center gap-5 border-b border-line py-6 transition hover:pl-2">
                  <ServiceIcon id={icon} className="size-7 text-brand" />
                  <span className="flex-1 font-display text-2xl font-semibold tracking-[-0.02em] md:text-3xl">{name}</span>
                  <ArrowIcon className="size-5 text-faint transition group-hover:translate-x-1 group-hover:text-brand" />
                </a>
              </Rise>
            ))}
          </ul>
        </div>
      </section>

      {/* partners */}
      <section aria-label="Network partners" className="overflow-hidden border-y border-line bg-surface py-8">
        <div className="flex w-max gap-16 whitespace-nowrap font-display text-3xl font-semibold tracking-tight text-faint" style={still ? undefined : { animation: "mq 30s linear infinite" }}>
          {[...PARTNER_TEXT, ...PARTNER_TEXT, ...PARTNER_TEXT, ...PARTNER_TEXT].map((p, i) => <span key={i}>{p}</span>)}
        </div>
      </section>

      {/* call to action */}
      <section className="relative overflow-hidden bg-night py-32 text-white md:py-44">
        <Image src="/media/photos/van-road.webp" alt="" fill sizes="100vw" className="object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-night/40 to-night" />
        <Rise className="relative mx-auto max-w-7xl px-5 text-center md:px-8">
          <h2 className="font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.9] tracking-[-0.045em]">Ready when<br /><span className="text-brand-bright">you are.</span></h2>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Btn href={WA}>WhatsApp us</Btn>
            <a href={`tel:${facts.contact.phoneE164}`} className="inline-flex h-14 items-center gap-3 rounded-full border border-white/25 px-7 font-semibold transition hover:bg-white/10"><PhoneIcon className="size-5" />{facts.contact.phoneDisplay}</a>
            <a href={`mailto:${facts.contact.email}`} className="inline-flex h-14 items-center gap-3 rounded-full border border-white/25 px-7 font-semibold transition hover:bg-white/10"><MailIcon className="size-5" />{facts.contact.email}</a>
          </div>
        </Rise>
      </section>

      <footer className="bg-night text-white/50">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-white/10 px-5 py-8 text-sm md:flex-row md:items-center md:justify-between md:px-8">
          <Logo inverted height={24} />
          <p>{facts.legalName} · CR {facts.corporate.commercialRegistration} · {facts.contact.addressDisplay}</p>
        </div>
      </footer>
    </div>
  );
}
