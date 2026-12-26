// Builds the whole site into dist/. Usage: node src/build.mjs   (PREVIEW=1 writes explicit index.html links
// so the output also works from a file server that has no directory indexes.)
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { Marked } from "marked";
import {
  ROOT, config, categories, loadArticles, loadPages, isLive, isScheduled, readJSON,
  CONFIDENCE, SOURCE_TYPES, sourceKind, wordCount, slugify,
} from "./content.mjs";

const PREVIEW = process.env.PREVIEW === "1";
const NOW = process.env.BUILD_DATE ? new Date(process.env.BUILD_DATE) : new Date();
const DIST = path.join(ROOT, "dist");
const cfg = config();
const CATS = categories();
const catBy = Object.fromEntries(CATS.map((c) => [c.slug, c]));
const ALL = loadArticles();
const LIVE = ALL.filter((a) => isLive(a, NOW)).sort((a, b) => b.updated.localeCompare(a.updated));
const liveBy = Object.fromEntries(LIVE.map((a) => [a.slug, a]));
// Retired pages (data/retired.json): old article: links point at the replacement, and _redirects sends the old address there.
const RETIRED = readJSON("data/retired.json").items;
for (const r of RETIRED) if (!liveBy[r.slug] && liveBy[r.to]) liveBy[r.slug] = liveBy[r.to];
const PAGES = loadPages();
const warnings = [];

// ---------- helpers ----------
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
// Image lookup. Rule: real GTA VI pictures only, never generated art. An official Rockstar image (assets/official/art,
// from data/official-art.json via tools/import-official.mjs, or the official region/character pictures) wins; otherwise
// our own gameplay screenshot (assets/ours/art/<name>.jpg). No picture means no image, never an illustration.
// Our own screenshot (assets/ours/art) wins when we have one, so covers show real gameplay and the site looks less
// repetitive; official Rockstar art fills in where we don't.
const ART = (name) => (fs.existsSync(path.join(ROOT, `assets/ours/art/${name}.jpg`)) ? `/assets/ours/art/${name}.jpg` : null)
  || (fs.existsSync(path.join(ROOT, `assets/official/art/${name}.jpg`)) ? `/assets/official/art/${name}.jpg` : null)
  || (name.startsWith("region-") && OFFICIAL("regions", name.slice(7))) || (name.startsWith("char-") && OFFICIAL("characters", name.slice(5)));
const IS_OFFICIAL = (p) => !!p && p.startsWith("/assets/official/");
const IS_OURS = (p) => !!p && p.startsWith("/assets/ours/");
const fmtDateTime = (iso) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York", timeZoneName: "short" });
// The exact-time stamp (updatedAt, set by `npm run ship`) wins only when it is not older than the plain `updated`
// date: nightly edits bump `updated` without restamping, and an old updatedAt then showed a stale date to readers,
// in dateModified and in the sitemap's lastmod.
const modOf = (a) => (a.updatedAt && String(a.updatedAt).slice(0, 10) >= String(a.updated) ? a.updatedAt : a.updated);
const fmtMod = (a) => (modOf(a) === a.updatedAt ? fmtDateTime(a.updatedAt) : fmtDate(a.updated));
const LIVEFEED = (() => { try { return readJSON("data/live.json").entries.slice().sort((x, y) => String(y.time).localeCompare(String(x.time))); } catch { return []; } })();
const LIVE_URL = "/news/gta-6-launch-live/";
const THEORIES_URL = "/theories/";
const THEORIES_DATA = (() => { try { return readJSON("data/theories.json"); } catch { return { updated: "", items: [] }; } })();
// Paused (data/theories.json "paused"): no theories anywhere on the site, so nobody (the owner included) gets story
// ideas before finishing the game. The data stays in the file; /theories/ shows a short "paused" note so old links work.
const THEORIES_PAUSED = Boolean(THEORIES_DATA.paused);
const THEORIES = THEORIES_PAUSED ? { ...THEORIES_DATA, items: [] } : THEORIES_DATA;
// When the site last changed, shown on the home page ("Last updated ..."). It moves on its own whenever the site is
// updated: the newest commit that changed content/, data/ or assets/ (not the daily rebuild nudge or the official-page
// watcher's snapshot, which change nothing a reader sees), or the newest date in the content itself, whichever is later.
// SITE_UPDATED=<ISO date> overrides it (for tests).
const SITE_UPDATED = (() => {
  if (process.env.SITE_UPDATED) return process.env.SITE_UPDATED;
  let lastCommit = null;
  try {
    lastCommit = execFileSync("git", ["log", "-1", "--format=%cI", "--", "content", "data", "assets",
      ":(exclude)data/watch-state.json", ":(exclude)data/daily-build.txt"],
    { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || null;
  } catch { /* not a git checkout: fall back to the dates in the content */ }
  const stamp = (d) => (String(d).length > 10 ? Date.parse(d) : Date.parse(d + "T12:00:00Z"));
  const dates = [lastCommit, LIVEFEED[0]?.time, THEORIES.updated, ...LIVE.map((a) => modOf(a))]
    .filter((d) => d && !Number.isNaN(stamp(d)) && stamp(d) <= NOW.getTime() + 60_000);
  return dates.sort((a, b) => stamp(b) - stamp(a))[0] || null;
})();
const THEORY_STATUS = {
  open: ["Open", "Unproven either way."],
  likely: ["Looking likely", "The evidence is stacking up, but Rockstar hasn't confirmed it."],
  "long-shot": ["Long shot", "Fun to think about, but the evidence is thin."],
  confirmed: ["Confirmed", "Rockstar or the game has proven it true."],
  debunked: ["Debunked", "Rockstar or the game has proven it false."],
};
const THEORY_TREND = { rising: "Trending", steady: "", cooling: "Cooling off" };
const fmtLiveTime = (t) => (String(t).length > 10 ? fmtDateTime(t) : fmtDate(t));
const OFFICIAL = (kind, slug) => (fs.existsSync(path.join(ROOT, `assets/official/${kind}/${slug}.jpg`)) ? `/assets/official/${kind}/${slug}.jpg` : null);
// Cache-busting: /assets/* is cached for a week, so CSS and JS are linked with a fingerprint of their contents.
// Any change gets a new URL that browsers and Cloudflare must fetch; unchanged files stay cached.
const ver = (p) => crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, p))).digest("hex").slice(0, 10);
const ASSET_V = { css: ver("assets/styles.css"), js: ver("assets/site.js") };
const abs = (p) => cfg.url.replace(/\/$/, "") + p;
// Pixel size of one of our JPEG or PNG files, read from its header (null for anything else).
function imageSize(src) {
  const file = path.join(ROOT, src.replace(/^\//, ""));
  if (/^https?:/.test(src) || !fs.existsSync(file)) return null;
  const b = fs.readFileSync(file);
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < b.length && b[i] === 0xff;) {
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}
const fmtDate = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

// Links: root-relative in production; relative with explicit index.html in preview builds.
function linker(fromUrl) {
  return (to) => {
    if (/^(https?:|mailto:|#)/.test(to)) return to;
    if (!PREVIEW) return to;
    const [p, hash = ""] = to.split("#");
    const fromDir = fromUrl.endsWith("/") ? fromUrl : path.posix.dirname(fromUrl) + "/";
    let rel = path.posix.relative(fromDir, p.endsWith("/") ? p + "index.html" : p);
    if (!rel) rel = "index.html";
    return rel + (hash ? "#" + hash : "");
  };
}

// Typographer's quotes: straight " and ' in visible text become curly quotes and apostrophes. Tags, attributes,
// <script>, <style>, <code>, <pre> and form fields are left untouched, so links, JSON-LD and code are unaffected.
function smartQuotes(html) {
  let skip = 0, prev = " ";
  return html.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith("<")) {
      const m = part.match(/^<(\/?)(script|style|code|pre|textarea|title)\b/i);
      if (m) skip += m[1] ? -1 : 1;
      if (/^<\/?(p|li|h[1-6]|td|th|div|section|figcaption|summary|br|dt|dd|blockquote)\b/i.test(part)) prev = " ";
      return part;
    }
    if (skip > 0 || !part) return part;
    const out = part.replace(/&quot;|&#39;|"|'/g, (q, i, str) => {
      const before = i === 0 ? prev : decode(str.slice(Math.max(0, i - 6), i)).slice(-1) || prev;
      const open = /[\s(\[{\u2014\u2013\/-]/.test(before) || before === "";
      return q === '"' || q === "&quot;" ? (open ? "\u201c" : "\u201d") : (open ? "\u2018" : "\u2019");
    });
    prev = decode(part).slice(-1);
    return out;
  }).join("");
}

function write(urlPath, html) {
  const file = urlPath.endsWith("/") ? path.join(DIST, urlPath, "index.html") : path.join(DIST, urlPath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, file.endsWith(".html") ? smartQuotes(html) : html);
}

// ---------- markdown ----------
// Supports: internal links as [text](article:slug), callouts as "> [!CONFIRMED] ..." (CONFIRMED, REPORTED,
// UNCONFIRMED, PREDICTED, NOTE, TIP, WARNING), spoilers as "> [!SPOILER]" (hidden until the reader clicks "View spoiler";
// rule: every story spoiler goes in one), and gives every h2/h3 an id for the table of contents.
function renderMarkdown(md, fromUrl, ctxName) {
  const href = linker(fromUrl);
  const toc = [];
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        if (depth === 1) warnings.push(`${ctxName}: uses an h1 in the body (the title is the only h1)`);
        const plain = decode(text.replace(/<[^>]+>/g, ""));
        const id = slugify(plain);
        if (depth === 2 || depth === 3) toc.push({ depth, id, text: plain });
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
      link({ href: h, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        if (h.startsWith("article:")) {
          const [slug, hash] = h.slice(8).split("#");
          const target = liveBy[slug];
          if (!target) {
            const exists = ALL.find((a) => a.slug === slug);
            if (!exists) warnings.push(`${ctxName}: link to unknown article "${slug}"`);
            return text; // target not published yet: plain text, no broken link
          }
          return `<a href="${esc(href(target.url) + (hash ? "#" + hash : ""))}">${text}</a>`;
        }
        if (h.startsWith("/")) return `<a href="${esc(href(h))}">${text}</a>`;
        const ext = /^https?:/.test(h);
        return `<a href="${esc(h)}"${title ? ` title="${esc(title)}"` : ""}${ext ? ' rel="noopener" class="ext"' : ""}>${text}</a>`;
      },
      image({ href: src, text }) {
        if (!text) warnings.push(`${ctxName}: image without alt text (${src})`);
        const dim = imageSize(src); // width/height reserve the space, so text (and later ads) don't jump as pictures load
        return `<img src="${esc(src)}" alt="${esc(text)}"${dim ? ` width="${dim.w}" height="${dim.h}"` : ""} loading="lazy" decoding="async">`;
      },
    },
  });
  // "<!-- checklist -->" on the line before a table turns it into a "mark as found" checklist (ticks saved in the
  // reader's browser by site.js). Used for collectible and location lists.
  let html = marked.parse(md).replace(/(<!-- checklist -->\s*)?<table>/g, (_, ck) => `<div class="table-wrap${ck ? " checklist" : ""}" tabindex="0" role="region" aria-label="${ck ? "Checklist: tick what you've found" : "Table (scrolls sideways on small screens)"}"><table>`).replace(/<\/table>/g, "</table></div>");
  // Phones: tables with 3+ columns become stacked cards under 640px (styles.css). Each cell gets its column name.
  html = html.replace(/<div class="table-wrap([^"]*)"([^>]*)><table>([\s\S]*?)<\/table>/g, (all, cls, attrs, inner) => {
    const heads = [...((inner.match(/<thead>([\s\S]*?)<\/thead>/) || [])[1] || "").matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
    if (heads.length < 3) return all;
    const nameCol = heads[0] === "#" ? 1 : 0;
    const body = inner.replace(/<tr>([\s\S]*?)<\/tr>/g, (row, cells) => {
      let i = 0;
      // c-num "#", c-name the row's title, c-short a value that fits beside others on one line of the phone card
      return "<tr>" + cells.replace(/<td((?:\s[^>]*)?)>([\s\S]*?)<\/td>/g, (_, at, inside) => {
        const n = i++, text = inside.replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "x").trim();
        const c = n < nameCol ? "c-num" : n === nameCol ? "c-name" : text.length <= 24 ? "c-short" : "c-long";
        return `<td class="${c}" data-label="${(heads[n] || "").replace(/"/g, "&quot;")}"${at}>${inside}</td>`;
      }) + "</tr>";
    });
    return `<div class="table-wrap cards${cls}"${attrs}><table>${body}</table>`;
  });
  // Spoilers: a click-to-reveal box. The text stays in the page (search engines still read it), it's just hidden until opened.
  html = html.replace(/<blockquote>\s*<p>\[!SPOILER\]\s*([\s\S]*?)<\/blockquote>/g, (_, inner) =>
    `<details class="spoiler"><summary><span class="spoiler-btn"><span class="sp-show">View spoiler</span><span class="sp-hide">Hide spoiler</span></span><span class="spoiler-note">Story spoilers inside. Click to reveal.</span></summary><div class="spoiler-body">${/^<\/p>/.test(inner) ? inner.replace(/^<\/p>\s*/, "") : "<p>" + inner}</div></details>`);
  html = html.replace(/<blockquote>\s*<p>\[!(CONFIRMED|REPORTED|UNCONFIRMED|PREDICTED|NOTE|TIP|WARNING)\]\s*/g, (_, t) => {
    const k = t.toLowerCase();
    const label = { confirmed: "Confirmed", reported: "Reported, not yet confirmed", unconfirmed: "Unconfirmed", predicted: "Prediction", note: "Note", tip: "Tip", warning: "Heads up" }[k];
    return `<blockquote class="callout callout-${k}"><p class="callout-label">${label}</p><p>`;
  });
  return { html, toc };
}
// ---------- layout ----------
const NAV = [
  ["Latest", LIVE_URL], ...(THEORIES_PAUSED ? [] : [["Theories", THEORIES_URL]]), ["Guides", "/guides/"], ["Characters", "/characters/"], ["Locations", "/locations/"],
  ["Vehicles", "/vehicles/"], ["Gameplay", "/gameplay/"], ["News", "/news/"], ["FAQ", "/faq/"],
];
const LOGO = `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 2 28 9v14l-12 7L4 23V9z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 8.5 21.5 22h-3l-1.2-3.2h-2.6L13.5 22h-3zm0 5.2-.9 2.7h1.8z" fill="currentColor"/></svg>`;

