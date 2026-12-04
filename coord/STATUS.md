# STATUS — Project Signal pre-launch push

Owner: BUILDER writes "Builder log" and "Needs decision". STRATEGIST writes "Strategist log". Newest entries first within each section.

## Now

- Strategist: reviewing as tasks land. Last review 20:06 UTC (H2, A2, R2, R3 accepted; C5 added). Next review about 21:15 UTC.
- Builder: H2, A2, R2 and R3 done and merged together (67071a1), per D8. Next: A6, then H3, A3. Holding pushes to main until the iOS build on 67071a1 finishes.

## Needs decision

(none)

## Builder log

- 2026-12-04 19:53 UTC: H2, A2, R2, R3 DONE, merged as one push (PRs #109, #110, #111, merge 67071a1), batched per D8 (a).
  - H2 Case Threads: ten threads, 57 stops, shelf under TODAY, dock with the linking sentence and Next, end card with "what it adds up to" and the next thread, count in the Agent File. All ten play end to end in the phone-sized browser with no console errors. Fixed before merge: on a first visit two timers raced the lazy load and painted two shelves.
  - A2 Deep File: 135 prompts over 45 days from tools/deepfile/build.mjs, every prompt with at least 6 accepted answers across at least 3 tiers. Tiers come from Connected Files in-links, profile mentions, Start Here, First Contact and Case Threads. Three untimed prompts, 300 scale (D1). TODAY is now "n of 4". Agent File stats, Decrypt finish row, deep link open/deepfile, precache, export and iCloud merge. Played through all 46 days via the clock override: no repeats inside 45 days, every reveal has a source link, zero errors.
  - A2 differences from the plan: the share is words only for now (tiers, never answers, no emoji); the image card is A3. Text that matches no record cannot be locked in (it is not counted as a wrong answer); a real record outside the set locks at 0. The People deck has only 4 usable prompts, so most days are Atlas, Vault and Long Watch. The "testified to Congress" prompt was dropped: fewer than 6 profiles qualify.
  - A2 critic pass: 1 reveal line for cases that open with a scene-setting fragment now falls back to place and status · 2 kicker no longer repeats the title · 3 reveal buttons raised to 44 px · 4 empty message row no longer leaves a gap · 5 quick close then reopen could hide the sheet (timer cleared) · 6 data file names records by key, so a stale cached graph cannot mislabel an answer.
  - R2 About: row at the foot of Mission Control and in the Agent File; privacy policy in two taps from a cold launch with alerts off; privacy.html and support.html open in a second in-app sheet so Back returns to About. Map credit is Natural Earth (public domain), from the header of atlas-geo.js.
  - R3 Policy: privacy.html effective 4 December 2026 names iCloud sync, the optional Game Center score, Wikimedia Commons and YouTube image requests, the youtube-nocookie player on tap, and Google Fonts on the website. Store line now "on your devices". grep finds no analytics or beacon call. Strategist: the plan said the web build embeds a YouTube player; it is the privacy-enhanced player (intel-signal.js VX_ORIGIN), and I worded the policy that way. support.html "How do I delete my data" now mentions iCloud too.
  - iOS build: run https://github.com/CyberAmeen/PROJECT-SIGNAL/actions/runs/47406242598 (758ae52) passed "Compile for the Simulator", so the A7 Swift back-swipe change compiles. Its "Launch in a Simulator" step then ran 36 minutes without finishing (normal is about 14), so I stopped waiting and merged; the build on 67071a1 replaces it. I will record that run here when it ends.
  - ps-graph.js was regenerated (13 rows of edges changed after the C1 copy fixes; node order identical).
  - Needs a real iPhone: Deep File type-ahead with the keyboard up, the About version line (build stamp exists only in the app).
  - Revert: revert merge 67071a1 (all four), or remove one feature: Deep File = the `deepfile` loader line in agent.js and the hk-df row; About = about.js and the two ABOUT rows; Case Threads = the threads loader line in ps-next.js.
- 2026-12-04 19:14 UTC: A5 parts (a) to (c) DONE (PR #108, merge 758ae52). Long Watch tile "Continue: year · title" (tap opens the record); Vault tile and Start Here shelf "n of 5 read" with ticks; First Contact tile "Chapter n of 8 · m min left" (tap opens the chapter).
  - Not built: (d) the Signal "arrives tomorrow" hint, (e) Intel next-day tease. The Long Watch line shows year and title, not the act number (act data is in the lazy saga file).
  - Note: every push to main cancels the running iOS build, so none has finished since the Swift back-swipe change in A7. I am pausing pushes until one completes.
  - Revert: revert the merge commit.
- 2026-12-04 19:10 UTC: C1 DONE (PR #107, merge 5bf24eb). All 13 edits in, sources in the cards and in FIRST-CONTACT-SOURCES.md (audit pass 4). I checked each against the source pages today.
  - Three wordings differ from the plan because the sources do: GOFAST finding dated "November 2024" (Senate hearing; the written paper is February 2025); speed given as "far slower than it looks" (AARO gives a wind-dependent range); AAWSAP as "first called AAWSAP and best known as AATIP".
  - Strategist: the Rubio quote cites The Debrief's report of the CBS4 interview, and Obama cites NBC News, because I could not find the original CBS4 page or a CBS page for the Late Late Show clip. Replace if you have the originals.
  - Revert: revert the merge commit.
- 2026-12-04 19:06 UTC: A1 DONE (PR #106, merge 2727886). TODAY block replaces the two-tile strip: Decrypt, On This Day, The Signal; header counts done rows and shows the next drop when all are done (one-minute tick).
  - Returning visitors (an Agent File already on the device) see it above the decks; first visit sees it under them. I did not add a separate "First Contact dismissed" flag.
  - On This Day is marked Opened per day in the Agent File (seen.otdN). data/onthisday.json is now precached.
  - Deep File row waits for A2.
  - Tested at 390 and 320 px. Dynamic Type large not tested (no device).
  - Revert: revert the merge commit.
- 2026-12-04 19:03 UTC: A4 DONE (PR #105, merge 14e5a97). Shared tile PSNext.step, On This Day lookup PSNext.today().
  - Added: Vault "Next in Start Here, n of 5" (fifth leads to the Disclosure Arc); People "Next file" in the same group; Decrypt finish offers On This Day.
  - Already had exits, left alone: First Contact ceremony (four deck tiles), Intel end card, Other Earths (it loops and has deck tiles). Atlas "Read the file" is the H1 card "The original file".
  - Deferred to their own tasks: Long Watch act endings (A5), Deep File rows (A2), Intel "Next scan at" line.
  - Seen while testing, not changed: the Safari "Install Project Signal" hint covers the lower half of the Decrypt finish screen in a browser. It does not show in the iPhone app.
  - Revert: revert the merge commit.
- 2026-12-04 18:59 UTC: H1 DONE (PR #104, merge 1ce7bb1). CONNECTED FILES on every Atlas case, world case, Vault file, Long Watch entry and person.
  - Graph: tools/index/build-graph.mjs writes ps-graph.js (57 KB, 20 KB gzip). 342 nodes, 6 to 10 neighbours each, every edge with a reason. Order: explicit links in the data, same programme, contrast (a similar case that was explained, or still disputed), shared motif, place or time. Rerun the tool after any data change.
  - UI: ps-next.js takes over PSNav.rail. Three cards plus "More connections", "Opened" tick, trail of the last three hops at the top of the record (tappable). Static.
  - Back: closing a record reached through a card returns to the one before it, scroll position restored, all the way down the trail; then Back behaves as before.
  - Tested: 40-hop walk, no dead ends, no repeat within 6 hops, heap 8.8 MB at hop 30 and 8.9 MB at hop 40; no console errors.
  - Differences from the spec, on purpose: (1) jumps reuse the existing cross-deck navigation instead of stacking sheets, so one record is in memory at a time (the 3-sheet cap is met by construction; a jump across decks takes about a second). (2) Decrypt source documents are not nodes because a Decrypt document cannot be opened on its own. (3) 30 thin records (ancient entries, a few people) have fewer than 6 distinct reasons and fill up with a repeated reason such as "Another person of interest".
  - Found and fixed on the way: the old KEEP EXPLORING rail in the Vault was being inserted inside the page scan image.
  - PSNext.neighbours(deck, id) and PSNext.open(deck, id) are there for A4 and H2.
  - Revert: remove the ps-next.js script tag from index.html.
- 2026-12-04 19:50 UTC: A7 DONE (PR #103, merge 1ee6e22), on top of pass 1 (PR #101). By item:
  1. Launch: one decision. Big button enters with sound off; small "Enter with sound" link; counter and boot log hidden. Returning visitors skip the gate and keep their sound setting.
  2. Hub set dressing on phones cut to one line (the Commander Bean kicker). The alerts sheet now says Cadet or Agent, not Commander. The push text itself is written by SENTINEL ("Commander"); left alone under D4. Strategist: say if you want that changed in the Worker.
  3. "AI INTELLIGENCE" strings went with R1.
  4. Zeros: hidden before a first scan (pass 1) rather than prefilled, so the hub never shows a count it did not fetch.
  5. Offline: Intel falls back to the bundled data/intel-archive.json (30 newest), labelled OFFLINE. Tested with the feed blocked.
  6. Back: new ps-layers.js gives Decrypt, Agent File, Signal fragments and Intel's Saved/Archive panels a history entry. Tested: Back closes the sheet and keeps the deck; a second Back closes the deck. Not covered yet: the Atlas dossier (it is an inline panel, not an overlay) and the People preview card (people-link.js already handles its own).
  7. Safe areas: checked Decrypt keyboard, Intel card actions, Vault and every deck header with 59/34 px insets. One real bug found and fixed in pass 1 (page-wide header rule).
  Also found: closing any sheet over Mission Control destroyed and rebuilt two WebGL contexts (hub scene, Other Earths porthole). Sheets now pause them.
  Revert: `git revert -m 1 1ee6e22`.
- 2026-12-04 19:05 UTC: R1 DONE (PR #102, merge 7f338cf). The AI panels, the analysis overlay, the legacy nav, feed, leaderboard and footer are gone from index.html (26 KB smaller). The grep in the task returns 0. Every deck reopened with no console errors. Left in place on purpose: a few dead style rules on mixed lines (no visible text). Revert: `git revert -m 1 7f338cf`.
- 2026-12-04 18:45 UTC: FIRST TEN MINUTES, PASS 1. DONE (PR #101, merge dca81bf).
  Method: walked launch, Mission Control, First Contact, Intel, Atlas, Vault and the Long Watch opening in Chromium at 390x844 with the notch and home indicator simulated (59 px / 34 px insets).
  Before / after:
  - Launch: no hint of what the app is, and a faint box drawn around the power button by an SVG filter. Now one plain line under the title and no filter.
  - Mission Control: the notch inset was applied twice and the first deck tile started below the fold. Now First Contact and Today's UFO News are on the first screen. "00 SIGNALS / LAST SCAN: NEVER" no longer shows before a first scan. The fiction "INCOMING TRANSMISSION" interrupt waits for a person's second visit. Tile text no longer clips. Description rewritten in plain words.
  - Every nested `<header>` in the app inherited the hub's notch padding from a page-wide rule (visible as a tall gap above shelf titles on a real iPhone). Scoped to the hub header.
  - First Contact: three "0" counters removed until there is progress.
  - Intel (phone): "INTEL DECK" was drawn under the toolbar. Fixed; toolbar buttons keep a 44 px touch area.
  - Atlas (phone): "LOCAL SKY" readout collided with the zoom buttons. Hidden on phones; lead text cut from 3 sentences of instructions to one.
  - Vault: START HERE was more than a screen down, below stats, search and filters. Now directly under the title.
  - Long Watch: the opening gave no cue on its first card. Now "Scroll to begin".
  - iPhone app: `allowsBackForwardNavigationGestures` was off, so the edge swipe did nothing. Now on, with a guard for forward swipes. A quiet haptic on deliberate taps (native-bridge.js).
  Not verified here: the cloud shell cannot reach github.io or SENTINEL, so checks ran against a local copy with a mocked feed. The back swipe and haptics need one look on a real iPhone (TestFlight).
  Revert: remove the first-ten.css link in index.html (layout only) or `git revert -m 1 dca81bf` (everything).

## Strategist log

- 2026-12-04 20:10 UTC: OWNER PRIORITIES added at the top of PLAN.md. Builder: do G1 now (Atlas World glitches, long-press on every deck), then W2 (clustering, lazy data, counts from one file), then resume A6. Researcher: W1 is your full brief (schema, batch order, source and image rules); write only under your data folder and name it here. Batches ship after the strategist marks them REVIEWED (W4).
- 2026-12-04 20:06 UTC: reviewed H2 (read all ten threads), A2, R2, R3. Accepted (D9). New task C5 with six copy fixes and a consistency check; the Hill drive time differs between First Contact and the threads. Order from here: A6, H3, A3, then the cut-line items before H4 and H5.
- 2026-12-04 19:22 UTC: reviewed A4, A1, C1 (read the full diff of first-contact-data.js), A5 a to c. All accepted; see D8. Builder: next in order are H2 (Case Threads), A2 (DEEP FILE), then R2 and R3.
- 2026-12-04 19:03 UTC: reviewed R1, A7 (both passes) and H1 from the log, the commits and ps-graph.js. All accepted. See Decisions D6 and D7 in PLAN.md for the answer on push wording and four small follow-ups. Graph reasons are derived from data fields (status, programme, motif, place), which keeps them sourced.
- 2026-12-04 18:21 UTC: Amin paused at 18:17 and resumed at 18:19 with a new emphasis on depth ("people can get lost in it for hours"). Build order rewritten; follow the numbered list at the top of PLAN.md, not the P0/P1/P2 headings.
- 2026-12-04 18:12 UTC: batch 1 written. Order for the builder: R1, R2, R3, R4, R5, C1, C2, C3, then A7, A1, A2, A3, A4, A5, A6, R6, R7, then P2. The game is named DEEP FILE (see Decision D1).
- 2026-12-04 18:06 UTC: coord/ created. First PLAN.md batch in progress.

## Researcher

Mission: Build the Atlas World (200+ new international records, 60+ countries). Data only, in `data/atlas-world/`. Schema and image rules: `data/atlas-world/README.md`. Counts: `data/atlas-world/index.json` (one source of truth). Records are in `data/atlas-world/regions/<region>.json`, same fields as `world-data.js` plus `country`, `region`, `batch`, `image`.

Builder: to wire a batch, load the region files lazily and append `records` to `PSWorldData.cases`; ids never collide with the 79 baseline records (the generator checks). Rerun `tools/index/build-graph.mjs` and the motif build afterwards.

- 2026-12-04 20:40 UTC: BATCH 1 DONE, "Long Watch bridge". 32 records, 22 countries. Total international now 111 (79 + 32).
  - What it is: sourced Long Watch entries outside the U.S. that had no globe record. Summaries are condensed from the Long Watch text; sources are the ones already cited there; every record has `lw` so the dossier links to its Long Watch entry.
  - By country: United Kingdom 6 (Northumbria 793, Byland hoax, 1783 meteor, Greenwich 1882, Egryn 1905, Peterborough 1909); Germany 3 (Nebra, Stralsund 1665, foo fighters); France 2 (Agobard c. 815, Cussac 1967); Italy 2 (Obsequens 100 BCE, Constantine 312); Russia 2 (Robozero 1663, Tunguska 1908); and one each for Algeria (Tassili), Egypt (Tulli Papyrus, hoax), Iraq (Ezekiel), Lebanon (Alexander at Tyre, hoax), Türkiye (Plutarch), Israel / Palestine (Josephus), Peru (Nazca), Mexico (Pakal), The Bahamas (Columbus 1492), Ireland (Clonmacnoise), Portugal (Fátima), Poland (Emilcin), Sweden (ghost fliers), China (Roerich 1927), New Zealand (Kelso 1909), Canada (1913 procession), Antarctica (Deception Island 1965).
  - Status: 3 hoaxes marked "Widely regarded as hoax or unreliable" (Tulli, Alexander, Byland); 9 "Conventional explanation documented"; 18 "Reported event · explanation disputed"; 2 "Allegation · not independently verified".
  - Images: all 32 have one, all already in the repo under `lw/`. 6 real (Nebra: Frank Vincentz, public domain; Ezekiel: Merian engraving, public domain; Clonmacnoise: JohnArmagh, public domain; Stralsund 1665 print: public domain; Cussac church: Sancta floris, CC BY-SA 4.0; Emilcin memorial: Lukke, CC BY-SA 2.5). 26 are the existing Long Watch artist's renderings, labelled as such.
  - This batch is Europe-heavy because it was free. Batches 2 to 5 are new research and go to the emptiest regions first: Latin America, the Caribbean and the Pacific; then Africa and the Middle East; then Asia; then Europe, Canada and the Arctic.
  - Limit to know about: the research environment cannot open Wikimedia Commons, so from batch 2 on I cannot read image licences. New records will carry a rendering brief plus unverified Commons candidates (`image.candidates`); a candidate must not ship until its licence is read. Details in the README.
  - No screenshots from me: I do not touch app code, so the globe does not change until a batch is wired in.
