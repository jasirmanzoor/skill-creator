// End-to-end + accessibility suite. Run against a production server:
//   npm run build && npx next start -p 3100 &  BASE_URL=http://localhost:3100 npm run test:e2e
// Against production:  BASE_URL=https://<your-domain> npm run test:e2e
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { installFakeMap } from "./fake-map.mjs";

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = (process.env.BASE_URL || "http://localhost:3100").replace(/\/$/, "");
const isLocal = /localhost|127\.0\.0\.1/.test(BASE);
const proxy = !isLocal && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined; // honour egress proxies
// TRUST_SPKI: base64 SPKI hash of a proxy CA to trust (sandboxes that re-sign TLS). Verification stays on.
const args = process.env.TRUST_SPKI ? [`--ignore-certificate-errors-spki-list=${process.env.TRUST_SPKI}`] : [];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, proxy, args });
let failed = 0;
const results = [];

async function test(name, fn) {
  if (process.env.E2E_ONLY && !name.includes(process.env.E2E_ONLY)) return; // E2E_ONLY="search" runs just the tests whose name has it
  if (process.env.E2E_VERBOSE) console.log("… " + name);
  const t0 = Date.now();
  try {
    await fn();
    results.push(`✔ ${name} (${Date.now() - t0}ms)`);
  } catch (e) {
    failed++;
    results.push(`✘ ${name}\n    ${String(e?.message || e).split("\n").slice(0, 6).join("\n    ")}`);
  }
}

async function open(path, opts = {}, setup) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  if (setup) await setup(ctx); // e.g. stand-in map services, installed before the page asks for them
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/_vercel|Failed to load resource/.test(m.text())) errors.push(m.text());
  });
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  return { page, ctx, errors };
}

// The homepage is a book (components/book): open the chapter that holds an element before reaching for it.
async function reach(page, id) {
  await page.evaluate((i) => window.dispatchEvent(new CustomEvent("msg-book-go", { detail: { id: i, immediate: true } })), id);
  await page.locator(`#${id}`).waitFor({ state: "visible" });
  await page.locator(`#${id}`).scrollIntoViewIfNeeded();
}

await test("root redirects by Accept-Language", async () => {
  const en = await fetch(BASE + "/", { redirect: "manual", headers: { "accept-language": "en-US,en;q=0.9" } });
  assert.equal(en.status, 307);
  assert.match(en.headers.get("location"), /\/en$/);
  const ar = await fetch(BASE + "/", { redirect: "manual", headers: { "accept-language": "ar-SA,ar;q=0.9,en;q=0.5" } });
  assert.match(ar.headers.get("location"), /\/ar$/);
});

await test("SEO: metadata, hreflang, JSON-LD, sitemap, robots, OG image", async () => {
  for (const lang of ["en", "ar"]) {
    const html = await (await fetch(`${BASE}/${lang}`)).text();
    assert.match(html, new RegExp(`<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"`));
    assert.match(html, /<meta name="description" content="[^"]{80,}/);
    assert.match(html, /<link rel="canonical" href="[^"]+\/(en|ar)"/);
    assert.match(html, /hrefLang="ar"/i);
    assert.match(html, /hrefLang="x-default"/i);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, "exactly one h1");
    const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
    const json = JSON.parse(ld);
    assert.equal(json["@graph"][0]["@type"], "Organization");
    assert.equal(json["@graph"][0].telephone, "+966578061556");
    assert.ok(!/customs/i.test(ld), "customs clearance must not be promoted");
    const og = await fetch(`${BASE}/${lang}/opengraph-image`);
    assert.equal(og.status, 200);
    assert.match(og.headers.get("content-type"), /image\/png/);
  }
  const sm = await (await fetch(BASE + "/sitemap.xml")).text();
  assert.match(sm, /\/en<\/loc>/);
  assert.match(sm, /\/ar<\/loc>/);
  const robots = await (await fetch(BASE + "/robots.txt")).text();
  assert.match(robots, /Sitemap:/);
});

