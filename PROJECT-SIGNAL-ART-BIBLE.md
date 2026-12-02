# PROJECT SIGNAL — ART BIBLE

Version 1.0 · 2026-12-01 · mission "ART DIRECTOR"

This is the visual law of the site. Every deck may have its own voice, but all of them are drawn by one studio.
If a new piece of art breaks a rule here, change the art, or change this file first and say why.

---

## 1. The idea

**A calm instrument pointed at the unknown.** Project Signal looks like equipment built by people who take the
question seriously: deep night colours, precise line work, light that behaves like light. It never looks like a
tabloid, a conspiracy board or a toy.

Three tests for any piece of art:

1. **Instrument, not poster.** It should read as something that measures, records or files. Decoration earns its
   place by carrying information (a scale, a date, a status).
2. **Honest light.** Glow comes from a source (a beacon, a star, a screen). Nothing glows just because it can.
3. **Evidence is sacred.** Real records are shown plainly and labelled REAL RECORD. Our own drawings are labelled
   ARTWORK or ARTIST'S RENDERING, are visibly illustrated (flat shapes, limited palette, visible grain), and never
   imitate a photograph, a scan or a sensor frame.

## 2. The master mark: BEACON

A broken orbit ring with a four-point spark at its core; three signal arcs leave through the gap
(`tools/brand/build.py`, `app/emblem.svg`).

- The gap always faces upper right (45°). The spark is always upright.
- Gradient: violet `#8B6CFF` → ice `#78E8FF` → white, running lower left to upper right.
- Clear space: one spark-width on every side. Minimum size 16 px (use the simple cut below 32 px).
- Never rotate it, never put it on a photograph, never outline it, never recolour it per deck.
- Derived marks (the Commander Bean crest, rank insignia, share-card signature) are built from the same three
  parts: ring, spark, arcs.

## 3. Colour

### 3.1 Master palette

| Token | Hex | Use |
|---|---|---|
| `--ps-void` | `#02060F` | page black; the deepest background |
| `--ps-ink` | `#06101D` | panels on the void |
| `--ps-navy` | `#0A1A45` | raised glass, hero gradients |
| `--ps-paper` | `#F3EAD8` | documents, Long Watch cards |
| `--ps-white` | `#EEF5FF` | primary text on dark |
| `--ps-dim` | `rgba(220,236,255,.66)` | secondary text on dark |
| `--ps-signal` | `#7DFFC8` | the site's one "live / go / correct" colour |
| `--ps-ice` | `#78E8FF` | BEACON mid-tone, links, focus |
| `--ps-violet` | `#8B6CFF` | BEACON low-tone, fiction (The Signal) |
| `--ps-gold` | `#FFD98A` | reward, rank, points |
| `--ps-alert` | `#FF9AA6` | wrong, warning, unverified |
| `--ps-stamp` | `#9B1C32` | Vault classification ink only |

Rules: text on dark is never pure white (`#FFFFFF` is reserved for the spark and for numerals in stat tiles).
Body text contrast is at least 7:1; small labels at least 4.5:1. One accent per screen does the talking;
a second accent may only mark state (correct, wrong, live).

### 3.2 Deck palettes

Each deck owns one **key** colour and one **companion**. Chrome (close buttons, sheets, toasts) uses the master
palette so that leaving a deck never feels like leaving the site.

