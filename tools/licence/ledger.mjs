// Writes coord/ASSETS.md: where every image, video, font, sound and bundled data file in the app came from (plan L1).
// It reads the credit fields the app itself shows, so the ledger cannot drift from what users see.
// Exits with code 1 if any tracked asset file has no origin, or any real (not original) image lacks author, licence or source page.
// Run from the repo root: node tools/licence/ledger.mjs
import fs from 'fs'; import vm from 'vm'; import { execSync } from 'child_process';
const files = execSync('git ls-files', { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean);
const ASSET = /\.(webp|avif|png|jpe?g|gif|svg|mp4|mov|mp3|wav|m4a|ogg|aac|woff2?|ttf|otf|pdf)$/i;
const assets = files.filter(f => ASSET.test(f) && !/^(coord|tools|\.github)\//.test(f));
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['long-watch-visuals.js', 'long-watch-visuals-2.js', 'vault-data.js', 'decrypt-data.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const W = ctx.window, problems = [], claimed = new Set(), rows = [], detail = [];
const take = re => { const m = assets.filter(f => re.test(f) && !claimed.has(f)); m.forEach(f => claimed.add(f)); return m; };
const row = (glob, n, origin, evidence) => rows.push(`| \`${glob}\` | ${n} | ${origin} | ${evidence} |`);
const link = (t, u) => u ? `[${String(t).replace(/[\[\]|]/g, ' ')}](${u})` : String(t).replace(/\|/g, ' ');
const ORIG = 'Original artwork made for Project Signal';

// Long Watch images: real ones carry author, licence and file page in long-watch-visuals.js; the rest are original renderings
{
  const vis = Object.values(W.LW_VISUALS).flat(), by = new Map(vis.map(v => [v.key, v]));
  const img = take(/^lw\/(img|thumb)\//), keyOf = f => f.replace(/^lw\/(img|thumb)\//, '').replace(/(-\d+)?\.(webp|avif)$/, '');
  const real = new Set(), orig = new Set();
  for (const f of img) { const k = keyOf(f), v = by.get(k) || (/^lw\/thumb\//.test(f) ? (W.LW_VISUALS[k] || [])[0] : null); if (!v) { problems.push(`${f}: no entry in long-watch-visuals.js`); continue; } (v.real ? real : orig).add(v.key); }
  for (const k of real) { const v = by.get(k); if (!v.credit || !v.license || !v.page) problems.push(`lw/img/${k}: real image without author, licence or page`); if (/^CC BY/.test(v.license) && !v.licenseUrl) problems.push(`lw/img/${k}: ${v.license} without a licence link`); }
  row('lw/img/*, lw/thumb/*', img.length, `${real.size} real images from Wikimedia Commons (licence per image, table below); ${orig.size} original renderings`, 'long-watch-visuals.js and long-watch-visuals-2.js (credit, license, licenseUrl, page); renderings from tools/lw-art/');
  detail.push('## Long Watch: real images\n\n| Key | Author | Licence | Source |\n|---|---|---|---|\n' + [...real].sort().map(k => { const v = by.get(k); return `| ${k} | ${String(v.credit).replace(/\|/g, ' ')} | ${link(v.license, v.licenseUrl)} | ${link('Commons file page', v.page)} |`; }).join('\n'));
  row('lw/dio/*', take(/^lw\/dio\//).length, ORIG + ' (era dioramas)', 'tools/lw-art/diorama.mjs');
}
// Atlas case images: tools/atlas/commons.json keeps what the Commons API reported
{
  const C = JSON.parse(fs.readFileSync('tools/atlas/commons.json', 'utf8')), img = take(/^atlas\/img\//), ids = new Set(img.map(f => f.match(/(ps-\d+)/)[1]));
  for (const id of ids) { const c = C[id]; if (!c) { problems.push(`atlas/img/${id}: not in tools/atlas/commons.json`); continue; } if (!c.author || !c.license || !c.page) problems.push(`atlas/img/${id}: missing author, licence or page`); if (/^CC BY/.test(c.license) && !c.licenseUrl) problems.push(`atlas/img/${id}: ${c.license} without a licence link`); }
  row('atlas/img/*', img.length, `${ids.size} images from Wikimedia Commons, licence per image`, 'atlas/IMAGE-LEDGER.md (one row per case) and tools/atlas/commons.json');
}
// World records: every file under data/world/img is an original rendering; the few real images reuse Long Watch files
{
  const img = take(/^data\/world\/img\//), src = take(/^data\/world\/art-src\//);
  for (const rg of JSON.parse(fs.readFileSync('data/world/index.json', 'utf8')).regions) for (const [id, r] of Object.entries(JSON.parse(fs.readFileSync(`data/world/region-${rg}.json`, 'utf8')).records)) {
    const im = r.image; if (!im || !im.file) continue;
    if (im.real) { if (!/^lw\/img\//.test(im.file)) problems.push(`${id}: real image outside lw/img`); if (!im.author || !im.license || !im.page) problems.push(`${id}: real image without author, licence or page`); }
    else if (!/^(data\/world\/img|lw\/img\/r-)/.test(im.file) || !/^Original artwork/.test(im.license || im.author || '')) problems.push(`${id}: rendering not labelled original`);
  }
  row('data/world/img/*', img.length, ORIG + ', labelled ARTIST\'S RENDERING in the app', 'tools/world/art.mjs, tools/world/art-specs.mjs');
  if (src.length) row('data/world/art-src/*', src.length, ORIG + ' (vector sources of the renderings)', 'tools/world/art.mjs');
}
// Vault page scans: the licence line and source are per document in vault-data.js
{
  const docs = W.PSVaultData.docs, by = new Map(docs.map(d => [d.id, d])), img = take(/^vault\/[^/]+\//), ids = new Set(img.map(f => f.split('/')[1]));
  const us = [], other = [];
  for (const id of ids) { const d = by.get(id); if (!d) { problems.push(`vault/${id}: no document in vault-data.js`); continue; } if (!d.lic || !d.src || !d.src.url) problems.push(`vault/${id}: no licence line or source`); (/^U\.S\. federal government work/.test(d.lic) ? us : other).push(d); }
  row('vault/&lt;document&gt;/*', img.length, `Page scans of ${ids.size} documents: ${us.length} U.S. federal government works (public domain, 17 U.S.C. 105); ${other.length} others listed below`, 'vault-data.js (lic, src, via) per document');
  detail.push('## Vault: documents that are not U.S. federal works\n\n| Document | Licence line shown in the app | Source |\n|---|---|---|\n' + other.map(d => `| ${d.id} | ${d.lic} | ${link(d.src.label, d.src.url)} |`).join('\n'));
}
// Daily Decrypt crops: each puzzle names its source document
{
  const P = W.PSDecryptData.p, img = take(/^dc\/\d+.*\.webp$/), ns = new Set(img.map(f => +f.match(/^dc\/(\d+)/)[1]));
  for (const n of ns) { const p = P.find(x => x.n === n); if (!p || !p.src || !p.src.url || !p.src.agency) problems.push(`dc/${n}: no source document`); }
  const ag = {}; for (const p of P) ag[p.src.agency] = (ag[p.src.agency] || 0) + 1;
  row('dc/*.webp', img.length, `Crops of pages from government documents, ${ns.size} puzzles (${Object.entries(ag).map(([a, n]) => `${a}: ${n}`).join('; ')})`, 'decrypt-data.js (src.agency, src.title, src.page, src.url) per puzzle');
}
row('share/*.jpg', take(/^share\//).length, 'Share cards rendered from the app\'s own text and images (each card reuses an asset listed in this ledger)', 'tools/art/share.py');
row('env/*.webp', take(/^env\//).length, ORIG + ' (hub backdrops)', 'tools/art/');
row('app/*, icon.svg', take(/^(app\/|icon\.svg$)/).length, ORIG + ' (icons, emblem, launch images)', 'tools/brand/build.py');
row('native/ios-src/Assets/*', take(/^native\/ios-src\/Assets\//).length, ORIG + ' (app icon and launch emblem)', 'tools/brand/build.py');
row('native/store/*.png', take(/^native\/store\//).length, 'Screenshots of the app itself', 'native/APP-STORE.md');
row('fc/flir1.mp4, fc/flir1-poster.webp', take(/^fc\//).length, 'U.S. Navy video released by the Department of Defense in 2020: U.S. federal government work, public domain', 'vault-data.js `navy-videos-2020`');
// anything else that looks like an asset
const left = assets.filter(f => !claimed.has(f)); for (const f of left) problems.push(`${f}: unknown origin`);
// non-image material worth stating
const audio = files.filter(f => /\.(mp3|wav|m4a|ogg|aac)$/i.test(f)).length;
if (audio) problems.push(`${audio} audio files are tracked: list them`);
rows.push(`| Sound | 0 files | Synthesised at run time with the Web Audio API; no samples and no audio file is fetched | signal-audio.js |`);
rows.push(`| Fonts (Oxanium, Space Grotesk) | fetched at build | SIL Open Font License 1.1. The web app loads them from Google Fonts; the iPhone build bundles them with the licence text in \`fonts/OFL.txt\` | native/scripts/build-web.mjs, native/fonts-OFL.txt |`);
rows.push(`| \`dc/words.txt\` | 1 | ENABLE word list, public domain | tools/hooked/ |`);
rows.push(`| \`sky/stars.json\` | 1 | Yale Bright Star Catalogue, 5th revised edition (public domain) | sky/vendor/LICENSES.txt, About screen |`);
rows.push(`| \`sky/places.json\` | 1 | Natural Earth populated places (public domain) | sky/vendor/LICENSES.txt, About screen |`);
rows.push(`| \`sky/vendor/*\` | ${files.filter(f => /^sky\/vendor\//.test(f)).length} | Open-source libraries under their own licences (MIT and similar), texts bundled | sky/vendor/LICENSES.txt |`);
const pyc = files.filter(f => /\.pyc$/.test(f)); if (pyc.length) problems.push(`${pyc.length} compiled Python files are tracked`);
const out = `# Asset ledger\n\nGenerated by \`node tools/licence/ledger.mjs\`. Do not edit by hand. It lists every image, video, font, sound and bundled data file tracked in the repository and says where it came from. The script fails if a file has no origin or a real image lacks its author, licence or source page.\n\n${assets.length} asset files, ${problems.length} unknown.\n\n| Files | Count | Origin | Evidence |\n|---|---|---|---|\n${rows.join('\n')}\n\n${detail.join('\n\n')}\n`;
fs.writeFileSync('coord/ASSETS.md', out);
console.log(assets.length, 'asset files,', rows.length, 'groups,', problems.length, 'problems');
if (problems.length) { console.log(problems.slice(0, 40).join('\n')); process.exit(1); }
