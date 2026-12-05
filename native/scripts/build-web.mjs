#!/usr/bin/env node
// PROJECT SIGNAL — bundle the site into the iPhone app (native/www) and build the widgets' offline data.
// Everything the app shows ships inside it, so it opens instantly and works with no connection. Only live feeds
// (SENTINEL, the daily Intel archive) come from the network, with the bundled copy as the fallback.
// Usage: node native/scripts/build-web.mjs        (from the repo root or anywhere)

import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { execSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, '../..'), NATIVE = resolve(here, '..'), WWW = join(NATIVE, 'www'), WIDGET = join(NATIVE, 'build', 'widget');

// what stays out of the app: tooling, docs, tests, the Worker, CI, and the social-card images used only by link previews
const SKIP_DIRS = new Set(['.git', '.github', 'native', 'tools', 'sentinel', 'node_modules', 'share', 's', 'hk-test', 'test', 'tests']);
const SKIP_FILE = f => /\.(md|yml|yaml|py|mjs|sh|toml|log)$/i.test(f) || ['oe-test.html', 'CNAME', '.gitignore', '.nojekyll', 'package.json', 'package-lock.json'].includes(f) || f.startsWith('.');

rmSync(WWW, { recursive: true, force: true }); mkdirSync(WWW, { recursive: true });
let files = 0, bytes = 0;
for (const name of readdirSync(ROOT)) {
  const src = join(ROOT, name), st = statSync(src);
  if (st.isDirectory()) { if (SKIP_DIRS.has(name)) continue; cpSync(src, join(WWW, name), { recursive: true, filter: s => !/\/\.(git|DS_Store)/.test(s) }); }
  else { if (SKIP_FILE(name)) continue; cpSync(src, join(WWW, name)); }
}
const walk = d => { for (const n of readdirSync(d)) { const p = join(d, n), s = statSync(p); if (s.isDirectory()) walk(p); else { files++; bytes += s.size; } } };
walk(WWW);
let commit = ''; try { commit = execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim(); } catch {}
writeFileSync(join(WWW, 'native-build.json'), JSON.stringify({ builtAt: new Date().toISOString(), commit, files, bytes }));
if (!existsSync(join(WWW, 'index.html'))) throw new Error('index.html missing from the bundle');
if (!readFileSync(join(WWW, 'index.html'), 'utf8').includes('native-bridge.js')) throw new Error('index.html does not load native-bridge.js');
console.log(`bundled ${files} files, ${(bytes / 1048576).toFixed(1)} MB → native/www (${commit})`);

// ---------- fonts: bundle Oxanium + Space Grotesk so the app looks right offline (best effort; CI has network) ----------
{
  const idx = join(WWW, 'index.html'); let h = readFileSync(idx, 'utf8');
  const m = h.match(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"\/>/);
  if (m) {
    try {
      const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
      let css = await (await fetch(m[1].replace(/&amp;/g, '&'), { headers: { 'User-Agent': UA } })).text();
      mkdirSync(join(WWW, 'fonts'), { recursive: true }); let k = 0;
      for (const u of [...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g) || [])]) {
        const name = `f${k++}.woff2`; writeFileSync(join(WWW, 'fonts', name), Buffer.from(await (await fetch(u)).arrayBuffer()));
        css = css.split(u).join(name);
      }
      writeFileSync(join(WWW, 'fonts', 'fonts.css'), css);
      try { writeFileSync(join(WWW, 'fonts', 'OFL.txt'), readFileSync(new URL('../fonts-OFL.txt', import.meta.url))); } catch (e) { console.warn('font licence text not copied: ' + e.message); }   // OFL 1.1 asks for the licence to travel with the fonts
      h = h.replace(m[0], '<link rel="stylesheet" href="fonts/fonts.css"/>').replace(/<link rel="preconnect" href="https:\/\/fonts\.g[^>]*>/g, '');
      writeFileSync(idx, h); console.log(`fonts bundled: ${k} files`);
    } catch (e) { console.warn('fonts not bundled (offline?): ' + e.message); }
  }
}

// ---------- widget data (runs the site's own data files in a sandbox) ----------
const load = (file) => { const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(readFileSync(join(ROOT, file), 'utf8'), ctx); return ctx.window; };
mkdirSync(WIDGET, { recursive: true });

// Daily Decrypt: the redacted line and its source. The answer is never included.
const DC = load('decrypt-data.js').PSDecryptData;
const launch = (readFileSync(join(ROOT, 'agent.js'), 'utf8').match(/LAUNCH\s*=\s*\[(\d+),\s*(\d+),\s*(\d+)\]/) || []).slice(1).map(Number);
if (launch.length !== 3) throw new Error('could not read the Decrypt launch date from agent.js');
const puzzles = DC.p.map(p => ({ n: p.n, t: p.t, l: p.l, agency: p.src.agency, date: p.src.date }));
writeFileSync(join(WIDGET, 'decrypt-widget.json'), JSON.stringify({ launch, p: puzzles }));