// Google consent mode: must run before Tag Manager, gtag and AdSense. Visitors in the EEA, UK and Switzerland start with
// analytics and ad cookies off; Google's consent message (AdSense > Privacy & messaging, consent mode turned on there)
// sends the "update" when they choose. No default elsewhere, so other visitors are measured as before.
const CONSENT_REGIONS = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" ");
const CONSENT_DEFAULT = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)},wait_for_update:500});</script>`;
function layout({ url, title, description, body, jsonld = [], ogType = "website", noindex = false, image, imageAlt, bodyClass = "", published, modified, pageTitle }) {
  const href = linker(url);
  const canonical = abs(url);
  const fullTitle = pageTitle || `${title} | ${cfg.name}`;
  const ogImage = abs(image || "/assets/og-default.jpg");
  const ga = cfg.analytics.ga4MeasurementId;
  const gtm = /^GTM-[A-Z0-9]+$/.test(cfg.analytics.gtmContainerId || "") ? cfg.analytics.gtmContainerId : "";
  const ads = cfg.ads.enabled && cfg.ads.adsenseClient;
  const nav = NAV.map(([n, u]) => `<li><a href="${href(u)}"${url.startsWith(u) ? ' aria-current="page"' : ""}>${n}</a></li>`).join("");
  return `<!doctype html>
<html lang="${cfg.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta property="og:site_name" content="${esc(cfg.name)}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt || title)}">
<meta property="og:locale" content="${cfg.locale}">
${published ? `<meta property="article:published_time" content="${published}">\n<meta property="article:modified_time" content="${modified}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImage}">
<meta name="theme-color" content="#12061f">
${cfg.searchConsole.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(cfg.searchConsole.googleSiteVerification)}">` : ""}
<link rel="icon" href="${href("/assets/favicon.svg")}" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(cfg.name)}" href="${href("/feed.xml")}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700;800&display=swap" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700;800&display=swap"></noscript>
<link rel="stylesheet" href="${href("/assets/styles.css")}?v=${ASSET_V.css}">
${url === "/" && ART("home-hero") ? `<link rel="preload" as="image" href="${href(ART("home-hero"))}" fetchpriority="high">` : ""}
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n")}
${gtm || ga || ads ? CONSENT_DEFAULT : ""}
${gtm ? `<!-- Google Tag Manager -->
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');</script>` : ""}
${ga ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(ga)}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${esc(ga)}');</script>` : ""}
${ads ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(cfg.ads.adsenseClient)}" crossorigin="anonymous"></script>` : ""}
</head>
<body class="${bodyClass}">
${gtm ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtm}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>` : ""}
<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"><span></span></div>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${href("/")}" aria-label="${esc(cfg.name)} home">${LOGO}<span class="brand-name">${esc(cfg.name)}</span><span class="brand-tag">Unofficial GTA VI guide</span></a>
    <a class="search-link" href="${href("/search/")}" aria-label="Search the guide"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav"><span class="sr">Menu</span><span class="bars" aria-hidden="true"></span></button>
    <nav id="site-nav" class="site-nav" aria-label="Main"><ul>${nav}</ul></nav>
    <form class="header-search" role="search" action="${href("/search/")}" method="get">
      <label class="sr" for="hq">Search the guide</label>
      <input id="hq" name="q" type="search" placeholder="Search" autocomplete="off">
    </form>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <p class="brand footer-brand">${LOGO}<span class="brand-name">${esc(cfg.name)}</span></p>
      <p class="disclaimer"><strong>Unofficial fan resource.</strong> ${esc(cfg.name)} is an independent guide and is not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. Grand Theft Auto, GTA VI and related names are trademarks of their respective owners. Artwork is original unless credited; official images are © Rockstar Games and used for editorial coverage.</p>
    </div>
    <nav aria-label="Sections"><p class="foot-h">Sections</p><ul>${NAV.map(([n, u]) => `<li><a href="${href(u)}">${n}</a></li>`).join("")}</ul></nav>
    <nav aria-label="About"><p class="foot-h">About</p><ul>
      <li><a href="${href("/about/")}">About us</a></li><li><a href="${href("/editorial-standards/")}">Editorial standards</a></li>
      <li><a href="${href("/contact/")}">Contact &amp; corrections</a></li><li><a href="${href("/privacy/")}">Privacy policy</a></li>
      <li><a href="${href("/affiliate-disclosure/")}">Affiliate disclosure</a></li><li><a href="${href("/feed.xml")}">RSS feed</a></li>
    </ul></nav>
  </div>
  <div class="wrap foot-base"><p>&copy; ${NOW.getUTCFullYear()} ${esc(cfg.name)}. Facts are checked against official sources; see each page for its sources and last-verified date.</p></div>
</footer>
<script src="${href("/assets/site.js")}?v=${ASSET_V.js}" defer></script>
</body>
</html>
`;
}

const badge = (conf) => `<span class="badge badge-${conf}" title="${esc(CONFIDENCE[conf].note)}">${CONFIDENCE[conf].label}</span>`;
const crumbs = (url, items) => {
  const href = linker(url);
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([n, u], i) => i === items.length - 1 ? `<li><span aria-current="page">${esc(n)}</span></li>` : `<li><a href="${href(u)}">${esc(n)}</a></li>`).join("")}</ol></nav>`;
};
const crumbLD = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: abs(u) })) });
const adSlot = (name) => cfg.ads.enabled && cfg.ads.adsenseClient && cfg.ads.slots[name]
  ? `<aside class="ad-slot" aria-label="Advertisement"><p class="ad-label">Advertisement</p><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(cfg.ads.adsenseClient)}" data-ad-slot="${esc(cfg.ads.slots[name])}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></aside>`
  : "";

function card(a, fromUrl) {
  const href = linker(fromUrl);
  const img = ART(`${a.slug}-card`);
  return `<article class="card">${img ? `<img class="card-img" src="${href(img)}" alt="" width="800" height="450" loading="lazy" decoding="async">` : ""}<div class="card-body"><p class="card-meta"><a class="card-cat" href="${href("/" + a.category + "/")}">${esc(catBy[a.category].name)}</a> ${badge(a.confidence)}</p>
