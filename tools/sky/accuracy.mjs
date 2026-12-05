// THE SKY TONIGHT: accuracy check against published predictions.
//   Sun and Moon rise/set, Moon phase:  U.S. Naval Observatory data services (aa.usno.navy.mil/api)
//   Planet rise/set and ISS position:   NASA/JPL Horizons (ssd.jpl.nasa.gov/api/horizons.api)
// Three fixed places, the UTC day of the run. Prints a Markdown table; exits 1 if a rise/set differs by more than 2 minutes.
// Run in GitHub Actions (.github/workflows/sky-accuracy.yml): the build sandbox cannot reach either service.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), require = createRequire(import.meta.url);
globalThis.self = globalThis; globalThis.window = globalThis;
for (const f of ['astronomy.min.js', 'satellite.min.js']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'sky/vendor', f), 'utf8'));
const E = require(path.join(ROOT, 'sky/sky-engine.js')); E._setLibs(globalThis.Astronomy, globalThis.satellite);
const PLACES = [['Washington DC', 38.9, -77.0], ['London', 51.5, -0.1], ['Sydney', -33.9, 151.2]];
const day = process.argv[2] || new Date().toISOString().slice(0, 10), t0 = new Date(day + 'T00:00:00Z');
const elements = fs.existsSync(path.join(ROOT, 'data/sky/elements.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sky/elements.json'), 'utf8')) : null;
const get = async (u, json) => { const r = await fetch(u, { headers: { 'User-Agent': 'ProjectSignal-SkyTonight-accuracy-check/1.0' } }); if (!r.ok) throw new Error(`${r.status} from ${new URL(u).host}`); return json ? r.json() : r.text(); };
const hm = iso => iso ? new Date(Math.round(Date.parse(iso) / 6e4) * 6e4).toISOString().slice(11, 16) : null, /* to the nearest minute, as the tables are */ mins = s => s == null ? null : +s.slice(0, 2) * 60 + +s.slice(3, 5);
const diff = (a, b) => { if (a == null || b == null) return null; let d = mins(a) - mins(b); if (d > 720) d -= 1440; if (d < -720) d += 1440; return d; };
const MON = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
const rows = [], notes = []; let worst = 0, fail = false;
const add = (place, what, ours, theirs, src, limit) => { const d = diff(ours, theirs); if (d != null) worst = Math.max(worst, Math.abs(d)); if (d != null && limit != null && Math.abs(d) > limit) fail = true; rows.push(`| ${place} | ${what} | ${ours || 'none'} | ${theirs || 'none'} | ${d == null ? (ours == theirs ? 'agree' : 'CHECK') : (d > 0 ? '+' : '') + d + ' min'} | ${src} |`); };
async function horizons(cmd, lat, lon, extra) {
  const q = new URLSearchParams({ format: 'text', COMMAND: `'${cmd}'`, OBJ_DATA: 'NO', MAKE_EPHEM: 'YES', EPHEM_TYPE: 'OBSERVER', CENTER: "'coord@399'", COORD_TYPE: 'GEODETIC', SITE_COORD: `'${lon},${lat},0'`, QUANTITIES: "'4'", ...extra });
  const t = await get('https://ssd.jpl.nasa.gov/api/horizons.api?' + q); const a = t.indexOf('$$SOE'), b = t.indexOf('$$EOE'); if (a < 0) throw new Error('Horizons: ' + t.slice(0, 300).replace(/\s+/g, ' '));
  return t.slice(a + 5, b).split('\n').filter(l => l.trim());
}
for (const [name, lat, lon] of PLACES) {
  const r = E.tonight({ lat, lon, date: t0, elements });
  // --- USNO: Sun and Moon ---
  try {
    const u = await get(`https://aa.usno.navy.mil/api/rstt/oneday?date=${day}&coords=${lat},${lon}&tz=0`, true), p = u.properties.data, f = (list, ph) => (list.find(x => x.phen === ph) || {}).time || null;
    add(name, 'Sunrise', hm(r.sun.sunrise), f(p.sundata, 'Rise'), 'USNO', 2); add(name, 'Sunset', hm(r.sun.sunset), f(p.sundata, 'Set'), 'USNO', 2);
    add(name, 'Civil twilight begins', hm(r.sun.civilDawn), f(p.sundata, 'Begin Civil Twilight'), 'USNO', 2); add(name, 'Civil twilight ends', hm(r.sun.civilDusk), f(p.sundata, 'End Civil Twilight'), 'USNO', 2);
    add(name, 'Moonrise', hm(r.moon.rise), f(p.moondata, 'Rise'), 'USNO', 2); add(name, 'Moonset', hm(r.moon.set), f(p.moondata, 'Set'), 'USNO', 2);
    const at = E.skyAt({ lat, lon, date: new Date(day + 'T12:00:00Z') }).moon;
    rows.push(`| ${name} | Moon phase | ${at.phase}, ${at.illuminated}% | ${p.curphase}, ${p.fracillum} | ${at.phase.toLowerCase() === String(p.curphase).toLowerCase() ? 'agree' : 'CHECK'} | USNO |`);
  } catch (e) { notes.push(`${name}: USNO not read (${e.message}).`); }
  // --- Horizons: planet rise and set ---
  for (const [pl, id] of [['Mercury', 199], ['Venus', 299], ['Mars', 499], ['Jupiter', 599], ['Saturn', 699]]) {
    try {
      const lines = await horizons(id, lat, lon, { START_TIME: `'${day} 00:00'`, STOP_TIME: `'${new Date(+t0 + 864e5).toISOString().slice(0, 10)} 00:00'`, STEP_SIZE: "'1m'", R_T_S_ONLY: "'TVH'" }), ev = {};
      for (const l of lines) { const m = l.match(/^ (\d{4})-([A-Za-z]{3})-(\d{2}) (\d{2}:\d{2}) (.)(.)/); if (m && 'rs'.includes(m[6]) && !ev[m[6]]) ev[m[6]] = m[4]; }
      const ours = r.planets.find(x => x.name === pl); add(name, pl + ' rise', hm(ours.rise), ev.r || null, 'JPL Horizons', 2); add(name, pl + ' set', hm(ours.set), ev.s || null, 'JPL Horizons', 2);
    } catch (e) { notes.push(`${name} ${pl}: Horizons not read (${e.message}).`); }
  }
  // --- Horizons: the space station at the peak of our first predicted pass (an independent SGP4 run on its own element set) ---
  const pass = r.passes.find(x => x.id === 'iss');
  if (!pass) notes.push(`${name}: no visible space station pass in these 24 hours, so nothing to compare.`);
  else try {
    const pk = new Date(Math.round(Date.parse(pass.peak) / 6e4) * 6e4), a = new Date(+pk - 3 * 6e4), b = new Date(+pk + 3 * 6e4), f = d => `'${d.toISOString().slice(0, 16).replace('T', ' ')}'`;
    const lines = await horizons(-125544, lat, lon, { START_TIME: f(a), STOP_TIME: f(b), STEP_SIZE: "'1m'" }); let best = null;
    for (const l of lines) { const m = l.match(/^ (\d{4})-([A-Za-z]{3})-(\d{2}) (\d{2}:\d{2})\s+\S*\s+(-?[\d.]+)\s+(-?[\d.]+)/); if (m && (!best || +m[6] > best.el)) best = { t: m[4], az: +m[5], el: +m[6] }; }
    if (best) rows.push(`| ${name} | Space station pass peak | ${hm(pass.peak)}, ${pass.peakAlt}° up, azimuth ${Math.round(pass.peakAz)}° | ${best.t}, ${best.el.toFixed(0)}° up, azimuth ${best.az.toFixed(0)}° | ${diff(hm(pk.toISOString()), best.t)} min, ${(pass.peakAlt - best.el).toFixed(1)}° | JPL Horizons (1 minute steps) |`);
  } catch (e) { notes.push(`${name}: space station not compared (${e.message}).`); }
}
const out = [`Accuracy check for ${day} (UTC times). Orbital data fetched ${elements ? elements.fetched : 'absent'}.`, '', '| Place | Quantity | Engine | Published | Difference | Source |', '|---|---|---|---|---|---|', ...rows, '', `Largest rise or set difference: ${worst} minute${worst === 1 ? '' : 's'}.`, ...notes.map(n => '- ' + n)].join('\n');
console.log(out); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + '\n');
if (fail) { console.error('\nFAIL: a rise or set time differs from the published value by more than 2 minutes.'); process.exit(1); }
