#!/usr/bin/env node
// Browser tests against the built site (run `npm run build` first). Uses Playwright + axe-core.
// Checks every page on desktop and phone for: console errors, failed requests, horizontal overflow,
// accessibility violations (WCAG 2 A/AA), plus search, mobile nav, contact form and image loading.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium } from "./pw.mjs";
import { start } from "./serve.mjs";
import { ROOT } from "../src/content.mjs";

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const PORT = Number(process.env.TEST_PORT) || 4417, BASE = `http://localhost:${PORT}`;
const sm = fs.readFileSync(path.join(ROOT, "dist/sitemap.xml"), "utf8");
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8")).url.replace(/\/$/, "");
const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(site, "")).concat(["/search/?q=pre-load", "/404.html"]);
// Requests that need the public internet and are allowed to fail offline (fonts, optional analytics).
const OPTIONAL = /fonts\.(googleapis|gstatic)\.com|googletagmanager|googlesyndication|ytimg\.com|youtube/;

const server = await start(PORT);
const browser = await chromium.launch();
const failures = [];
const fail = (u, m) => failures.push(`${u}: ${m}`);
const timings = [];

for (const vp of [{ name: "desktop", width: 1366, height: 900 }, { name: "phone", width: 390, height: 844, isMobile: true, hasTouch: true }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
  const queue = [...urls];
  // four pages at a time: same checks on every page, about a quarter of the wait
  await Promise.all(Array.from({ length: 4 }, async () => { for (let u; (u = queue.shift()); ) {
    const page = await ctx.newPage();
    const errs = [];
    // "Failed to load resource" console lines carry no URL; failed requests are checked (with URLs) via requestfailed.
    page.on("console", (m) => { if (m.type() === "error" && !OPTIONAL.test(m.text()) && !/^Failed to load resource/.test(m.text())) errs.push(m.text()); });
    page.on("pageerror", (e) => errs.push("JS error: " + e.message));
    page.on("requestfailed", (r) => { if (!OPTIONAL.test(r.url())) errs.push("request failed: " + r.url()); });
    page.on("response", (r) => { if (r.status() >= 400 && !OPTIONAL.test(r.url()) && !(u === "/404.html")) errs.push(`HTTP ${r.status()}: ${r.url()}`); });
    const t0 = Date.now();
    await page.goto(BASE + u, { waitUntil: "load" });
    if (vp.name === "desktop") timings.push({ u, ms: Date.now() - t0, bytes: await page.evaluate(() => performance.getEntriesByType("resource").reduce((n, e) => n + (e.transferSize || 0), 0) + (performance.getEntriesByType("navigation")[0]?.transferSize || 0)) });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) fail(`${vp.name} ${u}`, `horizontal overflow ${overflow}px`);
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
    for (const b of broken) fail(`${vp.name} ${u}`, `image failed to load ${b}`);
    await page.addScriptTag({ content: axeSource });
    const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } })).violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes[0].target.join(" ")}`));
    for (const v of axe) fail(`${vp.name} ${u}`, "a11y " + v);
    for (const e of errs) fail(`${vp.name} ${u}`, e);
    await page.close();
  } }));
  await ctx.close();
}

// Functional checks
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
await p.goto(BASE + "/");
await p.click(".nav-toggle");
if (!(await p.isVisible("#site-nav a[href='/guides/']"))) fail("mobile nav", "menu did not open");
await p.click("#site-nav a[href='/characters/']");
await p.waitForURL("**/characters/");
await p.goto(BASE + "/");
await p.fill("#q-hero", "ultimate edition");
await p.press("#q-hero", "Enter");
await p.waitForSelector("#search-results li");
const first = await p.textContent("#search-results li h2");
if (!/Ultimate/i.test(first)) fail("search", `top result for "ultimate edition" was "${first}"`);
await p.fill("#sq", "zzzz-nothing");
await p.press("#sq", "Enter");
await p.waitForFunction(() => document.querySelector("#search-status").textContent.includes("No results"));
// search results link to real pages
await p.fill("#sq", "lucia"); await p.press("#sq", "Enter"); await p.waitForSelector("#search-results li a");
const href = await p.getAttribute("#search-results li a", "href");
const r = await p.request.get(BASE + href);
if (r.status() !== 200) fail("search", `result link ${href} returned ${r.status()}`);
// fan-theory voting: empty state, then a vote is counted and remembered (skipped while theories are paused)
const theoriesPaused = Boolean(JSON.parse(fs.readFileSync(path.join(ROOT, "data/theories.json"), "utf8")).paused);
if (theoriesPaused) {
  await p.goto(BASE + "/theories/");
  if (!/paused/i.test(await p.textContent("h1"))) fail("theories", "paused /theories/ page should say theories are paused");
  if (await p.$(".theory-feature, .vote")) fail("theories", "paused theories still show a theory");
  await p.goto(BASE + "/");
  if (await p.$(".theory-feature")) fail("theories", "homepage shows a theory while paused");
} else {
await p.goto(BASE + "/theories/");
await p.waitForFunction(() => !document.querySelector(".vote .vote-btn").disabled);
const firstVote = await p.$eval(".vote:not([data-settled]) ", (v) => v.dataset.theory);
if (!/No votes yet|so far|believe it/.test(await p.textContent(`.vote[data-theory="${firstVote}"] .vote-result`))) fail("votes", "vote result text missing");
await p.click(`.vote[data-theory="${firstVote}"] .vote-yes`);
await p.waitForFunction((id) => document.querySelector(`.vote[data-theory="${id}"] .vote-result`).textContent.includes("You said: Believe it"), firstVote);
await p.reload();
await p.waitForFunction((id) => document.querySelector(`.vote[data-theory="${id}"] .vote-yes`).getAttribute("aria-pressed") === "true", firstVote);
}
// "mark as found" checklists: a tick updates the count and survives a reload
await p.goto(BASE + "/guides/gta-6-collectible-cards/");
await p.waitForSelector(".checklist .ck");
if (!/^0 of \d+ found$/.test((await p.textContent(".check-count")).trim())) fail("checklist", `count should start at 0 (got "${await p.textContent(".check-count")}")`);
await p.click(".checklist .ck >> nth=0");
if (!/^1 of /.test((await p.textContent(".check-count")).trim())) fail("checklist", "tick did not update the count");
// ...and the 100% page adds it up; "Hide found" is remembered
await p.click(".check-hide");
await p.reload();
await p.waitForSelector(".check-hide"); // not the first tick box: its row is hidden now
if ((await p.getAttribute(".check-hide", "aria-pressed")) !== "true") fail("checklist", '"Hide found" was forgotten after a reload');
await p.click(".check-hide");
await p.goto(BASE + "/guides/gta-6-100-percent-completion/");
const cards = (await p.textContent('.tracker li[data-page="/guides/gta-6-collectible-cards/"] .tr-n')).trim();
if (!/^1 \/ 18$/.test(cards)) fail("tracker", `100% page should show 1 / 18 card sets (got "${cards}")`);
if ((await p.$$(".tracker li.started")).length !== 1) fail("tracker", "ticks counted on the wrong list");
await p.goto(BASE + "/guides/gta-6-collectible-cards/");
await p.waitForSelector(".checklist .ck");
await p.reload(); await p.waitForSelector(".checklist .ck");
if (!(await p.isChecked(".checklist .ck >> nth=0"))) fail("checklist", "tick was not remembered after reload");
if (!/^1 of \d+ ticked/.test((await p.textContent(".check-total")).trim())) fail("checklist", "page total did not count the tick");
await p.click(".check-hide");
if (await p.isVisible(".checklist tr.found >> nth=0")) fail("checklist", "Hide found left a found row showing");
await p.click(".check-hide");
if (!(await p.isVisible(".checklist tr.found >> nth=0"))) fail("checklist", "Show found did not bring the row back");
await p.click(".check-clear");
if (!/^0 of /.test((await p.textContent(".check-count")).trim())) fail("checklist", "Clear ticks did not reset the count");
// contact form validation + mailto fallback
await p.goto(BASE + "/contact/");
await p.click("#contact-form button[type=submit]");
if (!/at least 10/.test(await p.textContent(".form-status"))) fail("contact form", "empty message not rejected");
await p.fill("#cf-msg", "The pre-load page has a typo in step 2.");
await p.fill("#cf-email", "not-an-email");
await p.click("#contact-form button[type=submit]");
if (!/doesn't look right/.test(await p.textContent(".form-status"))) fail("contact form", "bad email not rejected");
await p.fill("#cf-email", "reader@example.org");
await p.click("#contact-form button[type=submit]");
await p.waitForTimeout(300);
if (!/email app should open/.test(await p.textContent(".form-status"))) fail("contact form", "valid message did not reach the mailto step");
// TOC anchors scroll to existing headings
await p.goto(BASE + "/guides/gta-6-editions-standard-vs-ultimate/");
for (const a of await p.$$eval(".toc a", (as) => as.map((x) => x.getAttribute("href")))) if (!(await p.$(a))) fail("toc", `anchor ${a} has no target`);
// our video: inline player on the site itself
await p.goto(BASE + "/gameplay/gta-6-first-10-minutes/");
await p.click(".yt-play >> nth=0");
const src = await p.getAttribute(".yt iframe", "src").catch(() => null);
if (!src || !src.includes("youtube-nocookie.com/embed/ErM2modOMsM")) fail("trailers", `inline player not inserted (got ${src})`);
// trailers inside a frame (like a preview): the link must open YouTube in a new tab instead
await p.context().route("https://www.youtube.com/watch**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "youtube stand-in" }));
await p.setContent(`<iframe id="fr" src="${BASE}/gameplay/gta-6-first-10-minutes/" style="width:1000px;height:800px"></iframe>`);
const fr = await (await p.waitForSelector("#fr")).contentFrame();
await fr.waitForSelector(".yt-play");
const [popup] = await Promise.all([p.context().waitForEvent("page", { timeout: 5000 }).catch(() => null), fr.click(".yt-play >> nth=0")]);
if (!popup || !popup.url().includes("youtube.com/watch?v=ErM2modOMsM")) fail("trailers", `framed click did not open YouTube (got ${popup && popup.url()})`);
if (popup) await popup.close();
await ctx.close();
await browser.close();
server.close();

console.log(`Tested ${urls.length} URLs on desktop and phone (axe-core WCAG 2.1 AA, console, network, overflow, images) + nav, search, contact form, TOC.`);
const slow = timings.sort((a, b) => b.bytes - a.bytes)[0];
console.log(`Largest page transfer (local, uncompressed): ${slow.u} ${(slow.bytes / 1024).toFixed(0)} KB; slowest local load ${Math.max(...timings.map((t) => t.ms))} ms.`);
if (failures.length) { console.log(`\n${failures.length} failure(s):`); for (const f of failures) console.log("  ✗ " + f); process.exit(1); }
console.log("All browser tests passed.");