<h3><a href="${href(a.url)}">${esc(a.title)}</a></h3><p>${esc(a.description)}</p><p class="card-date">Updated <time datetime="${a.updated}">${fmtDate(a.updated)}</time></p></div></article>`;
}

// Pages a section lists: its own, plus pages from other sections that belong there too (categories.json "extra"). Those keep
// their own address and section.
const catList = (c) => [...LIVE.filter((a) => a.category === c.slug), ...(c.extra || []).map((s) => liveBy[s]).filter(Boolean)];
const liveCard = (fromUrl) => {
  const href = linker(fromUrl), t = LIVEFEED[0].time, img = ART("gta-6-launch-week-everything-confirmed-card");
  return `<article class="card">${img ? `<img class="card-img" src="${href(img)}" alt="" width="800" height="450" loading="lazy" decoding="async">` : ""}<div class="card-body"><p class="card-meta"><a class="card-cat" href="${href("/news/")}">News &amp; Updates</a></p>
<h3><a href="${href(LIVE_URL)}">GTA 6 Latest Updates</a></h3><p>Patches, store stock, server status and new answers as they happen, newest first, each with its time.</p><p class="card-date">Updated <time datetime="${t}">${fmtLiveTime(t)}</time></p></div></article>`;
};

// Fan-theory card: status, the theory, evidence for/against, the community vote (filled in by site.js from /api/votes)
// and where fans are discussing it. compact = homepage strip.
const theoryImg = (t) => (t.image ? ART(`${t.image}-card`) || ART(t.image) : null);
const theoryMeta = (t) => {
  const [statusLabel, statusNote] = THEORY_STATUS[t.status] || THEORY_STATUS.open;
  return `<p class="theory-meta">${badge("theory")} <span class="t-status t-${t.status}" title="${esc(statusNote)}">${statusLabel}</span>${THEORY_TREND[t.trend] ? ` <span class="t-trend t-${t.trend}">${THEORY_TREND[t.trend]}</span>` : ""}${t.spoiler ? ' <span class="t-spoiler">Story spoilers</span>' : ""}</p>`;
};
const theoryVote = (t) => {
  const settled = t.status === "confirmed" || t.status === "debunked";
  return `<div class="vote" data-theory="${esc(t.id)}"${settled ? ' data-settled="true"' : ""}>${settled ? "" : `<p class="vote-q">What do you think?</p><div class="vote-btns"><button type="button" class="vote-btn vote-yes" data-choice="yes" aria-pressed="false">Believe it</button><button type="button" class="vote-btn vote-no" data-choice="no" aria-pressed="false">Doubt it</button></div>`}<div class="vote-bar" hidden><span></span></div><p class="vote-result" role="status" aria-live="polite">${settled ? "Voting is closed." : "No votes yet. Be the first to call it."}</p></div>`;
};
const theoryFigure = (t, fromUrl, cls) => {
  const img = theoryImg(t);
  return img ? `<figure class="${cls}"><img src="${linker(fromUrl)(img)}" alt="${esc(t.imageAlt || "")}" width="800" height="450" loading="lazy" decoding="async">${IS_OFFICIAL(img) ? `<figcaption class="credit">Image: Rockstar Games</figcaption>` : IS_OURS(img) ? `<figcaption class="credit">Screenshot: Neon Atlas</figcaption>` : ""}</figure>` : "";
};

// Full theory card for /theories/: picture, status, the theory, evidence for/against, the community vote
// (filled in by site.js from /api/votes) and where fans are discussing it.
function theoryCard(t, fromUrl) {
  const list = (items) => `<ul>${items.map((x) => `<li>${new Marked().parseInline(esc(x))}</li>`).join("")}</ul>`;
  return `<article class="theory theory-${t.status}" id="${esc(t.id)}">
${theoryFigure(t, fromUrl, "theory-img")}
<div class="theory-body">
${theoryMeta(t)}
<h2 class="theory-title">${esc(t.title)}</h2>
<p class="theory-sum">${esc(t.summary)}</p>
<div class="theory-evidence"><div class="ev ev-for"><p class="ev-h">What fans point to</p>${list(t.for)}</div><div class="ev ev-against"><p class="ev-h">The case against</p>${list(t.against)}</div></div>
${theoryVote(t)}
<p class="theory-src">Where fans are talking about it: ${t.sources.map((s) => `<a href="${esc(s.url)}" rel="noopener" class="ext">${esc(s.publisher)}</a>`).join(", ")} · Updated <time datetime="${esc(t.updated)}">${fmtDate(t.updated)}</time></p>
</div>
</article>`;
}

// Image-led theory "break" mixed into the homepage and into articles as you scroll: picture, the theory, a quick
// vote and a link to the evidence on /theories/.
function theoryFeature(t, fromUrl, H = "h3") {
  const href = linker(fromUrl);
  return `<aside class="theory-feature theory-${t.status}" aria-label="Fan theory: ${esc(t.title)}">
