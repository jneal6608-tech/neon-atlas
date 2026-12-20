#!/usr/bin/env node
// Today's pages to request in Google Search Console (URL Inspection → Request indexing; Google allows ~10 a day).
//   npm run index-today            (builds first, so the list reflects the latest content)
//   TODAY=2026-12-21 npm run index-today   (pretend it's another day, for testing)
// Requesting speeds up Google re-reading new and changed pages; it doesn't change rankings, and re-requesting an
// unchanged page does nothing. So the list is only pages that changed, picked like this:
//   1. new pages first (Google has never seen them),
//   2. then changed pages people already find in Google, most impressions first (their new content matters most),
//   3. then changed pages that don't show in Search Console yet (possibly not indexed).
// Skipped: the home page and section pages (Google re-reads them constantly on its own), policy pages, anything
// retired or noindex (not in the sitemap). A nightly run can change 20+ pages, more than the 10 a day Google allows,
// so pages left over roll forward to the next days (up to 3 days back) instead of being dropped, and a page listed
// on an earlier day isn't listed again unless it changed after that.
import fs from "node:fs";
import path from "node:path";
import { ROOT, readJSON, loadArticles, categories } from "../src/content.mjs";

const LIMIT = 10;
const LOOKBACK = 3; // days a changed page can wait for a free slot
const DAY = 864e5;
const SKIP = /^\/(about|contact|privacy|affiliate-disclosure|editorial-standards|search|404)\/$/;
const sections = new Set(["/", ...categories().map((c) => `/${c.slug}/`)]);

const sm = fs.readFileSync(path.join(ROOT, "dist/sitemap.xml"), "utf8");
const now = process.env.TODAY ? new Date(process.env.TODAY + "T17:00:00Z") : new Date();
const dayOf = (d) => d.toISOString().slice(0, 10);
const pathOf = (u) => new URL(u).pathname;

let gsc = {}, gscInfo = null;
try { const g = readJSON("data/gsc/latest.json"); gscInfo = g; for (const p of g.pages) { const k = new URL(p.page).pathname; gsc[k] = { impressions: (gsc[k]?.impressions || 0) + p.impressions }; } } catch {}
const published = Object.fromEntries(loadArticles().map((a) => [a.url, a.publishDate]));

const pages = [...sm.matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)]
  .map((m) => ({ url: m[1], p: pathOf(m[1]), mod: m[2] ? dayOf(new Date(m[2].length === 10 ? m[2] + "T12:00:00Z" : m[2])) : null }))
  .filter((x) => x.mod && !SKIP.test(x.p) && !sections.has(x.p))
  .map((x) => ({ ...x, isNew: published[x.p] && published[x.p] === x.mod, imp: gsc[x.p]?.impressions || 0 }));

const order = (a, b) => (b.isNew - a.isNew) || ((b.imp > 0) - (a.imp > 0)) || (b.imp - a.imp) || (b.mod < a.mod ? -1 : 1);
// Replay the last few days so leftovers roll forward and nothing is listed twice for the same change.
const listed = new Map(); // path -> the lastmod it was listed for
let today = [];
// Replaying two weeks makes every day's answer the same no matter which day you run it on.
for (let k = 13; k >= 0; k--) {
  const day = dayOf(new Date(now - k * DAY));
  const from = dayOf(new Date(now - (k + LOOKBACK) * DAY));
  const pool = pages.filter((x) => x.mod <= day && x.mod > from && listed.get(x.p) !== x.mod).sort(order).slice(0, LIMIT);
  for (const x of pool) listed.set(x.p, x.mod);
  if (k === 0) today = pool;
}
const why = (x) => x.isNew ? "new page" : x.imp ? `updated ${x.mod}, ${x.imp.toLocaleString("en-US")} impressions` : `updated ${x.mod}, not showing in Search Console yet`;
const waiting = pages.filter((x) => x.mod > dayOf(new Date(now - LOOKBACK * DAY)) && listed.get(x.p) !== x.mod).length;

console.log(`Google indexing requests for ${dayOf(now)}: ${today.length} page${today.length === 1 ? "" : "s"}`);
console.log(today.length ? "New pages first, then updated pages people already find in Google. Unchanged pages are left out on purpose: requesting them does nothing." : "Nothing new or changed is waiting, so there's nothing to request today.");
if (waiting) console.log(`${waiting} more changed page${waiting === 1 ? " is" : "s are"} waiting and will come up in the next days.`);
console.log("");
if (today.length) {
  console.log("Search Console → paste each URL into the search bar at the top → Request indexing:\n");
  today.forEach((x, i) => console.log(`${i + 1}. ${x.url}   (${why(x)})`));
}

// Sunday (New York time): ask for fresh Search Console data, which the nightly run plans from.
const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long" }).format(now);
if (weekday === "Sunday" || process.env.FORCE_SUNDAY) {
  const age = gscInfo?.importedAt ? Math.round((now - new Date(gscInfo.importedAt + "T12:00:00Z")) / DAY) : null;
  console.log(`\nIT'S SUNDAY: please send fresh Search Console data.${age !== null ? ` The last export is ${age} day${age === 1 ? "" : "s"} old (${gscInfo.range || gscInfo.importedAt}).` : ""}`);
  console.log("1. Open search.google.com/search-console and pick neonatlasguide.com.");
  console.log("2. Click Performance → Search results, set the date to \"Last 28 days\".");
  console.log("3. Click Export (top right) → Download ZIP.");
  console.log("4. Send the zip in the Neon Atlas chat with Claude.");
}
console.log("\nBing updates automatically (IndexNow), so there's nothing to do there.");
