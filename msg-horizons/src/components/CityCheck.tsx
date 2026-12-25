"use client";

import { useId, useState } from "react";
import { CITIES, cityChrome } from "@/content/cityPages";
import { whatsappLink } from "@/content/facts";
import type { Locale } from "@/content/i18n";
import { track } from "@/lib/analytics";
import { findCity } from "@/lib/site-search";
import { ArrowIcon, CheckIcon, WhatsAppIcon } from "./ui/icons";

/**
 * "Is my city covered?": a straight answer to the first thing a seller asks. A city MSG delivers to links to its page;
 * any other gets an honest no and a WhatsApp message with the city already written in it.
 */
export default function CityCheck({ lang, className = "" }: { lang: Locale; className?: string }) {
  const c = cityChrome[lang];
  const id = useId();
  const [text, setText] = useState("");
  const typed = text.trim();
  const found = findCity(typed);
  const no = typed.length >= 3 && !found.length;
  const say = (s: string, city: string) => s.replace("{city}", city);
  return (
    <div className={`rounded-2xl bg-surface p-4 text-ink ring-1 ring-line sm:p-5 ${className}`}>
      <label htmlFor={id} className="font-semibold">{c.checkTitle}</label>
      {/* no name attribute: this is answered here, not sent anywhere */}
      <input id={id} type="text" autoComplete="off" enterKeyHint="search" placeholder={c.checkHint} value={text} maxLength={40}
        onChange={(e) => setText(e.target.value)}
        className="mt-2 w-full rounded-xl border border-line-strong bg-paper px-4 py-3 text-base text-ink placeholder:text-muted focus:border-brand focus:outline-none" />
      <div role="status">
        {found.slice(0, 3).map((s) => (
          <a key={s} href={`/${lang}/delivery/${s}`} className="mt-2 flex min-h-12 items-center gap-3 rounded-xl bg-sea-100 px-4 py-2.5 font-medium">
            <CheckIcon className="size-5 shrink-0 text-brand" />
            <span className="flex-1">{say(c.yes, CITIES[s][lang])}</span>
            <ArrowIcon className="size-4 shrink-0 rtl:rotate-180" />
          </a>
        ))}
        {no ? (
          <div className="mt-3">
            <p className="text-pretty">{say(c.no, typed)}</p>
            <a href={whatsappLink(say(c.wa, typed))} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { location: "city_check" })}
              className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-5 py-3 font-semibold text-white">
              <WhatsAppIcon className="size-5" /> {say(c.ask, typed)}
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}
