# Site improvements (nightly site review)

The nightly run reviews the whole site from many angles (search, AI answers, accuracy, readers, interface and visuals,
speed, ads readiness, content and sourcing, trust) and keeps this list. The goal it judges by: people arrive from Google
and AI search, get the exact answer, keep browsing, and see ads.

## AdSense approval: Pass / Fix / Needs me (updated 2026-12-25 review)

Verdict: **ready to request on Dec 28–29, once blockers 1 and 2 below are cleared.** The live site today is not ready, because
tonight's clean-up isn't on it yet. **132 live pages, 0 thin**, 8 worth a look, 4 overlapping pairs (jason-duval with
lucia-caminos 56%, free-unique-weapons with weapons-list 50%, best-guns with weapons-list 34%, free-unique-weapons with
stunt-jumps 34%). None targets the same search.

**The 3 biggest blockers**
1. **Tonight's pull request has to be merged first.** It removes the last "reported" boxes and hedged wording; Google reviews
   the live site, not the branch.
2. **About and Editorial standards don't match the site.** They still explain "reported", "unconfirmed" and "prediction"
   labels that no page uses now, and Editorial standards describes how people and AI share the work (see "Needs me"). A reviewer
   reads these pages, and Google's rules forbid misrepresenting how content is made. Only the owner can change them.
3. **15 of 132 pages (11%) have no picture of our own**, and a few long lists have long stretches with nothing to look at. Not
   a reason to wait, but the best thing to improve before the request.

Policies read again 2026-12-25, **nothing new since 2026-12-24**: the newest change-log entry is still the AdSense for Search
merge (Jan 17, 2027), which doesn't touch us; before it, October 2026 loosened the video ad rules. Same 17 spam-policy
sections. The rules closest to us: no ads on "low-value content" or on embedded or copied content "without additional
commentary, curation, or otherwise adding value", and no many-page AI content "without adding value for users". Search
Central's December news includes generative-AI reporting in Search Console (proposal 14).

**Pass**
- **No "reported" or "unconfirmed" box or badge anywhere** in the built site (2026-12-25), including the home labels box and the
  Latest page. Update notes no longer mention how many guides agreed.
- **Links and structure** (2026-12-25): no broken links or anchors, no retired page linked, canonical tags match the sitemap,
  every article has valid Article, Breadcrumb and FAQ data, no missing alt text, no repeated titles or descriptions.
- **Phones** (25 changed pages at 390x844, 2026-12-25): no sideways scroll or script errors; the menu works.
- **Consent:** the live site sends Google's consent default (off in the EEA, UK and Switzerland) before Tag Manager and
  AdSense load, checked 2026-12-23. Not seen: the message itself, and that a visitor's "accept" reaches Analytics.
- **Privacy page** matches the code (checked 2026-12-23) and covers AdSense, Analytics, cookies and the contact form.
- ads.txt, privacy and contact pages answered on the live site on 2026-12-24; About, Editorial standards, Contact &
  corrections, Privacy and Affiliate disclosure are in every footer.
- **Restricted content:** weapons, cocaine flamingos, the mushroom trip and the lab drug are described as game items with no
  real-world use, sale or how-to. Low risk; at worst some of these pages get fewer ads. Covers are the owner's call ("Keep
  covers", 2026-12-18).
- No page has more than one video that isn't ours.

**Fix (we can do it)**
- **Without our own picture (15):** character-quiz, cocaine-flamingos, ghost-ship-lighthouse, grassrivers-guide, kraken,
  magazines-styles, patch-notes-updates, physical-copy-no-disc, pre-load-guide, president-russo-conspiracy, stunt-jumps,
  tattoo-studios, ufo-aliens, underground-hidden-places, wymans-cars. Proposal 1.
- **Short pages the thin tool exempts:** first-10-minutes, character-quiz.
- The Latest page is mostly boxed-copy stock flips (proposals 12 and 15).

