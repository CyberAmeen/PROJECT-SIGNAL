// THE SKY TONIGHT: fetch public orbital elements from CelesTrak and reduce them to what the app needs.
// Follows https://celestrak.org/usage-policy.php (read 5 Dec 2026): one download per group per run, runs are 8 hours apart
// (the data updates every 2 hours), CSV format, compressed transfer, and a hard stop on any response that is not HTTP 200.
// The app never calls CelesTrak; it reads the committed data/sky/elements.json from the site.
// Output rows: [name, norad, intlDes, epoch, meanMotion, ecc, incl, raan, argp, meanAnom, bstar, ndot, kind, launchKey, ageDays]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const UA = 'ProjectSignal-SkyTonight/1.0 (+https://github.com/CyberAmeen/PROJECT-SIGNAL; fetches 3 times a day)';
const GROUPS = [['stations', 'station'], ['visual', 'bright'], ['starlink', 'starlink']];
const STATIONS = { 25544: 'International Space Station', 48274: 'Tiangong space station' };
const FRESH_DAYS = 21;
// curl, because a connection from a hosted runner can take longer than fetch's fixed 10 second connect limit.
// A connection that never opens is not a download; it is tried once more after a minute, then the run gives up until the next schedule.
function get(url) {
  const a = ['-sS', '--compressed', '--connect-timeout', '45', '--max-time', '120', '-A', UA, '-o', '/tmp/sky-body', '-w', '%{http_code}', url];
  for (let t = 0; t < 2; t++) {
    try { return { status: +execFileSync('curl', a, { encoding: 'utf8' }), text: fs.readFileSync('/tmp/sky-body', 'utf8') }; }
    catch (e) { console.error(`No connection to CelesTrak (${String(e.stderr || e.message).trim().split('\n').pop()})`); if (!t) execFileSync('sleep', ['60']); }
  }
  console.error('CelesTrak could not be reached from this runner. The previous data file is kept.'); process.exit(1);
}
async function group(name) {
  const r = get(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${name}&FORMAT=csv`);
  if (r.status !== 200) { console.error(`CelesTrak answered ${r.status} for ${name}: ${r.text.slice(0, 200)}`); console.error('Stopping, as the usage policy asks. The previous data file is kept.'); process.exit(r.status === 403 ? 0 : 1); }
  const lines = r.text.trim().split(/\r?\n/), head = lines.shift().split(',');
  return lines.map(l => { const c = l.split(','), o = {}; head.forEach((h, i) => o[h] = c[i]); return o; });
}
const out = [], seen = new Set(), counts = {}, note = { header: null, minAgeDays: null, low: 0 };
for (const [g, kind] of GROUPS) {
  const rows = await group(g); counts[g] = rows.length;
  for (const o of rows) {
    const id = +o.NORAD_CAT_ID, n = +o.MEAN_MOTION; if (!id || !n || seen.has(id)) continue;
    let name = o.OBJECT_NAME, launch = '', age = null;
    if (kind === 'station') { if (!STATIONS[id]) continue; name = STATIONS[id]; }
    if (kind === 'starlink') {
      // days since launch, from the revolution count at epoch: approximate, and labelled as such in the app
      age = +o.REV_AT_EPOCH > 0 ? +(+o.REV_AT_EPOCH / n).toFixed(1) : null;
      note.header = note.header || Object.keys(o).join(','); if (age != null && (note.minAgeDays == null || age < note.minAgeDays)) note.minAgeDays = age; if (n >= 15.5) note.low++;
      // kept when recently launched, or still low (above 15.5 revolutions a day is below about 410 km): the two cases where a train can be seen
      if (!(age != null && age <= FRESH_DAYS) && !(n >= 15.5)) continue;
      launch = String(o.OBJECT_ID || '').replace(/[A-Z]+$/, '');
    }
    seen.add(id);
    out.push([name, id, o.OBJECT_ID, o.EPOCH, n, +o.ECCENTRICITY, +o.INCLINATION, +o.RA_OF_ASC_NODE, +o.ARG_OF_PERICENTER, +o.MEAN_ANOMALY, +o.BSTAR, +o.MEAN_MOTION_DOT, kind, launch, age]);
  }
}
if (!out.some(r => r[1] === 25544)) { console.error('The space station is missing from the reply; keeping the previous file.'); process.exit(1); }
const doc = { v: 1, fetched: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), source: 'CelesTrak GP data (celestrak.org), derived from U.S. Space Force catalogue data', received: counts, starlinkCheck: note, cols: ['name', 'norad', 'intlDes', 'epoch', 'n', 'e', 'i', 'raan', 'argp', 'ma', 'bstar', 'ndot', 'kind', 'launch', 'ageDays'], sats: out };
fs.mkdirSync('data/sky', { recursive: true }); fs.writeFileSync('data/sky/elements.json', JSON.stringify(doc) + '\n');
console.log(`data/sky/elements.json: ${out.length} objects (${out.filter(r => r[12] === 'station').length} stations, ${out.filter(r => r[12] === 'bright').length} bright, ${out.filter(r => r[12] === 'starlink').length} Starlinks under ${FRESH_DAYS} days), ${(fs.statSync('data/sky/elements.json').size / 1024).toFixed(0)} KB`);
