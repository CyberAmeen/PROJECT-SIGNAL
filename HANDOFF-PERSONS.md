# PERSONS OF INTEREST — handoff (2026-12-04)

A new People deck: a wall of 21 intelligence files on the key people in the UFO/UAP story, each opening into a dossier.
Names of these people are linked site-wide (first mention per story, entry, file or dossier) to a preview card and their profile.

## Adding a photo (owner task)

1. Find a photo you are allowed to use (public domain, Creative Commons, or your own licence). Good sources: official
   portraits on .mil/.gov sites (U.S. government works are public domain), Wikimedia Commons (check the licence on the file page).
2. Crop it square, about **800 × 800 px**, face centred. Save as `<slug>.webp` (preferred) or `<slug>.jpg`, under 200 KB.
3. Put it in `assets/people/` — for example `assets/people/david-fravor.webp`.
4. Open `assets/people/CREDITS.json`, find the person's entry and fill in all three fields:
   ```json
   { "slug": "david-fravor", "name": "David Fravor", "author": "U.S. Navy", "license": "Public domain", "source": "https://…/file-page" }
   ```
   `source` must start with `https://`. **The photo only appears when all three fields are filled**; otherwise the dossier
   insignia is shown. The credit and licence are shown on the dossier under the photo.
5. Commit and push. The site updates on deploy; the app on the next nightly TestFlight build.

### Slugs
david-fravor · alex-dietrich · ryan-graves · robert-salas · jesse-marcel · luis-elizondo · david-grusch ·
christopher-mellon · sean-kirkpatrick · edward-ruppelt · j-allen-hynek · jacques-vallee · avi-loeb · leslie-kean ·
harry-reid · jimmy-carter · betty-and-barney-hill · travis-walton · kenneth-arnold · bob-lazar · steven-greer

## Files
| File | Role |
|---|---|
| `people-data.js` | The content: one entry per person (story, timeline, claims / verified / critics, badge, quote, sources, related files). Edit this to add or change people. |
| `tools/people/build.mjs` | Run `node tools/people/build.mjs` after editing people-data.js. Writes the three generated files below. |
| `people-registry.js` (generated) | Names + aliases + one-liners, loaded eagerly so links work in every deck. |
| `data/people-mentions.json` (generated) | "Mentioned in": Atlas cases, Long Watch entries and Mirror Moments, Vault files, First Contact chapters, Intel archive stories. |
| `assets/people/CREDITS.json` | Photo credits. The build adds entries for new people and never overwrites filled ones. |
| `people-link.js` | Site-wide linker, preview card, Back handling, deck boot. Loaded before `deck-routes.js` (order matters: its popstate listener must run first). |
| `people.js`, `people.css` | The deck (lazy). |
| `share/people--*.jpg`, `s/people/*/` | Share images and share pages (`python3 tools/art/share.py people people/<slug> …`). |

## Linking rules
- Only full names and registered aliases (e.g. "Lue Elizondo", "Cmdr. David Fravor"), whole words, case-sensitive. Never bare surnames.
- First mention per scope (Intel slide, Atlas dossier, reconstruction, Long Watch sheet, Mirror Moment card, Vault file, First Contact card/chapter, a POI dossier).
- Never inside buttons, existing links, inputs or headings rendered as buttons.
- New people added to `people-data.js` (+ build) are linked everywhere automatically, including live Intel stories.

## Back behaviour
Opening a profile adds history entries tagged `psPeople`. Back pops them and the people-link listener stops the event
before any deck sees it, so the deck underneath (Atlas dossier, Vault file, Long Watch entry, First Contact) stays exactly as it was.
Opened from Mission Control, the address is `#people` / `#people/<slug>` (shareable; the share pages redirect there).

## Revert
- Whole feature: `git revert` the merge commit of PR "Persons of Interest". Or, minimally, remove the two script tags
  (`people-registry.js`, `people-link.js`) and the `#poi-launch` button from `index.html`: the deck and all links disappear,
  nothing else depends on them.
- Links only: remove the `people-link.js` tag (the deck would then be unreachable too).
