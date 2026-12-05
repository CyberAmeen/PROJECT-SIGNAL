# REPORT — Project Signal pre-launch push

## Summary

As of 05:48 UTC, 5 December 2026.

**What shipped (PRs 101 to 139, all reviewed).**
- Approval: unfinished AI panels removed; in-app About with privacy, support, sources and credits; privacy policy matched to real behaviour; privacy manifests for app and widget; production push entitlement checked; store listing, keywords and review notes rewritten; Intel feed hygiene.
- Credibility: quotes and figures fact-checked and corrected; fairness pass on Persons of Interest; the eight PURSUE releases dated from press sources; Atlas photographs bundled locally with author and licence; a consistency script across decks.
- Depth and return: Connected Files on every record, Case Threads (eleven), Evidence Board, Deep File (the daily obscure-answer game, original name and format), Continue and Surprise me, Field Test (587 questions), a Today block, share cards without emoji.
- Atlas World: 280 international records in 100 countries on every continent, each sourced, honestly labelled and illustrated, up from 79. Globe glitches fixed (long press, stray label, year slider). The globe holds 60 frames a second in tests.
- The Sky Tonight: planets, Moon, space station passes and meteor showers computed on the phone, checked against the U.S. Naval Observatory and JPL to within two minutes; location optional and never sent; every "why this gets reported as a UFO" line sourced.

**What is left before App Store submission.** (updated 05:48 UTC, 5 Dec)
- Nothing from the builder. Version 1.0.0 build 761 (commit 766713d) is uploaded to TestFlight and is the build to submit. It includes the asset ledger, the font licence text, new store screenshots, the Next Case flight on the globe, the Video of the Day fixes, and the hero line "Pilots saw it. Radar tracked it. Governments filed it. Now you can open the file." Fallbacks if 761 misbehaves: build 741, then 701.
- A ten-minute look at build 761 on a real iPhone, since none of this has been seen on a device: long press on the globe, the flight between cases, the Video of the Day image, the Sky location prompt, edge-swipe back, haptics, Deep File typing, the About version line.
- Not verified from the cloud tools: war.gov pages, and the public-domain rationale text for the McMinnville photograph (kept on the Commons API's word; swap for a rendering if you see a dispute on its Commons page).
- Held for 1.1, finished on branches: Field passport (p1-passport), Shelves (p2-shelves). Also for 1.1: wider On this day, notification polish, anchor star labels on the Sky dome, Starlink trains, two new store screenshots (globe and Sky Tonight).

**Only Amin can do.**
- In App Store Connect: untick "Sign-in required" under App Review Information (the app has no login); on the version page tick Game Center, attach the Decrypt leaderboard and press "Add for Review" on it; choose the category (recommended: Reference primary, News secondary); fill the privacy answers from native/APP-STORE.md Part 4; press Submit.
- Give a contact email for the support page.
- Decide whether to license any photographs of people (none are used now).
- Authorize any change to the SENTINEL Worker, for example the word "Commander" in push text.

## Strategist report

Interim, 2026-12-04 18:14 UTC. Updated as the builder ships.

### What was planned
22 tasks in coord/PLAN.md across four areas, plus 5 decisions.
- Approval risks (R1 to R7): strip the leftover AI / Grok preview panels; add an in-app About screen with privacy, support, credits and the real / rendering / fiction key; make the privacy policy match iCloud sync, Game Center and third-party requests; add privacy manifests; check the push entitlement and Game Center setup; Intel third-party content hygiene; store listing corrections.
- Credibility (C1 to C4): 13 specific edits to First Contact (GOFAST, Tic Tac evidence wording, Grusch, attributions, direct quote sources, the closing line); a fairness pass on Persons of Interest taglines; precision fixes in the Long Watch opening and the Atlas legend; currency fixes in the Vault.
- Hooks (A1 to A10): a TODAY block on Mission Control; DEEP FILE, an original daily game where rarer correct answers score more; image share cards without emoji; "what next" rails on every ending; cliffhangers and resume; a real Field Agent clearance path; first-ten-minutes fixes; honest notifications and a Today widget; performance guardrails.
- Licensing (L1 to L3): an asset ledger with a failing check, a marks and logos sweep, and bundling the 73 hot-linked Atlas images with full licence lines.

### What the audit found to be in good shape
- Fonts are OFL and already bundled into the app build. All sound is synthesised. The FLIR1 video is a U.S. Navy public-domain work.
- Long Watch images carry author, licence, licence link and Commons page. Vault scans are U.S. federal works or expired-copyright Australian records, and say so.
- Persons of Interest keeps claims, verified facts and critics apart, uses no photos without a filled credit, and sources quotes. The Long Watch opening labels the Tulli papyrus a hoax and the "ancient astronaut" readings as modern.
- No analytics, no ads, no account. No emoji in the interface (one emoji grid in the Decrypt share text, covered by A3).

### Limits of this review
- The site could not be run in a browser from the strategist's sandbox, so screen-level problems (clutter, safe areas, frame rate) are left to the builder's device walkthrough. Findings here come from the code and data.
- Fact checks were done against the strategist's knowledge of the primary sources plus targeted web checks (AARO GOFAST resolution, the 8 May 2026 PURSUE release, Apple's guidelines dated 16 October 2026, the Krillion game). The 69 Vault files and 92 Long Watch records were sampled, not read end to end.

