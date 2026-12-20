#!/usr/bin/env node
// Find GTA VI videos on YouTube with the YouTube Data API v3, so research (and tools/watch-video.mjs) can use them.
//
//   node tools/find-videos.mjs "gta 6 ufo location" [--order relevance|viewCount|date] [--max 10] [--days 30] [--comments VIDEO_ID]
//
// Prints each video's id, title, channel, views, length and date. --comments VIDEO_ID prints its top comments instead
// (to see what players ask). The key is a network secret on the cloud environment (header x-goog-api-key for
// youtube.googleapis.com), added by the proxy; this script never sees it. Free quota: 10,000 units a day, and a search
// costs 100, so about 90 searches a day; keep to what the night needs.
import { spawnSync } from "node:child_process";

if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" } });
  process.exit(r.status ?? 1);
}
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const API = "https://youtube.googleapis.com/youtube/v3/";
const get = async (path, params) => {
  const res = await fetch(API + path + "?" + new URLSearchParams(params));
  const d = await res.json().catch(() => ({}));
  if (!res.ok) { console.error(`YouTube API ${res.status}: ${d.error?.message || "error"}`); process.exit(1); }
  return d;
};
const dur = (iso = "") => { const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || []; const s = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

if (opt("--comments")) {
  const d = await get("commentThreads", { part: "snippet", videoId: opt("--comments"), order: "relevance", maxResults: opt("--max", "30"), textFormat: "plainText" });
  for (const t of d.items || []) { const c = t.snippet.topLevelComment.snippet; console.log(`[${c.likeCount} likes] ${c.textDisplay.replace(/\s+/g, " ").slice(0, 300)}`); }
  process.exit(0);
}
const q = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
if (!q) { console.error('Usage: node tools/find-videos.mjs "search words" [--order relevance|viewCount|date] [--max 10] [--days 30] [--comments VIDEO_ID]'); process.exit(2); }
const params = { part: "snippet", type: "video", q, order: opt("--order", "relevance"), maxResults: opt("--max", "10"), relevanceLanguage: "en" };
if (opt("--days")) params.publishedAfter = new Date(Date.now() - opt("--days") * 864e5).toISOString();
const s = await get("search", params);
const ids = (s.items || []).map((i) => i.id.videoId).filter(Boolean);
if (!ids.length) { console.log("No videos found."); process.exit(0); }
const v = await get("videos", { part: "snippet,statistics,contentDetails", id: ids.join(",") });
for (const x of v.items || []) {
  console.log(`${x.id} | ${x.snippet.title} | ${x.snippet.channelTitle} | ${Number(x.statistics.viewCount || 0).toLocaleString("en-US")} views | ${dur(x.contentDetails.duration)} | ${x.snippet.publishedAt.slice(0, 10)} | https://www.youtube.com/watch?v=${x.id}`);
}