**Needs me (only the user can do it)**
- A yes on tonight's pull request, before the review request.
- A yes to update About and Editorial standards (proposal 13). Please check that the sentences on human review and AI use are
  exactly true of the nightly runs.
- Screenshots for the 15 pages above, from the checklist. Still frames may come **only from our own videos**.
- Both consent mode checkboxes in AdSense > Privacy & messaging > European regulations > Settings, if not done yet.
- Yes/no on the proposals; consider contact@neonatlasguide.com instead of a Gmail address.

### Pages that feel bare (2026-12-25, pages changed that night)
Longest stretch on a phone with no picture, in screens (one screen = what you see without scrolling):
- **strangers-and-freaks: 28 screens** of a 46-screen page, the worst measured.
- **easter-eggs 14, unique-races 13, fastest-cars 13, shooting-range 11, challenges-list 11, fighting 10,
  bret-target-decks 10, myths 10, waink 9.**
- From 2026-12-24, not measured again: all-cars-list 22, free-unique-weapons 16, missables 15, basketball-hoops 14,
  port-gellhorn-collectibles 14, safe-locations 11.
- **Good examples:** stealth-whistle-tag (4), best-settings (5), controls (5), car-customization (4).

- **Proposed:** ideas waiting for the user's yes, ranked by impact on the goal and effort.
- **Approved:** the user said yes; the nightly run builds up to 2 per night.
- **Done:** shipped, with the PR.
- **Declined by the owner:** not proposed again.

Small, safe fixes (wording, links, alt text, metadata, broken things) skip the list and go straight into the nightly PR.

## Proposed

