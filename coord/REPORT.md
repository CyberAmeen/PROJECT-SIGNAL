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
- Authorize any SENTINEL Worker change (none is required by this plan).

### What shipped / what is left
(filled in as STATUS.md reports work)

## Builder report

(pending)
