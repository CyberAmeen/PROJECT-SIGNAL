// Checks fieldtest-data.js against the archive: every answer must follow from the record's own sourced field.
// Run from the repo root: node tools/fieldtest/check.mjs   (exit code 1 on any failure)
import fs from 'fs'; import vm from 'vm';
import { load, agencyOf, VAULT_ST, WATCH_ST, WORLD_ST, fmtY } from './lib.mjs';
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync('fieldtest-data.js', 'utf8'), ctx);
const Q = ctx.window.PSFieldTestData.q, D = load(), by = {}; for (const k of Object.keys(D)) for (const r of D[k]) by[k + ':' + r.id] = r;
const bad = [], ids = new Set(), n = {}; const fail = (q, why) => bad.push(q[0] + ': ' + why);
for (const q of Q) {
  const [id, type, prompt, sub, opts, ans, fixed, why, deck, rid] = q; n[type] = (n[type] || 0) + 1;
  if (ids.has(id)) fail(q, 'duplicate id'); ids.add(id);
  if (new Set(opts).size !== opts.length || opts.length < 2 || opts[ans] == null) fail(q, 'bad options');
  if (!why || why.length < 12) fail(q, 'no explanation');
  const r = by[deck + ':' + rid]; if (!r) { fail(q, 'record not found'); continue; }
  if (type === 'first') { const [a, b] = id.slice(2).split(':'); const find = x => Object.values(by).find(v => v.id === x && v.deck !== 'people'); const A = find(a), B = find(b);
    if (!A || !B) fail(q, 'pair not found'); else if (!(A.y < B.y && B.y - A.y <= 25) || opts[0] !== A.title || opts[1] !== B.title || ans !== 0 || !why.includes(fmtY(A.y)) || !why.includes(fmtY(B.y))) fail(q, 'years do not support the answer'); }
  else if (type === 'agency') { if (agencyOf(r.agency) !== opts[ans]) fail(q, 'agency line says ' + r.agency); if (sub.toLowerCase().includes(opts[ans].toLowerCase())) fail(q, 'prompt gives the answer'); }
  else if (type === 'status') { const want = deck === 'vault' ? VAULT_ST[r.status] : deck === 'watch' ? WATCH_ST[r.badge] : WORLD_ST[r.status]; if (!want || opts[ans] !== want) fail(q, 'status field says ' + (r.status || r.badge)); }
  else if (type === 'where') { if (r.country !== opts[ans]) fail(q, 'country field says ' + r.country); if (sub.toLowerCase().includes(String(r.country).toLowerCase())) fail(q, 'prompt gives the answer'); }
  else if (type === 'who') { if (r.name !== opts[ans] || !r.quote || !sub.includes(r.quote.q)) fail(q, 'quote is not on this person'); }
  else fail(q, 'unknown type');
}
console.log(Q.length, 'questions checked', n, bad.length ? bad.length + ' FAILED' : 'all answers follow from a sourced field');
if (bad.length) { console.log(bad.slice(0, 30).join('\n')); process.exit(1); }
if (Q.length < 400) { console.log('fewer than 400 questions'); process.exit(1); }
