// Builds shelves-data.js: complete sets drawn from fields already in the records (plan P2). Nothing is hand-picked:
// every shelf is one rule over one field, the rule is printed here and shown in the app, and a shelf with fewer
// than 8 records is dropped. Run: node tools/index/build-shelves.mjs  (from the repo root). Add --check to verify only.
import fs from 'fs'; import vm from 'vm';
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['world-data.js', 'data/world/_merged.js', 'vault-data.js', 'long-watch-data.js', 'long-watch-more.js', 'signal-motifs.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const W = ctx.window;
const html = fs.readFileSync('index.html', 'utf8');
const a0 = html.indexOf('const archive=[') + 'const archive='.length;
let depth = 0, i = a0; for (; i < html.length; i++) { const c = html[i]; if (c === '[') depth++; else if (c === ']') { depth--; if (!depth) break; } else if (c === '"') { i++; while (html[i] !== '"') { if (html[i] === '\\') i++; i++; } } }
const archive = JSON.parse(html.slice(a0, i + 1));
const MD = W.__PSMotifData || {};
const yr = d => { const m = String(d || '').match(/-?\d{3,4}/); return m ? +m[0] : null; };

// one flat list, each record carrying only the fields the rules read
const recs = [
  ...archive.filter(c => /^ps-\d+/.test(c.id)).map(c => ({ deck: 'atlas', id: c.id, t: c.title, y: yr(c.date), status: c.status, cat: c.category, tags: (MD.atlas || {})[c.id] || [] })),
  ...(W.PSWorldData.cases || W.PSWorldData).map(c => ({ deck: 'world', id: c.id, t: c.title, y: c.y, status: c.status, cat: c.cat, tags: c.tags || [] })),
  ...W.PSVaultData.docs.map(d => ({ deck: 'vault', id: d.id, t: d.t, y: +d.year || yr(d.date), agency: d.agency || '', tags: d.tags || [] })),
  ...W.LW_DATA.events.map(e => ({ deck: 'watch', id: e.id, t: e.title, y: e.year != null ? e.year : yr(e.date), era: e.era, tags: (MD.lw || {})[e.id] || e.motifs || [] })),
];
const isCase = r => r.deck === 'atlas' || r.deck === 'world';
const tag = id => r => r.deck !== 'vault' && r.tags.includes(id);

// [id, title, one line shown to the reader (states the rule), rule as printed by this script, test]
const RULES = [
  ['explained', 'Explained', 'Every Atlas case whose status is "Conventional explanation documented".', 'atlas|world: status == "Conventional explanation documented"', r => isCase(r) && r.status === 'Conventional explanation documented'],
  ['on-record', 'On the official record', 'Every Atlas case whose status is "Official record / proceeding".', 'atlas|world: status == "Official record / proceeding"', r => isCase(r) && r.status === 'Official record / proceeding'],
  ['inquiries', 'Government investigations', 'Every Atlas case filed under the category "Government investigation".', 'atlas|world: category == "Government investigation"', r => isCase(r) && r.cat === 'Government investigation'],
  ['close', 'Close encounters', 'Every Atlas case filed under the category "Close encounter".', 'atlas|world: category == "Close encounter"', r => isCase(r) && r.cat === 'Close encounter'],
  ['radar', 'Seen on radar', 'Every case and Long Watch entry tagged "Radar confirmation".', 'atlas|world|watch: tags has "radar"', tag('radar')],
  ['nuclear', 'Nuclear sites', 'Every case and Long Watch entry tagged "Nuclear site".', 'atlas|world|watch: tags has "nuclear"', tag('nuclear')],
  ['triangle', 'Triangles and boomerangs', 'Every case and Long Watch entry tagged "Triangle / boomerang".', 'atlas|world|watch: tags has "triangle"', tag('triangle')],
  ['cylinder', 'Cylinders and cigars', 'Every case and Long Watch entry tagged "Tic Tac / cylinder".', 'atlas|world|watch: tags has "cylinder"', tag('cylinder')],
  ['crash', 'Crash and debris claims', 'Every case and Long Watch entry tagged "Crash / debris claim".', 'atlas|world|watch: tags has "crash"', tag('crash')],
  ['vehicle', 'Engines and lights failing', 'Every case and Long Watch entry tagged "Vehicle effects".', 'atlas|world|watch: tags has "vehicle"', tag('vehicle')],
  ['missing', 'Missing time', 'Every case and Long Watch entry tagged "Missing time".', 'atlas|world|watch: tags has "missing"', tag('missing')],
  ['formation', 'Lights in formation', 'Every case and Long Watch entry tagged "Lights in formation".', 'atlas|world|watch: tags has "formation"', tag('formation')],
  ['bluebook', 'Project Blue Book papers', 'Every Vault file whose issuing agency is U.S. Air Force, Project Blue Book.', 'vault: agency starts with "U.S. Air Force — Project Blue Book"', r => r.deck === 'vault' && r.agency.startsWith('U.S. Air Force — Project Blue Book')],
  ['cia', 'CIA papers', 'Every Vault file whose issuing agency is the Central Intelligence Agency.', 'vault: agency starts with "Central Intelligence Agency"', r => r.deck === 'vault' && r.agency.startsWith('Central Intelligence Agency')],
  ['fbi', 'FBI papers', 'Every Vault file whose issuing agency is the Federal Bureau of Investigation.', 'vault: agency starts with "Federal Bureau of Investigation"', r => r.deck === 'vault' && r.agency.startsWith('Federal Bureau of Investigation')],
  ['pre1900', 'Before 1900', 'Every record in any deck dated earlier than 1900.', 'any deck: year < 1900', r => r.y != null && r.y < 1900],
  ['saucer-years', '1947 to 1969', 'Every record in any deck dated from 1947 to 1969, the Blue Book years.', 'any deck: 1947 <= year <= 1969', r => r.y >= 1947 && r.y <= 1969],
  ['since2017', 'Since 2017', 'Every record in any deck dated 2017 or later.', 'any deck: year >= 2017', r => r.y >= 2017],
];
const MIN = 8;
const used = new Map(), table = [];
const ref = r => { const k = r.deck + ':' + r.id; if (!used.has(k)) { used.set(k, table.length); table.push([r.deck, r.id, r.t, r.y]); } return used.get(k); };
const shelves = [];
for (const [id, t, sub, rule, test] of RULES) {
  const hit = recs.filter(test).sort((a, b) => (a.y ?? 0) - (b.y ?? 0) || a.t.localeCompare(b.t));
  if (hit.length < MIN) { console.log(`skip  ${id.padEnd(13)} ${String(hit.length).padStart(3)}  (under ${MIN})  ${rule}`); continue; }
  for (const r of recs) if (hit.includes(r) !== !!test(r)) throw new Error('membership mismatch in ' + id);
  console.log(`shelf ${id.padEnd(13)} ${String(hit.length).padStart(3)}  ${rule}`);
  shelves.push({ id, t, sub, n: hit.map(ref) });
}
if (shelves.length < 10) throw new Error('fewer than 10 shelves: ' + shelves.length);
const out = `/* GENERATED by tools/index/build-shelves.mjs — do not edit. Each shelf is one rule over one field of the records. */\nwindow.PSShelvesData=${JSON.stringify({ recs: table, shelves })};\n`;
if (process.argv.includes('--check')) { if (fs.readFileSync('shelves-data.js', 'utf8') !== out) { console.error('shelves-data.js is stale: run node tools/index/build-shelves.mjs'); process.exit(1); } console.log('shelves-data.js is current'); }
else fs.writeFileSync('shelves-data.js', out);
console.log(shelves.length, 'shelves,', table.length, 'records,', out.length, 'bytes');
