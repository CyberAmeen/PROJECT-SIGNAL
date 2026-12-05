// THE SKY TONIGHT: the position must never leave the device.
// Serves the repo locally, runs the real page-side module and worker in a browser with a distinctive position,
// and fails if the latitude or longitude (exact or rounded) appears in any request URL, header or body.
// Run: node tools/sky/test-privacy.mjs     (needs Playwright; uses a throwaway local server)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.txt': 'text/plain' };
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
const LAT = 47.3769, LON = -122.9417, NEEDLES = ['47.3769', '122.9417', '47.38', '122.94', '47.4', '122.9', '47,', '122,'];
const b = await chromium.launch(), ctx = await b.newContext(), page = await ctx.newPage(), seen = [], bad = [];
ctx.on('request', r => { const all = [r.url(), JSON.stringify(r.headers()), r.postData() || ''].join('\n'); seen.push(r.url()); for (const n of NEEDLES) if (decodeURIComponent(all.replace(base, '')).includes(n)) bad.push(`${r.url()} carries "${n}"`); });
await page.goto(base + '/sky/vendor/LICENSES.txt');
await page.addScriptTag({ url: base + '/sky/sky-data.js?v=test' });
const out = await page.evaluate(async ([lat, lon]) => {
  const P = window.PSSky, saved = P.setPlace({ lat, lon, source: 'device' });
  const a = await P.tonight(), b = await P.tonight({ lat, lon, date: '2026-12-05T12:00:00Z' }), c = await P.skyAt({ date: '1952-07-19T03:40:00Z' });
  await P.loadElements(true); P.stop(); P.forget();
  return { saved, place: a.place, planets: b.planets.length, passes: b.passes.length, moon: c.moon.phase, data: b.data.available, after: P.place(), stored: Object.keys(localStorage) };
}, [LAT, LON]);
await b.close(); srv.close();
const fail = [...bad];
if (out.saved.lat !== 47.4 || out.saved.lon !== -122.9) fail.push('the stored position is not rounded to 0.1 degree: ' + JSON.stringify(out.saved));
if (out.place.lat !== 47.4 || out.place.lon !== -122.9) fail.push('the engine worked with an unrounded position');
if (out.after !== null) fail.push('forget() left the position on the device');
if (out.planets !== 5) fail.push('the engine did not answer');
if (!seen.some(u => u.endsWith('/data/sky/elements.json'))) fail.push('the data file was not requested');
console.log(`requests made: ${seen.length}\n  ` + seen.map(u => u.replace(base, '')).join('\n  '));
console.log(`engine: ${out.planets} planets, ${out.passes} satellite passes, orbital data ${out.data ? 'loaded' : 'absent'}; 19 July 1952 Moon: ${out.moon}`);
if (fail.length) { console.error('FAIL\n  ' + fail.join('\n  ')); process.exit(1); }
console.log('PASS: no request carried the position; it is rounded before use and storage; forget() removes it.');
