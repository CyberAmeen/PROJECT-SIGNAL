// Atlas World data library: upsert records into data/atlas-world/regions/*.json, validate, rebuild index.json
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
export const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..'), DIR = REPO + '/data/atlas-world';
export const ST = { A: 'Allegation · not independently verified', ED: 'Reported event · explanation disputed', CE: 'Conventional explanation documented', OR: 'Official record / proceeding', HX: 'Widely regarded as hoax or unreliable' };
const CATS = ['Reported event', 'Close encounter', 'Government investigation', 'UFO/UAP archive', 'Alleged entity encounter', 'Historical testimony'];
const TAGS = ['disc', 'triangle', 'orb', 'cylinder', 'formation', 'military', 'radar', 'nuclear', 'beings', 'missing', 'mass', 'official', 'crash', 'vehicle'];
const REGIONS = { 'africa': 'Africa', 'middle-east': 'Middle East', 'europe': 'Europe', 'asia': 'Asia', 'oceania': 'Oceania and the Pacific', 'north-america': 'Canada, Mexico, Central America and the Caribbean', 'south-america': 'South America', 'polar': 'Arctic and Antarctica' };
let _ex; export function existing() { if (_ex) return _ex; global.window = {}; require(REPO + '/world-data.js'); return _ex = global.window.PSWorldData.cases; }
let _lw; export function lw() { if (_lw) return _lw; global.window = global.window || {}; global.document = {}; for (const f of ['long-watch-data.js', 'long-watch-more.js', 'long-watch-visuals.js', 'long-watch-visuals-2.js']) try { require(REPO + '/' + f) } catch (e) {} return _lw = { ev: global.window.LW_DATA.events, vis: global.window.LW_VISUALS }; }
export function load() { const o = {}; for (const r of Object.keys(REGIONS)) { const f = `${DIR}/regions/${r}.json`; o[r] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).records : []; } return o; }
export function save(all, batches) {
  fs.mkdirSync(DIR + '/regions', { recursive: true });
  const ex = existing(), exIds = new Set(ex.map(c => c.id)), seen = new Set(), errs = [];
  const lwIds = new Set(lw().ev.map(e => e.id)); global.window = {}; require(REPO + '/vault-data.js'); const vIds = new Set(global.window.PSVaultData.docs.map(d => d.id));
  const byCountry = {}, byBatch = {}, byStatus = {}, img = { real: 0, rendering: 0, renderingNeeded: 0 };
  for (const [reg, recs] of Object.entries(all)) {
    recs.sort((a, b) => a.y - b.y || a.id.localeCompare(b.id));
    for (const r of recs) {
      const e = m => errs.push(r.id + ': ' + m);
      for (const k of ['id', 'y', 'date', 'title', 'place', 'country', 'region', 'lat', 'lon', 'cat', 'status', 'tags', 'summary', 'sources', 'image', 'batch']) if (r[k] === undefined || r[k] === '') e('missing ' + k);
      if (exIds.has(r.id) || seen.has(r.id)) e('duplicate id'); seen.add(r.id);
      if (!/^w-[a-z0-9-]+$/.test(r.id)) e('bad id');
      if (!Object.values(ST).includes(r.status)) e('bad status'); if (!CATS.includes(r.cat)) e('bad cat');
      for (const t of r.tags) if (!TAGS.includes(t)) e('bad tag ' + t);
      if (r.region !== reg) e('region mismatch');
      if (!(Math.abs(r.lat) <= 90 && Math.abs(r.lon) <= 180)) e('bad coords');
      if (!r.sources.length) e('no sources'); for (const s of r.sources) if (!s.label || !/^https:\/\//.test(s.url)) e('bad source');
      if (r.lw && !lwIds.has(r.lw)) e('unknown lw ' + r.lw); if (r.vault && !vIds.has(r.vault)) e('unknown vault ' + r.vault);
      if (r.summary.length < 120 || r.summary.length > 700) e('summary length ' + r.summary.length);
      if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(JSON.stringify(r))) e('emoji');
      const im = r.image; if (im) { if (im.real) { img.real++; if (!im.credit || !im.licence || !im.page) e('real image lacks credit/licence/page'); } else if (im.needed) { img.renderingNeeded++; if (!im.brief) e('no brief'); } else { img.rendering++; } if (!im.real && !/rendering/i.test(im.kind || '')) e('rendering not labelled'); if (im.thumb && !/^https:/.test(im.thumb) && !fs.existsSync(REPO + '/' + im.thumb)) e('thumb file missing ' + im.thumb); if (im.full && !/^https:/.test(im.full) && !fs.existsSync(REPO + '/' + im.full)) e('full file missing ' + im.full); }
      byCountry[r.country] = (byCountry[r.country] || 0) + 1; byBatch[r.batch] = (byBatch[r.batch] || 0) + 1; byStatus[r.status] = (byStatus[r.status] || 0) + 1;
    }
  }
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  const regions = {}; let total = 0;
  for (const [reg, recs] of Object.entries(all)) { fs.writeFileSync(`${DIR}/regions/${reg}.json`, JSON.stringify({ v: 1, region: reg, label: REGIONS[reg], count: recs.length, records: recs }, null, 1) + '\n'); regions[reg] = { label: REGIONS[reg], file: `data/atlas-world/regions/${reg}.json`, count: recs.length }; total += recs.length; }
  const idx = { v: 1, note: 'Source of truth for Atlas World build-out counts. Generated with the region files; do not hand-edit counts.', updated: new Date().toISOString().slice(0, 10), baseline: { file: 'world-data.js', count: ex.length }, added: total, totalInternational: ex.length + total, countriesInNewRecords: Object.keys(byCountry).length, regions, byCountry: Object.fromEntries(Object.entries(byCountry).sort()), byStatus, images: img, batches };
  fs.writeFileSync(DIR + '/index.json', JSON.stringify(idx, null, 1) + '\n'); console.log('saved', total, 'records;', Object.keys(byCountry).length, 'countries;', JSON.stringify(img));
}
export function upsert(all, recs) { for (const r of recs) { for (const k of Object.keys(all)) all[k] = all[k].filter(x => x.id !== r.id); all[r.region].push(r); } }
