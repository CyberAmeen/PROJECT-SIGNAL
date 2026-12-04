// Prints number-bearing claims that appear with different values for the same case across decks
// (Atlas record, Long Watch entry, First Contact chapter, Case Threads stop). A report to read, not a gate:
// many differences are legitimate (a different quantity with the same unit). Run: node tools/index/check-consistency.mjs
import fs from 'fs'; import vm from 'vm';
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['long-watch-data.js', 'long-watch-more.js', 'long-watch-saga.js', 'first-contact-data.js', 'threads-data.js', 'world-data.js', 'data/world/_merged.js']) { try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx); } catch (e) { console.error('skip', f, e.message.slice(0, 80)); } }
const W = ctx.window, html = fs.readFileSync('index.html', 'utf8');
const a0 = html.indexOf('const archive=[') + 'const archive='.length; let depth = 0, i = a0; for (; i < html.length; i++) { const c = html[i]; if (c === '[') depth++; else if (c === ']') { depth--; if (!depth) break; } else if (c === '"') { i++; while (html[i] !== '"') { if (html[i] === '\\') i++; i++; } } }
const archive = JSON.parse(html.slice(a0, i + 1));
const texts = {}; const add = (key, deck, t) => { if (!key || !t) return; (texts[key] = texts[key] || []).push([deck, typeof t === 'string' ? t : JSON.stringify(t)]); };
for (const c of archive) add('atlas:' + c.id, 'atlas', c.summary);
const lwToAtlas = {}; for (const e of (W.LW_DATA && W.LW_DATA.events) || []) { const key = e.atlas ? 'atlas:' + e.atlas : 'watch:' + e.id; lwToAtlas['watch:' + e.id] = key; add(key, 'watch', [e.reported, e.skeptics, e.story, e.summary].filter(Boolean).join(' ')); }
const walk = (o, fn) => { if (!o || typeof o !== 'object') return; fn(o); for (const v of Object.values(o)) walk(v, fn); };
walk(W.LW_SAGA || W.LWSaga || W.PSSaga, o => { for (const [k, v] of Object.entries(o)) if (lwToAtlas['watch:' + k]) add(lwToAtlas['watch:' + k], 'saga', v); });
walk(W.PSFirstContact || W.FC_DATA || W.PSFCData, o => { if (o.atlas && typeof o.atlas === 'string') add('atlas:' + o.atlas, 'first-contact', o); });
walk(W.PSThreadsData || W.PSThreads, o => { if (Array.isArray(o) && typeof o[0] === 'string' && /^(atlas|watch|world|vault):/.test(o[0]) && typeof o[1] === 'string') add(lwToAtlas[o[0]] || o[0], 'threads', o[1]); });
for (const c of (W.PSWorldData && W.PSWorldData.cases) || []) { add(c.lw ? (lwToAtlas['watch:' + c.lw] || 'watch:' + c.lw) : 'world:' + c.id, 'world', c.summary); }
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, hundred: 100 };
const UNITS = 'hours?|minutes?|seconds?|days?|weeks?|months?|years?|miles|kilometres|km|feet|metres|witnesses|people|children|pupils|students|officers|men|soldiers|pilots|objects|lights|discs|reports|sightings|missiles|aircraft|jets';
const RE = new RegExp(`\\b(about |around |some |nearly |more than |over |at least )?(\\d[\\d,.]*|${Object.keys(WORDS).join('|')})[- ](${UNITS})\\b`, 'gi');
let n = 0;
for (const [key, list] of Object.entries(texts)) {
  if (new Set(list.map(l => l[0])).size < 2) continue; const by = {};
  for (const [deck, t] of list) for (const m of t.matchAll(RE)) { const unit = m[3].toLowerCase().replace(/s$/, ''), val = WORDS[m[2].toLowerCase()] ?? +m[2].replace(/,/g, ''); ((by[unit] = by[unit] || {})[val] = by[unit][val] || new Set()).add(deck); }
  for (const [unit, vals] of Object.entries(by)) { const decks = new Set(Object.values(vals).flatMap(s => [...s])); if (Object.keys(vals).length > 1 && decks.size > 1 && !['year'].includes(unit)) { n++; console.log(`${key}  ${unit}: ` + Object.entries(vals).map(([v, d]) => `${v} (${[...d].join(', ')})`).join(' | ')); } }
}
console.log(`${Object.keys(texts).length} cases read, ${n} lines to check by eye`);
