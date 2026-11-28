# HOOKED — design doc

Goal: a reason to open Project Signal every day, layered over the hub and the three sections without changing any factual content. Four systems: AGENT FILE (identity + progress), DAILY DECRYPT (a puzzle from a real declassified line), ANOMALIES (rare collectibles), THE SIGNAL (a fictional serial).

## 1. Time and days
- **Day N** = local calendar days since launch day (**Sat 28 Nov 2026 = DECRYPT #1 = Fragment 1**), counted on the visitor's own calendar, so everything resets at local midnight.
- Clock override for testing: `?now=2026-12-05T09:00` or `window.PSClock.set(date)`.

## 2. Agent identity + Agent File (`agent.js`, eager, ~6 KB)
- **ID**: `AGENT 7Q-41`, made of 2 characters from an unambiguous alphabet plus 2 digits, generated once. Collisions don't matter; it's a callsign, not an account.
- **Storage**: IndexedDB (`ps-agent` / `kv`), mirrored to localStorage. Each read takes whichever copy is newer, so a cleared IndexedDB or a cleared localStorage alone loses nothing. Works in the browser and the installed app.
- **Record (v1)**:
  - `{ v:1, id, created, decrypt:{ days:{N:{g:[guesses], ok, at}}, cur, best, last }, codex:{ anomalyId:{ at, where } }, log:{ n:{ at, where } }, docs:{ N:{ docId, page, word } }, prefs:{ notifDecrypt, notifTime, notifSignal } }`
  - `docs` is the seed for the future Declassified Files section: every solved Decrypt saves its document reference.
- **Export / Restore**:
  - A transfer code `PSA1-…`: the record compressed (deflate when available) as base64url, with a checksum. It's short enough to copy, AirDrop or message.
  - Also a `.psagent` file download.
  - Restore merges rather than overwrites: union of solves, captures and fragments, best streak kept.
- **AGENT pill** in the hub top bar, matching the Audio and Standby pills. It opens the AGENT FILE dossier:
  - agent ID card and Decrypt streak/stats;
  - Anomaly Codex: foil cards (PRISM foil), with silhouettes for slots not yet captured;
  - Transmission Log: every fragment received, replayable, plus hints for ones not yet found;
  - Declassified documents solved;
  - a reserved, locked "FIELD AGENT CLEARANCE" panel;
  - Export / Restore.

## 3. Daily Decrypt (`decrypt.js/.css` + `decrypt-data.js` + `dc/`, all lazy)
- **Content**:
  - 90+ puzzles, each one real line from a public-domain U.S. government document. Sources: ODNI 2021/2022, AARO 2023/2024 and the Historical Record Report, the NASA 2023 study, and the FBI Vault and CIA reading room where the text is recoverable.
  - Each puzzle stores a doc id, page, line, answer, a note and a source link.
  - Verification is scripted: the word must appear in the extracted text of that page; 4–8 letters; not a stopword; in the word list.
- **Reward**: a crop of the real page, rendered from the PDF, with the answer's own bounding box. The redaction bar sits exactly over the word and burns away on solve.
- **Answers**: XOR-obfuscated per day and base64'd in `decrypt-data.js`, with no plain answers in the page source.
- **Guesses**: 6. Only real words are accepted (ENABLE word list, public domain, lazy-loaded). Tiles: emerald = right spot, violet = in word, dim = absent. Gold stays reserved for Gold Signal.
- **Streaks**: current and best. A missed day just restarts the count ("New streak — welcome back"), with no guilt copy.
- **Share**: `PROJECT SIGNAL DECRYPT #N X/6`, the emoji grid (🟩 🟪 ⬛), and the link. Uses `navigator.share`, falling back to the clipboard.
- **Look**: an emerald terminal frame around an off-white typewriter document, redaction bars, 3D tile flips (transform), and a burn-away reveal (a CSS mask sweep plus ember particles, compositor-only). Reduced motion: tiles colour in place and the redaction fades.

## 4. Anomalies (`anomalies.js` eager ~4 KB; `anomalies-fx.js/.css` lazy on first spawn)
- **28 anomalies** across the hub, Intel, Atlas and Long Watch. Five tiers, each rolled once per eligible "visit" (a section opened, a slide or era reached), at most 2 spawns per session:

  | Tier | Odds per visit |
  |---|---|
  | Common | 1 in 12 |
  | Uncommon | 1 in 30 |
  | Rare | 1 in 80 |
  | Legendary | 1 in 200 |
  | Mythic | 1 in 600 |

- **Conditions**: some only at night (21:00–05:00 local), some only on dates (24 Jun World UFO Day, 2 Jul, 31 Oct, a full moon), and some only during a live event (a Gold Signal on the feed).
- **Behaviour**: each is an original SVG with a short, playful path across non-text areas, catchable for 5–12 s. It never covers controls and never blocks a tap: the layer is pointer-events none except the anomaly itself.
- **Capture**: tap → lock rings, implosion, a foil card flips into view (PRISM foil) → saved to the Codex with where and when.
- **Honesty**: the codex cards and the capture toast say "ANOMALY — a playful collectible, not evidence". Anomalies never appear on top of factual text, images, records or maps' data layers in a way that could be read as part of them.
- **Cost**: spawn decisions are one random number. Art and CSS load only on a spawn, and each anomaly is one element moved by transform.

## 5. THE SIGNAL — Season 1 (`signal.js/.css` + `signal-data.js`, lazy)
- **A fiction**, always labelled "THE SIGNAL — AN ORIGINAL STORY (FICTION)", in its own ultraviolet transmission style (never emerald news styling, never gold). It sits beside the real content, never inside it.
- **Fragment N** unlocks on day N. Each has a type and a location:
  - **Types**: waveform transmission, corrupted log, star coordinates, image, cipher.
  - **Locations**: hub; an Intel end card; an Atlas dossier; a Long Watch era; the Decrypt reveal.
- **Finding fragments**:
  - Hub fragments open straight from the TRANSMISSION tile.
  - Hidden ones show a hint and a "Go there" button. At the location, a small ultraviolet ◈ INCOMING beacon appears in the margin; tapping it receives the fragment.
  - Past fragments stay findable forever, so late joiners can catch up.
- **New fragment day**: the hub plays a one-off signal-interrupt glitch (about 1.2 s, skippable; reduced motion gets a fade) and the TRANSMISSION tile pulses.
- **Transmission Log** in the Agent File replays every received fragment in order.
- Full outline: `SIGNAL-S1.md`.

## 6. Hub DAILY strip
- A slim strip under the portal buttons with two live tiles:
  - **DECRYPT #N**: Unsolved/Solved, 🔥 streak, countdown to the next puzzle. Tapping opens the full-screen overlay.
  - **TRANSMISSION**: "Fragment 6 of 30 received", pulsing when new.
- It uses a container-query grid that sits under 3 portals now and under the future 2×2. The portals stay the stars (smaller type, a lower-contrast frame).

## 7. Notifications
- **Toggles** in the existing Pocket Signal alert settings:
  - "Daily Decrypt is live", at a time you pick;
  - "New transmission received".
- **The Worker**:
  - These need the SENTINEL push Worker to schedule the two new kinds, respecting its 3/day cap, quiet hours and Gold Signal priority.
  - The standing rule forbids Worker changes without explicit authorization, so the Worker patch is prepared and tested on a branch but not deployed.
  - The site stores the preferences now; they take effect when the Worker change is authorized and deployed.

## 8. Performance + safety
- **Eager additions**: agent.js and anomalies.js, about 10 KB together. Everything else loads on use.
- **No layout work on hub load**: the strip renders from local state only.
- **Same tests as before**: Intel swipe, the Atlas scrubber, memory across sections, plus a multi-day clock-override suite (rollover, streaks, fragment unlocks, every rarity), and export → wipe → restore.

## 9. Build schedule
1. Design doc + Season 1 outline (this).
2. Decrypt content pipeline: fetch PDFs, extract text and boxes, choose and verify 90+ lines, render page crops, encode, word list.
3. agent.js + Agent File + hub pill + DAILY strip.
4. Decrypt game.
5. THE SIGNAL engine + 30 fragments + placements.
6. Anomalies engine + 28 designs + Codex.
7. Notification toggles + Worker patch (held).
8. Test (multi-day, rarities, export/restore, perf, memory), recordings.
9. Launch, verify live, report.