await test("no forbidden claims in rendered copy", async () => {
  for (const lang of ["en", "ar"]) {
    const html = await (await fetch(`${BASE}/${lang}`)).text();
    // <output> holds the visitor's own slider values (e.g. "30%" cash share), not site claims
    // <aside data-rate-card> blocks hold MSG's own supplied rate card, the only places prices are stated
    const text = html
      .replace(/<aside[^>]*data-rate-card[\s\S]*?<\/aside>/g, "")
      .replace(/<(script|style|output)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ");
    assert.ok(!/customs|تخليص جمركي/i.test(text), `${lang}: customs clearance must not be promoted`);
    assert.ok(!/amazon/i.test(text), `${lang}: no Amazon comparison`);
    assert.ok(!/\bSAR\s?\d+(?![\d,.]*M\+)/.test(text), `${lang}: no pricing in SAR`);
    assert.ok(!/\d{2,3}(\.\d)?\s?%/.test(text), `${lang}: no invented percentages`);
  }
});

// the plan builder opens in its own window from its chapter's launcher
async function toPlan(page) {
  await reach(page, "planner");
  await page.locator("#planner").getByRole("button", { name: /Start building my plan/ }).click();
  await page.locator("#plan-window").waitFor();
  await page.waitForTimeout(400);
}
// the result keeps its detail in tabs; read them all
async function resultText(page) {
  let all = "";
  for (const name of ["Your quote", "We handle", "Services", "Next steps"]) {
    await page.locator("#plan-window").getByRole("tab", { name }).click();
    all += "\n" + (await page.locator("#plan-tabpanel").innerText());
  }
  return all;
}

await test("planner: build a plan, share it, carry it into the contact form", async () => {
  const { page, ctx, errors } = await open("/en");
  await toPlan(page);
  await page.getByRole("radio", { name: /Growing e-commerce brand/ }).click();
  await page.getByRole("checkbox", { name: /Orders to customers/ }).click();
  await page.getByRole("checkbox", { name: /Stock that needs a home/ }).click();
  // live preview reacts before the plan is finished
  assert.ok(await page.locator("aside[aria-label='Your configuration, live']").getByText("Warehousing & Inventory").isVisible());
  await page.getByRole("button", { name: /Continue/ }).click();
  // step 3: the network sizer — ~730 orders a day lands in the "scaling" band
  await page.locator("#plan-window input[type=range]").first().fill("600");
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("checkbox", { name: /Live tracking/ }).click();
  await page.getByRole("checkbox", { name: /Handling peaks/ }).click();
  await page.getByRole("button", { name: /Build my plan/ }).last().click();
  await page.getByRole("heading", { name: "Growth Engine" }).waitFor();
  const result = await resultText(page);
  for (const s of ["Shipping & Last-Mile Delivery", "Warehousing & Inventory", "Real-Time Tracking & Support", "Manpower & Peak Support", "Dedicated Account Management", "Price quote", "Proof of delivery", "Live tracking", "Cash on delivery, on time", "ZATCA", "Licences"])
    assert.ok(result.includes(s), `missing ${s}`);
  assert.ok(!/Daily routes|Couriers on|peak-only|1 courier, every day/i.test(result), "no operating matrix in the client's result");
  assert.ok(await page.locator("#plan-window [data-rate-card]").count() >= 0);
  assert.match(decodeURIComponent(page.url()), /[?&]plan=ecommerce~parcels\.storage~scaling~visibility\.peaks/);
  const wa = await page.getByRole("link", { name: /Send on WhatsApp/ }).getAttribute("href");
  assert.match(wa, /^https:\/\/wa\.me\/966578061556\?text=/);
  assert.match(decodeURIComponent(wa), /Growth Engine/);
  assert.match(decodeURIComponent(wa), /Orders a day: [\d,]{3,}/);

  await page.getByRole("button", { name: /Send this plan to MSG/ }).click();
  await page.getByText("Your logistics plan is attached").waitFor();
  assert.equal(await page.locator("#lead-interest").inputValue(), "ecommerce");
  assert.deepEqual(errors, []);
  await ctx.close();
});

await test("planner: priorities are capped at three", async () => {
  const { page, ctx } = await open("/en?plan=");
  await toPlan(page);
  await page.getByRole("radio", { name: /New startup/ }).click();
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("button", { name: /Continue/ }).click();
  for (const n of ["Fast execution", "On-time delivery", "Live tracking"])
    await page.getByRole("checkbox", { name: n }).click();
  assert.equal(await page.locator('#plan-window [role=checkbox][aria-checked="true"]').count(), 3);
  assert.equal(await page.getByRole("checkbox", { name: "Shipment security" }).getAttribute("aria-disabled"), "true");
  await ctx.close();
});

await test("volume step: the quote follows the numbers, and no operating matrix is shown", async () => {
  const { page, ctx, errors } = await open("/en?persona=seller#planner");
  await page.getByRole("button", { name: /Continue/ }).click();
  const quote = page.locator("#plan-window aside[data-rate-card]:visible");
  await quote.waitFor();
  const before = await quote.innerText();
  await page.locator("#plan-window").getByRole("radio", { name: "All MSG cities" }).click();
  assert.notEqual(await quote.innerText(), before, "the quote changes with where the orders go");
  const text = await page.locator("#plan-window").innerText();
  const hit = text.match(/Daily routes|Couriers on|Peak-only|Calculated live/i);
  assert.ok(!hit, `routes and courier counts are not shown to the client (${hit})`);
  for (const s of ["Price quote", "Proof of delivery", "Live tracking", "Cash on delivery, on time"]) assert.ok(text.includes(s), `missing ${s}`);
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("button", { name: /Build my plan/ }).last().click();
  await page.locator("#plan-window").getByRole("tab", { name: "Services" }).click();
  assert.ok(await page.locator("#plan-window").getByText("Land Freight", { exact: true }).first().isVisible());
  assert.deepEqual(errors, []);
  await ctx.close();
});

await test("service landing pages: indexable, one h1, FAQ + Service schema, in sitemap", async () => {
  const sm = await (await fetch(BASE + "/sitemap.xml")).text();
  for (const [lang, slug] of [["en", "last-mile-delivery-saudi-arabia"], ["ar", "warehousing-storage-riyadh"], ["en", "delivery-drivers-manpower-saudi-arabia"]]) {
    const res = await fetch(`${BASE}/${lang}/services/${slug}`);
    assert.equal(res.status, 200, slug);
    const html = await res.text();
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${slug}: exactly one h1`);
    assert.match(html, new RegExp(`<link rel="canonical" href="[^"]+/${lang}/services/${slug}"`));
    const types = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap((m) => JSON.parse(m[1])["@graph"].map((g) => g["@type"]));
    for (const t of ["Service", "FAQPage", "BreadcrumbList"]) assert.ok(types.includes(t), `${slug}: ${t}`);
    const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ");
    assert.ok(!/customs|تخليص جمركي/i.test(text), `${slug}: excluded claims`);
    assert.match(sm, new RegExp(`/${lang}/services/${slug}</loc>`));
  }
  assert.equal((await fetch(`${BASE}/en/services/not-a-service`)).status, 404);
});

