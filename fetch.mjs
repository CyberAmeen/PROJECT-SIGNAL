// Research only: Commons search for licensed location images for Atlas cases (coverage log).
import fs from 'fs';
const Q = {
 'ps-001':['Sierra Estrella Phoenix night','Phoenix Arizona skyline night'], 'ps-003':['Kingman Arizona'], 'ps-019':['Tremonton Utah'],
 'ps-023':['O\'Hare International Airport terminal'], 'ps-024':['Tinley Park Illinois'], 'ps-026':['Highland Illinois','Lebanon Illinois'],
 'ps-028':['San Luis Valley Colorado'], 'ps-029':['Denver skyline'], 'ps-030':['Leary Georgia'], 'ps-038':['Texas Tech University Lubbock'],
 'ps-047':['Marshall County Minnesota','Warren Minnesota'], 'ps-048':['Hector International Airport Fargo'], 'ps-052':['Ravenna Ohio','Portage County Ohio'],
 'ps-053':['UH-1H Iroquois Army helicopter','Mansfield Ohio'], 'ps-061':['Lahaina Maui','Molokai channel'], 'ps-062':['Nanakuli Oahu'],
 'ps-065':['Delphos Kansas'], 'ps-071':['Ellsworth Air Force Base'], 'ps-072':['Clearwater Lake Missouri','Piedmont Missouri'], 'ps-073':['West Palm Beach Florida'],
};
const UA = { 'User-Agent': 'ProjectSignalResearch/1.0 (https://cyberameen.github.io)' };
const out = {};
for (const [id, qs] of Object.entries(Q)) {
  out[id] = [];
  for (const q of qs) {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap') + '&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=960';
    try {
      const j = await (await fetch(u, { headers: UA })).json();
      for (const p of Object.values((j.query || {}).pages || {})) {
        const ii = p.imageinfo && p.imageinfo[0]; if (!ii) continue; const m = ii.extmetadata || {};
        out[id].push({ q, title: p.title, w: ii.width, h: ii.height, mime: ii.mime, thumb: ii.thumburl, page: ii.descriptionurl, lic: (m.LicenseShortName || {}).value, licUrl: (m.LicenseUrl || {}).value, artist: (m.Artist || {}).value, desc: ((m.ImageDescription || {}).value || '').replace(/<[^>]+>/g, '').slice(0, 220), date: (m.DateTimeOriginal || {}).value });
      }
    } catch (e) { out[id].push({ q, err: String(e) }); }
    await new Promise(r => setTimeout(r, 400));
  }
}
fs.mkdirSync('raw', { recursive: true }); fs.writeFileSync('raw/imgs.json', JSON.stringify(out, null, 1));
