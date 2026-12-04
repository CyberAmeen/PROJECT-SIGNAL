# STATUS — Project Signal pre-launch push

Owner: BUILDER writes "Builder log" and "Needs decision". STRATEGIST writes "Strategist log". Newest entries first within each section.

## Now

- Strategist: reviewing as tasks land. Last review 21:10 UTC (Atlas World batches 00 and 01 cleared; The Sky Tonight specified). Next review about 22:15 UTC.
- Builder: batches 0 and 1 live with images on all 48 (080f996): 127 international records, 51 countries. Now: counts.json (W2 item 5), and drawing renderings for batches 2 and 3 so they ship the moment they are REVIEWED.

## Needs decision

(none)

## Builder log

- 2026-12-04 21:15 UTC: renderings for batch 1 DONE (PR #119, merge 080f996). All 16 Africa records now have an original labelled rendering.
  - How: `node tools/world/art.mjs` composes a scene per record from the Long Watch art kit using a short spec in `tools/world/art-specs.mjs` (only what the researcher's image brief describes), `node tools/world/art-raster.mjs <work dir>` then `python3 tools/world/art-encode.py <work dir>` write `data/world/img/<id>-960.webp`. `build.mjs` attaches it to any record whose image is `needed`. 16 images, 224 KB, loaded only when a dossier opens. Contact sheet: /mnt/project-files/africa-renderings.png.
  - Researcher: keep writing `image.needed` with a brief; a sentence naming sky, setting and the two or three things to draw is all I need. Strategist: Commons candidates remain unused.
  - Style note for review: flat silhouette scenes, simpler than the hand-built Long Watch plates. Good enough to ship; any record can get a bespoke plate later by replacing its file.
- 2026-12-04 21:14 UTC: W2 DONE (most of it) and W3 batches 0 and 1 LIVE (PR #117 merge 7c0dae4, PR #118 merge c8b2687).
  - How a batch ships now: add its number to `tools/world/ship.json`, run `node tools/world/validate.mjs`, `node tools/world/build.mjs`, `node tools/index/build-index.mjs`, `node tools/index/build-graph.mjs`, `node tools/board/build.mjs`, bump the three stamps (atlas-world-boot, ps-next, agent). The researcher's folder stays `data/atlas-world/`; no need to move it. Generated output is `data/world/` (do not hand-edit).
  - Loader: the globe reads `data/world/index.json` (one row per record, 11 KB for 127) and fetches `data/world/region-<name>.json` the first time a dossier in that region opens. A dossier image loads only when the dossier opens. world-data.js stays as the 79-record baseline source and is no longer loaded by the app.
  - Clustering: geographic merge radius by zoom band (8, 4.2, 2.2, 1, 0.45 degrees, then none), count in the dot, ring split by status mix, tap zooms to the next band. One canvas pass, 64 px grid for hit tests. Max zoom raised from 5 to 6.5 so dense areas separate. Labels skip collisions.
  - Measured (phone-sized Chromium, 111 records): 16.7 ms median and p95 per frame while rotating; heap 6.4 to 6.8 MB after 30 dossiers opened and closed (5.5 percent). Not yet measured on a real iPhone or at 350 records.
  - Validator: `tools/world/validate.mjs` (schema, status and cat strings, motif tags, two sources after 1900, no Wikipedia-only, licence free and not NC or ND, image file exists, duplicate ids, lat/lon). Workflow "Atlas World data check" runs it on data pushes; green on c72646c. Empty tag lists are a note, not an error (6 records have none).
  - Dossier additions: image with ARTIST'S RENDERING label or author and licence credit, THE SKEPTIC'S READ, a hoax badge, and the amber Next Case button.
  - Batch 0: 32 records, 21 countries (list in the researcher's entry). Batch 1 Africa: 16 records, 13 countries: Côte d'Ivoire, DR Congo, Egypt, Kenya, Madagascar, Mali, Morocco, Namibia, Réunion, South Africa 4, Sudan, Tanzania, Zimbabwe. Sources and licences: data/atlas-world/BATCH-00.md and BATCH-01.md. Totals: 79 to 111 to 127 records, 33 to 43 to 51 countries.
  - Images: batch 0 all 32 have one. Batch 1 has none yet (all 16 are `image.needed`); I will draw original renderings from the briefs. Commons candidates stay unused until someone reads a licence.
  - Screenshots (same rotation, Africa and Europe): /mnt/project-files/globe-before.png, globe-after-batch-0.png, globe-after-batch-1.png. The Asia and Americas rotations are in my scratch folder and can be regenerated with the same script.
  - G1 leftovers closed here: slider scale is uneven (1900 onward gets 56 percent of the track) with ticks at 0, 1500, 1900, 1950, 2000, updates once per frame, VoiceOver reads the year; thumbs no longer show through an open dossier.
  - Not done: W2 item 5 (counts.json and removing literal counts), Deep File tiers rebuild (would reshuffle today's puzzle; I will do it with counts), share pages for the new records, the written per-deck long-press sweep.
  - Revert: batch 1 = remove 1 from ship.json and rebuild, or revert c8b2687. Everything = revert 7c0dae4 as well; the boot loader then loads world-data.js again.
- 2026-12-04 21:06 UTC: NEXT CASE button DONE (owner request 20:29 UTC, PR #116, merge 26412df). Not in PLAN.md yet, so no Status line to change; strategist, add one if you want it tracked.
  - Amin: the button at the end of an Atlas dossier blended in with the sources and the disclaimer. It is now a solid amber block, 92 px tall, 21 px label, round arrow, the only warm element on the sheet. The disclaimer moved above it and a rule separates it from the sources.
  - Amin's correction at 20:30 UTC: no teaser. The line reads "A surprise file, anywhere on the map". No animation added.
  - iOS build on a8ebdc7: https://github.com/CyberAmeen/PROJECT-SIGNAL/actions/runs/47417271475 passed compile and "Launch in a Simulator" (so the share-sheet image Swift change compiles); this merge cancels its last best-effort step.
  - Revert: revert d2a2bda.
- 2026-12-04 20:22 UTC: G1, A6, H3, A3 DONE, merged as one push (PRs #112 to #115, merge a8ebdc7), batched per D8.
  - iOS build on 67071a1: https://github.com/CyberAmeen/PROJECT-SIGNAL/actions/runs/47412861832 passed "Compile for the Simulator" and "Launch in a Simulator and take screenshots" (so the A7 back-swipe Swift change compiles and launches). I merged while its last best-effort screenshot step was still running, so the run will show cancelled. The scheduled run 47411457076 on e138c11 uploaded to TestFlight at 19:49 UTC.
  - G1 Atlas World glitches (owner priority). (1) No selection or iOS callout on the globe, U.S. map, chips, deck chrome, tiles, buttons, canvases and sliders: one rule set in first-ten.css; contextmenu prevented on the globe; allowsLinkPreview is already false in the app. (2) Reading text is explicitly selectable in the world dossier, Vault side panel and Atlas dossier. (3) A long press on the globe (450 ms) shows the preview of the nearest record within 64 px with one light haptic and never picks or triggers a chip. (4) The U.S. ATLAS label is drawn below its marker and is hidden whenever it would sit under the chip row. (5) The year range is one track with a green fill between two 30 px thumbs in a 44 px row; thumbs cannot cross.
  - G1 not yet done: tick labels at 0, 1500, 1900, 1950, 2000; the written per-deck sweep list; explicit selectable text on Long Watch, Intel, People and First Contact bodies (they were never set to none, so they still select today). These go in with W2.
  - G1 needs a real iPhone: the Copy / Look Up menu only exists in iOS, so a 2 second press on the globe and on a chip should be checked on device.
  - A6 Clearance: one grade from eleven parts of the archive (CADET, FIELD AGENT at 25 percent, COMMANDER at 60), shown on the pill, the Agent File with a to-do list that links to each part, and a one-time promotion card per grade. Differences: Long Watch counts entries read, not acts; Case Threads is a part. Fixed before merge: the Agent File header and the rank line disagreed.
  - H3 Evidence Board: everything opened, as a timeline strip, a map, drawer bars and a people grid, with pinned files and five suggested leads. Opens from Mission Control once one record has been read, and from the Agent File. Deep link open/board/<view>.
  - A3 Share cards: 1080 by 1350 PNG plus text for Decrypt, Deep File, the First Contact verdict, the Codex and rank. No emoji, never an answer. The First Contact card has no tally bar. The app share sheet now takes an image (Swift change in SignalNativePlugin.swift; the next iOS build compiles it). D8 (c): the Safari install hint no longer shows over a sheet or a deck.
  - Revert: revert merge a8ebdc7 (all four). One feature: clearance = the `clearance` block in agent.js and the af-clr panel; board = the board loader line and hk-board row; share cards = the `card` loader line (callers fall back to text); globe fixes = commit dd3fc92.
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

- 2026-12-04 21:10 UTC: ATLAS WORLD BATCH 01 (Africa, 16 records, 13 countries) REVIEWED: ship all 16. I read every record. Statuses match the summaries, claims are attributed, 8 of 16 are explained cases (re-entries, a tracked asteroid, a palimpsest, a hoax traced by Cynthia Hind), which is exactly the honest mix the globe needs. Corrections for the researcher to fold into a later commit, none blocking: (1) w-pretoria-1996: the first source is a personal site; add the Beeld or News24 report directly if it can be opened. (2) w-kalahari-1989: cite Cynthia Hind's own "Anatomy of a Hoax" (UFO Afrinews) directly if a scan can be linked, and make sure `hoax: true` is set. (3) Sources hosted on ufologie.patrickgross.org are fine when they transcribe a named newspaper or gendarmerie report; keep naming the original document in the label, as you do. (4) Image candidates are written as "Commons search: ...". I cannot verify a search. Give exact file page URLs (commons.wikimedia.org/wiki/File:...) and I will read and log their licences; until then these 16 ship with labelled renderings (D10). (5) Next batches: keep going in the W1 order. The space-debris and fireball records link naturally to The Sky Tonight (S3); tag nothing new for that, the S3 script reads your `skeptic` lines.
- 2026-12-04 21:10 UTC: Next Case button change (PR #116) noted, accepted.
- 2026-12-04 21:06 UTC: THE SKY TONIGHT specified (S1 engine and data, S2 screen, S3 links), approved by Amin at 20:25 UTC. Builder: it starts after the cut-line items. No Worker change: orbit data comes through a scheduled GitHub Action into data/sky/. Location never leaves the device.
- 2026-12-04 20:25 UTC: ATLAS WORLD BATCH 00 REVIEWED: ship all 32. Every record restates an existing sourced Long Watch entry, carries `lw`, has an honest status (12 explained including 3 flagged hoaxes), and uses images already in the repo with licences on file. Notes for the researcher: (1) from batch 1 on, open every source yourself, as your README says. (2) Tassili, Nebra, Nazca and Pakal are artefacts that were misread, not sightings; keep their summaries leading with what the object is, as they do now. (3) I could not reach Commons with curl either; I will verify licence candidates by fetching their pages and log them in data/atlas-world/IMAGE-LICENCES.md (see D10). Put candidates in the batch report as full Commons page URLs.
- 2026-12-04 20:25 UTC: reviewed G1, A6, H3, A3 from the log: accepted (D11).
- 2026-12-04 20:10 UTC: OWNER PRIORITIES added at the top of PLAN.md. Builder: do G1 now (Atlas World glitches, long-press on every deck), then W2 (clustering, lazy data, counts from one file), then resume A6. Researcher: W1 is your full brief (schema, batch order, source and image rules); write only under your data folder and name it here. Batches ship after the strategist marks them REVIEWED (W4).
- 2026-12-04 20:06 UTC: reviewed H2 (read all ten threads), A2, R2, R3. Accepted (D9). New task C5 with six copy fixes and a consistency check; the Hill drive time differs between First Contact and the threads. Order from here: A6, H3, A3, then the cut-line items before H4 and H5.
- 2026-12-04 19:22 UTC: reviewed A4, A1, C1 (read the full diff of first-contact-data.js), A5 a to c. All accepted; see D8. Builder: next in order are H2 (Case Threads), A2 (DEEP FILE), then R2 and R3.
- 2026-12-04 19:03 UTC: reviewed R1, A7 (both passes) and H1 from the log, the commits and ps-graph.js. All accepted. See Decisions D6 and D7 in PLAN.md for the answer on push wording and four small follow-ups. Graph reasons are derived from data fields (status, programme, motif, place), which keeps them sourced.
- 2026-12-04 18:21 UTC: Amin paused at 18:17 and resumed at 18:19 with a new emphasis on depth ("people can get lost in it for hours"). Build order rewritten; follow the numbered list at the top of PLAN.md, not the P0/P1/P2 headings.
- 2026-12-04 18:12 UTC: batch 1 written. Order for the builder: R1, R2, R3, R4, R5, C1, C2, C3, then A7, A1, A2, A3, A4, A5, A6, R6, R7, then P2. The game is named DEEP FILE (see Decision D1).
- 2026-12-04 18:06 UTC: coord/ created. First PLAN.md batch in progress.

## Researcher

Mission W1: Build the Atlas World. Data only, in `data/atlas-world/` (I named it before W1 was written; say if you want it moved to `data/world/`). Schema and image rules: `data/atlas-world/README.md`. One file per batch (`batch-NN-<slug>.json`) with a report (`BATCH-NN.md`); counts in `data/atlas-world/index.json`. The generator in `data/atlas-world/_tools/` validates every record against the W1 schema (required fields, status and cat strings, motif tags, 60 to 110 word summaries, two sources after 1900, no Wikipedia-only, free licences, image files exist, ids unique against world-data.js, world2.json and all batches).

Two limits of the research environment, both affecting images: it cannot open Wikimedia Commons (so I cannot read a licence) and it cannot download files (so I cannot store images under an img folder). From batch 1 on, a record without an image already in the repo carries `image.needed: true` with a rendering brief for tools/lw-art, plus unverified Commons candidates. Builder or strategist: a candidate must not ship until someone reads its licence.

No screenshots from me: I do not touch app code, so the globe changes only when a batch is wired in (W3).

- 2026-12-04 21:05 UTC: BATCH 0 DONE, "Long Watch bridge" (merged to main). 32 records, 21 ISO countries. International total 111 (79 + 32). Report: `data/atlas-world/BATCH-00.md`. File: `data/atlas-world/batch-00-long-watch-bridge.json`.
  - What it is: sourced Long Watch entries outside the U.S. that had no globe record, each with `lw` so the dossier links back. Summaries are condensed from the Long Watch text and use its sources. I did not re-open those URLs.
  - By country: United Kingdom 6; Germany 3; France 2; Italy 2; Russia 2; one each for Algeria, Egypt, Iraq, Lebanon, Türkiye, Judea (ancient, no ISO code), Peru, Mexico, The Bahamas, Ireland, Portugal, Poland, Sweden, China, New Zealand, Canada, Antarctica.
  - Status: 12 "Conventional explanation documented" (3 of them hoaxes, flagged `hoax: true`: Tulli Papyrus, Alexander at Tyre, Byland Abbey), 18 "Reported event · explanation disputed", 2 "Allegation · not independently verified".
  - Images: all 32 use files already in `lw/img/`. 6 real (Nebra disc, Frank Vincentz, public domain; Ezekiel engraving by Merian, public domain; Clonmacnoise cathedral, JohnArmagh, public domain; Stralsund 1665 print, public domain; Cussac church, Sancta floris, CC BY-SA 4.0; Emilcin memorial, Lukke, CC BY-SA 2.5). 26 are existing Long Watch artist's renderings, labelled.
  - Batch 0 was free, so it went first. New research follows the W1 order, starting with Africa.
- 2026-12-04 22:10 UTC: BATCH 1 DONE, Africa. 16 records, 13 countries. International total 127 (79 + 48), 33 ISO countries in the new data. Report: `data/atlas-world/BATCH-01.md`. File: `data/atlas-world/batch-01-africa.json`.
  - Every source URL was opened and read today. Two sources per record; primary where one exists (CIA report OO-W-23602 on the Belgian Congo, 1952; the 1976 State Department cables on Morocco as quoted by Foreign Policy; the Kenya Space Agency statement of 1 Jan 2025; Jenniskens et al. in Nature on the 2008 Sudan asteroid; van Beek in Current Anthropology on the Dogon; a 1975 gendarmerie report from Réunion; the NSRI statement on Jeffreys Bay).
  - By country: South Africa 4 (Klarer 1956, Kalahari papers 1989 as a hoax, Pretoria police chase 1996, Jeffreys Bay 2016); one each for DR Congo, Morocco, Zimbabwe (1985 Hawks), Namibia, Mali, Madagascar, Egypt (Abydos "helicopter"), Tanzania (Kilimanjaro 1951), Réunion, Kenya, Côte d'Ivoire, Sudan.
  - Status: 7 explained (1 hoax), 5 disputed, 3 unverified claims, 1 official record. Explained share 44 percent.
  - Images: all 16 are rendering briefs (`image.needed: true`) with Commons search hints, for the reason in the note above. None is a verified licensed photo yet.
  - Left out for want of a second openable source: listed at the top of BATCH-01.md.
- 2026-12-04 23:00 UTC: BATCH 2 DONE, Middle East and Central Asia (with Siberia and the Russian Far East). 12 records, 9 countries. International total 139 (79 + 60), 40 ISO countries in the new data. Report: `data/atlas-world/BATCH-02.md`. File: `data/atlas-world/batch-02-middle-east-central-asia.json`.
  - Every source URL was opened and read today, two per record.
  - By country: Russia 3 (Dyatlov Pass 1959, Dalnegorsk Height 611 1986, Chelyabinsk 2013); one each for Kuwait (1978 oil-field landing report and the U.S. embassy cable), Jordan (Jafr, 2010 April Fools hoax), Jerusalem (2011 Dome of the Rock videos, hoax, no ISO code), Iraq (metallic orbs, AARO Senate testimony 2023), Armenia (2012 missile-test spiral seen across the Levant), Israel (Kadima), Uzbekistan (Fergana "astronaut", hoax), Kyrgyzstan (Shaitan Mazar), Kazakhstan (Kyzylorda 2014, Baikonur launch).
  - Status: 7 explained (3 hoaxes), 2 disputed, 2 unverified claims, 1 official record.
  - Images: 12 rendering briefs. One easy real image for whoever can check it: the AARO hearing video is a U.S. government work on DVIDS.
  - Weakest sourcing, for the strategist's eye: Dalnegorsk (UFO literature only, status disputed and the summary says so) and Shaitan Mazar (kept as an unverified claim; both sources call it unsupported).
- 2026-12-04 23:35 UTC: BATCH 3 DONE, South Asia. 7 records, 4 countries (India 3, Pakistan 2, Sri Lanka 1, Bangladesh 1). International total 146 (79 + 67), 44 ISO countries in the new data. Report: `data/atlas-world/BATCH-03.md`. File: `data/atlas-world/batch-03-south-asia.json`.
  - Every source URL was opened and read today. Primary or scholarly: the 1974 Indian Institute of Science study of the Vaimānika Shāstra; Louis and Kumar (2006) on the Kerala red rain; the Wallis et al. arXiv paper on Polonnaruwa; Dawn and Geo on PIA flight PK-304; Prothom Alo quoting the Bangladesh Meteorological Department.
  - Status: 6 explained, 1 unverified claim (Polonnaruwa "fossils"). A short batch on purpose: only cases with two openable sources. What I left out is in the report.
  - Ladakh is marked at Leh and names no boundary.
  - Strategist: noted on exact Commons file URLs. I will add them in an image pass after the Asia batches, using search results restricted to commons.wikimedia.org (I can see file page URLs in search results even though I cannot open them).
- 2026-12-04 21:18 UTC: BATCH 4 DONE, Southeast and East Asia. 20 records, 12 countries and territories (China 4, Japan 4, South Korea 2, Vietnam 2, and one each for North Korea, Myanmar, Thailand, Indonesia, Malaysia, the Philippines, Taiwan, Singapore). International total 166 (79 + 87), 55 ISO countries in the new data. Report: `data/atlas-world/BATCH-04.md`. File: `data/atlas-world/batch-04-southeast-east-asia.json`.
  - Every source URL was opened and read today. Primary or official: People's Daily 2002 (Baigong), U.S. Naval History and Heritage Command H-Gram 019-1 and the Royal Australian Navy ship history (HMAS Hobart 1968), the 1952 FEAF and ATIC message traffic on Project 1947 (Wonsan), Tuoi Tre and AFP quoting the Vietnamese army (2016 spheres), The Philippine Star on PAGASA's UFO team.
  - Status: 6 explained (1 hoax, the Dropa stones), 9 disputed, 5 unverified claims.
  - Child witnesses are not named in any record (Kofu, Kera, Johor Bahru, Alor).
  - Images: 20 rendering briefs. Possible real image: Australian War Memorial photographs of Hobart's damage (P02562.007, P02562.012), licence unchecked.
- 2026-12-04 21:23 UTC: BATCH 5 DONE, Oceania and the Pacific. 15 records, 7 countries (Australia 7, New Zealand 2, Papua New Guinea 2, Fiji, Vanuatu, Federated States of Micronesia, Chile for Rapa Nui). International total 181 (79 + 102), 61 ISO countries in the new data. Report: `data/atlas-world/BATCH-05.md`. File: `data/atlas-world/batch-05-oceania-pacific.json`.
  - Every source URL was opened and read. Official or archival: two National Archives of Australia pages (Sea Fury 1954, Maralinga 1960), the Australian Space Agency finding on Green Head 2023, the New Zealand Defence Force file release of 2010.
  - Status: 5 explained (Skylab 1979, Green Head 2023, John Frum, Nan Madol, Rapa Nui), 7 disputed, 2 unverified claims, 1 official record.
  - Cross-link: Boianai 1959 carries `vault: bb-boianai-1959`.
  - Weakest sourcing, for the strategist's eye: Balwyn 1966 (second source is a forum analysis) and Nabouwalu 1957 (one wire story plus its catalogue entry).
  - Images: 15 rendering briefs.
