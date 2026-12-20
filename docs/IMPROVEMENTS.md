# Site improvements (nightly site review)

The nightly run reviews the whole site from many angles (search, AI answers, accuracy, readers, interface and visuals,
speed, ads readiness, content and sourcing, trust) and keeps this list. The goal it judges by: people arrive from Google
and AI search, get the exact answer, keep browsing, and see ads.

## AdSense approval: Pass / Fix / Needs me (updated 2026-12-19 review)

Verdict: **not yet** (closer: own-element pages 103 → 105 of 133, 78.9%). Policies read directly tonight. AdSense
Program policies: still last updated **Aug 4, 2026**. AdSense policy change log: newest entry is still the AdSense for
Search / Search ads merge effective **Jan 17, 2027** (doesn't touch us). Publisher Policies change log: newest is still
the Oct 22, 2026 video-inventory change; the Publisher Policies have no general AI-content rule, but they bar ads on
screens "without publisher-content or with low-value content". Search spam policies: still last updated **Nov 23,
2026**, same 17 sections (scaled content abuse and site reputation abuse are the ones that matter for a fast-growing
guide site). Search Status Dashboard: the **January 2027 core update** (from Dec 16) is still rolling out; first time
noted here: a **December 2026 spam update** ran Dec 8 (1 day, 4 hours, finished). Expect ranking swings; don't react.

**Pass**
- ads.txt, the AdSense script on every page, and robots.txt letting Google's crawlers in (unchanged; not touched).
- About, Editorial standards, Contact & corrections, Privacy and Affiliate disclosure linked in every page footer;
  live site answers 200 on home, ads.txt, privacy and contact.
- Phone (390 px) and desktop (1366 px), Playwright: home, Gameplay section, Stunt Jumps (130-row checklist), 100%
  checklist, search, privacy and /faq/ load with no sideways page scroll, no script errors, no failed requests and no
  broken images.
- No empty sections or placeholder pages; 133 published articles, all with sources, dates and labels; no generated art;
  spoilers boxed; fan theories page noindex while paused. `node tools/check.mjs` passes (150 pages, 12,235 links).
- Accuracy audit tonight: 15 claims on 5 random pages, no errors (Done, below).
- Restricted content: drug and violence wording stays factual game description. Covers are the owner's call ("Keep
  covers", 2026-12-18).

**Fix (we can do it)**
- **28 of 133 pages (21%) still have nothing of our own** (last night 30: port-gellhorn-collectibles and easter-eggs
  moved over). Six of tonight's eight upgraded pages are still in the 28 (stunt-jumps, strangers-and-freaks,
  luxury-watches, tattoo-studios, bret-target-decks, drone-races: checklists are ours but count for nothing visual).
  Another 10 count only through a menu screenshot that 3+ other pages share, with no own cover or own source
  (1010-murals, age-rating, bank-vaults, cheats, easter-eggs, how-long-to-beat, pre-order-bonus, stock-market,
  underwater-discoveries, waxman-island-emerus). Proposal 1.
- 6 pages under 400 words (unchanged): character-quiz (76), first-10-minutes (144), trailers (289), game-awards
  (349), launch-week-everything-confirmed (358), release-date-time (387). Three of them (trailers, game-awards,
  launch-week) have **no links in from any other article**. Proposals 3 and 4.
- **/faq/ still repeats all article FAQ answers on one 515 KB page** with one huge FAQPage schema: replicated content
  to a reviewer, and the heaviest page on the site. Proposal 2.
- **Phones:** no search box on article and section pages (header search hidden, phone menu has none); long checklist
  tables push the "where" column off-screen; phones download the 1600 px cover (often 400 KB+). Proposals 5, 6, 7.
