# Site improvements (nightly site review)

The nightly run reviews the whole site from many angles (search, AI answers, accuracy, readers, interface and visuals,
speed, ads readiness, content and sourcing, trust) and keeps this list. The goal it judges by: people arrive from Google
and AI search, get the exact answer, keep browsing, and see ads.

## AdSense approval: Pass / Fix / Needs me (updated 2026-12-21 review)

Verdict: **closer, not yet** (review request planned Dec 28–29). **123 live pages, 1 thin** (was 6), 15 worth a look,
2 overlapping pairs. What a reviewer still notices: "reported" labels on 74 pages, 27 pages with no picture of our own,
and two near-empty sections. Policies read directly tonight, **nothing new since Dec 20**: Program policies last updated
Aug 4, 2026; newest change-log entries are the AdSense for Search merge (effective Jan 17, 2027) and the Oct 22, 2026
video-inventory change, neither touches us; same 17 spam-policy sections; the site-approval page still asks for
"high-quality, original" content. The January 2027 core update (from Dec 16) is still listed without an end date: don't
react to ranking swings.

**Pass**
- **Consent:** the owner published the European and US-states messages in AdSense, and on 2026-12-21 the live site was
  seen loading Google's fundingchoicesmessages.google.com script. The dialog only shows to visitors in those regions, so
  we have not seen it ourselves. Not checked: whether Analytics (GTM) waits for the choice.