${theoryFigure(t, fromUrl, "tf-img")}
<div class="tf-body">
<p class="tf-kicker">Fan theory break</p>
${theoryMeta(t)}
<${H} class="theory-title"><a href="${href(THEORIES_URL)}#${esc(t.id)}">${esc(t.title)}</a></${H}>
<p class="theory-sum">${esc(t.summary)}</p>
${theoryVote(t)}
<p class="tf-more"><a href="${href(THEORIES_URL)}#${esc(t.id)}">See the evidence for and against →</a></p>
</div>
</aside>`;
}
// Which theory to show inside an article: one tied to that article, else the hottest one.
const THEORY_OPEN = THEORIES.items.filter((t) => t.status !== "debunked");
const theoryFor = (slug) => THEORY_OPEN.find((t) => (t.related || []).includes(slug)) || THEORY_OPEN[0];

// ---------- shortcodes: {{name}} or {{name:arg|label}} on their own line in Markdown ----------
// [picture slug, name, short line, guide slug]: each card links to its own guide.
const REGIONS = [["vice-city", "Vice City", "Robberies, street races, car mods and the best places to sell loot.", "gta-6-vice-city-guide"], ["leonida-keys", "Leonida Keys", "Free boats and seaplanes, fishing, dives and your first shops.", "gta-6-leonida-keys-guide"], ["grassrivers", "Grassrivers", "Airboats, gators, gang camps and free guns in the swamp.", "gta-6-grassrivers-guide"], ["port-gellhorn", "Port Gellhorn", "Sell stolen cars, race, and raise your stats for good.", "gta-6-port-gellhorn-guide"], ["ambrosia", "Ambrosia", "Demolition derby, biker hideouts and a hidden Infernus.", "gta-6-ambrosia-guide"], ["mount-kalaga", "Mount Kalaga", "Hunting, base jumps, fire towers and a ghost.", "gta-6-mount-kalaga-guide"]];
const PEOPLE = [["jason-duval", "Jason Duval", "Playable. Slams, hunting and flying jobs", "gta-6-jason-duval"], ["lucia-caminos", "Lucia Caminos", "Playable. Kicks, chokes and quick feet", "gta-6-lucia-caminos"], ["cal-hampton", "Cal Hampton", "Jason's paranoid friend, sends fishing dares"], ["boobie-ike", "Boobie Ike", "Vice City club and studio owner"], ["dre-quan-priest", "Dre'Quan Priest", "Runs Only Raw Records"], ["real-dimez", "Real Dimez", "Rap duo Bae-Luxe and Roxy"], ["raul-bautista", "Raul Bautista", "Seasoned bank robber"], ["brian-heder", "Brian Heder", "Keys smuggler and one of your first fences"]];
// Quiz results: guides that suit each character (site.js shows them under the result).
const QUIZ_GUIDES = {
  jason: [["gta-6-jason-duval", "Jason guide"], ["gta-6-hunting", "Hunting"], ["gta-6-leonida-keys-guide", "Leonida Keys"]],
  lucia: [["gta-6-lucia-caminos", "Lucia guide"], ["gta-6-shooting-range", "Shooting ranges"], ["gta-6-fighting-weave-tackle", "Fighting moves"]],
  cal: [["gta-6-fishing", "Fishing dares"], ["gta-6-ufo-aliens", "The UFO"], ["gta-6-easter-eggs", "Easter eggs"]],
  boobie: [["gta-6-garages-properties", "Garages to buy"], ["gta-6-how-to-make-money", "Making money"], ["gta-6-vice-city-guide", "Vice City"]],
  dre: [["gta-6-radio-stations", "Radio stations"], ["gta-6-1010-murals", "1010 murals"], ["gta-6-vice-city-guide", "Vice City"]],
  dimez: [["gta-6-photo-studio", "Photo Studio"], ["gta-6-clothes-outfits-haircuts", "Clothes and hair"], ["gta-6-tattoo-studios", "Tattoos"]],
  raul: [["gta-6-bank-vaults-armored-trucks", "Bank vaults"], ["gta-6-smash-n-grab", "Smash 'n' Grabs"], ["gta-6-masks", "Masks"]],
  brian: [["gta-6-boats-jet-skis", "Boats"], ["gta-6-scuba-gear-diving", "Scuba treasure"], ["gta-6-leonida-keys-guide", "Leonida Keys"]],
};
// Home hero box "Recent news" (replaced the launch countdown): the newest posts on the site, whatever they are (guides,
// videos, news). Updates itself: every newly published page goes to the top on the next build.
// Picks live articles that cite our own gameplay as a source, newest first. Updates itself whenever we publish.
// "Newest post" = when the page first went into the site: the git commit that added its file (exact time), falling
// back to its publish date outside a git checkout. A page written ahead as a draft and published later counts from
// its publish time (publishedAt, stamped by tools/ship.mjs). New posts go to the top automatically; later edits don't reshuffle.
const stampOf = (d) => (!d ? 0 : String(d).length > 10 ? Date.parse(d) : Date.parse(d + "T00:00:00Z")) || 0;
const SHALLOW = (() => { try { return execFileSync("git", ["rev-parse", "--is-shallow-repository"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() === "true"; } catch { return true; } })();
const fileAddedTime = (file) => {
  if (SHALLOW) return 0; // a shallow clone (some deploy builders) makes every file look added in the same commit
  try {
    const out = execFileSync("git", ["log", "--diff-filter=A", "--follow", "--format=%cI", "--", `content/articles/${file}`], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().split("\n").filter(Boolean);
    return Date.parse(out[out.length - 1]) || 0;
  } catch { return 0; }
};
const freshness = (a) => Math.max(stampOf(a.publishedAt), stampOf(a.publishDate), fileAddedTime(a.file));
function ourFreshHtml(fromUrl, side = false) {
  const ours = LIVE.filter((a) => a.url !== fromUrl)
    .map((a) => [a, freshness(a)]).sort((x, y) => y[1] - x[1]).map(([a]) => a).slice(0, 3);
  if (!ours.length) return "";
  if (side) return `<div class="side-box"><p class="side-h">Recent news</p><div class="grid cards compact">${ours.map((x) => card(x, fromUrl)).join("")}</div></div>`;
  return `<section class="hero-fresh" aria-labelledby="hf-h"><h2 class="hero-fresh-h" id="hf-h"><span class="live-dot" aria-hidden="true"></span> Recent news</h2><p class="hero-fresh-note">The newest guides, videos and news on Neon Atlas.</p><div class="grid cards compact">${ours.map((a) => card(a, fromUrl)).join("")}</div></section>`;
}
// After launch the countdown has nothing left to count: show a short "out now" note instead (the build runs daily).
const LAUNCHED = Date.now() >= new Date(cfg.launchDate).getTime();
const HOME_TITLE = LAUNCHED ? "GTA 6 Guides: Tips, Fighting, Money & Map (No Spoilers)" : "GTA 6 Guide: Release Time, Map, Characters & Live Updates";
function countdownHtml(compact = false) {
  if (LAUNCHED) return `<p class="out-now"><span class="live-dot" aria-hidden="true"></span> <strong>GTA VI is out now</strong> on PS5 and Xbox Series X|S (released ${fmtDate(String(cfg.launchDate).slice(0, 10))}).</p>`;
  return `<div class="countdown" data-launch="${cfg.launchDate}"><span class="cd-label">GTA VI unlocks in</span><div class="cd-units" aria-live="off"><div class="cd-unit"><b data-u="d">--</b><small>days</small></div><div class="cd-unit"><b data-u="h">--</b><small>hrs</small></div><div class="cd-unit"><b data-u="m">--</b><small>min</small></div>${compact ? "" : `<div class="cd-unit"><b data-u="s">--</b><small>sec</small></div>`}</div><span class="cd-note">Until midnight on Nov 19, your local time (reported unlock time).</span></div>`;
}
// Who made a YouTube video: Rockstar's own trailers ({{video}}) or our own gameplay ({{ourvideo}}), never mixed up.
const VIDEO_CREDITS = {
  rockstar: { aria: "official Rockstar Games video on YouTube", text: "Official Rockstar Games video on YouTube." },
  ours: { aria: "Neon Atlas gameplay video on YouTube", text: "Our own gameplay, recorded by Neon Atlas. GTA VI is a Rockstar Games title; this is an unofficial fan video." },
};
// Featured guides by their featuredRank (lower first); ties keep the newest-first order.
const byRank = (list) => list.map((x, i) => [x, i]).sort((p, q) => p[0].featuredRank - q[0].featuredRank || p[1] - q[1]).map(([x]) => x);

function video(id, label, fromUrl, credit = "rockstar") {
  label = decode(label); // shortcode text arrives HTML-escaped from Markdown; esc() below escapes it once
  const who = VIDEO_CREDITS[credit];
  const href = linker(fromUrl);
  const fallback = ART("gta-6-trailers-card") || ART("home-hero");
  // A real link to the video: plays inline on the site (site.js), and opens YouTube wherever embedding is blocked.
  return `<div class="yt" data-id="${esc(id)}"><a class="yt-play" href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener" aria-label="Play ${esc(label)}, ${who.aria}"><img src="https://i.ytimg.com/vi/${esc(id)}/maxresdefault.jpg" data-alt-src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" data-fallback="${fallback ? href(fallback) : ""}" alt="" loading="lazy" width="1280" height="720"><span class="yt-btn" aria-hidden="true"></span><span class="yt-title">${esc(label)}</span></a><p class="yt-credit">${who.text} <a href="https://www.youtube.com/watch?v=${esc(id)}" rel="noopener" target="_blank" class="ext">Open on YouTube</a></p></div>`;
}
// Another creator's YouTube video, cued to the exact moment: {{theirvideo:VIDEOID@3:12-3:40|What it shows|Channel name}}.
// It plays in YouTube's own player (allowed by YouTube, the creator gets the view); the channel is credited under it.
// No thumbnail of theirs is shown as our image (no third-party images): the poster is our own styled box.
const toSec = (t) => (t ? String(t).split(":").reduce((a, b) => a * 60 + Number(b), 0) : 0);
const fmtSec = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
function theirVideo(arg, rest, ctx) {
  const [id, range = ""] = String(arg).split("@");
  const [from, to] = range.split("-");
  const [label = "Watch this moment", channel = ""] = decode(rest || "").split("|").map((x) => x.trim());
  const start = toSec(from), end = toSec(to);
  if (!/^[\w-]{11}$/.test(id)) warnings.push(`${ctx}: theirvideo has a bad video id "${id}"`);
  if (!channel) warnings.push(`${ctx}: theirvideo ${id} needs the channel name to credit`);
  const watch = `https://www.youtube.com/watch?v=${esc(id)}${start ? `&amp;t=${start}s` : ""}`;
  const when = start ? `Starts at ${fmtSec(start)}${end ? `, ${end - start} seconds` : ""}` : "";
  return `<div class="yt yt-theirs" data-id="${esc(id)}"${start ? ` data-start="${start}"` : ""}${end ? ` data-end="${end}"` : ""}><a class="yt-play" href="${watch}" target="_blank" rel="noopener" aria-label="Play ${esc(label)}, video by ${esc(channel)} on YouTube${when ? ", " + when.toLowerCase() : ""}"><span class="yt-btn" aria-hidden="true"></span><span class="yt-title">${esc(label)}</span>${when ? `<span class="yt-when">${when}</span>` : ""}</a><p class="yt-credit">Video by <strong>${esc(channel)}</strong> on YouTube. <a href="${watch}" rel="noopener" target="_blank" class="ext">Watch on YouTube</a></p></div>`;
}
// Videos Rockstar hosts only in its own player (no YouTube upload we could verify): the poster links to Rockstar's page.
function rockstarVideo(url, label, img, fromUrl) {
  const href = linker(fromUrl);
  return `<div class="yt yt-rockstar"><a class="yt-play" href="${esc(url)}" target="_blank" rel="noopener" aria-label="Play ${esc(label)}, official Rockstar Games video (opens Rockstar's site)"><img src="${href(img)}" alt="" loading="lazy" width="1280" height="720"><span class="yt-btn" aria-hidden="true"></span><span class="yt-title">${esc(label)}</span></a><p class="yt-credit">Official Rockstar Games video. Plays on Rockstar's site. <a href="${esc(url)}" rel="noopener" target="_blank" class="ext">Watch on rockstargames.com</a></p></div>`;
}
const LAUNCH_TRAILER = ["https://www.rockstargames.com/VI/launch-trailer", "Launch Trailer", "/assets/official/art/video-launch-trailer.jpg"];
// 100% page: totals from every checklist (data/tracker.json lists the page and which of its checklist tables count).
// The counts are filled in by site.js from the reader's own saved ticks; tools/check.mjs checks the totals.
function trackerHtml(fromUrl) {
  const rows = JSON.parse(fs.readFileSync(path.join(ROOT, "data/tracker.json"), "utf8")).filter((r) => liveBy[r.slug]);
  return `<ul class="tracker">${rows.map((r) => {
    const a = liveBy[r.slug];
    const sizes = [...a.body.matchAll(/<!-- checklist -->\s*\n((?:\|.*(?:\n|$))+)/g)].map((m) => m[1].trim().split("\n").length - 2);
    const total = r.tables.reduce((n, i) => n + (sizes[i] || 0), 0);
    if (r.tables.some((i) => !sizes[i])) warnings.push(`data/tracker.json: ${r.slug} has no checklist table ${r.tables.find((i) => !sizes[i])}`);
    return `<li data-page="${esc(a.url)}" data-tables="${r.tables.join(",")}" data-total="${total}"><a href="${linker(fromUrl)(a.url)}">${esc(r.label)}</a><span class="tr-n"><b>0</b> / ${total}</span><span class="tr-bar" aria-hidden="true"><i></i></span></li>`;
  }).join("")}</ul>`;
}
function shortcodes(html, fromUrl) {
  const href = linker(fromUrl);
  return html.replace(/<p>\{\{([a-z-]+)(?::([^}|]*))?(?:\|([^}]*))?\}\}<\/p>/g, (m, name, arg, label) => {
    switch (name) {
      case "video": return video(arg, label || "Watch the trailer", fromUrl);
      case "ourvideo": return video(arg, label || "Watch our gameplay", fromUrl, "ours");
      case "theirvideo": return theirVideo(arg, label, fromUrl);
      case "launchtrailer": return rockstarVideo(...LAUNCH_TRAILER, fromUrl);
      case "videos": return `<div class="video-row">${rockstarVideo(...LAUNCH_TRAILER, fromUrl)}${[["QdBZY2fkU-0", "Trailer 1"], ["VQRLujxTm3c", "Trailer 2"], ["tJbzMqJGH4k", "An Extended Look"]].map(([i, l]) => video(i, l, fromUrl)).join("")}</div>`;
      case "tracker": return trackerHtml(fromUrl);
      case "countdown": return countdownHtml();
      case "regions": return `<div class="gallery">${REGIONS.map(([s, n, d, guide]) => { const off = OFFICIAL("regions", s), to = liveBy[guide]; const fig = `<figure><img src="${href(off || ART("region-" + s))}" alt="${n} in GTA VI" width="960" height="540" loading="lazy"><figcaption><strong>${n}</strong>${esc(d)}${off ? `<span class="credit">Image: Rockstar Games</span>` : ""}</figcaption></figure>`; return to && to.url !== fromUrl ? `<a href="${href(to.url)}">${fig}</a>` : fig; }).join("")}</div>`;
      case "characters": return `<div class="gallery people">${PEOPLE.map(([s, n, d, guide]) => { const off = OFFICIAL("characters", s); return `<a href="${liveBy[guide] ? href(liveBy[guide].url) : `${liveBy["gta-6-characters"] ? href(liveBy["gta-6-characters"].url) : ""}#${slugify(n)}`}"><figure><img src="${href(off || ART("char-" + s))}" alt="${esc(n)} in GTA VI" width="600" height="750" loading="lazy"><figcaption><strong>${esc(n)}</strong>${esc(d)}${off ? `<span class="credit">Image: Rockstar Games</span>` : ""}</figcaption></figure></a>`; }).join("")}</div>`;
      case "storage": return `<div class="widget" data-widget="storage"><p class="widget-h">Will GTA 6 fit on your console?</p><p>Check your free space (PS5: Settings → Storage; Xbox: Settings → System → Storage devices) and enter it below.</p><div class="row"><div><label for="w-free">Free space (GB)</label><input id="w-free" type="number" min="0" max="8000" inputmode="numeric" placeholder="e.g. 180"></div><div><label for="w-console">Console</label><select id="w-console"><option value="ps5">PS5 / PS5 Pro</option><option value="xsx">Xbox Series X</option><option value="xss">Xbox Series S</option></select></div><div style="flex:0 0 auto"><button type="button" data-act="check">Check</button></div></div><div class="widget-out" role="status" aria-live="polite"></div></div>`;
      case "unlock": return `<div class="widget" data-widget="unlock" data-launch="${cfg.launchDate}"><p class="widget-h">When does it unlock where you live?</p><p>Pick your time zone. We show both reported scenarios, because Rockstar's exact per-region times aren't on a page we could verify.</p><div class="row"><div><label for="w-tz">Your time zone</label><select id="w-tz"></select></div></div><div class="widget-out" role="status" aria-live="polite"></div></div>`;
      case "edition": return `<div class="widget" data-widget="edition"><p class="widget-h">Standard or Ultimate? Answer 3 questions</p><div class="quiz-box"></div><div class="widget-out" role="status" aria-live="polite"></div></div>`;
      case "quiz": return `<div class="widget" data-widget="quiz" data-guides="${esc(JSON.stringify(Object.fromEntries(Object.entries(QUIZ_GUIDES).map(([k, l]) => [k, l.filter(([s]) => liveBy[s]).map(([s, t]) => [href(liveBy[s].url), t])]))))}" data-imgs="${esc(JSON.stringify(Object.fromEntries(PEOPLE.map(([s]) => [s, href(OFFICIAL("characters", s) || ART("char-" + s))]))))}"><p class="widget-h">Which GTA 6 character are you?</p><p>Ten quick questions about how you'd live in Leonida. You'll get your match, your runner-up and what to try next in the game.</p><div class="quiz-box"></div><div class="widget-out" role="status" aria-live="polite"></div></div>`;
      default: warnings.push(`unknown shortcode {{${name}}} in ${fromUrl}`); return m;
    }
  });
}

