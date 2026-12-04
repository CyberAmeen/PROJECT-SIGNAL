# REPORT — Project Signal pre-launch push

## Summary

(written at the end: what shipped, what is left before App Store submission, and anything only Amin can do)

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
As of 2026-12-04 21:32 UTC.

Shipped and reviewed (PRs #101 to #115):
- Owner priority G1: no long-press selection or iOS menu on the globe, map, chips and controls; long press previews the nearest record; the stray U.S. ATLAS label is gone; the year range is one track with two large thumbs.
- R1: the unfinished AI / Grok panels and legacy markup are gone.
- A7 and the first-ten-minutes pass: one-tap launch, Start Here first, safe-area fixes, Back closes sheets, offline news, edge-swipe back in the app.
- H1 Connected Files on every record; H2 ten Case Threads; H3 Evidence Board; A4 and A5 next steps and resume lines.
- A1 TODAY block; A2 DEEP FILE (45 days of prompts); A6 Field Agent clearance with a visible rule list; A3 image share cards with no emoji.
- C1: 13 fact fixes in First Contact. R2, R3: in-app About screen and a privacy policy that matches the app.
- A TestFlight build uploaded at 19:49 UTC from the nightly path; the simulator build with the back-swipe change compiles and launches.

Build the Atlas World: batch 00 (32 records, 21 countries, total 111) is reviewed and cleared to ship once the builder's globe loader (W2: clustering, lazy data, counts from one file) lands. Batches 00 and 01 are live (127 records, 51 countries) with clustering and per-region loading. Batches 02 to 05 (Middle East and Central Asia, South Asia, East and Southeast Asia, Oceania: 54 records) are reviewed and cleared except one record held for weak sourcing, which takes the globe to about 180. The researcher has been asked to keep debunked legends to at most one in eight records and favour documented sightings and official files. New records ship with labelled renderings until a real image's licence has been read and logged.

The Sky Tonight (approved 20:25 UTC) is fully specified as S1 to S3 and queued after the cut-line items: on-device planet and satellite calculation, orbit data through a scheduled GitHub Action, location that never leaves the phone, and links from sky objects to the cases they have been proposed to explain.

Required before submission and not yet done (the cut line): C2, C3, C4, C5, R4, R5, L3, R6, R7.

Needs a real iPhone (TestFlight) look: a 2 second press on the globe and on a chip (the Copy / Look Up menu exists only in iOS), the edge-swipe back gesture and haptics, Deep File typing with the keyboard up, and the About version line.

## Builder report

(pending)
