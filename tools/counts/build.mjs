// One source of truth for the numbers the site and the store listing quote. Writes data/counts.json from the data files.
// Run from the repo root after tools/world/build.mjs and tools/index/build-index.mjs:  node tools/counts/build.mjs
// With --check it also fails if native/APP-STORE.md quotes a number for one of these that differs.
import fs from 'fs'; import vm from 'vm';
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['signal-index.js', 'people-data.js', 'threads-data.js', 'deepfile-data.js']) { try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx); } catch (e) { console.error('skip', f, e.message); } }
const W = ctx.window, world = JSON.parse(fs.readFileSync('data/world/summary.json', 'utf8')), items = W.PSIndex.items, n = d => items.filter(i => i[0] === d).length;
const len = v => Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0;
const P = W.PSPeopleData || W.PSPeople || {}, T = W.PSThreadsData || W.PSThreads || {}, D = W.PSDeepFileData || {};
const counts = { built: new Date().toISOString().slice(0, 10), international: world.international, countries: world.countries, usCases: n('atlas'), encounters: n('atlas') + world.international, vaultFiles: n('vault'), longWatch: n('watch'), people: len(P.people || P.list || P), threads: len(T.threads || T.list || T), deepFileDays: len(D.days), worldImages: world.images };
fs.writeFileSync('data/counts.json', JSON.stringify(counts, null, 1) + '\n'); console.log(counts);
if (process.argv.includes('--check')) { const md = fs.readFileSync('native/APP-STORE.md', 'utf8'); const bad = []; for (const [re, k] of [[/(\d+)\s+international records/i, 'international'], [/(?<!more than )\b(\d+)\s+countries/i, 'countries'], [/(\d+)\s+(?:declassified\s+)?(?:Vault\s+)?files/i, 'vaultFiles']]) { const m = md.match(re); if (m && +m[1] !== counts[k]) bad.push(`${k}: listing says ${m[1]}, data says ${counts[k]}`); } if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log('store listing counts agree (or quote none)'); }
