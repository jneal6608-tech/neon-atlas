#!/usr/bin/env node
// Static quality gate for dist/. Run after a build: node tools/check.mjs
// Checks every page for: title, meta description, canonical, Open Graph, exactly one h1, heading order,
// valid JSON-LD, image alt text, broken internal links/anchors; plus sitemap, robots.txt, feed, search index,
// unpublished content leaking, and secrets in the output. Exits non-zero on any error.
import fs from "node:fs";
import path from "node:path";
import { ROOT, config, loadArticles, isLive } from "../src/content.mjs";
import { thinReport } from "./thin-pages.mjs";

const DIST = path.join(ROOT, "dist");
const cfg = config();
const errors = [], warns = [];
const err = (f, m) => errors.push(`${f}: ${m}`);
const warn = (f, m) => warns.push(`${f}: ${m}`);

const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== "admin") walk(p); } else files.push(p); } })(DIST);
const html = files.filter((f) => f.endsWith(".html"));
const urlOf = (f) => "/" + path.relative(DIST, f).replace(/index\.html$/, "").replace(/\\/g, "/");
const pages = new Map(html.map((f) => [urlOf(f), fs.readFileSync(f, "utf8")]));
const ids = new Map([...pages].map(([u, h]) => [u, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));

// Rule: no generated art. Pictures must be official Rockstar media or our own screenshots.
if (fs.existsSync(path.join(ROOT, "assets/art"))) err("assets/art", "generated artwork isn't allowed; use official images or our own screenshots (assets/ours/art)");
for (const [u, h] of pages) if (/\/assets\/art\//.test(h)) err(u || "/", "uses generated artwork (/assets/art/); use an official image or our own screenshot");

// Rule: story spoilers must sit in a "> [!SPOILER]" box (hidden until clicked), not just behind a warning, and FAQ
// answers that start "Spoilers" must say so in the question.
for (const f of fs.readdirSync(path.join(ROOT, "content/articles"))) {
  const md = fs.readFileSync(path.join(ROOT, "content/articles", f), "utf8");
  const body = md.replace(/^---[\s\S]*?\n---/, "");
  if (/>\s*\[!(WARNING|NOTE)\][^\n]*\n>\s*\**spoilers?\b/i.test(body)) {
    // a warning that the next part is a video/page with spoilers is fine; spoiler *text* must use [!SPOILER]
    if (/>\s*\[!(WARNING|NOTE)\][^\n]*\n>\s*\**spoilers?\b[*:\s]*(?![*:\s]|this video|the video|this page)/i.test(body)) err(`content/articles/${f}`, 'spoiler text must go in a "> [!SPOILER]" box, not a warning');
  }
  for (const m of md.matchAll(/q:\s*"([^"]*)",\s*a:\s*"\s*\**spoilers?\b/gi)) if (!/\(spoilers?\)/i.test(m[1])) err(`content/articles/${f}`, `FAQ "${m[1]}" has a spoiler answer: end the question with "(spoilers)"`);
}

// New posts need an exact publish time so Recent news can put them first (tools/ship.mjs stamps it).
for (const a of loadArticles()) if (["published", "needs-updating"].includes(a.status) && a.publishDate >= "2026-11-19" && !a.publishedAt) warn(`content/articles/${a.file}`, "no publishedAt: Recent news may not list it first (publish with tools/ship.mjs)");

// Every live article needs a real GTA VI picture (user rule): our own screenshot first, else an official Rockstar image.
for (const a of loadArticles()) if (["published", "needs-updating"].includes(a.status) && !["ours/art", "official/art"].some((d) => fs.existsSync(path.join(ROOT, `assets/${d}/${a.slug}.jpg`)))) err(`content/articles/${a.file}`, `no cover picture: add our screenshot as assets/ours/art/${a.slug}.jpg (+ -card, -share) or an official Rockstar image in assets/official/art`);

// Privacy: the consent default (cookies off in the EEA, UK and Switzerland) must come before any Google tag.
for (const [u, h] of pages) {
  const tag = h.search(/googletagmanager\.com\/(gtm|gtag)|pagead2\.googlesyndication\.com/), c = h.indexOf("gtag('consent','default'");
  if (tag !== -1 && (c === -1 || c > tag)) err(u || "/", "a Google tag loads before the consent default (CONSENT_DEFAULT in src/build.mjs)");
}

