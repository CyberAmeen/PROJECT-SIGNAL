# PROJECT SIGNAL — OVERNIGHT PROGRESS (resume file)
On every wake-up: read this first, never redo finished work, continue from **NEXT STEP**. Mode: fully autonomous — merge, deploy, verify without asking.

## NEXT STEP
PHASE 1 VAULT: built (38 docs, vault/ scans, vault-data.js, vault.js/.css, portal 2×2, audio zone, Decrypt/Agent File links). NEXT: headless test → critic pass ×2 → stamps → PR/merge/deploy. Sources: /home/claude/hk-src, /home/claude/vsrc2, /home/claude/vsrc3 (branches hooked-research-results, vault-research-results, vault-research-results2); tools in tools/vault/.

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
- [ ] **Phase 1 — THE VAULT** (branch `vault`)
### Vault design doc
**Shape.** Lazy section like the Long Watch: `vault-boot.js` (eager, tiny: portal button + loader) → `vault.css`, `vault-data.js`, `vault.js`. Page scans in `vault/<id>/p<N>-{900,1600}.webp` + 24px blur-up LQIP inline. No PDFs shipped.
**Entrance (5–7 s, once per session, skippable; reduced motion = 1 s crossfade).** Full-screen gunmetal blast door (SVG + CSS transforms only): 8 emerald lock bolts retract one by one (staggered translate), two tumbler rings spin opposite ways, a biometric sweep line crosses a reticle reading `AGENT XX-00 — CLEARANCE VERIFIED`, pressure-hiss (audio: filtered noise burst), dust motes (canvas, 40 particles, stops after open), door rotates open (rotateY on a 3D hinge) onto the dim archive. Audio cues through SignalAudio (`vaultBolt`, `vaultHiss`, `vaultOpen`) + its own room-tone zone (`vault`).
**Archive.** Header: VAULT // DECLASSIFIED ARCHIVE, counts, search box, filter chips (agency, decade, motif, status). Drawers = agency groups (USAF · FBI · CIA · US Navy · ODNI/AARO · Congress · NASA · International). Each drawer is a steel cabinet row; files are manila folder tabs with year, title, status badge, classification stamp. Disclosure Arc button at top.
**Viewer.** Folder slides up, file slides out, scanner line sweeps, page resolves (blur-up → crisp). Pinch-zoom/pan (pointer events, transform-only), pager for multi-page. Emerald highlight boxes on key lines with numbered margin notes (side column on desktop, cards under page on phone). Original redactions noted. Facts panel: agency, written, classification, declassified, release route, summary (3–5 sentences), Why it matters, status badge (CONFIRMED RECORD / EXPLAINED / UNRESOLVED / DISPUTED), official source link, licence line, motif tags + connections (Atlas dossier / Long Watch / Echoes).
**Disclosure Arc.** 10 chapters 1947→2026, each a full-screen card with year, headline, 2–3 sentence narrative, and 1–3 linked documents (opens viewer), progress rail.
**Decrypt integration.** Decrypt source docs listed in a "DECRYPT SOURCES" drawer; solved ones get a red-ink `DECRYPTED BY AGENT XX-00` stamp; Agent File doc links open the Vault viewer.
**Hub.** 4th `.ps-portal#vault-launch` "OPEN THE VAULT" — gunmetal steel + classified crimson colourway, signature anim: slow rotating dial ring + bolt glint. Existing CSS already switches to 2×2 at 4 portals (desktop) and 1 column on phones.
**Integrity.** Only PD (US federal) / OGL / Australian PD scans hosted; everything else summary + link out. Summaries say exactly what each document says; debunk/explain stated plainly.
- [ ] **Phase 2 — GLOBAL ATLAS** (WORLD control, globe, flights, 25–40 international hubs).
- [ ] **Phase 3 — Reconstructions batch 2** (stretch).
- [ ] **Phase 4 — Final polish + verify.**
- [ ] Final report (needs-from-user at top) + cancel wake-ups.

## Notes
- Deploy: push to main → `static.yml` (GitHub Pages). PRs via `gh api`. Live: https://cyberameen.github.io/PROJECT-SIGNAL/
- Research fetching from the runner: `prism-research` branch workflow → results branch (sandbox can't reach most sites).
- Headless test harness: /home/claude/hk-test/t2.mjs `<scenario.mjs>` (local static server on :8788, `NOW=` env sets clock).
