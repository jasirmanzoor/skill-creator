"use client";

import { useState } from "react";
import { CITIES, CITY_SLUGS } from "@/content/cityPages";
import { driversCopy } from "@/content/drivers";
import { whatsappLink } from "@/content/facts";
import type { Locale } from "@/content/i18n";
import { track } from "@/lib/analytics";
import { WhatsAppIcon } from "../ui/icons";

type Field = "name" | "city" | "both";
const OTHER = "other";

/** The driver's application: a few answers, turned into a WhatsApp message to MSG. Nothing is sent to this site's server. */
export default function DriverForm({ lang }: { lang: Locale }) {
  const c = driversCopy[lang].form;
  const [name, setName] = useState("");
  const [pick, setPick] = useState("");
  const [other, setOther] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const city = pick === OTHER ? other : pick;
  const [iqama, setIqama] = useState(false);
  const [licence, setLicence] = useState(false);
  const [start, setStart] = useState(c.startOptions[0]);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (!name.trim()) err.name = c.required;
    if (!city.trim()) err.city = c.required;
    if (!iqama || !licence) err.both = c.both;
    setErrors(err);
    const first = err.name ? "drv-name" : err.city ? (pick === OTHER ? "drv-other" : "drv-city") : err.both ? (iqama ? "drv-licence" : "drv-iqama") : null;
    if (first) return document.getElementById(first)?.focus();
    track("whatsapp_click", { location: "driver_form" });
    const url = whatsappLink(c.message({ name: name.trim(), city: city.trim(), start }));
    window.open(url, "_blank", "noopener");
    setSent(url);
  };

  const input = (bad?: string) => `mt-1.5 w-full rounded-xl border bg-paper px-4 py-3 text-ink placeholder:text-muted focus:border-brand focus:outline-none ${bad ? "border-danger" : "border-line-strong"}`;
  const error = (k: Field) => (errors[k] ? <p id={`drv-${k}-err`} className="mt-1.5 text-sm text-danger">{errors[k]}</p> : null);
  // the inputs carry no name attributes, so nothing can end up in a URL if the form is used before the page is ready
  return (
    <form onSubmit={submit} noValidate aria-labelledby="drv-title" className="rounded-3xl bg-surface p-6 text-ink sm:p-8">
      <h2 id="drv-title" className="font-display text-2xl font-semibold">{c.title}</h2>
      <p className="mt-1 text-muted">{c.lead}</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="drv-name" className="text-sm font-medium">{c.name}</label>
          <input id="drv-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "drv-name-err" : undefined} className={input(errors.name)} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="drv-city" className="text-sm font-medium">{c.city}</label>
          <select id="drv-city" value={pick} onChange={(e) => setPick(e.target.value)} aria-invalid={!!errors.city && pick !== OTHER} aria-describedby={errors.city ? "drv-city-err" : undefined} className={input(pick === OTHER ? undefined : errors.city)}>
            <option value="" disabled>{c.cityHint}</option>
            {CITY_SLUGS.map((s) => <option key={s} value={CITIES[s][lang]}>{CITIES[s][lang]}</option>)}
            <option value={OTHER}>{c.cityOther}</option>
          </select>
          {pick === OTHER ? (
            <input id="drv-other" aria-label={c.city} autoFocus value={other} onChange={(e) => setOther(e.target.value)} aria-invalid={!!errors.city} aria-describedby={errors.city ? "drv-city-err" : undefined} className={input(errors.city)} />
          ) : null}
          {error("city")}
        </div>
      </div>
      <div className="mt-5 grid gap-1">
        <Check id="drv-iqama" on={iqama} set={setIqama} bad={!!errors.both && !iqama} label={c.iqama} />
        <Check id="drv-licence" on={licence} set={setLicence} bad={!!errors.both && !licence} label={c.licence} />
        {error("both")}
      </div>
      <div className="mt-5">
        <label htmlFor="drv-start" className="text-sm font-medium">{c.start}</label>
        <select id="drv-start" value={start} onChange={(e) => setStart(e.target.value)} className={input()}>
          {c.startOptions.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>
      <button type="submit" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-3.5 font-semibold text-white transition-transform active:scale-[0.98]">
        <WhatsAppIcon className="size-5" /> {c.submit}
      </button>
      <div role="status">
        {sent ? (
          <div className="mt-4 rounded-xl bg-sea-100 p-4">
            <p className="font-semibold">{c.sentTitle}</p>
            <p className="mt-1">{c.sent}</p>
            <a href={sent} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{c.again}</a>
          </div>
        ) : null}
      </div>
      <p className="mt-3 text-sm text-muted">{c.privacy}</p>
    </form>
  );
}

function Check({ id, on, set, bad, label }: { id: string; on: boolean; set: (v: boolean) => void; bad: boolean; label: string }) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg ${bad ? "text-danger" : ""}`}>
      <input id={id} type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} aria-invalid={bad} aria-describedby={bad ? "drv-both-err" : undefined} className="size-5 shrink-0 accent-brand" />
      {label}
    </label>
  );
}
