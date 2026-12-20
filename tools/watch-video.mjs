#!/usr/bin/env node
// Watch or read a public YouTube video with Google's Gemini API (it sees the frames and hears the audio).
// Research only: what it returns is a LEAD to check, never a source on its own, and never something to quote on the site.
//
//   node tools/watch-video.mjs <youtube-url> [--transcript | --prompts | --ask "question"] [--from mm:ss --to mm:ss] [--out file]
//
//   --transcript  timestamped transcript of the speech
//   --prompts     every on-screen button prompt, menu and HUD text, with timestamps (default)
//   --ask "..."   your own question about the video
//
// The API key is a network secret on the cloud environment (header x-goog-api-key for generativelanguage.googleapis.com),
// added by the proxy; this script never sees it. Node's fetch needs NODE_USE_ENV_PROXY=1, which the script sets itself
// by re-running with it. Free tier: about 8 hours of YouTube video a day.
import fs from "node:fs";
import { spawnSync } from "node:child_process";

if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" } });
  process.exit(r.status ?? 1);
}

const args = process.argv.slice(2);
const url = args.find((a) => /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(a));
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
if (!url) { console.error("Usage: node tools/watch-video.mjs <youtube-url> [--transcript | --prompts | --ask \"question\"] [--from mm:ss --to mm:ss] [--out file]"); process.exit(2); }

const RULES = "This is Grand Theft Auto VI gameplay. Never describe story events, plot, mission plots or character fates. Be exact: copy on-screen text word for word, give timestamps as mm:ss, and write 'unclear' rather than guessing. Write PlayStation buttons as X, Circle, Square, Triangle (never 'Cross').";
const task = args.includes("--transcript")
  ? "Give a timestamped transcript of the spoken audio (narration or commentary), one line per sentence as [mm:ss] text. Skip in-game story dialogue; write [story dialogue] instead."
  : opt("--ask") || "List every on-screen button prompt, tutorial hint, objective, menu and HUD text you can read, with its timestamp and exact wording. Then list any menu screens shown (name and the options visible).";

const toSec = (t) => t && t.split(":").reduce((a, b) => a * 60 + Number(b), 0);
const video = { file_data: { file_uri: url } };
if (opt("--from") || opt("--to")) video.video_metadata = { ...(opt("--from") && { start_offset: `${toSec(opt("--from"))}s` }), ...(opt("--to") && { end_offset: `${toSec(opt("--to"))}s` }) };
const body = JSON.stringify({ contents: [{ parts: [video, { text: `${RULES}\n\n${task}` }] }] });

// Newest first; busy (503) or retired (404) models fall through to the next.
const MODELS = (process.env.GEMINI_MODELS || "gemini-3.8-flash,gemini-3.7-flash,gemini-3.5-flash,gemini-flash-latest").split(",");
let lastErr = "";
for (const model of MODELS) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "content-type": "application/json" }, body });
    const d = await res.json().catch(() => ({}));
    if (res.ok) {
      const text = (d.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
      const out = `# ${url}\n# model: ${model}, tokens: ${d.usageMetadata?.promptTokenCount ?? "?"} — a lead to verify, not a source\n\n${text}\n`;
      if (opt("--out")) fs.writeFileSync(opt("--out"), out); else process.stdout.write(out);
      process.exit(0);
    }
    lastErr = `${model}: HTTP ${res.status} ${d.error?.message || ""}`;
    if (res.status === 503 || res.status === 429) { await new Promise((r) => setTimeout(r, 5000)); continue; }
    break; // 404/400: try the next model
  }
}
console.error(`watch-video failed. Last error: ${lastErr}`);
process.exit(1);
