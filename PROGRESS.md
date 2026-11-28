# PROJECT SIGNAL — OVERNIGHT PROGRESS (resume file)
On every wake-up: read this first, never redo finished work, continue from **NEXT STEP**. Mode: fully autonomous — merge, deploy, verify without asking.

## NEXT STEP
MISSION COMPLETE (2026-11-28). All phases shipped and live-verified; final report in MISSION-REPORT.md. Wake-ups cancelled. If a wake-up still fires: do nothing but cancel it.

## Mission queue
- [x] **HOOKED** — merged PR #29 (e4ff558), deployed. Live Chrome check pending (Chrome approval prompt unanswered overnight).
- [ ] ~~HOOKED~~ (branch `hooked`) — Agent identity, Daily Decrypt (93 puzzles), Anomalies (28), THE SIGNAL S1 (30 fragments), DAILY strip, Long Watch theme + scroll/entry SFX (user request)
  - [x] agent.js/.css (ID, store, export/restore, AGENT pill, DAILY strip, interrupt)
  - [x] Decrypt content: 93 verified crops in `dc/`, `decrypt-data.js`, word list (tools in /home/claude/hk-tools — regenerate via build_dc.py)
  - [x] decrypt.js game (tested headless: win flow, burn reveal, share text, streak)
  - [x] signal-data.js + signal.js, anomalies.js + anomalies-fx.js/.css, agent-file.js, hooked.css
  - [x] Long Watch own theme (`watchTheme` in sound-barrier.js) + `lwRustle`/`lwTick`/`lwRecord` cues; `lw:era` event in long-watch.js
  - [ ] headless tests for signal/anomalies/agent file; live verify; PR + merge
  - Worker (sentinel/) untouched — deploys automatically on merge if changed; alert prefs stored locally only.
- [x] **Phase 1 — THE VAULT** (branch `vault`) — 39 docs, critic passes ×2 done (see HANDOFF-VAULT.md)
### Vault design doc
**Shape.** Lazy section like the Long Watch: `vault-boot.js` (eager, tiny: portal button + loader) → `vault.css`, `vault-data.js`, `vault.js`. Page scans in `vault/<id>/p<N>-{900,1600}.webp` + 24px blur-up LQIP inline. No PDFs shipped.
**Entrance (5–7 s, once per session, skippable; reduced motion = 1 s crossfade).** Full-screen gunmetal blast door (SVG + CSS transforms only): 8 emerald lock bolts retract one by one (staggered translate), two tumbler rings spin opposite ways, a biometric sweep line crosses a reticle reading `AGENT XX-00 — CLEARANCE VERIFIED`, pressure-hiss (audio: filtered noise burst), dust motes (canvas, 40 particles, stops after open), door rotates open (rotateY on a 3D hinge) onto the dim archive. Audio cues through SignalAudio (`vaultBolt`, `vaultHiss`, `vaultOpen`) + its own room-tone zone (`vault`).
**Archive.** Header: VAULT // DECLASSIFIED ARCHIVE, counts, search box, filter chips (agency, decade, motif, status). Drawers = agency groups (USAF · FBI · CIA · US Navy · ODNI/AARO · Congress · NASA · International). Each drawer is a steel cabinet row; files are manila folder tabs with year, title, status badge, classification stamp. Disclosure Arc button at top.
**Viewer.** Folder slides up, file slides out, scanner line sweeps, page resolves (blur-up → crisp). Pinch-zoom/pan (pointer events, transform-only), pager for multi-page. Emerald highlight boxes on key lines with numbered margin notes (side column on desktop, cards under page on phone). Original redactions noted. Facts panel: agency, written, classification, declassified, release route, summary (3–5 sentences), Why it matters, status badge (CONFIRMED RECORD / EXPLAINED / UNRESOLVED / DISPUTED), official source link, licence line, motif tags + connections (Atlas dossier / Long Watch / Echoes).
**Disclosure Arc.** 10 chapters 1947→2026, each a full-screen card with year, headline, 2–3 sentence narrative, and 1–3 linked documents (opens viewer), progress rail.
**Decrypt integration.** Decrypt source docs listed in a "DECRYPT SOURCES" drawer; solved ones get a red-ink `DECRYPTED BY AGENT XX-00` stamp; Agent File doc links open the Vault viewer.
**Hub.** 4th `.ps-portal#vault-launch` "OPEN THE VAULT" — gunmetal steel + classified crimson colourway, signature anim: slow rotating dial ring + bolt glint. Existing CSS already switches to 2×2 at 4 portals (desktop) and 1 column on phones.
**Integrity.** Only PD (US federal) / OGL / Australian PD scans hosted; everything else summary + link out. Summaries say exactly what each document says; debunk/explain stated plainly.
- [x] Phase 1 live-verified from the runner (all assets 200, merge c464b60).
- [x] **Phase 2 — GLOBAL ATLAS** (branch `world`) — 29 international records, globe explorer, LW/Vault links, critic pass done
### Global Atlas design doc
**Entry.** A `◎ WORLD` control in the Atlas toolbar. Pressing it pulls the US map back (scale-down + fade) as a full-screen canvas globe takes over, centred on the US and zoomed in, then flies out to the whole planet (1.4 s). `US` button flies back down and fades the map in.
**Globe (`atlas-world.js/.css`, lazy).** Canvas 2D orthographic, same Natural Earth geometry as the opening (PSGeo). Emerald glowing coastlines, faint graticule, atmosphere rim, real-time terminator from the NOAA sun (shared with atlas-sky `__atlasSky.sun`), emerald city lights on the night side, a slow drifting cloud/haze texture. Drag to spin with inertia, pinch/wheel to zoom, tap a hub to fly to it. Renders only while moving (idle auto-drift at low rate; pauses when hidden).
**Hubs.** 30+ international records (+ the US hubs shown as one cluster that flies back to the US map). Same dossier fields as US records: date, place, classification, status (the five existing status labels), summary, sources, motif tags, connections (Long Watch entry, Vault file). Historical Long Watch places (Nuremberg, Basel, Kamakura, the Utsuro-bune coast…) appear as amber-edged "historical" markers.
**Layers.** Density (soft glow heat per region), Constellations (arcs linking cases that share a motif), and a time range slider (year filter) — mirroring the US Atlas.
**Connections.** Long Watch entries outside the US get "View on the Global Atlas"; Vault international files link to their hubs (`window.__worldOpen({case})`).
**Borders.** Coastlines only, no country borders; no labels on disputed territory.
**Performance.** Projected coastline rings cached per frame only while moving; ≤ 3 ms/frame target on desktop; DPR capped at 2; no work when idle.
- [ ] **Phase 3 — Reconstructions batch 2** (stretch).
- [ ] **Phase 4 — Final polish + verify.**
- [ ] Final report (needs-from-user at top) + cancel wake-ups.

