// L3: list the Wikimedia Commons file behind every Atlas case image, for the download workflow.
// Writes .github/scripts/atlas-fetch-list.json as { "<case id>": "<Commons file title>" }.  Run: node tools/atlas/fetch-list.mjs
import fs from 'fs';
const html = fs.readFileSync('index.html', 'utf8'), out = {};
const re = /"id":"(ps-\d+)"[\s\S]*?(?="id":"ps-\d+"|$)/g;
for (const m of html.matchAll(re)) { const p = m[0].match(/"image":\{[^}]*?"page":"https:\/\/commons\.wikimedia\.org\/wiki\/File:([^"]+)"/); if (p && !out[m[1]]) out[m[1]] = decodeURIComponent(p[1]).replace(/_/g, ' '); }
fs.writeFileSync('.github/scripts/atlas-fetch-list.json', JSON.stringify(out, null, 0).replace(/","/g, '",\n"') + '\n'); console.log(Object.keys(out).length, 'case images listed');