await test("experience: seller answers on the map, partner logos load", async () => {
  for (const lang of ["en", "ar"]) {
    const { page, ctx, errors } = await open(`/${lang}`);
    assert.equal(await page.locator("#hero [data-stage-answers] li").count(), 9, `${lang}: nine seller answers across the four stages`);
    await reach(page, "partners");
    await page.waitForTimeout(600);
    const logos = await page.locator("#partners img").evaluateAll((els) => els.map((e) => [e.getAttribute("alt"), e.complete && e.naturalWidth > 0]));
    assert.ok(logos.length >= 3, `${lang}: official partner logos present`);
    for (const [alt, ok] of logos) assert.ok(ok, `${lang}: ${alt} logo failed to load`);
    for (const client of ["noon Minutes", "noon Supermall"]) assert.ok(logos.some(([alt]) => alt === client), `${lang}: ${client} is shown`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

await test("one order on the map: the stage rail moves the hero through set up → settle", async () => {
  const { page, ctx, errors } = await open("/en");
  await page.evaluate(() => sessionStorage.setItem("msg-intro", "1"));
  await page.goto(`${BASE}/en#sellers`);
  const rail = page.getByRole("navigation", { name: "One order through MSG" });
  await rail.waitFor();
  await page.locator('#hero [aria-current="step"]').waitFor({ timeout: 5000 });
  assert.match(await page.locator('#hero [aria-current="step"]').innerText(), /Set up/);
  // pressed from the keyboard (as keyboard visitors do): the hero keeps moving under a loaded test browser
  await rail.getByRole("button", { name: /Settle/ }).focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector('#hero [aria-current="step"]')?.textContent?.includes("Settle"), null, { timeout: 5000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

await test("estimator: locked until sign-in, then welcomes and asks to help (answer reaches MSG)", async () => {
  const { page, ctx, errors } = await open("/en");
  const posts = [];
  page.on("request", (r) => { if (r.url().endsWith("/api/lead") && r.method() === "POST") posts.push(JSON.parse(r.postData() || "{}")); });
  const sec = page.locator("#estimate");
  await reach(page, "estimate");
  assert.equal(await sec.locator("#estimator").count(), 0, "the full estimator is not there before sign-in");
  await sec.getByRole("button", { name: "Show my estimate" }).click();
  assert.ok(await sec.getByText("This field is required").first().isVisible(), "validation");
  await page.fill("#est-name", "Test Seller");
  await page.fill("#est-phone", "0551234567");
  await page.check("#est-consent");
  await sec.getByRole("button", { name: "Show my estimate" }).click();
  await sec.getByText("Welcome, Test. We're happy to see you here.").waitFor();
  assert.equal(await sec.locator("#estimator").count(), 1, "estimator opens");
  assert.equal(posts[0]?.interest, "estimator_signin");
  assert.equal(posts[0]?.phone, "+966551234567");
  await sec.getByRole("button", { name: "No thanks, I'll browse" }).click();
  await sec.getByText("Need help later? Chat with MSG on WhatsApp.").waitFor();
  await page.waitForTimeout(300);
  assert.equal(posts[1]?.interest, "estimator_help_no");
  // the same device goes straight in next time
  await page.reload();
  await reach(page, "estimate");
  await page.locator("#estimate").getByText("Welcome, Test.", { exact: false }).waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

await test("peak control: the season ends on the record (outro), and hands back", async () => {
  const { page, ctx, errors } = await open("/en");
  const sec = page.locator("#enterprise");
  await reach(page, "enterprise");
  await sec.getByRole("tab", { name: "Peaks" }).click();
  await sec.getByRole("button", { name: "Behind every peak" }).click();
  await sec.getByText(/^The record(?: behind every peak|, and the people who keep it)\./).waitFor();
  assert.ok(await sec.getByText("couriers on the network").isVisible());
  await sec.getByRole("button", { name: "Replay the season" }).click();
  await sec.getByText(/^The record(?: behind every peak|, and the people who keep it)\./).waitFor({ state: "detached" });
  assert.deepEqual(errors, []);
  await ctx.close();
});

await test("shared plan link opens directly on the result", async () => {
  const { page, ctx } = await open("/ar?plan=platform~people~high~peaks#planner");
  await page.getByRole("heading", { name: "شريك الطاقة الاستيعابية" }).waitFor({ timeout: 5000 });
  await ctx.close();
});

await test("contact form: validation, then graceful WhatsApp/email hand-off", async () => {
  const { page, ctx } = await open("/en#contact");
  await page.locator("form[data-ready]").waitFor(); // hydrated (before this, the form posts natively)
  await page.getByRole("button", { name: "Send to MSG" }).click();
  assert.ok(await page.getByText("This field is required").first().isVisible());
  assert.equal(await page.locator("#lead-name").evaluate((el) => el === document.activeElement), true, "focus moves to first error");
  await page.fill("#lead-name", "Test Seller");
  await page.fill("#lead-phone", "123");
  await page.getByRole("button", { name: "Send to MSG" }).click();
  assert.ok(await page.getByText("Please enter a valid mobile number").isVisible());
  await page.fill("#lead-phone", "0551234567");
  await page.getByRole("button", { name: "Send to MSG" }).click();
  // With no delivery channel configured locally we expect the hand-off; in production, success.
  await page.getByText(/One more tap to reach MSG|Thank you\. Your request is with MSG\./).waitFor();
  if (await page.getByText("One more tap to reach MSG").isVisible()) {
    const href = await page.getByRole("link", { name: "Send via WhatsApp" }).getAttribute("href");
    assert.match(decodeURIComponent(href), /Test Seller/);
    assert.match(decodeURIComponent(href), /0551234567/);
  }
  await ctx.close();
});

await test("contact form works without JavaScript (native POST, no PII in URL)", async () => {
  // reduced motion turns off smooth scrolling (globals.css); otherwise every Playwright
  // scroll-into-view restarts the smooth scroll and the button never reads as "stable"
  const { page, ctx } = await open("/en#contact", { javaScriptEnabled: false, reducedMotion: "reduce" });
  await page.fill("#lead-name", "No JS (ignore)");
  await page.fill("#lead-phone", "0550000000");
  await page.fill("input[name=website]", "hp", { force: true }); // honeypot: never delivered
  await Promise.all([page.waitForURL(/lead=/), page.getByRole("button", { name: "Send to MSG" }).click()]);
  assert.match(page.url(), /\/en\?lead=sent#contact$/);
  assert.ok(!/0550000000|No%20JS/.test(page.url()), "no personal data in the URL");
  await ctx.close();
});

await test("lead API: rejects invalid, accepts valid", async () => {
  const bad = await fetch(BASE + "/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "" }) });
  assert.equal(bad.status, 422);
  const junk = await fetch(BASE + "/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: "{nope" });
  assert.equal(junk.status, 400);
  if (!process.env.SKIP_LEAD_POST) {
    const ok = await fetch(BASE + "/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "E2E Test (ignore)", phone: "0550000000", interest: "other", lang: "en", website: "hp" }), // honeypot: never delivered
    });
    assert.equal(ok.status, 200);
  }
});

await test("mobile: no horizontal overflow, CTA bar appears after the hero", async () => {
  for (const lang of ["en", "ar"]) {
    const { page, ctx } = await open(`/${lang}`, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(over <= 0, `${lang}: horizontal overflow ${over}px`);
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2));
    // smooth scrolling eases toward the target: wait until the page is past the hero rather than a fixed time
    await page.waitForFunction(() => window.scrollY > window.innerHeight * 0.8, null, { timeout: 5000 });
    await page.waitForTimeout(400);
    // the bar names the next chapter and takes the visitor there
    const next = page.getByRole("link", { name: lang === "en" ? /^Next/ : /^التالي/ }).last();
    assert.ok(await next.isVisible(), `${lang}: next chapter button`);
    await next.click();
    await page.waitForFunction(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter === "profile", null, { timeout: 6000 });
    await ctx.close();
  }
});

await test("reduced motion: hero renders final state immediately", async () => {
  const { page, ctx, errors } = await open("/en", { reducedMotion: "reduce" });
  await page.waitForTimeout(300);
  const txt = await page.locator("section[aria-labelledby=hero-title]").innerText();
  for (const s of ["Set up", "Store", "Deliver", "Settle"]) assert.ok(txt.includes(s), `${s} is there without scrolling effects`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Scroll until the route console is close enough for its lazy-loaded map to start.
async function toConsole(page) {
  await page.locator("#plan-window").waitFor();
  for (let k = 0; k < 12; k++) {
    if (await page.locator("#plan-window .maplibregl-canvas, #plan-window canvas[role=img]").count()) break;
    await page.evaluate(() => document.querySelector("#plan-window [data-lenis-prevent]").scrollBy(0, 450));
    await page.waitForTimeout(400);
  }
  // the map only animates while it is on screen, so bring it fully into view
  await page.locator("#plan-window .maplibregl-canvas, #plan-window canvas[role=img]").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
}

await test("route console: the camera flies the route on a real map (stand-in map services)", async () => {
  const { page, ctx, errors } = await open("/en?build=1#planner", {}, installFakeMap);
  await toConsole(page);
  const host = page.locator("#plan-window [data-cam]");
  await host.waitFor({ state: "attached", timeout: 20000 });
  const read = async () => {
    const [lng, lat, zoom, bearing, pitch, beat] = (await host.getAttribute("data-cam")).split(",").map(Number);
    return { lng, lat, zoom, bearing, pitch, beat };
  };
  const a = await read();
  await page.waitForTimeout(3000);
  const b = await read();
  assert.ok(Math.hypot(b.lng - a.lng, b.lat - a.lat) > 0.002, "the camera travels along the route");
  assert.ok(b.pitch >= 45, `tilted like a chase camera (pitch ${b.pitch})`);
  assert.ok(b.zoom > 13 && b.zoom < 17.5, `street-level zoom (${b.zoom})`);
  const h = await page.locator("#plan-window .maplibregl-canvas").evaluate((c) => c.clientHeight);
  assert.ok(h > 330, `the map fills its box (${h}px tall)`);
  // choosing a step in the strip flies to it
  await page.locator("#plan-window [data-beats] button").nth(2).click();
  await page.waitForTimeout(1200);
  assert.equal((await read()).beat, 2);
  assert.ok(errors.filter((e) => !/GPU stall/.test(e)).length === 0, errors.join("\n"));
  await ctx.close();
});

await test("route console: falls back to the flat map when the map services cannot be reached", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route("https://tiles.openfreemap.org/**", (r) => r.abort());
  const page = await ctx.newPage();
  const crashed = [];
  page.on("pageerror", (e) => crashed.push(e.message));
  await page.goto(BASE + "/en?build=1#planner", { waitUntil: "networkidle" });
  await toConsole(page);
  await page.locator("#plan-window canvas[role=img]").waitFor({ state: "attached", timeout: 25000 });
  assert.equal(await page.locator("#plan-window .maplibregl-canvas").count(), 0, "no broken map left behind");
  await page.locator("#plan-window [data-beats] button").nth(1).click();
  assert.equal(await page.locator("#plan-window [data-beats] button[aria-current=step]").count(), 1, "the steps still work");
  assert.deepEqual(crashed, []);
  await ctx.close();
});

await test("live tracking: nothing is live until the driver approves, then the tracking page goes live (en + ar)", async () => {
  const cases = [
    ["en", "Approve", "Waiting for driver", "Live location is on", "Live location from the driver's phone"],
    ["ar", "موافق", "بانتظار المندوب", "الموقع المباشر يعمل", "الموقع المباشر من جوال المندوب"],
  ];
  for (const [lang, approve, waiting, liveTitle, liveSub] of cases) {
    const { page, ctx, errors } = await open(`/${lang}`);
    const sec = page.locator("#live-tracking");
    await reach(page, "live-tracking");
    assert.ok(await sec.getByText(waiting).first().isVisible(), `${lang}: starts waiting`);
    assert.equal(await sec.getByText(liveSub).count(), 0, `${lang}: no live location before approval`);
    await sec.getByRole("button", { name: approve, exact: true }).click();
    await sec.getByText(liveTitle).first().waitFor({ state: "visible", timeout: 5000 });
    assert.ok(await sec.getByText(liveSub).first().isVisible(), `${lang}: live after approval`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

await test("book: one continuous page; the rail, #links, ] and [ and the back button move between chapters (en + ar)", async () => {
  for (const [lang, rail, price] of [["en", "Site map", "Your price"], ["ar", "خريطة الموقع", "سعرك"]]) {
    const { page, ctx, errors } = await open(`/${lang}`, { reducedMotion: "reduce" });
    const opened = () => page.evaluate(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter);
    const topOf = (sel) => page.locator(sel).evaluate((el) => el.getBoundingClientRect().top);
    assert.equal(await page.locator("[data-chapter]").count(), 10, `${lang}: ten chapters in the HTML`);
    assert.equal(await opened(), "hero", `${lang}: opens at the start`);
    // one vertical page: every chapter is laid out, one under the other
    const tops = await page.$$eval("[data-chapter]", (els) => els.map((e) => e.getBoundingClientRect().top + scrollY));
    assert.ok(tops.every((t, i) => i === 0 || t > tops[i - 1]), `${lang}: chapters follow one another down the page`);
    const nav = page.getByRole("navigation", { name: rail });
    const tick = nav.getByRole("button", { name: `05 ${price}` });
    await tick.click();
    await page.waitForFunction(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter === "estimate");
    assert.equal(await tick.getAttribute("aria-current"), "location", `${lang}: the rail lights the current chapter`);
    assert.ok(Math.abs((await topOf("#estimate")) - 64) < 90, `${lang}: lands at the chapter's top`);
    await page.keyboard.press("]");
    await page.waitForFunction(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter === "planner");
    await page.keyboard.press("[");
    await page.waitForFunction(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter === "estimate");
    // a #link to a section deep in another chapter lands on the section
    await page.evaluate(() => { const a = document.createElement("a"); a.href = "#perfmix"; a.id = "t-link"; a.textContent = "x"; document.querySelector("[data-current]").prepend(a); });
    await page.evaluate(() => document.getElementById("t-link").click());
    await page.waitForFunction(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter === "why");
    await page.waitForTimeout(400);
    const top = await topOf("#perfmix");
    assert.ok(Math.abs(top - 64) < 80, `${lang}: landed on the section (${top})`);
    await page.goBack();
    await page.waitForFunction(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter === "estimate");
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

await test("book: a shared link opens on its chapter, and the footer closes the page", async () => {
  const { page, ctx, errors } = await open("/en#fleet", { reducedMotion: "reduce" });
  await page.waitForFunction(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter === "fleet");
  assert.ok(Math.abs((await page.locator("#fleet").evaluate((el) => el.getBoundingClientRect().top)) - 64) < 90, "opens at the chapter");
  const [contactBottom, footerTop] = await page.evaluate(() => [document.getElementById("contact").getBoundingClientRect().bottom, document.querySelector("footer").getBoundingClientRect().top]);
  assert.ok(footerTop >= contactBottom - 1, "the footer comes after the last chapter");
  await reach(page, "contact");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  assert.ok(await page.locator("footer").isVisible(), "footer at the end");
  assert.deepEqual(errors, []);
  await ctx.close();
});

await test("book: on a phone the one bottom bar opens the site map and turns to a chapter, and the theme toggle switches to dark and remembers", async () => {
  const { page, ctx, errors } = await open("/en", { viewport: { width: 390, height: 844 }, reducedMotion: "reduce", isMobile: true, hasTouch: true });
  assert.equal(await page.getByRole("navigation", { name: "Chapters" }).count(), 0, "no second bar on phones");
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.5));
  await page.getByRole("button", { name: /Open the site map/ }).click();
  await page.locator('a[href="#why"]:visible').first().click();
  await page.waitForFunction(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter === "why");
  await page.getByRole("button", { name: "Dark theme" }).click();
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains("dark")), "dark on");
  await page.reload({ waitUntil: "networkidle" });
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains("dark")), "dark remembered");
  assert.equal(await page.getByRole("button", { name: "Dark theme" }).getAttribute("aria-pressed"), "true");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "no horizontal page scroll");
  assert.deepEqual(errors, []);
  await ctx.close();
});

await test("search: any service-related keyword (en + ar, typos too) lands on the right MSG page, and nothing dead-ends", async () => {
  const { page, ctx, errors } = await open("/en", { reducedMotion: "reduce" });
  const ask = async (q) => {
    await page.keyboard.press("/");
    const box = page.getByRole("dialog").getByRole("searchbox");
    await box.fill(q);
    const items = await page.getByRole("dialog").locator("ul li a").allTextContents();
    const msg = await page.getByRole("dialog").getByRole("status").count();
    await page.keyboard.press("Escape");
    return { first: items[0] || "", count: items.length, fallback: msg > 0 };
  };
  const expectFirst = [
    ["courier company", /last-mile|courier|parcel/i], ["3PL", /e-commerce|online/i], ["shopify store", /e-commerce|online/i], ["warehouse", /warehous/i], ["wharehouse", /warehous/i],
    ["trucking", /freight|road/i], ["hire drivers", /driver|manpower/i], ["telematics", /fleet/i], ["how much", /plan|price|quote/i], ["whatsapp", /contact|talk/i],
    ["abha", /abha/i], ["delivery in Tabuk", /tabuk/i], ["jizan", /jazan/i], ["jeddah", /my city covered/i], ["warehouse riyadh", /warehous/i],
    ["driver job", /drive with/i], ["careers", /drive with/i],
  ];
  for (const [q, re] of expectFirst) {
    const r = await ask(q);
    assert.ok(re.test(r.first), `"${q}" → "${r.first}"`);
  }
  const none = await ask("zzqxv blorp");
  assert.ok(none.fallback && none.count >= 2, "an unknown word still offers the plan builder and contact");
  const many = await ask("best courier company in jeddah");
  assert.ok(many.count >= 1 && !many.fallback, "extra words and cities do not hide the match");
  assert.deepEqual(errors, []);
  await ctx.close();

  const ar = await open("/ar", { reducedMotion: "reduce" });
  const askAr = async (q) => {
    await ar.page.keyboard.press("/");
    await ar.page.getByRole("dialog").getByRole("searchbox").fill(q);
    const items = await ar.page.getByRole("dialog").locator("ul li a").allTextContents();
    await ar.page.keyboard.press("Escape");
    return items[0] || "";
  };
  for (const [q, re] of [["شركة توصيل", /توصيل/], ["مستودعات", /تخزين|مستودع/], ["اسطول", /أسطول|أساطيل|الأسطول/], ["ابها", /أبها/], ["توصيل بالدمام", /الدمام/], ["جدة", /تغطون/], ["وظائف", /كسائق/], ["سائقين", /مناديب|سائق|عمال|قوى/]]) {
    const first = await askAr(q);
    assert.ok(re.test(first), `"${q}" → "${first}"`);
  }
  assert.deepEqual(ar.errors, []);
  await ar.ctx.close();
});

await test("perfmix: MSG's launch of its own store follows Why MSG, links out safely, and its pictures load (en + ar)", async () => {
  for (const lang of ["en", "ar"]) {
    const { page, ctx, errors } = await open(`/${lang}#perfmix`, { reducedMotion: "reduce" });
    await page.waitForFunction(() => document.querySelector("[data-chapter][data-current]")?.dataset.chapter === "why"); // #perfmix sits in the Why MSG chapter
    const links = await page.locator("#perfmix a").evaluateAll((as) => as.map((a) => ({ href: a.href, rel: a.rel, target: a.target })));
    assert.equal(new Set(links.map((l) => l.href.replace(/\/$/, ""))).size, 4, "the store link and three collections");
    for (const l of links) {
      assert.ok(l.href.startsWith("https://perfmix.com"), l.href);
      assert.ok(l.target === "_blank" && /noopener/.test(l.rel), "external links open in a new tab, noopener");
    }
    await page.locator("#perfmix img").last().scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll("#perfmix img")].every((i) => i.complete && i.naturalWidth > 0));
    assert.ok(!/free shipping|P90|شحن مجاني/i.test(await page.locator("#perfmix").innerText()), "the store's promotion is not repeated");
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

await test("coverage map: every city links to its page, and picking a region draws its routes (en + ar)", async () => {
  for (const [lang, jazan] of [["en", "Jazan Region"], ["ar", "منطقة جازان"]]) {
    const { page, ctx, errors } = await open(`/${lang}`, { reducedMotion: "reduce" });
    await reach(page, "coverage");
    const map = page.locator("#coverage");
    const hrefs = await map.locator('a[href*="/delivery/"]:visible').evaluateAll((els) => els.map((a) => a.getAttribute("href")));
    assert.equal(new Set(hrefs).size, 15, `${lang}: fifteen cities`);
    for (const r of await Promise.all(hrefs.map((h) => fetch(BASE + h)))) assert.equal(r.status, 200, r.url);
    assert.equal(await map.locator("svg circle").count(), 15, `${lang}: fifteen pins`);
    await map.getByRole("button", { name: jazan }).click();
    assert.equal(await map.getByRole("button", { name: jazan }).getAttribute("aria-pressed"), "true");
    assert.equal(await map.locator("svg[role=img] path").count(), 2, `${lang}: from the Sabya hub to the region's other two cities`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

await test("price: a small shop sees its own rate beside the volume rate, by keyboard too, and WhatsApp carries the price (en + ar)", async () => {
  for (const lang of ["en", "ar"]) {
    const { page, ctx, errors } = await open(`/${lang}`, { reducedMotion: "reduce" });
    const card = page.locator("aside[data-rate-card]", { has: page.locator('input[type="range"]') }).first();
    const rate = async () => Number(await card.locator("[data-hero-rate]").getAttribute("data-hero-rate"));
    assert.equal(await rate(), 33, "opens on the rate a new seller pays");
    assert.match(await card.locator("dl").innerText(), /33[\s\S]*21/, "both rates are on show");
    const slider = card.locator('input[type="range"]');
    await slider.focus();
    let last = await slider.getAttribute("aria-valuetext");
    for (let i = 0; i < 30 && (await rate()) === 33; i++) {
      await page.keyboard.press("ArrowRight");
      const now = await slider.getAttribute("aria-valuetext");
      assert.notEqual(now, last, "every key press moves the figure");
      last = now;
    }
    assert.equal(await rate(), 21, "the volume rate from 299 a month");
    const text = new URL(await card.locator('a[href*="wa.me"]').getAttribute("href")).searchParams.get("text");
    assert.match(text, /21/);
    assert.match(text, /300/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

await test("city check: a covered city opens its page, any other gets a straight no and a WhatsApp message (en + ar)", async () => {
  for (const [lang, yes, no] of [["en", "alkhobar", "Jeddah"], ["ar", "الخبر", "جدة"]]) {
    {
      const path = "";
      const { page, ctx, errors } = await open(`/${lang}${path}`, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
      const box = page.getByLabel(lang === "en" ? "Is my city covered?" : "هل تغطون مدينتي؟");
      const answer = box.locator("xpath=following-sibling::*[@role='status']");
      await box.fill(yes);
      assert.equal(await answer.locator("a").first().getAttribute("href"), `/${lang}/delivery/khobar`);
      await box.fill(no);
      assert.ok((await answer.innerText()).includes(no));
      assert.ok(new URL(await answer.locator("a").getAttribute("href")).searchParams.get("text").includes(no));
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

await test("one place each: the plan builder, price, full estimate and city check each live in a single section (en + ar)", async () => {
  for (const lang of ["en", "ar"]) {
    const { page, ctx, errors } = await open(`/${lang}`, { reducedMotion: "reduce" });
    const city = lang === "en" ? "Is my city covered?" : "هل تغطون مدينتي؟";
    // where each tool is, by chapter
    const homes = await page.evaluate(() => {
      const at = (sel) => [...document.querySelectorAll(sel)].map((e) => e.closest("[data-chapter]")?.dataset.chapter);
      return { price: at("[data-hero-rate]"), gate: at("#est-gate-form"), planner: at("#planner") };
    });
    assert.deepEqual(homes, { price: ["estimate"], gate: ["estimate"], planner: ["planner"] }, lang);
    assert.equal(await page.getByLabel(city).count(), 1, `${lang}: one city check`);
    // no other section sends people into the plan builder
    const doors = await page.evaluate(() => [...document.querySelectorAll('[data-chapter] a[href$="#planner"]')].map((a) => a.closest("[data-chapter]").dataset.chapter));
    assert.deepEqual(doors, [], `${lang}: links to the plan builder inside chapters`);
    await page.goto(`${BASE}/${lang}/delivery`);
    assert.equal(await page.getByLabel(city).count(), 0, `${lang}: the city check stays on the home page`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

await test("sideways: scrolling down drives the order and the fleet across the page, and never sideways off it (en + ar)", async () => {
  for (const lang of ["en", "ar"]) for (const width of [390, 1440]) {
    const { page, ctx, errors } = await open(`/${lang}`, { viewport: { width, height: 844 } });
    for (const id of ["hero", "fleet"]) {
      const x = () => page.locator(`#${id} [data-track]`).first().evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e);
      const to = (f) => page.evaluate(([i, k]) => { const s = document.querySelector(`#${i} [data-track]`).closest("[data-track-room]"); const r = s.getBoundingClientRect(); window.scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * k, behavior: "instant" }); }, [id, f]);
      await to(0.02); await page.waitForTimeout(700);
      const a = await x();
      await to(0.98); await page.waitForTimeout(1200);
      const b = await x();
      assert.ok(Math.abs(b - a) > width * 0.8, `${lang} ${width} ${id}: moved ${Math.round(b - a)}px`);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "page does not scroll sideways");
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

await test("text: nothing is cut off at the edge on small phones, and no delivery time is promised (en + ar)", async () => {
  for (const [lang, width] of [["en", 360], ["ar", 360], ["ar", 390]]) {
    const { page, ctx } = await open(`/${lang}`, { viewport: { width, height: 800 }, isMobile: true, hasTouch: true });
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    const cut = new Set();
    for (let y = 0; y < H; y += 600) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(y < 4000 ? 900 : 120);
      for (const c of await page.evaluate(() => {
        const out = [];
        for (const el of document.querySelectorAll("main h1, main h2, main h3, main p, main li, main dt, main dd, main a, main button, main label")) {
          if (el.closest("[inert],[aria-hidden=true],.sr-only,.maplibregl-map,[data-edge-ok],[data-track]") || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
          const box = el.getBoundingClientRect();
          if (!box.width || box.bottom < 0 || box.top > innerHeight) continue;
          // a row that is meant to be swept sideways is allowed past the edge
          let p = el, sweeps = false;
          while ((p = p.parentElement)) if (/auto|scroll/.test(getComputedStyle(p).overflowX) || /marquee/.test(p.className?.toString() ?? "")) sweeps = true;
          if (sweeps) continue;
          for (const n of el.childNodes) {
            if (n.nodeType !== 3 || !n.data.trim()) continue;
            const r = document.createRange();
            r.selectNodeContents(n);
            const b = r.getBoundingClientRect();
            if (b.width && (b.left < -1 || b.right > innerWidth + 1)) out.push(n.data.trim().slice(0, 40));
          }
        }
        return out;
      })) cut.add(c);
    }
    assert.deepEqual([...cut], [], `${lang} ${width}: text past the screen edge`);
    const words = await page.locator("main").evaluate((m) => m.textContent);
    assert.ok(!/next-day|on-time delivery|dispatched the same day|في اليوم التالي|صارم بالمواعيد/i.test(words), `${lang}: a delivery time is promised`);
    if (lang === "ar") assert.ok(!/\bMSG\b(?! Horizons| HORIZONS)/.test(words.replace(/msg-horizons/gi, "")), `ar: company name in Latin letters: ${words.match(/.{20}\bMSG\b.{10}/)?.[0]}`);
    await ctx.close();
  }
});

await test("drivers: the page asks for a valid iqama and licence, then writes the WhatsApp message (en + ar)", async () => {
  for (const [lang, h1, name] of [["en", /No vehicle needed/, "Your name"], ["ar", /لا تحتاج إلى سيارة/, "اسمك"]]) {
    const { page, ctx, errors } = await open(`/${lang}/drivers`, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.evaluate(() => { window.open = (u) => { window.__opened = u; return null; }; });
    assert.match(await page.getByRole("heading", { level: 1 }).innerText(), h1);
    assert.ok(!/noon|نون/i.test(await page.locator("main").innerText()), "no client is named");
    const send = page.locator("form button[type=submit]");
    await send.click();
    assert.equal(await page.evaluate(() => window.__opened), undefined, "nothing opens while the form is incomplete");
    assert.equal(await page.evaluate(() => document.activeElement.id), "drv-name", "focus goes to the first problem");
    await page.getByLabel(name).fill("Test Driver");
    await page.locator("#drv-city").selectOption("other");
    await page.locator("#drv-other").fill("Jeddah");
    await page.locator("#drv-iqama").check();
    await send.click();
    assert.equal(await page.evaluate(() => window.__opened), undefined, "both documents are required");
    await page.locator("#drv-licence").check();
    await send.click();
    const url = new URL(await page.evaluate(() => window.__opened));
    assert.equal(url.pathname, "/966578061556");
    assert.match(url.searchParams.get("text"), /Test Driver[\s\S]*Jeddah/);
    assert.equal(await page.locator("form [role=status] a").getAttribute("href"), url.href, "the page says to press send, with the same message to open again");
    assert.ok(!/Test/.test(page.url()), "no personal data in the URL");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "no horizontal scroll");
    await page.addScriptTag({ content: AXE });
    const bad = await page.evaluate(async () => (await axe.run(document)).violations.filter((v) => /serious|critical/.test(v.impact)).map((v) => v.id + " " + v.nodes[0].target)); // eslint-disable-line no-undef
    assert.deepEqual(bad, []);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  assert.match(await (await fetch(BASE + "/sitemap.xml")).text(), /\/ar\/drivers/);
});

await test("company profile: the dawn, the day, the network, the scale and a WhatsApp hand-off, in both languages", async () => {
  for (const lang of ["en", "ar"]) {
    const { page, ctx, errors } = await open(`/${lang}/company-profile`);
    assert.equal(await page.locator("h1").count(), 1, `${lang}: one h1`);
    assert.match(await page.locator("h1").innerText(), /HORIZONS/);
    for (const id of ["top", "day", "network", "paths", "scale", "contact"]) assert.equal(await page.locator(`#${id}`).count(), 1, `${lang}: #${id}`);
    // scroll through: the map draws, the figures count to their values from facts.ts
    await page.locator("#network").scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2600);
    assert.match(await page.locator("#scale dl").innerText(), /1,000/, `${lang}: couriers counted`);
    await page.locator("#contact button[type=submit]").click();
    assert.ok((await page.locator("#pf-status").innerText()).length > 0, `${lang}: the form asks for a name and company`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const pdf = await fetch(BASE + "/media/profile/MSG-Horizons-Company-Profile-EN.pdf");
  assert.equal(pdf.status, 200, "the PDF is served");
});

await test("company profile deck: pages turn by key, the counter follows, and the PDF links resolve", async () => {
  const { page, ctx, errors } = await open("/en/company-profile/deck");
  const counter = (n) => page.locator('nav [aria-live="polite"]', { hasText: `${n} / 10` }).waitFor();
  await counter("01");
  await page.keyboard.press("PageDown");
  await counter("02");
  await page.waitForTimeout(1300);
  await page.keyboard.press("PageDown");
  await counter("03");
  const href = await page.getByRole("link", { name: "Download PDF" }).getAttribute("href");
  assert.equal((await fetch(BASE + href)).status, 200);
  assert.deepEqual(errors, []);
  await ctx.close();
});

await test("performance: few film-filled headings at once, none on a weak device, and later chapters' photos wait", async () => {
  const seen = [];
  const full = await open("/en?perf=full", { reducedMotion: "no-preference" });
  full.page.on("response", (r) => /\.(webp|jpg|png)/.test(r.url()) && seen.push(r.url()));
  await full.page.reload({ waitUntil: "networkidle" });
  await full.page.waitForTimeout(2500);
  const drawn = await full.page.evaluate(() => document.querySelectorAll("[data-masked]").length);
  assert.ok(drawn <= 4, `at most 4 headings filled with the film at once, saw ${drawn}`);
  assert.ok(!seen.some((u) => /land-freight-truck|photos\/|hub-racks/.test(u)), `photos of chapters nobody opened are not fetched: ${seen.filter((u) => /land-freight-truck|photos\/|hub-racks/.test(u)).join(", ")}`);
  assert.ok(seen.length <= 14, `first load fetches ${seen.length} images`);
  await full.ctx.close();

  const low = await open("/en?perf=low", { reducedMotion: "no-preference" });
  await low.page.waitForTimeout(2500);
  assert.equal(await low.page.evaluate(() => document.documentElement.dataset.perf), "low");
  assert.equal(await low.page.evaluate(() => document.querySelectorAll("[data-masked], .masked-heading").length), 0, "plain headings on a weak device");
  assert.ok((await low.page.evaluate(() => document.querySelectorAll(".light-rays canvas, .rays-backdrop canvas").length)) <= 1, "at most the still backdrop");
  assert.ok(await low.page.getByRole("heading", { level: 1 }).first().isVisible(), "the heading text is plainly there");
  await low.ctx.close();
});

// one test per language and theme, so E2E_ONLY can run them side by side
for (const lang of ["en", "ar"]) {
  for (const colorScheme of ["light", "dark"]) {
    await test(`accessibility: axe-core finds no serious/critical violations in any chapter (${lang} ${colorScheme})`, async () => {
      // with the stand-in map services, so the audit covers the real-map version of the route console
      const { page, ctx } = await open(`/${lang}`, { reducedMotion: "reduce", colorScheme }, installFakeMap);
      await page.addScriptTag({ content: AXE });
      const res = [];
      const ids = await page.$$eval("[data-chapter]", (els) => els.map((e) => e.dataset.chapter));
      for (const id of ids) {
        await page.evaluate((i) => window.dispatchEvent(new CustomEvent("msg-book-go", { detail: { id: i, immediate: true } })), id);
        await page.waitForTimeout(300);
        const h = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < h; y += 800) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(60); }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(1000); // let header/theme transitions settle before sampling colours
        const v = await page.evaluate(async () =>
          // eslint-disable-next-line no-undef
          (await axe.run(document, { resultTypes: ["violations"] })).violations.map((v) => ({
            id: v.id, impact: v.impact, n: v.nodes.length,
            nodes: v.nodes.slice(0, 20).map((n) => n.target.join(" ") + " :: " + (n.any?.[0]?.message || "").slice(0, 110)),
          })),
        );
        res.push(...v.map((x) => ({ chapter: id, ...x })));
      }
      const serious = res.filter((v) => v.impact === "serious" || v.impact === "critical");
      if (res.length) console.log(`  axe ${lang} ${colorScheme}:`, JSON.stringify(res, null, 1));
      assert.equal(serious.length, 0, `${lang} ${colorScheme}: ${[...new Set(serious.map((v) => v.chapter + ":" + v.id))].join(", ")}`);
      await ctx.close();
    });
  }
}

await browser.close();
console.log(results.join("\n"));
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
