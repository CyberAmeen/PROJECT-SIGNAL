# OPERATION BEEF UP → FIRST CONTACT — mission report (2026-11-28)

## Needs from you
Nothing is blocking. Three things fell short of the brief, and all were left out on purpose rather than filled with weak material:
- **Coverage:** Wichita and St. Louis stay one image short. No licensed image of Delphos, Kansas or Piedmont, Missouri exists on Commons.
- **Australian file:** the 1980s RAAF file (580/1/1 part 15) was not added. Australian Crown copyright on it hasn't expired.
- **Decrypt crops:** four FBI file parts are in the Vault, but none of their lines are used as Decrypt puzzles. Their text layer doesn't line up with the scans, so a redaction box could land on the wrong word.

## What shipped (PRs #35–#47, all merged and deployed)

| Phase | Built | PR |
|---|---|---|
| P1 | Emoji purge: 47 custom SVG glyphs (`ps-icons.js`). Decks renamed (First Contact, Intel, Atlas, Watch, Vault) under MISSION CONTROL. The Decrypt share grid keeps its emoji. | #35 |
| P2 | Vault entrance rebuilt as a raymarched WebGL blast door (bolts, gear, steam, volumetric light, hall reveal), with a reduced-motion still and an SVG fallback | #36 |
| P3a | Random Signal (hyperspace jump), "Keep exploring" rails on every dossier/file/entry, and a totals line | #37 |
| P3b | +50 Global Atlas records (79 international). Sources: WORLD2-SOURCES.md | #38 |
| P3c | Reconstructions: 12 in batch 2, 15 overall | #39 |
| P4 | FIRST CONTACT: featured full-width tile, entrance, 8 chapters, Cadet rank, promotion ceremony, BRIEFED badge, live cadet poll on the SENTINEL Worker | #40, #41 |
| P3 | Intel Archive (26 weeks of daily snapshots, JOURNEY BACK) | #41, #42 |
| P3 | +16 Anomalies (44 in total) | #43 |
| P3 | +10 Intel scenes (34 in total) | #44 |
| P3 | Watch Deck +20 entries (47 → 67), each with a real licensed hero image; 4 new Mirror Moments (10 in total); 16 globe ↔ Watch links. Sources: WATCH2-SOURCES.md | #45 |
| P3 | Vault +30 real documents (39 → 69), 21 new highlights, Disclosure Arc 11 → 13 chapters. Daily Decrypt 93 → 180 days, every redaction OCR-verified. Sources: VAULT2-SOURCES.md | #46 |
| P3 | Coverage log 30% → 52% (29 of 56 hubs). Echoes 101 → 177 targets, now including world hubs and Vault files. Sources: COVERAGE-SOURCES.md | #47 |
| P5 | Service worker no longer precaches 7 bogus URLs scraped from inline templates | this PR |

## Content counts
- **Global Atlas:** 79 international records.
- **Coverage:** 29 of 56 US hubs meet the goal (52%). The pinned sheet "Project Signal — Atlas Coverage Log" is updated.
- **Vault:** 69 documents across 13 arc chapters.
- **Watch Deck:** 67 entries across 8 eras; every era has a diorama.
- **Mirror Moments:** 10.
- **Reconstructions:** 15.
- **Daily Decrypt:** 180 days.
- **Anomalies:** 44.
- **Intel scenes:** 34.
- **Echoes:** 177 targets.

## Critic passes
Each phase's 10-point list is in PROGRESS.md. The P5 pass was:
1. The service worker's precache filter rejects template fragments.
2. The Boianai summary now quotes the record card's exact verdict.
3. The invented "photo" motif was removed from the Vault.
4. Every Decrypt crop is OCR-validated, which led to 22 being dropped.
5. Every Vault file now auto-links its Decrypt days (28 files, 180 links).
6. Echo tiles get globe and archive icons.
7. Echoes route to world dossiers and Vault files.
8. Mirror Moment captions are paraphrased, not quoted.
9. A misleading auto-generated photo credit was cleaned.
10. The new Vault files' motif tags were checked against the shared taxonomy.

## Tests
- **New Cadet walkthrough:** a fresh profile goes from the tile through the entrance and all 8 chapters to the promotion ceremony. The pill reads AGENT and BRIEFED is set; no console errors.
- **Long session:** 8 cycles of reconstructions, globe and Vault. Heap went 9 → 11 → 11 MB (flat), with one live canvas.
- **New content:**
  - 30/30 new Vault files open with their scans.
  - 20/20 new Watch entries open with their images.
  - Decrypt days 98 and 182 (wrap-around) render.
  - Echo routes open the right world and Vault targets.

## Performance
- **3D door:** renders at about 1 CSS px per screen pixel on phones. A watchdog steps resolution down after sustained frames over 26 ms. The bounding sphere and polar lights made it 38% faster.
- **Lazy loading:** every new module loads with its deck, so Mission Control's first paint is unchanged.

## Recordings
Recorded at iPhone size (430×932) and attached alongside this report:
- `beefup-mc` — Mission Control
- `beefup-vault` — the 3D entrance, then a file
- `beefup-globe` — the globe with the new hubs
- `beefup-recon` — the Westall reconstruction
- `beefup-random` — Random Signal
- `beefup-fc` — the full First Contact journey through promotion

## How to revert
Revert any phase with `git revert -m 1 <merge sha>` on main and push; Pages redeploys.

| PR | Merge sha |
|---|---|
| #47 | af0d45a |
| #46 | 6bf4ac7 |
| #45 | 4354dfa |
| #44 | e0295f5 |
| #43 | b1cc768 |
| #42 | 7e1e40a |
| #41 | 1e62aa7 |
| #40 | aeda354 |
| #39 | 1fa60fd |
| #38 | 65e81c2 |
| #37 | 8787587 |
| #36 | 44a1dba |
| #35 | e144f78 |

Worker changes for #41 also revert with `git revert`; sentinel-deploy.yml redeploys.
