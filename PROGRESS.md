# PROJECT SIGNAL — OVERNIGHT PROGRESS (resume file)
On every wake-up: read this first, never redo finished work, continue from **NEXT STEP**. Mode: fully autonomous — merge, deploy, verify without asking.

## NEXT STEP
HOOKED: finish tests (signal fragments, anomalies, agent file, export/restore, multi-day clock), stamps, PR → merge → deploy → live verify, send report. Then start Phase 1 (The Vault).

## Mission queue
- [ ] **HOOKED** (branch `hooked`) — Agent identity, Daily Decrypt (93 puzzles), Anomalies (28), THE SIGNAL S1 (30 fragments), DAILY strip, Long Watch theme + scroll/entry SFX (user request)
  - [x] agent.js/.css (ID, store, export/restore, AGENT pill, DAILY strip, interrupt)
  - [x] Decrypt content: 93 verified crops in `dc/`, `decrypt-data.js`, word list (tools in /home/claude/hk-tools — regenerate via build_dc.py)
  - [x] decrypt.js game (tested headless: win flow, burn reveal, share text, streak)
  - [x] signal-data.js + signal.js, anomalies.js + anomalies-fx.js/.css, agent-file.js, hooked.css
  - [x] Long Watch own theme (`watchTheme` in sound-barrier.js) + `lwRustle`/`lwTick`/`lwRecord` cues; `lw:era` event in long-watch.js
  - [ ] headless tests for signal/anomalies/agent file; live verify; PR + merge
  - Worker (sentinel/) untouched — deploys automatically on merge if changed; alert prefs stored locally only.
- [ ] **Phase 1 — THE VAULT** (4th section, blast-door entrance, drawers, viewer, Disclosure Arc, Decrypt stamps, 2×2 hub). Design doc goes here before building. Two critic passes.
- [ ] **Phase 2 — GLOBAL ATLAS** (WORLD control, globe, flights, 25–40 international hubs).
- [ ] **Phase 3 — Reconstructions batch 2** (stretch).
- [ ] **Phase 4 — Final polish + verify.**
- [ ] Final report (needs-from-user at top) + cancel wake-ups.

## Notes
- Deploy: push to main → `static.yml` (GitHub Pages). PRs via `gh api`. Live: https://cyberameen.github.io/PROJECT-SIGNAL/
- Research fetching from the runner: `prism-research` branch workflow → results branch (sandbox can't reach most sites).
- Headless test harness: /home/claude/hk-test/t2.mjs `<scenario.mjs>` (local static server on :8788, `NOW=` env sets clock).
