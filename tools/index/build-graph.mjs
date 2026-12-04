// Builds ps-graph.js: the "Connected files" graph (plan H1). Every case, file, entry, person and First Contact chapter
// gets up to 10 neighbours, each with a one-line reason a reader can check against the two records.
// Ranked: explicit links in the data > same programme > contrast (a similar case that was explained) > shared motif > place or time.
// No two neighbours of a node share a reason. Run: node tools/index/build-graph.mjs  (from the repo root)
import fs from 'fs'; import vm from 'vm';
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['world-data.js', 'data/world/_merged.js', 'vault-data.js', 'long-watch-data.js', 'long-watch-more.js', 'signal-motifs.js', 'people-data.js', 'first-contact-data.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const W = ctx.window;
const html = fs.readFileSync('index.html', 'utf8');
const a0 = html.indexOf('const archive=[') + 'const archive='.length;
let depth = 0, i = a0; for (; i < html.length; i++) { const c = html[i]; if (c === '[') depth++; else if (c === ']') { depth--; if (!depth) break; } else if (c === '"') { i++; while (html[i] !== '"') { if (html[i] === '\\') i++; i++; } } }
const archive = JSON.parse(html.slice(a0, i + 1));
const mentions = JSON.parse(fs.readFileSync('data/people-mentions.json', 'utf8')).m || {};
const MD = W.__PSMotifData || {}; const TAX = Object.fromEntries(MD.taxonomy.map(t => [t.id, t]));
const yr = d => { const m = String(d || '').match(/-?\d{3,4}/); return m ? +m[0] : null; };
const STATES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington State', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', DC: 'Washington, D.C.' };
const stateOf = p => { const m = String(p || '').match(/,\s*([A-Z]{2})\b(?!.*,\s*[A-Z]{2}\b)/); if (m && STATES[m[1]]) return STATES[m[1]]; for (const n of Object.values(STATES)) if (n !== 'Washington State' && new RegExp(',\\s*' + n + '\\s*$').test(p || '')) return n; return null; };
const txt = (...a) => a.flat(9).filter(x => typeof x === 'string').join(' \n ');

/* ---- nodes: res = 'open' (still argued over) | 'explained' | 'hoax' | null */
const resA = s => /hoax/i.test(s) ? 'hoax' : /Conventional explanation/i.test(s) ? 'explained' : /disputed|Allegation/i.test(s) ? 'open' : null;
const N = [];
for (const c of archive.filter(c => /^ps-\d+/.test(c.id))) N.push({ d: 'atlas', id: c.id, t: c.title, y: yr(c.date), sub: c.place, cat: c.category, m: (MD.atlas || {})[c.id] || [], st: stateOf(c.place), res: resA(c.status), x: txt(c.title, c.summary) });
for (const c of (W.PSWorldData.cases || W.PSWorldData)) N.push({ d: 'world', id: c.id, t: c.title, y: c.y, sub: c.place, m: c.tags || [], lat: c.lat, lon: c.lon, res: resA(c.status), x: txt(c.title, c.summary), lw: c.lw });
for (const d of W.PSVaultData.docs) N.push({ d: 'vault', id: d.id, t: d.t, ag: String(d.agency || '').split(' — ')[0].trim(), y: +d.year || yr(d.written), sub: String(d.agency || '').split(' — ')[0], m: d.tags || [], res: d.status === 'explained' ? 'explained' : /unresolved|contested|claim/.test(d.status) ? 'open' : null, x: txt(d.t, d.agency, d.short, d.summary, d.why), links: d.links || [] });
for (const e of W.LW_DATA.events) N.push({ d: 'watch', id: e.id, t: e.title, y: e.year != null ? e.year : yr(e.date), sub: e.place || '', m: (MD.lw || {})[e.id] || e.motifs || [], lat: e.lat, lon: e.lon, era: e.era, cont: e.continent, res: e.badge === 'explained' ? 'explained' : e.badge === 'hoax' ? 'hoax' : /disputed|unresolved/.test(e.badge) ? 'open' : null, x: txt(e.title, e.hook, e.reported, e.skeptics, e.endures), atlas: e.atlas });
for (const p of W.PSPeopleData.people) N.push({ d: 'people', id: p.slug, t: p.name, y: null, py: yr(p.era), sub: p.role, m: [], res: null, x: txt(p.role, p.line, p.story), cat: p.cat, badge: p.badge, links: p.links || {} });
W.PSFirstContactData.chapters.forEach((c, k) => N.push({ d: 'fc', id: c.id, t: c.title, y: null, sub: 'First Contact · chapter ' + (k + 1), m: [], res: null, x: JSON.stringify(c), ch: c, n: k + 1 }));
N.forEach((n, k) => { n.k = k; n.twin = n.d === 'world' && n.lw ? 'watch:' + n.lw : n.d + ':' + n.id; n.m = n.m.filter(m => TAX[m]); });
const BY = {}; for (const n of N) BY[n.d + ':' + n.id] = n;
const get = (d, id) => BY[(d === 'lw' ? 'watch' : d === 'doc' ? 'vault' : d) + ':' + id];

