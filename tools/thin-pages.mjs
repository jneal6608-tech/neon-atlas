#!/usr/bin/env node
// Thin and overlapping pages: what to merge, retire or deepen before an ad reviewer (or Google) sees a thin guide.
//   npm run thin                 report every live page that is thin or overlaps another, with what to do
//   npm run thin -- --json       the same as JSON (the nightly run reads this)
// A page is measured on what a reader gets from it, not on boilerplate: the words in its own Markdown (prose and
// tables, not FAQs, which repeat the page). A page with a full table (15+ rows) or an interactive part of our own
// (quiz, our own video) is judged on that instead.
// Overlap is the share of topic words two pages have in common (title, target search, headings), ignoring "GTA 6".
// It is a lead for a human or the nightly writer to read, never an automatic merge.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, readJSON, loadArticles, isLive, wordCount } from "../src/content.mjs";

export const FLOOR = 700; // below this a guide is thin: merge it, retire it or deepen it
export const TARGET = 1000; // below this a guide is worth a look
export const FULL_TABLE = 15; // rows of a findable-items table that make a short page a real list
const STOP = new Set("gta 6 vi grand theft auto the a an and or of in on to for how where what is are can you your do does with from best all every our guide guides explained list full complete get find use".split(" "));
const OWN_MEDIA = /\{\{(ourvideo|quiz|characters|map)\b|assets\/ours\//;

const topicWords = (a) => {
  const heads = (a.body.match(/^##+ .+$/gm) || []).join(" ");
  const txt = `${a.title} ${a.targetQuery} ${a.slug.replace(/-/g, " ")} ${heads}`.toLowerCase().replace(/[^a-z0-9 ]+/g, " ");
  return new Set(txt.split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(ies)$/, "y").replace(/s$/, "")));
};
const coreWords = (a) => new Set(`${a.title} ${a.targetQuery}`.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(ies)$/, "y").replace(/s$/, "")));
const jaccard = (x, y) => { let n = 0; for (const w of x) if (y.has(w)) n++; return n / (x.size + y.size - n || 1); };

export function measure(a) {
  const words = wordCount(a.body.split("\n").filter((l) => !/^\{\{/.test(l)).join("\n"));
  const rows = a.body.split("\n").filter((l) => /^\|/.test(l) && !/^\|\s*:?-{3}/.test(l)).length;
  const ownMedia = OWN_MEDIA.test(a.body) || fs.existsSync(path.join(ROOT, `assets/ours/art/${a.slug}.jpg`));
  const interactive = /\{\{(ourvideo|quiz|characters)\b/.test(a.body);
  return { words, rows, ownMedia, interactive };
}

export function thinReport(now = new Date()) {
  const live = loadArticles().filter((a) => isLive(a, now));
  let gsc = {};
  try { gsc = Object.fromEntries(readJSON("data/gsc/latest.json").pages.map((p) => [new URL(p.page).pathname.replace(/\/$/, "").split("/").pop(), p])); } catch {}
  const info = live.map((a) => ({ a, ...measure(a), topic: topicWords(a), core: coreWords(a), imp: gsc[a.slug]?.impressions || 0, clicks: gsc[a.slug]?.clicks || 0 }));
  // overlapping pairs: same topic words (whole page) or the same core search words
  const pairs = [];
  for (let i = 0; i < info.length; i++) for (let j = i + 1; j < info.length; j++) {
    const x = info[i], y = info[j];
    const t = jaccard(x.topic, y.topic), c = jaccard(x.core, y.core);
    const sameQuery = x.a.targetQuery && x.a.targetQuery.toLowerCase() === y.a.targetQuery.toLowerCase();
    if (sameQuery || t >= 0.34 || c >= 0.5) pairs.push({ x, y, score: Math.max(t, c, sameQuery ? 1 : 0), sameQuery });
  }
  pairs.sort((p, q) => q.score - p.score);
  const bestPartner = (x) => {
    let best = null;
    for (const y of info) if (y !== x) {
      // pages we already link as related, or in the same section, are the natural homes for a merge
      const linked = (x.a.related || []).includes(y.a.slug) || (y.a.related || []).includes(x.a.slug);
      const s = Math.max(jaccard(x.topic, y.topic) * 0.8, jaccard(x.core, y.core)) + (linked ? 0.12 : 0) + (x.a.category === y.a.category ? 0.03 : 0);
      if (!best || s > best.s) best = { y, s };
    }
    return best;
  };
  const pages = [];
  for (const x of info) {
    const thin = x.words < FLOOR && x.rows < FULL_TABLE && !x.interactive;
    const watch = !thin && x.words < TARGET && x.rows < FULL_TABLE && !x.interactive;
    if (!thin && !watch) continue;
    const p = bestPartner(x);
    let action, why;
    if (p && p.s >= 0.25 && x.imp < 500) {
      const into = p.y.imp >= x.imp ? p.y : x;
      action = into === x ? "deepen (it is the stronger of the pair)" : `merge into ${p.y.a.slug}`;
      why = `${Math.round(p.s * 100)}% topic overlap with ${p.y.a.slug} (${p.y.imp} impressions vs ${x.imp})`;
    } else if (x.imp >= 500) { action = "deepen"; why = `${x.imp} impressions: people search for it, so it earns its own page`; }
    else if (x.imp < 30 && p && p.s >= 0.15) { action = `merge into ${p.y.a.slug}`; why = `almost no searches (${x.imp} impressions) and its closest page is ${p.y.a.slug} (${Math.round(p.s * 100)}% overlap)`; }
    else { action = "deepen"; why = `no close page to merge into (closest: ${p?.y.a.slug || "none"}, ${Math.round((p?.s || 0) * 100)}%)`; }
    pages.push({ slug: x.a.slug, file: x.a.file, category: x.a.category, words: x.words, rows: x.rows, level: thin ? "thin" : "watch", impressions: x.imp, clicks: x.clicks, ownMedia: x.ownMedia, action, why });
  }
  pages.sort((p, q) => (p.level === q.level ? p.words - q.words : p.level === "thin" ? -1 : 1));
  return {
    floor: FLOOR, target: TARGET, live: live.length,
    pages,
    overlaps: pairs.slice(0, 25).map((p) => ({ a: p.x.a.slug, b: p.y.a.slug, overlap: Math.round(p.score * 100), sameQuery: p.sameQuery, aWords: p.x.words, bWords: p.y.words, aImp: p.x.imp, bImp: p.y.imp })),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = thinReport();
  if (process.argv.includes("--json")) { console.log(JSON.stringify(r, null, 1)); process.exit(0); }
  const thin = r.pages.filter((p) => p.level === "thin"), watch = r.pages.filter((p) => p.level === "watch");
  console.log(`Thin pages (under ${r.floor} words of their own, no full table or own interactive part): ${thin.length} of ${r.live} live pages`);
  for (const p of thin) console.log(`  ${p.slug}: ${p.words} words, ${p.rows} table rows, ${p.impressions} impressions → ${p.action} (${p.why})`);
  console.log(`\nWorth a look (under ${r.target} words, no full table or own interactive part): ${watch.length}`);
  for (const p of watch) console.log(`  ${p.slug}: ${p.words} words, ${p.rows} table rows, ${p.impressions} impressions → ${p.action} (${p.why})`);
  console.log(`\nOverlapping pages (possible duplicates or cannibalising searches):`);
  for (const o of r.overlaps) console.log(`  ${o.overlap}%${o.sameQuery ? " SAME SEARCH" : ""}: ${o.a} (${o.aWords}w, ${o.aImp} imp) ↔ ${o.b} (${o.bWords}w, ${o.bImp} imp)`);
}