let links = 0;
for (const [u, h] of pages) {
  const f = u || "/";
  if (/Invalid Date/.test(h)) err(f, 'shows "Invalid Date" (a date in the front matter could not be read)');
  if (/data-label="[^"]*&amp;(#\d+|amp|quot|lt|gt);/.test(h)) err(f, "a table column name is escaped twice (phone readers see code like &#39;)");
  const title = h.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title) err(f, "missing <title>"); else if (title.length > 70 && u !== "/") warn(f, `title is ${title.length} chars (Google shows ~60)`);
  const desc = h.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const noindex = /name="robots" content="noindex/.test(h);
  if (!desc) err(f, "missing meta description"); else if (!noindex && (desc.length < 70 || desc.length > 175)) warn(f, `meta description is ${desc.length} chars (aim 120–160)`);
  if (!/<link rel="canonical" href="https?:\/\/[^"]+"/.test(h)) err(f, "missing absolute canonical");
  for (const p of ["og:title", "og:description", "og:url", "og:image", "og:type"]) if (!h.includes(`property="${p}"`)) err(f, `missing ${p}`);
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) err(f, `${h1} <h1> elements (need exactly 1)`);
  let last = 1;
  for (const m of h.replace(/<footer[\s\S]*<\/footer>/, "").matchAll(/<h([1-6])[\s>]/g)) { const lv = +m[1]; if (lv > last + 1) warn(f, `heading jumps from h${last} to h${lv}`); last = lv; }
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { err(f, "invalid JSON-LD"); } }
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/\balt="/.test(m[0])) err(f, "image without alt attribute");
  if (!h.includes("not affiliated with")) err(f, "missing unofficial / not-affiliated disclaimer");
  if (!/<html lang="/.test(h)) err(f, "missing <html lang>");
  if (!h.includes('name="viewport"')) err(f, "missing viewport meta");
  for (const m of h.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1];
    if (/^(https?:|mailto:|data:)/.test(href)) continue;
    links++;
    const [p, hash] = href.split("?")[0].split("#");
    const target = p === "" ? u : p;
    if (target.startsWith("/assets/") || target.endsWith(".xml") || target.endsWith(".json") || target.endsWith(".svg")) {
      if (!fs.existsSync(path.join(DIST, target))) err(f, `broken asset link ${href}`);
      continue;
    }
    if (!target.startsWith("/")) { err(f, `relative link in production build: ${href}`); continue; }
    if (!pages.has(target)) { err(f, `broken link ${href}`); continue; }
    if (hash && !ids.get(target).has(hash)) err(f, `broken anchor ${href}`);
  }
}

