// Validates every research batch in data/atlas-world against the W1 schema. Exit code 1 on any error.
// Run from the repo root: node tools/world/validate.mjs
import fs from 'fs';
import { base, batches, STATUS, CATS, REGIONS, FREE, motifs } from './lib.mjs';
const errs = [], warn = [], M = motifs(), ids = new Set(base().map(c => c.id));
try { const w2 = JSON.parse(fs.readFileSync('tools/world/world2.json', 'utf8')); for (const r of (Array.isArray(w2) ? w2 : w2.records || [])) ids.add(r.id); } catch {}
const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
let n = 0;
for (const b of batches()) for (const r of b.records) {
  n++; const E = m => errs.push(`${b.file} ${r.id || '?'}: ${m}`);
  for (const k of ['id', 'date', 'title', 'place', 'region', 'cat', 'status', 'summary', 'skeptic']) if (!r[k] || typeof r[k] !== 'string') E(`missing ${k}`);
  if (!/^w-[a-z0-9-]+$/.test(r.id || '')) E('id must look like w-name');
  if (ids.has(r.id)) E('duplicate id (already in world-data.js, world2.json or an earlier batch)');
  if (typeof r.y !== 'number' || r.y < -10000 || r.y > 2026) E('y out of range');
  if (typeof r.lat !== 'number' || Math.abs(r.lat) > 90 || typeof r.lon !== 'number' || Math.abs(r.lon) > 180) E('lat/lon out of range');
  if (!STATUS.includes(r.status)) E('status is not one of the Atlas strings');
  if (!CATS.includes(r.cat)) E('cat is not one of the Atlas strings');
  if (!REGIONS.includes(r.region)) E('unknown region');
  if (r.iso !== null && !/^[A-Z]{2}$/.test(r.iso || '')) E('iso must be two letters or null');
  if (!Array.isArray(r.tags)) E('tags must be a list'); else { if (!r.tags.length) warn.push(`${r.id}: no motif tags, so no Echoes for this record`); } if (Array.isArray(r.tags)) for (const t of r.tags) if (!M.has(t)) E(`tag "${t}" is not in the motif list`);
  const w = words(r.summary); if (w < 60 || w > 110) warn.push(`${r.id}: summary is ${w} words`);
  if (r.hoax && (r.status !== 'Conventional explanation documented' || !/hoax/i.test(r.summary))) E('hoax records need the explained status and the word hoax in the summary');
  const src = r.sources || []; if (!src.length) E('no sources'); for (const s of src) if (!s.label || !/^https:\/\//.test(s.url || '')) E('source needs a label and an https url');
  if (r.y >= 1900 && src.length < 2) E('needs at least two sources after 1900');
  if (src.length && src.every(s => /wikipedia\.org/.test(s.url))) E('Wikipedia cannot be the only source');
  const im = r.image; if (!im) E('no image block');
  else if (im.needed) { if (!im.brief) E('image.needed without a brief'); warn.push(`${r.id}: image still to be made`); }
  else { if (!im.file || !fs.existsSync(im.file)) E(`image file missing: ${im.file}`); if (!im.license || !FREE.test(im.license) || /\b(NC|ND)\b/i.test(im.license)) E(`image licence not free: ${im.license}`); if (im.real && !im.author) E('real image needs an author'); if (!im.real && !/rendering/i.test((im.label || '') + (im.kind || ''))) E('artwork must be labelled as a rendering'); }
  ids.add(r.id);
}
for (const w of warn) console.log('note  ' + w);
for (const e of errs) console.error('ERROR ' + e);
console.log(`${n} research records checked, ${errs.length} errors, ${warn.length} notes`);
process.exit(errs.length ? 1 : 0);
