const Q = ["Belgian UFO wave","Rendlesham Forest incident","1976 Tehran UFO incident","Colares UFO flap","Varginha UFO incident","Japan Air Lines flight 1628 incident","Westall UFO","Disappearance of Frederick Valentich","Kaikoura lights","Ariel School UFO incident","Hessdalen lights","Ghost rockets","Trans-en-Provence case","Valensole UFO","Petrozavodsk phenomenon","Shag Harbour UFO incident","Falcon Lake incident","Chilean Navy UFO video 2014","Hangzhou Xiaoshan airport UFO 2010","Kongka La","Lakenheath-Bentwaters incident 1956","Boianai Papua UFO 1959 Gill","Campeche UFO 2004 Mexican Air Force","1561 celestial phenomenon over Nuremberg","1566 celestial phenomenon over Basel","Utsuro-bune","Voronezh UFO incident 1989","Tasmania Cressy UFO 1960","Mantell UFO incident","Kelly Cahill abduction","Levelland","Lubbock Lights","Coyne helicopter incident","Mansfield Ohio","Aguadilla UFO 2013","Cosford incident 1993 UK","Bonnybridge Scotland UFO","Calvine photograph","Jersey Channel Islands Alderney UFO 2007","Mindalore Zimbabwe","Kumburgaz Turkey UFO","Moscow Kapustin Yar","Westendorff Pelotas Brazil 1996","Pascagoula","Height 611 Dalnegorsk incident","Shenkuo Su Song UFO 1060 pearl","Kamakura 1235 lights","Joseon 1609 Gangwon UFO","Livy phantom ships 218 BC","Val Camonica rock drawings"];
const UA = { 'User-Agent': 'ProjectSignalResearch/1.0 (https://github.com/CyberAmeen/PROJECT-SIGNAL)' }, nap = ms => new Promise(r => setTimeout(r, ms));
const J = async u => { for (let t = 0; t < 5; t++) { try { const r = await fetch(u, { headers: UA }); if (r.status === 404) return null; return await r.json(); } catch { await nap(3000 * (t + 1)); } } return null; };
const out = [];
for (const q of Q) {
  await nap(600);
  const s = await J('https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=3&srsearch=' + encodeURIComponent(q));
  const hits = (s?.query?.search || []).map(h => h.title);
  const res = { q, hits };
  if (hits[0]) { const sm = await J('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(hits[0].replace(/ /g, '_')));
    if (sm) Object.assign(res, { title: sm.title, url: sm.content_urls?.desktop?.page, coords: sm.coordinates || null, desc: sm.description, extract: sm.extract }); }
  out.push(res);
}
(await import('fs')).writeFileSync('wiki.json', JSON.stringify(out, null, 1));
