// THE SKY TONIGHT (plan S3): which records in the app already name a sky object as the explanation.
// Edges come from the records' own sourced text, never from opinion: a record links to a sky object only when one
// sentence in its summary or skeptical reading names that object together with an explaining word (skeptics, explained,
// identified, attributed, proposed ...). The reason shown to the reader is built from that fact and the sentence is kept
// in the output so a reviewer can check every edge. Writes sky/sky-links.json. Run: node tools/sky/build-links.mjs [--print]
import fs from 'fs'; import vm from 'vm';
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['world-data.js', 'data/world/_merged.js', 'long-watch-data.js', 'long-watch-more.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const W = ctx.window, html = fs.readFileSync('index.html', 'utf8');
const a0 = html.indexOf('const archive=[') + 'const archive='.length;
let depth = 0, i = a0; for (; i < html.length; i++) { const c = html[i]; if (c === '[') depth++; else if (c === ']') { depth--; if (!depth) break; } else if (c === '"') { i++; while (html[i] !== '"') { if (html[i] === '\\') i++; i++; } } }
const archive = JSON.parse(html.slice(a0, i + 1)).filter(c => /^ps-\d+/.test(c.id));
const strs = o => typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(strs) : o && typeof o === 'object' ? Object.entries(o).filter(([k]) => !/^(sources?|url|image|id|lw|vault|atlas|tags|motifs)$/.test(k)).flatMap(([, v]) => strs(v)) : [];
const R = [];
for (const c of archive) R.push({ deck: 'atlas', id: c.id, title: c.title, year: +String(c.date).slice(0, 4) || null, text: strs([c.summary, c.status, c.skeptic]) });
for (const c of (W.PSWorldData.cases || W.PSWorldData)) R.push({ deck: 'world', id: c.id, title: c.title, year: c.y, text: strs([c.summary, c.skeptic]), twin: c.lw ? 'watch:' + c.lw : null });
for (const e of W.LW_DATA.events) R.push({ deck: 'watch', id: e.id, title: e.title, year: e.year, text: strs(e), own: e.atlas ? 'atlas:' + e.atlas : null });
const EXPLAIN = /skeptic|sceptic|explain|explanation|identified|identif|attribut|proposed|suggest|concluded|conclusion|consistent with|mistak|misidentif|turned out|was (?:in fact|actually|probably|likely)|were (?:in fact|actually|probably|likely)|traced to|matched|blamed|put down to|ruled|determined|found to be/i;
const OBJ = [
  ['venus', 'Venus', /\bVenus\b/, 'the planet Venus'],
  ['jupiter', 'Jupiter', /\bJupiter\b/, 'the planet Jupiter'],
  ['mars', 'Mars', /\bMars\b(?! [A-Z])/, 'the planet Mars'],
  ['moon', 'The Moon', /\bthe [Mm]oon\b|\bmoonrise\b/, 'the Moon'],
  ['stars', 'Bright stars', /\bSirius\b|\bCapella\b|\bbright stars?\b|\bstars? (?:low|near the horizon)|\bscintillat/, 'a bright star'],
  ['iss', 'International Space Station', /\bInternational Space Station\b|\bISS\b/, 'the International Space Station'],
  ['starlink', 'Starlink', /\bStarlink\b/, 'Starlink satellites'],
  ['satellite', 'Satellites and rocket stages', /\bre-?entr(?:y|ies|ing)\b|\brocket (?:stage|body|booster|launch|test|exhaust|fuel)|\bmissile (?:test|launch)|\bsatellite(?:s)?\b(?! (?:TV|dish|phone|image))|\bCosmos \d+|\bKosmos[- ]\d+|\bspace debris\b|\bbooster\b/i, 'a satellite, rocket or re-entry'],
  ['meteor', 'Meteors and fireballs', /\bmeteor(?:s|ite|ites|oid)?\b|\bfireball|\bbolide/i, 'a meteor or fireball'],
  ['aircraft', 'Aircraft', /\baircraft\b|\bairliner|\baeroplane|\bairplane|\bhelicopter|\blanding lights?\b|\bflares?\b|\bblimp\b|\bairship\b/i, 'an aircraft or flares']
];
const sentences = t => t.split(/(?<=[.!?;])\s+(?=[A-Z"“(])/);
const out = {}, review = [];
for (const [key, name, re, words] of OBJ) {
  const hits = [];
  for (const r of R) {
    let found = null;
    for (const t of r.text) { for (const s of sentences(t)) if (re.test(s) && EXPLAIN.test(s)) { found = s.trim(); break; } if (found) break; }
    if (!found) continue;
    hits.push({ deck: r.deck, id: r.id, title: r.title, year: r.year, why: `Its own text names ${words} among the explanations offered or ruled out.`, quote: found.length > 260 ? found.slice(0, 257) + '...' : found, twin: r.twin || null, own: r.own || null });
  }
  // one entry per story: a world record and its Long Watch twin are the same case; keep the world record
  const have = new Set(hits.map(h => h.deck + ':' + h.id)), twins = new Set(hits.filter(h => h.twin).map(h => h.twin)), kept = hits.filter(h => !twins.has(h.deck + ':' + h.id) && !(h.own && have.has(h.own)));
  kept.sort((a, b) => (b.year || 0) - (a.year || 0));
  out[key] = kept.map(({ twin, own, ...h }) => h); review.push(`\n## ${name}: ${kept.length}`); for (const h of kept) review.push(`- ${h.deck}:${h.id} (${h.year}) ${h.title}\n    "${h.quote}"`);
}
const drop = fs.existsSync('tools/sky/links-reject.json') ? JSON.parse(fs.readFileSync('tools/sky/links-reject.json', 'utf8')) : {};
for (const k in out) out[k] = out[k].filter(h => !(drop[k] || []).includes(h.deck + ':' + h.id));
const byRecord = {}; for (const k in out) for (const h of out[k]) (byRecord[h.deck + ':' + h.id] = byRecord[h.deck + ':' + h.id] || []).push(k);
if (process.argv.includes('--print')) console.log(review.join('\n'));
fs.writeFileSync('sky/sky-links.json', JSON.stringify({ v: 1, note: 'GENERATED by tools/sky/build-links.mjs from the records\' own text. Do not edit.', objects: out, records: byRecord }) + '\n');
console.log(Object.entries(out).map(([k, v]) => `${k} ${v.length}`).join(' · '), '·', Object.keys(byRecord).length, 'records linked');