// ---------- article pages ----------
const searchIndex = [];
const faqAll = [];

for (const a of LIVE) {
  const { html, toc } = renderMarkdown(a.body, a.url, a.file);
  const href = linker(a.url);
  const words = wordCount(a.body);
  const mins = Math.max(1, Math.round(words / 230));
  const cat = catBy[a.category];
  const items = [["Home", "/"], [cat.name, `/${cat.slug}/`], [a.title, a.url]];
  const related = a.related.map((s) => liveBy[s]).filter(Boolean);
  for (const s of a.related) if (!ALL.find((x) => x.slug === s)) warnings.push(`${a.file}: related slug "${s}" does not exist`);
  const more = related.length < 3 ? LIVE.filter((x) => x.slug !== a.slug && !a.related.includes(x.slug) && x.category === a.category).slice(0, 3 - related.length) : [];
  const relatedAll = [...related, ...more];
  const tocHtml = toc.filter((t) => t.depth === 2).length >= 3
    ? `<nav class="toc" aria-label="On this page"><p class="toc-h">On this page</p><ol>${toc.filter((t) => t.depth === 2).map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join("")}</ol></nav>` : "";
  // put the first ad (if enabled) after the second paragraph-level block, never above the answer
  let bodyHtml = shortcodes(html, a.url);
  const tf = THEORY_OPEN.length ? theoryFeature(theoryFor(a.slug), a.url) : "";
  if (tf) { let n = 0; const before = bodyHtml; bodyHtml = bodyHtml.replace(/<h2 /g, (m) => (++n === 3 ? tf + "\n" + m : m)); if (bodyHtml === before) bodyHtml += "\n" + tf; }
  const slot = adSlot("inArticle");
  if (slot) { let n = 0; bodyHtml = bodyHtml.replace(/<\/p>\n/g, (m) => (++n === 3 ? m + slot : m)); }
  const sources = a.sources.map((s) => `<li><span class="src-type src-${sourceKind(s)}">${esc(SOURCE_TYPES[sourceKind(s)])}</span> <a href="${esc(s.url)}" rel="noopener" class="ext">${esc(s.title)}</a>${s.publisher ? ` <span class="muted">(${esc(s.publisher)})</span>` : ""}${s.accessed ? ` <span class="muted">accessed ${fmtDate(s.accessed)}</span>` : ""}</li>`).join("");
  const faqs = a.faqs.length ? `<section class="article-faq" aria-labelledby="faq-h"><h2 id="faq-h">Quick answers</h2>${a.faqs.map((f) => `<details><summary>${esc(f.q)}</summary><div>${new Marked().parseInline(f.a)}</div></details>`).join("")}</section>` : "";
  for (const f of a.faqs) faqAll.push({ ...f, article: a });
  const needsUpdate = a.status === "needs-updating" ? `<p class="callout callout-warning" role="note"><strong>Being updated.</strong> Some details on this page may be out of date; we're re-checking it now.</p>` : "";
  const log = a.updateLog.length ? `<details class="update-log"><summary>Update history</summary><ul>${a.updateLog.map((u) => `<li><time datetime="${u.date}">${fmtDate(u.date)}</time>: ${esc(u.note)}</li>`).join("")}</ul></details>` : "";
  const hero = ART(a.slug);
  if (!hero) warnings.push(`${a.file}: no picture yet. Add an official Rockstar image (npm run import-official) or our own screenshot as assets/ours/art/${a.slug}.jpg (never generated art).`);
  const next = relatedAll[0];
  const popular = byRank(LIVE.filter((x) => x.featured && x.slug !== a.slug && x !== next)).slice(0, 5);
  const sidebar = `<aside class="sidebar" aria-label="More from Neon Atlas">
<div class="side-box"><p class="side-h grad">Popular right now</p><div class="grid cards compact">${popular.map((p) => card(p, a.url)).join("")}</div></div>
${adSlot("sidebar")}
${LAUNCHED ? ourFreshHtml(a.url, true) : `<div class="side-box"><p class="side-h">Launch countdown</p>${countdownHtml(true)}</div>`}
</aside>`;
  const body = `<div class="wrap">
${crumbs(a.url, items)}
<div class="article-layout">
<article class="article" data-slug="${a.slug}" data-category="${a.category}">
<header class="article-head">
  <p class="eyebrow"><a href="${href("/" + cat.slug + "/")}">${esc(cat.name)}</a> ${badge(a.confidence)}</p>
  <h1>${esc(a.title)}</h1>
  <p class="dek">${esc(a.description)}</p>
  <p class="byline">By ${esc(a.author)} · Updated <time datetime="${modOf(a)}">${fmtMod(a)}</time> · Facts last verified <time datetime="${a.lastVerified}">${fmtDate(a.lastVerified)}</time> · ${mins} min read</p>
</header>
${a.answer ? `<section class="quick-answer" aria-labelledby="qa-${a.slug}"><p class="qa-label" id="qa-${a.slug}">Quick answer <span>Updated ${fmtMod(a)}</span></p><p class="qa-text">${new Marked().parseInline(a.answer)}</p></section>` : ""}
${hero ? `<figure class="article-hero"><img src="${href(hero)}" alt="${a.heroAlt && !IS_OFFICIAL(hero) ? esc(a.heroAlt) : IS_OFFICIAL(hero) ? `Official GTA VI image for ${esc(a.title)}` : `GTA VI gameplay screenshot for ${esc(a.title)}`}" width="1600" height="900" fetchpriority="high" decoding="async"><figcaption>${IS_OFFICIAL(hero) ? "Image: Rockstar Games (official GTA VI media)." : "Screenshot: Neon Atlas (our own PS5 capture). GTA VI is a Rockstar Games title."}</figcaption></figure>` : ""}
${needsUpdate}
${tocHtml}
<div class="prose">
${bodyHtml}
</div>
${faqs}
${next ? `<aside class="up-next" aria-label="Up next">${ART(`${next.slug}-card`) ? `<img src="${href(ART(`${next.slug}-card`))}" alt="" width="800" height="450" loading="lazy">` : ""}<div><p class="label">Up next</p><a href="${href(next.url)}">${esc(next.title)}</a><p>${esc(next.description)}</p></div></aside>` : ""}
<section class="sources" aria-labelledby="src-h"><h2 id="src-h">Sources</h2>
<p class="muted small">Where the facts on this page come from: Rockstar Games and the platform holders, our own play, and game sites and videos we checked them against.</p>
<ol>${sources}</ol>${log}
<p class="small">Spotted an error? <a href="${href("/contact/")}">Send a correction</a>; we fix verified errors quickly and note them in the update history.</p></section>
${adSlot("articleEnd")}
</article>
${sidebar}
</div>
${relatedAll.length > 1 ? `<aside class="related" aria-labelledby="rel-h"><h2 id="rel-h" class="section-h">Keep reading</h2><div class="grid cards">${relatedAll.slice(1).concat(LIVE.filter((x) => x.featured && x.slug !== a.slug && !relatedAll.includes(x))).slice(0, 6).map((r) => card(r, a.url)).join("")}</div></aside>` : ""}
</div>`;
  const ld = [
    {
      "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description,
      datePublished: a.publishDate, dateModified: modOf(a), author: { "@type": "Organization", name: cfg.name, url: abs("/about/") },
      publisher: { "@type": "Organization", name: cfg.name, logo: { "@type": "ImageObject", url: abs("/assets/logo-512.png") } },
      mainEntityOfPage: abs(a.url), image: [abs(ART(a.slug) || a.image || "/assets/og-default.jpg"), ...(ART(`${a.slug}-share`) ? [abs(ART(`${a.slug}-share`))] : [])], isAccessibleForFree: true,
      articleSection: cat.name, wordCount: words, inLanguage: cfg.language,
      about: { "@type": "VideoGame", name: "Grand Theft Auto VI" },
    },
    crumbLD(items),
    ...(a.faqs.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: a.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: decode(new Marked().parseInline(f.a).replace(/<[^>]+>/g, "")) } })) }] : []),
  ];
  write(a.url, layout({ url: a.url, title: a.seoTitle, description: a.description, body, jsonld: ld, ogType: "article", image: ART(`${a.slug}-share`) || a.image, imageAlt: a.title, bodyClass: "page-article", published: a.publishDate, modified: modOf(a) }));
  const plain = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  searchIndex.push({ t: a.title, d: a.answer ? a.answer.replace(/[*_`]/g, "") : a.description, u: a.url, c: cat.name, k: a.confidence, h: toc.map((t) => t.text).join(" · "), b: plain.slice(0, 1800), q: a.faqs.map((f) => f.q).join(" ") });
}

// ---------- category pages ----------
for (const c of CATS) {
  const url = `/${c.slug}/`;
  const list = catList(c);
  const items = [["Home", "/"], [c.name, url]];
  const grid = (l) => `<div class="grid cards rows">${l.map((a) => card(a, url)).join("")}</div>`;
  // Topic groups with jump chips (categories.json "groups"). A page no group names lands in "More", so nothing is ever hidden.
  const grouped = new Set((c.groups || []).flatMap((g) => g.slugs));
  const groups = [...(c.groups || []).map((g) => ({ name: g.name, l: g.slugs.map((s) => list.find((a) => a.slug === s)).filter(Boolean) })), { name: "More", l: list.filter((a) => !grouped.has(a.slug)) }].filter((g) => g.l.length);
  const gid = (n) => "g-" + n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const live = c.slug === "news" && LIVEFEED.length ? liveCard(url) : "";
  const listing = c.groups
    ? `<nav class="jump" aria-label="Jump to a topic"><ul>${groups.map((g) => `<li><a href="#${gid(g.name)}">${esc(g.name)} <span>${g.l.length}</span></a></li>`).join("")}</ul></nav>
${groups.map((g) => `<section class="topic" aria-labelledby="${gid(g.name)}"><h2 id="${gid(g.name)}" class="section-h">${esc(g.name)}</h2>${grid(g.l)}</section>`).join("\n")}`
    : `<h2 class="section-h">All ${esc(c.name.toLowerCase())} pages</h2>${live ? grid(list).replace('rows">', `rows">${live}`) : grid(list)}`;
  const upcoming = c.upcoming.length ? `<section class="upcoming" aria-labelledby="up-h"><h2 id="up-h">Planned coverage</h2><p class="muted">These pages will go up once we can verify them in the game or from official sources. We don't publish guesses.</p><ul>${c.upcoming.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></section>` : "";
  const body = `<div class="wrap">${crumbs(url, items)}<header class="page-head"><h1>${esc(c.name)}</h1><p class="dek">${esc(c.description)}</p></header>
${list.length ? listing : `<p class="empty">Nothing published here yet. GTA VI launches ${fmtDate(cfg.launchDate)}; pages in this section need in-game verification first.</p>`}
${upcoming}</div>`;
  // empty category pages are kept out of the index until they have real content
  write(url, layout({ url, title: `GTA 6 ${c.name}`, description: c.description, body, jsonld: [crumbLD(items), ...(list.length ? [{ "@context": "https://schema.org", "@type": "CollectionPage", name: `GTA 6 ${c.name}`, url: abs(url), description: c.description, mainEntity: { "@type": "ItemList", itemListElement: list.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: abs(a.url), name: a.title })) } }] : [])], noindex: list.length === 0 }));
}

