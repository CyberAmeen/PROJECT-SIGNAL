// THE LONG WATCH: VISIONS — downloads the chosen Commons files (1600 px renditions; page 1 for PDFs, poster for
// video) plus their licence metadata, so the site can self-host AVIF/WebP. Read-only on Commons.
import fs from 'node:fs';
const UA = 'ProjectSignal-LongWatch/1.1 (https://github.com/CyberAmeen/PROJECT-SIGNAL)';
const list = {"clonmacnoise": "ClonmacnoiseCathedral.JPG", "stralsund": "1665 stralsund celestial phenomena.jpg", "bonilla": "Cerro de la Bufa - panoramio (1).jpg", "bonilla_photo": "Jose Bonilla UFO observation 12 August 1883.jpg", "minmin": "Min-min-light-sign-boulia-outback-queensland-australia.jpg", "fortbeaufort": "MartelloTower-FortBeaufort-SouthAfrica.JPG", "florence": "Firenze, stadio artemio franchi, campo da gioco, 10,0.jpg", "leadmasks": "12189486 - Niterói - Rio de Janeiro - RJ - Brazil.jpg", "tully": "Butler Street, Tully, with Mount Tyson in the background, 2016.jpg", "pori": "Porin lentoasema 2.jpg", "cussac": "Église de Cussac (Cantal).jpg", "pokhara": "Pokhara Valley.jpg", "berwyn": "Cadair Berwyn.jpg", "canary": "2012-01-10 14-53-40 Spain Canarias Cofete.jpg", "emilcin": "Emilcin-pomnik.jpg", "manises": "Valencia Airport Terminal.jpg", "taylor": "0702 Dechmont and Junction 3 of the M8 - geograph.org.uk - 1832398.jpg", "brazil1986": "Aeroporto de são josé dos campos.jpg", "hangzhou": "202001 Domestic Terminal of Hangzhou Xiaoshan International Airport.jpg", "naga": "Beung Fai Phraya Nag (187) ball.JPG", "yukon": "Cañón Miles, Yukón, Canadá, 2017-08-26, DD 130-132 PAN.jpg"};
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
fs.mkdirSync('raw', { recursive: true }); const meta = {};
for (const [key, title] of Object.entries(list)) {
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', titles: 'File:' + title, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '1600', format: 'json' });
  const j = await (await fetch(u, { headers: { 'User-Agent': UA } })).json();
  const p = Object.values(j.query.pages)[0]; if (!p.imageinfo) { console.log('MISSING', key, title); continue; }
  const ii = p.imageinfo[0], m = ii.extmetadata || {};
  const src = ii.thumburl || ii.url;
  let r; for (let k = 0; k < 4; k++) { r = await fetch(src, { headers: { 'User-Agent': UA } }); if (r.ok) break; await new Promise(z => setTimeout(z, 2000)); }
  if (!r.ok) { console.log('FAIL', key, r.status); continue; }
  const ext = (src.split('?')[0].match(/\.(jpe?g|png|gif|webp)$/i) || [, 'jpg'])[1];
  fs.writeFileSync(`raw/${key}.${ext}`, Buffer.from(await r.arrayBuffer()));
  meta[key] = { title, page: ii.descriptionurl, license: strip(m.LicenseShortName?.value), licenseUrl: strip(m.LicenseUrl?.value), artist: strip(m.Artist?.value).slice(0, 160), credit: strip(m.Credit?.value).slice(0, 200), w: ii.width, h: ii.height, src };
  console.log('ok', key, ext, meta[key].license);
  await new Promise(z => setTimeout(z, 300));
}
fs.writeFileSync('raw/meta.json', JSON.stringify(meta, null, 1));
