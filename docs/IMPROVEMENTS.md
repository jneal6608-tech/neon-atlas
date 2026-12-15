# Site improvements (nightly site review)

The nightly run reviews the whole site from many angles (search, AI answers, accuracy, readers, interface and visuals,
speed, ads readiness, content and sourcing, trust) and keeps this list. The goal it judges by: people arrive from Google
and AI search, get the exact answer, keep browsing, and see ads.

- **Proposed:** ideas waiting for the user's yes, ranked by impact on the goal and effort.
- **Approved:** the user said yes; the nightly run builds up to 2 per night.
- **Done:** shipped, with the PR.

Small, safe fixes (wording, links, alt text, metadata, broken things) skip the list and go straight into the nightly PR.

## Proposed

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

- 2026-12-15: removed pre-release language and visible source counts site-wide; Strangers & Freaks rebuilt from the
  game's real scope (user request).