### Only Amin can do
- Apple Developer account steps in native/APP-STORE.md Part 1, and the final Submit.
- Choose the primary category (recommendation: Reference primary, News secondary).
- Provide a contact email for the support page; today support is GitHub issues only, which needs a GitHub account. App Review expects an easy way to reach the developer.
- Decide whether to add licensed photos of people (see HANDOFF-PERSONS.md). The recommendation is to launch with insignia only.
- Authorize any SENTINEL Worker change. One is suggested: alert text still addresses the user as "Commander" while the app now says Cadet or Agent.

### What shipped / what is left
As of 2026-12-04 23:44 UTC.

Shipped and reviewed (PRs #101 to #123):
- Owner priority, Atlas glitches: no long-press selection or iOS menu on the globe, map, chips and controls on every deck (two passes); long press previews the nearest record; the stray U.S. ATLAS label is gone; the year range is one track with two large thumbs and an uneven scale that gives 1900 onward most of the room.
- Owner priority, Build the Atlas World: the globe went from 79 to 180 international records in 73 countries (batches 00 to 05 live), with clustering by zoom, per-region lazy loading, a validator in CI, an image on every new record (existing licensed images or labelled original renderings), and every count read from data/counts.json. Batch 06 (Central America and the Caribbean, 12 records) is reviewed and ready, which makes 192. One record is held for a fact fix. Target is 200+ new records; 114 written so far.
- First ten minutes: one-tap launch, Start Here first, safe-area fixes, Back closes sheets, offline news, edge-swipe back in the app.
- Depth: Connected Files on every record, ten Case Threads, the Evidence Board, next-step rails, resume lines, a clearer Next Case button in the Atlas.
- Daily play: the TODAY block, DEEP FILE (45 days of prompts), Field Agent clearance with a visible rule list, image share cards with no emoji.
- Credibility and approval: the unfinished AI / Grok panels removed; 13 fact fixes in First Contact; Case Threads copy fixes; an in-app About screen; a privacy policy that matches the app.

Open pull request: #124 (privacy manifests, People fairness pass, Long Watch precision fixes), waiting on an iOS build.

Required before submission and not yet done (the cut line): merge #124 (R4, C2, C3); finish C5 (consistency script); C4 (Vault currency); R5 (push entitlement and Game Center check); L3 (bundle the 73 hot-linked U.S. Atlas images with licence links); R6 (Intel third-party content); R7 (store listing and screenshots).

Queued after the cut line: The Sky Tonight (S1 to S3, fully specified), then H4 Session flow, H5 Field Test, A8 notifications and widgets, L1 asset ledger, L2 marks sweep, A9 performance numbers, A10 small delights.

Work paused at about 21:30 UTC (no commits from the builder or researcher after that), most likely on usage limits.

Needs a real iPhone (TestFlight) look: a 2 second press on the globe and on a chip (the Copy / Look Up menu exists only in iOS), the edge-swipe back gesture and haptics, Deep File typing with the keyboard up, and the About version line.

## Builder report

(pending)

### Update 01:15 UTC, 5 Dec 2026
- Shipped since the last entry: privacy manifests (R4), People fairness and precision fixes (C2 to C5), Game Center gating (R5), Intel hygiene (R6), R7, local licensed Atlas images (L3), and Atlas World batches 0 to 12. The globe now holds 280 international records in 100 countries, every one with a labelled image and sources. Every item on the submission cut line is done.
- PURSUE: all eight release dates confirmed from press pages (EarthSky and others); war.gov itself could not be opened from the cloud tools.
- In progress: The Sky Tonight (S1 engine built on a branch, S2 screen under way, card sources in coord/SKY-SOURCES.md).
- Left after that: H4 session flow, H5 Field Test, A8, A10; one iPhone pass by Amin (see the TestFlight line above).