- Privacy page out of date (proposal 8; wording is the user's call). "Live" nav still reads as launch week (proposal 9).

**Needs me (only the user can do it)**
- **Consent:** still no consent message (no Funding Choices tag on the live site or in the build). Turn on AdSense →
  Privacy & messaging → European regulations message (Google's certified CMP) and check that GTM/GA waits for it.
  Still the biggest single blocker for EEA/UK traffic.
- Screenshots for the 28 pages with nothing of our own, and a topic shot for the 10 that only reuse a shared menu
  screenshot (proposal 1). The six upgraded tonight are the quickest wins: one in-game shot each finishes them.
- A fresh Search Console export: `data/gsc/latest.json` is still Dec 7–13, now two weeks old (Performance → Queries +
  Pages CSV, then `node tools/editorial.mjs gsc-import`).
- Yes/no on proposals 2–14; consider contact@neonatlasguide.com instead of a Gmail address.

- **Proposed:** ideas waiting for the user's yes, ranked by impact on the goal and effort.
- **Approved:** the user said yes; the nightly run builds up to 2 per night.
- **Done:** shipped, with the PR.
- **Declined by the owner:** not proposed again.

Small, safe fixes (wording, links, alt text, metadata, broken things) skip the list and go straight into the nightly PR.

## Proposed

### Ranked by impact x effort (2026-12-19 review; three new phone items at 5, 6 and 7; old 2 and 3 merged into 3 and 4)
1. **Something of our own on every page (biggest AdSense blocker we can fix).** 28 pages still have no screenshot and
   no own-play source (105 of 133, 78.9%, now do). For each: one of the user's screenshots (cover + one inline) and
   one line of what our play showed. Highest first (traffic and length): strangers-and-freaks, stunt-jumps,
   cocaine-flamingos, luxury-watches, patch-notes (the console's version screen), shooting-range, tattoo-studios,
   bret-target-decks-unique-animals (Map → Activities → Target Deck), ufo-aliens, parachute-base-jumps,
   no-flusher-tags (a No Flusher tab screenshot also settles "All 15"), wymans-cars, physical-copy-no-disc,
   president-russo-conspiracy, drone-races-top-fun, golf, ghost-ship-lighthouse, demolition-derby, kraken,
   secret-bunker-tank, magazines-styles, pre-load-guide. **Also:** the 10 pages that count only through a shared menu
   screenshot (see Fix above) need one topic shot each (a safe being cracked, a mural, a sunken wreck).
   (High impact, needs screenshots.)
2. **Turn /faq/ into a curated hub.** It prints every article FAQ (515 KB, one giant FAQPage schema). Keep 40–60 of
   the most-asked questions grouped by section, each with a one-line answer and a link to its guide, drop the FAQPage
   schema there (the articles keep theirs), and stop pushing every FAQ into it automatically. Fixes replicated
   content, page weight and a giant schema block in one go. (High for AdSense, small-medium.)
3. **Merge gta-6-release-date-time into gta-6-launch-week-everything-confirmed** (one "GTA 6 release facts" page, 301
   the other). Both are under 400 words, answer the same question, and the launch-week page has no links in from
   other articles. Fold game-awards (349 words, no links in) into the news feed or the patch-notes/news page at the
   same time. (High, small.)
4. **Thin pages:** a spoiler-free "what the opening teaches you" (controls, tutorials, first unlocks) under the
   gta-6-first-10-minutes video (144 words); **deepen** gta-6-character-quiz (84 impressions at position 8.5 in the
   last export) with a short paragraph on each character's role in play; deepen trailers past 400 words and link it
   from the characters page; story-what-we-know: retire it or rewrite it as a no-spoiler "how long is the story / how
   many chapters" page. (High, small.)
5. **NEW: Checklist tables that work on phones.** On a 390 px screen the 130-row stunt-jumps checklist shows #, Jump
   and Area, and the most useful column ("Where to launch") is off to the right inside a sideways-scrolling box; each
   row is ~150 px tall, so the list is ~20,000 px of mostly empty cells. For `<!-- checklist -->` tables under ~600 px,
   show each row as a compact card (tick + name on one line, area and "where" underneath). One CSS change plus
   `data-label` attributes in `src/build.mjs`; helps every collectible checklist (flamingos, hoops, watches, stunts).
   (High for phone readers, small.)
6. **Search on phones.** Add a search field (or a Search link) to the phone menu, or a search icon in the phone header.
   Today a phone reader on an article or section page can't search at all, and 88% of impressions are mobile.
   (Medium-high, small.)
7. **NEW: Lighter covers on phones.** Article covers are served as the 1600 px file to every screen (several are
   410–470 KB: street-races, unique-races, tenebrae-lux, pets-dogs). The 800 px `-card` file already exists: add
   `srcset`/`sizes` to the cover `<img>` so phones take the card size. Faster first paint for 88% of visitors, same
   pictures (not a cover change). (Medium, tiny.)
8. **Privacy page refresh** (user's wording call): "Cloudflare" not "Cloudflare Pages"; add the anonymous theory-vote
   cookie and the YouTube (no-cookie) embeds that load on click; there's no contact form (formEndpoint is empty), so
   say "email"; "under 13" could be "under 18" given the M rating; name the consent message once it's on; new date.
   (Medium, tiny.)
9. **Retire the "launch" framing of the live page:** nav "Live" → "Latest", page title "GTA 6 news and updates feed"
   (same URL). (Medium, small.)
10. **Clear "which page do I want" lines in overlapping clusters** (not merges): stats (gyms-strength-cardio-focus,
    permanent-stat-boosts, eat-sleep-fitness), weapons (best-guns, free-unique-weapons, weapons-list,
    ammu-nation-weapons), selling (how-to-sell-cars, randys-wish-list, fence-stolen-goods), money (how-to-make-money,
    buckme-bank, stock-market-investments), collectibles by area (key-lento-collectibles, port-gellhorn-collectibles,
    collectibles): one sentence near the top of each pointing to its siblings. (Medium, small.)
11. **Replace the blurry covers** (radio-stations, vehicle-menu-radio-podcasts, fighting-weave-tackle,
    healing-body-armor, photo-studio) with a sharper screenshot from the same set; fighting's still tops the
    desktop "Popular right now" box. About sharpness, not content; if the owner's "Keep covers" (2026-12-18) covers
    these too, drop it. (Medium, small; needs a dHash check.)
12. **Home hero wording.** "Every GTA 6 answer, checked before you read it" breaks our own "never say every unless
    it's the full list" rule and a reviewer reads it as an overclaim. Suggest "GTA 6 answers, checked before you read
    them." (Low-medium, tiny; the user's wording call.)
13. **Ad slot plan for after approval:** first in-article slot after the first section (never between the title and
    the quick answer), one at article end, sidebar on desktop only; keep the picture-first top of page ad-free; give
    inline Markdown images width/height so ads loading in don't shift the text (the 100% checklist still has two
    without). On long checklists (stunts, flamingos, hoops), one slot between table halves, never inside a table.
    (Medium, small.)
14. **Rename four pre-launch slugs with 301s:** gta-6-story-what-we-know, gta-6-vehicles-named-so-far,
    gta-6-launch-week-everything-confirmed, gta-6-launch-night-checklist (its title is already "First Hours
    Checklist"). Low priority: they rank, and the visible titles are already fixed. (Low, small.)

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
- stock-market-investments (2026-12-16): the page calls Family Savings the "likeliest fit" for the stats line "Investments made" ($91,000 for Lucia), but our own BuckMe screen showed only $7,000 in the shared Family Savings. Unless the two screenshots are from very different times, they don't fit: check in-game, then reword.
- stock-market-investments: "Before Chapter 2, Checking and cash don't carry over, but Family Savings does" rests on guides only; check it, and check it isn't a story detail.
- UFO quest start: permanent-stat-boosts says "Bump" (stargazing) starts it; ufo-aliens and port-gellhorn-collectibles say "Bud" is a separate encounter.
- ufo-aliens puts Capri in Kelly County and Ambrosia in Lummox County; other pages say Mariana and Kelly.
- Jet Ski Dog: random-events says Gambit Bay, pets-dogs says off Key Lento.
- No Flusher tags: we say 15, one games.gg page lists 23. The no-flusher-tags title and description say "All 15" / "Every": keep only if the game's No Flusher tab shows /15 (a screenshot settles it); otherwise "15 locations".
- Weapons: our Progress → Weapons → Guns tab lists 52 entries; PowerPyx and FinalBoss count 53 guns (66 total). Recount the Melee and Explosives tabs, and find which gun the guides count that our tab does not.
- Pay 'n' Sprays: we say 19, Dexerto says 20.
- all-cars-list off-road class lists 9 names but the in-game count is 8.
- Standout vehicles: our stats page showed 267, guides say 281 (waiting on the user's screenshot).
- editions: Ultimate item notes come from guides missing from its sources; launch-week names Engadget without a source.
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

- 2026-12-19 review: patch-notes re-checked (Push Square, Insider Gaming: December 8 is still the latest update; Rockstar
  Support still returns errors) and its "as of" dates moved from December 16 to December 20. 100% checklist now links
  the collectibles hub from its Tips. Accuracy audit of 5 random pages (wanted-level, payday-loans-robbery,
  illegal-operations-safe-codes, fast-travel, unique-races; 15 claims: six-star scale and white/red stars; 7 stores,
  Little Cuba top payout, Chapter 3; 39 operations, Kingpin Bowling 0300, Robberies map tab; Paradise Taxi after the
  first mission, $100 skip, RydeMe after Buck Me in Chapter 1; 40 races, Gellhorn 11, 30 wins for 100%) found no
  errors. Policies read directly; own-element recount (105 of 133). Phone and desktop screenshots of home, Gameplay,
  stunt-jumps, 100% checklist, search, privacy and /faq/.
- 2026-12-18 review: fighting page's search title keeps "Slap Button" ("GTA 6 Slap Button and Fighting Controls
  (PS5 & Xbox)"): the slap queries are 250 of its impressions and its only blue-link clicks, while "fight"/"controls"
  queries had 5; the visible title stays as tonight's writer set it. Trailers title/description no longer say "every
  official trailer" (the page itself notes two more store-listed videos). /faq/ description no longer pre-launch
  ("release time, pre-load"). best-guns had one link in from other articles: now linked from ammu-nation-weapons and
  free-unique-weapons. buckme-bank: Family Savings starts with a $5,000 cap (Insider Gaming). Accuracy audit of 5
  random pages (waxman-island-emerus, pets-dogs, nitrous-boost, buckme-bank, phone-apps; 15 claims) found no errors.
  Patch notes: still no update after December 8 as of Dec 19. Policies read directly; own-element recount (103 of 133).
- 2026-12-17 review: nine "Neon Atlas" own-screenshot sources pointed at the home page; each now points at the
  screenshot itself (fishing, hunting, motorcycles, permanent-stat-boosts, waink-scan-locations, phone-while-driving,
  trains-buses-ferries, vehicle-menu-radio-podcasts, waink-app-car-scanner). Gameplay section no longer claims
  "published only once verified in the game" (we publish reported claims, labeled); Locations section no longer says
  "every officially named region". waink-scan-locations: "All 15 No Flusher tags" heading now "The 15 No Flusher tags
  (guides' count)". Resolved: meditation-spots now explains 10 spots = 18 meditations (Jason and Lucia). Policies read
  directly; own-element recount (97 of 133).
- 2026-12-16 review: two source links pointed at games.gg's World of Warcraft path; now its GTA VI path
  (stock-market-investments, eat-sleep-fitness). Policies read directly; own-element recount (86 of 133).
- 2026-12-15 review: home hero and search placeholders no longer pre-launch ("pre-load size"); Guides, Characters and
  Vehicles section descriptions rewritten for the released game; stale "Planned coverage" lists removed; reader-visible
  source counts removed (live feed, four update-history notes); live-blog schema no longer ends on Dec 1; how-to-sell-cars
  cover made from the user's Pay 'n' Spray screenshot.
- 2026-12-15: removed pre-release language and visible source counts site-wide; Strangers & Freaks rebuilt from the
  game's real scope (user request).

## Declined by the owner

- 2026-12-18: swapping the suggestive covers (cheats, character-quiz, bank-vaults-armored-trucks, random-events) for
  other images. Owner: "Keep covers". Not proposed again.
