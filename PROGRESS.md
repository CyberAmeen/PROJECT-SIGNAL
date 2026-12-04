# PROJECT SIGNAL — PROGRESS
On every wake-up: read this first, never redo finished work, continue from **NEXT STEP**. Mode: fully autonomous — merge, deploy, verify without asking.

## NEXT STEP
**NATIVE phase 1 is the newest (see below). Two older missions are open. Work on "THE LONG WATCH: THE SAGA" first (newest owner request), then finish "ART DIRECTOR" (list further down).**
Mode for both: fully autonomous — branch, PR, merge, verify the Pages deploy, never ask. The owner prefers work to continue in the chat rather than through scheduled wake-ups.

### Feed v5.4 + NATIVE v2 (2026-12-03)
Feed: tighter relevance (names/brands with "UFO", tickers/filings, conflict, film, game, video spam); 43 off-topic archive entries marked hidden (field x + reason, not deleted); Video of the Day (Reality Check playlist author-checked, NewsNation, NASA public feeds; same relevance rules); LIVE · updated readout; "From the archive" slide when < 6 stories in 24h (data/onthisday.json); community lane every ~8h. Reddit lane is OFF until REDDIT_CLIENT_ID / REDDIT_CLIENT_SECRET GitHub secrets exist (deploy copies them to Cloudflare).
Native v2 (build 291): Spotlight (136 items), iCloud KVS sync of the agent profile (PSAgent.mergeIn, union), Game Center leaderboard ps.decrypt.beststreak (created via ASC API; sign-in on trophy tap), App Intents + App Shortcuts, Control Center button (iOS 18), Gold Signal Live Activity (SENTINEL push-to-start, iOS 17.2+). Signing creates a cert per build and revokes CI certs older than an hour (Apple emails "certificate revoked": expected).

