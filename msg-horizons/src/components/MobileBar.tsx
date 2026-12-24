"use client";

import { useEffect, useState } from "react";
import { motion, useTransform } from "motion/react";
import { track } from "@/lib/analytics";
import { whatsappLink } from "@/content/facts";
import { CHAPTERS } from "@/content/chapters";
import { bookState, chapterProgress, onBookState } from "@/lib/book";
import type { Dictionary, Locale } from "@/content/i18n";
import { WhatsAppIcon } from "./ui/icons";

const mapLabel: Record<Locale, string> = { en: "Open the site map. You are in: ", ar: "افتح خريطة الموقع. أنت في: " };

/**
 * The one floating control on phones: where you are (a ring that fills as you read the chapter; it opens the site map),
 * the plan builder and WhatsApp. Shown past the cover and hidden in the contact chapter, where the form is.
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
      <a href="#planner" data-plan-open tabIndex={tab} onClick={() => track("cta_click", { cta: "plan", location: "mobile_bar" })}
        className="btn-primary min-h-12 flex-1 px-5 py-3">
        {t.mobileBar.plan}
      </a>
      <a href={whatsappLink(t.wa.general)} target="_blank" rel="noopener noreferrer" tabIndex={tab}
        onClick={() => track("whatsapp_click", { location: "mobile_bar" })}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-4 py-3 font-medium text-white" aria-label={t.mobileBar.whatsapp}>
        <WhatsAppIcon className="size-5" />
        <span className="sr-only sm:not-sr-only">{t.mobileBar.whatsapp}</span>
      </a>
    </div>
  );
}
