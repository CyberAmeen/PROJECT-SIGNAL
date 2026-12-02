// Writes the Saga 5 scenes as SVG + a manifest (hotspots, captions, labels). Rasterise with raster.py, then run visuals2.py.
import fs from 'node:fs'; import { SCENES2 } from './scenes2.mjs';
const out = process.argv[2] || 'lw-art-out2'; fs.mkdirSync(out, { recursive: true });
const man = {};
for (const [k, fn] of Object.entries(SCENES2)) { const { svg, hotspots, cap, lab } = fn(); fs.writeFileSync(`${out}/${k}.svg`, svg); man[k] = { hotspots, cap, lab: lab || null }; }
fs.writeFileSync(`${out}/manifest.json`, JSON.stringify(man, null, 1)); console.log(Object.keys(man).length, 'scenes');
