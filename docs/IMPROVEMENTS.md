# Site improvements (nightly site review)

The nightly run reviews the whole site from many angles (search, AI answers, accuracy, readers, interface and visuals,
speed, ads readiness, content and sourcing, trust) and keeps this list. The goal it judges by: people arrive from Google
and AI search, get the exact answer, keep browsing, and see ads.

## AdSense approval: Pass / Fix / Needs me (updated 2026-12-18 review)

Verdict: **not yet** (closer: own-element pages 97 → 103 of 133). Policies read directly tonight. AdSense Program
policies: still last updated **Aug 4, 2026**. AdSense policy change log: newest entry is still the AdSense for Search /
Search ads merge on **Jan 17, 2027** (doesn't touch us). Publisher Policies and the Publisher Standards change log:
nothing new since the Oct 22, 2026 video-inventory change. Search spam policies: still last updated **Nov 23, 2026**,
same sections. **New on the Search Status Dashboard:** the **December 2026 core update** (from Nov 24) has **finished**
(23 days, 19 hours); the **January 2027 core update** (from Dec 16) is still rolling out. Expect ranking swings; don't
react to them.

**Pass**
- ads.txt, the AdSense script on every page, and robots.txt letting Google's ad crawler in (unchanged; not touched).
- About, Editorial standards, Contact & corrections, Privacy and Affiliate disclosure linked in every page footer.
- Phone (390 px) and desktop (1366 px), Playwright: home, Gameplay section, Strangers & Freaks (long guide), 100%
  checklist, search, the boats page and privacy load with no sideways scroll, no script errors and no broken images;
  the phone menu opens and closes.
- No empty sections or placeholder pages; 133 published articles, all with sources, dates and labels; no generated art;
  spoilers boxed; fan theories page is noindex while paused.
- Restricted content: drug and violence wording stays factual game description. Cover pictures are the owner's call
  (owner decision 2026-12-18: "Keep covers").

**Fix (we can do it)**
- **30 of 133 pages (23%) still have nothing of our own** (last night 36). And 23 of the 103 that do lean only on a
  menu screenshot other pages share (Progress → Stats and Lucia's money stats are on 7 pages each, the map's Vehicles
  and Robberies filters on 6). Topic screenshots are worth more now than more pages counted. Proposal 1.
- 6 pages under 400 words: character-quiz (76), first-10-minutes (144), trailers (289), game-awards (349),
  launch-week-everything-confirmed (358), release-date-time (387). story-what-we-know is now 419 but still a
  pre-launch topic. Proposals 2 and 3.
- **/faq/ repeats all 716 article FAQ answers on one 508 KB page** with one huge FAQPage schema: to a reviewer that is
  replicated content, and it's the heaviest page on the site. Proposal 5.
- Phones (88% of our search impressions) have no search box on article pages: the header search is hidden under
  the phone breakpoint and the phone menu has no search. Proposal 4.
- Privacy page out of date (proposal 6; wording is the user's call). The "Live" nav item still reads as launch week
  (proposal 7). Blurry covers (proposal 8, if the owner wants it at all).

**Needs me (only the user can do it)**
- **Consent:** still no consent message (no Funding Choices tag in the build). Turn on AdSense → Privacy & messaging →
  European regulations message (Google's certified CMP) and check that GTM/GA waits for it. Still the biggest single
  blocker for EEA/UK traffic.
- Screenshots for the 30 pages with nothing of our own, and topic shots for the 23 that only reuse a menu screenshot
  (proposal 1).
- A fresh Search Console export: `data/gsc/latest.json` is still Dec 7–13, so CTR and striking-distance advice is a
  week old (Performance → Queries + Pages CSV, then `node tools/editorial.mjs gsc-import`).
- Yes/no on proposals 2–12; consider contact@neonatlasguide.com instead of a Gmail address.

- **Proposed:** ideas waiting for the user's yes, ranked by impact on the goal and effort.
- **Approved:** the user said yes; the nightly run builds up to 2 per night.
- **Done:** shipped, with the PR.
- **Declined by the owner:** not proposed again.

Small, safe fixes (wording, links, alt text, metadata, broken things) skip the list and go straight into the nightly PR.

## Proposed

### Ranked by impact x effort (2026-12-18 review; old proposal 2 declined and removed, two new ones at 4 and 5)
1. **Something of our own on every page (biggest AdSense blocker we can fix).** 30 pages still have no screenshot and
   no own-play source (103 of 133, 77.4%, now do). For each: one of the user's screenshots (cover + one inline) and
   one line of what our play showed. Highest first (traffic and length): strangers-and-freaks, cocaine-flamingos,
   port-gellhorn-collectibles, patch-notes (the console's version screen), luxury-watches, shooting-range, ufo-aliens,
   parachute-base-jumps, no-flusher-tags (a No Flusher tab screenshot also settles "All 15"), tattoo-studios,
   stunt-jumps, wymans-cars, physical-copy-no-disc, president-russo-conspiracy, kraken, golf. **Also:** 23 counted
   pages use only a menu screenshot that 3+ other pages share (cheats, bank-vaults, hidden-packages, meditation-spots,
   motorcycles, police-emergency-vehicles, boats-jet-skis, missables, trophy-list, stuck-on-loading-screen,
   waink-scan-locations, vehicle-trackers, randys-wish-list ...). One topic shot each (a safe being cracked, a
   meditation circle, a cop car in the street, a jet ski at the dock) would make them clearly original.
   (High impact, needs screenshots.)
2. **Merge gta-6-release-date-time into gta-6-launch-week-everything-confirmed** (one "GTA 6 release facts" page, 301
   the other). Both are under 400 words, answer the same question, and the launch-week page has no links in from
   other articles. (High, small.)
3. **Thin pages:** write a spoiler-free "what the opening teaches you" (controls, tutorials, first unlocks) under the
   gta-6-first-10-minutes video (144 words); **deepen** gta-6-character-quiz rather than noindex it (it had 84
   impressions at position 8.5 in the last export): a short paragraph on each of the 8 characters' role in play;
   deepen trailers and game-awards past 400 words or fold game-awards into the news feed; story-what-we-know is a
   pre-launch topic by slug: retire it or rewrite it as a no-spoiler "how long is the story / how many chapters" page.
   (High, small.)
4. **NEW: Search on phones.** Add a search field (or a Search link) to the phone menu, or show a search icon in the
   phone header. Today a phone reader on an article page can't search at all, and 88% of impressions are mobile.
   One template change in `src/build.mjs` plus CSS. (Medium-high, small.)
5. **NEW: Turn /faq/ into a curated hub.** It prints all 716 article FAQs (508 KB, one 716-question FAQPage schema).
   Keep 40–60 of the most-asked questions grouped by section, each with a one-line answer and a link to its guide,
   drop the FAQPage schema there (the articles keep theirs), and stop pushing every FAQ into it automatically.
   Fixes replicated content, page weight and a giant schema block in one go. (High for AdSense, small-medium.)
6. **Privacy page refresh** (user's wording call): "Cloudflare" not "Cloudflare Pages"; add the anonymous theory-vote
   cookie and the YouTube (no-cookie) embeds that load on click; there's no contact form (formEndpoint is empty), so
   say "email"; "under 13" could be "under 18" given the M rating; name the consent message once it's on; new date.
   (Medium, tiny.)
7. **Retire the "launch" framing of the live page:** nav "Live" → "Latest", page title "GTA 6 news and updates feed"
   (same URL). (Medium, small.)
8. **Replace the blurry covers** (radio-stations, vehicle-menu-radio-podcasts, fighting-weave-tackle,
   healing-body-armor, photo-studio) with a sharper screenshot from the same set: they look like low-quality photos of
   a TV at card size, and fighting sits first on the Gameplay section page. This is about sharpness, not content; if
   the owner's "Keep covers" (2026-12-18) covers these too, drop it. (Medium, small; needs a dHash check.)
9. **Clear "which page do I want" lines in overlapping clusters** (not merges): stats (gyms-strength-cardio-focus,
   permanent-stat-boosts, eat-sleep-fitness), weapons (best-guns, free-unique-weapons, weapons-list,
   ammu-nation-weapons), selling (how-to-sell-cars, randys-wish-list, fence-stolen-goods), money (how-to-make-money,
   buckme-bank, stock-market-investments): one sentence near the top of each pointing to its siblings. (Medium, small.)
10. **Home hero wording.** "Every GTA 6 answer, checked before you read it" breaks our own "never say every unless
    it's the full list" rule and a reviewer reads it as an overclaim. Suggest "GTA 6 answers, checked before you read
    them." (Low-medium, tiny; the user's wording call.)
11. **Ad slot plan for after approval:** first in-article slot after the first section (never between the title and the
    quick answer), one at article end, sidebar on desktop only; keep the picture-first top of page ad-free; give inline
    images width/height so ads loading in don't shift the text (the 100% checklist and boats pages still have inline
    images without them). (Medium, small.)
12. **Rename three pre-launch slugs with 301s:** gta-6-story-what-we-know, gta-6-vehicles-named-so-far,
    gta-6-launch-week-everything-confirmed. Low priority: they rank, and the visible titles are already fixed. (Low, small.)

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
- patch-notes says "nothing newer had arrived by December 16" (still true on Dec 19: refresh the date when the page is next touched); the Dec 8 live entry says the patch fixed a money glitch, outlets disagree.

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