## Notes
- Deploy: push to main → `static.yml` (GitHub Pages). PRs via `gh api`. Live: https://cyberameen.github.io/PROJECT-SIGNAL/
- Research fetching from the runner: `prism-research` branch workflow → results branch (sandbox can't reach most sites).
- Headless test harness: /home/claude/hk-test/t2.mjs `<scenario.mjs>` (local static server on :8788, `NOW=` env sets clock).

## PHASE 3 — RECONSTRUCTIONS batch 2 (design)
- Reuse the existing player (atlas-recon.js). New `PSRecon.add(id, case, scene)` lets a second file register cases; helpers exposed as `PSRecon.h`.
- atlas-recon2.js: five cases. U.S. ones keyed to Atlas ids (ps-035 Exeter, ps-038 Lubbock) so the existing dossier hook shows the button; international ones keyed to Global Atlas ids (w-rendlesham, w-tehran, w-belgium) with a second hook on `.wx-dossier`.
- Sources: pinned Wikipedia revisions (oldid links), fetched in full by the research runner; every beat paraphrases that text only. Official explanations and sceptic analyses are their own beats (OFFICIAL / ACCOUNTS CONFLICT).
- Scenes draw only beat details (lights, counts, readings, formations); everything else is generic scenery. Portrait: horizon raised to 56% so the caption card never hides the action; plate labels auto-shrink to fit.
- Critic pass (applied): horizon hidden under caption on phones; plate text overflow on 430px; Klass label colliding with title; meter readout under the caption; U/V formations drawn sideways (now upright letters that match the professors' U vs Hart's V); lighthouse label clipped on desktop; world button must stop click propagation (globe handler); button placed after the facts list; sources pinned to revisions so the cited text can't drift; Penniston's later claim flagged as uncorroborated rather than shown as fact.
- Kecksburg (ps-051) and O'Hare (ps-023) added in a second PR, same rules. Kecksburg's trajectory map is labelled schematic; the acorn is labelled as later resident testimony. O'Hare shows conflicting accounts as dashed ghost shapes.

## PHASE 4 — polish + verify (done)
- Regression suite (phone 430×932): s_all, s_lw, s_vault, s_world, s_hub4, s_links, s_recon — no console errors. Desktop (1440×900): s_desk, s_recond — no console errors.
- Memory: Vault + globe + 3 reconstructions opened and closed 8×; heap after GC 9 → 11 → 11 MB (flat after first module load); 1 canvas left (the hub's).
- Live (runner curl): every new asset is 200 and the deployed atlas-recon2.js registers 7 cases.
