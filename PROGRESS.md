# PROJECT SIGNAL — PROGRESS
On every wake-up: read this first, never redo finished work, continue from **NEXT STEP**. Mode: fully autonomous — merge, deploy, verify without asking.

## NEXT STEP
Phase 1 shipped (PR: emoji purge + Decks). Next: PHASE 2 Vault entrance reborn (WebGL). Wake-ups scheduled hourly through 2026-11-29T04:05Z — add more before they run out.

## Mission: "OPERATION BEEF UP" → "FIRST CONTACT" (started 2026-11-28 ~20:00Z)
- [x] P0 Resume system (this file + hourly wake-ups)
- [x] P1 Emoji purge → per-deck SVG icon sets; "Decks" + "Mission Control" terminology
- [ ] P2 Vault entrance reborn (WebGL 3D blast door, corridor, archive; fallback + reduced motion)
- [ ] P3 Operation Beef Up
  - [ ] Atlas: +50 sourced world hubs (empty regions first)
  - [ ] Coverage log ≥ 50% (2 stories + 2 images per hub)
  - [ ] Reconstructions: Shag Harbour, Westall, Betty & Barney Hill, JAL 1628, Ariel School (+7 shipped 2026-11-28 morning = 12)
  - [ ] Vault: +30 documents (→ ~70), more highlights/notes, Arc extended
  - [ ] Watch: +20 entries (→ 60+), 4+ Mirror Moments, dioramas for every era
  - [ ] Intel: +10 story scenes, Intel Archive, deeper Echoes
  - [ ] Games: Decrypt queue → 180 days; +15 Anomalies across decks
  - [ ] Keep-exploring rails; Random Signal; hub totals line
- [ ] P4 First Contact deck (Cadets): featured tile, entrance, 8 chapters, Cadet rank + promotion ceremony
- [ ] P5 Final polish + verify, Cadet walkthrough
- [ ] Final report; cancel wake-ups

## Previous mission
"THE VAULT + WORLD" — complete (see MISSION-REPORT.md).

## PHASE 1 — Emoji purge + Decks (design → shipped)
- Audit script (/tmp/emoji_audit.py, ranges = Unicode Emoji-property blocks + iOS emoji-prone arrows/symbols): 130 occurrences / 21 characters in 18 files, plus button-icon glyphs (⌫ ⏎ ⌕ ⓘ ⇪ ⤨ ⇣ ⌘ ↟ ◷ ⌖ ⌂ ◎/◉ buttons, arrow buttons).
- ps-icons.js (loaded first in <head>): 47 core glyphs on a 24-unit grid, drawn per deck. Mission Control: clean line. Intel: live node + transmission arc. Atlas: reticle ticks. Watch: woodcut square-cut strokes with an ochre misregistered print. Vault: rubber-stamp frame in crimson. Agent / Decrypt / Signal / First Contact: field bracket. CSS pseudo-elements use PSI.mask() SVG masks.
- Kept on purpose: Decrypt share grid (🟩🟪⬛ — the shareable format); typographic marks that never render as emoji (◈ ◆ ● → × █ ─).
- Terminology: deck tags on all four Mission Control tiles (INTEL / ATLAS / WATCH / VAULT DECK), deck kickers inside each deck, "MISSION HUB"/"HUB" → MISSION CONTROL, aria labels updated. No user-facing "section" copy existed.
- Critic pass (implemented): 1 heat legend stars → "1/5…5/5" text; 2 Atbash hint rewritten without ↔; 3 stars() heat → SVG, analysis heat switched to innerHTML; 4 decrypt keyboard rebuilt from key names (no ⏎/⌫ sentinels) with an SVG backspace; 5 sound toggles render SVG speaker states in Intel + hub; 6 recon Play/Pause/Replay labels as SVG + text; 7 watch mask strips the misregistration layer (masks can't do opacity); 8 intel node ping disabled under reduced motion; 9 icon-only buttons keep aria-labels, icons aria-hidden + focusable=false; 10 runtime scan in headless Chrome across all decks: zero emoji in rendered text, zero unrendered templates, no console errors.