// ---------- home ----------
{
  const url = "/";
  const href = linker(url);
  const featured = byRank(LIVE.filter((a) => a.featured)).slice(0, 6);
  const latest = LIVE.slice(0, 6);
  const catCounts = CATS.map((c) => ({ ...c, n: catList(c).length + (c.slug === "news" && LIVEFEED.length ? 1 : 0) }));
  const catArt = { guides: "gta-6-pre-load-guide-card", characters: "char-lucia-caminos", locations: "region-leonida-keys", vehicles: "gta-6-how-to-steal-cars-card", gameplay: "region-port-gellhorn", news: "gta-6-launch-week-everything-confirmed-card" };
  // fan theories mixed in between sections as you scroll (hottest first, debunked ones stay on /theories/)
  const tBreak = (i) => (THEORY_OPEN[i] ? theoryFeature(THEORY_OPEN[i], url) : "");
  const trailers = LIVE.find((a) => a.slug === "gta-6-trailers"), quiz = liveBy["gta-6-character-quiz"], map = liveBy["gta-6-map-leonida-regions"], chars = liveBy["gta-6-characters"];
  const body = `<section class="hero">${ART("home-hero") ? `<img class="hero-art" src="${href(ART("home-hero"))}" alt="" width="2000" height="900" fetchpriority="high">${IS_OFFICIAL(ART("home-hero")) ? `<span class="hero-credit">Image: Rockstar Games</span>` : ""}` : ""}<div class="wrap hero-inner"><div class="hero-copy">
  <p class="hero-tags"><span class="eyebrow">Unofficial GTA 6 guide · Sourced &amp; verified</span><a class="fresh-pill" href="#fresh-h"><span class="live-dot" aria-hidden="true"></span> Updated daily</a></p>
  <h1>GTA 6 answers, <span class="grad">checked</span> before you read them.</h1>
  <p class="dek">Money, stealing and selling cars, the wanted level, collectibles and the map of Leonida. Every answer is checked against Rockstar, our own play and guides that played the game. New guides arrive as we play.</p>
  <form class="hero-search" role="search" action="${href("/search/")}" method="get"><label class="sr" for="q-hero">Search</label><input id="q-hero" name="q" type="search" placeholder="Try “sell cars”, “wanted level”, “heal”"><button type="submit">Search</button></form>
  ${ourFreshHtml(url)}
</div></div></section>
<div class="wrap">
${LIVEFEED.length ? `<section class="live-strip" aria-labelledby="ls-h"><p class="live-strip-h" id="ls-h"><span class="live-dot" aria-hidden="true"></span> Latest updates</p><ol>${LIVEFEED.slice(0, 3).map((e) => `<li><time datetime="${e.time}">${fmtLiveTime(e.time)}</time> ${new Marked().parseInline(e.text)}</li>`).join("")}</ol><a class="btn btn-ghost" href="${href(LIVE_URL)}">All latest updates →</a></section>` : ""}
<section class="fresh" aria-labelledby="fresh-h">
  <div class="fresh-head"><p class="fresh-kicker"><span class="live-dot" aria-hidden="true"></span> Always current</p><h2 id="fresh-h">Updated daily</h2><p>Neon Atlas is updated every day, so the patches, prices, store stock and guide details you read here are the latest we've verified.</p></div>
  <ol class="fresh-steps">
    <li><b>Every day<span class="sr">:</span></b> <span>We check Rockstar's official GTA VI pages, Newswire and support site for anything new or changed.</span></li>
    <li><b>Verified first<span class="sr">:</span></b> <span>New details are checked against Rockstar, our own play and guides that played the game before they go live.</span></li>
    <li><b>Timestamped<span class="sr">:</span></b> <span>Every page shows when it was last updated and last verified, so you always know how fresh it is.</span></li>
  </ol>
  ${SITE_UPDATED ? `<p class="fresh-last">Last updated: <time datetime="${SITE_UPDATED}">${fmtLiveTime(SITE_UPDATED)}</time>${LIVEFEED.length ? ` · <a href="${href(LIVE_URL)}">See the latest updates →</a>` : ""}</p>` : ""}
</section>
<section aria-labelledby="start-h"><h2 id="start-h" class="section-h">Start here</h2><div class="grid cards">${featured.map((a) => card(a, url)).join("")}</div></section>
${tBreak(0)}
${trailers ? `<section aria-labelledby="tr-h"><h2 id="tr-h" class="section-h">Watch the official trailers</h2><p class="section-sub">All four of Rockstar's GTA VI videos in one place, newest first, with what each one confirmed.</p>${shortcodes("<p>{{videos}}</p>", url)}<p><a class="btn btn-ghost" href="${href(trailers.url)}">Every trailer, explained →</a></p></section>` : ""}
${tBreak(1)}
${map ? `<section aria-labelledby="map-h"><h2 id="map-h" class="section-h">Explore Leonida</h2><p class="section-sub">Six regions, each with its own guide: what to do there, free loot, codes and secrets.</p>${shortcodes("<p>{{regions}}</p>", url)}<p><a class="btn btn-ghost" href="${href(map.url)}">The full map guide →</a></p></section>` : ""}
${tBreak(2)}
${quiz ? `<section class="band" aria-labelledby="quiz-h">${ART("gta-6-character-quiz-card") ? `<img src="${href(ART("gta-6-character-quiz-card"))}" alt="" width="800" height="450" loading="lazy">` : ""}<div class="band-copy"><h2 id="quiz-h">Which GTA 6 character are you?</h2><p>Ten questions, eight characters. Find out if you're a Jason, a Lucia or a Boobie Ike, and what to play next.</p><a class="btn" href="${href(quiz.url)}">Take the quiz</a></div></section>` : ""}
${chars ? `<section aria-labelledby="ch-h"><h2 id="ch-h" class="section-h">Meet the cast</h2>${shortcodes("<p>{{characters}}</p>", chars.url).replaceAll('href="#', `href="${href(chars.url)}#`)}</section>` : ""}
${tBreak(3)}
<section aria-labelledby="cat-h"><h2 id="cat-h" class="section-h">Browse the guide</h2><div class="grid cats">${catCounts.map((c) => `<a class="cat-tile" href="${href("/" + c.slug + "/")}">${ART(catArt[c.slug]) ? `<img src="${href(ART(catArt[c.slug]))}" alt="" loading="lazy" width="800" height="450">` : ""}<span class="cat-name">${esc(c.name)}</span><span class="cat-n">${c.n ? `${c.n} ${c.n === 1 ? "page" : "pages"}` : "Coming after launch"}</span></a>`).join("")}</div></section>
${tBreak(4)}
<section aria-labelledby="latest-h"><h2 id="latest-h" class="section-h">Recently updated</h2><div class="grid cards">${latest.map((a) => card(a, url)).join("")}</div></section>
<section class="legend" aria-labelledby="legend-h"><h2 id="legend-h" class="section-h">How to read our labels</h2><ul class="legend-list">${["confirmed", "mixed"].filter((k) => k === "confirmed" || LIVE.some((a) => a.confidence === k)).map((k) => [k, CONFIDENCE[k]]).map(([k, v]) => `<li>${badge(k)} <span>${esc(v.note)}</span></li>`).join("")}</ul><p class="small"><a href="${href("/editorial-standards/")}">Read our editorial standards</a></p></section>
</div>`;
  const ld = [
    { "@context": "https://schema.org", "@type": "WebSite", "@id": abs("/#website"), name: cfg.name, alternateName: "Neon Atlas GTA 6 Guide", url: abs("/"), description: `${cfg.tagline}. Unofficial and independent. Updated daily.`, inLanguage: cfg.language, publisher: { "@id": abs("/#org") } },
    { "@context": "https://schema.org", "@type": "Organization", "@id": abs("/#org"), name: cfg.name, url: abs("/"), logo: abs("/assets/logo-512.png") },
    { "@context": "https://schema.org", "@type": "CollectionPage", name: "GTA 6 Guide", url: abs("/"), dateModified: modOf(LIVE[0] || { updated: NOW.toISOString().slice(0, 10) }), about: { "@type": "VideoGame", name: "Grand Theft Auto VI", alternateName: "GTA 6" }, isPartOf: { "@id": abs("/#website") }, mainEntity: { "@type": "ItemList", itemListElement: featured.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: abs(a.url), name: a.title })) } },
  ];
  write(url, layout({ url, title: HOME_TITLE, pageTitle: `${HOME_TITLE} | ${cfg.name}`, description: LAUNCHED ? "Independent GTA 6 guides, updated daily: fighting, money, stealing cars, robberies, tips, controls and the Leonida map. No story spoilers, every claim sourced." : "Independent GTA 6 guide, updated daily: unlock time, pre-load size, editions, characters and the Leonida map, with every claim sourced and labeled.", body, jsonld: ld, bodyClass: "page-home" }));
}

// ---------- launch live updates ----------
if (LIVEFEED.length) {
  const url = LIVE_URL;
  const href = linker(url);
  const items = [["Home", "/"], ["News & Updates", "/news/"], ["Latest updates", url]];
  const entry = (e) => `<li class="live-entry" id="u-${String(e.time).replace(/[^0-9]/g, "")}"><time datetime="${e.time}">${fmtLiveTime(e.time)}</time>${e.confidence ? ` ${badge(e.confidence)}` : ""}<p>${new Marked().parseInline(e.text)}</p>${e.link ? `<p class="small"><a href="${href(e.link.startsWith("article:") ? (liveBy[e.link.slice(8)]?.url || "/") : e.link)}">${esc(e.linkText || "Full answer →")}</a></p>` : ""}</li>`;
  const body = `<div class="wrap narrow">${crumbs(url, items)}<header class="page-head"><p class="eyebrow"><span class="live-dot" aria-hidden="true"></span> Newest first</p><h1>GTA 6 latest updates</h1><p class="dek">GTA VI news since pre-loading opened: patches, Rockstar announcements, music releases and store stock. Each entry is timestamped (US Eastern).</p></header>
${LAUNCHED ? "" : countdownHtml()}
<ol class="live-list">${LIVEFEED.map(entry).join("")}</ol></div>`;
  const ld = [{ "@context": "https://schema.org", "@type": "LiveBlogPosting", headline: "GTA 6 latest updates", description: "Timestamped, sourced GTA VI updates.", url: abs(url), coverageStartTime: "2026-11-15T00:00:00-05:00", dateModified: String(LIVEFEED[0].time).length > 10 ? new Date(LIVEFEED[0].time).toISOString() : LIVEFEED[0].time, publisher: { "@type": "Organization", name: cfg.name, logo: { "@type": "ImageObject", url: abs("/assets/logo-512.png") } }, about: { "@type": "VideoGame", name: "Grand Theft Auto VI" }, liveBlogUpdate: LIVEFEED.slice(0, 30).map((e) => ({ "@type": "BlogPosting", headline: e.text.replace(/[*_`]/g, "").slice(0, 110), articleBody: e.text.replace(/[*_`]/g, ""), datePublished: String(e.time).length > 10 ? new Date(e.time).toISOString() : e.time })) }, crumbLD(items)];
  write(url, layout({ url, title: "GTA 6 Latest Updates: Patches, News and Changes", description: "Timestamped GTA VI updates: patches, Rockstar Store stock, server status and new verified answers, newest first.", body, jsonld: ld, image: ART("gta-6-launch-week-everything-confirmed-share"), bodyClass: "page-live" }));
  searchIndex.push({ t: "GTA 6 latest updates", d: LIVEFEED[0].text.replace(/[*_`]/g, ""), u: url, c: "Latest", k: "confirmed", h: "", b: LIVEFEED.map((e) => e.text).join(" ").slice(0, 1800), q: "" });
}

