// Builds deepfile-data.js: the DEEP FILE daily game (plan A2). Three prompts a day, each asking for any one record
// from a set drawn from the app's own data. Every accepted answer carries a clearance tier worked out here from how
// often the archive itself points at that record (Connected Files links, profile mentions, the Start Here shelf,
// First Contact and Case Threads), never from player data. Run from the repo root, after tools/index/build-graph.mjs:
//   node tools/deepfile/build.mjs
import fs from 'fs'; import vm from 'vm';
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['world-data.js', 'data/world/_merged.js', 'vault-data.js', 'long-watch-data.js', 'long-watch-more.js', 'signal-motifs.js', 'people-data.js', 'ps-graph.js', 'threads-data.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const W = ctx.window, G = W.PSGraph;
const html = fs.readFileSync('index.html', 'utf8');
const a0 = html.indexOf('const archive=[') + 'const archive='.length;
let depth = 0, i = a0; for (; i < html.length; i++) { const c = html[i]; if (c === '[') depth++; else if (c === ']') { depth--; if (!depth) break; } else if (c === '"') { i++; while (html[i] !== '"') { if (html[i] === '\\') i++; i++; } } }
const archive = JSON.parse(html.slice(a0, i + 1)).filter(c => /^ps-\d+/.test(c.id));
const mentions = JSON.parse(fs.readFileSync('data/people-mentions.json', 'utf8')).m || {};
const MD = W.__PSMotifData; const TAX = Object.fromEntries(MD.taxonomy.map(t => [t.id, t]));
const START = [...fs.readFileSync('vault.js', 'utf8').matchAll(/^\s+\['([a-z0-9-]+)', '/gm)].map(m => m[1]).slice(0, 5);
const yr = d => { const m = String(d || '').match(/-?\d{3,4}/); return m ? +m[0] : null; };
const KEY = {}; G.n.forEach((n, k) => (KEY[n[0] + ':' + n[1]] = k));

/* ---- one line and one source per record, taken verbatim from the record */
const clip = s => { // whole sentences, up to about 200 characters
  const parts = String(s || '').replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || []; let out = '';
  for (const p of parts) { if (out && (out + p).length > 250) break; out += p; if (out.length >= 80) break; }
  return out.trim();
};
// a case summary that opens with a scene-setting fragment falls back to the record's own place and status
const caseLine = c => { const l = clip(c.summary); return l.length >= 60 ? l : `${c.place}. Filed in this archive as: ${String(c.status).toLowerCase().replace(' · ', ', ')}.`; };
const src = s => s && s.url ? [String(s.label || 'Source').replace(/\s+/g, ' '), s.url] : null;
const R = []; // records: { k (graph index), g (group), t, y, line, src, facets }
const US = /,\s*([A-Z]{2})$/;
for (const c of archive) R.push({ key: 'atlas:' + c.id, g: 'case', t: c.title, y: yr(c.date), line: caseLine(c), src: src((c.sources || [])[0]), place: c.place, us: true, st: (String(c.place).match(US) || [])[1], m: (MD.atlas || {})[c.id] || [], cat: c.category, status: c.status });
for (const c of (W.PSWorldData.cases || W.PSWorldData)) R.push({ key: 'world:' + c.id, g: 'case', t: c.title, y: c.y, line: caseLine(c), src: src((c.sources || [])[0]), place: c.place, us: false, m: c.tags || [], cat: c.cat, status: c.status, lat: c.lat, lon: c.lon });
for (const d of W.PSVaultData.docs) R.push({ key: 'vault:' + d.id, g: 'file', t: d.t, y: +d.year || yr(d.written), line: clip(d.short), src: src(d.src), ag: String(d.agency || ''), m: d.tags || [], drawer: d.drawer, status: d.status, pages: (d.pages || []).length });
for (const e of W.LW_DATA.events) R.push({ key: 'watch:' + e.id, g: 'entry', t: e.title, y: e.year != null ? e.year : yr(e.date), line: clip(e.hook), src: src((e.sources || [])[0]), place: e.place, cont: e.continent, era: e.era, badge: e.badge, m: (MD.lw || {})[e.id] || e.motifs || [] });
for (const p of W.PSPeopleData.people) R.push({ key: 'people:' + p.slug, g: 'person', t: p.name, y: null, line: clip(p.line), src: src((p.sources || []).find(s => s.p) || (p.sources || [])[0]), cat: p.cat, badge: p.badge, m: [], al: p.aliases || [], });
for (const r of R) { r.k = KEY[r.key]; if (r.k == null) throw new Error('not in graph: ' + r.key); if (!r.line || !r.src) throw new Error('no line or source: ' + r.key); r.m = r.m.filter(m => TAX[m]); }

/* ---- prominence: how often the archive points at this record */
const indeg = new Map(); G.e.forEach((row, from) => { for (let j = 0; j < row.length; j += 2) indeg.set(row[j], (indeg.get(row[j]) || 0) + 1); });
const fcLinked = new Set(); G.n.forEach((n, k) => { if (n[0] === 'fc') for (let j = 0; j < G.e[k].length; j += 2) fcLinked.add(G.e[k][j]); });
const inThread = {}; for (const t of W.PSThreadsData.threads) for (const s of t.stops) inThread[s[0]] = (inThread[s[0]] || 0) + 1;
for (const r of R) r.p = (indeg.get(r.k) || 0) + (r.g === 'person' ? (mentions[r.key.slice(7)] || []).length : 0) + (fcLinked.has(r.k) ? 6 : 0) + (START.includes(r.key.slice(6)) && r.g === 'file' ? 6 : 0) + 2 * (inThread[r.key] || 0);
const TIERS = [10, 25, 50, 80, 100];
for (const g of ['case', 'file', 'entry', 'person']) {
  const l = R.filter(r => r.g === g).sort((a, b) => b.p - a.p || a.t.localeCompare(b.t));
  l.forEach((r, n) => { r.tier = Math.min(4, Math.floor(n / l.length * 5)); });
}

/* ---- prompts */
const P = []; const WHAT = { case: 'a case in the Encounter Atlas', file: 'a document in the Vault', entry: 'an entry in the Long Watch', person: 'a person with a Persons of Interest file' };
const add = (g, tail, f, id) => { const a = R.filter(r => r.g === g && f(r)); P.push({ id: g + ':' + id, g, q: `Name ${WHAT[g]}${tail ? ' ' + tail : ''}.`, a }); };
const dec = y => Math.floor(y / 10) * 10;
// cases
for (const d of [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]) add('case', `from the ${d}s`, r => r.y != null && dec(r.y) === d, 'd' + d);
add('case', 'from before 1900', r => r.y != null && r.y < 1900, 'pre1900');
add('case', 'from 1947', r => r.y === 1947, 'y1947');
add('case', 'from this century', r => r.y >= 2001, 'c21');
const STN = { AZ: 'Arizona', NM: 'New Mexico', CA: 'California', NY: 'New York', TX: 'Texas', NV: 'Nevada', WA: 'Washington State', OH: 'Ohio', FL: 'Florida' };
for (const [s, n] of Object.entries(STN)) add('case', 'in ' + n, r => r.st === s, 'st' + s);
const AREA = [['in Europe', r => !r.us && r.lat > 35 && r.lon > -12 && r.lon < 45, 'eu'], ['in Africa', r => !r.us && r.lat < 37 && r.lat > -36 && r.lon > -18 && r.lon < 52 && !/Iran|Arabia|Canaria/.test(r.place), 'af'], ['in Asia', r => !r.us && r.lon >= 45 && r.lon < 150 && r.lat > -11 && !/Australia/.test(r.place), 'as'],
  ['in Australia or New Zealand', r => /Australia|New Zealand/.test(r.place || ''), 'oc'], ['in South or Central America', r => /Brazil|Argentina|Mexico|Chile|Peru|Colombia|Uruguay|Puerto Rico/.test(r.place || '') && !r.us, 'sa'], ['in Britain or Ireland', r => /England|Scotland|Wales|Ireland/.test(r.place || ''), 'uk'], ['in Canada', r => /Canada/.test(r.place || ''), 'ca']];
for (const [t, f, id] of AREA) add('case', t, f, id);
const MQ = { disc: 'that reports a disc-shaped object', triangle: 'that reports a triangle or V shape', orb: 'that reports glowing orbs or spheres', cylinder: 'that reports a cylinder or cigar shape', formation: 'that reports lights in formation', military: 'with military or pilot witnesses', radar: 'with a radar contact', nuclear: 'that involves a nuclear site', beings: 'that reports beings', missing: 'that reports missing time', mass: 'with many witnesses at once', official: 'that drew an official investigation', crash: 'that involves a crash or retrieval claim', physical: 'that reports physical traces', water: 'that happened at or over water', photo: 'with a photograph or film' };
for (const t of MD.taxonomy) { const tail = MQ[t.id] || ('that reports ' + t.short); for (const g of ['case', 'entry']) add(g, tail, r => r.m.includes(t.id), 'm-' + t.id); add('file', 'tagged ' + t.label.toLowerCase().replace(' / ', ' or '), r => r.m.includes(t.id), 'm-' + t.id); }
add('case', 'filed as an alleged abduction or entity encounter', r => /abduction|entity/i.test(r.cat || ''), 'abd');
add('case', 'filed as a government investigation', r => /Government investigation/.test(r.cat || ''), 'gov');
add('case', 'that this archive marks as a hoax, unreliable, or conventionally explained', r => /hoax|Conventional/i.test(r.status || ''), 'expl');
add('case', 'that this archive marks as an unverified allegation', r => /Allegation/.test(r.status || ''), 'alleg');
add('case', 'filed as a close encounter or a disputed case', r => /Close encounter|Disputed case/.test(r.cat || ''), 'ce');
for (const [m, d0, d1, lab] of [['military', 1940, 1969, 'before 1970'], ['military', 1970, 2030, 'since 1970'], ['official', 1940, 1969, 'before 1970'], ['official', 1970, 2030, 'since 1970'], ['beings', 1900, 2030, 'since 1900'], ['mass', 1980, 2030, 'since 1980']])
  add('case', `${MQ[m]}, ${lab}`, r => r.m.includes(m) && r.y >= d0 && r.y <= d1, m + d0);
add('case', 'in the United States from before 1960', r => r.us && r.y < 1960, 'us-pre60');
add('case', 'in the United States from the 1960s or 1970s', r => r.us && r.y >= 1960 && r.y < 1980, 'us-6070');
add('case', 'in the United States since 2000', r => r.us && r.y >= 2000, 'us-2000');
add('case', 'outside the United States from before 1950', r => !r.us && r.y < 1950, 'w-pre50');
add('case', 'outside the United States from the 1950s or 1960s', r => !r.us && r.y >= 1950 && r.y < 1970, 'w-5060');
add('case', 'outside the United States from the 1970s', r => !r.us && r.y >= 1970 && r.y < 1980, 'w-70');
add('case', 'outside the United States since 1990', r => !r.us && r.y >= 1990, 'w-90');
for (const [m, lab] of [['disc', 'that reports a disc-shaped object'], ['orb', 'that reports glowing orbs or spheres'], ['beings', 'that reports beings'], ['mass', 'with many witnesses at once'], ['official', 'that drew an official investigation'], ['military', 'with military or pilot witnesses'], ['radar', 'with a radar contact'], ['formation', 'that reports lights in formation']]) {
  add('case', `in the United States ${lab}`, r => r.us && r.m.includes(m), 'us-' + m); add('case', `outside the United States ${lab}`, r => !r.us && r.m.includes(m), 'w-' + m); }
add('case', 'from the 1980s or 1990s', r => r.y >= 1980 && r.y < 2000, 'd8090');
add('case', 'from between 1947 and 1952', r => r.y >= 1947 && r.y <= 1952, 'y47-52');
add('case', 'from the 2010s or 2020s', r => r.y >= 2010, 'd1020');
for (const [m, lab] of [['beings', 'that reports beings'], ['disc', 'that reports a disc-shaped object'], ['orb', 'that reports glowing orbs or spheres'], ['formation', 'that reports lights in formation'], ['mass', 'with many witnesses at once'], ['military', 'with military or pilot witnesses'], ['official', 'that drew an official investigation']]) {
  add('entry', `${lab}, from before 1900`, r => r.m.includes(m) && r.y < 1900, m + '-pre'); add('entry', `${lab}, from 1900 or later`, r => r.m.includes(m) && r.y >= 1900, m + '-post'); }
// files
const AG = [['written by the U.S. Air Force', /U\.S\. Air Force|Army Air Forces/, 'usaf'], ['from the Central Intelligence Agency', /Central Intelligence/, 'cia'], ['from the Federal Bureau of Investigation', /Federal Bureau|FBI/, 'fbi'], ['that did not come from the U.S. Air Force', null, 'nonaf'], ['from Congress, the Pentagon or the intelligence community', /Congress|House|Senate|Department of Defense|Director of National Intelligence|ODNI|Department of War|Navy/, 'gov']];
for (const [t, re, id] of AG) add('file', t, r => re ? re.test(r.ag) : !/Air Force/.test(r.ag), id);
for (const d of [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]) add('file', `written in the ${d}s`, r => dec(r.y) === d, 'd' + d);
add('file', 'written before 1950', r => r.y < 1950, 'pre50');
add('file', 'written in 1952 or 1953', r => r.y === 1952 || r.y === 1953, 'y5253');
add('file', 'written after Project Blue Book closed in 1969', r => r.y > 1969, 'post69');
add('file', 'written this century', r => r.y >= 2001, 'c21');
for (const dr of W.PSVaultData.drawers) add('file', `kept in the drawer marked ${dr.label}`, r => r.drawer === dr.id, 'dr-' + dr.id);
add('file', 'written between 1970 and 2019', r => r.y >= 1970 && r.y < 2020, 'y70-19');
add('file', 'written between 1947 and 1949', r => r.y >= 1947 && r.y <= 1949, 'y47-49');
add('file', 'that this archive marks as unresolved or contested', r => /unresolved|contested/.test(r.status), 'open');

add('file', 'that this archive marks as explained', r => r.status === 'explained', 'expl');
add('file', 'from the U.S. Air Force, written in the 1940s', r => /Air Force|Army Air/.test(r.ag) && r.y < 1950, 'af40');
add('file', 'from the U.S. Air Force, written in the 1950s', r => /Air Force/.test(r.ag) && dec(r.y) === 1950, 'af50');
add('file', 'from the U.S. Air Force, written in the 1960s', r => /Air Force/.test(r.ag) && dec(r.y) === 1960, 'af60');
// entries
for (const c of ['Europe', 'Asia', 'North America', 'Africa', 'South America', 'Oceania']) add('entry', 'set in ' + c, r => r.cont === c, 'c-' + c);
for (const e of W.LW_DATA.eras) add('entry', `from the era "${e.title || e.name || e.label}"`, r => r.era === e.id, 'era-' + e.id);
add('entry', 'from before the year 1000', r => r.y < 1000, 'pre1000');
add('entry', 'from before 1900', r => r.y < 1900, 'pre1900');
add('entry', 'from between 1500 and 1900', r => r.y >= 1500 && r.y < 1900, '1500-1900');
add('entry', 'from the 1800s', r => r.y >= 1800 && r.y < 1900, '1800s');
for (const d of [1940, 1950, 1960, 1970, 1980, 1990, 2000]) add('entry', `from the ${d}s`, r => dec(r.y) === d, 'd' + d);
add('entry', 'from this century', r => r.y >= 2001, 'c21');
const BQ = { explained: 'that has been explained', hoax: 'that is widely seen as a hoax', disputed: 'that is still disputed', unresolved: 'that is still unresolved', primary: 'that rests on a primary source from its own time', later: 'known only from accounts written later' };
for (const [b, t] of Object.entries(BQ)) add('entry', t, r => r.badge === b, 'b-' + b);
add('entry', 'that has been explained or is widely seen as a hoax', r => r.badge === 'explained' || r.badge === 'hoax', 'b-exho');
for (const c of ['Europe', 'North America', 'Asia']) { add('entry', `set in ${c} before 1900`, r => r.cont === c && r.y < 1900, 'c-' + c + '-pre'); add('entry', `set in ${c} since 1900`, r => r.cont === c && r.y >= 1900, 'c-' + c + '-post'); }
add('entry', 'set outside Europe and North America', r => !/Europe|North America/.test(r.cont), 'c-rest');
// people
add('person', '', () => true, 'any');
add('person', 'who served in the military or worked inside government', r => /military|insider|politics/.test(r.cat), 'gov');
add('person', 'who is a scientist, a journalist, a politician or a famous witness', r => /science|politics|witness/.test(r.cat), 'civ');
add('person', 'whose account this archive marks as contested, disputed or unverified', r => /contested|claim|disputed|sciclaims/.test(r.badge), 'contested');

/* ---- keep prompts with at least 6 answers across at least 3 tiers that leave at least 6 decoys; drop near-duplicates */
const groupSize = g => R.filter(r => r.g === g).length;
let ok = P.filter(p => p.a.length >= 6 && new Set(p.a.map(r => r.tier)).size >= 3 && (groupSize(p.g) - p.a.length >= 6 || p.id === 'person:any') && !/undefined/.test(p.q));
const sig = p => p.a.map(r => r.k).sort((a, b) => a - b).join(','); const seen = new Set(); ok = ok.filter(p => { const s = p.g + sig(p); if (seen.has(s)) return false; seen.add(s); return true; });

/* ---- days: three prompts, different decks where possible, fixed order so every device gets the same day */
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const pools = {}; for (const p of ok) (pools[p.g] = pools[p.g] || []).push(p); for (const g in pools) pools[g].sort((a, b) => hash(a.id) - hash(b.id));
const days = []; const order = ['case', 'file', 'entry', 'person'];
while (true) {
  const avail = order.filter(g => pools[g] && pools[g].length).sort((a, b) => pools[b].length - pools[a].length);
  const total = avail.reduce((s, g) => s + pools[g].length, 0); if (total < 3) break;
  const pick = []; for (const g of avail) { if (pick.length < 3) pick.push(pools[g].shift()); }
  while (pick.length < 3) { const g = order.filter(x => pools[x] && pools[x].length).sort((a, b) => pools[b].length - pools[a].length)[0]; pick.push(pools[g].shift()); }
  // easiest set first (most answers), so the day opens with a prompt nobody is stuck on
  days.push(pick.sort((a, b) => b.a.length - a.a.length));
}
const used = days.flat(); const PI = new Map(used.map((p, n) => [p, n]));
const recs = {}; for (const r of R) recs[r.k] = [r.tier, r.line, r.src[0], r.src[1]].concat(r.al && r.al.length ? [r.al.filter(a => a !== r.t)] : []);
const out = { v: 1, keys: G.n.map(n => n[0] + ':' + n[1]), built: new Date().toISOString().slice(0, 10), tiers: [['OPEN FILE', 10], ['RESTRICTED', 25], ['SECRET', 50], ['TOP SECRET', 80], ['EYES ONLY', 100]],
  groups: { case: ['atlas', 'world'], file: ['vault'], entry: ['watch'], person: ['people'] },
  p: used.map(p => [p.g, p.q, p.a.map(r => r.k).sort((a, b) => a - b)]), days: days.map(d => d.map(p => PI.get(p))), r: recs };
fs.writeFileSync('deepfile-data.js', `/* GENERATED by tools/deepfile/build.mjs — do not edit. DEEP FILE: daily prompts, accepted answers, clearance tiers. */\nwindow.PSDeepFileData=${JSON.stringify(out)};\n`);
const by = {}; for (const p of used) by[p.g] = (by[p.g] || 0) + 1;
console.log(`prompts kept ${ok.length} of ${P.length}; used ${used.length} over ${days.length} days`, by, 'tiers', ['case', 'file', 'entry', 'person'].map(g => g + ':' + TIERS.map((_, t) => R.filter(r => r.g === g && r.tier === t).length).join('/')).join(' '), (fs.statSync('deepfile-data.js').size / 1024).toFixed(1) + ' KB');
if (process.argv[2]) for (const p of ok) console.log(p.a.length, p.q);
if (days.length < 40) { console.error('FEWER THAN 40 DAYS'); process.exit(1); }
