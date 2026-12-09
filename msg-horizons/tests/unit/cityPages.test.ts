import { test } from "node:test";
import assert from "node:assert/strict";
import { facts } from "../../src/content/facts.ts";
import { CITIES, CITY_SLUGS, REGION_ORDER, citiesInRegion, cityPage, cityRelated } from "../../src/content/cityPages.ts";
import { servicePages } from "../../src/content/servicePages.ts";

test("every city MSG serves has a name in both languages and a region", () => {
  assert.equal(CITY_SLUGS.length, 15);
  for (const s of CITY_SLUGS) {
    assert.ok(CITIES[s].en && CITIES[s].ar, s);
    assert.ok(REGION_ORDER.includes(CITIES[s].region), s);
  }
  assert.equal(REGION_ORDER.flatMap(citiesInRegion).length, CITY_SLUGS.length, "each city sits in exactly one listed region");
});

test("each city page names its own city in the title, heading and FAQs, in both languages", () => {
  for (const s of CITY_SLUGS) {
    for (const lang of ["en", "ar"] as const) {
      const pg = cityPage(s, lang);
      const name = CITIES[s][lang];
      assert.ok(pg.metaTitle.includes(name) && pg.h1.includes(name), `${lang} ${s}`);
      assert.ok(pg.faqs[0].q.includes(name), `${lang} ${s}`);
      assert.ok(!pg.faqs[2].a.includes(name), `${lang} ${s}: "other cities" must not repeat the city itself`);
    }
  }
});

test("titles are unique across city pages", () => {
  for (const lang of ["en", "ar"] as const) {
    const titles = CITY_SLUGS.map((s) => cityPage(s, lang).metaTitle);
    assert.equal(new Set(titles).size, titles.length, lang);
  }
});

test("only the Jazan Region cities mention the Sabya hub", () => {
  for (const s of CITY_SLUGS) {
    const sabya = cityPage(s, "en").lead.includes("Sabya");
    assert.equal(sabya, CITIES[s].region === "jazan", s);
  }
});

test("related links point to real city pages", () => {
  for (const s of CITY_SLUGS) {
    for (const r of cityRelated(s, "en")) {
      const m = r.href.match(/^\/delivery\/(.+)$/);
      if (m) assert.ok((CITY_SLUGS as readonly string[]).includes(m[1]), r.href);
    }
  }
});

test("the cash-on-delivery page lists exactly the cities in facts.coverage", () => {
  assert.equal(facts.coverage.cashOnDelivery, true);
  for (const lang of ["en", "ar"] as const) {
    const answer = servicePages[lang]["cash-on-delivery-saudi-arabia"].faqs[1].a;
    for (const s of CITY_SLUGS) assert.ok(answer.includes(CITIES[s][lang]), `${lang} ${s}`);
  }
});
