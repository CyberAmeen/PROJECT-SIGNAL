// L3: for every Atlas case image, read the licence facts from the Wikimedia Commons API and download a 960 px rendition.
// Read-only towards Commons. Writes atlas-commons.json and raw/<case id>.<ext> in the current directory.
import fs from 'node:fs';
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'ProjectSignal-Atlas/1.0 (https://github.com/CyberAmeen/PROJECT-SIGNAL)';
const list = JSON.parse(fs.readFileSync(new URL('./atlas-fetch-list.json', import.meta.url)));
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(u, tries = 4) { for (let i = 0; i < tries; i++) { try { const r = await fetch(u, { headers: { 'User-Agent': UA } }); if (r.ok) return r; if (r.status === 404) return r; } catch {} await sleep(1500 * (i + 1)); } return null; }
fs.mkdirSync('raw', { recursive: true });
const ids = Object.keys(list), out = {};
for (let i = 0; i < ids.length; i += 20) {
  const part = ids.slice(i, i + 20), titles = part.map(id => 'File:' + list[id]);
  const r = await get(API + '?' + new URLSearchParams({ format: 'json', action: 'query', titles: titles.join('|'), prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '960' }));
  const j = r && r.ok ? await r.json() : {}, norm = {};
  for (const n of j.query?.normalized || []) norm[n.from] = n.to;
  const pages = Object.values(j.query?.pages || {});
  for (const id of part) {
    const t = 'File:' + list[id], p = pages.find(x => x.title === (norm[t] || t));
    if (!p || p.missing !== undefined || !p.imageinfo) { out[id] = { file: list[id], missing: true }; continue; }
    const ii = p.imageinfo[0], m = ii.extmetadata || {};
    out[id] = { file: list[id], page: ii.descriptionurl, w: ii.width, h: ii.height, mime: ii.mime, thumb: ii.thumburl || ii.url,
      license: strip(m.LicenseShortName?.value), licenseUrl: strip(m.LicenseUrl?.value), usage: strip(m.UsageTerms?.value),
      author: strip(m.Artist?.value).slice(0, 200), credit: strip(m.Credit?.value).slice(0, 200), date: strip(m.DateTimeOriginal?.value).slice(0, 60),
      attributionRequired: m.AttributionRequired?.value, copyrighted: m.Copyrighted?.value, restrictions: strip(m.Restrictions?.value), permission: strip(m.Permission?.value).slice(0, 400) };
  }
}
for (const id of ids) {
  const o = out[id]; if (!o || o.missing) continue;
  const r = await get(o.thumb); if (!r || !r.ok) { o.downloadFailed = true; continue; }
  const buf = Buffer.from(await r.arrayBuffer()), ext = (o.thumb.split('?')[0].match(/\.(jpe?g|png|gif|webp|tiff?)$/i) || [, 'jpg'])[1].toLowerCase();
  fs.writeFileSync(`raw/${id}.${ext}`, buf); o.raw = `${id}.${ext}`; o.bytes = buf.length; await sleep(250);
}
fs.writeFileSync('atlas-commons.json', JSON.stringify(out, null, 1));
const miss = ids.filter(id => out[id]?.missing), fail = ids.filter(id => out[id]?.downloadFailed);
console.log(ids.length, 'listed;', miss.length, 'missing on Commons', miss.join(' '), ';', fail.length, 'downloads failed', fail.join(' '));
