# Atlas World research data

Research data for task W1 in coord/PLAN.md ("Build the Atlas World"). Data only: nothing here is loaded by the app until the builder wires it in.

## Files
- `batch-NN-<slug>.json`: one file per batch. Shape: `{ v, batch, name, note, date, count, records: [...] }`.
- `BATCH-NN.md`: the batch report (records by country with sources, images with author and licence, counts by status).
- `index.json`: counts generated from the batch files (added, total with the baseline in `world-data.js`, by region, country, status, images, batch list).
- `_tools/`: the generator. `lib.mjs` validates every record against the W1 schema and rebuilds `index.json`; `batchNN.mjs` holds each batch as written. Run `node data/atlas-world/_tools/batchNN.mjs`.

## Record schema (W1)
`id`, `y`, `date`, `title`, `place`, `country`, `iso`, `region` (americas, europe, africa-me, asia-pacific, polar), `lat`, `lon`, `cat`, `status` (the four Atlas strings), `tags` (shared motif ids only), `summary` (60 to 110 words), `skeptic` (one sentence), `sources` (`[{ label, url }]`, primary or scholarly first, at least two after 1900, never Wikipedia alone), optional `lw`, `vault`, `people`, `hist` (true before 1850, as in `world-data.js`), `batch`, and `image`.

Additions to the W1 schema:
- `hoax: true` on hoax records. They carry the status "Conventional explanation documented" and the word hoax in the summary, as W1 asks; the flag lets the globe show a hoax badge without parsing text.
- `iso: null` where naming a modern state would assert a border (one record so far: Jerusalem, 66 CE).

### `image`
1. Real and free-licensed: `{ file, real: true, kind, caption, author, license, licenseUrl, page }`.
2. Existing original artwork: `{ file, real: false, kind: "Artist's rendering", label, caption, author, license: "Original artwork" }`.
3. Artwork still to be made: `{ real: false, needed: true, kind: "Artist's rendering", label, caption, brief, candidates? }`. `brief` describes the rendering from the recorded account, for tools/lw-art. `candidates` lists Wikimedia Commons file titles that looked suitable but whose licence the researcher could not read: Commons is not reachable from the research environment, and images cannot be downloaded there either. A candidate must not ship until its licence has been read on its Commons page and is Public domain, CC0, CC BY or CC BY-SA.

Batch 0 images point at files already in the repo under `lw/img/`. No portrait photographs of real people are used or proposed.

## Rules followed
- Every fact in a summary comes from a cited source that was opened, except batch 0, which inherits the Long Watch's sources.
- Status follows the evidence: an official statement or file makes an official record; a single uncorroborated account is an allegation.
- No country borders or disputed territories are asserted; `country` and `iso` are labels for counting only.

## Legend records

A record about a legend or a misread artefact rather than a sighting carries `kind: "myth"` at the top level (strategist note of 2026-12-04, so the builder can give these their own dot and filter). The list lives in `_tools/lib.mjs` (`MYTH`). From batch 06 on they are held to at most one record in eight.
