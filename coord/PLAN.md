# PLAN — Project Signal pre-launch push

Owner: STRATEGIST (only the strategist adds or re-ranks tasks). The BUILDER changes only the `Status:` line of a task.

How to read this file
- Tasks are ranked. Build top to bottom within the highest open priority band (P0 before P1 before P2).
- Status values: `TODO`, `IN PROGRESS`, `DONE (<short sha>)`, `BLOCKED (<reason, also logged in STATUS.md>)`.
- Each task has: Goal, Spec, Where, Done when.
- Standing rules for every task: motion restraint, every fact sourced, no emojis, 60fps on iPhone, flat memory, honor `prefers-reduced-motion`.
- Questions for the strategist go in coord/STATUS.md under "Needs decision". Answers land here under "Decisions".

## OWNER PRIORITIES (Amin, 2026-12-04 20:06 UTC). These come before everything in the build order below.

Amin's message, in short: fix the Atlas World glitches now, and fill the globe: 200+ new international records across 60+ countries, every record with an image, same sourcing standards as the U.S. hubs, shipped in batches by region. A dedicated RESEARCHER writes data only; the BUILDER wires it in; the STRATEGIST reviews each batch's sourcing.

Order: G1 (builder, now, before A6) > W1 (researcher, continuous) > W2 (builder, once, right after G1) > W3 (builder, each time a batch lands) > then the existing build order, with the cut-line items still required before submission.

#### G1. Atlas World glitches and long-press behaviour on every deck (BUILDER, first)
Status: DONE (a8ebdc7, slider ticks 7c0dae4, deck sweep 84fd79b); needs an on-device check of the iOS callout
- Evidence: Amin's iPhone screenshot of THE WHOLE WATCH globe shows the iOS Copy / Look Up / Translate menu over the globe after a long press, a faint "U.S. ATLAS" label showing through beside the ASIA · PACIFIC chip, and the year slider drawn as two separate track segments with a gap.
- Spec:
  1. Selection and callout. On the globe canvas, the U.S. map, all chips, filter rows, deck tiles, tab bars, sliders, cards-as-buttons and every other control: `-webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent`, and on canvases and map surfaces also `touch-action` set for the gesture they handle. Put this in one stylesheet rule set keyed by a shared class or attribute (for example `[data-ui]`, plus `button, [role=button], canvas, input[type=range]`), not scattered per deck. Add a `contextmenu` preventDefault on the globe and map. In the iPhone app also confirm `allowsLinkPreview` stays false.
  2. Reading text stays selectable: dossier body text, Vault file summaries and transcriptions, Long Watch record text, Intel story text, People dossiers, First Contact card text, source lists. Set `user-select: text` explicitly on those containers so the global rule cannot leak into them.
  3. A long press on the globe must never select anything and must never activate a chip or filter. Chips fire on a completed tap only (pointerup inside the chip, under 500 ms, moved under 10 px). A long press on the globe (500 ms, moved under 10 px) does one deliberate thing: it shows the preview tooltip for the nearest record within 44 px, with one light haptic, and releasing on it opens the dossier. If no record is near, nothing happens.
  4. The stray "U.S. ATLAS" label: atlas-world.js draws a label at the U.S. position on the globe (around line 127). It shows through under the region chip row when North America is at the top limb. Do not draw the label when its screen position falls inside the chip row or within 24 px of the limb; simplest is to drop the text and keep only the U.S. ring marker, since the U.S. MAP button already exists.
  5. Year range slider: replace the two native range inputs with one continuous dual-thumb control: a single track across the full width, the selected span filled in the signal green, two thumbs with a 44 px touch target (28 px visible), the label "FROM 8000 BCE TO 2026" above. Thumbs cannot cross; the nearer thumb takes the touch; keyboard arrows and VoiceOver values work ("Earliest year, 1947"). Because records cluster after 1900, keep or introduce a non-linear scale so recent centuries are not crushed into the last few pixels, and show tick labels at 0, 1500, 1900, 1950, 2000. Dragging updates the globe at most once per animation frame.
  6. Sweep every deck for the same long-press and selection behaviour (hub, Intel, U.S. Atlas, World, Long Watch, Vault, People, First Contact, Other Earths, Decrypt, Deep File, Threads, Agent File) and fix it everywhere. List what was found per deck in STATUS.md.
- Where: atlas-world.js, atlas-world.css, atlas-time.css/js, polish.css or a new touch.css, native config.
- Done when: in a phone-sized browser with touch emulation and, where possible, on device: a 2 second press anywhere on the globe, map, chips and tiles shows no selection handles, no callout, and triggers no filter; text in a dossier can still be selected and copied; the slider is one track with two large thumbs; no stray label anywhere on the globe at any rotation. Before and after screenshots of the globe in STATUS.md.

#### W1. Build the Atlas World: research and write 200+ international records (RESEARCHER)
Status: TODO
- Goal: the globe has 79 international records and looks empty across most of the world. Target 200+ new records across 60+ countries with every continent alive. Regions that are empty now come first.
- Who and where: the RESEARCHER writes data files only, in its own folder (suggested `data/world/`, one file per batch: `data/world/batch-01-africa.json` and so on, plus `data/world/img/` for images and `data/world/BATCH-NN.md` for the batch report). It names the folder in STATUS.md. It never edits app code, world-data.js, or coord/PLAN.md. The builder wires batches in (W3).
- Batch order (emptiest first): 1 Africa. 2 Middle East and Central Asia. 3 South Asia. 4 Southeast Asia and East Asia. 5 Oceania and the Pacific. 6 Central America and the Caribbean. 7 South America beyond Brazil, Argentina and Chile, then those three. 8 Eastern Europe, the Balkans, the Nordic and Baltic states. 9 Canada, Greenland, the Arctic. 10 Antarctica and the Southern Ocean (only real, sourced cases; Deception Island 1965 is already in the Long Watch). 11 Western Europe gaps. Aim for 15 to 25 records per batch and at least 60 countries overall. Do not duplicate an existing id in world-data.js or tools/world/world2.json (129 records exist between them; check both).
- Record schema: the existing one in world-data.js, extended. Required fields:
  - `id` (`w-` prefix, kebab case, unique), `y` (integer year, negative for BCE), `date` (as precise as the source allows), `title`, `place`, `country` (English short name), `iso` (ISO 3166-1 alpha-2), `region` (one of: americas, europe, africa-me, asia-pacific, polar), `lat`, `lon` (regional marker, 2 decimals, not a precise site)
  - `cat`: one of the six existing values (Reported event, Government investigation, Historical testimony, Alleged entity encounter, Close encounter, UFO/UAP archive)
  - `status`: exactly one of the four existing strings ("Official record / proceeding", "Reported event · explanation disputed", "Conventional explanation documented", "Allegation · not independently verified"). The globe legend maps these to Official record, Disputed, Explained, Unverified claim; records before 1900 are shown as Historical.
  - `tags`: from the shared motif list only (read the list from signal-motifs.js / tools/index; do not invent new tags). Used by Echoes, Mirror Moments, Connected Files and the time slider.
  - `summary`: 60 to 110 words, gripping but accurate. What was reported, by whom, what was investigated, and what the leading explanation or dispute is. Attribute claims ("witnesses said", "the air force stated"). No sentence may assert an anomalous cause as fact.
  - `skeptic`: one sentence with the strongest ordinary explanation, or "No investigation is recorded." when that is the truth.
  - `sources`: at least 2 for any record after 1900, ordered primary or scholarly first: government archives and official statements (for example GEIPAN in France, the UK National Archives MoD files, Brazil's Arquivo Nacional, Uruguay's CRIDOVNI, Chile's CEFAA/SEFAA, Peru's DIFAA, Argentina's CEFAe/CIAE, Italy's Aeronautica Militare releases, New Zealand Defence Force files, Australia's NAA, Canada's Library and Archives Canada, Spain's Ejército del Aire declassified files, Sweden's Archives for the Unexplained, Russian and Soviet academic reports), peer-reviewed or scholarly work, then contemporary newspapers, then reference works. Local-language sources are welcome; give the title in the original language with a short English gloss. Wikipedia may be a second source, never the only one. Every URL must have been opened and must support the sentence it backs.
  - `lw`, `vault`, `people`: cross-link ids where a Long Watch record, Vault file or Persons of Interest file exists.
  - `image`: required on every record. `{ file, real, kind, caption, author, license, licenseUrl, page }`. Real images only when public domain or under a free licence (CC0, CC BY, CC BY-SA; never NC or ND, never "fair use"), with the Commons or archive page URL. The caption says what the picture actually shows (a place, an aircraft type, a document page); no image may claim to show the event unless it is the documented original and its licence is clear. No portrait photos of real people. Otherwise `real: false`, `kind: "Artist's rendering"`, labelled on the image and in the caption, made as original artwork in the house style (see PROJECT-SIGNAL-ART-BIBLE.md and tools/lw-art). Images are stored locally under `data/world/img/` at 960 and 480 px WebP, never hot-linked.
- Selection rules: documented cases only (an official file, an investigation, contemporaneous press, or scholarly treatment). No raw unverified submission filler from report databases. Hoaxes only as hoaxes, with the status "Conventional explanation documented" and the word hoax in the summary. At least one in five records per batch should be an explained case, so the globe is honest. Respect the file header rule: no country borders are drawn and no disputed territory is labelled; use neutral place names.
- Batch report (`data/world/BATCH-NN.md`): a table of records by country with sources, a table of images with author and licence, the counts by status, and anything left out and why.
- Done when (per batch): the JSON validates against the schema with `tools/world/validate.mjs` (the builder writes it in W2; until it exists the researcher self-checks), every source URL was opened, every image has a licence line, and STATUS.md has the batch line.

#### W2. Globe ready for 300+ records: clustering, lazy data, one source of truth for counts (BUILDER, once, after G1)
Status: DONE (7c0dae4, counts 905b38c); Deep File tiers rebuild and share pages for new records still open
- Spec:
  1. Loader: the globe reads `data/world/index.json` (written by a build script from every batch file plus the existing world-data.js and world2 records): one compact row per record (id, lat, lon, year, status, region, tags, title). Full records and images load per region on demand (`data/world/region-<name>.json`), and a dossier's image loads only when the dossier opens.
  2. Clustering: at globe zoom, records within about 3 degrees merge into one dot with a count and a ring coloured by the mix of statuses; zooming in or tapping a cluster expands it (animated only if reduced motion is off, under 250 ms). Draw all dots on the existing canvas in one pass; no DOM node per record. Hit-testing uses a spatial grid.
  3. Performance budget: 60fps while rotating with 350 records on an iPhone 12 class device, heap flat within 10 percent after opening and closing 30 dossiers. Record the measured numbers.
  4. Validation: `tools/world/validate.mjs` checks every record against the W1 schema (required fields, allowed status and cat strings, tags in the motif list, at least 2 sources after 1900, image licence present and not NC/ND, image file exists, no duplicate ids, lat/lon in range). CI fails on error.
  5. One source of truth for counts: a generated `data/counts.json` (international records, U.S. cases, countries, Vault files, Long Watch records, people, threads, Deep File days). Every count on the site reads it: the globe footer ("79 INTERNATIONAL RECORDS"), signal-index.js totals, hub tile lines, the Vault intro, About, native/APP-STORE.md via tools/store/check-counts.mjs. No hard-coded counts remain.
  6. Regenerate ps-graph.js, the Deep File tiers, Echoes / Mirror Moments indexes and share pages from the merged data.
  7. Coverage log: COVERAGE-SOURCES.md gets a "World" section listing records per country and per region, updated by script on every batch.
