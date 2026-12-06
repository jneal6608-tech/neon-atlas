#!/usr/bin/env node
// Reads a public web page (a guide, news story or forum thread) and prints its readable text: title, headings,
// paragraphs, list items and table rows. For RESEARCH and fact-checking only: write our own words, never copy.
//
//   node tools/read-page.mjs <url> [<url>...] [--max 20000] [--out dir] [--find "word|other"]
//
// - Plain fetch first; if that's blocked, empty or drawn by JavaScript, it opens the page in a headless browser.
// - Respects robots.txt (skips pages the site asks bots not to read) and waits 1.5 s between pages on one site.
// - --find prints only the lines (and table rows) matching a pattern, to check one number or place quickly.
// - Only hosts on the cloud environment's network list are reachable (Settings → environment → Allowed domains).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

// Node's built-in fetch ignores HTTPS_PROXY unless NODE_USE_ENV_PROXY=1 (Node >= 22.21): re-run with it set, so
// pages go through the environment's proxy like curl and the browser do.
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" } });
  process.exit(r.status ?? 1);
}

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf("--" + n); return i > -1 ? args[i + 1] : d; };
const urls = args.filter((a, i) => /^https?:\/\//.test(a) && !["--out", "--max", "--find"].includes(args[i - 1]));
const MAX = Number(opt("max", 20000));
const OUT = opt("out");
const FIND = opt("find") ? new RegExp(opt("find"), "i") : null;
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
if (!urls.length) { console.error("usage: node tools/read-page.mjs <url> [...] [--max N] [--out dir] [--find pattern]"); process.exit(1); }

// ---- robots.txt (rules for "*") ----
const robotsCache = new Map();
async function allowed(u) {
  const { origin, pathname } = new URL(u);
  if (!robotsCache.has(origin)) {
    let rules = [];
    try {
      const r = await fetch(origin + "/robots.txt", { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) });
      if (r.ok) {
        let mine = false;
        for (const line of (await r.text()).split("\n")) {
          const [k, ...v] = line.split(":"); const key = k.trim().toLowerCase(), val = v.join(":").trim();
          if (key === "user-agent") mine = val === "*";
          else if (mine && (key === "disallow" || key === "allow") && val) rules.push({ allow: key === "allow", p: val });
        }
      }
    } catch { /* no robots.txt reachable: treat as allowed */ }
    robotsCache.set(origin, rules);
  }
  const match = (p) => { const re = new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$")); return re.test(pathname); };
  const hits = robotsCache.get(origin).filter((r) => match(r.p)).sort((a, b) => b.p.length - a.p.length);
  return !hits.length || hits[0].allow;
}

// ---- readable text from a DOM (runs inside the browser) ----
function readable() {
  const drop = "script,style,noscript,svg,iframe,form,button,nav,footer,header,aside,[role=navigation],[aria-hidden=true],.ad,.ads,.advert,.related,.comments,#comments,.newsletter,.share,.social";
  const root = document.querySelector("article, main, [role=main], .entry-content, .post-content, .article-body, #content") || document.body;
  const clone = root.cloneNode(true);
  clone.querySelectorAll(drop).forEach((n) => n.remove());
  const out = [];
  const clean = (s) => s.replace(/\s+/g, " ").trim();
  clone.querySelectorAll("h1,h2,h3,h4,p,li,tr,dt,dd,figcaption,blockquote").forEach((el) => {
    if (el.closest("tr") && el.tagName !== "TR") return;
    if (el.tagName === "LI" && el.querySelector("p,li")) return;
    let t;
    if (el.tagName === "TR") t = "| " + [...el.children].map((c) => clean(c.textContent)).join(" | ") + " |";
    else t = clean(el.textContent);
    if (!t || t.length < 2) return;
    out.push(/^H[1-4]$/.test(el.tagName) ? "#".repeat(Number(el.tagName[1])) + " " + t : t);
  });
  const dates = [...document.querySelectorAll("time[datetime], meta[property='article:modified_time'], meta[property='article:published_time']")].map((n) => n.getAttribute("datetime") || n.getAttribute("content")).filter(Boolean);
  return { title: document.title, dates: [...new Set(dates)].slice(0, 3), lines: [...new Set(out)] };
}

let browser = null;
async function getBrowser() {
  if (!browser) { const { chromium } = await import("./pw.mjs"); browser = await chromium.launch(); }
  return browser;
}
async function viaBrowser(u, html) {
  const page = await (await getBrowser()).newPage({ userAgent: UA });
  try {
    if (html) { // parse the fetched HTML without loading anything else
      await page.route("**/*", (r) => r.abort());
      await page.setContent(html, { waitUntil: "domcontentloaded" });
    } else {
      const r = await page.goto(u, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForLoadState("networkidle", { timeout: 12000 }).catch(() => {});
      if (r && r.status() >= 400) throw new Error(`HTTP ${r.status()}`);
    }
    return await page.evaluate(readable);
  } finally { await page.close(); }
}

const lastHit = new Map();
let failed = 0;
for (const u of urls) {
  const host = new URL(u).host;
  const wait = 1500 - (Date.now() - (lastHit.get(host) || 0));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastHit.set(host, Date.now());
  let res, how = "fetch";
  try {
    if (!(await allowed(u))) throw new Error("robots.txt asks bots not to read this page; use another source");
    let html = null;
    try {
      const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(30000) });
      if (r.ok) html = await r.text();
    } catch { /* blocked or unreachable by plain fetch: the browser below tries next */ }
    if (html) res = await viaBrowser(u, html);
    if (!res || res.lines.join(" ").length < 600) { how = "browser"; res = await viaBrowser(u, null); }
  } catch (e) {
    failed++;
    const hint = /ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|ENOTFOUND/.test(e.message) ? " (the host may need adding to the environment's Allowed domains)" : /HTTP 40[13]/.test(e.message) ? " (the site turned away automated readers; use another source)" : "";
    console.log(`=== ${u}\nFAILED: ${e.message.split("\n")[0]}${hint}\n`);
    continue;
  }
  let lines = res.lines;
  if (FIND) lines = lines.filter((l) => FIND.test(l) || /^#/.test(l));
  let text = lines.join("\n");
  if (text.length > MAX) text = text.slice(0, MAX) + `\n[... cut at ${MAX} characters; use --max or --find]`;
  const block = `=== ${u}\nTitle: ${res.title}${res.dates.length ? `\nDates: ${res.dates.join(", ")}` : ""}\nRead via: ${how} · ${new Date().toISOString().slice(0, 10)}\n\n${text}\n`;
  if (OUT) {
    fs.mkdirSync(OUT, { recursive: true });
    const f = path.join(OUT, (host + new URL(u).pathname).replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 120) + ".txt");
    fs.writeFileSync(f, block);
    console.log(`saved ${f} (${lines.length} lines)`);
  } else console.log(block);
}
if (browser) await browser.close();
process.exit(failed === urls.length ? 1 : 0);