// ---------- fan theories ----------
if (THEORIES_PAUSED) {
  const url = THEORIES_URL;
  const items = [["Home", "/"], ["Fan theories", url]];
  const body = `<div class="wrap narrow">${crumbs(url, items)}<header class="page-head"><h1>Fan theories are paused</h1>
<p class="dek">Neon Atlas is spoiler-free while the game is new, so fan theories about the story are off for now. They'll be back later.</p></header>
<p>Looking for something to do in Leonida? Try our <a href="${linker(url)("/guides/")}">guides</a> and <a href="${linker(url)("/gameplay/")}">gameplay</a> pages${LIVE.some((a) => a.slug === "gta-6-myths-real-or-fake") ? `, or see <a href="${linker(url)("/gameplay/gta-6-myths-real-or-fake/")}">which GTA 6 myths are real or fake</a>` : ""}.</p></div>`;
  write(url, layout({ url, title: "GTA 6 Fan Theories (Paused)", description: "Neon Atlas has paused fan theories to stay spoiler-free while GTA 6 is new.", body, jsonld: [crumbLD(items)], noindex: true, bodyClass: "page-theories" }));
}
if (THEORIES.items.length) {
  const url = THEORIES_URL;
  const href = linker(url);
  const items = [["Home", "/"], ["Fan theories", url]];
  const counts = Object.fromEntries(Object.keys(THEORY_STATUS).map((k) => [k, THEORIES.items.filter((t) => t.status === k).length]));
  const body = `<div class="wrap narrow">${crumbs(url, items)}<header class="page-head"><p class="eyebrow">${badge("theory")} Updated <time datetime="${THEORIES.updated}">${fmtDate(THEORIES.updated)}</time></p><h1>GTA 6 fan theories</h1>
<p class="dek">The biggest GTA VI theories the community is debating right now, from Lucia's loyalty to returning characters. Each one shows what fans point to, the case against, and where fans are discussing it. Then you decide.</p></header>
<aside class="callout callout-note theory-note"><p class="callout-label">Theories, not facts</p><p>Everything on this page is fan speculation, refreshed nightly from what people are discussing. The case against each theory uses Rockstar's official information. For confirmed facts, see our <a href="${href("/guides/gta-6-release-date-time/")}">release facts</a>. We don't cover leaks.</p></aside>
<ul class="t-key">${Object.entries(THEORY_STATUS).map(([k, [l, n]]) => `<li><span class="t-status t-${k}">${l}</span> ${esc(n)}${counts[k] ? ` <span class="muted">(${counts[k]})</span>` : ""}</li>`).join("")}</ul>
<div class="theory-list">${THEORIES.items.map((t) => theoryCard(t, url)).join("")}</div>
<p class="small muted">Votes are anonymous: we store a random ID in a cookie so you can change your vote, and nothing else. Percentages appear once a theory has 10 votes.</p></div>`;
  const ld = [crumbLD(items), { "@context": "https://schema.org", "@type": "CollectionPage", name: "GTA 6 fan theories", url: abs(url), dateModified: THEORIES.updated, about: { "@type": "VideoGame", name: "Grand Theft Auto VI" }, mainEntity: { "@type": "ItemList", itemListElement: THEORIES.items.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: abs(url) + "#" + t.id, name: t.title })) } }];
  write(url, layout({ url, title: "GTA 6 Fan Theories: The Biggest Ideas, Fact-Checked", description: "The biggest GTA 6 fan theories right now, from Lucia betraying Jason to returning characters, with the evidence for and against each. Updated nightly. Vote on each one.", body, jsonld: ld, bodyClass: "page-theories" }));
  fs.mkdirSync(path.join(DIST, "theories"), { recursive: true });
  fs.writeFileSync(path.join(DIST, "theories/ids.json"), JSON.stringify(THEORIES.items.map((t) => t.id)));
  for (const t of THEORIES.items) searchIndex.push({ t: `Fan theory: ${t.title}`, d: t.summary, u: `${url}#${t.id}`, c: "Fan theory", k: "theory", h: "", b: [...t.for, ...t.against].join(" "), q: "" });
}

