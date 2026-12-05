// Atlas World research data: write one JSON file per batch, validate against coord/PLAN.md W1, rebuild index.json.
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
export const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..'), DIR = REPO + '/data/atlas-world';
export const ST = { A: 'Allegation · not independently verified', ED: 'Reported event · explanation disputed', CE: 'Conventional explanation documented', OR: 'Official record / proceeding' };
const CATS = ['Reported event', 'Close encounter', 'Government investigation', 'UFO/UAP archive', 'Alleged entity encounter', 'Historical testimony'];
const TAGS = ['disc', 'triangle', 'orb', 'cylinder', 'formation', 'military', 'radar', 'nuclear', 'beings', 'missing', 'mass', 'official', 'crash', 'vehicle'];
const REGIONS = ['americas', 'europe', 'africa-me', 'asia-pacific', 'polar'];
const FREE = /^(Public domain|CC0|CC BY(-SA)? [0-9.]+|Original artwork)$/;
let _c = {}; const once = (k, f) => (k in _c ? _c[k] : (_c[k] = f()));
export const existing = () => once('ex', () => { global.window = {}; require(REPO + '/world-data.js'); const a = global.window.PSWorldData.cases.map(c => c.id); for (const r of JSON.parse(fs.readFileSync(REPO + '/tools/world/world2.json', 'utf8'))) if (!a.includes(r.id)) a.push(r.id); return { ids: new Set(a), count: global.window.PSWorldData.cases.length }; });
export const lw = () => once('lw', () => { global.window = {}; global.document = {}; for (const f of ['long-watch-data.js', 'long-watch-more.js', 'long-watch-visuals.js', 'long-watch-visuals-2.js']) try { require(REPO + '/' + f) } catch (e) {} return { ev: global.window.LW_DATA.events, vis: global.window.LW_VISUALS }; });
const vault = () => once('v', () => { global.window = {}; require(REPO + '/vault-data.js'); return new Set(global.window.PSVaultData.docs.map(d => d.id)); });
const people = () => once('p', () => { global.window = {}; global.document = {}; require(REPO + '/people-data.js'); const P = global.window.PSPeopleData; const a = Array.isArray(P) ? P : (P.people || Object.values(P).find(Array.isArray)); return new Set(a.map(p => p.id || p.slug || p.key)); });
const words = s => s.trim().split(/\s+/).length;
export function writeBatch(n, slug, name, note, recs) {
  const errs = [], ex = existing(), lwIds = new Set(lw().ev.map(e => e.id)), vIds = vault();
  const others = new Set(); for (const f of fs.readdirSync(DIR)) if (/^batch-\d\d-.*\.json$/.test(f) && !f.startsWith(`batch-${String(n).padStart(2, '0')}-`)) for (const r of JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8')).records) others.add(r.id);
  const seen = new Set();
  for (const r of recs) {
    r.batch = n; const e = m => errs.push(r.id + ': ' + m);
    for (const k of ['id', 'y', 'date', 'title', 'place', 'country', 'region', 'lat', 'lon', 'cat', 'status', 'tags', 'summary', 'skeptic', 'sources', 'image']) if (r[k] === undefined || r[k] === '') e('missing ' + k);
    if (!('iso' in r)) e('missing iso'); else if (r.iso !== null && !/^[A-Z]{2}$/.test(r.iso)) e('bad iso');
    if (ex.ids.has(r.id) || others.has(r.id) || seen.has(r.id)) e('duplicate id'); seen.add(r.id);
    if (!/^w-[a-z0-9-]+$/.test(r.id)) e('bad id'); if (!Number.isInteger(r.y)) e('bad y');
    if (!Object.values(ST).includes(r.status)) e('bad status'); if (!CATS.includes(r.cat)) e('bad cat'); if (!REGIONS.includes(r.region)) e('bad region');
    for (const t of r.tags) if (!TAGS.includes(t)) e('bad tag ' + t);
    if (!(Math.abs(r.lat) <= 90 && Math.abs(r.lon) <= 180)) e('bad coords');
    for (const s of r.sources) if (!s.label || !/^https:\/\//.test(s.url)) e('bad source ' + s.url);
    if (r.y > 1900 && r.sources.length < 2) e('needs 2 sources'); if (r.sources.every(s => /wikipedia\.org/.test(s.url))) e('Wikipedia is the only source');
    if (r.lw && !lwIds.has(r.lw)) e('unknown lw ' + r.lw); if (r.vault && !vIds.has(r.vault)) e('unknown vault ' + r.vault);
    const w = words(r.summary); if (w < 60 || w > 110) e('summary words ' + w);
    if (r.hoax && !/hoax/i.test(r.summary)) e('hoax not named in summary');
    if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(JSON.stringify(r))) e('emoji');
    const im = r.image || {};
    if (im.real) { if (!im.author || !im.license || !im.page || !im.file) e('real image lacks file/author/license/page'); if (!FREE.test(im.license)) e('licence not free: ' + im.license); }
    else { if (im.kind !== "Artist's rendering") e('rendering not labelled'); if (im.needed ? !im.brief : !im.file) e('rendering lacks brief or file'); }
    if (im.file && !fs.existsSync(REPO + '/' + im.file)) e('image file missing ' + im.file);
    if (!im.caption) e('no caption');
  }
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  recs.sort((a, b) => a.country.localeCompare(b.country) || a.y - b.y);
  const nn = String(n).padStart(2, '0');
  fs.writeFileSync(`${DIR}/batch-${nn}-${slug}.json`, JSON.stringify({ v: 1, batch: n, name, note, date: new Date().toISOString().slice(0, 10), count: recs.length, records: recs }, null, 1) + '\n');
  index(); return recs;
}
export function index() {
  const ex = existing(), batches = [], byCountry = {}, byRegion = {}, byStatus = {}, img = { real: 0, renderingInRepo: 0, renderingToMake: 0 }, isos = new Set(); let total = 0, hoaxes = 0;
  for (const f of fs.readdirSync(DIR).filter(f => /^batch-\d\d-.*\.json$/.test(f)).sort()) {
    const b = JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8')); batches.push({ n: b.batch, name: b.name, file: 'data/atlas-world/' + f, count: b.records.length, date: b.date });
    for (const r of b.records) { total++; byCountry[r.country] = (byCountry[r.country] || 0) + 1; byRegion[r.region] = (byRegion[r.region] || 0) + 1; byStatus[r.status] = (byStatus[r.status] || 0) + 1; if (r.iso) isos.add(r.iso); if (r.hoax) hoaxes++; r.image.real ? img.real++ : r.image.needed ? img.renderingToMake++ : img.renderingInRepo++; }
  }
  fs.writeFileSync(DIR + '/index.json', JSON.stringify({ v: 1, note: 'Counts for the Atlas World research batches. Generated by _tools/lib.mjs from the batch files; do not hand-edit.', updated: new Date().toISOString().slice(0, 10), baseline: { file: 'world-data.js', count: ex.count }, added: total, totalInternational: ex.count + total, countriesInNewRecords: isos.size, isoCodes: [...isos].sort(), byRegion, byCountry: Object.fromEntries(Object.entries(byCountry).sort()), byStatus, hoaxesMarked: hoaxes, images: img, batches }, null, 1) + '\n');
  console.log('index:', total, 'records,', isos.size, 'ISO countries,', JSON.stringify(img));
}
// Markdown batch report
export function report(n, slug, title, recs, extra = '') {
  const esc = s => String(s).replace(/\|/g, '/'); const nn = String(n).padStart(2, '0'); const st = {}; recs.forEach(r => st[r.status] = (st[r.status] || 0) + 1);
  let md = `# Batch ${nn}: ${title}\n\n${recs.length} records. Data: \`data/atlas-world/batch-${nn}-${slug}.json\`.\n\n${extra}\n\n## Records by country\n\n| Country | Date | Record (id) | Status | Sources |\n|---|---|---|---|---|\n`;
  for (const r of recs) md += `| ${r.country} | ${esc(r.date)} | ${esc(r.title)} (\`${r.id}\`) | ${r.status}${r.hoax ? ' (hoax)' : ''} | ${r.sources.map(s => `[${esc(s.label)}](${s.url})`).join('<br>')} |\n`;
  md += `\n## Images\n\n| Record | Image | Author | Licence |\n|---|---|---|---|\n`;
  for (const r of recs) { const i = r.image; md += `| \`${r.id}\` | ${i.real ? `${i.kind}: ${esc(i.caption)} ([page](${i.page}))` : i.needed ? `Artist's rendering TO MAKE: ${esc(i.brief)}${i.candidates ? ' Unverified Commons candidates: ' + i.candidates.map(esc).join('; ') : ''}` : `Artist's rendering (in repo: \`${i.file}\`)`} | ${esc(i.author || 'to be made')} | ${i.license || 'Original artwork (to be made)'} |\n`; }
  md += `\n## Counts by status\n\n${Object.entries(st).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n- Explained share: ${Math.round(100 * (st[ST.CE] || 0) / recs.length)} percent\n`;
  fs.writeFileSync(`${DIR}/BATCH-${nn}.md`, md); 
}
// helpers for new-research batches
export const src = (label, url) => ({ label, url });
export const art = (brief, candidates) => ({ real: false, needed: true, kind: "Artist's rendering", label: "ARTIST'S RENDERING, based on the recorded account", caption: "Artist's rendering. " + brief, brief, ...(candidates ? { candidates } : {}) });
// Records about a legend or a misread artefact rather than a sighting (strategist note, 2026-12-04): the builder gives these their own dot and filter.
export const MYTH = new Set(['w-dropa-stones','w-baigong-pipes','w-yonaguni-1986','w-rapa-nui-moai','w-nan-madol','w-vaimanika-shastra','w-mohenjo-daro-atomic','w-dogon-sirius','w-abydos-helicopter','w-kerala-red-rain','w-john-frum','w-khao-kala','w-chupacabra-1995','w-xunantunich-stone-woman','w-visoko-pyramids-2005','w-highjump-myth-1947']);
export function rec(id, y, date, title, place, country, iso, region, lat, lon, cat, status, tags, summary, skeptic, sources, image, extra = {}) { return { id, y, date, title, place, country, iso, region, lat, lon, cat, status, tags, summary, skeptic, sources, ...(MYTH.has(id) ? { kind: 'myth' } : {}), ...extra, image }; }
