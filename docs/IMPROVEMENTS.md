# Site improvements (nightly site review)

The nightly run reviews the whole site from many angles (search, AI answers, accuracy, readers, interface and visuals,
speed, ads readiness, content and sourcing, trust) and keeps this list. The goal it judges by: people arrive from Google
and AI search, get the exact answer, keep browsing, and see ads.

## AdSense approval: Pass / Fix / Needs me (updated 2026-12-15 review)

Verdict: **not yet** (close). Policies re-read via search on 2026-12-15 (Google's help pages were blocked from the review
machine): nothing new in the AdSense Program or Publisher Policies that affects us. Search spam policies: the **December
2026 spam update** is rolling out (fifth of the year); since May 2026 the spam policies also cover manipulating AI
Overviews / AI Mode answers; since April 2026 "back button hijacking" is a spam violation (we do none of this).

**Pass**
- ads.txt (`google.com, pub-1342898006615155, DIRECT, f08c47fec0942fa0`), AdSense script on every page, robots.txt lets Google's ad crawler in.
- About, Editorial standards, Contact & corrections, Privacy and Affiliate disclosure linked in every page footer.
- Phone navigation: menu button works, no sideways scroll at 390 px; search works; breadcrumbs on every page.
- No empty sections: /missions/ 301s to /guides/, nothing links to it, not in the sitemap; the stale "Planned coverage" lists on section pages were removed tonight.
- 132 published articles, all with sources, dates and labels; no generated art (check passes); story spoilers boxed.
- Restricted content: violence, drugs and nudity appear only as factual game descriptions (age-rating guide, in-game names such as Cocaine Flamingos); no shocking images found on the pages looked at.

**Fix (we can do it)**
- **52 of 132 pages (39%) have nothing of our own**: no screenshot, no own-play source, compiled only from other guides. This is the biggest "low-value / replicated content" risk. See proposal 1.
- 6 pages under 400 words: character-quiz (76), first-10-minutes (144), trailers (289), game-awards (349), launch-week-everything-confirmed (358), release-date-time (387).
- Overlap: release-date-time and launch-week-everything-confirmed cover the same release facts (proposal 2).
- Privacy page is out of date: says "Cloudflare Pages" (we run on a Cloudflare Worker), doesn't mention the theory-vote cookie, dated Nov 15 (proposal 4; wording is the user's call).
- The "Live" launch-updates page and nav item still read as launch week, four weeks later (proposal 5).
- Speed: /vehicles/gta-6-car-customization/ transfers about 3 MB locally (heaviest page); compress or lazy-load its inline screenshots.