// ---------- FAQ ----------
// A short hub, not a copy of every article's FAQ: the most-searched guides' first question each (up to 60),
// grouped by section, each linking to the guide that answers it in full. No FAQPage schema here.
{
  const url = "/faq/";
  const href = linker(url);
  const GSC = (() => { try { return readJSON("data/gsc/latest.json").pages || []; } catch { return []; } })();
  const imp = Object.fromEntries(GSC.map((g) => [new URL(g.page).pathname, g.impressions]));
  const ranked = LIVE.filter((a) => a.faqs.length).sort((x, y) => (imp[y.url] || 0) - (imp[x.url] || 0) || (x.featuredRank || 99) - (y.featuredRank || 99)).slice(0, 60);
  const groups = {};
  for (const a of ranked) (groups[a.category] ||= []).push({ q: a.faqs[0].q, article: a });
  const items = [["Home", "/"], ["FAQ", url]];
  const body = `<div class="wrap narrow">${crumbs(url, items)}<header class="page-head"><h1>GTA VI FAQ</h1><p class="dek">The questions people search most, each answered in full, with sources, in its guide.</p></header>
${CATS.filter((c) => groups[c.slug]).map((c) => `<section aria-labelledby="fq-${c.slug}"><h2 id="fq-${c.slug}">${esc(c.name)}</h2><ul class="faq-hub">${groups[c.slug].map((f) => `<li><a href="${href(f.article.url)}">${esc(f.q)}</a> <span class="small">${esc(f.article.title)}</span></li>`).join("")}</ul></section>`).join("")}</div>`;
  write(url, layout({ url, title: "GTA 6 FAQ: The Most-Asked Questions", description: "The GTA VI questions people search most (money, cars, the wanted level, collectibles, controls), each linked to the guide that answers it.", body, jsonld: [crumbLD(items)] }));
  for (const f of faqAll) searchIndex.push({ t: f.q, d: f.a.replace(/[*_`\[\]]/g, "").replace(/\(article:[^)]+\)/g, ""), u: f.article.url, c: "FAQ", k: f.article.confidence, h: "", b: "", q: "" });
}

// ---------- search ----------
{
  const url = "/search/";
  const items = [["Home", "/"], ["Search", url]];
  const body = `<div class="wrap narrow">${crumbs(url, items)}<header class="page-head"><h1>Search</h1></header>
<form class="search-page-form" role="search" action="" method="get"><label for="sq">Search the guide</label><div class="row"><input id="sq" name="q" type="search" autocomplete="off" placeholder="e.g. wanted level"><button type="submit">Search</button></div></form>
<p id="search-status" class="muted" role="status" aria-live="polite"></p><ol id="search-results" class="search-results"></ol>
<noscript><p>Search needs JavaScript. Browse the <a href="${linker(url)("/guides/")}">guides</a> instead.</p></noscript></div>`;
  write(url, layout({ url, title: "Search", description: "Search the Neon Atlas GTA VI guide.", body, noindex: true, bodyClass: "page-search" }));
  fs.mkdirSync(DIST, { recursive: true });
  fs.writeFileSync(path.join(DIST, "search-index.json"), JSON.stringify(searchIndex));
}

// ---------- static pages ----------
for (const p of PAGES) {
  const { html } = renderMarkdown(p.body.replaceAll("{{contactEmail}}", cfg.contactEmail).replaceAll("{{siteName}}", cfg.name), p.url, p.slug);
  const items = [["Home", "/"], [p.title, p.url]];
  const form = p.slug === "contact" ? contactForm() : "";
  const body = `<div class="wrap narrow">${crumbs(p.url, items)}<header class="page-head"><h1>${esc(p.title)}</h1>${p.updated ? `<p class="byline">Last updated <time datetime="${p.updated}">${fmtDate(p.updated)}</time></p>` : ""}</header><div class="prose">${html}</div>${form}</div>`;
  write(p.url, layout({ url: p.url, title: p.title, description: p.description, body, jsonld: [crumbLD(items)], noindex: p.noindex }));
}
function contactForm() {
  return `<form class="contact-form" id="contact-form" data-endpoint="${esc(cfg.formEndpoint)}" data-email="${esc(cfg.contactEmail)}" method="post" ${cfg.formEndpoint ? `action="${esc(cfg.formEndpoint)}"` : ""} novalidate>
<div class="field"><label for="cf-name">Name <span class="muted">(optional)</span></label><input id="cf-name" name="name" autocomplete="name"></div>
<div class="field"><label for="cf-email">Email <span class="muted">(only if you'd like a reply)</span></label><input id="cf-email" name="email" type="email" autocomplete="email"></div>
<div class="field"><label for="cf-topic">Topic</label><select id="cf-topic" name="topic"><option>Correction</option><option>Question about GTA VI</option><option>Tip or discovery</option><option>Business or partnership</option><option>Other</option></select></div>
<div class="field"><label for="cf-page">Page this is about <span class="muted">(optional)</span></label><input id="cf-page" name="page" type="url" placeholder="https://"></div>
<div class="field"><label for="cf-msg">Message</label><textarea id="cf-msg" name="message" rows="6" required minlength="10"></textarea></div>
<p class="hp" aria-hidden="true"><label>Leave empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
<button type="submit">Send</button><p class="form-status" role="status" aria-live="polite"></p></form>`;
}

// ---------- 404 ----------
// A dead end loses the reader: the 404 also offers the most-read guides.
write("/404.html", layout({ url: "/404.html", title: "Page not found", description: "This page doesn't exist. Search the Neon Atlas GTA VI guide or start from the homepage.", noindex: true,
  body: `<div class="wrap narrow"><header class="page-head"><h1>Page not found</h1><p class="dek">That page doesn't exist. Some older pages were merged into bigger guides, so try a search.</p></header><p><a href="${linker("/404.html")("/")}">Go to the homepage</a> or <a href="${linker("/404.html")("/search/")}">search the guide</a>.</p><h2 class="section-h">Most-read guides</h2><div class="grid cards compact">${byRank(LIVE.filter((a) => a.featured)).slice(0, 6).map((a) => card(a, "/404.html")).join("")}</div></div>` }));

// ---------- sitemap, robots, feed, headers ----------
{
  const indexable = [
    { u: "/", m: LIVE[0]?.updated },
    ...CATS.filter((c) => LIVE.some((a) => a.category === c.slug)).map((c) => ({ u: `/${c.slug}/`, m: LIVE.filter((a) => a.category === c.slug)[0].updated })),
    { u: "/faq/", m: LIVE[0]?.updated },
    ...LIVE.map((a) => ({ u: a.url, m: modOf(a), img: ART(a.slug), t: a.title })),
    ...(LIVEFEED.length ? [{ u: LIVE_URL, m: String(LIVEFEED[0].time).length > 10 ? new Date(LIVEFEED[0].time).toISOString() : LIVEFEED[0].time }] : []),
    ...(THEORIES.items.length ? [{ u: THEORIES_URL, m: THEORIES.updated }] : []),
    ...PAGES.filter((p) => !p.noindex).map((p) => ({ u: p.url, m: p.updated })),
  ];
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${indexable.map((x) => `  <url><loc>${abs(x.u)}</loc>${x.m ? `<lastmod>${x.m}</lastmod>` : ""}${x.img ? `<image:image><image:loc>${abs(x.img)}</image:loc></image:image>` : ""}</url>`).join("\n")}\n</urlset>\n`);
  // Search engines and AI answer engines are explicitly welcome: being cited by them is the goal.
  const bots = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "Google-Extended", "Applebot", "Applebot-Extended", "DuckDuckBot"];
  fs.writeFileSync(path.join(DIST, "robots.txt"), `${bots.map((b) => `User-agent: ${b}`).join("\n")}\nAllow: /\nDisallow: /search/\nDisallow: /admin/\n\nUser-agent: *\nAllow: /\nDisallow: /search/\nDisallow: /admin/\n\nSitemap: ${abs("/sitemap.xml")}\n`);
  // llms.txt: a plain-text map of the site's answers for AI assistants (emerging convention)
  const byCat = CATS.map((c) => [c, LIVE.filter((a) => a.category === c.slug)]).filter(([, l]) => l.length);
  const strip = (t) => t.replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  fs.writeFileSync(path.join(DIST, "llms.txt"), `# ${cfg.name}\n\n> ${cfg.tagline}. Independent and unofficial (not affiliated with Rockstar Games or Take-Two). Every key claim is confirmed by Rockstar, by our own play, or by checking it against trusted guides that played the game. Each page lists its sources and shows when it was last updated and verified.\n\nGTA VI release: ${fmtDate(cfg.launchDate)} on PlayStation 5 and Xbox Series X|S.\n${LIVEFEED.length ? `\nLatest update (${fmtLiveTime(LIVEFEED[0].time)}): ${strip(LIVEFEED[0].text)}\n- [Latest updates](${abs(LIVE_URL)})\n` : ""}\n${byCat.map(([c, l]) => `## ${c.name}\n\n${l.map((a) => `- [${a.title}](${abs(a.url)}): ${strip(a.answer || a.description)} (updated ${fmtMod(a)}; ${CONFIDENCE[a.confidence].label.toLowerCase()})`).join("\n")}`).join("\n\n")}${THEORIES.items.length ? `\n\n## Fan theories (speculation, not facts)\n\n${THEORIES.items.map((t) => `- [${t.title}](${abs(THEORIES_URL)}#${t.id}): ${t.summary} Status: ${THEORY_STATUS[t.status][0].toLowerCase()}.`).join("\n")}` : ""}\n\n## Full text\n\n- [llms-full.txt](${abs("/llms-full.txt")}): every article's answer and body in plain text\n`);
  fs.writeFileSync(path.join(DIST, "llms-full.txt"), LIVE.map((a) => `# ${a.title}\nURL: ${abs(a.url)}\nUpdated: ${fmtMod(a)} · Facts verified: ${fmtDate(a.lastVerified)} · Confidence: ${CONFIDENCE[a.confidence].label}\n\nQuick answer: ${strip(a.answer || a.description)}\n\n${strip(a.body.replace(/^\{\{.*\}\}$/gm, "").replace(/<!--[\s\S]*?-->/g, "")).trim()}\n\nSources:\n${a.sources.map((x) => `- ${x.title}: ${x.url}`).join("\n")}`).join("\n\n---\n\n") + "\n");
  if (cfg.indexNowKey) fs.writeFileSync(path.join(DIST, `${cfg.indexNowKey}.txt`), cfg.indexNowKey);
  const feedItems = LIVE.slice(0, 30).map((a) => `<item><title>${esc(a.title)}</title><link>${abs(a.url)}</link><guid>${abs(a.url)}</guid><pubDate>${new Date(modOf(a) === a.updatedAt ? a.updatedAt : a.updated + "T12:00:00Z").toUTCString()}</pubDate><description>${esc(a.description)}</description></item>`).join("");
  fs.writeFileSync(path.join(DIST, "feed.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(cfg.name)}</title><link>${abs("/")}</link><atom:link href="${abs("/feed.xml")}" rel="self" type="application/rss+xml"/><lastBuildDate>${NOW.toUTCString()}</lastBuildDate><description>${esc(cfg.tagline)}</description><language>${cfg.language}</language>${feedItems}</channel></rss>\n`);
  // Redirects (Cloudflare static assets): the empty Missions section was removed on 2026-12-15.
  const retiredLines = RETIRED.map((r) => { const to = r.to.startsWith("/") ? r.to : liveBy[r.to]?.url; return to ? `${r.from.replace(/\/$/, "")} ${to} 301\n${r.from} ${to} 301\n` : ""; }).join("");
  fs.writeFileSync(path.join(DIST, "_redirects"), "/missions /guides/ 301\n/missions/ /guides/ 301\n" + retiredLines);
  // Cloudflare Pages headers: security + caching
  fs.writeFileSync(path.join(DIST, "_headers"), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
/assets/*
  Cache-Control: public, max-age=604800
/admin/*
  X-Robots-Tag: noindex
`);
  if (cfg.ads.enabled && cfg.ads.adsenseClient) fs.writeFileSync(path.join(DIST, "ads.txt"), `google.com, ${cfg.ads.adsenseClient.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`);
}

// ---------- assets + admin ----------
fs.cpSync(path.join(ROOT, "assets"), path.join(DIST, "assets"), { recursive: true });
fs.cpSync(path.join(ROOT, "admin"), path.join(DIST, "admin"), { recursive: true });

// ---------- summary ----------
const scheduled = ALL.filter((a) => isScheduled(a, NOW));
const hidden = ALL.filter((a) => !isLive(a, NOW) && !isScheduled(a, NOW));
console.log(`Built ${LIVE.length} live articles, ${CATS.length} sections, ${PAGES.length} pages -> dist/${PREVIEW ? " (preview links)" : ""}`);
if (scheduled.length) console.log(`Scheduled: ${scheduled.map((a) => `${a.slug} (${a.publishDate})`).join(", ")}`);
if (hidden.length) console.log(`Not public (in the editorial pipeline): ${hidden.map((a) => `${a.slug} [${a.status}]`).join(", ")}`);
if (warnings.length) { console.log("\nWARNINGS:"); for (const w of warnings) console.log(" - " + w); if (process.env.STRICT === "1") process.exit(1); }