// sitemap: every indexable page and nothing else
const sm = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
const smUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(cfg.url.replace(/\/$/, ""), ""));
for (const s of smUrls) { if (!pages.has(s)) err("sitemap.xml", `lists missing page ${s}`); else if (/name="robots" content="noindex/.test(pages.get(s))) err("sitemap.xml", `lists noindex page ${s}`); }
for (const [u, h] of pages) if (!/noindex/.test(h) && !u.endsWith(".html") && !smUrls.includes(u)) err("sitemap.xml", `indexable page missing: ${u}`);
if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(sm)) err("sitemap.xml", "no lastmod dates");

const robots = fs.readFileSync(path.join(DIST, "robots.txt"), "utf8");
if (!robots.includes(`Sitemap: ${cfg.url.replace(/\/$/, "")}/sitemap.xml`)) err("robots.txt", "missing sitemap line");
if (/Disallow: \/\s*$/m.test(robots)) err("robots.txt", "blocks the whole site");

// unpublished content must not leak
const now = process.env.BUILD_DATE ? new Date(process.env.BUILD_DATE) : new Date();
for (const a of loadArticles()) {
  const built = pages.has(a.url);
  if (isLive(a, now) && !built) err(a.file, "live article was not built");
  if (isLive(a, now) && !a.answer) warn(a.file, "no quick answer (front matter `answer`): answer engines quote this first");
  if (!isLive(a, now) && built) err(a.file, `not-live article (${a.status}) was published`);
}
// Thin and duplicate guides (npm run thin): a new page that is thin fails the build (merge it into the closest page
// or deepen it first); older thin pages are warnings until the nightly run merges or deepens them. Two live pages
// aimed at the same search compete with each other, so that fails too.
const THIN_FROM = "2026-12-21";
const thinR = thinReport(now);
const byslug = new Map(loadArticles().map((a) => [a.slug, a]));
for (const p of thinR.pages.filter((p) => p.level === "thin")) {
  const a = byslug.get(p.slug);
  const msg = `thin page: ${p.words} words of its own, ${p.rows} table rows → ${p.action} (${p.why})`;
  if ((a.publishDate || "") >= THIN_FROM) err(a.file, msg); else warn(a.file, msg);
}
for (const o of thinR.overlaps.filter((o) => o.sameQuery)) err(byslug.get(o.a).file, `same target search as ${o.b}: merge them or give one a different search`);
const idx = JSON.parse(fs.readFileSync(path.join(DIST, "search-index.json"), "utf8"));
for (const e of idx) if (!pages.has(e.u.split("#")[0])) err("search-index.json", `points to missing page ${e.u}`);

// fan theories (data/theories.json): every item needs a stable id, the fields the page shows, and a real source
{
  const th = JSON.parse(fs.readFileSync(path.join(ROOT, "data/theories.json"), "utf8"));
  const seen = new Set();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(th.updated || "")) err("data/theories.json", "`updated` must be a YYYY-MM-DD date");
  for (const t of th.items) {
    const f = `data/theories.json (${t.id || "no id"})`;
    if (!/^[a-z0-9-]{3,60}$/.test(t.id || "")) err(f, "id must be 3–60 lowercase letters, digits or hyphens");
    if (seen.has(t.id)) err(f, "duplicate id"); seen.add(t.id);
    for (const k of ["title", "summary"]) if (!t[k] || typeof t[k] !== "string") err(f, `missing ${k}`);
    if (!["open", "likely", "long-shot", "confirmed", "debunked"].includes(t.status)) err(f, `bad status "${t.status}"`);
    if (!["rising", "steady", "cooling"].includes(t.trend)) err(f, `bad trend "${t.trend}"`);
    for (const k of ["for", "against"]) if (!Array.isArray(t[k]) || !t[k].length) err(f, `needs at least one "${k}" point`);
    if (!Array.isArray(t.sources) || !t.sources.length || t.sources.some((s) => !/^https:\/\//.test(s.url || "") || !s.publisher)) err(f, "needs at least one source with an https url and a publisher");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t.updated || "")) err(f, "`updated` must be a YYYY-MM-DD date");
    if (t.image) {
      const [kind, name] = t.image.startsWith("region-") ? ["regions", t.image.slice(7)] : t.image.startsWith("char-") ? ["characters", t.image.slice(5)] : ["art", t.image];
      if (!fs.existsSync(path.join(ROOT, `assets/official/${kind}/${name}.jpg`)) && !fs.existsSync(path.join(ROOT, `assets/ours/art/${t.image}.jpg`))) err(f, `image "${t.image}" not found (see the list in docs/THEORIES.md)`);
      if (!t.imageAlt) err(f, "image needs imageAlt (describe what's in the picture)");
    } else warn(f, "no image: add one from the list in docs/THEORIES.md");
    const retired = JSON.parse(fs.readFileSync(path.join(ROOT, "data/retired.json"), "utf8")).items.map((x) => x.slug);
    for (const r of t.related || []) if (!retired.includes(r) && !loadArticles().some((a) => a.slug === r)) err(f, `related article "${r}" does not exist`);
  }
  if (th.items.length && !pages.has("/theories/")) err("theories", "/theories/ page was not built");
}
if (!/<rss/.test(fs.readFileSync(path.join(DIST, "feed.xml"), "utf8"))) err("feed.xml", "not an RSS feed");
for (const f of ["llms.txt", "llms-full.txt"]) if (!fs.existsSync(path.join(DIST, f))) err(f, "missing");
if (cfg.indexNowKey && fs.readFileSync(path.join(DIST, `${cfg.indexNowKey}.txt`), "utf8") !== cfg.indexNowKey) err("indexnow", "key file missing or wrong");
for (const bot of ["OAI-SearchBot", "Bingbot", "Googlebot", "PerplexityBot"]) if (!robots.includes(`User-agent: ${bot}`)) err("robots.txt", `${bot} not explicitly allowed`);

// secrets in the public output
for (const f of files) {
  if (!/\.(html|js|json|css|xml|txt)$/.test(f)) continue;
  const t = fs.readFileSync(f, "utf8");
  if (/sk-ant-[a-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,}|ghp_[0-9A-Za-z]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY/.test(t)) err(path.relative(DIST, f), "looks like a secret/API key in public output");
}

// 100% page tracker: each total must match the checklist rows really on that page
{
  const at = (u) => path.join(ROOT, "dist", u, "index.html"), hub = at("/guides/gta-6-100-percent-completion/");
  const items = fs.existsSync(hub) ? [...fs.readFileSync(hub, "utf8").matchAll(/<li data-page="([^"]+)" data-tables="([^"]+)" data-total="(\d+)">/g)] : [];
  if (!items.length) err("100% page", "progress tracker is missing");
  for (const [, url, tables, total] of items) {
    const lists = [...fs.readFileSync(at(url), "utf8").matchAll(/<div class="table-wrap[^"]*\bchecklist\b[^"]*"[\s\S]*?<\/table>/g)].map((m) => ((m[0].match(/<tbody>[\s\S]*/) || [""])[0].match(/<tr>/g) || []).length);
    const n = tables.split(",").reduce((s, i) => s + (lists[i] || 0), 0);
    if (n !== +total) err("100% page", `tracker says ${total} for ${url} but its checklists have ${n} rows`);
  }
}
console.log(`Checked ${pages.size} pages, ${links} internal links, ${smUrls.length} sitemap URLs, ${idx.length} search entries.`);
if (warns.length) { console.log(`\n${warns.length} warning(s):`); for (const w of warns) console.log("  ! " + w); }
if (errors.length) { console.log(`\n${errors.length} error(s):`); for (const e of errors) console.log("  ✗ " + e); process.exit(1); }
console.log("\nAll static checks passed.");
