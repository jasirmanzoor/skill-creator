import Logo from "./ui/Logo";
import { facts, whatsappLink } from "@/content/facts";
import { FOOTER_NAV } from "@/content/nav";
import type { Dictionary, Locale } from "@/content/i18n";
import { SERVICE_SLUGS, servicePages } from "@/content/servicePages";
import { cityChrome } from "@/content/cityPages";
import { driversCopy } from "@/content/drivers";

const LABEL: Record<string, keyof Dictionary["nav"]> = {
  services: "services",
  fleet: "fleet",
  enterprise: "enterprise",
  sellers: "sellers",
  planner: "planFull",
  proof: "proof",
  contact: "contact",
};

export default function Footer({ t, lang }: { t: Dictionary; lang: Locale }) {
  const f = t.footer;
  const year = new Date().getFullYear();
  return (
    <footer data-theme="dark" className="push-shift border-t border-white/10 bg-night pb-28 pt-16 text-white lg:pb-12">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Logo inverted />
          <p className="mt-4 max-w-sm text-white/65">{f.tagline}</p>
          <p className="mt-2 text-sm text-white/60">{facts.nameAr}</p>
        </div>

        <nav aria-label={f.services}>
          <p className="text-sm font-semibold">{f.services}</p>
          <ul className="mt-3 grid gap-0.5 text-sm text-white/65">
            {SERVICE_SLUGS.map((slug) => (
              <li key={slug}>
                <a className="inline-flex min-h-11 items-center hover:text-white" href={`/${lang}/services/${slug}`}>
                  {servicePages[lang][slug].eyebrow}
                </a>
              </li>
            ))}
            <li>
              <a className="inline-flex min-h-11 items-center hover:text-white" href={`/${lang}/delivery`}>
                {cityChrome[lang].hubLink}
              </a>
            </li>
          </ul>
        </nav>

        <nav aria-label={f.company}>
          <p className="text-sm font-semibold">{f.company}</p>
          <ul className="mt-3 grid gap-0.5 text-sm text-white/65">
            {FOOTER_NAV.company.map((item) => (
              <li key={item.id}>
                <a className="inline-flex min-h-11 items-center hover:text-white" href={`/${lang}${item.href}`}>
                  {t.nav[LABEL[item.id]]}
                </a>
              </li>
            ))}
            <li>
              <a className="inline-flex min-h-11 items-center hover:text-white" href={`/${lang}/drivers`}>{driversCopy[lang].link}</a>
            </li>
            <li>
              <a className="inline-flex min-h-11 items-center hover:text-white" href={facts.ownStore.url} target="_blank" rel="noopener">
                {lang === "ar" ? facts.ownStore.nameAr : facts.ownStore.name}
                <span className="sr-only"> ({lang === "ar" ? "يفتح في تبويب جديد" : "opens in a new tab"})</span>
              </a>
            </li>
            <li>
              <a className="inline-flex min-h-11 items-center hover:text-white" href={`/${lang === "en" ? "ar" : "en"}`} hrefLang={lang === "en" ? "ar" : "en"}>
                {t.nav.langSwitch}
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <p className="text-sm font-semibold">{f.talk}</p>
          <ul className="mt-3 grid gap-0.5 text-sm text-white/65">
            <li>
              <a className="inline-flex min-h-11 items-center hover:text-white" href={`tel:${facts.contact.phoneE164}`}>
                {facts.contact.phoneDisplay}
              </a>
            </li>
            <li>
              <a className="inline-flex min-h-11 items-center hover:text-white" href={`tel:${facts.contact.phone2E164}`} dir="ltr">
                {facts.contact.phone2Display}
              </a>
            </li>
            <li>
              <a className="inline-flex min-h-11 items-center hover:text-white" href={`mailto:${facts.contact.email}`}>
                {facts.contact.email}
              </a>
            </li>
            <li>
              <a className="inline-flex min-h-11 items-center hover:text-white" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                {t.nav.whatsapp}
              </a>
            </li>
            <li className="flex min-h-11 items-center">{lang === "ar" ? "الملز، الرياض 12836" : facts.contact.addressDisplay}</li>
          </ul>
          <p className="mt-6 text-sm font-semibold">{f.legal}</p>
          <dl className="mt-3 grid gap-1 text-sm text-white/65">
            <div>
              <dt className="inline">{f.cr}: </dt>
              <dd className="num inline text-white/85">{facts.corporate.commercialRegistration}</dd>
            </div>
            <div>
              <dt className="inline">{f.vat}: </dt>
              <dd className="num inline text-white/85">{facts.corporate.taxId}</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 px-5 pt-6 text-xs text-white/60 lg:px-8">
        © <span className="num">{year}</span> {facts.legalName}. {f.rights}
        <span className="mt-2 block">
          {lang === "ar" ? "مكونات الواجهة مستوحاة من " : "Interface components after "}
          <a href="https://skiper-ui.com" target="_blank" rel="noopener noreferrer" className="underline decoration-white/25 hover:text-white">Skiper UI</a>
          {lang === "ar" ? "، وشريط الفصول من مكوّن Timeline Slider لـ Matthias Ölschlegel." : ", and the chapter rail after the Timeline Slider by Matthias Ölschlegel."}
        </span>
      </div>
    </footer>
  );
}