// On This Day: dated Long Watch events and Vault documents. Exact day when there is one, else the nearest within a week.
const MON = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function parseDay(s) {
  s = String(s || ''); let m;
  if ((m = s.match(/\b(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{3,4})\b/i))) return { d: +m[1], mo: MON.indexOf(m[2].toLowerCase()) + 1, y: +m[3] };
  if ((m = s.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s+(\d{3,4})\b/i))) return { d: +m[2], mo: MON.indexOf(m[1].toLowerCase()) + 1, y: +m[3] };
  return null;
}
const pretty = p => `${p.d} ${MON[p.mo - 1][0].toUpperCase() + MON[p.mo - 1].slice(1)} ${p.y}`;
const pool = [];
for (const e of load('long-watch-data.js').LW_DATA.events) { const p = parseDay(e.date); if (p) pool.push({ id: e.id, kind: 'lw', title: e.title, p, place: e.place || '', hook: e.hook || '' }); }
for (const d of load('vault-data.js').PSVaultData.docs) { const p = parseDay(d.written); if (p) pool.push({ id: d.id, kind: 'vault', title: d.t.replace(/\s+—\s+.*/, ''), p, place: d.place || d.agency.split(/\s+[—(]/)[0], hook: d.short || '' }); }
const key = (mo, d) => String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
const doy = (mo, d) => Math.round((Date.UTC(2024, mo - 1, d) - Date.UTC(2024, 0, 1)) / 864e5);
const days = {}; let exact = 0;
for (let t = 0; t < 366; t++) {
  const dt = new Date(Date.UTC(2024, 0, 1) + t * 864e5), mo = dt.getUTCMonth() + 1, d = dt.getUTCDate();
  const hit = pool.filter(x => x.p.mo === mo && x.p.d === d).sort((a, b) => (a.kind === 'lw' ? 0 : 1) - (b.kind === 'lw' ? 0 : 1) || a.p.y - b.p.y);
  let pick = hit[t % Math.max(1, hit.length)], isExact = !!pick;
  let near = 'day';
  if (!pick) { let best = null, bd = 1e9; for (const x of pool) { let dd = Math.abs(doy(x.p.mo, x.p.d) - t); dd = Math.min(dd, 366 - dd); if (dd < bd || (dd === bd && x.kind === 'lw' && best.kind !== 'lw')) { bd = dd; best = x; } } pick = best; near = bd <= 7 ? 'week' : 'archive'; }
  if (isExact) exact++;
  days[key(mo, d)] = { id: pick.id, kind: pick.kind, title: pick.title, date: pretty(pick.p), year: pick.p.y, place: pick.place, hook: pick.hook, exact: isExact, near };
}
writeFileSync(join(WIDGET, 'onthisday.json'), JSON.stringify({ days }));
// the web Intel Deck uses the same picks for its "From the archive" slide on slow news days
writeFileSync(join(ROOT, 'data', 'onthisday.json'), JSON.stringify({ days }));
console.log(`widget data: ${puzzles.length} decrypt puzzles (launch ${launch.join('-')}), ${pool.length} dated records, ${exact}/366 days with an exact anniversary`);

// ---------- Spotlight: every Vault file and Long Watch event, searchable from the iPhone home screen ----------
{
  const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
  const items = [];
  for (const d of load('vault-data.js').PSVaultData.docs) items.push({ id: 'vault/' + d.id, url: 'projectsignal://open/vault/' + d.id, title: d.t,
    text: clip(d.short || d.summary || d.why, 240), keywords: [...new Set([...(d.tags || []), 'UFO', 'UAP', 'declassified', String(d.year || ''), (d.agency || '').split(/[\s—(]/)[0]].filter(Boolean))], kind: 'File' });
  for (const e of load('long-watch-data.js').LW_DATA.events) items.push({ id: 'lw/' + e.id, url: 'projectsignal://open/lw/' + e.id, title: e.title,
    text: clip([e.date, e.place].filter(Boolean).join(' · ') + (e.hook ? ' — ' + e.hook : ''), 240), keywords: [...new Set(['UFO', 'sighting', String(e.year || ''), e.place, ...(e.motifs || [])].filter(Boolean))], kind: 'Encounter' });
  for (const pp of load('people-data.js').PSPeopleData.people) items.push({ id: 'people/' + pp.slug, url: 'projectsignal://open/people/' + pp.slug, title: pp.name,
    text: clip(pp.role + ' — ' + pp.line, 240), keywords: [...new Set(['UFO', 'UAP', 'person of interest', ...pp.aliases])], kind: 'Person' });
  writeFileSync(join(WWW, 'spotlight.json'), JSON.stringify({ v: 1, items }));
  console.log(`spotlight: ${items.length} items`);
}
