# HANDOFF — HOOKED (Agent File · Daily Decrypt · Anomalies · THE SIGNAL S1 · Long Watch score)
Stamp: `20261128h1` (agent.js/.css, anomalies.js, sound-barrier.js, long-watch-boot.js → long-watch.js). Lazy modules load with the agent stamp; sw.js precaches them.

## Files
- `agent.js/.css` (eager): PSClock (day 1 = 28 Nov 2026, `?now=` override), PSAgent store (IndexedDB + localStorage mirror, newest wins), export `PSA1…` code / `.psagent` file, merge-restore, AGENT pill, DAILY strip, interrupt glitch, location watchers → `PSHooked.at(k,id)`.
- `decrypt.js` + `decrypt-data.js` + `dc/NNN.webp` (redacted) + `dc/NNN-<fnv(answer:n)>.webp` (clear) + `dc/words.txt` (ENABLE 4–8). 93 puzzles; regenerate with `tools/hooked/build_dc.py` (needs the research docs from branch `hooked-research-results`).
- `anomalies.js` (eager, odds + conditions), `anomalies-fx.js/.css` (lazy art/flight/capture/foil/codex). `?anomaly=<id>` forces a spawn.
- `signal-data.js` + `signal.js`: 30 fragments, beacons at hub / Intel end card / Atlas city / Long Watch era / Decrypt reveal.
- `agent-file.js`: dossier. `hooked.css`: Decrypt, Agent File, Signal styles.
- `sound-barrier.js`: new `watch` zone (THE LONG WATCH theme, D Phrygian dominant, 56 BPM) + `lwRustle`, `lwTick`, `lwRecord` cues. `long-watch.js` dispatches `lw:era`.

## Not done / held
- Push alerts for Decrypt / new transmission: prefs stored locally (Agent File → Alerts). The SENTINEL Worker (`sentinel/`, auto-deploys on merge) was not modified. Needs a Worker change to send them.

## Revert
`git revert -m 1 <merge sha>` on main (or remove the two `<script>`s + the agent.css link from index.html for a soft disable).
