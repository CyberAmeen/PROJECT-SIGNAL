# HANDOFF — Reconstructions batch 2

## What shipped (PR #32, #33)
Seven new scroll-scrubbed reconstructions, all in `atlas-recon2.js`, played by the existing player in `atlas-recon.js`.

| Case | Opens from | Beats | Source (pinned revision) |
|---|---|---|---|
| Rendlesham Forest, 26–28 Dec 1980 | Global Atlas · w-rendlesham | 11 | Wikipedia oldid 1367977189 |
| Tehran, 19 Sep 1976 | Global Atlas · w-tehran | 10 | Wikipedia oldid 1387377984 |
| Belgium, 30–31 Mar 1990 | Global Atlas · w-belgium | 10 | Wikipedia oldid 1387378796 |
| Exeter, 3 Sep 1965 | U.S. Atlas · ps-035 | 11 | Wikipedia oldid 1384286388 |
| Lubbock Lights, Aug–Sep 1951 | U.S. Atlas · ps-038 | 10 | Wikipedia oldid 1370319172 |
| Kecksburg, 9 Dec 1965 | U.S. Atlas · ps-051 | 10 | Wikipedia oldid 1384565772 |
| O'Hare, 7 Nov 2006 | U.S. Atlas · ps-023 | 9 | Wikipedia oldid 1384392823 |

## How it works
- `atlas-recon.js` now exposes `PSRecon.add(id, case, sceneFn)` and helpers `PSRecon.h`. Its own dossier hook adds the "Watch the reconstruction" button for any registered ps-id.
- `atlas-recon2.js` registers the cases. It also hooks `.wx-dossier` on the globe; the overlay (z 950) sits above the globe (z 700).
- Scenes are pure functions of scroll progress, so scrubbing is exact. Reduced motion uses the existing Prev/Next step mode.
- In portrait, the horizon sits at 56% so the caption card never hides the action, and plate labels shrink to fit.

## Integrity
- Every beat paraphrases the pinned revision text that was fetched in full by the research runner.
- Official explanations and sceptic analyses are their own beats. For example:
  - Rendlesham: Orfordness lighthouse, fireball, rabbit diggings.
  - Tehran: Klass and Jupiter.
  - Belgium: Dunning and Bragg scattering, the Maréchal hoax.
  - Exeter: Big Blast, the later "unable to identify" letter, the KC-97 theory.
  - Lubbock: plovers vs Cross.
  - Kecksburg: meteor, the NASA reversal.
  - O'Hare: FAA hole-punch cloud.
- Uncorroborated later claims are flagged in the beat text (e.g. Penniston, the Kecksburg acorn).
- The Kecksburg trajectory map is labelled "schematic, after the cited studies".

## Revert
`git revert -m 1 aee4ff6` (Kecksburg and O'Hare), then `git revert -m 1 d55f8dd` (batch). Each revert removes the cases cleanly; no data elsewhere depends on them.
