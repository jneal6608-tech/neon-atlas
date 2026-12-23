# Site improvements (nightly site review)

The nightly run reviews the whole site from many angles (search, AI answers, accuracy, readers, interface and visuals,
speed, ads readiness, content and sourcing, trust) and keeps this list. The goal it judges by: people arrive from Google
and AI search, get the exact answer, keep browsing, and see ads.

## AdSense approval: Pass / Fix / Needs me (updated 2026-12-20 review)

Verdict: **not yet, but the structure is nearly there** (review request planned Dec 28–29). Tonight's merges took the site
from 133 to **126 live pages**; `npm run thin`: **6 thin, 17 worth a look, 2 overlapping pairs**. What a reviewer
will still notice: the consent message, 28 pages with nothing of our own, and "reported" labels on most pages.
Policies read directly tonight. AdSense Program policies: still last updated **Aug 4, 2026** (no AI-content,
low-value or consent wording there). AdSense change log: newest still the AdSense for Search / Search ads merge,
effective **Jan 17, 2027** (doesn't touch us). Publisher Policies change log: newest still the **Oct 22, 2026**
video-inventory change. Search spam policies: same 17 sections. **New tonight:** the page no longer shows a "last
updated" date, and the section is now called **"Site reputation policy"** (it links an August 2026 blog post); its
wording targets third-party content that ranks on a host site's strength, not us. Search Status Dashboard: the
**January 2027 core update** (from Dec 16) is still rolling out; the **December 2026 spam update** (Dec 8) finished.
Expect ranking swings; don't react to them.

**Pass**
- ads.txt, the AdSense script on every page, robots.txt letting Google's crawlers in (not touched).
- About, Editorial standards, Contact & corrections, Privacy and Affiliate disclosure linked in every footer; live
  site answers 200.
- **Thin and overlapping pages much better:** 7 pages retired with 301s tonight (payday loans, launch week, story,
  trailers, Game Awards, mini golf, pre-order bonus; all in `_redirects`). /faq/ is now a curated hub (19 KB, no giant
  FAQPage schema). Pre-launch pages gone except vehicles-named-so-far (proposal 3).
- Phone walk (390 px, Playwright, tonight): no sideways scroll, no script errors, no broken images on 20 pages; search
  icon in the phone header now; search finds the right page for slap, punch, register car, autosave, adrenaline,
  flight school, switch characters, money glitch.
- No generated art; spoilers boxed; no placeholder sections. `node tools/check.mjs` passes.
- Restricted content: drug and violence wording stays factual game description; covers are the owner's call
  ("Keep covers", 2026-12-18).

**Fix (we can do it)**
- **Own pictures: 98 of 126 pages (77.8%)** have our own cover or an /assets/uploads/ shot. The 28 without: arcade,
  bret-target-decks, character-quiz, cocaine-flamingos, demolition-derby, drone-races, fishing*, free-month-gta-plus,
  ghost-ship-lighthouse, hunting*, kraken, luxury-watches, magazines-styles, no-flusher-tags, parachute-base-jumps,
  patch-notes, physical-copy-no-disc, pre-load-guide, president-russo, release-date-time, secret-bunker-tank,
  shooting-range, stealth-whistle-tag, strangers-and-freaks, stunt-jumps, tattoo-studios, ufo-aliens, wymans-cars
  (* uses a shared menu screenshot only). Proposal 1.
- **"Reported" everywhere:** 94 of 126 pages still carry a `[!REPORTED]`/`[!UNCONFIRMED]` box, 73 also say "players
  report / guides say / reportedly", and **105 show a "Confirmed + reported" badge** under the title. Under the
  2026-12-20 rule that wording reads as unverified; at ~10 pages a night the cleanup finishes in about 9 nights,
  i.e. right around the review date. Proposal 2.
- **Near-empty sections:** News has **1** article (Patch Notes) and Characters **2** (one is the 211-word quiz). A
  reviewer clicking News from the menu sees one card. Proposal 4.
- **Short pages the thin tool exempts:** first-10-minutes (194 words + our video) and character-quiz (211 words) are
  skipped as "interactive", but a reviewer reads them as short. Proposal 5.
- Privacy page still dated Nov 15 and says "Cloudflare Pages", "contact form", "under 13" (proposal 9; wording is the
  user's call). "Live" nav with the red dot still reads as launch week (proposal 10).

**Needs me (only the user can do it)**
- **Consent:** still no consent message on the live site or in the build. AdSense → Privacy & messaging → European
  regulations message (Google's certified CMP), then check GTM/GA waits for it. The biggest single blocker for
  EEA/UK traffic; do it before the Dec 28–29 request.
- Screenshots for the 28 pages above (one cover + one inline each); still frames from our own embedded videos count.
- Yes/no on proposals 1–13; consider contact@neonatlasguide.com instead of a Gmail address.

- **Proposed:** ideas waiting for the user's yes, ranked by impact on the goal and effort.
- **Approved:** the user said yes; the nightly run builds up to 2 per night.
- **Done:** shipped, with the PR.
- **Declined by the owner:** not proposed again.

Small, safe fixes (wording, links, alt text, metadata, broken things) skip the list and go straight into the nightly PR.

## Proposed

### Ranked by impact x effort (2026-12-20 review; deep angle tonight: readers on phones)
Done since last night and dropped from this list: /faq/ curated hub, release-date/launch-week merge, trailers and Game
Awards retired, story-what-we-know retired, phone search icon, phone checklist cards, home hero wording.

1. **Something of our own on every page (biggest AdSense item we can fix).** 28 pages (list in Fix above). For each:
   one of the user's screenshots or a still frame from our own video (cover + one inline) and one line of what our
   play showed. Highest first (traffic and length): kraken (1,751 impressions), release-date-time (2,165),
   strangers-and-freaks, stunt-jumps, cocaine-flamingos, luxury-watches, patch-notes (the console's version screen),
   tattoo-studios, no-flusher-tags (a No Flusher tab shot also settles "15"), shooting-range. (High, needs screenshots.)
2. **NEW: Retire the visible "Confirmed + reported" badge once a page's reported boxes are cleaned, and speed the
   cleanup for the review.** 105 of 126 pages show the badge right under the title; under the 2026-12-20 rule
   ("reported" reads as AI-generated) it is the first thing a reviewer sees. Options for the owner: (a) the badge
   disappears automatically on any page with no `[!REPORTED]` box left (template change, tiny); (b) raise the
   nightly cleanup from 10 to ~15 pages until Dec 28 so all 94 are done before the request. The home page's "How to
   read our labels" box and the Gameplay section blurb would follow (Editorial standards wording stays the owner's).
   (High, small.)
3. **NEW: Merge gta-6-vehicles-named-so-far into the editions page** (its 7 named cars are exactly the Ultimate and
   pre-order items the editions page now covers) and 301 it. It is thin (595 words), its slug and framing are
   pre-launch, and it is the **"Up next" for gas-refuel (15,490 impressions) and car-customization (4,967)**: our two
   big landers send phone readers to it. After the merge, point their first `related` at how-to-steal-cars /
   pay-n-spray-mod-shops (gas-refuel and car-customization were cleaned tonight, so a later night). (High, small.)
4. **NEW: Fix the near-empty News and Characters sections.** News has one article; list the live updates page there as
   a card too, or fold News into "Latest" in the menu (one nav item instead of two). Characters (2 pages): add the
   relationship-levels and how-to-switch-characters guides to it, or show "Characters" as a hub section on the
   Guides page instead of its own menu item. (Medium-high for the review, small.)
5. **Thin pages:** deepen release-date-time (618 words, 2,165 impressions at position 15.6: add where to buy, file
   size, editions in one table), random-events (622), can-you-buy-cars (575: or merge into car-customization as the
   tool suggests); merge shipwreck-treasure-kenton into scuba-gear-diving and nitrous-boost into fastest-cars; give
   first-10-minutes a spoiler-free "what the opening teaches you" (controls, first unlocks) and character-quiz a short
   paragraph on each character's role in play. (High, small each.)
6. **NEW: Compact checklist cards on phones.** The cards fixed the sideways scroll, but each row is now ~310 px (the
   "#" sits on its own line and every label stacks), so stunt-jumps is **52,700 px** tall on a phone (130 rows).
   Tick + "#1 Apollo Aggregates South" on one line, area as a small tag, "where" underneath: ~120 px a row, the page
   about 40% as long. Add a "Hide found" toggle and a page-wide "37 of 130 found" total (today each table counts on
   its own). CSS + a few lines in assets/site.js. (High for completionists, small.)
7. **NEW: Next step before the sources on phones.** After the FAQ a phone reader scrolls through 600–1,650 px of
   sources and the update log before "Up next" (fighting: sources 1,658 px). Move "Up next" above Sources, or fold
   Sources into a `<details>` "Sources (11)" that stays in the HTML. Also show 3 compact related cards instead of 6
   big ones (2,900 px today). Keeps readers browsing (pages per visit = ad views). (Medium-high, small.)
8. **NEW: Cross-page completion tracker.** The 100% checklist could read the ticks people already make on each
   collectible page (same browser, localStorage) and show "Stunt jumps 37/130, Flamingos 12/…" beside each row,
   with a "continue" link. A reason for completionists to come back to us instead of a map site; no account, no
   server. (Medium-high for returning visitors, medium.)
9. **Privacy page refresh** (user's wording call): "Cloudflare" not "Cloudflare Pages"; add the anonymous checklist
   ticks (browser only), the theory-vote cookie and the click-to-load YouTube embeds; there's no contact form, so
   "email"; "under 13" could be "under 18" given the M rating; name the consent message once on; new date.
   (Medium, tiny.)
10. **Retire the "launch" framing of the live page:** nav "Live" (red dot) → "Latest", page title "GTA 6 news and
    updates feed" (same URL). Pairs with proposal 4. (Medium, small.)
11. **Lighter covers on phones.** Covers still ship the 1600 px file to every screen (no `srcset`); the 800 px `-card`
    file exists. Add `srcset`/`sizes`. (Medium, tiny.)
12. **Empty search page:** /search/ with no query shows only a box. Show 8 popular questions (slap, register a car,
    lose wanted level, save, heal, 100%) as tap-able chips. Also "heat" ranks Cheats first and "collectors box" the
    fighting page; weight title/answer matches above fuzzy body matches. (Medium, small.)
13. **Clear "which page do I want" lines in overlapping clusters** (not merges): weapons (best-guns,
    free-unique-weapons ↔ weapons-list 50% overlap, ammu-nation), stats (gyms, permanent-stat-boosts,
    eat-sleep-fitness), selling (how-to-sell-cars, randys-wish-list, fence), money (how-to-make-money, buckme-bank,
    stock-market), conspiracy (president-russo ↔ secret-bunker-tank 36%). One sentence near the top of each.
    (Medium, small.)
14. **Replace the blurry covers** (radio-stations, vehicle-menu-radio-podcasts, fighting-weave-tackle,
    healing-body-armor, photo-studio) with a sharper shot from the same set; the fighting one tops "Popular right now"
    and the new 404 page. About sharpness, not content; drop it if "Keep covers" covers these too. (Medium, small.)
15. **Ad slot plan for after approval:** first in-article slot after the first section (never between the title and
    the quick answer), one at article end, sidebar on desktop only; on long checklists one slot between tables, never
    inside one; give inline images width/height so ads don't shift text. (Medium, small.)
16. **Rename pre-launch slugs with 301s:** gta-6-launch-night-checklist (title already "First Hours Checklist"),
    gta-6-vehicles-named-so-far if not merged (proposal 3). (Low, small.)

### What Search Console says (read this before acting on CTR)
- **New export (Nov 15 – Dec 18, imported 2026-12-20): 41,501 impressions, 386 clicks.** The fighting page is the
  site: **61,772 page impressions, 621 clicks, position 7.9**; the slap / punch / body-slam / fight / tackle queries
  sit at 7–10. "How to punch" (2,340) and "how to fight" (1,506) have **0 clicks** at 9.8–10.1 while slap queries
  get 1–5%: competitors (Mobalytics, allthings.how, GTABase, Dexerto) title on "punch, block, dodge". Next AI-cited
  big pages: pause-menu-stats (15,596, position 2.4), gas-refuel (15,490, 3.3), WAiNK (15,126, 2.9), ammu-nation
  (7,053), car-customization (4,967), fence (4,722, 0 clicks). The editorial report's "no page targets how to slap"
  is a tool miss: the fighting page does.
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

- 2026-12-20 review (deep angle: readers on phones): **stale "Updated" dates fixed** in src/build.mjs: an old
  exact-time stamp (`updatedAt`) beat the newer `updated` date, so 10 pages (gas-refuel, pause-menu-stats,
  wanted-level, release-date-time, editions, mission-failed, activities, best-settings, physical-copy, pre-load)
  showed "Updated Nov 19" in the quick answer and byline after tonight's cleanup, and sent the old date as
  `dateModified` and sitemap `lastmod`; the newer of the two now wins everywhere (byline, quick answer, schema,
  sitemap, RSS). **404 page** no longer a dead end: "or it hasn't been published yet" removed, mentions merged pages
  and shows the six most-read guides. Gameplay and News section blurbs no longer promise "every claim labeled
  confirmed or reported" / "clear labels on anything unconfirmed" (content/categories.json). magazines-styles now
  explains the 79 Styles (28 hair and makeup magazines + 17 tattoo magazines + 34 watches) and links tattoo studios
  (tattoo-studios linked to it for tattoo magazines it never mentioned). Accuracy audit: impound-lot (Scooter Bros
  from Chapter 2, fee range, lot count disagreement disclosed), challenges-list (80, 50 for One Last Thing, 70 for
  100%; one outlet says 80), magazines-styles (13 Jason / 15 Lucia; 27 + 7 Book Swaps; the tattoo gap above): no
  errors; characters and vehicles-named-so-far checked against our own pages only. Policies read directly; counts:
  126 live, 6 thin, 2 overlapping, 94 pages with reported boxes, 98 with own pictures (77.8%).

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