- ads.txt, the AdSense script, robots.txt; About, Editorial standards, Contact & corrections, Privacy and Affiliate
  disclosure in every footer. Contact has a form (it opens the visitor's email app) and an address.
- Thin and overlapping pages: 10 pages retired with 301s in two nights. No placeholders, no generated art.
- Phone and desktop walk (18 pages, both sizes): no sideways scroll, script errors, broken images or missing alt text.
- Restricted content: factual game description; covers are the owner's call ("Keep covers", 2026-12-18).

**Fix (we can do it)**
- **Unverified wording:** 74 of 123 pages carry a `[!REPORTED]`/`[!UNCONFIRMED]` box and 59 say "players report / guides
  say / reportedly" (was 94 and 73). The "Confirmed + reported" badge is on those 74 pages (was 105). At 20 pages a
  night that takes about 4 more nights, done around Dec 25. Proposal 2.
- **Own pictures: 96 of 123 pages (78%).** Without: arcade, bret-target-decks, character-quiz, cocaine-flamingos,
  demolition-derby, drone-races, fishing, free-month-gta-plus, ghost-ship-lighthouse, hunting, kraken, luxury-watches,
  magazines-styles, no-flusher-tags, parachute-base-jumps, patch-notes, physical-copy-no-disc, pre-load-guide,
  president-russo, secret-bunker-tank, shooting-range, stealth-whistle-tag, strangers-and-freaks, stunt-jumps,
  tattoo-studios, ufo-aliens, wymans-cars. Proposal 1.
- **Near-empty sections:** News shows 1 card, Characters 2. Proposal 3.
- **Short pages the thin tool exempts:** first-10-minutes (194 words + our video), character-quiz. Proposal 8.
- Privacy page dated Nov 15 (proposal 9); "Live" with a red dot reads as launch week (proposal 10).

**Needs me (only the user can do it)**
- Screenshots for the 27 pages above (one cover + one inline each). Still frames may come **only from our own videos**,
  never from other creators' embedded videos.
- Yes/no on the proposals; consider contact@neonatlasguide.com instead of a Gmail address.

- **Proposed:** ideas waiting for the user's yes, ranked by impact on the goal and effort.
- **Approved:** the user said yes; the nightly run builds up to 2 per night.
- **Done:** shipped, with the PR.
- **Declined by the owner:** not proposed again.

Small, safe fixes (wording, links, alt text, metadata, broken things) skip the list and go straight into the nightly PR.

## Proposed

### Ranked by impact x effort (2026-12-21 review; deep angle: interface and visuals)

1. **Something of our own on every page.** 27 pages (list above): one of the user's screenshots or a frame from our own
   video, plus one line of what our play showed. First: kraken (1,751 impressions), hunting (2,002),
   strangers-and-freaks, stunt-jumps, cocaine-flamingos, luxury-watches, patch-notes (the console's version screen),
   tattoo-studios, no-flusher-tags, shooting-range. (High, needs screenshots.)
2. **Finish removing "Reported" before Dec 28.** (a) Cleanup already runs at 20 pages a night: keep it there. (b) Set the badge
   automatically from the page (no reported box = "Confirmed"). (c) **NEW:** every outside source is tagged with a
   yellow **REPORTED** label under a note saying it's reporting "we could not check", even on fully confirmed pages
   (fence shows 12); call them "Guide" or "Outlet" and drop that sentence. (d) Shorten the home page's "How to read our
   labels" box: it lists Unconfirmed, Prediction and Fan theory, and "three or more independent trusted outlets", which
   the "readers never see source counts" rule rules out. (High, small.)
3. **Fix the near-empty News and Characters sections.** List the live updates page as a News card, or fold News into
   "Latest". Give Characters the relationship-levels, how-to-switch and strangers-and-freaks guides. (High for the
   review, small.)
4. **NEW: Group the big category pages.** Gameplay is 64 equal cards in one list, **31,900 px** on a phone (about 38
   screens). Add topic groups (Money, Police, Fighting & weapons, Activities, Secrets, Phone & menus) with jump chips on
   top and compact picture-left rows on phones. (High for browsing, medium.)
5. **Compact table cards on phones.** Each row is a ~250–320 px card with the tick box and "#" on lines of their own:
   stunt-jumps is 52,800 px, easter-eggs 27,800, and the 7 fences take almost 2,000. Put tick + name on one line, small
   values side by side, and add "Hide found" and a page-wide total. (High, small.)
6. **Next step before the sources on phones.** Move "Up next" above Sources, or fold Sources into a
   `<details>` that stays in the HTML; show 3 compact related cards, not 6 big ones. (Medium-high, small.)
7. **NEW: Don't show the same picture twice.** On about 35 pages the first inline picture is the cover again (fence,
   random-events, wanted-level, how-to-steal-cars, healing). Use a second shot, or show the cover only. Also
   hidden-packages leads with Rockstar art although it has our own Collections screenshot. (Medium-high, small.)
8. **Thin and overlapping leftovers:** merge nitrous-boost into fastest-cars and secret-bunker-tank into
   president-russo-conspiracy; give first-10-minutes a spoiler-free "what the opening teaches you" and character-quiz a
   short paragraph on each character. (Medium-high, small.)
9. **Privacy page refresh** (user's wording call): "Cloudflare" not "Cloudflare Pages"; checklist ticks (browser only),
   the theory-vote cookie, click-to-load YouTube; the form opens your email app; name the consent message; new date.
   (Medium, tiny.)
10. **Retire the "launch" framing of the live page:** nav "Live" → "Latest", same URL. The home "Latest updates" box is
    three notes about boxed-copy stock: show guide changes and patches there instead. (Medium, small.)
11. **Cross-page completion tracker.** The 100% checklist reads the ticks people make on each collectible page and shows
    "Stunt jumps 37/130" with a "continue" link. No account, no server. (Medium-high for returning visitors, medium.)
12. **Lighter covers on phones.** Covers average ~250 KB and go to every screen; the 800 px `-card` file exists. Add
    `srcset`/`sizes`. (Medium, tiny.)
13. **Empty search page:** show 8 popular questions as chips; rank title and answer matches above body matches.
    (Medium, small.)
14. **NEW: Tighter page tops on phones.** The breadcrumb repeats the title over 2 lines, and some quick answers are
    paragraphs (easter-eggs lists 8 things). Hide the last crumb on phones; keep quick answers near 50 words, which AI
    answers also quote more cleanly. (Medium, small.)
15. **"Which page do I want" lines in overlapping clusters:** weapons (free-unique-weapons ↔ weapons-list 50%), stats,
    selling, money. One sentence near the top of each. (Medium, small.)
16. **Sharper covers** for radio-stations, vehicle-menu-radio-podcasts, fighting-weave-tackle, healing-body-armor,
    photo-studio, from the same sets. Drop it if "Keep covers" covers these too. (Medium, small.)
17. **Ad slot plan for after approval:** first slot after the first section (never between title and quick answer), one
    at article end, sidebar on desktop only, never inside a checklist. (Medium, small.)
18. **Rename gta-6-launch-night-checklist** (title already "First Hours Checklist") with a 301. (Low, small.)

### What Search Console says (read this before acting on CTR)
- **New export (Nov 15 – Dec 18, imported 2026-12-20): 41,501 impressions, 386 clicks.** The fighting page is the
  site: **61,772 page impressions, 621 clicks, position 7.9**; the slap / punch / body-slam / fight / tackle queries
  sit at 7–10. "How to punch" (2,340) and "how to fight" (1,506) have **0 clicks** at 9.8–10.1 while slap queries
  get 1–5%: competitors (Mobalytics, allthings.how, GTABase, Dexerto) title on "punch, block, dodge". Next AI-cited
  big pages: pause-menu-stats (15,596, position 2.4), gas-refuel (15,490, 3.3), WAiNK (15,126, 2.9), ammu-nation
  (7,053), car-customization (4,967), fence (4,722, 0 clicks).
- Earlier export (Dec 7–13, 10,007 impressions, 24 clicks), still true:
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
9. **Striking distance (positions 8–35):** garages-properties (34), editions (23), criminal-profile (14.5), planes (12.7), golf (11.9).

### Accuracy to re-check (found in the 2026-12-15 cleanup; nightly re-checks these first)
- stock-market-investments (2026-12-16): the page calls Family Savings the "likeliest fit" for the stats line "Investments made" ($91,000 for Lucia), but our own BuckMe screen showed only $7,000 in the shared Family Savings. Unless the two screenshots are from very different times, they don't fit: check in-game, then reword.
- stock-market-investments: "Before Chapter 2, Checking and cash don't carry over, but Family Savings does" rests on guides only; check it, and check it isn't a story detail.
- UFO quest start: permanent-stat-boosts says "Bump" (stargazing) starts it; ufo-aliens and port-gellhorn-collectibles say "Bud" is a separate encounter.
- ufo-aliens puts Capri in Kelly County and Ambrosia in Lummox County; other pages say Mariana and Kelly.
- best-guns and weapons-list (2026-12-21): the Deever Tech DSG and Kozlov KZ-59 are given as Expanded stores only, but allthings.how lists the DSG at Pawn & Gun (Port Gellhorn) and the KZ-59 at Zenon's Pawn Shop (La Perle). Prices match. Check in a store menu.
- No Flusher tags: we say 15, one games.gg page lists 23. The no-flusher-tags title and description say "All 15" / "Every": keep only if the game's No Flusher tab shows /15 (a screenshot settles it); otherwise "15 locations".
- Weapons: our Progress → Weapons → Guns tab lists 52 entries; PowerPyx and FinalBoss count 53 guns (66 total). Recount the Melee and Explosives tabs, and find which gun the guides count that our tab does not.
- Pay 'n' Sprays: we say 19, Dexerto says 20.
- all-cars-list off-road class lists 9 names but the in-game count is 8.
- Standout vehicles: our stats page showed 267, guides say 281 (waiting on the user's screenshot).
- editions: Ultimate item notes come from guides missing from its sources.
- gta-6-online-what-we-know (unpublished) is a pre-release draft: rewrite from research or retire.
- Kenton's treasures: our own game lists a wreck "Nuestra Señora del Ocio" (Key Lento, 10 doubloons) that guides' 7-set list doesn't have; reconcile names, sets and counts.
- Standout styles: our game shows 17 Ultra-Luxe (PowerPyx 19); re-check the other style counts against the user's screenshots.
- how-to-sell-cars (2026-12-15): the CONFIRMED box states a Pay 'n' Spray daily limit, but only games.gg gives a number (3); Randy pays "$3,000–$20,000+" and has 22 cars per randys-wish-list, while other guides say $30,000–35,000 and 16–17 cars; Vitello $17,150 needs its source. (2026-12-16 review: PowerPyx's per-car payouts match ours, Vitello $17,150 included, and randys-wish-list now explains the 19/20/22 count; GTABase's "upward of $30,000" is the outlier. Only the Pay 'n' Spray daily limit is still open.)
- patch-notes: date refreshed to December 20 (2026-12-19 review; still nothing after December 8). The Dec 8 live entry says the patch fixed a money glitch, outlets disagree.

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

- 2026-12-21 review (deep angle: interface and visuals): **"accessed Invalid Date"** no longer shows in source lists
  (189 times on 66 pages) or update histories (4 pages); phone table labels no longer show code like "What&#39;s there"
  (13 pages); `npm run check` now fails on either. Empty table cells hidden on phones, home Search button text centred,
  inline pictures get width/height so text doesn't jump. Badge set to "Confirmed" on the 9 pages the Dec 20 cleanup had
  already settled. The daily report's "no page targets it" check now also reads the search title, slug, FAQs and answer,
  so "how to slap / punch" maps to the fighting page. Accuracy audit (drone-races, best-guns, first-person-mode):
  no confirmed errors; one store question added above. Same night, by the writers: vehicles-named-so-far merged into
  editions, shipwreck-treasure into scuba, can-you-buy-cars into how-to-steal-cars; release-date and random-events deepened.
- 2026-12-20 review (readers on phones): stale "Updated" dates fixed site-wide (byline, schema, sitemap, RSS); 404 page
  shows the most-read guides; section blurbs reworded; magazines-styles explains the 79 Styles. Audit: no errors.
- 2026-12-19 review: patch-notes re-checked; 100% checklist links the collectibles hub. Audit of 5 pages: no errors.
- 2026-12-18 review: fighting search title keeps "Slap Button"; "every official trailer" removed; best-guns linked from
  two guides; buckme-bank Family Savings cap ($5,000). Audit of 5 pages: no errors.
- 2026-12-17 review: nine own-screenshot sources point at the screenshot itself; overclaiming section blurbs fixed;
  meditation-spots explains 10 spots = 18 meditations.
- 2026-12-16 review: two games.gg source links fixed.
- 2026-12-15 review: pre-release language, "Planned coverage" lists and visible source counts removed site-wide;
  Strangers & Freaks rebuilt from the game's real scope (user request).

## Declined by the owner

- 2026-12-18: swapping the suggestive covers (cheats, character-quiz, bank-vaults-armored-trucks, random-events) for
  other images. Owner: "Keep covers". Not proposed again.