### Mission "NATIVE" phase 1 — iPhone app foundation (2026-12-03) — newest
Shipped (branch native-phase1 → main): Capacitor 8 wrapper in native/ (site bundled offline; Xcode project generated in CI by native/scripts/setup-ios.sh + patch-ios.rb, never committed), custom plugin SignalNative (haptics, share sheet, APNs register, offline PDFs in Files, widget data), WidgetKit extension (Daily Decrypt, On This Day), launch screen + icon, native-bridge.js (no-op on the web), SENTINEL v5.3 (capacitor://localhost origin, APNs sends + /v1/push/native/subscribe), privacy.html + support.html, .github/workflows/ios.yml (simulator verify on every native change; TestFlight upload when secrets exist), listing + setup guide in native/APP-STORE.md, store screenshots in native/store/.
Setup done 2026-12-03: App Group, App IDs (app + .widgets), APNs key (in SENTINEL), ASC API key "GitHub" (Admin), app record, all six GitHub secrets, TestFlight group "Me" (automatic distribution). First build 1.0.0 (111) uploaded and processed.
Signing: native/scripts/asc_sign.py makes a Distribution cert + App Store profiles per run through the ASC API (no registered device needed); old CI certs are revoked at the start of the next run.
Owner still to do: install from TestFlight; before submitting, EU trader status (App Store Connect → Business) and a renewal card; then submit using native/APP-STORE.md. iPhone Duo (2026-12-03): CI now builds on the `xcode-27` runner (Xcode 27.2, fails if < 27.1) so the app fills both Duo displays natively; MainViewController allows rotation only when the window's short side is >= 600pt (Duo unfolded); Decrypt grid sizes to height. Build 161 uploaded. The Duo simulator screenshot step is best effort (it timed out booting once).
Phase 2 ideas: Intel Deck screenshot once off-topic archive items ("UFO Moviez", "Ben UFO") are filtered; Live Activity for Gold Signal; App Intents/Siri for today's Decrypt; iPad layout.

### Mission "THE LONG WATCH: THE SAGA" (started 2026-12-02 ~05:15Z)
Brief: rewrite the Long Watch as a five-act saga; hook first; drama only from real, sourced details; honest badges and the skeptics' view stay on every event; 25-35 new pre-1940 events; two critic passes (documentary writer, skeptical historian).
Shipped (PR "Saga 1"): long-watch-saga.js = the structure and the narrator. Cold open (2021 report: 144 objects, one identified, "143 unexplained", then the counter runs backward), five acts with title cards, turning points and cliffhangers, a bridge line before every one of the 67 entries, four pause beats, epilogue with "Keep watching" links, running tally (accounts / continents / centuries, real counts), resume-where-you-left-off. THE DESCENT: Act I opens at 100 BCE and falls backward to the oldest material, so the forgery, the Nebra disc and the rock carvings are met last; then the reader turns around at 744 CE. Audit fixes: the year always settles on a whole year, era label wraps instead of truncating, the mini-globe docks in the header on phones, the 1940-1970 era is named "The Atomic Age", the mirror-moment note no longer floats alone.
Do next, one PR each:
1. (done) All 67 entries rewritten in the new shape (long-watch-saga.js `rewrites`). Still wanted: more variety of shape (single-quote entries), and the documentary-writer critic pass on the whole text read top to bottom.
2. Add a primary or scholarly source to every entry that cites only Wikipedia (about 30).
3. (done in Saga 5: 25 added, see log) Research and add 25-35 pre-1940 events (candidates in the mission brief: Livy and Obsequens prodigies, Plutarch on Lucullus 73 BCE, Gregory of Tours, Chinese/Korean/Japanese court records, medieval chronicles, the 1878 Texas "large saucer" account, USS Supply 1904 in Monthly Weather Review, the 1909 New Zealand airship wave). Verify each against its source; every entry needs a hero visual (tools/lw-art) labelled as a rendering, a badge, and a skeptics' view. Add bridges for them in long-watch-saga.js and "More from this era" side paths.
4. Act title cards: era-specific motion; label the header with the act as soon as its card is on screen.
5. (done for Fort Beaufort: corrected to 26 June 1972 on the strength of the contemporary press report; Wikipedia says 1971.) Historian pass on the rest of the existing data.
6. Record the opening two minutes at iPhone size; measure memory and frame time over the full scroll; write the final report (needs from the owner at the TOP; act structure; cold open; 5 before/after rewrites; new events with sources; narrator style guide (it is at the top of long-watch-saga.js); critic notes; how to revert).

### Mission "ART DIRECTOR" (started 2026-12-02 ~02:45Z) — remaining
Read PROJECT-SIGNAL-ART-BIBLE.md first; every piece of art must obey it.
Shipped: Phase 1 (Art Bible + audit), Phase 2 (icon family v2), Phase 3a (Commander Bean crest, rank insignia, BRIEFED seal), Phase 3b (Codex cards with rarity frames), Phase 4a (share cards for 7 decks + 10 planets, share pages under /s/).
Do next, in this order, one PR per item, critic pass (10+ fixes) after each:
1. (done) Phase 3b — Codex cards. Remaining polish: give the capture card (.an-card in anomalies-fx.js) the same rarity frame.
2. (done) Phase 3c — Mission Control deck emblems (hub-emblems.js): one medallion family for the five tiles, one slow moving part each. Remaining: unify the tile gradients with the deck key colours (audit item 10).
3. Phase 3d — App icon + launch screens: refine BEACON depth (keep the mark), regenerate every size in app/ with tools/brand/build.py (it needs rsvg-convert; if missing, render the SVG with headless Chrome as tools/art/share.py does).
4. (done) Phase 4b — per-item share cards: 73 Atlas cases, 69 Vault files, 67 Long Watch entries, Daily Decrypt (227 images, 21 MB, never loaded by the app). Share pages at /s/<deck>/<id>/. Deep links #atlas/<id> and #long-watch/<id> added in deck-routes.js. Remaining: per-planet palettes; Share buttons inside the Vault, Atlas dossier and Long Watch record sheets (only Decrypt shares its page so far).
5. Phase 5 — illustration upgrade: Long Watch dioramas and renderings (tools/lw-art), Vault folder/stamp/paper textures (replace blurred thumbnails), Intel scenes as one family (30° isometric, one line weight).
6. Work down the Art Bible audit list (§11): 11px type floor, five corner radii, one signal green, glass-on-glass, scan lines over text.
7. Final report to the owner: anything needed from them at the TOP, bible summary, contact sheets, performance impact, how to revert (git revert the merge commits listed below). (The hourly scheduled task was removed on 2026-12-02 at the owner's request; work continues in-session.)
Local testing: python3 -m http.server in the repo + Python playwright with /usr/bin/google-chrome (web fonts are unavailable offline, so text widths differ slightly from the live site).

## Mission: "OPERATION BEEF UP" → "FIRST CONTACT" (started 2026-11-28 ~20:00Z)
- [x] P0 Resume system (this file + hourly wake-ups)
- [x] P1 Emoji purge → per-deck SVG icon sets; "Decks" + "Mission Control" terminology
- [x] P2 Vault entrance reborn (WebGL 3D blast door, corridor, archive; fallback + reduced motion)
- [ ] P3 Operation Beef Up
  - [x] Atlas: +50 sourced world hubs (empty regions first) — WORLD2-SOURCES.md; globe now 79 international records
  - [x] Coverage log ≥ 50% (2 stories + 2 images per hub): 30% → 52% (29/56)
  - [x] Reconstructions: Shag Harbour, Westall, Betty & Barney Hill, JAL 1628, Ariel School (+7 shipped 2026-11-28 morning = 12)
  - [ ] Vault: +30 documents (→ ~70), more highlights/notes, Arc extended
  - [ ] Watch: +20 entries (→ 60+), 4+ Mirror Moments, dioramas for every era
  - [x] Intel: +10 story scenes (CURTAIN, TAIL, RINGFALL, EVENT HORIZON, STRATOS, TRAILBLAZER, DRYDOCK, LANTERN SEA, MURMURATION, FIRST LIGHT — 25 ambient scenes in rotation), Intel Archive (done); deeper Echoes (todo, with the new content)
  - [ ] Games: Decrypt queue → 180 days (todo); +16 Anomalies across decks (done: vault ×4, globe ×3, First Contact ×3, Watch, Intel, Decrypt, Mission Control, any-night, solstice legendary; 44 total)
  - [x] Keep-exploring rails; Random Signal; hub totals line (ps-nav.js + generated signal-index.js — rerun `node tools/index/build-index.mjs` after any data change)
- [x] P4 First Contact deck (Cadets): featured tile, entrance, 8 chapters, Cadet rank + promotion ceremony
- [ ] P5 Final polish + verify, Cadet walkthrough
- [ ] Final report; cancel wake-ups

## Previous mission
"THE VAULT + WORLD" — complete (see MISSION-REPORT.md).

## PHASE 1 — Emoji purge + Decks (design → shipped)
- Audit script (/tmp/emoji_audit.py, ranges = Unicode Emoji-property blocks + iOS emoji-prone arrows/symbols): 130 occurrences / 21 characters in 18 files, plus button-icon glyphs (⌫ ⏎ ⌕ ⓘ ⇪ ⤨ ⇣ ⌘ ↟ ◷ ⌖ ⌂ ◎/◉ buttons, arrow buttons).
- ps-icons.js (loaded first in <head>): 47 core glyphs on a 24-unit grid, drawn per deck. Mission Control: clean line. Intel: live node + transmission arc. Atlas: reticle ticks. Watch: woodcut square-cut strokes with an ochre misregistered print. Vault: rubber-stamp frame in crimson. Agent / Decrypt / Signal / First Contact: field bracket. CSS pseudo-elements use PSI.mask() SVG masks.
- Kept on purpose: Decrypt share grid (🟩🟪⬛ — the shareable format); typographic marks that never render as emoji (◈ ◆ ● → × █ ─).
- Terminology: deck tags on all four Mission Control tiles (INTEL / ATLAS / WATCH / VAULT DECK), deck kickers inside each deck, "MISSION HUB"/"HUB" → MISSION CONTROL, aria labels updated. No user-facing "section" copy existed.
- Critic pass (implemented): 1 heat legend stars → "1/5…5/5" text; 2 Atbash hint rewritten without ↔; 3 stars() heat → SVG, analysis heat switched to innerHTML; 4 decrypt keyboard rebuilt from key names (no ⏎/⌫ sentinels) with an SVG backspace; 5 sound toggles render SVG speaker states in Intel + hub; 6 recon Play/Pause/Replay labels as SVG + text; 7 watch mask strips the misregistration layer (masks can't do opacity); 8 intel node ping disabled under reduced motion; 9 icon-only buttons keep aria-labels, icons aria-hidden + focusable=false; 10 runtime scan in headless Chrome across all decks: zero emoji in rendered text, zero unrendered templates, no console errors.

## PHASE 2 — Vault entrance reborn (design → shipped)
- vault-door3d.js, lazy (loaded by vault.js on the first Vault entry of a session; precached by sw with the Vault stamp). One raymarched WebGL fragment shader, no library:
  - steel blast door with brushed radial finish, procedural scratches, 36 rivets, grooves, 8 status lights (red → emerald on verification), 8 lock bolts across the seam, an 18-tooth gear ring and a 3-spoke handwheel turning in opposite directions;
  - GGX/Schlick PBR, soft shadows, AO, filmic tone map;
  - steam venting off the seam (dedicated volumetric band), volumetric light shafts through the opening;
  - the door rolls aside (rotation tied to travel) with a settle; the camera flies down a lit corridor into an archive hall of shelves; fade to the UI.
- Timeline 7.8 s; cues drive the existing Vault sound effects; HTML overlay "AGENT [ID] / BIOMETRIC SCAN → CLEARANCE VERIFIED"; Skip.
- Reduced motion: one still of the verified door, cross-fade at 1.1 s. Fallback: no WebGL, compile failure, or a device that can't hold frame rate in the first 1.2 s at the lowest resolution → the SVG door.
- Performance: renders at ~1 CSS px per pixel on phones (0.7–0.9 of device px), watchdog drops internal resolution by 22% steps after sustained >26 ms frames; door detail evaluated inside a bounding sphere only; lights via polar repetition; shadow march 14 steps. WebGL context released on finish.
- Critic pass (implemented): 1 aspect-aware camera (door fit on portrait and landscape); 2 behind-door light white-out tamed; 3 corridor light strips narrowed and cooled; 4 hall lights bound bug fixed (hall was black); 5 wall: dark steel panels with seams; 6 steam given its own sampling band so it reads; 7 hall overhead light so the shelves resolve; 8 fade later so the hall is seen; 9 volumetric shaft weighted to the opening's centre and falloff from the wall; 10 bounding sphere + polar lights → 38% faster.

## PHASE 3a — Random Signal, Keep exploring, totals (shipped)
- ps-nav.js: PSNav.go(deck,id) leaves the open deck and lands on any case/file/entry; Random Signal (Mission Control, under the 2×2) with a canvas hyperspace jump (1.15 s; reduced motion: 0.65 s fade); KEEP EXPLORING rails (3 items from other decks, scored by shared motif ×3 + era proximity, stable per item) at the end of U.S. dossiers, international dossiers, Vault files and Watch entries; totals line.
- signal-index.js generated by tools/index/build-index.mjs from the live data files (lazy, ~20 KB).
- Critic: rails prefer variety across decks; cards colour-coded per deck with deck icons; navigation closes recon/vault/watch/world/intel/atlas in order; jump label names the destination; index loads at idle so the totals paint without blocking.

## PHASE 3b — +50 world records (shipped)
- Research: Wikipedia category tree "UFO sightings by country/continent" (48 categories, 317 pages) → 75 full texts (pinned revisions). 50 chosen to fill empty regions: Africa 8, Middle East 4 (+3 existing), Asia 11, Oceania 6, Americas 14, Europe 6 (explained/official cases included).
- Integrity: summaries paraphrase the cited article only; status uses the 4 Atlas labels — 14 "Allegation", 22 "Explanation disputed", 6 "Conventional explanation documented", 8 "Official record"; folklore lights labelled Historical testimony; Ladakh and Kongka La excluded (disputed territory).
- Critic: region balance verified (Africa 8, ME 7, Asia 15, Oceania 10, Americas 18, Europe 21); globe header shortened to fit phones; time filter uses a representative year for traditional lights; index regenerated (152 encounters); rails from new dossiers verified.

## PHASE 3c — 5 more reconstructions (shipped) — 12 total in batch 2
- Shag Harbour (w-shag), Westall (w-westall), Betty & Barney Hill (ps-034), JAL 1628 (ps-059), Ariel School (w-ariel). Beats from pinned revisions; every skeptical explanation is its own beat (HIBAL balloon / target drogue / memory contagion; Simon's 'psychological aberration', Sagan & Soter, Hipparcos, Cannon Mountain beacon, Outer Limits; radar clutter + Jupiter/Mars + 'UFO repeater'; Zenit-2 re-entry, mass hysteria, the message appearing first in Mack's interviews).
- Critic: Hill binocular vignette, star map with/without lines; Westall circles drawn as dashed alternatives labelled 'accounts differ'; JAL radar re-labelled 'on review: clutter / split image'; Ariel drawings labelled illustrative; portrait Moon moved below the header.

## PHASE 4 — FIRST CONTACT (design → shipped)
- Placement: first deck in Mission Control — full-width featured tile above the identical 2×2 (FIRST CONTACT · CADET TRAINING, "New to all this? Start here, Cadet."). Academy colourway (midnight navy → electric blue → starlight), orbiting cadet insignia + holographic scan line; first-visit glow; progress ring (n/8) while in progress; BRIEFED seal after completion.
- Ranks: new visitors start as CADET (agent file created after launch); existing agent files keep AGENT. Pill + Agent File show rank; Agent File offers START CADET TRAINING to cadets; promotion sets rank AGENT + BRIEFED (merged on import/export).
- Entrance: briefing room powers on (ceiling panels flicker on, floor grid, table), projector ignites, light cone, hologram rings + insignia, "Welcome, Cadet." — Commander Bean. 5 s, skippable, once per session; reduced motion 1.4 s.
- 8 chapters (~21 min): 1 Myth or Fact swipe game (9 cards, instant reveals with sources); 2 story-card rail 1947→1969 with Vault documents; 3 Betty & Barney Hill route-map walk, missing-time slider, star map with/without lines, documented / open / skeptics; 4 Tic Tac cockpit: real FLIR1 video (public domain), radar timeline + illustrated manoeuvre canvas, Underwood quote, why it's hard + skeptics; 5 receipts drag timeline 2007→2026 opening Vault originals; 6 typographic people cards (no portraits); 7 fair fight — weigh 6 skeptic explanations, scale result; 8 verdict poll + sourced public polls, promotion ceremony (confetti, CADET → AGENT [ID], BRIEFED, landing line) + personalised launch into Atlas / Vault / Watch.
- Integrity: FIRST-CONTACT-SOURCES.md; corrections made during review (press-conference wording, Robertson recommendation, 1990s Air Force reports, Rubio quote, JAL planets wording).
- Critic (implemented): ceremony backdrop opaque; tile subtitle sentence case; chapter completion requires real interaction; resumable from the map; Escape walks back (ceremony → map → close); video preload none; star canvas throttled to 15 fps; links close the deck before navigating; reduced-motion paths everywhere; live tally honestly marked as pending.
- Live cadet tally: user authorized Worker changes (12:48 PT) → SENTINEL /v1/poll/fc (sentinel/src/poll.js, tests in sentinel/test/poll.mjs, wired into staging CI); verdict chapter shows live bars.

## INTEL ARCHIVE (in progress)
- .github/workflows/intel-archive.yml: daily read-only GET of SENTINEL /intel → data/intel-archive.json (26 weeks; title, outlet, link, date, heat), then dispatches the Pages deploy (GITHUB_TOKEN pushes don't trigger push workflows).
- Client shipped: JOURNEY BACK on the end card, a clock tool in the Intel toolbar, and a link from the empty state; week tabs (This week / Last week / N weeks ago), Further back; merges the daily archive with this device's scan history (localStorage, 800 items). Headlines are stripped of publisher emoji (Intel + legacy renderers).

## P3 · Watch Deck +20 — DONE (PR pending)
- 67 entries (was 47) across 8 eras; continents now Europe 21 · N. America 24 · Asia 9 · Africa 4 · Oceania 4 · S. America 4 · Antarctica 1.
- Real Commons hero for every new entry (WATCH2-SOURCES.md), Echo thumbnails rebuilt (101 targets), 16 globe ↔ Watch links, +4 Mirror Moments (10 total). All 8 eras already had dioramas.
- Headless: 20/20 sheets open with loaded images, no console errors.
- NEXT STEP: Vault +30 docs (tools/vault + runner), then Decrypt queue to 180, coverage ≥50%, deeper Echoes, P5.

## QUEUE (user, 2026-11-28 15:54 PT) — after OPERATION BEEF UP → FIRST CONTACT finishes:
1. MISSION "CLEAN SIGNAL + BEAM ME UP" (uploads/8cb8739c-attachment.txt): iPhone glitch fixes (warped hub scene, Vault tile escape, top-bar overflow, duplicate label, FC chapter header, sweep), FC beam-up entrance, FC generative theme music, living starfield in Cadet training.
2. MISSION "OTHER EARTHS" (uploads/f75435d0-attachment.txt): 10-world 3D exoplanet deck, bottom full-width tile, entrance, surface view, dials, transit demo, overview map, compare, 3+ anomalies, two critic passes.
Wake-ups must continue through both. Each gets its own design doc + checklist section here when started.

## P3 · Vault +30 and Decrypt to 180 — DONE (PR pending)
- Vault: 69 files (was 39): 7 CIA memos (1953–1977), 6 FBI/Air Force file parts, 2 Australian files, 1 AARO slide, 14 Blue Book case files incl. Boianai 1959 and the Phoenix 1947 photos. 21 new highlights (OCR-located). Disclosure Arc: 13 chapters (+1957–59, +1967), every new file placed. VAULT2-SOURCES.md.
- Daily Decrypt: 180 days (was 93), appended without reordering; all 87 boxes OCR-validated; no document on consecutive days; every Vault file links its Decrypt days.
- Headless: 30/30 new files open with scans; Decrypt days 98 and 182 (wrap) render; no console errors.
- NEXT STEP: coverage log ≥50%, deeper Echoes, then P5 polish + Cadet walkthrough + final report. Then MISSION "CLEAN SIGNAL + BEAM ME UP", then "OTHER EARTHS".

## P3 · Coverage 52% + deeper Echoes — DONE (PR pending)
- Coverage log: 18 licensed Commons images added to Atlas cases that had none (tools/coverage/add_images.py, add-only); 17 → 29 of 56 hubs meet the goal (52%). Sheet "Project Signal — Atlas Coverage Log" updated (rev 12). Still short: Wichita, St. Louis (no licensed image found for Delphos KS / Piedmont MO), plus hubs with fewer than 2 stories.
- Echoes: 101 → 177 targets (+40 world hubs, +36 Vault files); Intel echo tiles route w: → globe dossier, v: → Vault file, with globe/archive icons.
- NEXT STEP: P5 polish pass + Cadet walkthrough + long-session memory check, then the OPERATION BEEF UP final report. Then MISSION "CLEAN SIGNAL + BEAM ME UP", then "OTHER EARTHS".

## OPERATION BEEF UP → FIRST CONTACT — COMPLETE (2026-11-28). Report: MISSION-REPORT-BEEFUP.md
- P5: Cadet walkthrough OK, heap flat 9→11→11 MB, SW precache template-URL fix, recordings in /home/claude/rec2 (sent to user).

# MISSION "CLEAN SIGNAL + BEAM ME UP" — IN PROGRESS (brief: uploads/8cb8739c-attachment.txt)
- [x] Part 1 glitches (PR pending): 1 warped hub (bitmap sized once; card grows later → ResizeObserver+sync redraw; 0/184 stretched vs 129/184 before) · 2 Vault tile (FC tile inserted after first paint shifted grid mid-intro → static tile + paint containment; 0 escapes in 12 loads + 10 deck round-trips) · 3 top bar (one capsule, icon controls, status light; fits 320–440) · 4 duplicate label removed from top bar · 5 FC chapter header (site-wide header{flex} leaked → block) · 6 sweep clean (all decks, 375/430) + SW precache fix
- [x] Part 2 Beam-up entrance — fc-beam.js
- [x] Part 3 First Light theme (sound-barrier fcTheme, zones beam/fc)
- [x] Part 4 Living space (first-contact.js starfield)
- [x] Critic pass (14), recordings, HANDOFF-CLEAN-SIGNAL.md
- CLEAN SIGNAL COMPLETE after this PR.



# MISSION "OTHER EARTHS" — IN PROGRESS (brief: uploads/f75435d0-attachment.txt; started 2026-11-28 17:52 PT)

## Step 1 — the 10 worlds (DONE: research)
Data: NASA Exoplanet Archive pscomppars (fetched 2026-11-29 via runner, raw in /home/claude/oe/raw/nea.json) + PHL Habitable Worlds Catalog (hwc.csv).
Criteria: (1) confirmed planet; (2) rocky or likely rocky: PHL type Terran/Subterran, or measured density consistent with rock+water (LHS 1140 b);
(3) in the habitable zone — conservative HZ preferred, optimistic HZ only with top-tier Earth Similarity; (4) ranking: ESI, measurement quality, JWST relevance.
Order: a journey outward by distance.
 1 Proxima Cen b — 4.25 ly · cons. HZ · ESI .86 · RV 2016 · flares (2019 megaflare)
 2 Teegarden's Star b — 12.5 ly · opt. HZ · ESI .97 (highest) · RV 2019 CARMENES
 3 Wolf 1069 b — 31.2 ly · cons. HZ · ESI .85 · RV 2023 CARMENES
 4 TRAPPIST-1 e — 40.5 ly · cons. HZ · ESI .85 · JWST 2025: no primary atm., secondary N2 possible
 5 TRAPPIST-1 f — 40.5 ly · cons. HZ · ESI .68 · likely icy
 6 LHS 1140 b — 48.9 ly · cons. HZ · superterran 1.73 R⊕/5.6 M⊕ measured · JWST: mini-Neptune excluded, tentative N2 → ocean/ice "eyeball"
 7 TOI-700 d — 101.5 ly · cons. HZ · ESI .94 · TESS 2020
 8 Kepler-1649 c — 300.7 ly · opt. HZ · ESI .93 · Kepler (reanalysis 2020)
 9 Kepler-186 f — 579 ly · cons. HZ · first Earth-size HZ planet (2014) · ATA SETI 2014
10 Kepler-442 b — 1,194 ly · cons. HZ · ESI .84 · orange K dwarf
Replaced: Kepler-62 f (mass unconstrained), Ross 128 b (flux 1.38×, outside cons. HZ), GJ 667 C c (superterran min-mass only), Kepler-452 b (1.6 R⊕, likely not rocky; host-star uncertainty), TRAPPIST-1 d (flux 1.1×; JWST shows no thick atmosphere), TOI-700 e (opt. only, sibling shown in TOI-700 sky).

## Design doc
- Deck "OTHER EARTHS" (lazy: other-earths-boot.js → other-earths.css/.js/-data.js/-gl.js). Colourway: deep ocean teal → aurora violet → star-rose (not gold).
- One WebGL canvas, one fragment shader: ray–sphere planet with 3D fbm terrain, scenario palettes (ocean / ice / eyeball / desert / thick-CO2), moving clouds, Rayleigh-tinted atmosphere rim, ocean specular, crisp terminator, dark night side (no cities), tidally locked worlds lit from a fixed substellar point; star disc+corona at its real angular size, coloured from Teff (blackbody→sRGB), flares for active stars; siblings as phased discs at true relative orbits.
- Modes: ORBIT (drag spin, pinch zoom, tap region → label) and SURFACE "Stand here" (sky dome: star, siblings, twilight, horizon silhouette). Permanent label "SCIENTIFIC VISUALIZATION — based on current models; no exoplanet has been photographed in this detail."
- Swipe = interstellar jump (2D streak overlay + light-year counter); only current world rendered (uniform swap), neighbours prefetch data only.
- Panels (HTML, under the render): Habitability dials (SVG gauges + uncertainty bars), Earth comparison (true-scale slider, weight on device only, age, year length), How we found it (telescope + drag transit demo with real (Rp/Rs)² dip), The journey (ly, light left in year, Voyager 1 & light), Where in our sky (constellation + 3D map), What could life look like (Kiang 2007, labelled speculative), Has anyone listened? (verified SETI only), Profile (facts vs estimates, sources).
- System-wide: overview star map (tap to warp), Compare (two worlds' dials), ambient zone "oe" in sound-barrier, 3 anomalies, links (Vault/Watch/FC).
- Entrance 6–8 s (leave Earth orbit → Sun shrinks → Milky Way → 10 points ignite → warp), skippable, once/session, reduced motion.
- Mission Control: full-width bottom tile "VOYAGE TO OTHER EARTHS" with a live mini planet (same shader, tiny canvas, only when on screen).
- Perf: DPR cap 1.5 (1.25 phones), adaptive quality, pause when hidden, single GL context, dispose on close.

## Checklist
- [x] Research + selection + sources
- [x] Phase A: data file (tools/oe/build.py → other-earths-data.js) + OE-SOURCES.md
- [x] Phase B: deck shell, MC tile, renderer (orbit), swipe/jump, profile + dials — ship
- [x] Phase C: surface view, Earth comparison, transit demo, journey, sky map, life, SETI — ship
- [x] Phase D: overview map, compare, entrance, ambient sound, anomalies, links — ship
- [x] Phase E: critic passes (designer 10+, planetary scientist 10+), perf, recordings, report, cancel wake-ups
- Phase B shipped: other-earths-boot.js (V 20261128o1; stamp must match index.html), other-earths.js/.css, other-earths-gl.js. Static tile #oe-launch in index.html + CSS in hub-spectacle.css. Test: hk-test/s_oe1.mjs (t2.mjs mobile, t2d.mjs desktop). Do NOT commit oe-test.html.
- Phase C shipped (boot V 20261128o2): Stand here spots, Earth comparison (true-scale slider, weight/age on device), transit + RV demos with real depth/K, journey, sky + 3D log map, life (speculative), SETI. Test: hk-test/s_oe2.mjs.
- Phase D shipped (stamps o3: other-earths-boot, first-contact-boot, sound-barrier, anomalies, agent): fullscreen star map (tap to warp), compare pane, entrance 7.2 s once/session (2.6 s reduced-motion, Skip/Esc), sound zone 'oe', anomalies probe/sail/spore (where 'oe'), links card, FC launch to OE, agent-file WHERE labels fixed. Test: hk-test/s_oe3.mjs.
- Phase E shipped: 24 critic fixes + arrow-press bug; report MISSION-REPORT-OTHER-EARTHS.md; recordings sent.
- MISSION COMPLETE (OTHER EARTHS). Wake-ups cancelled.

# MISSION: OTHER EARTHS — TECHNICOLOR (started 2026-11-28 19:50 PT; no wake-ups per user)
Art direction: space opera; label "ARTISTIC VISUALIZATION — inspired by scientific models; no exoplanet has been photographed in this detail."
Palettes (dominant colours all distinct, by hue): Proxima b crimson/ember (flare auroras) · Kepler-186f tangerine+magenta flora · Wolf 1069 b amber/gold (glittering ice canyons) · Teegarden b lime (substellar cloud vortex) · TOI-700 d emerald + violet-black forests · TRAPPIST-1e turquoise+coral (siblings huge in sky) · TRAPPIST-1f pearl+aquamarine (crackled luminous ice) · Kepler-442b sapphire (storm spirals, cloud bands) · LHS 1140 b ice-white + cobalt eye · Kepler-1649c rose+copper (salt flats, cyan lakes).
Checklist:
- [x] T1 renderer rewrite: per-world LOOK, baked nebula backdrop, analytic AA edge, mipmapped 2048 fields, bump, layered clouds + shadows, crisp glint, night palette (aurora, twilight band, rim, sibling fill, speculative night glow), off-screen star edge bloom, ACES + saturation grade, 3/4 lit default camera, surface view per world
- [x] T2 deck: remove scenario toggles + card → one line; label; signature card (palette, feature, speculative night); swipe streaks palette→palette + bloom-in; idle drift stays on the lit side; per-world ambient tint
- [x] T3 critic passes, contact sheet (day+night ×10), recordings (swipe iPhone, Stand Here ×3), perf, report
- TECHNICOLOR shipped; report MISSION-REPORT-TECHNICOLOR.md. Mission complete.

# BRAND: "BEACON" logo (2026-11-28) — tools/brand/build.py regenerates app/emblem.svg, icon.svg, all app icons, favicons, badge and launch screens.

## AUDIT PASS 1 — layout bugs (2026-12-01, branch audit-pass-1, PR not auto-merged)
From the 30 Nov audit. Visual and navigation fixes only; no content changed.
- polish.css (new, loaded last): one-line wordmark and fitted header on phones; readable hero eyebrow; First Contact tile text clear of its arrow; Daily Decrypt / The Signal tiles no longer clipped; update pill moved to the bottom edge on phones; 44px hit areas for the Cadet pill, sound toggle, Random Signal, Intel toolbar/chips/buttons, Atlas exit and zoom controls.
- first-contact.css/js: chapter no longer scrolls sideways after an answer; the answered card collapses (no gap); every block is centred on desktop; source chips get a 44px hit area.
- vault.css: sticky search/filter bar is opaque (cards no longer show through).
- deck-routes.js (new): #intel, #atlas, #other-earths addresses with Back support and deep links.
- index.html: real title, meta description, canonical, Open Graph and Twitter tags (image = app/icon-512.png; a 1200x630 share card is still to do).
- Still open from the audit: page weight (pass 2), content corrections (pass 3), Atlas ranking source, raw NUFORC submissions, Intel outlet filter (owner decisions).

## AUDIT PASS 2 — page weight (2026-12-01, branch audit-pass-2)
- index.html: the 12 scene backgrounds (.env-*) were inline base64 (447 KB). They are now files in env/*.webp, fetched only when a scene that uses them is on screen. index.html: 962 KB -> 515 KB raw, about 494 KB -> 157 KB gzipped.
- Not precached by the service worker on purpose (they were not seen in use in the current Intel Deck); offline, a scene that wants one falls back to its solid colour.
- Still open: Atlas/Intel/audio scripts load eagerly (about 337 KB gzipped). They sit at the end of <body>, so they do not block first paint; lazy-loading them needs the 143 KB inline script split first.

## AUDIT PASS 3 — content corrections (2026-12-01, branch audit-pass-3)
- First Contact: Rubio's role dated and his quote corrected to the CBS4 wording; Hill "Missing time" tagged claimed and the verdict line softened; sources added for "NASA weighs in" and "The files open"; Gallup and Pew cited directly with dates (see FIRST-CONTACT-SOURCES.md).
- Long Watch: duplicate "Original artwork" credit removed; Foo fighters location fixed.
- Still open (owner decisions): Atlas ranking source (BetUS via VICE), the 68 raw NUFORC submissions, Intel outlet filter. Also open: primary sources for the ~30 Wikipedia-only Long Watch entries, 1200x630 share card, lazy-loading Atlas/Intel scripts.

## AUDIT PASS 4 — Atlas honesty + Intel labels (2026-12-01, branch audit-pass-4)
- Atlas: the top-10 ranking now names its source plainly (a BetUS count of NUFORC reports, reported by VICE; not re-counted by us). Banner reads "MOST-REPORTED CITY #n". A NUFORC re-count is still wanted when the raw data can be pulled.
- Atlas: the 68 raw NUFORC witness submissions are opt-in. Off by default; each hub with submissions shows a "Show N unverified witness submissions" switch (remembered on the device, key ps-atlas-subs). Count line now reads "73 SOURCED CASES".
- Intel: badge "Official records reported" -> "About official records" (it names the subject, not the outlet). Outlets that trade in sensational headlines (IBTimes, The Sun, BroBible, …) show as "Tabloid" even when SENTINEL tags them higher. Nothing is removed from the feed.

## CADET DECK v2 (2026-12-01, branch cadet-v2) — "fun, educational, convincing"
First Contact rebuilt around real records. Same eight subjects and the same sourced text; new experience layer.
- Mission map: eight picture cards (real records or labelled artwork), stats row (missions, intel points, best streak). "Chapters" are now "missions".
- Every mission opens with a hero image tagged REAL RECORD or ARTWORK, with caption and credit, and has its own accent colour.
- Proof exhibits: wherever a claim rests on a Vault file, the actual scan is shown cropped to the highlighted passage (from vault-data.js highlight boxes), with the Vault's own note. Used in missions 1, 2 and 5. Tap opens the full file.
- Intel points: +100 per correct myth/fact call with a streak bonus, +60 per call in mission 7, +250 per mission. Shown in the header. Not a rank ladder (clearance progression stays shelved).
- Debrief after each mission: three sentences the cadet can now say, taken from that mission's sourced facts.
- pocket.js: the install hint no longer appears over an open deck.
- Not yet rebuilt inside: missions 3 (Hill), 4 (Tic Tac), 6 (people), 7 (fair fight), 8 (verdict) keep their existing interactions; they gained hero, colour, points and debrief only. Ideas parked: cockpit tracking for the Tic Tac, evidence-board for mission 7.

## ART DIRECTOR — log
- 2026-12-02 PR "Art Director 1": PROJECT-SIGNAL-ART-BIBLE.md (identity, palettes, type, shape, light, icon, illustration, motion rules; 27-item audit).
  Icons v2 (ps-icons.js): 63 glyphs; saved = bookmark (Intel no longer shows two stars); Atlas case categories use glyphs instead of Unicode shapes; First Contact (gold chevrons) and Other Earths (orbit + moon) deck accents; geometricPrecision; .psi-hit 44px helper.
  Critic pass, icons (done): 1 star/bookmark split · 2 Unicode shapes removed · 3 FC accent · 4 OE accent · 5 crisp rendering hint · 6 44px helper · 7 path decimals trimmed · 8 twenty new glyphs on the same grid · 9 header pill uses the rank badge · 10 file header documents every deck style.
  Insignia (ps-insignia.js, new, 6 KB): Commander Bean crest, rank badges (cadet, agent, two reserved slots), BRIEFED seal; wired into First Contact (Bean avatar, promotion), the Agent File and the header pill.
  Critic pass, insignia (done): 1 crest built only from BEACON parts · 2 no face, no real-world emblem · 3 seal text fitted with textLength · 4 unique gradient ids per instance · 5 reads at 18px · 6 rank colour = bible tokens · 7 reserved ranks drawn but not awarded · 8 drop-shadow instead of box glow · 9 avatar background removed under the crest · 10 phone header refitted.
  Share cards (tools/art/share.html + share.py): 1200x630 JPG, 70-100 KB each, in share/; share pages in s/<deck>/ (OG tags + redirect). index.html now previews with share/hub.jpg.
  Critic pass, share (done): 1 zero-width "I" lost its gradient (fixed, userSpaceOnUse) · 2 stamp refitted to the folder · 3 ARTWORK tag on every card · 4 planet cards tagged ARTISTIC VISUALIZATION · 5 seeded stars per deck · 6 4% grain · 7 one key colour per card · 8 titles in the brand lettering · 9 text column capped at 600px · 10 BEACON signature bottom left. Still to do: per-planet palettes.
  Revert: `git revert -m 1 <merge commit of PR "Art Director 1">`.
- 2026-12-02 PR "Art Director 2": Anomaly Codex cards (anomalies.css + agent-file.js): 5:7 cards, medallion plate with tick ring, rarity colours from the bible, corner brackets for rare and up, gold-leaf and prismatic borders, foil sweep on captured rare+ cards, sealed style for uncaptured ones.
  Critic pass, codex (done): 1 tier label was colouring the foil layer (selector fixed) · 2 text raised to 11px · 3 rarity colours moved to bible tokens · 4 sweep only on captured rare+ · 5 sweep stops under reduced motion · 6 uncaptured cards read as sealed, not broken · 7 count badge moved inside the frame · 8 one emblem size (44px) · 9 grid min 104px so three fit on a phone · 10 border is a gradient, not a glow.
  Revert: `git revert -m 1 <merge commit of PR "Art Director 2">`.
- 2026-12-02 PR "Art Director 3": share cards for every case, file and entry (tools/art/share.py items()); share pages; deep links by id; Decrypt results now share the Decrypt page.
  Critic pass, item cards (done): 1 labels clipped so they stay on one or two lines · 2 titles shrink at 22 and 34 characters · 3 summary clipped at a word boundary · 4 status badge from the record's own status · 5 one seed per item so star fields differ · 6 Vault cards name the agency and year · 7 Long Watch cards carry the entry's badge · 8 Atlas cards carry date and place · 9 every card keeps the ARTWORK tag · 10 share pages redirect with both meta refresh and script.
  Revert: `git revert -m 1 <merge commit of PR "Art Director 3">`.
- 2026-12-02 PR "Art Director 4": hub-emblems.js (3 KB, deferred): First Contact (BEACON over a chevron), Intel (radar, turning sweep), Atlas (globe, live marker), Long Watch (woodcut sun, drifting disc), Vault (door wheel). Same tick ring as the crest and Codex plates; currentColor; transform/opacity animation only; still under reduced motion.
  Critic pass, emblems (done): 1 old emblems had five different ring styles · 2 one tick ring for all · 3 one moving part each · 4 sizes unified at 48px · 5 whole-icon spin removed from the Intel emblem · 6 Long Watch drawn with square caps (woodcut rule) · 7 stroke weights 1 to 1.9 only · 8 no filters or glows added · 9 reduced motion honoured · 10 Other Earths keeps its live porthole instead of a drawn planet.
  Revert: `git revert -m 1 <merge commit of PR "Art Director 4">`.
- 2026-12-02 PR "Art Director 5": Vault objects (Phase 5, part 1). Folder cards get paper fibre and grain (inline SVG noise, no requests), a lit tab and a fold line; thumbnails are now the real first page (vault/<id>/p0-160.webp, 66 files, 228 KB, lazy) instead of blurred blobs, with no tint; steel paper clip; stamps have uneven ink; Vault chrome uses steel instead of signal green; all card text is 11px or larger; phone header no longer wraps.
  Critic pass, Vault (done): 1 sepia filter removed from real scans · 2 blurred placeholders replaced by real pages · 3 grain toned down after first pass read as burlap · 4 stamp ink raised so it stays legible · 5 chips 11px with 40px height · 6 pressed chip steel, not green · 7 file count kept on one line · 8 eyebrow shortened on phones · 9 thumbnails keep their true aspect ratio · 10 body text darkened on the manila for contrast.
  Still to do in Phase 5: Vault viewer chrome, Long Watch dioramas (now part of mission "THE SAGA"), Intel scenes.
  Revert: `git revert -m 1 <merge commit of PR "Art Director 5">`.

## THE SAGA — log
- 2026-12-02 PR "Saga 1": structure and narrator (see NEXT STEP). Files: long-watch-saga.js (new, loaded between the data and the engine), long-watch.js (cold open, act cards, bridges, beats, tally, resume, settle), long-watch.css, long-watch-boot.js, sw.js.
  Every bridge either counts years between two entries, names a place, or repeats a fact already sourced in the entry it introduces. Checked intervals: 100→218 BCE (118 y), 218→593 BCE (375), 1480→1600 BCE (120), 744→776 (32), 1060→1235 (175), 1561→1566 (5), 1609→1639 (30), 1665→1803 (138), 1883→1896 (13), Pearl Harbor→Battle of Los Angeles (11 weeks), Arnold→Roswell (2 weeks), Canary Islands→Tehran (3 months), Emilcin→Valentich (5 months), Dechmont Law→Manises (2 days), Brazil→JAL 1628 (6 months), Yukon→House hearing (5 months).
  Revert: `git revert -m 1 <merge commit of PR "Saga 1">`.
- 2026-12-02 PR "Saga 2": Act I rewritten (12 entries): headline, story, ON THE RECORD detail, optional "why it is hard to dismiss", the skeptics' view as "The other side" (open by default on explained / hoax / modern-reading entries, collapsed with its first sentence showing elsewhere). Timeline cards show the headline. Sheet navigation reads Previous / Next (the descent made Earlier / Later wrong). Every rewrite uses only facts already in that entry's record.
  Historian check on Act I: removed "the size of a room" from the Shen Kuo headline (not in the source); dated the sighting "around 1060" (Jiayou era 1056-1063).
  Revert: `git revert -m 1 <merge commit of PR "Saga 2">`.
- 2026-12-02 PR "Saga 3": Acts II and III rewritten (28 entries; 40 of 67 done). Historian pass on this batch removed scene details that were true to the genre but not in the record ("the status boards change", "they stand in the field", "without being asked"), and replaced the "flying saucer was a misquotation" line, which historians dispute, with what the record supports. Stralsund bridge reworded to match its entry.
  Revert: `git revert -m 1 <merge commit of PR "Saga 3">`.
- 2026-12-02 PR "Saga 4": Acts IV and V rewritten (27 entries; all 67 done). Fort Beaufort corrected from 1971 to 26 June 1972 (Auckland Star, 18 Sept 1972; Flying Saucer Review, Sept-Oct 1972) and the press report added as a source. Cold open reworded to match the report exactly ("144 sightings, most of them by military aviators"; "analysts could explain one"). Bridges for the Canary Islands, Belgium and Varginha reworded to match their entries.
  Revert: `git revert -m 1 <merge commit of PR "Saga 4">`.
- 2026-12-02 PR "Saga 5": 25 new pre-1940 records (long-watch-more.js), each with badge, skeptics' view, sources, saga retelling, bridge and an original labelled rendering (tools/lw-art/scenes2.mjs -> build2.mjs -> raster.py -> visuals2.py -> long-watch-visuals-2.js). 92 records total. Act I descent now starts at Constantine (312) and passes Josephus, Plutarch, Nazca, the Alexander invention and Tassili; ten existing bridges re-counted. "More from this era" side paths added to every record sheet. Search index now includes the new records.
  New ids: tassili, alexander (hoax), nazca, plutarch, josephus, constantine, pakal, asc793, agobard, byland (hoax), columbus, robozero, cavallo, denison, maunder, hamilton (hoax), supply, egryn, tunguska, kettle, nz1909, procession, fatima, roerich, ghostfliers.
  Not yet done for them: share cards (share/ + s/), real period images (Wikimedia is blocked from the cloud shell).
  Dropped for lack of a verified source: Matthew Paris 1254, Halley 1716.
  Revert: `git revert -m 1 <merge commit of PR "Saga 5">`.
- NEXT after Saga 5 (owner request, top priority): MOTION RESTRAINT pass across the whole site (one hero animation per screen; deck entrances full once then short; reading surfaces still; ambient slower; no idle shimmer/pulse/glow unless it signals something).
- 2026-12-02 PR "Motion restraint 1": calm.css (loaded last) is the motion law in code. Audit found about 250 looping CSS animations. Cut: every idle shimmer/pulse/breath/glow on hub title, scan button, deck tiles and emblems, Atlas markers and sweeps, Long Watch backdrops/dioramas/hotspot rings, Vault and Codex glints. Kept (they signal state): loading spinners, LIVE/NEW/REC dots, reticle lock, scroll hints, the gold Atlas beacon (slowed). Slowed: power-gate rings, star and nebula drifts, aurora. Intel scenes run only on the story on screen. Hub scripted events now every 50–90 s (was 20–40 s). Atlas ascent plays in full once per session. Art Bible §9 rewritten around restraint. Measured on the hub at iPhone size: running looping CSS animations went from dozens to 2.
  Revert: remove the calm.css link from index.html (and `git revert -m 1 <merge commit>` for the two JS timings).
  Still to audit by hand: JS/canvas motion inside Atlas (atlas-living.js, atlas-sky.js), Other Earths GL, anomalies-fx.js, Intel scene speeds, and one-shot entrance lengths per deck.
- 2026-12-02 PR "Motion restraint 2": every deck opened at iPhone size and counted: Hub 2 looping CSS animations (both state signals), Atlas 3 slow ambient layers + the anomaly creature, Vault / First Contact / Other Earths / Intel shell 0. Atlas radar wedge and scan band removed (they had been left frozen on the map). Long Watch records: picture reveal plays in full for the first record of a session, then records open at once; no Ken Burns drift, no staggered text, no bouncing hotspots. Intel: story text no longer climbs in line by line. Intel scenes could not be checked locally (the feed needs the network): check on the live site.
- 2026-12-02 PR "Saga 6": historian pass on the 25 new records. Checked against the sources: Plutarch (quote exact), Josephus (quote exact; link moved to a section-level page), Eusebius, 1783 meteor, 1913 procession, Fatima. Corrected: Fatima crowd figure and the claim that O Seculo was hostile to the Church (not in the source); 1913 "western Canada"; Cavallo details not in the source; Columbus direct quote removed because the translation could not be opened to confirm the wording. Still unchecked by opening the page: Columbus (Fordham), Anglo-Saxon Chronicle (Gutenberg), Tunguska NASA link, Schofield and O Seculo Wikipedia links, Tassili / Nazca / Palenque UNESCO links.
- 2026-12-02 PR "Saga 7": primary sources added to 8 older records (26 remain Wikipedia/History.com only); Tunguska corrected against its source; share cards and share pages for the 25 new records (and Fort Beaufort re-rendered); MISSION-REPORT-SAGA.md written. SAGA MISSION: all listed steps done except the items in the report's "Needs from the owner".
  NEXT: remaining ART DIRECTOR items (app icon + launch screens, per-planet share palettes, Share buttons in Vault/Atlas/Long Watch, Vault viewer chrome, Art Bible audit list §11, final Art Director report); motion: check Intel on the live site.
- 2026-12-02 PR "Art Director 5": per-planet share palettes (from Teq and star teff); ps-share.js + Share buttons on Long Watch records, Atlas cases, Vault files; 11 px type floor swept across all stylesheets (267 declarations); one signal green (#7DFFC8); Vault viewer buttons 44 px; MISSION-REPORT-ART-DIRECTOR.md. App icon and launch screens were already done (app/). Open items are listed in the report, section 1.
- 2026-12-02 PR "Vault newcomer guidance": every file card shows a labelled "What it says" line and a reading tag (Quick read with minutes, or Deep dive with minutes for what is in the Vault and a note that the full report is linked; deep dives are a curated list in vault.js `DEEP`). START HERE shelf (5 files, in order, one line each) and a Project Blue Book guide (one-line explainer, file and scanned-page counts, "what the project was" and "most notable case files") sit above the drawers when no filter or search is active. No animation.
- 2026-12-02 PR "Art Director 6": hub tiles redrawn as dark tiles lit by each deck's key colour (polish.css; revert by deleting the "§11.10" block); 228 single-value corner radii snapped to 4/10/16/22; scan lines off the Atlas dossier; Long Watch share cards show the record's own picture (real images tagged as such, renderings keep their label); First Contact asks for Space Grotesk. Still open: capture-card rarity frame, Intel scene family, redraw of older Long Watch renderings, audit items 3, 8, 15, 16 and FC chips.
- 2026-12-02 PR "Final 1": sources added to 22 more Long Watch records (taken from each Wikipedia article's reference list, not opened one by one); 4 remain Wikipedia/History.com only (winthrop, leadmasks, tully, canary). Capture card rarity frames. Button tracking capped at .16em (110 declarations). Near-white text unified in FC / Other Earths / Codex. Tap targets: rank pill, sound toggle, tilt chip, FC call-to-action. NOT DONE and not started: redraw of the 27 older Long Watch renderings; new Intel scene family; Intel glass-on-glass.

## 2026-12-03 — Atlas Next case + hub clarity
- Atlas: NEXT CASE button at the end of every dossier. Picks a random sourced case at another hub (no repeats until all seen), frames both hubs, draws a glowing arc between the dots, locks on, opens the new dossier. Reduced motion jumps straight there.
- Hub: deck cards renamed to plain names (Today's UFO News, Encounter Atlas, The Long Watch, The Vault) with a one-line description each; Other Earths gets a plain description. First Contact shows START HERE until briefed, then moves below the decks. No animation changes.

- Atlas: all 73 sourced cases now carry a licensed Wikimedia Commons image (16 added: location, aircraft type, map or illustration; no portraits of real people). Every image credited and linked to its Commons page.

- Intel Deck video: SENTINEL now picks a new video every day (newest unseen from the last 30 days; Reality Check episodes count as on-topic without the headline test; general channels still filtered; Shorts skipped). Shown as the 3rd card.

## 2026-12-04 — PERSONS OF INTEREST (People deck)
- New deck: 21 dossiers (military witnesses, insiders & officials, scientists & reporters, politicians, famous witnesses, disputed figures). Each: story, key-moment timeline, Claim / Verified / Critics columns, status badge with explainer, short on-record quote with source, related Atlas/Vault/Long Watch files, "Mentioned in" (site index + today's Intel), sources with primary first, share page + image.
- Photo slot: insignia by default; a photo appears only when assets/people/<slug>.webp|jpg exists AND its CREDITS.json entry (author, licence, source) is filled. Guide in HANDOFF-PERSONS.md.
- Site-wide links: one registry (aliases, full names only), first mention per story/entry/file/dossier, preview card then dossier, Back returns to the exact spot (verified in Atlas, Vault, Long Watch).
- Mission Control tile (rose colourway, full width on desktop), Spotlight entries + projectsignal://open/people/<slug> in the app, offline cache.
- Revert: see HANDOFF-PERSONS.md.

## 2026-12-04 — GOLD SIGNAL v2: the most recent one
- Gold Signal now shows the latest one ever issued, with its honest age ("issued 13 days ago"), NEW for 48 h, and an archive ("Past Gold Signals"). SENTINEL 5.5 keeps a Gold log in KV (sentinel:gold:log:v1).
- Why it never fired: the old rule only accepted a same-day sighting headline naming one of the Atlas hub cities, so official releases and hearings could never qualify. Feeds were healthy.
- New criteria (rare but achievable): official act (release/report/hearing/testimony/declassification by Pentagon/DoW, AARO, Congress, ODNI, NASA, FBI, CIA, White House) with 3+ outlets incl. 1+ press/official; or major story with 5+ outlets incl. 2+ press/official and score >= 6; or the old regional rule with 2+ outlets. Max one per 20 h, no repeats of the same event.
- Backfilled with the eight 2026 PURSUE releases (8 May … 20 Nov), each with sources; seeded entries never notify.
- Shown on Mission Control (strip above the daily tiles), the Intel Deck (pinned 2nd card) and the Atlas panel. Push only for a genuinely new Gold Signal.
- Revert: git revert the "Gold Signal v2" merge; SENTINEL redeploys from main automatically.

## 2026-12-04 — Video of the Day: its own cinema screen
- The video slide no longer reuses the story layout: no scene/saucer, no region readout, no "artist render" tag, no auto-pick note. Deep crimson design; big "VIDEO OF THE DAY" title card; the official privacy-enhanced YouTube embed (youtube-nocookie.com) as the hero; full title; meta row channel · views · duration · upload date; "Watch on YouTube" button. No YouTube marks are drawn.
- Player lifecycle: created only when the slide is current or a neighbour, removed (src blanked) when 3+ slides away; leaving the slide pauses it; closing the deck or hiding the page stops it; playing ducks the site audio to silence and restores it on pause. Red ambient light lifts while playing.
- SENTINEL now reads the video's duration from the public watch page.
- In the iPhone app the poster opens YouTube (embeds inside the app's WebView are unreliable).
- Gold Signal on the Atlas: the latest Gold Signal is pinned to its hub; federal acts (PURSUE releases, hearings) sit on the Washington, D.C. hub.
- Revert: git revert the "Video of the Day: cinema screen" merge.
- 2026-12-04: Gold slide gets its own banner (a calm gold beacon where other slides show a scene). Video slide: crimson deep-space backdrop (stars, nebula, planet limb) and a sharp poster (maxresdefault, falling back to sd/hq) shown over the preloaded player until tapped.
- 2026-12-04: Gold slide banner moved into the card (always visible) with a gold starfield above; Gold is the 2nd card only while NEW (48 h), otherwise ~8th.