/* ---- candidate edges: C[from][to] = [{tier, score, reason}] */
const C = N.map(() => new Map());
const add = (a, b, tier, score, reason) => { if (!a || !b || a === b) return; const m = C[a.k]; if (!m.has(b.k)) m.set(b.k, []); const l = m.get(b.k); if (!l.some(r => r.reason === reason)) l.push({ tier, score, reason }); };
// what a reader gets by following a link to node b
const landing = b => b.d === 'vault' ? 'The original file' : b.d === 'atlas' || b.d === 'world' ? 'The case on the map' : b.d === 'watch' ? 'The story in the Long Watch'
  : b.d === 'fc' ? 'The beginner walkthrough' : b.cat === 'military' || b.cat === 'witness' ? 'A witness in this story' : b.cat === 'disputed' ? 'A disputed figure in this story' : 'A person in this story';
const link = (a, b, s = 1) => { if (!a || !b) return; add(a, b, 5, s, landing(b)); add(b, a, 5, s - .05, a.d === 'vault' && b.d === 'vault' ? 'A related file' : landing(a)); };
for (const n of N) {
  if (n.d === 'vault') for (const l of n.links) { const b = get(l.k, l.id); if (b) { if (b.d === 'vault') { add(n, b, 5, 1, 'A related file'); add(b, n, 5, .9, 'A related file'); } else link(n, b); } }
  if (n.d === 'watch' && n.atlas) link(n, get('atlas', n.atlas) || get('world', n.atlas), 1.1);
  if (n.d === 'world' && n.lw) link(n, get('watch', n.lw), 1.1);
  if (n.d === 'people') { for (const d of ['atlas', 'watch', 'vault']) for (const id of (n.links[d] || [])) link(n, get(d, id) || get('world', id), 1.2); for (const mm of (mentions[n.id] || [])) link(n, get(mm.d, mm.id), .8); }
  if (n.d === 'fc') (function walk(o) { if (!o || typeof o !== 'object') return; if (typeof o.vault === 'string') link(n, get('vault', o.vault)); if (typeof o.atlas === 'string') link(n, get('atlas', o.atlas)); if (Array.isArray(o.go) && typeof o.go[1] === 'string') link(n, get(o.go[0], o.go[1])); for (const v of Object.values(o)) walk(v); })(n.ch);
}
// the same investigation or programme, named in both records
const PROG = [['Project Sign', /\bProject Sign\b/], ['Project Grudge', /\bGrudge\b/], ['Project Blue Book', /\bBlue Book\b/], ['Condon Committee', /\bCondon\b/], ['Robertson Panel', /Robertson Panel/], ['AATIP', /\bAATIP\b|Advanced Aerospace Threat/], ['AARO', /\bAARO\b|All-domain Anomaly/], ['UAP Task Force', /UAP Task Force|UAPTF/], ['GEIPAN', /\bGEIPAN\b|\bGEPAN\b|\bSEPRA\b/], ['UK Ministry of Defence', /Ministry of Defence/]];
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const near = (a, b) => a.y != null && b.y != null ? Math.max(0, 1 - Math.abs(a.y - b.y) / 40) : .2;
for (const [name, re] of PROG) {
  const g = N.filter(n => re.test(n.x)); const reason = `Also ${/^[AEIOU]/.test(name) && !/^U[A-Z]/.test(name) ? 'an' : 'a'} ${name} story`;
  for (const a of g) for (const b of g) if (a !== b) add(a, b, 4, near(a, b) + hash(a.id + b.id + name) * .5 + (b.d !== a.d ? .2 : 0), reason);
}
const MOT = { official: 'Also drew an official investigation', mass: 'Also had many witnesses at once', military: 'Also has military or pilot witnesses', nuclear: 'Also involves a nuclear site', beings: 'Also reports beings' };
const motReason = m => MOT[m] || 'Also reports ' + TAX[m].short;
const freq = {}; for (const n of N) for (const m of n.m) freq[m] = (freq[m] || 0) + 1;
const km = (a, b) => { const R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r, h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const CAT = { 'Alleged abduction': 'Another abduction claim', 'Alleged entity encounter': 'Another entity encounter claim', 'Close encounter': 'Another close encounter', 'Government investigation': 'Another government investigation', 'Historical testimony': 'Another piece of historical testimony', 'Disputed case': 'Another disputed case' };
const century = y => y < 0 ? 'Also from before the common era' : y < 1500 ? 'Also from before 1500' : y < 1900 ? `Also from the ${Math.floor(y / 100) * 100}s` : null;
const chrono = d => N.filter(n => n.d === d && n.y != null).sort((p, q) => p.y - q.y);
const decade = y => y >= 1500 ? `Also from the ${Math.floor(y / 10) * 10}s` : null;
for (const a of N) for (const b of N) {
  if (a === b) continue;
  const sh = a.m.filter(m => b.m.includes(m)); const h = hash(a.id + '>' + b.id), cross = b.d !== a.d ? .25 : 0;
  const sim = sh.reduce((s, m) => s + (m === 'official' ? .3 : 1 + 20 / freq[m]), 0);
  const specific = sh.some(m => m !== 'official' && m !== 'military' && m !== 'mass');
  if (specific && a.res === 'open' && b.res === 'explained') add(a, b, 3, sim + near(a, b) + h * .3, 'A similar case that was explained');
  if (specific && a.res === 'open' && b.res === 'hoax') add(a, b, 3, sim + near(a, b) + h * .3 - .5, 'A similar case widely seen as a hoax');
  if (specific && (a.res === 'explained' || a.res === 'hoax') && b.res === 'open') add(a, b, 3, sim + near(a, b) + h * .3, 'A similar case that is still disputed');
  for (const m of sh) add(a, b, 2, sim + near(a, b) * .8 + h * .6 + cross - (m === 'official' ? 2 : 0), motReason(m));
  if (a.st && a.st === b.st) add(a, b, 1, 2 + h + cross, 'Also in ' + a.st);
  if (a.lat != null && b.lat != null && km(a, b) < 150) add(a, b, 1, 2 + h + cross, 'Reported less than 150 km away');
  if (a.y != null && b.y != null) {
    const dy = Math.abs(a.y - b.y);
    if (dy === 0) add(a, b, 1, 1.6 + h + cross, 'Also from ' + (a.y < 0 ? -a.y + ' BCE' : a.y));
    else if (dy <= 2 && a.y > 1500) add(a, b, 1, 1.2 + h + cross, 'From the same few years');
    else if (decade(a.y) && decade(a.y) === decade(b.y)) add(a, b, 1, .6 + h + cross, decade(a.y));
  }
  if (a.lat != null && b.lat != null && km(a, b) >= 150 && km(a, b) < 600) add(a, b, 1, 1 + h + cross, 'Reported in the same part of the world');
  if (a.y != null && b.y != null && century(a.y) && century(a.y) === century(b.y) && Math.abs(a.y - b.y) > 2 && decade(a.y) !== decade(b.y)) add(a, b, 0, .8 + h + cross, century(a.y));
  if (a.d === 'atlas' && b.d === 'atlas' && CAT[a.cat] && a.cat === b.cat) add(a, b, 1, .9 + h, CAT[a.cat]);
  if (a.d === 'vault' && b.d === 'vault' && a.ag && a.ag === b.ag && a.ag.length < 40) add(a, b, 1, .9 + h + near(a, b), 'Another file from the same agency');
  if (a.cont && a.cont === b.cont && a.cont !== 'North America') add(a, b, 0, .5 + h + near(a, b), 'Also in ' + a.cont);
  if (a.era && a.era === b.era) add(a, b, 0, h, 'From the same era of the Long Watch');
  if (a.d === 'fc' && b.d === 'fc') add(a, b, 0, 1 - Math.abs(a.n - b.n) / 10 + (b.n === a.n + 1 ? 1 : 0), b.n === a.n + 1 ? 'The next First Contact chapter' : b.n === a.n - 1 ? 'The First Contact chapter before this' : 'First Contact chapter ' + b.n);
  if (a.d === 'people' && b.d === 'people') add(a, b, 0, h + (a.cat === b.cat ? 1 : 0) + (a.py && b.py ? Math.max(0, 1 - Math.abs(a.py - b.py) / 30) : 0), a.cat === b.cat ? 'Filed in the same group of people' : 'Another person of interest');
}

for (const d of ['watch', 'vault', 'atlas', 'world']) { const l = chrono(d), nm = { watch: 'the Long Watch', vault: 'the Vault', atlas: 'the Atlas', world: 'the Atlas' }[d]; l.forEach((n, k) => { if (l[k + 1]) add(n, l[k + 1], 0, .4, 'Next in time in ' + nm); if (l[k - 1]) add(n, l[k - 1], 0, .3, 'Just before this in ' + nm); }); }

/* ---- pick up to 10 per node: best tier first, one reason each, nobody hogs the graph */
const CAP = { 5: 4, 4: 2, 3: 1, 2: 3, 1: 3, 0: 2 }, MAX = 10; const indeg = N.map(() => 0); const E = [];
for (const a of N) {
  const flat = []; for (const [bk, l] of C[a.k]) for (const r of l) flat.push({ bk, ...r });
  const rank = () => flat.sort((p, q) => q.tier - p.tier || (q.score - indeg[q.bk] * .12) - (p.score - indeg[p.bk] * .12));
  const out = [], usedT = new Set(), usedR = new Set(), per = {};
  const pass = (caps, dup) => { for (const c of rank()) { if (out.length >= MAX) break; if (usedT.has(N[c.bk].twin) || (!dup && usedR.has(c.reason))) continue; if (caps && (per[c.tier] || 0) >= CAP[c.tier]) continue; out.push(c); usedT.add(N[c.bk].twin); usedR.add(c.reason); per[c.tier] = (per[c.tier] || 0) + 1; } };
  pass(true); pass(false); const uniq = out.length; pass(false, true); a.uniq = uniq;
  { const head = out.slice(0, uniq).sort((p, q) => q.tier - p.tier || q.score - p.score); out.splice(0, uniq, ...head); }
  for (const c of out) indeg[c.bk]++;
  E.push(out);
}
const R = [], rIx = {}; const rid = s => rIx[s] != null ? rIx[s] : (rIx[s] = R.push(s) - 1);
const graph = { v: 1, n: N.map(n => [n.d, n.id, n.t, n.y, n.sub || '']), r: R, e: E.map(l => l.flatMap(c => [c.bk, rid(c.reason)])) };
const out = `/* GENERATED by tools/index/build-graph.mjs — do not edit. Connected files: neighbours and reasons for every record. */\nwindow.PSGraph=${JSON.stringify(graph)};\n`;
fs.writeFileSync('ps-graph.js', out);
const counts = E.map(l => l.length); const tiers = {}; E.forEach(l => l.slice(0, 3).forEach(c => tiers[c.tier] = (tiers[c.tier] || 0) + 1));
console.log('nodes', N.length, 'bytes', out.length, 'reasons', R.length, 'min', Math.min(...counts), 'under7', counts.filter(c => c < 7).length, 'top3 tiers', tiers, 'never linked to', indeg.filter(x => !x).length, 'max indeg', Math.max(...indeg));
if (process.argv[2]) { const n = N.find(n => n.id === process.argv[2]); console.log(n.t); for (const c of E[n.k]) console.log('  ', c.tier, N[c.bk].d, N[c.bk].t, '|', c.reason); }
console.log('fewer than 6 distinct reasons:', N.filter(n => n.uniq < 6).map(n => n.id + ':' + n.uniq).join(' ') || 'none', '| fewer than 8 neighbours:', N.filter(n => E[n.k].length < 8).map(n => n.id + ':' + E[n.k].length).join(' ') || 'none');