**Needs me (only the user can do it)**
- **Consent:** the privacy page promises EEA/UK/Swiss visitors a consent prompt, but the site has no consent tool of its own. Turn on AdSense → Privacy & messaging → European regulations message (Google's certified CMP) and check that GTM/GA waits for it.
- Screenshots for the 52 pages with nothing original (start with the cited and highest-traffic ones).
- Yes/no on the merges and noindex below; consider a contact address on the domain (contact@neonatlasguide.com via Cloudflare Email Routing) instead of a Gmail address.

- **Proposed:** ideas waiting for the user's yes, ranked by impact on the goal and effort.
- **Approved:** the user said yes; the nightly run builds up to 2 per night.
- **Done:** shipped, with the PR.

Small, safe fixes (wording, links, alt text, metadata, broken things) skip the list and go straight into the nightly PR.

## Proposed

### Ranked by impact x effort (2026-12-15 review; for the user's yes)
1. **Something of our own on every page (biggest AdSense blocker).** 52 pages have no screenshot and no own-play
   source. For each: one of the user's screenshots (cover + one inline) and one line of what our play showed. Highest
   first: randys-wish-list, cheats, editions, trophy-list, safe-locations, hidden-packages, waink-scan-locations,
   stuck-on-loading-screen, tattoo-studios, motorcycles. Add these to docs/SCREENSHOTS.md. (High impact, needs screenshots.)
2. **Merge gta-6-release-date-time into gta-6-launch-week-everything-confirmed** (one "GTA 6 release facts" page, 301
   the other). Both are under 400 words and answer the same question. (High, small.)
3. **Thin pages:** noindex gta-6-character-quiz (76 words, a widget) and gta-6-first-10-minutes (144 words, a video
   with no write-up) until they have real text, or write a spoiler-free "what the opening teaches you" (controls,
   tutorials) for the video page; deepen trailers and game-awards past 400 words or fold game-awards into the news feed. (High, small.)
4. **Privacy page refresh** (user's wording call): "Cloudflare" not "Cloudflare Pages"; add the anonymous theory-vote
   cookie; name the consent message once it's on; new date. (Medium, tiny.)
5. **Retire the "launch" framing of the live page:** nav "Live" → "Latest", page title "GTA 6 news and updates feed"
   (same URL). (Medium, small.)
6. **Clear "which page do I want" lines in overlapping clusters** (not merges): stats (gyms-strength-cardio-focus,
   permanent-stat-boosts, eat-sleep-fitness), weapons (best-guns, free-unique-weapons, weapons-list,
   ammu-nation-weapons), selling (how-to-sell-cars, randys-wish-list, fence-stolen-goods): one sentence near the top of
   each pointing to its siblings, and each answers only its own question. (Medium, small.)
7. **Rename three pre-launch slugs with 301s:** gta-6-story-what-we-know, gta-6-vehicles-named-so-far,
   gta-6-launch-week-everything-confirmed. Low priority: they rank, and the visible titles are already fixed. (Low, small.)
8. **Ad slot plan for after approval:** first in-article slot after the first section (never between the title and the
   quick answer), one at article end, sidebar on desktop only; keep the picture-first top of page ad-free. (Medium, small.)

### What Search Console says (Dec 7–13 export, 10,007 impressions, 24 clicks; read this before acting on CTR)
- **Most impressions come from Google's AI answers (AI Mode / AI Overviews), not blue links.** Proof: hundreds of
  follow-up questions at position 1–2 that only make sense in a chat ("i'm in chapter 3", "show me a map", "it's not
  letting me register", "can you show it to me on the map?", "fammi vedere in mappa", "trimitemi o poza", "ja, bitte"),
  and daily impressions jumped from ~300–700 to ~2,900 on Dec 11–13 while CTR fell to 0.1%. Google's AI is citing our
  pages as its source. That's good (we're trusted), but **don't treat the low CTR as a bad title**: the report's CTR
  benchmark assumes blue links. Do not rewrite titles of the cited pages just for CTR.
- **What earns the click from an AI answer is what the AI can't give:** people keep asking it for a **map** and a
  **picture**. Pages that put our own screenshot, a map/location picture and a checklist near the top give a reason to
  click. Top cited pages: WAiNK car scanner (2,380 impr, 0 clicks), wanted level (1,308), healing & body armor (1,111),
  how to save (415), gas (370), 100% completion (367), phone while driving (191), map (181), fence (129).
- **Mobile is 88% of impressions.** Many questions are in Italian, French, German, Spanish, Portuguese, Polish, Romanian.
- **Blue-link wins are in fighting:** the fighting page (1,723 impr, 10 of 24 clicks) ranks 5–9 for the slap cluster.

### Nightly content priorities from real questions (no approval needed: this is the normal guide work)
1. **Registering cars** (biggest cluster): how to register, why you can't ("it's not letting me register", "greyed out"),
   standard vs advanced trackers and when they unlock, removing a tracker, swap plates, Moses, key cloner and slim jim,
   selling stolen cars, registering for free. Check gta-6-vehicle-trackers, pay-n-spray, how-to-steal-cars and the
   WAiNK page answer each one in a FAQ; consider a dedicated "how to register a car" guide.
2. **Heat and wanted level:** how long heat takes to clear (2 stars, 3 stars), red vs white vs blue stars, best way to lose police.
3. **Healing:** adrenaline (where to get, buy, how to take), medkit/first aid, how to put on body armor, "i keep dying".
4. **Fighting extras:** shove/push, throw someone (off a building), headlock, stomp, tie someone up, block, slam cars/trucks.
5. **Weapons handling:** equip/holster/hide a gun, unequip all.
6. **Flight school / pilot license** (several queries; the planes page ranks 12.7): answer it in the planes guide.
7. **Saving:** turn autosave off, manual save; **gas:** where to get petrol, gas prices; **car alarm:** how to turn it off.
8. **Editions:** "standard vs ultimate" and "$79.99 vs $99.99" rank 14–29: the editions page needs a sharper answer and comparison table.
9. **Striking distance (positions 8–35):** garages-properties (34), editions (23), criminal-profile (14.5), planes (12.7), golf (11.9), can-you-buy-cars (11.8).

### Accuracy to re-check (found in the 2026-12-15 cleanup; nightly re-checks these first)
- UFO quest start: permanent-stat-boosts says "Bump" (stargazing) starts it; ufo-aliens and port-gellhorn-collectibles say "Bud" is a separate encounter.
- ufo-aliens puts Capri in Kelly County and Ambrosia in Lummox County; other pages say Mariana and Kelly.
- Jet Ski Dog: random-events says Gambit Bay, pets-dogs says off Key Lento.
- No Flusher tags: we say 15, one games.gg page lists 23.
- Weapons: our Progress → Weapons → Guns tab lists 52 entries; PowerPyx and FinalBoss count 53 guns (66 total). Recount the Melee and Explosives tabs, and find which gun the guides count that our tab does not.
- Pay 'n' Sprays: we say 19, Dexerto says 20.
- all-cars-list off-road class lists 9 names but the in-game count is 8.
- meditation-spots lists 10 spots but says the counter reaches 18.
- Standout vehicles: our stats page showed 267, guides say 281 (waiting on the user's screenshot).
- editions: Ultimate item notes come from guides missing from its sources; launch-week names Engadget without a source.
- gta-6-online-what-we-know (unpublished) is a pre-release draft: rewrite from research or retire.
- Kenton's treasures: our own game lists a wreck "Nuestra Señora del Ocio" (Key Lento, 10 doubloons) that guides' 7-set list doesn't have; reconcile names, sets and counts.
- Standout styles: our game shows 17 Ultra-Luxe (PowerPyx 19); re-check the other style counts against the user's screenshots.
- how-to-sell-cars (2026-12-15): the CONFIRMED box states a Pay 'n' Spray daily limit, but only games.gg gives a number (3); Randy pays "$3,000–$20,000+" and has 22 cars per randys-wish-list, while other guides say $30,000–35,000 and 16–17 cars; Vitello $17,150 needs its source.
- patch-notes says "nothing newer had arrived by December 11" (still true on Dec 15: refresh the date); the Dec 8 live entry says the patch fixed a money glitch, outlets disagree.

## Approved

- **Picture-first top of page on the AI-cited pages** (user yes, 2026-12-15): our screenshot or a location picture
  plus a "jump to map/checklist" button right under the quick answer, starting with WAiNK car scanner, wanted level,
  healing & body armor, how to save, gas, 100% completion, phone while driving, map, fence. Use the user's screenshots
  when they arrive; official Rockstar art until then. Build it as a template feature (one change in src/build.mjs plus
  front-matter), then roll it out page by page.
- **Translations** (user yes, 2026-12-15): Spanish, French, Italian, German and Portuguese versions of the top cited
  pages. Plan it before building: URL scheme (/es/, /fr/ ...), hreflang tags, sitemap entries, a language switcher,
  translated titles/descriptions/answers, and a rule that a translation is redone whenever the English page changes.
  Write the plan into this file first, then build the plumbing, then translate 2-3 top pages a night. Translations are
  ours (written by Claude from our own English page), never machine-copied from other sites, and keep every
  confirmed/reported label and the no-spoiler rule.

## Done

- 2026-12-15 review: home hero and search placeholders no longer pre-launch ("pre-load size"); Guides, Characters and
  Vehicles section descriptions rewritten for the released game; stale "Planned coverage" lists removed; reader-visible
  source counts removed (live feed, four update-history notes); live-blog schema no longer ends on Dec 1; how-to-sell-cars
  cover made from the user's Pay 'n' Spray screenshot.
- 2026-12-15: removed pre-release language and visible source counts site-wide; Strangers & Freaks rebuilt from the
  game's real scope (user request).
