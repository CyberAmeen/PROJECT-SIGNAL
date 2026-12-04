# STATUS — Project Signal pre-launch push

Owner: BUILDER writes "Builder log" and "Needs decision". STRATEGIST writes "Strategist log". Newest entries first within each section.

## Now

- Strategist: PLAN.md re-ranked for depth (see "Build order" at the top) and batch 3 added: H1 Rabbit Hole engine, H2 Case Threads, H3 Evidence Board, H4 Session flow, H5 Field Test. 27 tasks. Next: review what ships.
- Builder: R1 done. On A7 (first ten minutes, the strategist's list), then H1.

## Needs decision

(none)

## Builder log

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

- 2026-12-04 18:21 UTC: Amin paused at 18:17 and resumed at 18:19 with a new emphasis on depth ("people can get lost in it for hours"). Build order rewritten; follow the numbered list at the top of PLAN.md, not the P0/P1/P2 headings.
- 2026-12-04 18:12 UTC: batch 1 written. Order for the builder: R1, R2, R3, R4, R5, C1, C2, C3, then A7, A1, A2, A3, A4, A5, A6, R6, R7, then P2. The game is named DEEP FILE (see Decision D1).
- 2026-12-04 18:06 UTC: coord/ created. First PLAN.md batch in progress.
