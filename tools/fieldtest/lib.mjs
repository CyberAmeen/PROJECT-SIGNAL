// Shared by tools/fieldtest/build.mjs and check.mjs: loads the archive and holds the rules that turn a sourced field
// into an answer. Run from the repo root.
import fs from 'fs'; import vm from 'vm';
export function load() {
  const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
  for (const f of ['world-data.js', 'vault-data.js', 'long-watch-data.js', 'long-watch-more.js', 'people-data.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
  const W = ctx.window, html = fs.readFileSync('index.html', 'utf8');
  const a0 = html.indexOf('const archive=[') + 'const archive='.length;
  let depth = 0, i = a0; for (; i < html.length; i++) { const c = html[i]; if (c === '[') depth++; else if (c === ']') { depth--; if (!depth) break; } else if (c === '"') { i++; while (html[i] !== '"') { if (html[i] === '\\') i++; i++; } } }
  const yr = d => { const m = String(d || '').match(/-?\d{3,4}/); return m ? +m[0] : null; };
  const atlas = JSON.parse(html.slice(a0, i + 1)).filter(c => /^ps-\d+/.test(c.id)).map(c => ({ deck: 'atlas', id: c.id, title: c.title, y: yr(c.date), place: c.place }));
  const ix = JSON.parse(fs.readFileSync('data/world/index.json', 'utf8')), world = [];
  const recs = {}; for (const rg of ix.regions) Object.assign(recs, JSON.parse(fs.readFileSync(`data/world/region-${rg}.json`, 'utf8')).records);
  for (const r of ix.rows) { const c = recs[r[0]] || {}; world.push({ deck: 'world', id: r[0], title: r[7], y: r[3], status: ix.status[r[4]], place: c.place, country: c.country, summary: c.summary }); }
  const vault = W.PSVaultData.docs.map(d => ({ deck: 'vault', id: d.id, title: d.t, y: +d.year, agency: d.agency, short: d.short, status: d.status, summary: d.summary }));
  const watch = W.LW_DATA.events.map(e => ({ deck: 'watch', id: e.id, title: e.title, y: e.year, place: [e.place, e.region].filter(Boolean).join(', '), badge: e.badge, hook: e.hook, skeptics: e.skeptics, reported: e.reported }));
  const people = W.PSPeopleData.people.map(p => ({ deck: 'people', id: p.slug, name: p.name, line: p.line, quote: p.quote }));
  return { atlas, world, vault, watch, people };
}
// the short name of the body that wrote a Vault file, from its own agency line
export function agencyOf(a) {
  a = String(a);
  if (/^University of Colorado/.test(a)) return 'University of Colorado';
  if (/^Austral/.test(a)) return 'Australian Government';
  if (/^(Federal Bureau)/.test(a)) return 'FBI';
  if (/^Central Intelligence/.test(a)) return 'CIA';
  if (/^NASA/.test(a)) return 'NASA';
  if (/^(House Committee|United States Senate|U\.S\. House)/.test(a)) return 'U.S. Congress';
  if (/^(Office of the Director|ODNI|Department of Defense|Department of War|U\.S\. Navy)/.test(a)) return 'ODNI or the Department of Defense';
  if (/^(U\.S\. Air Force|U\.S\. Army Air Forces|Headquarters, U\.S\. Air Force)/.test(a)) return 'U.S. Air Force';
  return null;
}
export const AGENCIES = ['U.S. Air Force', 'FBI', 'CIA', 'U.S. Congress', 'NASA', 'ODNI or the Department of Defense', 'Australian Government', 'University of Colorado'];
// status questions: the label options in a fixed order, and which label each record's own status field maps to
export const VAULT_ST = { explained: 'Explained', contested: 'Contested', unresolved: 'Unresolved' };
export const WATCH_ST = { explained: 'Explained', disputed: 'Disputed', unresolved: 'Unresolved', hoax: 'Hoax' };
export const WORLD_ST = { 'Conventional explanation documented': 'Explained', 'Reported event · explanation disputed': 'Disputed', 'Widely regarded as hoax or unreliable': 'Hoax or unreliable' };
export const fmtY = y => y < 0 ? -y + ' BCE' : String(y);
export const sentence = (s, max = 230) => { s = String(Array.isArray(s) ? s[0] : s || '').trim(); const m = s.match(/^.*?[.!?]["”’)]?(?=\s|$)/); let o = m && m[0].length >= 40 ? m[0] : s; if (o.length > max) o = o.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'; return o; };
