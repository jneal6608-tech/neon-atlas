# Neon Atlas

This repository has two parts:

1. **The website** (everything outside `studio/`): Neon Atlas, an unofficial, independent GTA VI guide at
   neonatlasguide.com. How it works, its content rules and its commands are in `README.md` and `docs/`. Run `npm test`
   before any site change is called done.
2. **The video studio** (`studio/`): the user's own GTA 6 gameplay and voice turned into YouTube guides, explainers,
   theories, top-N Shorts and gameplay uploads. Its rules are in `studio/CLAUDE.md` and its decisions in
   `studio/BRIEF.md`: read both before any studio work.

## Always

- **Pushing to `main` deploys the live website** (`.github/workflows/deploy.yml`). Work on a branch; changes reach `main`
  by pull request, and Claude merges only after asking the user and getting a yes for that pull request.
- Neon Atlas is unofficial: never present it as Rockstar Games or Take-Two, on the site or in a video.
- Raw gameplay footage never goes in git.
- **No generated or AI art, ever.** Every picture on the site (article heroes, cards, share images, theory images,
  inline images) is a real GTA VI picture: an official Rockstar image or our own gameplay screenshot
  (`assets/ours/art/` or `assets/uploads/`). Screenshots are cropped to the game screen only (no room, no people, no
  reflections) and saved fresh so photo metadata is removed. This applies to new articles and to any existing page.
- **Spoilers are hidden until clicked.** Every story spoiler on the site goes in a `> [!SPOILER]` box (a "View spoiler"
  button reveals it). Never put a spoiler in a title, description, quick answer, heading, picture or thumbnail; a FAQ
  whose answer is a spoiler ends its question with "(spoilers)". This applies to new articles and to any existing page.
- **No story spoilers in new content (user rule, 2026-11-20).** New articles cover game features only (activities,
  unlocks, money, systems, controls, tips). Never write story events, plot twists, mission plots, character fates or
  endings, not even in a spoiler box. If a feature unlocks through the story, say "unlocks as you progress the story".
- **The user is not the only source.** Research what other players and gaming sites report (articles, forums and
  YouTube videos from people who clearly played the game), write it in our own words with real sources.
- **Publish confirmed facts only (user rule, 2026-12-20: "if it's reported... don't even add it. That just makes it
  look AI generated").** New content states only confirmed facts. Anything not yet confirmed goes in
  `data/pending-claims.json` (internal notes, never shown to readers), not on the page. Existing "reported" boxes and
  "players report / guides say" wording come off gradually: about 10 pages a night, most-visited first, each claim is
  either confirmed (publish it plainly) or moved to pending-claims.json; pending claims are re-checked each night and
  deleted if they turn out wrong.
- **The PlayStation button is "X", never "Cross" (user rule, 2026-12-20: "Everyone calls it X").** Buttons are written
  PS5 first, then Xbox (**X / A**).
- **Three ways to confirm (user rule, 2026-12-04).** A claim is confirmed when (1) Rockstar or the platform holder
  states it, (2) our own play shows it, or (3) **confirmed by agreement**: at least three independent trusted sources
  (established gaming outlets or guide sites that clearly played the game themselves, not one outlet repeating
  another) say the same specific thing (same button, number, place or price), no trusted source contradicts it, nothing
  in our own play contradicts it, and Claude has checked it and judges it correct. Use `> [!CONFIRMED]` and state the fact plainly: **readers never see source counts or "confirmed by several outlets"** (user rule, 2026-12-15: "that's just for us to know"). Keep every agreeing source in the page's frontmatter `sources:` list and in data/corrections.json. If sources
  disagree, or there are fewer than three, it stays in pending-claims.json, off the page. If later evidence contradicts it, downgrade and log it. **If verified sources agree on something that contradicts the user's own play, go with the sources (user rule, 2026-12-21: "take their word over mine")**; note the conflict in pending-claims.json for the user to recheck.
- **Match every screenshot the user sends to the checklist (user rule, 2026-12-15).** Work out which item each photo
  is on the user's screenshot checklist (https://claude.ai/artifact/TtqP3eTYf2v4VvxjiK3aKT), tick it there, use it
  where it fits, and tell the user what each photo counted as and what it is still missing.
- **The checklist artifact is the only screenshot list (user rule, 2026-12-20: "don't use screenshots.md, use the
  artifact").** New shots go into it as items (id, group, title, where/what/when, page, reference link); used ones are
  ticked in its `done.json`. Always read the live artifact and its `done.json` first so the user's own ticks are kept,
  and add to them, never replace them. `docs/SCREENSHOTS.md` is retired.
- **Use the user's own game pictures first.** When the user has sent screenshots for a topic, use one as that article's
  cover (`assets/ours/art/<slug>.jpg`, `-card`, `-share`), which the build prefers over official Rockstar art, so covers
  vary and show real gameplay. Every new post gets `publishedAt` (exact time) so Recent news lists it first.
- **The game is out (user rule, 2026-12-15).** It released November 19, 2026. No pre-release language anywhere: no
  "so far", "what we know", "expected", "will", "hasn't confirmed", trailer or leak evidence. Write about the game as it
  is now, from sources that played it.
- **Exact, never overclaimed (user rule, 2026-12-15).** Never title or describe a list as "every", "all" or "complete"
  unless it matches the full in-game list (an in-game total or Rockstar's number); otherwise say how many we verified.
  Trophies are a fun fact, never the reason a list stops. Guides say exactly where (area + landmark), how, and when
  (chapter, time of day, who can play), with pictures.
- **The site's goal:** people arrive from Google and AI search, get the exact answer, keep browsing, and see ads (the
  income source once ads are approved). Judge every improvement by that.

