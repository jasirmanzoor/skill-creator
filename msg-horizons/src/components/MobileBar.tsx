"use client";

import { useEffect, useState } from "react";
import { motion, useTransform } from "motion/react";
import { track } from "@/lib/analytics";
import { whatsappLink } from "@/content/facts";
import { CHAPTERS } from "@/content/chapters";
import { bookState, chapterProgress, goTo, onBookState } from "@/lib/book";
import type { Dictionary, Locale } from "@/content/i18n";
import { ArrowIcon, WhatsAppIcon } from "./ui/icons";

const mapLabel: Record<Locale, string> = { en: "Open the site map. You are in: ", ar: "افتح خريطة الموقع. أنت في: " };

const nextLabel: Record<Locale, string> = { en: "Next", ar: "التالي" };

/**
 * The one floating control on phones: where you are (a ring that fills as you read the chapter; it opens the site map),
 * one tap on to the next chapter, so the page never has to be scrolled end to end, and WhatsApp. Shown past the cover and hidden in the contact chapter, where the form is.
 */
export default function MobileBar({ t, lang }: { t: Dictionary; lang: Locale }) {
  const [show, setShow] = useState(false);
  const [n, setN] = useState(0);
  useEffect(() => {
    const on = () => {
      const { index, id } = bookState();
      setN(index);
      if (id) return setShow(id !== "contact" && (index > 0 || window.scrollY > window.innerHeight * 0.8));
      const contact = document.getElementById("contact");
      const inContact = contact ? contact.getBoundingClientRect().top < window.innerHeight * 0.6 : false;
      setShow(window.scrollY > window.innerHeight * 0.8 && !inContact);
    };
    on();
    const off = onBookState(on);
    window.addEventListener("scroll", on, { passive: true });
    return () => { off(); window.removeEventListener("scroll", on); };
  }, []);
  const ring = useTransform(chapterProgress, (v) => Math.max(0.03, v));
  const tab = show ? 0 : -1;
  const next = CHAPTERS[Math.min(n + 1, CHAPTERS.length - 1)];
  return (
    <div
      className={`mobile-bar push-shift fixed inset-x-3 bottom-3 z-40 flex items-center gap-2 rounded-2xl border border-line p-2 bg-surface/95 shadow-[var(--shadow-float)] backdrop-blur transition-ui duration-[240ms] lg:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[calc(100%+0.75rem)] opacity-0"
      }`}
      aria-hidden={!show}
    >
      <button
        type="button"
        tabIndex={tab}
        onClick={() => window.dispatchEvent(new Event("msg-sitemap-open"))}
        aria-label={`${mapLabel[lang]}${CHAPTERS[n].title[lang]}`}
        className="relative grid size-12 shrink-0 place-items-center rounded-full text-ink"
      >
        <svg viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 size-full -rotate-90 rtl:-scale-y-100">
          <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="2.5" />
          <motion.circle cx="24" cy="24" r="21" fill="none" stroke="var(--color-brand-vivid)" strokeWidth="2.5" strokeLinecap="round" style={{ pathLength: ring }} />
        </svg>
        <span aria-hidden="true" className="num text-sm font-semibold" dir="ltr">{n + 1}<span className="text-muted">/{CHAPTERS.length}</span></span>
      </button>
      <a href={`#${next.id}`} tabIndex={tab} onClick={(e) => { e.preventDefault(); track("cta_click", { cta: "next", location: next.id }); goTo(next.id); }}
        className="btn-primary min-h-12 min-w-0 flex-1 justify-between gap-2 px-4 py-2 text-start">
        <span className="min-w-0 leading-tight">
          <span className="block text-xs font-medium opacity-80">{nextLabel[lang]}</span>
          <span className="block truncate text-[15px]">{next.title[lang]}</span>
        </span>
        <ArrowIcon className="size-4 shrink-0 rotate-90" />
      </a>
      <a href={whatsappLink(t.wa.general)} target="_blank" rel="noopener noreferrer" tabIndex={tab}
        onClick={() => track("whatsapp_click", { location: "mobile_bar" })}
        className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-3 font-semibold text-white">
        <WhatsAppIcon className="size-5" />
        {t.mobileBar.whatsapp}
      </a>
    </div>
  );
}