Done 2026-12-24 (owner's yes): body slam answer and move list, stills from our fight video, 100% page tracker
(`data/tracker.json`: add a line for each new collectible checklist), repeated cover pictures removed on 31 pages.
The screenshot checklist opens with a **Priority** section: one shot per page that has no picture of ours. When one is used,
tick it; when a new page has no picture of ours, add its best shot there.

### Ranked by impact x effort (2026-12-24 review; deep angle: readers and visuals)

1. **Something of our own on every page.** 15 pages (list above): one of the user's
   screenshots or a frame from our own video, plus one line of what our play showed. First: kraken (1,751 impressions),
   stunt-jumps, cocaine-flamingos, plus more pictures inside strangers-and-freaks. (High, needs screenshots.)
2. **Head phone cards with the thing, not its maker.** On all-cars-list and motorcycles-style tables, show the model as the
   card title. Don't just swap the columns: saved ticks are stored by table number and the first two cells, so a swap wipes
   readers' ticks. Do it in the template. (High for that page, small.)
3. **Keep readers' ticks when a list is edited.** Same cause: tonight's regrouped lists (basketball hoops, safes) start
   again at zero for returning readers. Give rows a stable id, and carry old ticks over. (Medium, small.)
4. **Tighter page tops on phones.** The breadcrumb repeats the title over 2 lines, then the description repeats the quick
   answer, so the answer starts about 500 px down. Hide the last crumb on phones. Quick answers run 61 words at the median
   and over 70 on 24 pages (random-events, randys-wish-list, stunt-jumps, fishing, planes-helicopters first): aim for 50,
   which AI answers also quote more cleanly. (Medium, small.)
5. **Better search:** "collectors box" returns the fighting page first ("box" matches "Xbox") and "throw" misses it. Match
   whole words or word starts, rank title and answer above body, and show 8 popular questions when empty. (Medium, small.)
6. **Lighter covers on phones.** Covers average about 200 KB (up to 466 KB) and go to every screen; the 800 px `-card` file
   exists. Add `srcset`/`sizes`. (Medium, tiny.)
7. **"Which page do I want" lines in overlapping clusters:** weapons (free-unique-weapons ↔ weapons-list ↔ best-guns),
   stats, selling, money. One sentence near the top of each. (Medium, small.)
8. **Short pages:** give first-10-minutes a spoiler-free "what the opening teaches you" and character-quiz a short
   paragraph on each character. (Medium, small.)
9. **Sharper covers** for radio-stations, vehicle-menu-radio-podcasts, fighting-weave-tackle, healing-body-armor,
   photo-studio, from the same sets. Drop it if "Keep covers" covers these too. (Medium, small.)
10. **Ad slot plan for after approval:** first slot after the first section (never between title and quick answer), one
    at article end, sidebar on desktop only, never inside a checklist. (Medium, small.)
11. **Rename gta-6-launch-night-checklist** (title already "First Hours Checklist") with a 301. (Low, small.)
12. **Home "Latest updates" box:** its notes are about boxed-copy stock; show guide changes and patches there. (Low, small.)

### New proposals (2026-12-25 review; deep angle: search)

13. **Make About and Editorial standards match the site.** Drop the labels no page uses, and say plainly how AI and people share
    the work. Do it before the AdSense request. (High, tiny.)
14. **Use Search Console's new generative-AI report.** Export it with the weekly numbers, so AI-answer views are counted apart
    from normal results and the title experiments are judged on normal results only. (High, small, needs the owner's export.)
15. **Make the Latest page about the game.** Fold the boxed-copy stock flips into one line that is kept current, and list patches
    and new guides instead. Goes with proposal 12. (Medium, small.)
16. **Send the paused theories page to the myths page.** It got 1,079 impressions and 10 clicks ("gta 6 conspiracy theories": 301)
    and says only that theories are paused. Redirect it to myths-real-or-fake until theories return. (Medium, tiny.)
17. **Catch wrong-folder links to ourselves.** Three source links pointed at an old folder and `npm run check` missed them,
    because it doesn't check full neonatlasguide.com addresses. (Low, tiny.)

### Competitors on the fighting searches (deep angle, 2026-12-23)
- Our numbers: slap 14,633 impressions / 254 clicks (position 8.0), punch 6,043 / 7 (9.5), slam 5,535 / 59 (8.0), fight 2,890 /
  6 (10.1). Slap is where we win clicks; punch and fight get almost none.
- **Slap:** VICE and Gamer Tweak have a page for that one question. Both add "insult or provoke them first, so they walk up to
  you" and the Criminal Profile cost. We have neither.
- **Slam and wrestling:** Beebom (19 moves), GTA BOOM and MetaForge list each move with position and input. GTA BOOM's "why your
  finisher isn't working" is the best section anywhere. We list five moves.
- **Punch and fight:** allthings.how, GTABase, Dexerto and MetaForge title on "punch, block, dodge, grapple".
- **Don't split the page:** slap, punch and slam share buttons, and separate pages would overlap. Deepen this one.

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
11. **Registering cars** (biggest cluster): how to register, why you can't ("it's not letting me register", "greyed out"),
   standard vs advanced trackers and when they unlock, removing a tracker, swap plates, Moses, key cloner and slim jim,
   selling stolen cars, registering for free. Check gta-6-vehicle-trackers, pay-n-spray, how-to-steal-cars and the
   WAiNK page answer each one in a FAQ; consider a dedicated "how to register a car" guide.
12. **Heat and wanted level:** how long heat takes to clear (2 stars, 3 stars), red vs white vs blue stars, best way to lose police.
13. **Healing:** adrenaline (where to get, buy, how to take), medkit/first aid, how to put on body armor, "i keep dying".
14. **Fighting extras:** shove/push, throw someone (off a building), headlock, stomp, tie someone up, block, slam cars/trucks.
15. **Weapons handling:** equip/holster/hide a gun, unequip all.
16. **Flight school / pilot license** (several queries; the planes page ranks 12.7): answer it in the planes guide.
17. **Saving:** turn autosave off, manual save; **gas:** where to get petrol, gas prices; **car alarm:** how to turn it off.
18. **Editions:** "standard vs ultimate" and "$79.99 vs $99.99" rank 14–29: the editions page needs a sharper answer and comparison table.
19. **Striking distance (positions 8–35):** garages-properties (34), editions (23), criminal-profile (14.5), planes (12.7), golf (11.9).

### Accuracy to re-check (found in the 2026-12-15 cleanup; nightly re-checks these first)
- BuckMe (2026-12-25): is there a **$10,000** Family Savings goal? Guides split, and our own app went from $5,000 to $100,000. Both
  pages now name the main goals without a count. Also open: do the account levels follow the story or the savings goals?
- easter-eggs (2026-12-25): the Haymarket clown's exact hours. shooting-range: Market Range Beginner gold, 3 or 4 seconds.
  strangers-and-freaks: who can start Dodo, Rise!. All in pending-claims.json.
- car-customization (2026-12-24): is the "specializes in your current vehicle" mark on the map a blue wrench (GTA Boss,
  KeenGamer) or a blue star (Mobalytics, allthings.how)? The page names neither. One look in-game settles it.
- basketball-hoops (2026-12-24): how much Focus a basket gives (+2% in one guide) and any limit per half hour.
- stock-market-investments (2026-12-16): the page calls Family Savings the "likeliest fit" for the stats line "Investments made" ($91,000 for Lucia), but our own BuckMe screen showed only $7,000 in the shared Family Savings. Unless the two screenshots are from very different times, they don't fit: check in-game, then reword.
- stock-market-investments: "Before Chapter 2, Checking and cash don't carry over, but Family Savings does" rests on guides only; check it, and check it isn't a story detail.
- fighting (2026-12-23): does holding Square alone body slam someone, or does it need a grab first? Sources also split on the
  stick direction (Beebom back, GTA BOOM up). A 10-second clip from the owner settles it.
- underwater-discoveries (2026-12-23): the Selfie Circle's exact spot (south of Wild Hog Point, by the Crude Islands or
  northwest of Capri). The page only says Kelly County.
- best-guns and weapons-list (2026-12-21): the Deever Tech DSG and Kozlov KZ-59 are given as Expanded stores only, but allthings.how lists the DSG at Pawn & Gun (Port Gellhorn) and the KZ-59 at Zenon's Pawn Shop (La Perle). Prices match. Check in a store menu.
- Weapons: our Progress → Weapons → Guns tab lists 52 entries; PowerPyx and FinalBoss count 53 guns (66 total). Recount the Melee and Explosives tabs, and find which gun the guides count that our tab does not.
- all-cars-list off-road class lists 9 names but the in-game count is 8.
- Standout vehicles: our stats page showed 267, guides say 281 (waiting on the user's screenshot).
- editions: Ultimate item notes come from guides missing from its sources.
- gta-6-online-what-we-know (unpublished) is a pre-release draft: rewrite from research or retire.
- Kenton's treasures: our own game lists a wreck "Nuestra Señora del Ocio" (Key Lento, 10 doubloons) that guides' 7-set list doesn't have; reconcile names, sets and counts.
- Standout styles: our game shows 17 Ultra-Luxe (PowerPyx 19); re-check the other style counts against the user's screenshots.
- how-to-sell-cars: the CONFIRMED box states a Pay 'n' Spray daily limit, but only games.gg gives a number (3).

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

- 2026-12-24 review (deep angle: readers and visuals): unsourced "2% Focus, five baskets every 30 minutes" taken off
  basketball-hoops; car-customization no longer tells readers to save $500,000 for the livery discount and no longer names a
  map icon guides disagree on; a dead "hoop 32" pointer fixed on police-emergency-vehicles; a gas-refuel source that says it
  hasn't played the game replaced by two others; our Progress → Weapons screenshot added to free-unique-weapons;
  cross-links to the Evergreen Cabin (Mount Kalaga, scuba) and to boat refueling. Audit: safe-locations, motorcycles,
  basketball-hoops, free-unique-weapons, gas-refuel, car-customization (16 of 19 claims held).
- 2026-12-25 review (deep angle: search): the last "reported" badges removed from the home and Latest pages; guide counts and
  disagreements removed from update notes on 17 pages; three source links to old folders fixed; clearer quick answers or
  descriptions on pause-menu-stats, eat-sleep-fitness, photo-studio, smash-n-grab and grassrivers-guide (no title changed);
  the paused theories page links the myths page. Audit: about 25 claims, one wrong (the Haymarket clown's hours), three softened.
- 2026-12-23 (owner's yes): Google consent mode. Visitors in the EEA, UK and Switzerland start with analytics and ad
  cookies off (CONSENT_DEFAULT in src/build.mjs; tools/check.mjs enforces it before any Google tag). **Owner step:** turn
  on both consent mode checkboxes in AdSense > Privacy & messaging > European regulations > Settings, or a visitor's
  "accept" never reaches Analytics.
- 2026-12-22 (owner's yes, PR 95): Locations lists 11 pages and Vehicles has topic groups; the privacy page is up to date;
  "Up next" sits above Sources; the menu says "Latest" instead of "Live" and the "out now" box is gone (same address).

- 2026-12-22 (owner's yes, PR 94): source tags say what a source is (Official, Platform holder, Our own play, Video, Game
  site) instead of "Reported"; the title badge follows the page itself (any open claim = "Confirmed + reported", none =
  "Confirmed"); home labels box cut to the two we use, with no source counts. News lists 8 cards and Characters 10
  (`extra` in content/categories.json; pages keep their own address). Gameplay and Guides are in topic groups with jump
  chips (`groups`; **add every new guide to a group**, or it lands in "More") and compact rows on phones. Table cards on
  phones are compact (stunt-jumps 52,800 → about 29,400 px), with a page-wide count and "Hide found". Browser tests check
  four pages at a time.

- 2026-12-23 review (deep angle: competitors): grab method added to the body-slam steps; Arthur Morgan's hat price, the 1 km
  airport-trophy distance and the "3 free uses" of Scooter Bros Premium taken off (sources disagree); Freddie's bunker entry
  names the bulldozer; Selfie Circle and Frampton spots worded to what is confirmed. Audit: mission-failed, wanted-level,
  criminal-profile, planes-helicopters, impound-lot (13 of 15 claims held).
- 2026-12-22 review (deep angle: readers): Randy's Wish List payouts fixed on how-to-make-money and things-to-do
  ($3,150–20,200 a car, not $30,000+); Hung Carbon RS Speed 6.7; Red Braided Cornrows is Jason's; missables no longer
  says magazines are lost for good. Myths table split so only real things have tick boxes; next-step links near the top of
  the fighting page and on settings, download and physical-copy pages; shorter quick answers on easter-eggs and golf; the
  live page's release box no longer breaks into three columns on phones. Audit (motorcycles, waink-scan-locations,
  1010-murals): one error, the Hung Carbon RS. Same night, by the writers: nitrous-boost merged into fastest-cars and
  secret-bunker-tank into president-russo; myths-real-or-fake published.
- 2026-12-21 review (interface and visuals): "accessed Invalid Date" and raw code in phone table labels fixed site-wide,
  and `npm run check` now fails on either; inline pictures get width/height; the daily report's "no page targets it" check
  also reads the search title, slug, FAQs and answer. Same night: vehicles-named-so-far merged into editions,
  shipwreck-treasure into scuba, can-you-buy-cars into how-to-steal-cars.
- 2026-12-20 review (readers on phones): stale "Updated" dates fixed site-wide; the 404 page shows the most-read guides.
- 2026-12-15 to 12-19 reviews: pre-release language, "Planned coverage" lists, visible source counts and overclaiming
  removed site-wide; Strangers & Freaks rebuilt from the game's real scope; the 100% checklist links the collectibles hub.

## Declined by the owner

- 2026-12-18: swapping the suggestive covers (cheats, character-quiz, bank-vaults-armored-trucks, random-events) for
  other images. Owner: "Keep covers". Not proposed again.
