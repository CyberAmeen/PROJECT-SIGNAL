// THE SKY TONIGHT: fetch public orbital elements from CelesTrak and reduce them to what the app needs.
// Follows https://celestrak.org/usage-policy.php (read 5 Dec 2026): one download per group per run, runs are 8 hours apart
// (the data updates every 2 hours), CSV format, compressed transfer, and a hard stop on any response that is not HTTP 200.
// The app never calls CelesTrak; it reads the committed data/sky/elements.json from the site.
// Output rows: [name, norad, intlDes, epoch, meanMotion, ecc, incl, raan, argp, meanAnom, bstar, ndot, kind, launchKey, ageDays]
import fs from 'node:fs';
const UA = 'ProjectSignal-SkyTonight/1.0 (+https://github.com/CyberAmeen/PROJECT-SIGNAL; fetches 3 times a day)';
const GROUPS = [['stations', 'station'], ['visual', 'bright'], ['starlink', 'starlink']];
const STATIONS = { 25544: 'International Space Station', 48274: 'Tiangong space station' };
const FRESH_DAYS = 21;
async function group(name) {
  const r = await fetch(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${name}&FORMAT=csv`, { headers: { 'User-Agent': UA, 'Accept-Encoding': 'gzip, br' } });
  if (r.status !== 200) { console.error(`CelesTrak answered ${r.status} for ${name}: ${(await r.text()).slice(0, 200)}`); console.error('Stopping, as the usage policy asks. The previous data file is kept.'); process.exit(r.status === 403 ? 0 : 1); }
  const lines = (await r.text()).trim().split(/\r?\n/), head = lines.shift().split(',');
  return lines.map(l => { const c = l.split(','), o = {}; head.forEach((h, i) => o[h] = c[i]); return o; });
}
const out = [], seen = new Set(), counts = {};
for (const [g, kind] of GROUPS) {
  const rows = await group(g); counts[g] = rows.length;
  for (const o of rows) {
    const id = +o.NORAD_CAT_ID, n = +o.MEAN_MOTION; if (!id || !n || seen.has(id)) continue;
    let name = o.OBJECT_NAME, launch = '', age = null;
    if (kind === 'station') { if (!STATIONS[id]) continue; name = STATIONS[id]; }
    if (kind === 'starlink') {
      // days since launch, from the revolution count at epoch: approximate, and labelled as such in the app
      age = +o.REV_AT_EPOCH > 0 ? +(+o.REV_AT_EPOCH / n).toFixed(1) : null;
      if (age == null || age > FRESH_DAYS) continue;
      launch = String(o.OBJECT_ID || '').replace(/[A-Z]+$/, '');
    }
    seen.add(id);
    out.push([name, id, o.OBJECT_ID, o.EPOCH, n, +o.ECCENTRICITY, +o.INCLINATION, +o.RA_OF_ASC_NODE, +o.ARG_OF_PERICENTER, +o.MEAN_ANOMALY, +o.BSTAR, +o.MEAN_MOTION_DOT, kind, launch, age]);
  }
}
if (!out.some(r => r[1] === 25544)) { console.error('The space station is missing from the reply; keeping the previous file.'); process.exit(1); }
const doc = { v: 1, fetched: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), source: 'CelesTrak GP data (celestrak.org), derived from U.S. Space Force catalogue data', received: counts, cols: ['name', 'norad', 'intlDes', 'epoch', 'n', 'e', 'i', 'raan', 'argp', 'ma', 'bstar', 'ndot', 'kind', 'launch', 'ageDays'], sats: out };
fs.mkdirSync('data/sky', { recursive: true }); fs.writeFileSync('data/sky/elements.json', JSON.stringify(doc) + '\n');
console.log(`data/sky/elements.json: ${out.length} objects (${out.filter(r => r[12] === 'station').length} stations, ${out.filter(r => r[12] === 'bright').length} bright, ${out.filter(r => r[12] === 'starlink').length} Starlinks under ${FRESH_DAYS} days), ${(fs.statSync('data/sky/elements.json').size / 1024).toFixed(0)} KB`);
