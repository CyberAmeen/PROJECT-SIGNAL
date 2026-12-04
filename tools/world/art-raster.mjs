// Rasterises data/world/art-src/*.svg in Chromium at 1600x1000 into PNGs in a work folder, then
// tools/world/art-encode.py turns them into data/world/img/<id>-960.webp.
// Usage (repo root): node tools/world/art-raster.mjs <work dir> [id ...]  &&  python3 tools/world/art-encode.py <work dir>
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [work, ...want] = process.argv.slice(2); if (!work) throw new Error('give a work folder'); fs.mkdirSync(work, { recursive: true });
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1600, height: 1000 } }); let n = 0;
for (const f of fs.readdirSync('data/world/art-src').filter(f => f.endsWith('.svg')).sort()) {
  const k = f.slice(0, -4); if (want.length && !want.includes(k)) continue;
  await pg.setContent(`<html><body style="margin:0;background:#000">${fs.readFileSync('data/world/art-src/' + f, 'utf8')}</body></html>`); await pg.waitForTimeout(120);
  await pg.screenshot({ path: `${work}/${k}.png`, clip: { x: 0, y: 0, width: 1600, height: 1000 } }); n++;
}
await b.close(); console.log(n, 'PNGs in', work);
