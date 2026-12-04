# Atlas World build-out data

Research data for the "Build the Atlas World" mission. Data only: nothing here is loaded by the app until the builder wires it in.

## Files
- `index.json`: the one source of truth for counts (records added, totals with the 79 baseline records in `world-data.js`, per region, per country, per status, image coverage, batch log).
- `regions/<region>.json`: one lazy-loadable file per region: `africa`, `middle-east`, `europe`, `asia`, `oceania`, `north-america` (Canada, Mexico, Central America, Caribbean), `south-america`, `polar`. Shape: `{ v, region, label, count, records: [...] }`, sorted by year.

## Record schema
The first block is exactly the `world-data.js` schema, so a record can be pushed into `PSWorldData.cases` unchanged.

| Field | Notes |
|---|---|
| `id` | `w-<slug>`, unique against `world-data.js` and across all region files |
| `y`, `date` | numeric year for the time slider (negative = BCE); `date` is the display string |
| `title`, `place`, `lat`, `lon` | markers are regional, not exact sites |
| `cat` | Reported event, Close encounter, Government investigation, UFO/UAP archive, Alleged entity encounter, Historical testimony |
| `status` | one of the five Atlas labels: Official record / proceeding; Reported event · explanation disputed; Conventional explanation documented; Allegation · not independently verified; Widely regarded as hoax or unreliable |
| `tags` | shared motif ids from `tools/convergence/tags.py` (disc, triangle, orb, cylinder, formation, military, radar, nuclear, beings, missing, mass, official, crash, vehicle) |
| `summary` | written only from the cited sources |
| `sources` | `[{ label, url }]`, primary and scholarly first |
| `lw`, `vault` | optional cross-links: a Long Watch event id, a Vault doc id |
| `hist` | `true` for pre-1850 historical entries, as in `world-data.js` |

New fields:

| Field | Notes |
|---|---|
| `country`, `region` | for counts, clustering and per-region loading |
| `batch` | batch number, see `index.json` |
| `image` | always present, one of three shapes below |

### `image`
1. Real, licensed: `{ real: true, thumb, full, page, credit, licence, kind, caption }`. `kind` says what it shows (Location context, The artefact, Period illustration, Official document, Aircraft type). Captions never claim to show the event unless it does.
2. Existing original artwork: `{ real: false, thumb, full, credit, licence: "Original artwork", kind: "Artist's rendering", label, caption }`.
3. Artwork still to be made: `{ real: false, needed: true, kind: "Artist's rendering", label, brief, candidates? }`. `brief` describes the rendering from the recorded account. `candidates` lists Wikimedia Commons file titles that looked suitable but whose licence the researcher could not read (Commons was not reachable from the research environment). Do not ship a candidate until its licence has been read on its Commons page and is Public domain, CC0, CC BY or CC BY-SA, as `tools/coverage/add_images.py` asserts.

No portrait photographs of real people are used or proposed.

## Rules followed
- Every fact in a summary comes from a cited source. Hoaxes carry the hoax status and say who made them.
- Status follows the evidence: an official statement or file makes it an official record; a single uncorroborated account is an allegation.
- No country borders or disputed territories are asserted; `country` is a label for counting only.