| Deck | Key | Companion | Ground | Character |
|---|---|---|---|---|
| Mission Control | signal `#7DFFC8` | violet `#B99CE8` | void → nebula violet | the bridge: aurora light on dark glass |
| First Contact | academy blue `#5CB4FF` | gold `#FFD98A` | navy `#0A1A45` | a briefing room: clean, bright, confident |
| Intel | cobalt `#3D8BFF` | amber `#FFC46B` | `#02060F` | a live console: scan lines, one warm warning light |
| Atlas | chart green `#3DFFA0` | lime `#C8FF7A` | `#010806` | a plotting table: phosphor on black |
| Long Watch | ochre `#E3B65A` | vermilion `#D2452F` | `#050403` + paper | a museum at night: paper, ink, lamplight |
| Vault | steel `#E9EEF2` | stamp red `#9B1C32` | `#090B0D` + manila `#6B5331` | an archive: steel, paper, rubber stamps |
| Other Earths | teal `#5FE3D4` | orchid `#8D74FF` | `#03070C` | an observatory: one world, lit by its own star |
| Agent File / Codex | signal `#7DFFC8` | holo (ice → violet → pink) | `#060D0C` | a field wallet: cards, seals, foil |

## 4. Type

- **Display:** Oxanium 700–800. Titles, numerals, buttons. Tracking: +0.01em for titles, +0.14em for buttons.
- **Text:** Space Grotesk 400–600 (fallback `ui-sans-serif, system-ui`). Body 15–16 px / 1.5.
- **Label:** `ui-monospace` 700, uppercase, +0.16em. Eyebrows, tags, coordinates.
- **Period voices (Long Watch and Vault only):** a serif (`Iowan Old Style`, `ui-serif`) for historical titles;
  `Courier New` for typewritten records.
- **Floor:** no text below **11 px**. Labels that do not fit at 11 px are rewritten shorter, not shrunk.
- Sentence case for titles and buttons that are sentences; uppercase only for labels and deck names.

## 5. Shape

