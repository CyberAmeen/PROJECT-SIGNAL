// Prints the true counts the store listing may quote, and fails if native/APP-STORE.md quotes one that the data does not support.
// Run from the repo root after tools/counts/build.mjs:  node tools/store/check-counts.mjs
import fs from 'fs'; import vm from 'vm';
const c = JSON.parse(fs.readFileSync('data/counts.json', 'utf8'));
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync('other-earths-data.js', 'utf8'), ctx);
c.planets = ctx.window.OEData.worlds.length;
const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const num = s => { s = s.toLowerCase().replace(/,/g, ''); if (/^\d+$/.test(s)) return +s; const [a, b] = s.split('-'); const t = T.indexOf(a); return t > 1 ? t * 10 + (b ? W.indexOf(b) : 0) : W.indexOf(a); };
const N = '(\\d[\\d,]*|[A-Za-z]+(?:-[a-z]+)?)';
const md = fs.readFileSync('native/APP-STORE.md', 'utf8'), desc = md.slice(md.indexOf('**Description:**'), md.indexOf('**Keywords'));
// [pattern, key, mode]: 'eq' the listing must equal the data; 'min' the listing says "more than N", so the data must be above N.
const rules = [
  [new RegExp(N + ' real government documents', 'i'), 'vaultFiles', 'eq'],
  [new RegExp(N + ' real planets', 'i'), 'planets', 'eq'],
  [new RegExp('more than ' + N + ' (?:sighting )?cases', 'i'), 'encounters', 'min'],
  [new RegExp('more than ' + N + ' countries', 'i'), 'countries', 'min'],
  [new RegExp(N + ' people', 'i'), 'people', 'eq'],
  [new RegExp(N + ' (?:curated )?trails', 'i'), 'threads', 'eq'],
];
console.log('True counts today:'); for (const [k, v] of Object.entries(c)) console.log('  ' + k.padEnd(14) + v);
const bad = []; let quoted = 0;
for (const [re, k, mode] of rules) { const m = desc.match(re); if (!m) continue; const n = num(m[1]); if (n < 0 || Number.isNaN(n)) continue; quoted++; if (mode === 'eq' ? n !== c[k] : !(c[k] > n)) bad.push(`${k}: listing says ${mode === 'min' ? 'more than ' : ''}${m[1]}, data says ${c[k]}`); }
const kw = (md.match(/\*\*Keywords[^\n]*\n`([^`]+)`/) || [])[1] || ''; if (kw.length > 100) bad.push(`keywords are ${kw.length} characters (limit 100)`);
if (bad.length) { console.error('MISMATCH\n' + bad.join('\n')); process.exit(1); }
console.log(`Listing quotes ${quoted} counts and all agree. Keywords: ${kw.length}/100 characters.`);