- Done when: the existing 79 records render through the new loader with clustering on, counts come from counts.json everywhere (grep shows no literal "79"), and the validator runs in CI.

#### W3. Wire in each research batch (BUILDER, repeating)
Status: DONE for batches 0 to 12 (373d7b3): 280 international records, 100 countries, all 201 research records with an image. Images for the 79 baseline records DONE (PR 131): all 280 records have one. Open: share pages, Deep File rebuild
- Spec: when STATUS.md shows a new batch and the strategist has marked it REVIEWED in the Strategist log: run the validator, rebuild index, regions, counts, graph and coverage log, merge and deploy, and log before and after screenshots of the globe (same three rotations each time: Africa and Europe, Asia and the Pacific, the Americas) with records added by country. One merge per batch so the globe fills visibly. If the strategist lists records to hold back, ship the batch without them.
- Done when: each batch is live and logged. This task stays open until the researcher stops.

#### W4. Review each batch's sourcing (STRATEGIST, repeating)
- For each batch: read every record; open a sample of at least one source per record where the sandbox allows; check status badges against the summary, attribution of claims, image licences, and duplicates. Write "Batch NN REVIEWED: ship all" or "ship except <ids>: <reason>" in the Strategist log, and corrections as a list the researcher fixes in the next batch.

## Build order (re-ranked 2026-12-04 18:21 UTC after Amin's new emphasis)

Amin's instruction at 18:19 UTC: "emphasize making this app addicting, people can get lost in it for hours". Engagement depth now leads. Approval blockers are interleaved so submission is never at risk. Healthy hooks only: no guilt copy, no fake urgency, no infinite autoplay, every fact sourced. This list overrides the P0/P1/P2 headings below; the task specs are unchanged.