- **Grid:** 4 px. Spacing steps 4, 8, 12, 16, 24, 32, 48.
- **Corner radii — five values only:** `4` (stamps, paper, tags inside documents), `10` (chips, small controls),
  `16` (cards, sheets' inner panels), `22` (hero panels, sheets), `999` (pills, round buttons).
- **Line weights:** hairline `1` (borders, grids), icon `1.9` on a 24 grid, emphasis `2.5`. Illustration outlines
  are either `1.5` or absent; never mix outlined and un-outlined shapes in one picture.
- **Tap targets:** 44 × 44 px minimum hit area on every control, whatever its visible size.

## 6. Light, glass and texture

- **Glass:** a panel is `rgba(key, .06–.10)` over the ground with a 1 px border at 20% and a blur of 10 px.
  One layer of glass only; glass never sits on glass.
- **Glow:** only on the BEACON, on live indicators, and on the one primary action per screen. Radius ≤ 24 px,
  alpha ≤ .45. Text never glows except display numerals in a boot sequence.
- **Shadow:** below raised objects only, `0 18px 50px rgba(0,0,0,.45)`. No coloured shadows on paper.
- **Grain:** illustrations and hero panels carry 3–5% monochrome grain. UI chrome carries none.
- **Scan lines:** Intel and Atlas only, 2 px pitch at ≤ 6% alpha, never over body text or over real records.
- **Paper:** Long Watch and Vault. Warm paper `#F3EAD8`, fibre grain 4%, edge darkening 8%. Real scans are shown
  on a neutral mat with no added stains, folds or coffee rings: we do not distress evidence.
- **Redaction:** solid `#0B0B0C` bars with square ends. Decorative redaction is only allowed in Daily Decrypt.

## 7. Iconography

One family, `ps-icons.js`, drawn on a 24-unit grid with a 2-unit safe margin.

- Stroke 1.9, round caps and joins, no fills except a single "energy" dot or a solid play/record shape.
- Geometry is built from circles, 45° and 90° lines. Curves are arcs, not freehand.
- **Deck accents** are added around the core glyph, never by redrawing it:
  Intel a live node and transmission arc · Atlas four cartographic ticks · Long Watch a square-cut woodblock print
  with an ochre misregistration · Vault notched stamp corners in red · First Contact an academy chevron ·
  Other Earths an orbital arc with a moon · Agent/Decrypt/Signal a field bracket.
- One meaning, one glyph: *star* is rank and rating, *bookmark* is saved, *flame* is heat, *clock* is time.
- No emoji, and no Unicode shapes standing in for icons. The lozenge `◈` is the site's one typographic ornament
  and may open a label; it is never a button.

## 8. Illustration, deck by deck

- **Mission Control:** deep-space matte painting in code: layered gradients, one planet, a ring, aurora light.
  Deck tiles are liquid-glass slabs in the destination deck's key colour with a line emblem.
- **First Contact:** hero images are real records wherever one exists; otherwise flat night-blue artwork.
  Diagrams are white line on navy with one gold highlight.
- **Intel:** "console scenes": isometric line constructions on a faint grid, one scene colour plus cobalt, labelled
  ARTIST RENDER · NOT EVIDENCE. All scenes share camera angle (30° isometric), line weight and horizon.
- **Atlas:** cartographic. Thin phosphor lines, dotted graticules, markers as rings not pins. Reconstructions are
  silhouettes and lights against a graded sky; no faces, no craft details that witnesses did not describe.
- **Long Watch:** each era is printed in the medium of its time (rock carving, fresco, woodcut, woodblock,
  newsprint halftone, Kodachrome, VHS, sensor false-colour), always within the same frame, horizon line and
  ochre/vermilion ink set, and always tagged ARTIST'S RENDERING.
- **Vault:** objects, not pictures: folders, tabs, paper clips, stamps. Light comes from the upper left.
- **Other Earths:** each planet is a lit sphere with one signature palette of three colours, tagged ARTISTIC
  VISUALIZATION. Stars are drawn to their real colour temperature.
- **Codex:** holographic cards: a dark plate, a single line emblem, a foil sweep, and a frame that carries rarity.

Rarity frames (five tiers): Common steel `#9FB3C8`, hairline frame · Uncommon signal `#7DFFC8` · Rare ice `#78E8FF`,
corner brackets · Legendary gold `#FFD98A`, gold-leaf border and foil sweep · Mythic prismatic border
(ice → violet → pink → gold). Uncaptured cards are sealed: dark plate, dashed inner frame, silhouette only.

## 9. Motion

**Restraint is the first principle.** The site should feel premium and serious; a wow moment lands because the
rest is quiet. `calm.css` (loaded last) enforces these rules in code.

- **One hero animation per screen.** Hub: the space scene. Atlas: the globe. Long Watch: the falling year.
  Intel: the scene of the story on screen. Everything else on that screen holds still.
- **Reading surfaces are still.** Dossiers, Vault files, Long Watch records and Intel stories do not animate
  once they have arrived.
- **Nothing idles for attention.** No shimmer, pulse, breath or glow on a button or tile unless it signals a
  state: loading, live, new, recording, locked on, or "scroll".
- **Ambient is slow and faint.** 30 s or longer per cycle. Scripted ambient events on the hub fire every 50–90 s.
- **Entrances play in full once per session,** then a short version (Hub, Atlas, Vault, First Contact, Long Watch).
- **Before adding a loop, ask what it signals.** If the answer is "it looks alive", leave it out.

- **Purposeful:** motion explains where something came from or where it went. Nothing loops for decoration
  inside a reading view.
- **Curves:** enter `cubic-bezier(.2,.8,.2,1)` 350–450 ms; exit 200 ms ease-in; reward `cubic-bezier(.2,1.6,.3,1)`.
- **Budget:** transform and opacity only; no animated blur, box-shadow or layout. 60 fps on an iPhone 12.
- **Ambient:** one ambient layer per screen (stars, aurora, scan). It pauses when off screen and under
  `prefers-reduced-motion`, where every animation becomes a 1-frame cut.
- **Sound follows motion,** never the reverse, and always respects the audio toggle.

## 10. Share cards

1200 × 630, built by `tools/art/share.py`. Left: deck label, title (max two lines), one line of context and a
status badge. Right: the deck's signature art. Bottom left: BEACON and "PROJECT SIGNAL". Real records may appear
only as labelled crops; artwork is tagged in the corner.

---

## 11. Audit of the site against this bible (2026-12-01)

Measured from the shipped CSS and JS. "Fixed" marks what this mission has already changed.

**Type**
1. Text under 11 px: 209 CSS declarations (hub 36, First Contact 19, Intel 43, Atlas 45, Long Watch 24,
   Vault 21, Other Earths 15, Codex 6). The worst are 8–8.5 px eyebrows on hub tiles and Intel cards.
   *Fixed 2026-12-02: 267 declarations in the stylesheets raised to 11 px. Text sized from JavaScript or inside SVG was not swept.*
2. Body font is inconsistent: Space Grotesk in Intel, Atlas, Vault; `ui-sans-serif` in First Contact and
   Other Earths; `system-ui` in parts of the Atlas map. *First Contact now asks for Space Grotesk first (2026-12-02).*
3. Button tracking ranges from .04em to .24em.

**Shape**
4. Corner radii: 15 to 22 distinct values per deck (bible allows 5). Common strays: 6, 8, 12, 13, 14, 18, 20, 30.
   *Fixed 2026-12-02: 228 single-value radii in the stylesheets snapped to 4 / 10 / 16 / 22. Multi-value radii and radii set from JavaScript were not swept.*
5. Icon stroke widths in CSS range .6 to 2.4 outside the icon family.
6. Tap targets under 44 px remained in First Contact chips, Vault viewer controls, Long Watch header buttons
   (hub, Intel and Atlas were fixed in audit pass 1). *Vault viewer controls fixed 2026-12-02; First Contact chips still open.*

**Colour**
7. Four different greens act as "signal": `#7DFFC8`, `#3DFFB2`, `#5DFFBE`, `#3DFFA0`. *Fixed 2026-12-02: all four are now `#7DFFC8`.*
8. First Contact, Other Earths and the Codex each define their own near-white text colour.
9. The Vault uses signal green for chrome; the bible gives it steel and stamp red.
10. Mission Control tiles use five unrelated gradients; they should be the destination deck's key colour. *Fixed 2026-12-02: dark tiles lit by each deck's key colour.*

**Icons**
11. The Intel toolbar showed the same star for "order: top stories" and "saved". *Fixed: saved is a bookmark.*
12. Unicode shapes were used as icons for Atlas case categories (◇ ◎ △ ◉ ▤ ◌ ◈). *Fixed: PSI glyphs.*
13. First Contact and Other Earths had no deck accent in the icon family. *Fixed: chevron and orbital arc.*
14. Commander Bean's avatar was the generic spark icon. *Fixed: the Bean crest.*

**Light and texture**
15. Glass on glass in Intel (card on scene panel on shell) and on the hub (tile panel inside hero card).
16. Glow on body-size text in the hub hero and the Atlas title.
17. Scan lines run over text in the Atlas dossier and the Daily Decrypt sheet. *Atlas dossier fixed 2026-12-02; The Signal sheet still has a faint line texture.*
18. Vault thumbnails are blurred placeholders rather than paper objects. *Fixed: real page thumbnails on manila folders.*

**Illustration**
19. Atlas reconstructions are sparse (two or three dots on an empty sky) and place lights under the header.
20. Intel scenes vary in camera angle and line weight between the first 15 and the later 10.
21. Long Watch watermark words are cropped mid-word ("Book" from "Blue Book").
22. Dossiers are stamped "CLASSIFIED / DECLASSIFIED" over cases that were never classified.

**Motion**
23. The Long Watch year counter rests mid-roll.
24. The power gate plays on every load.
25. The Intel rail (71 dots) animates continuously beside reading text.

**Identity**
26. No share images existed; every link previewed with the app icon. *Fixed: one card per deck.*
27. Rank had no insignia; "CADET" was a text pill. *Fixed: insignia family.*