1. R1 (strip AI / Grok placeholder panels; small, and it unclutters the hub for everything after)
2. A7 (first ten minutes)
3. H1 (Rabbit Hole engine: connected files on every record)
4. A4 (what-next rails on every ending; build on H1's helper)
5. A1 (TODAY block with On This Day)
6. C1 (First Contact fact fixes; it is the front door)
7. A5 (cliffhangers and resume)
8. H2 (Case Threads: curated multi-stop trails)
9. A2 (DEEP FILE daily game)
10. R2, R3 (About screen, privacy policy truth)
11. A6 (Field Agent clearance and collections)
12. H3 (Evidence Board: the collection view of everything opened)
13. A3 (share cards)
14. C2, C3, C4 (credibility)
15. R4, R5 (privacy manifests, entitlements)
16. H4 (Session flow: Continue, Surprise me, and a calm stopping point)
17. L3, R6, R7 (Atlas images, Intel hygiene, store listing)
18. H5 (Field Test: endless untimed quiz from the archive)
19. A8, L1, L2, A9, A10

Added 20:06 UTC: C5 goes with item 14 (credibility). After A6, H3 and A3, go to the cut-line items (C2 to C5, R4, R5, L3, R6, R7) before H4 and H5: the depth features that matter most are now in, and submission safety comes next.

Added 21:06 UTC: THE SKY TONIGHT (S1, S2, S3, batch 5 at the end of this file) is queued directly after the cut-line items, ahead of H4, H5, A8 and A10.

If time or usage runs short, the cut line for a safe submission is: items 1, 2, 6, 10, 14, 15, 17 must all be done before App Store submission regardless of what else ships.

## Decisions

- D1 (2026-12-04). The daily obscure-answer game ships as **DEEP FILE**, not "Deep Cut". Reason: Krillion (krillion.io) is a live 2026 game whose top scoring tiers are literally named "Deep Cut" and "One in a Krillion", with a dive/depth theme, 7 timed prompts and a 700-point cap (MobileSyrup 30 Nov 2026, Beebom 1 Dec 2026). App Review 4.1 forbids copycats. We build an original game in the same genre (rarer correct answers score more) with our own name, theme, format and tiers. Do not use: the names Krillion or Deep Cut, any ocean/dive/depth-in-meters language, fish icons, 7 prompts, 25-second timers, a 700-point scale.
- D2. No emojis includes share text. The Decrypt share grid currently uses emoji squares (decrypt.js `shareText`). Replace with a rendered image card plus plain text (task A3).
- D3. The strategist could not run the site in a browser in its sandbox, so this plan comes from reading the code and data. Where a task says "verify on device", the builder's walkthrough is the check. If a described problem does not exist on screen, mark the task `DONE (not reproducible)` with one line in STATUS.md.
- D4. Do not change the SENTINEL Worker for any task below unless the task says so. Everything in batch 1 works with local data.
- D6 (19:03 UTC, answers the builder's A7 note). The word "Commander" in SENTINEL's push text stays for now. Changing it means a Worker change, which needs Amin's authorization (D4); it is listed for him in REPORT.md. Do not touch sentinel/.
- D7 (19:03 UTC, review of R1, A7, H1). Accepted as built, including the three stated differences in H1. Follow-ups: (a) H1: when A4 lands, the Decrypt finish screen should call PSNext for the Vault file it came from, so Decrypt still feeds the graph even though it is not a node. (b) H1: for the 30 thin records, prefer showing fewer cards over repeating a reason; three honest connections beat six padded ones. (c) A7 item 6: give the Atlas dossier a history entry too, so the edge swipe closes it; do it inside A4. (d) Please log times in UTC from `date -u`; two entries are an hour ahead of their commits.
- D8 (19:22 UTC, review of A4, A1, C1, A5). All accepted. C1: the three wording changes that follow the sources are right, and The Debrief and NBC News are acceptable secondary sources for the Rubio and Obama quotes since they name the original interview; no change needed. A5 (d) and (e) stay open as low priority and fold into A10. Follow-ups: (a) Pushes under coord/ do not match the iOS workflow's path filter, so they do not cancel a build; app pushes do. To stop losing builds, batch app merges (finish two or three tasks on branches, merge together) rather than pausing work, and after the next green build record its run URL in STATUS.md. (b) A1: when A2 ships, the header count becomes "n of 4". (c) The Safari install hint covering the Decrypt finish screen on the website: suppress the hint while any sheet is open. Small, do it with A3.
- D9 (20:06 UTC, review of H2, A2, R2, R3). All accepted, including the stated A2 differences and the privacy-enhanced player wording. I read every Case Threads sentence; they are careful and each unresolved stop carries its skeptical reading. Six copy fixes, see task C5.
- D10 (20:25 UTC). Atlas World: the research folder stays `data/atlas-world/` (read every `data/world/` path in W1 to W3 as `data/atlas-world/`). The researcher's schema additions (`hoax`, `iso: null`, `image.needed` with a brief and unverified `candidates`) are accepted. Image rule while licences cannot be read from the research sandbox: a record ships with an original labelled rendering; a Commons candidate replaces it only after its licence is logged in `data/atlas-world/IMAGE-LICENCES.md` (file title, author, licence, page URL, who checked, date). The strategist checks candidates through page fetches as batches arrive; the builder may check them too. A record whose rendering is not made yet ships with the deck's standard labelled placeholder rendering for its motif, never with an unverified photo and never with an empty frame.
- D11 (20:25 UTC, review of G1, A6, H3, A3). Accepted. G1 leftovers (tick labels, written per-deck sweep, explicit selectable text) ride with W2 as the builder proposed. Long press and the iOS menu need Amin's check on a real iPhone; listed in REPORT.md.
- D5. When a task changes factual copy, the source link named in the task goes into that card's `src`/`sources` list in the same commit.

## Tasks

Priority bands: P0 = blocks approval or is a first-ten-minutes failure. P1 = high impact on retention or credibility. P2 = worthwhile, after P1.

### P0 — approval blockers and credibility landmines

#### R1. Remove every trace of the unfinished AI / Grok panels from the shipped page
Status: DONE (7f338cf)
- Goal: nothing in the bundle looks like an unfinished or placeholder feature (App Review 2.1(a): "placeholder text ... and other temporary content should be scrubbed before submission"), and no third-party AI brand appears (5.2.1).
- Spec: index.html still carries `section#intelligence` ("SECTOR 002 // GROK INTELLIGENCE", "AI Analysis Command Center", "Live Grok requests disabled", "AI processing is disabled in this preview") and the "COMMANDER BEAN INTELLIGENCE CORE" overlay ("GROK / PENDING", "LOCAL INTERFACE · PREVIEW MODE", "COMING ONLINE LATER", "END-TO-END SECURITY PROTOCOL PENDING", "NO AI REQUESTS SENT · READ-ONLY PREVIEW"). Some are `legacy-hidden`, the overlay is still wired around index.html line 457 (`#ai-brief`, `#ai-case-number`). Delete the markup, its CSS and its JS handlers, plus the legacy `primary-nav`, `mode-intro`, `#feed`, `#leaders` and the legacy footer text ("AI panels are interface previews only", "BUILD 006", "third-party gateways"). If any visible control still opens the overlay (for example a per-story "analysis" button in the Intel stream), remove that control too.
- Where: index.html (lines ~348 to ~460 and the matching inline styles/scripts).
- Done when: `grep -i -c "grok\|preview mode\|coming online\|protocol pending\|AI LINK" index.html *.js` returns 0; every deck still opens; no console errors; index.html is smaller.

#### R2. In-app About screen: privacy, support, sources, credits, fiction and collectible notices
Status: DONE (67071a1)
- Goal: App Review 5.1.1(i) wants the privacy policy "within the app in an easily accessible manner". Today the only link is inside the alerts sheet (pocket.js). Reviewers and skeptics also need one place that says what is real, what is fiction and who made the pictures.
- Spec: add an ABOUT entry to Mission Control (a quiet text row at the bottom of the hub, and a row inside the Agent File). It opens a native-feeling sheet (same sheet component as the Agent File, back gesture closes it) with these sections, static, no animation:
  1. What this is: two sentences. "Project Signal is an independent guide to the public UFO and UAP record. It is not affiliated with any government agency."
  2. How to read it: Real records (public-domain government documents, linked to the original). Reporting (news linked to its publisher; labels describe the publisher, not the truth of a claim). Renderings (original artwork, always labelled). Fiction (THE SIGNAL is an original story and is always labelled fiction). Collectibles (Anomalies are a game, not evidence).
  3. Corrections: "Found an error? Tell us" linking to support.html.
  4. Privacy Policy and Support links (bundled privacy.html / support.html open inside the app with a working back gesture, not Safari).
  5. Credits and licences: fonts (Oxanium, Space Grotesk: SIL Open Font License 1.1), word list (ENABLE, public domain), map data (name the source of atlas-geo.js / atlas-outline.js and its licence), FLIR1 video (U.S. Navy, public domain), Wikimedia Commons images (each credited on its own record), all sound is synthesised in the app, all other artwork is original.
  6. Version and build (from native-build.json when present).
- Where: new `about.js` (lazy) plus a row in the hub markup and agent-file.js; reuse hooked.css sheet styles.
- Done when: from a cold launch a user reaches the privacy policy in two taps without enabling alerts; the screen works offline; VoiceOver reads the headings.

#### R3. Privacy policy and store answers must match what the app really does
Status: DONE (67071a1)
- Goal: the policy says progress "stays on your device" and "We never receive any of this", but the app ships iCloud key-value sync of the agent profile (PSExtras.swift `PSCloud`), a Game Center leaderboard (`PSGame`), a Live Activity push-to-start token, an embedded YouTube player on the web build, Google Fonts on the web build and YouTube thumbnail requests (i.ytimg.com). A mismatch between policy, privacy label and behaviour is a common 5.1.1 / 5.1.2 rejection and a trust problem.
- Spec: edit privacy.html (new effective date) to add, in plain words: (a) iCloud: "If you use iCloud, your progress syncs through your own iCloud account so it follows you to your other devices. We cannot see it." (b) Game Center: "If you choose to open the leaderboard, your best Decrypt streak is sent to Apple's Game Center under your Game Center name." (c) Live Activities token is covered under Alerts. (d) Third-party requests: video posters and the player come from YouTube (Google) when you open the Video of the Day; the website loads fonts from Google Fonts (the iPhone app bundles them). (e) "No analytics" stays true: confirm by grep that no analytics or beacon call exists. Update native/APP-STORE.md Part 4 to add: Gameplay Content (Game Center score) is handled by Apple and needs no label entry; note iCloud KV is the user's own storage. Update the App Store description line "Your progress stays on your iPhone" to "Your progress stays on your devices."
- Where: privacy.html, native/APP-STORE.md.
- Done when: every network destination found by `grep -o "https://[a-z0-9.-]*" *.js native/ios-src -rh | sort -u` is either the app's own (GitHub Pages, SENTINEL), a source link opened on tap, or named in the policy.

#### R4. Add privacy manifests for the app and the widget
Status: DONE (e55adf5): compiled with both manifests; ITMS mail check waits for the next upload
- Goal: Apple requires a `PrivacyInfo.xcprivacy` declaring required-reason API use. The app uses `UserDefaults` (PSExtras.swift, SignalNativePlugin.swift) and the widget uses App Group `UserDefaults` (SignalWidgets.swift). Neither target ships a manifest; uploads without one draw ITMS-91053 warnings and can be rejected.
- Spec: add `native/ios-src/App/PrivacyInfo.xcprivacy` and `native/ios-src/SignalWidgets/PrivacyInfo.xcprivacy` with `NSPrivacyTracking` false, empty `NSPrivacyTrackingDomains`, `NSPrivacyCollectedDataTypes` matching APP-STORE.md Part 4 (Device ID, not linked, not tracking, app functionality; Other Data likewise), and `NSPrivacyAccessedAPITypes` with `NSPrivacyAccessedAPICategoryUserDefaults` reasons `CA92.1` (app) and `1C8F.1` (App Group, both targets). If the plugin reads file timestamps or disk space for the SAVED list, add `C617.1` / `E174.1` as applicable. Wire both files as resources in native/scripts/setup-ios.sh and patch-ios.rb.
- Where: native/ios-src, native/scripts.
- Done when: the iOS workflow build log shows both manifests in the bundle and the upload produces no ITMS-91053 mail. If CI cannot be run from the builder's session, mark DONE with "needs one CI run" in STATUS.md.

#### R5. Production push entitlement and Game Center readiness
Status: DONE (94dd207): (a) already correct, (b) leaderboard sheet gated; Amin attaches the leaderboard to 1.0 in App Store Connect
- Goal: avoid a build that is rejected or silently broken at review.
- Spec: (a) App.entitlements hard-codes `aps-environment` = `development`. Confirm the export step re-signs with `production` for App Store builds (asc_sign.py / sign-manual.rb); if not, template it by build type. (b) Game Center: the entitlement is on. Confirm `asc_gamecenter.py` creates leaderboard `ps.decrypt.beststreak` and attaches it to version 1.0; if the leaderboard cannot be guaranteed live for review, hide the leaderboard button behind a successful `GKLocalPlayer` authentication and never show an error state. (c) Add to the review notes in APP-STORE.md: where the leaderboard button is, that iCloud sync is automatic and optional, and the exact tap path to each native feature.
- Where: native/ios-src/App/App.entitlements, native/scripts, native/APP-STORE.md.
- Done when: STATUS.md states which of (a) and (b) were already correct and what changed.

#### C1. First Contact: fix the lines a skeptic or a fan could screenshot
Status: DONE (5bf24eb)
- Goal: First Contact is the first thing a new user reads. Every card must survive a hostile fact-check.
- Spec (first-contact-data.js; keep the voice, change only what is listed):
  1. Glossary `GOFAST`: "skimming over the ocean" is the misreading that NASA and AARO both corrected. Replace with: "A 2015 Navy cockpit video of a small object that appears to race low over the ocean. NASA's 2023 study team and the Pentagon's UAP office later calculated it was about 13,000 ft up and moving at roughly the speed of the wind. What it was has not been identified." Sources: NASA UAP Independent Study Team report (Vault `nasa-2023`), AARO GoFast case resolution (https://www.aaro.mil/UAP-Cases/UAP-Case-Resolution-Reports).
  2. Chapter 1 card 1 and its `learn` line: after "It still calls what they show unidentified" add "In 2025 its UAP office reported that GOFAST shows no unusual speed; the object itself is still unidentified." Same AARO source.
  3. Chapter 7 round "Camera artifacts": change "Analysts argue ... GOFAST's speed is a parallax effect" to "NASA's study team and AARO calculated that GOFAST's apparent speed is a parallax effect; analysts argue GIMBAL's rotation is the camera's own gimbal and glare."
  4. Tic Tac `hard[0]`: "Several independent sources line up" overstates it, because the radar data has never been published and FLIR1 was filmed by a later flight. Replace with: "Several kinds of report exist for the same day: ship radar operators, four aircrew who saw it, and an infrared video filmed by a later flight. The radar data itself has never been released."
  5. Glossary `Grusch` and Chapter 1 hearing card: he testified to what he says others told him. Use "told Congress in 2023 that officials had informed him the government holds crashed craft. He said he had not seen them himself."
  6. Chapter 7 "Planets and stars": attribute it. "Skeptic Philip Klass argued that Jupiter and Mars were where the JAL 1628 captain saw two of his lights." And drop the flourish "after its analysts applied every astronomical check they had"; write "Blue Book still listed 701 cases as unidentified when it closed."
  7. Chapter 7 "Secret human aircraft": attribute it. "A CIA historian wrote in 1997 that many 1950s and 60s reports were U-2 and A-12 flights; UFO researchers dispute how many." Source: Gerald Haines, "CIA's Role in the Study of UFOs, 1947-90" (Vault `cia-haines-1997`).
  8. Chapter 7 "Hoaxes and bad memory": "Westall's witnesses were only interviewed decades later" becomes "most Westall witness accounts were collected decades later".
  9. Chapter 3 first stop is tagged `documented` but is Betty Hill's own account. Tag it `claimed`, or reword to what is checkable: "The Moon and Jupiter were close together in the sky that night; Betty said a bright light rose from below them."
  10. Chapter 3 skeptics: "aired weeks before" becomes "aired twelve days before" (The Outer Limits, "The Bellero Shield", 10 Feb 1964; Barney's session 22 Feb 1964), attributed to Martin Kottmeyer. Verify both dates against the Wikipedia revision already pinned before committing; if they do not match, keep "shortly before".
  11. Chapter 5, 2007: "the Defense Intelligence Agency starts a programme, contracted as AAWSAP and later known as AATIP".
  12. Direct sources instead of Wikipedia for direct quotes: Obama (The Late Late Show, 17 May 2021), Rubio (CBS4 Miami, July 2020), Underwood (New York magazine Intelligencer, 19 Dec 2019). Add each as the first `src` entry.
  13. Verdict `landing`: "This is real, it's documented, and nobody has explained it — yet." contradicts the chapter that says most reports get explained. Replace with: "The reports are real and documented. Most get explained. A few have not been, yet."
- Where: first-contact-data.js, FIRST-CONTACT-SOURCES.md (append a dated "audit pass 4" list).
- Done when: all 13 edits are in, every new statement has its source in the card, and FIRST-CONTACT-SOURCES.md lists them.

#### C2. Persons of Interest: fairness pass on living people
Status: DONE except item 1, the Los Alamos line (e55adf5)
- Goal: critical but fair, specific rather than sneering. Taglines are what get screenshotted.
- Spec (people-data.js):
  1. Bob Lazar `line`: "His credentials have never checked out." becomes "The degrees and the job he describes have never been confirmed." Add to `verified`: "A 1982 Los Alamos Monitor article described him as a physicist at the Los Alamos Meson Physics Facility; the lab has said he worked there for a contractor." Only add it if the builder can link a source for both halves; otherwise leave `verified` as is.
  2. Steven Greer `line`: "A disclosure campaigner whose biggest claims have not held up." becomes "A disclosure campaigner whose best-known piece of evidence, the Atacama skeleton, proved to be human."
  3. Luis Elizondo `line`: becomes "He says he ran the Pentagon's UFO programme. The Pentagon disputes it; Senator Harry Reid backed him." The story already carries both.
  4. Rename the category label `disputed: 'Disputed figures'` to `'Disputed claims'` so the label judges the claims, not the person.
  5. Jesse Marcel quote is sourced to Wikipedia. Source it to the 9 July 1947 Fort Worth Star-Telegram report or to the Air Force "Roswell Report" (Vault `caseclosed-1997`) which reprints it; if neither can be linked, remove the quote.
  6. Avi Loeb quote "curious farm boy" adds nothing. Replace with an on-record line about his actual position, with its source, or remove the quote.
  7. Every dossier: confirm there is at least one item in each of Claim / Verified / Critics and that each `critics` line names who says it.
  8. Photos stay off (insignia) for launch. No real-person likeness ships unless CREDITS.json has author, licence and source. Do not use AI-generated portraits of real people.
- Where: people-data.js, then `node tools/people/build.mjs`.
- Done when: the six edits are in, the build script has been re-run, and share pages for changed taglines are regenerated.

#### C3. Long Watch and Vault opening: small precision fixes
Status: DONE except item 3 (PR 134 for items 4 and 5; e55adf5 for 1 and 2). Item 3 skipped as the spec allows: the two Nebra papers were not opened.
- Spec:
  1. long-watch-saga.js bridge `obsequens`: "a Roman scribe is listing the year's omens" implies a contemporary; Obsequens wrote about 450 years later. Use "Twenty-seven years earlier, the Roman record of that year's omens." Act V cliff "the same one a Roman scribe had" becomes "the same one the Roman record asks".
  2. long-watch-data.js `obsequens` skeptics: "about 400 years later" becomes "more than four centuries later".
  3. `nebra`: add one clause to skeptics: "A 2020 paper argued for a later, Iron Age date; most specialists keep the Bronze Age dating." Link the paper (Gebhard and Krause, Archäologische Informationen 2020) and the rebuttal (Pernicka et al., Archaeologia Austriaca 2020). If the builder cannot open both, skip this item.
  4. Atlas note in index.html: "as counted by the betting company BetUS and reported by VICE" is a weak source to hang the red markers on. Keep the honest attribution but move it out of the first screen into the dossier panel footnote, and relabel the legend from "TOP 10 REPORTING HUBS" to "MOST REPORTS SINCE 2015 (NUFORC)".
  5. The 4 Long Watch records still sourced only to Wikipedia / History.com (winthrop, leadmasks, tully, canary): add one primary or scholarly source each, or add the line "Secondary sources only" to the record's source list so the gap is declared.
- Where: long-watch-saga.js, long-watch-data.js, index.html.
- Done when: edits are in and LONG-WATCH-EVENTS.md notes them.

### P1 — hooks, delight, and "what next"

#### A1. The Daily Brief: one place on Mission Control that says what is new today
Status: DONE (2727886); Deep File row joins with A2
- Goal: a returning user should see in two seconds what today offers and what they have left to do. Today the pieces exist (Decrypt tile, Transmission tile, Gold strip, On This Day only in Intel and the widget) but are scattered.
- Spec: replace the DAILY strip under the deck tiles with a "TODAY" block of up to four rows, in this fixed order, each a full-width tappable row with a state on the right:
  1. DAILY DECRYPT #N: `Unsolved` / `Solved in 3/6`, streak count as a number with the word "day streak".
  2. DEEP FILE #N (task A2): `Not played` / score.
  3. ON THIS DAY: the entry from data/onthisday.json for today (year, title). Tapping opens that Long Watch record or Vault file directly. If `exact` is false, label it "THIS WEEK IN <year>".
  4. THE SIGNAL: `Fragment N waiting` / `Received`.
  A one-line header above: "TODAY · 3 of 4 done". When all are done the header reads "All caught up. Next drop in 5h 12m" (countdown updates once a minute, not every second, to save battery). No confetti, no animation beyond the existing state change.
  Returning users (second session or later, First Contact done or dismissed) see TODAY above the deck tiles; first-time users see First Contact first, then decks, then TODAY.
- Where: hub markup in index.html, agent.js (strip renderer), hub-spectacle.css / polish.css.
- Done when: all four rows render from local data with the network off; each row deep-links correctly and Back returns to the hub; layout holds at 320 px width and with Dynamic Type large; no layout shift after first paint.

#### A2. DEEP FILE: the daily "rarest right answer wins" game
Status: DONE (67071a1); share image card moves to A3
- Goal: a second daily ritual that rewards knowing the archive, takes about 90 seconds, and sends people into the Vault, Atlas and Long Watch afterwards. See Decision D1 for what it must not copy.
- Spec:
  - Format: 3 prompts a day, same for everyone, seeded by PSClock day number. Each prompt asks for any one correct member of a set drawn from the app's own sourced data. Examples: "Name a case in the Encounter Atlas from the 1950s." "Name a document in the Vault written by the CIA." "Name a person with a Persons of Interest file who testified to Congress." "Name a country with a Long Watch record before 1900." "Name a Project Blue Book case file in the Vault."
  - Input: a text field with type-ahead over the accepted answers plus decoys from the same data type (so the list never reveals the set). No timer. One answer per prompt, locked on submit.
  - Scoring: every accepted answer carries a clearance tier computed at build time from how prominent it is inside the app, not from player data (so no server and no analytics are needed): count of mentions in the site index (signal-index.js / data/people-mentions.json) plus whether it sits on a Start Here shelf or in First Contact. Tiers and points: OPEN FILE 10, RESTRICTED 25, SECRET 50, TOP SECRET 80, EYES ONLY 100. Wrong answer 0. Max 300 a day. Tie the tier colours to the existing rarity palette (Art Bible section 8); gold stays reserved for Gold Signal.
  - Honesty line under the result: "Scored by how rarely a file is referenced in this archive, not by what other players chose."
  - Reveal: after each answer show the tier stamp, one sourced sentence about the answer, and an OPEN FILE button to that record. After the third prompt show the day total, the best possible answer for each prompt ("The deepest file today was ..."), streak, and a share card (task A3).
  - Content: generate at least 120 prompts by script from the existing data files so there are 40 days of play at launch; every prompt must have at least 6 accepted answers spanning at least 3 tiers. Check the script output into the repo with the generator (tools/deepfile/build.mjs). Answers are matched case-insensitively against aliases already in the data (people-registry.js aliases, case titles, document short titles).
  - State: stored in the PSAgent record (`deepfile: { days: {N: {a:[ids], pts}}, cur, best }`), included in export / restore and iCloud sync.
  - Motion: tier stamp is a single 180 ms opacity/scale-in; reduced motion shows it at once. Haptic: light on submit, success on a 80+ answer.
  - Entry points: TODAY block row, Agent File stats, deep link `projectsignal://open/deepfile`.
- Where: new deepfile.js + deepfile-data.js (lazy), hooked.css, agent.js, agent-file.js, deck-routes.js, native-bridge.js (deep link), sw.js precache.
- Done when: playable offline for 40 distinct days using `?now=`; no prompt has fewer than 6 accepted answers; a wrong free-text answer cannot crash it; every reveal sentence shows a source link; critic pass logged.

#### A3. Share cards as images, no emoji
Status: DONE (a8ebdc7); First Contact card has no tally bar
- Goal: results people want to post, that look like Project Signal and carry no emoji (D2).
- Spec: one canvas renderer (`ps-sharecard.js`, lazy) producing a 1080 x 1350 PNG shared through `navigator.share({files})` with a text fallback. Layouts: (a) Decrypt: "DECRYPT #N · 3/6", the tile grid drawn as coloured squares (emerald, violet, dim; never the letters), streak, URL. (b) Deep File: day total and three tier stamps, never the answers. (c) First Contact verdict: "I finished First Contact. My verdict: <option>" with the live tally bar if loaded. (d) Codex capture: the foil card. Plain-text fallback uses words, for example "DECRYPT #7 3/6 · 12 day streak" plus the link, with no emoji and no Unicode squares. Fonts must be loaded before drawing (document.fonts.ready). The card must not include any real person's image.
- Where: new ps-sharecard.js; decrypt.js `shareText`/`share`; first-contact.js verdict; anomalies-fx.js capture card; deepfile.js.
- Done when: sharing from the iPhone app opens the system sheet with an image attached; `grep -P "[\x{1F300}-\x{1FAFF}\x{2B1B}\x{1F7E9}\x{1F7EA}]" *.js` returns nothing.

#### A4. Every ending leads somewhere: "what next" rails
Status: DONE (14e5a97); Long Watch act endings move to A5, Deep File rows to A2
- Goal: no dead ends. Each finish state offers exactly one primary next step and at most two secondary ones.
- Spec, per surface:
  - Decrypt finish: primary "OPEN IN THE VAULT" (exists). Add secondary row "Play today's Deep File" (if unplayed) or "On This Day: <title>".
  - Deep File finish: primary "Open the deepest file"; secondary "Today's Decrypt" if unsolved.
  - First Contact final chapter: after the verdict, three tiles: "Read the five files that started it" (Vault Start Here), "See the cases on the map" (Atlas, focused on the Nimitz hub), "Today's news" (Intel). Mark First Contact complete in the Agent File and award the Cadet to Agent promotion here if that is how rank works.
  - Vault file end: "Next in Start Here: <title>" while the user is inside the Start Here five; otherwise "Related: <one Long Watch record or Atlas case>" from the existing `links`.
  - Long Watch act end: the act's `cliff` line already exists in long-watch-saga.js. Show it as the last card of the act with a single "Continue to Act <n>: <title>" button and a quiet "Save my place" confirmation. See A5.
  - Intel deck end card: "You are caught up" plus "Next scan at <time>" and one tile: today's Video of the Day if unseen, else On This Day.
  - Atlas dossier: NEXT CASE exists. Add "Read the file" when the case has a Vault document.
  - Persons of Interest dossier end: "Next file: <name>" within the same category, then the related case.
  - Other Earths last planet: "Back to Earth: read what we actually know" to First Contact or the Vault NASA 2023 file.
- Where: decrypt.js, first-contact.js, vault.js, long-watch.js, intel-signal.js, atlas-ascension.js, people.js, other-earths.js. Put the shared tile markup in one helper (`ps-next.js`) so all rails look the same.
- Done when: walking each surface to its end never leaves a screen whose only exit is Back or Close; all links restore scroll position on return.

#### A5. Cliffhangers and resume
Status: DONE for (a) to (c) (758ae52); (d) Signal hint and (e) Intel tease not built
- Goal: stop people mid-story in a way that makes them want to come back, and bring them back to the exact spot.
- Spec: (a) Long Watch: persist the last record seen and show on the hub tile "Continue: Act III, 1952 · Saucers over the Capitol". (b) Vault Start Here: show "2 of 5 read" on the shelf header and tick read items. (c) First Contact: hub tile shows "Chapter 4 of 8 · 3 min left". (d) The Signal: when today's fragment is received, end its sheet with the next fragment's hint and "Arrives tomorrow" (no countdown seconds). (e) Deck end cards in Intel use the next-day tease only if it is true (for example a scheduled hearing already in the feed); never invent one.
- Where: long-watch.js, vault.js, first-contact.js, signal.js, hub tile renderer.
- Done when: killing and relaunching the app shows the correct resume line on each of the three tiles and tapping it lands on the exact record.

#### A6. Progress and collection moments that feel earned
Status: DONE (a8ebdc7); Long Watch counts entries not acts, Case Threads added as a part
- Goal: Field Agent progress should be legible and satisfying without guilt mechanics.
- Spec: the Agent File has a reserved, locked "FIELD AGENT CLEARANCE" panel and ranks CADET, FIELD AGENT (25), COMMANDER (60). Make it real:
  - One clearance number built from things done once each: First Contact chapters (8), Start Here files read (5), Vault files opened (cap 20), Long Watch acts finished (5), Atlas cases opened (cap 20), People files opened (cap 10), Decrypt solves (cap 30), Deep File days (cap 30), Anomalies captured, Signal fragments. Show the exact rule list in the panel so it is not a mystery meter.
  - A clear "next clearance" line: "4 more to FIELD AGENT: read a Start Here file, finish First Contact chapter 6 ..." with each item a link.
  - Promotion moment: one full-screen card, the rank insignia drawn once (ps-insignia.js), a single success haptic, a share button. No looping animation.
  - Collection views: Vault "files read 12 / 69" and Atlas "cases opened 9 / 73" as plain counters in each deck header; Codex already shows silhouettes.
  - Streaks: never punish. Keep "New streak, welcome back". Add one free "leave pass" a week that preserves a Decrypt streak across a single missed day, applied automatically and shown honestly ("Leave pass used on Tuesday").
  - No rank or meter is ever tied to notifications being on.
- Where: agent.js, agent-file.js, vault.js, atlas-ascension.js, people.js, long-watch.js.
- Done when: a fresh profile driven with `?now=` across 10 days reaches FIELD AGENT by a sensible path; export, restore and iCloud merge keep the counters; the rule list in the panel matches the code.

#### A7. First ten minutes: specific fixes found in the code
Status: DONE (1ee6e22)
- Goal: support the builder's START NOW walkthrough with the concrete problems visible from the source.
- Spec:
  1. Launch gate: the first screen offers "TAP TO INITIALIZE", "Best experienced with sound on", "Enter silently", a 000% counter and "ESTABLISHING UPLINK". For a TikTok visitor that is three decisions before any content. First launch: one tap, sound off by default with a visible sound toggle on the hub, counter hidden. Returning launches skip the gate entirely (deep links already do).
  2. Hub copy still says "COMMANDER BEAN // OBSERVATION NETWORK", "PS-007 // COSMIC ODYSSEY", "RA 19h 42m 17s", "UPLINK 07 / DEEP SPACE NETWORK", "CHANNEL 01 // READY", "SYSTEM STANDBY". Keep at most one line of set dressing above the fold. A new user should read, in order: what this is (one sentence), START HERE (First Contact), then the decks. "Commander Bean" as a persona is fine, but a first-time user must not be addressed as "Commander" in alerts and "Cadet" in First Contact at once: use Cadet until First Contact is finished, then Agent.
  3. The hub line "Your live intelligence uplink to unexplained phenomena" and Intel's "SIGNAL STREAM / AI INTELLIGENCE" promise AI that is not there. Replace "AI INTELLIGENCE" with "TODAY'S UFO NEWS" everywhere.
  4. Empty states: "No scan yet · tap Today's UFO News to begin", "LAST SCAN: NEVER", "00 SIGNALS DETECTED" should never show zeros to a new user. Prefill from the bundled data/intel-archive.json snapshot and label it "Last saved scan, <date>" until the live feed answers.
  5. Offline first launch (airplane mode): every deck must open with bundled content and Intel must show the archive snapshot with an "Offline" pill. App Review tests this.
  6. Back gesture: confirm deck-routes.js pushes a history entry for every sheet and overlay (Decrypt, Agent File, Signal fragment, Vault viewer, People preview card, Atlas dossier, video slide) so the iOS edge swipe closes the top layer and never exits to a blank page.
  7. Safe areas: check the Vault viewer toolbar, the Decrypt keyboard and the Intel end card against the home indicator and the Dynamic Island at 393 x 852 and 430 x 932.
- Where: power-gate.js, index.html hub markup, intel-signal.js, pocket.js, deck-routes.js.
- Done when: a first launch reaches readable content in one tap and under 3 seconds on device; airplane-mode launch shows no zeros and no spinner that never ends.

#### R6. Intel deck: third-party content hygiene
Status: DONE (373d7b3) for (a) to (e) in code; (b) not seen on a device, local data had no video today
- Goal: stay on the right side of 4.2.2 (not just an aggregator), 5.2.1 / 5.2.2 (third-party content and terms) and 5.2.3 (video).
- Spec: (a) Each story shows the publisher name and opens the publisher's own page; show our own one or two sentence summary or the feed's excerpt, never full article text. Confirm no publisher image is copied into the bundle or re-hosted; scenes are our own art. (b) Video of the Day in the app: keep the current behaviour (poster opens YouTube). The poster is a YouTube thumbnail hot-linked from i.ytimg.com: in the iPhone app replace it with our own crimson title card showing the video title and channel as text, so no third-party artwork is displayed outside the player. On the web build the official embed stays. (c) Remove "views" from the meta row unless it comes from the official API; scraping the watch page for it is brittle. (d) Add a "Report a problem with this story" link on each story sheet to support.html. (e) Credibility labels: confirm the legend "Labels describe the publisher, not whether the claim is true" is one tap away from any label.
- Where: intel-signal.js, sentinel is not to be changed (D4): if (c) needs a Worker change, log it in STATUS.md under Needs decision and skip.
- Done when: in the bundled app no request goes to i.ytimg.com until the user taps through to YouTube.

#### R7. Metadata and store listing corrections
Status: DONE (94dd207) except (d) screenshots, not yet regenerated
- Goal: clean 2.3 metadata.
- Spec (native/APP-STORE.md): (a) Keywords: drop "area 51" and "roswell" only if they are not covered in the app; both are, so keep, but remove "aliens" and "disclosure" in favour of "blue book,pentagon" which describe real content, and keep the string within 100 characters. (b) Description: counts must match the data at build time (Vault "Sixty-nine" documents, "ten real planets", Persons of Interest now exists and should get a paragraph; Deep File when shipped). Add a script `tools/store/check-counts.mjs` that prints the true counts. (c) Add the sentence "Project Signal is independent and is not affiliated with any government agency." (d) Screenshots: regenerate after R1, A1 and A7 land; no screenshot may show a placeholder, a zero-state, a real person's photo, or a YouTube thumbnail. (e) Age rating: note that the questionnaire also asks about user-generated content and web access; the answer stays No for both as long as source links open in Safari. Confirm in code that all external links open outside the WebView. (f) Review notes: add "The Signal is a clearly labelled original fiction serial. Anomalies are a collectible mini-game. The news feed links to publishers and requires a connection; everything else works offline." (g) Category: keep News primary only if Intel is strong on review day; recommend Reference primary, News secondary, because most of the app's depth is the archive. Record the recommendation; Amin chooses in App Store Connect.
- Where: native/APP-STORE.md, native/store/.
- Done when: APP-STORE.md is updated and the count script exists.

### P2 — licensing and polish

#### L1. Asset ledger: prove every asset is original or licensed
Status: DONE (PR 135, 5 Dec 04:50 UTC): coord/ASSETS.md lists 2047 files, 0 unknown. The font licence text for the bundle (two native files) is parked on branch l1-ledger until the 1.0 build is green.
- Goal: one file that answers "where did this come from" for every image, video, font and sound, so App Review 2.3.9 / 5.2.1 questions can be answered in a minute.
- Spec: add `coord/ASSETS.md` generated by `tools/licence/ledger.mjs` with one row per asset group: path glob, count, origin (original artwork made for Project Signal / U.S. government work, public domain / Wikimedia Commons with licence / other), evidence (generator script path, or source URL). Known groups from the strategist's read: `lw/img`, `lw/dio`, `lw/thumb` (renderings from tools/lw-art plus real images: each real image needs its source URL and licence in the record's data); `dc/*.webp` (crops of U.S. government PDFs: list the source PDF per puzzle, already in decrypt-data.js); `vault/*/` page scans (per-document source; flag every non-U.S.-federal document separately: `au-580-1958`, `au-569-1966` are National Archives of Australia records, and any UK, French or Brazilian files need their own licence line); `env/*.webp` and `app/` (original); `fc/flir1.mp4` (U.S. Navy, public domain); Atlas case images (73 Wikimedia Commons images: record author, licence and file page for each; CC BY-SA images need the licence name and link shown next to the credit, not just the author); fonts (OFL 1.1: ship the licence text in the bundle next to fonts/); `dc/words.txt` (ENABLE, public domain); audio (synthesised, no samples: confirm no audio file is fetched). The script must fail if any image referenced by a data file has no credit or licence field and is not in an "original" directory.
- Also: delete the 5 committed `.pyc` files and add `__pycache__/` to .gitignore.
- Where: tools/licence/, coord/ASSETS.md (the builder may create this one file in coord/), data files for missing credit fields.
- Done when: the script passes and ASSETS.md lists zero "unknown" rows. Anything that cannot be proven is replaced with original art or removed, and listed in STATUS.md.

#### L2. Marks and names
Status: DONE (report in STATUS.md, 5 Dec 01:50 UTC): no fixes needed in the app. Store screenshots not checked here.
- Spec: grep the bundle for third-party product and brand names used as UI labels rather than as citations: "Grok" (R1), "YouTube" (allowed as a plain-text link label "Watch on YouTube", no logo), "Wordle", "Tic Tac" (fine as the historical nickname in prose, never as a feature name or in metadata), "TikTok", "NASA" and agency seals (no seals or logos anywhere, text only), "Apple" marks in screenshots (only the official device frame, or none). Report findings in STATUS.md and fix UI labels.
- Done when: the grep report is in STATUS.md and no third-party logo or seal is drawn anywhere in the app or the store screenshots.

#### A8. Notifications and widgets: make the opt-in honest and useful
Status: TODO
- Goal: push that people keep on. App Review 4.5.4: no promotional push without explicit opt-in, and the app must work without push.
- Spec: (a) Alerts sheet: list each alert type with an example of the exact text and the cap ("at most 3 a day, never 22:00 to 08:00"). Types: Gold Signal, major story, Daily Decrypt reminder at a time the user picks (local notification scheduled on device through the native plugin, so no Worker change is needed), new Signal fragment (local). Each is its own switch, all off until chosen. (b) Replace "Commander" in push copy with no title at all. (c) Decrypt reminder is skipped on days already solved (reschedule on solve). (d) Widgets: add a small "Today" widget variant showing "2 of 4 done" from the TODAY block; On This Day widget tap opens the record. (e) Never show the system permission prompt before the explainer sheet, and never on first launch.
- Where: pocket.js, native-bridge.js, SignalNativePlugin.swift (local notifications), SignalWidgets.swift.
- Done when: with alerts fully off the app is complete; local reminders fire on device at the chosen time in a `?now=` independent test; STATUS.md notes anything that needs a real device.

#### A9. Performance guardrails for the new work
Status: TODO
- Spec: index.html is 572 KB with 36 eager scripts. After R1, measure and record in STATUS.md: bytes of index.html, eager JS bytes, time to first hub paint in the app, and heap after opening and closing each deck twice (must return to within 10 percent). New modules in this plan (about.js, deepfile.js, ps-sharecard.js, ps-next.js) are lazy and add zero bytes to first paint. Move atlas-geo.js (104 KB) and atlas-recon2.js (93 KB) behind the Atlas boot if they are still eager.
- Done when: numbers before and after are in STATUS.md.

### Batch 2 (added 2026-12-04 18:13 UTC)

#### L3. Atlas case images: bundle them, with full licence lines (P1, build after R-tasks and C-tasks)
Status: DONE (373d7b3): 73 images local with linked licences, ledger in atlas/IMAGE-LEDGER.md; Convergence cards use the local files but do not print a credit line; McMinnville rationale text not read
- Goal: the 73 Atlas case images are hot-linked from Wikimedia (40 from upload.wikimedia.org, 33 from a `thumb.wikimedia.org` host with tracking query strings such as `?utm_source=commons.wikimedia.org`). In the iPhone app that means blank images offline, a third-party request the privacy policy does not name, and a dependency on URLs we do not control. The credit string ("Alan Stark · CC BY-SA 2.0") has no licence link, which CC BY and BY-SA require.
- Spec: (a) Download each image once from its Commons file page at 960 px, convert to WebP (and AVIF if the Long Watch pipeline already does), store under `atlas/img/<case-id>-960.webp` and `-480.webp`, and point `image.thumb` / `image.full` at the local files. (b) Split `credit` into `author`, `license`, `licenseUrl`, keep `page`; render "Photo: <author> · <license>" with the licence name linked to `licenseUrl` and the author linked to `page`, the same way long-watch-visuals.js does. (c) Verify every one of the 73 Commons pages still exists and the licence on the page matches what we print; fix or replace mismatches. Pay special attention to the 1950 McMinnville photograph (`ps-012`, Paul Trent): confirm the public-domain rationale stated on its Commons page and copy that rationale into the ledger; if the page shows any doubt, replace the image with an original rendering labelled as such. (d) Do the same for the hot-linked thumbnails in signal-motifs.js (Convergence cards), which today carry a `thumb` URL and no credit at all: reuse the local Atlas files and credits. (e) Add the files to sw.js precache only if the total stays under 6 MB; otherwise cache on first view.
- Where: index.html (Atlas case data), signal-motifs.js, atlas-ascension.js (credit renderer), tools/atlas/.
- Done when: `grep -c "wikimedia.org/wikipedia/commons/thumb" index.html signal-motifs.js` is 0; airplane-mode Atlas shows every image; every image shows author and a linked licence; L1's ledger covers them.

#### C4. Vault and Gold Signal: two currency checks (P1)
Status: DONE (94dd207): (a) AARO sentence, (b) eight releases as press-reported, (c) already computed
- Spec: (a) vault-data.js `navy-videos-2020` summary ends with "Independent analysts have argued that camera effects and parallax explain the apparent motion in GIMBAL and GOFAST." Add: "In 2025 the Pentagon's own UAP office published its analysis of GOFAST and reached the same conclusion about its speed; it did not identify the object." Source: https://www.aaro.mil/UAP-Cases/UAP-Case-Resolution-Reports . Regenerate through tools/vault/compose.py rather than editing the generated file by hand. (b) `pursue-2026` summary describes only the first two releases (8 May and 22 May 2026) while Gold Signal's backfill lists eight (8 May to 20 Nov). Bring the Vault summary up to date with one sentence giving the number of releases to date and the date of the latest, each release linked to its war.gov page; if a release cannot be confirmed on war.gov, remove it from the Gold backfill rather than keep an unsourced entry. (c) The Vault intro says "Sixty-nine records". Generate that count from the data so it cannot drift.
- Done when: both summaries carry the new sourced sentences and the intro count is computed.

#### A10. Small delight list (P2, only after everything above)
Status: TODO
- Spec, each one tiny and optional:
  1. Vault: the first time a user finishes all five Start Here files, the shelf header changes to "START HERE · COMPLETE" and offers "Next shelf: Project Blue Book".
  2. Decrypt: after a solve, the redacted word stays highlighted when the user opens the same page in the Vault viewer.
  3. On This Day: a 7-day strip in the Agent File showing which days the user opened it, with no streak number and no penalty.
  4. Codex: capturing the last anomaly of a tier shows "Tier complete" on the card.
  5. Persons of Interest: "You have read 5 of 21 files" in the deck header.
  6. Haptics audit: selection tick on deck tile press, light impact on sheet open, success only on a real achievement (solve, promotion, capture). Nothing on scroll.
- Done when: each shipped item is listed in STATUS.md; skip any that risks the 60fps or motion rules.

### Batch 3: depth (added 2026-12-04 18:21 UTC)

Design principle for this batch: people get lost for hours when every record answers one question and raises the next one, when the next step is one tap away and specific, and when they can see the shape of what they have explored. Wikipedia-style depth, not slot-machine tricks. Nothing below uses timers, loss framing, or auto-advance.

#### H1. Rabbit Hole engine: "Connected files" on every record
Status: DONE (1ce7bb1)
- Goal: from any record a reader can always go sideways to something specifically related, with a reason given. This is the main driver of long sessions.
- Spec:
  - Build a connection graph at build time (extend tools/index/build-index.mjs, which already produces signal-index.js with 152 encounters, 69 files, 92 entries and motif tags). Nodes: Atlas cases, Vault files, Long Watch records, People, First Contact chapters, Decrypt source documents. Edges, each with a typed reason string:
    - explicit links already in the data (`links` in people-data.js, `vault:` / `atlas:` / `go:` in first-contact-data.js, Long Watch to Vault references, data/people-mentions.json): reason "The original file", "The person who reported it", "The case on the map";
    - same investigation or programme (Sign, Grudge, Blue Book, Condon, AATIP, AARO): reason "Also investigated by Project Blue Book";
    - same motif tag (disc, triangle, formation, military, radar, beings, missing, crash, hoax): reason "Another radar and visual case";
    - same place within about 150 km, or same year within 2: reason "Also in New Mexico", "The same summer";
    - contrast edges, at least one per unresolved case where the data allows: reason "A similar case that was explained". This keeps the hole honest.
  - Output `ps-graph.js` (lazy, target under 40 KB gzip): for each node the top 6 neighbours ranked explicit > programme > contrast > motif > place/time, never two with the same reason, never the node the reader just came from.
  - UI: one shared component (`ps-next.js`, also used by A4) rendered at the end of every record sheet in Atlas, Vault, Long Watch and People: heading "CONNECTED FILES", three cards (title, deck colour chip, one-line reason, a small "seen" tick if already opened), and a "More connections" row that reveals three more. Static, no animation, 44 px targets.
  - Navigation: tapping a card opens the target record directly on top (push), with the iOS back gesture returning to the exact scroll position. Keep a visible trail chip at the top of the sheet: "Roswell > Twining memo > Project Sign" (last 3 hops, tappable). The trail is the "how did I get here" moment and makes deep sessions feel like progress.
  - Memory: at most 3 record sheets kept in the DOM; older ones are torn down and rebuilt from state on Back.
- Where: tools/index/build-index.mjs, new ps-graph.js, ps-next.js, deck-routes.js, vault.js, long-watch.js, atlas-ascension.js, people.js.
- Done when: every one of the 334 nodes has at least 3 neighbours with reasons; a scripted walk of 40 hops never dead-ends, never loops within 6 hops, and heap stays flat (within 10 percent of hop 5 at hop 40); Back unwinds the whole trail.

#### H2. Case Threads: curated trails through the archive
Status: DONE (67071a1)
- Goal: give people a reason to keep going past one record: a named, finite path with a payoff at the end. Finite on purpose, so finishing one feels good and the next one is offered.
- Spec: 10 threads at launch, each 5 to 8 stops across decks, each stop an existing record plus one new sourced linking sentence written for the thread (the only new copy; every sentence must be supported by the record it points to). Suggested threads, all buildable from existing content:
  1. "The summer of 1947": Arnold, Roswell teletype, Twining memo, FBI 1947 file, Project Sign.
  2. "How the Air Force tried to close the book": Sign, Grudge, Robertson Panel, Blue Book status reports, Condon, the 1969 closure.
  3. "Radar and eyes": Washington 1952, Tehran 1976, JAL 1628, Nimitz 2004 (include the skeptical reading at each stop).
  4. "Solved": cases that got an answer (Roswell and Mogul, the Belgian photo hoax, GOFAST's speed, Aurora 1897, the Tulli papyrus). This one is essential for credibility and is often the most satisfying.
  5. "The nuclear connection": Malmstrom 1967 and the records around it, with the official technical explanation given equal weight.
  6. "Taken": Hill, Walton, Pascagoula if present, with what hypnosis research says.
  7. "The Pentagon comes back": AATIP, the 2017 story, Navy videos, ODNI 2021, AARO, the 2024 historical report, PURSUE 2026.
  8. "Before aircraft": Obsequens, Nuremberg 1561, Basel 1566, the 1896 airship wave.
  9. "The witnesses who testified": Fravor, Graves, Grusch, and AARO's response.
  10. "The scientists": Hynek, Vallee, McDonald, Condon, the NASA 2023 panel.
  - UI: a THREADS shelf on Mission Control under TODAY (horizontal scroller of cards: title, stop count, minutes, progress dots). Inside a thread: a slim header "Stop 3 of 6" over the normal record sheet, the linking sentence above the record, and a "Next stop" button fixed above the safe area. Finishing shows one summary card ("What this thread showed", three sourced bullet points), a thread stamp in the Agent File, and "Start the next thread: <title>".
  - Leaving a thread mid-way saves the stop; the hub card shows "Continue: stop 3 of 6".
- Where: new threads-data.js + threads.js (lazy), hub markup, agent.js, agent-file.js.
- Done when: all 10 threads play end to end offline; every linking sentence has a source in the stop it links; the builder's critic pass confirms no thread presents an unresolved case without its skeptical reading.

#### H3. Evidence Board: see everything you have explored
Status: DONE (a8ebdc7)
- Goal: collection that is about knowledge, not loot. People stay when they can see a map filling in and the gaps that remain.
- Spec: a new section in the Agent File (and a hub entry "YOUR BOARD") with four simple, static views of what the user has opened: (a) Timeline: a horizontal strip from 8000 BCE to today with a dot per record opened, and faint dots for unopened ones in the era being viewed; tapping a faint dot opens it. (b) Map: the Atlas globe outline with opened cases lit. (c) Files: Vault drawers with "12 of 69 read" and a per-drawer bar. (d) People: 21 insignia, opened ones filled. One line at the top: "You have opened 47 of 334 files." Plus "Unopened and connected to what you have read" listing 5 records chosen through the H1 graph. No percent-complete nagging on the hub, no badges on the app icon.
- Saved items: add a quiet "Pin to board" action on any record; pinned items appear first. This is the user's own reading list.
- Where: agent-file.js, new board.js (lazy), agent.js (record `seen` sets, already partly tracked for Vault and Long Watch progress), ps-next.js.
- Done when: the board renders 334 nodes at 60fps on scroll (use one canvas or CSS transforms, no per-dot DOM listeners), survives export / restore, and each view deep-links.

#### H4. Session flow: Continue, Surprise me, and an honest stopping point
Status: DONE (PR 132). First Contact chapters are not counted in the session line or offered by Continue (they have their own resume on the tile).
- Goal: make starting and continuing effortless, and make stopping feel complete so people come back tomorrow.
- Spec: (a) Hub top row for returning users: a single "CONTINUE" card showing the last thing in progress (thread stop, Long Watch record, First Contact chapter, Vault file) with one tap to resume. (b) "SURPRISE ME" button on the hub and at the bottom of every CONNECTED FILES block: opens a random unopened record, weighted toward records connected to what the user has read; the index already has a Random Signal concept, so reuse it. (c) After 8 records in one session, the next CONNECTED FILES block carries one extra plain line: "You have read 8 files this session. Your trail is saved on your board." No prompt to stop, no prompt to continue, just the fact and the save. (d) Reading position and trail survive app kill.
- Where: hub markup, agent.js, ps-next.js, deck-routes.js.
- Done when: cold launch to resumed reading is two taps; Surprise me never repeats within 30 picks.

#### H5. Field Test: an endless, untimed quiz built from the archive
Status: DONE (PR 133): 587 questions, check script passes. Differences: Where was this is a four-country choice (no mini map); Vault files are left out of the status questions.
- Goal: a play mode for people who finish the dailies and want more, that teaches the record and feeds the rabbit hole. Unlimited, but every question ends on a door into a file.
- Spec: generated at build time from sourced fields only: "Which came first?" (two dated records), "Which agency wrote this?" (a Vault short line with the agency removed), "Explained or unresolved?" (using the Vault status badge and Long Watch badge, with the badge explainer shown after), "Where was this?" (pick the hub on a mini map), "Who said it?" (on-record quotes from people-data.js). At least 400 questions. No timer, no lives. After each answer: correct or not, one sourced sentence, and "Open the file". Running score per session and an all-time count in the Agent File; no leaderboard. Questions whose answer the user got wrong come back once, later, as review. Name in the UI: "ARCHIVE DIVE" is too close to the Krillion dive theme (D1); call it "FIELD TEST".
- Where: tools/fieldtest/build.mjs, fieldtest-data.js + fieldtest.js (lazy), entry points: hub PLAY row beside Decrypt and Deep File, and the end of Deep File.
- Done when: 400+ generated questions pass a script check that every answer is derivable from a sourced field; 100 questions in a row play without a repeat, offline, with flat memory.

### Batch 4 (added 2026-12-04 20:06 UTC)

#### C5. Case Threads and cross-deck consistency fixes (cut-line item)
Status: DONE (94dd207): six edits in, consistency report in STATUS
- Spec:
  1. Hill timing is inconsistent across the app. threads-data.js `taken` says the couple "arrive home about two hours late"; First Contact chapter 3 says the drive "took about seven hours, three more than it should have" (`clock: { expect: 4, took: 7 }`); check what the Long Watch `hill` record and Atlas `ps-034` say. Pick the figure given in the pinned Wikipedia revision (or better, in the 1961 NICAP report by Walter Webb if it can be linked), use it everywhere, and cite it in each place.
  2. threads `taken`, Hill stop: "came out under hypnosis three years later" becomes "came out under hypnosis in 1964, more than two years later, after Betty had described vivid dreams".
  3. threads `nuclear`, Kirtland stop and its end point: "Air Force agents later admitted feeding a civilian false documents" and "Air Force agents admitted planting false stories" must match the record. If the Atlas record names one agent (Richard Doty of AFOSI), write "A former Air Force special investigator later said he passed the man false information", and make sure the record carries a source for that admission.
  4. threads `solved`, last stop: a thread titled "Solved" should not end on a stop that says "still unidentified" without the official finding. After C4 lands, use: "The Pentagon's own UAP office found that GOFAST shows no unusual speed. What the object was is still not identified, so call this one half solved." Keep the AARO source on the Vault record.
  5. threads `scientists`, Hynek stop: "He was hired to explain reports away" is editorial. Use "He was brought in to check reports against astronomical explanations, and came to argue they deserved real science."
  6. threads `before`, Obsequens stop: "about 400 years after" becomes "more than four centuries after" (same fix as C3 item 2).
- Also: add a script check (`tools/index/check-consistency.mjs`) that prints every number-bearing claim that appears with different values for the same case id across decks (durations, counts, dates), and run it once. Report the output in STATUS.md; fix real conflicts, ignore false positives.
- Done when: the six edits are in with sources and the consistency report is in STATUS.md.

### Batch 5: THE SKY TONIGHT (approved by Amin 2026-12-04 20:25 UTC: "make it pristine and of the most top quality, make it beautiful and serious")

Queue position: after every cut-line item (C2, C3, C4, C5, R4, R5, L3, R6, R7) is DONE, and interleaved with W3 batch wiring. Assigned to the BUILDER. Build S1, S2, S3 in order; each merges on its own.

What it is, in one sentence: tell the app roughly where you are and it shows what is really overhead tonight (the Moon, the bright planets, the space station, bright satellites, fresh Starlink trains, meteor showers), each with a calm, sourced note on why it gets reported as a UFO.
Why it matters: it is the most credible thing a UFO app can do, it gives a real reason to open the app every evening, and it turns "what did I just see?" into the front door of the Atlas.
Tone: an observatory, not a game. No "alert" language, no claims about any specific sighting. The feature says what was in the sky; it never says what someone saw.

#### S1. Sky engine and data (no UI beyond a debug list)
Status: DONE (PR #129); accuracy table and privacy test in STATUS.md
- Computation, all on the device:
  - Sun, Moon (with phase) and planets: use the Astronomy Engine library (github.com/cosinekitty/astronomy, MIT licence), vendored as one file, lazy-loaded. Show only naked-eye planets (Mercury, Venus, Mars, Jupiter, Saturn) when above the horizon in a dark or twilight sky. Compute altitude, azimuth, magnitude, rise and set times.
  - Satellites: SGP4 propagation with satellite.js (github.com/shashwatak/satellite-js, MIT), vendored, lazy-loaded, run in a Web Worker. For each object compute the passes for the next 24 hours at the observer: rise, peak and set time, peak altitude, direction of travel, and visibility (observer in darkness or twilight with the Sun at least 6 degrees below the horizon, satellite sunlit, peak altitude at least 10 degrees). Give an estimated brightness for the ISS and Tiangong and plain words ("very bright", "bright", "faint") for the rest; do not show false precision.
  - Starlink trains: a train is a group of satellites from one launch still flying close together. Detect them from the data: satellites sharing an international designator launch number, launched in the last 21 days, whose orbits still agree closely (same plane, altitude within a few km). Treat each group as one object: "Starlink train, about 20 satellites, launched 28 Nov". Older, dispersed Starlinks are not listed individually; they are covered by one explanatory card.
  - Meteor showers: a bundled table of the major annual showers (name, active dates, peak date, radiant, typical hourly rate) from the International Meteor Organization working list, each row sourced (imo.net). Show a shower only inside its active dates.
  - Rocket launches and re-entries are out of scope for v1 (they need a live launch feed). Leave a clearly marked extension point.
- Orbital data source: CelesTrak GP element sets (celestrak.org), derived from U.S. Space Force public catalogue data. Rules:
  1. The app never calls CelesTrak directly. Read https://celestrak.org/usage-policy.php before writing the fetcher and follow it (fetch each group no more often than it updates, identify the client honestly, cache). A GitHub Actions workflow (`.github/workflows/sky-data.yml`, modelled on intel-archive.yml) fetches the needed groups two or three times a day (space stations, the visual / brightest group, and Starlink or the supplemental Starlink set), reduces them to what the app needs (name, NORAD id, international designator, epoch, the mean elements) and commits `data/sky/elements.json` (target under 250 KB gzip; drop Starlinks older than 21 days from the per-satellite list). No SENTINEL Worker change (D4).
  2. The app downloads `data/sky/elements.json` from the site (GitHub Pages), keeps the last copy on device, and a copy is bundled into each app build as the offline fallback.
  3. Freshness is shown honestly: "Orbit data from 4 Dec, 14:00 UTC". Element sets older than 3 days: station and satellite passes are marked "approximate, data is N days old". Older than 7 days: satellite passes are hidden and the screen says why; planets, Moon and meteor showers still work forever with no network because they are computed.
  4. Attribution in About and on the Sky screen's sources sheet: "Orbital data: CelesTrak (celestrak.org), from U.S. Space Force catalogue data. Planet and Moon positions: Astronomy Engine (MIT). Satellite propagation: satellite.js (MIT). Meteor showers: International Meteor Organization." Ship the MIT licence texts in the bundle. Add all of it to coord/ASSETS.md (L1).
- Location, privacy first:
  - Two ways to set a place, equal weight: "Use my location" and "Choose a city" (search over the bundled Natural Earth populated-places list already used by atlas-sky.js, plus manual latitude and longitude). The feature is fully usable without ever granting location.
  - Before the system prompt, one explainer sheet: title "Your sky depends on where you stand". Body: "Project Signal uses your approximate location to work out which planets and satellites are above you. The calculation happens on your iPhone. Your location is not sent to us or to anyone else, and it is not stored on a server." Buttons: "Use my location" and "Choose a city instead".
  - iOS purpose string (Info.plist `NSLocationWhenInUseUsageDescription`, set in native/scripts/setup-ios.sh): "Project Signal uses your approximate location to show which planets and satellites are above you tonight. It is used on your device only and is never sent to us."
  - Request when-in-use only, and reduced accuracy is enough: round the position to 0.1 degree (about 11 km) before any use or storage. Store only the rounded position, on device, in the agent record under `sky`, excluded from iCloud sync and from export unless the user chose a named city. A "Forget my location" control sits in the Sky settings and in About.
  - No network request may carry the position. The data file is the same for everyone. Add a test that fails if latitude or longitude appears in any request URL or body.
- Privacy policy and store updates (same commit as S2): privacy.html new section "Location (optional)": what it is used for, that it stays on the device, that it is rounded, how to turn it off. native/APP-STORE.md Part 4: the answer for Location stays "Not collected", because Apple's definition of "collect" is data transmitted off the device, and it is not; add that reasoning in one line so the label is filled in correctly. PrivacyInfo.xcprivacy (R4): no collected data type added. Review notes: "The Sky Tonight asks for location only after the user taps Use my location; a city can be chosen instead."
- Accuracy tests (required before S2): for three fixed places and times, compare the engine's output with published predictions and record the differences in STATUS.md: ISS pass times against NASA's Spot the Station (within 1 minute and 3 degrees), planet rise and set against the U.S. Naval Observatory data services or JPL Horizons (within 2 minutes), Moon phase against USNO. If the ISS check cannot be done from the build sandbox, state that and leave it as a device check.
- Where: new `sky/` folder: sky-engine.js (worker), sky-data.js, vendor files; data/sky/; the workflow; setup-ios.sh; privacy.html; APP-STORE.md.
- Done when: `PSSky.tonight({lat, lon, date})` returns a sorted list of objects and passes offline from the bundled data; the accuracy table is in STATUS.md; nothing runs on the main thread longer than 8 ms; the worker is terminated when the screen closes.

#### S2. The Sky Tonight screen
Status: DONE (PR #129) except the optional daily pass notification; location prompt needs a check on a real iPhone
- Entry points: a full-width tile on Mission Control ("THE SKY TONIGHT · Venus sets 19:42 · Space station 18:07" once a place is set; "See what is really overhead" before); a row in the TODAY block only when something notable is due in the next 12 hours (a station pass above 40 degrees, a fresh Starlink train, a shower peak); a "Check the sky for this night" link in Atlas dossiers (S3); deep link `projectsignal://open/sky`.
- Layout, top to bottom, one calm screen:
  1. Header: place name and local time, "Tonight, Friday 4 December", darkness times (sunset, end of twilight), Moon phase as a small drawn disc with illumination percent.
  2. The dome: a square sky chart, zenith at centre, horizon as the rim, N/E/S/W on the rim, drawn on one canvas. Dark navy field, a few hundred real bright stars as tiny static points for orientation (Yale Bright Star Catalogue, public domain, magnitude 4 and brighter, bundled), planets as small coloured discs with labels, tonight's visible passes as thin arcs with an arrowhead and the time at the peak. No constellation art, no glow, no parallax, no twinkle. The chart is static for the chosen moment; it is redrawn only when the time changes.
  3. Time scrubber under the dome: now to tomorrow's sunrise, one continuous track with a large thumb (reuse the G1 range control), ticks at each event. Dragging moves planets and reveals passes; a "Now" button returns.
  4. "Up next" list: the next visible events in time order. Each row: icon from ps-icons.js, name, time, where to look in plain words ("Low in the west, climbing to high overhead, moving toward the north-east, visible for 4 minutes"), brightness words. Tapping a row highlights its arc on the dome and opens its card.
  5. "Up all night" list: planets and the Moon with rise and set times.
  6. Footer: data freshness line, "How this is calculated" (sources sheet), "Change place", "Forget my location".
- Object cards (sheet, same component as dossiers): name, what it is in one sentence, when and where to look tonight, and a section titled "Why this gets reported as a UFO" with two or three sourced sentences, then CONNECTED FILES (S3). Required cards and the documented point each must make, every one with its source linked:
  - Venus: the most frequently misidentified object in the sky; cite a Project Blue Book or Condon Report passage on astronomical misidentifications (Vault `condon-1969`, `bluebook-end-1969`) and the Jimmy Carter 1969 sighting analysis as one named example, attributed to its author.
  - Jupiter and Mars: bright, steady, sometimes low and coloured by the atmosphere; link the JAL 1628 and Tehran skeptical readings already in the app, attributed to Philip Klass.
  - The Moon near the horizon, and bright stars low down (Sirius, Capella) scintillating in colour: cite an observatory or NOAO/NOIRLab explainer on scintillation.
  - The International Space Station and Tiangong: a steady bright light crossing in minutes, fading as it enters Earth's shadow; cite NASA Spot the Station.
  - Starlink trains: a line of lights soon after launch; cite a named news report of a train reported as UFOs plus SpaceX or an astronomy body (AAS / IAU CPS) describing the effect. Also the dispersed-Starlink flare card: brief flashes near the horizon after dusk reported by pilots; cite a published account.
  - Bright satellites and rocket bodies: steady movers and tumbling flashers.
  - Meteors and fireballs: cite the American Meteor Society or IMO; link the 1913 meteor procession record.
  - Aircraft: landing lights seen head-on appear to hover; not computed, a static card, cite an FAA or pilot-training source.
  - Each card ends with the same honest line: "This shows what was in the sky. It cannot tell you what you saw."
- Empty and edge states: daytime ("The sky is too bright right now. First visible event: Venus at 17:12"), cloudy is not known and is never implied, polar day and night, no place chosen (dome hidden, explainer shown), stale data (see S1), reduced motion (scrubber steps, no arc draw-in).
- Visual direction: follows PROJECT-SIGNAL-ART-BIBLE.md. One key colour for the deck (a deep indigo; do not reuse gold, emerald news green or ultraviolet). Type sizes from the existing scale, 11 px floor. Motion: the only animations are a 200 ms fade when the dome redraws for a new time and the highlighted arc drawing once over 400 ms; nothing loops. 60fps while scrubbing on an iPhone 12 class device: precompute all positions for the night at 1 minute steps in the worker when the screen opens, so scrubbing only redraws a canvas. Heap flat after open and close ten times.
- Accessibility: every event in the lists is fully described in text, so the dome is decorative for VoiceOver (aria-hidden) and the lists carry the information. Dynamic Type respected. Colour is never the only signal.
- Optional gentle return hook, off by default: a local notification "The space station passes over you at 18:07, high in the south-west" at most once a day, only for passes above 40 degrees, scheduled on device (A8 pattern), with its own switch in Alerts. No server involvement.
- Where: sky/sky.js, sky/sky.css (lazy), hub markup, agent.js (TODAY row), about.js, deck-routes.js, native-bridge.js (location plugin call and deep link), SignalNativePlugin.swift (CoreLocation, when-in-use, reduced accuracy), sw.js precache.
- Done when: the screen works with location, with a chosen city, and offline; a critic pass by the builder as a "world-class product designer" is logged with before and after; screenshots at 393 x 852 for night, day and stale-data states are in STATUS.md; no console errors; the location test from S1 passes.

#### S3. Sky links: Rabbit Hole, Atlas, and "what was up that night"
Status: DONE (PR 130, merge 8f02a3e) for the sky that night in Atlas and World dossiers, the linked case files on Sky cards, and the new thread "Things in the sky that fool people". Not built: sky nodes inside the Connected Files graph, Deep File prompts, Field Test questions. Moon, ISS and Starlink cards have no data-derived cases yet.
- Spec:
  1. Sky objects become nodes in ps-graph.js (deck `sky`: venus, jupiter, mars, moon, iss, starlink, satellite, meteor, aircraft, scintillation). Edges come from data, not opinion: an Atlas, World or Long Watch record links to a sky node only when its own text or `skeptic` line names that explanation (for example a record whose skeptical reading says Venus, Jupiter, a meteor or fireball, a satellite re-entry, or Starlink). Build the edges with a script that matches those words in the sourced fields and writes the reason from the record ("Skeptics proposed Jupiter for this case"). Each object card's CONNECTED FILES then lists those cases, and each such case lists the sky object.
  2. Atlas and World dossiers with a known date and place get one quiet line: "The sky that night" with a button. It opens the dome for that place and date showing the Sun, Moon and planets only (these can be computed for any date). Satellites are shown only for dates within a few days of the current orbit data; for older dates the line says "Satellite positions cannot be reconstructed for this date." The dome carries the caption: "Calculated positions of the Moon and planets. This does not explain the case." Never draw an arrow from a planet to "the UFO".
  3. A new Case Thread, "Things in the sky that fool people" (6 stops: Venus and the Carter sighting, Jupiter and Tehran as proposed by Klass, the 1913 meteor procession, the Greenwich 1882 "torpedo" as an aurora feature, a satellite re-entry case from the data, a Starlink train report), ending on the Sky Tonight.
  4. Deep File gains prompts that use the new nodes only if at least 6 accepted answers exist ("Name a case where skeptics proposed a planet").
  5. Field Test (H5) gets a "Planet, satellite or plane?" set built from the object cards.
- Done when: every sky object card has at least 3 connected cases with data-derived reasons; "The sky that night" appears on every dated record and its caption is present; the new thread plays end to end.

### Batch 6 (01:50 UTC, 5 Dec): follow-ups from the review of PRs 129 to 133

What is left in this plan, in order: F1, F2, F3 (small, do first), then A8, L1, L2, C3 items 3 to 5, A9, F4, F5, A10. Everything on the submission cut line is done; nothing below blocks submission except L1 (the asset ledger should exist before Amin submits) and F1 (a factual fix).

#### F1. Carter record: the second explanation is a barium cloud, not a weather balloon
Status: DONE (PR 134)
- Spec: Atlas `ps-030` and the first stop of the thread "Things in the sky that fool people" say "others pointed to a weather balloon". The source says otherwise: Robert Sheaffer's page (http://www.debunker.com/texts/carter_ufo.html, opened 5 Dec) points to a barium cloud released by a research rocket as "even a better fit" than his own Venus reading. Change both to "others have proposed a barium cloud released by a research rocket". Add the Sheaffer page to the record's sources (it currently leans on Wikipedia). Rebuild the Field Test bank and sky links afterwards.
- Done when: no "weather balloon" remains in ps-030 or the thread; the check scripts pass.

#### F2. Store listing: one line each for Field Test and Surprise me
Status: DONE (PR 134)
- Spec: answer to the builder's question, yes. Add to the App Store description in native/APP-STORE.md: "Field Test: an endless, untimed quiz drawn from the files, where every answer opens its source." and "Surprise me: one tap to a file you have not opened yet." Keep `tools/store/check-counts.mjs` passing. Do not quote the 587 figure in the listing; it will change.

#### F3. Field Test: make "Which came first?" a real question
Status: DONE (PR 134): pairs within 15 years, 190 questions of this type
- Spec: many pairs are centuries or decades apart (1882 against 1962, 1969 against 2016), which is a giveaway. In tools/fieldtest/build.mjs build pairs only from records within 15 years of each other, and never pair two records from the same year. Keep the count above 100 for this type; if it falls below, widen to 25 years.
- Done when: the rebuilt bank passes check.mjs and a sample of 20 "which came first" questions has no pair more than 25 years apart.

#### F4. Sky dome: name a few anchor stars
Status: TODO (P2)
- Spec: the dome shows unlabelled stars, so a newcomer cannot orient. Label at most five of the brightest stars above 15 degrees at the chosen time (for example Sirius, Vega, Capella, Arcturus, Polaris when up), in the dimmest text tone, drawn with the same collision avoidance as planet labels and dropped first when space is short. No constellation lines.

#### F5. Sky leftovers from S2 and S3
Status: TODO (P2)
- Starlink rows: act on the 05:23 UTC diagnostics; if the train filter cannot be made reliable, leave trains out and keep the explanatory card, which is the honest state.
- Sky nodes in ps-graph.js, the Deep File prompt and the Field Test "Planet, satellite or plane?" set: build only if time allows; do not invent links for the Moon, ISS or Starlink cards, which have no data-derived cases.
- The optional once-a-day station pass notification rides with A8, off by default.
- Credit text on Convergence echo thumbnails (left over from L3): print the `credit` the data already carries.

### Batch 7 (04:45 UTC, 5 Dec): depth, after F1 to F3 and L1

Owner's standing emphasis: an app people can get lost in for hours. These three add reasons to keep going that come from the data itself. No streak pressure, no timers, no notifications. Build in this order, after F1, F2, F3 and L1, ahead of A8, A9, F4, F5 and A10.

#### P1. Field passport: countries you have opened a file from
Status: TODO
- Goal: 280 international records in 100 countries is a map people will want to fill in.
- Spec: in the Agent File, a "FIELD PASSPORT" row: "14 of 100 countries". It opens a sheet listing regions, each with its countries as plain text rows, read ones marked with the existing check icon and a count ("Brazil, 3 of 5 files"). Tapping a country opens the globe focused there with only its dots lit. On the globe, a quiet toggle "Show unread only". Counts come from data/counts.json and the local read set; nothing is sent anywhere. When a region is completed, one line in the existing session-line style ("You have opened a file from every country in Oceania"), once, no confetti.
- Where: agent-file.js, atlas-world-boot.js, ps-next.js (read set).
- Done when: counts match data/counts.json; opening a file updates the passport without reload; works offline; heap flat.

#### P2. Shelves: complete sets drawn from the tags
Status: TODO
- Goal: give the completionist somewhere to go after a thread ends.
- Spec: a "SHELVES" row on Mission Control under Case Threads. Each shelf is a set built by script from fields already in the records, never hand-picked: by status ("Explained: every case with a documented conventional explanation"), by motif tag (pilots, radar, official inquiries, hoaxes, meteorites and space rocks, archives opened by governments), by era (before 1900, 1947 to 1969, since 2017). Show a shelf only if it has 8 or more records. Each shelf shows "n of m read", lists unread first, and ends with Surprise me limited to that shelf. Build with tools/index/build-shelves.mjs into a generated file; the title and one-line description of each shelf state the rule used.
- Done when: every shelf's membership follows from a field value (the script prints the rule); at least 10 shelves; no record appears on a shelf whose rule it does not meet; lazy-loaded.

#### P3. On this day: widen what A2 already built
Status: TODO
- Correction: the ON THIS DAY row already exists (A2, data/onthisday.json). Do not rebuild it.
- Spec: make sure the generator reads all 280 World records and the Vault as well as Atlas and Long Watch, exact dates only. Prefer a file the reader has not opened when several match. Run it over all 366 days and log in STATUS.md how many days have an exact match and how many fall back to "this week in". If World and Vault are already included, mark DONE with the two numbers.

#### F6. Hero line on Mission Control (owner request, 05:20 UTC 5 Dec): goes into the next build
Status: ON HOLD (05:30 UTC). Amin rejected the wording below. Do not ship it. The line he picks will be written here.
- Replace "Today's UFO news, famous cases on a map and the real declassified files. Every claim shows its source." with:
  **"Governments kept files on this. Read them. 353 encounters across 100 countries, today's news, and every claim traced to its source."**
- The two numbers are filled from data/counts.json (`encounters`, `countries`) at render, with the sentence above as the static fallback, and added to `tools/store/check-counts.mjs` so they can never go stale.
- Store listing, same commit (native/APP-STORE.md): make the first two sentences of the description the same words ("Governments kept files on this. Read them."), followed by the existing independence sentence. Promotional text option: "Governments kept files on this. Read them: 353 encounters across 100 countries, each traced to its source." (under 170 characters).
- Why it is truthful: the Vault holds 69 public government documents linked to their originals; counts.json gives 353 encounters and 100 countries; sources are on every record. It makes no claim about what the objects are.
- Do not use: "the truth", "proof", "they don't want you to know", "cover-up", or any claim that a case is unexplained as a whole.
- Done when: the line fits in four lines or fewer at 393 px wide without covering the first tile; VoiceOver reads the numbers; the count check passes.

