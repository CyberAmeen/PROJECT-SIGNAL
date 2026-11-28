/* PROJECT SIGNAL — RECONSTRUCTIONS batch 2.
   Registers twelve more cases with the player in atlas-recon.js (PSRecon.add):
   Rendlesham 1980, Tehran 1976, Belgium 1990 (opened from the Global Atlas dossier),
   Exeter 1965, Lubbock 1951, Kecksburg 1965, O'Hare 2006, Betty and Barney Hill 1961 and JAL 1628 (U.S. Atlas); Shag Harbour 1967, Westall 1966 and Ariel School 1994 (Global Atlas).
   Integrity rules: every beat cites a source (pinned Wikipedia revisions — the exact text
   that was read), conflicting accounts and official explanations are shown as their own
   beats, and the player labels everything "RECONSTRUCTION — based on cited accounts;
   artistic interpretation". The scenes draw only details named in the beats; anything
   else on screen (trees, houses, skyline) is generic scenery. */
(() => {
  'use strict';
  const R = window.PSRecon; if (!R || !R.add) return;
  const { stars, glow, ridge, ease, lerp, seg, clamp01, rnd } = R.h;
  const WP = (t, rev) => ({ label: `Wikipedia — ${t.replace(/_/g, ' ')} (rev. ${rev})`, url: `https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(t)}&oldid=${rev}` });
  const NOTE = 'Matches the record: “Reported event · explanation disputed.”';
  const port = (w, h) => h > w * 1.2;
  // horizon: in portrait the caption card covers the lower ~40%, so the scene sits higher
  const horizon = (w, h, land) => h * (port(w, h) ? .56 : land);
  // shrink a label until it fits the canvas width (narrow phones)
  const fit = (ctx, t, max, size, wt) => { let f = size; do { ctx.font = `${wt} ${f}px ui-monospace,monospace`; } while (ctx.measureText(t).width > max && --f > 7); };
  const sky = (ctx, w, h, a, b, c) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(.7, b); g.addColorStop(1, c); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); };
  const pulse = (p, a, b) => Math.min(seg(p, a, a + .02), 1 - seg(p, b - .02, b));
  const plate = (ctx, w, h, a, l1, l2) => {
    if (a <= 0) return; ctx.fillStyle = `rgba(0,0,0,${.6 * a})`; ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.fillStyle = `rgba(235,240,230,${a})`; fit(ctx, l1, w - 24, 14, 700); ctx.fillText(l1, w / 2, h * .36);
    ctx.fillStyle = `rgba(255,196,107,${.9 * a})`; fit(ctx, l2, w - 24, 11, 600); ctx.fillText(l2, w / 2, h * .36 + 22);
  };
  const tree = (ctx, x, base, ht, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, base - ht); ctx.lineTo(x + ht * .22, base); ctx.lineTo(x - ht * .22, base); ctx.closePath(); ctx.fill(); };
  const scope = (ctx, px, py, Rr, p, label) => {
    ctx.save(); ctx.fillStyle = 'rgba(2,18,10,.9)'; ctx.beginPath(); ctx.arc(px, py, Rr, 0, 7); ctx.fill(); ctx.clip();
    const sw = p * Math.PI * 30 - Math.PI / 2;
    if (ctx.createConicGradient) { const g = ctx.createConicGradient(sw - .6, px, py); g.addColorStop(0, 'rgba(80,255,140,0)'); g.addColorStop(.095, 'rgba(80,255,140,.28)'); g.addColorStop(.1, 'rgba(80,255,140,0)'); ctx.fillStyle = g; ctx.fillRect(px - Rr, py - Rr, 2 * Rr, 2 * Rr); }
    ctx.strokeStyle = 'rgba(80,255,140,.35)'; for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(px, py, Rr * k / 3, 0, 7); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = 'rgba(120,255,170,.7)'; ctx.beginPath(); ctx.arc(px, py, Rr, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(190,255,220,.9)'; ctx.font = '600 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(label, px, py + Rr + 15);
  };
  const blip = (ctx, x, y, a) => { if (a <= 0) return; glow(ctx, x, y, 7, '160,255,190', .6 * a); ctx.fillStyle = `rgba(200,255,215,${a})`; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); };
  const jet = (ctx, x, y, s, ang, a, col) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.fillStyle = col || '#9aa6b5'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-4, -3); ctx.lineTo(-8, -12); ctx.lineTo(-12, -12); ctx.lineTo(-9, -2); ctx.lineTo(-14, -2); ctx.lineTo(-17, -7); ctx.lineTo(-19, -7); ctx.lineTo(-18, 0); ctx.lineTo(-19, 7); ctx.lineTo(-17, 7); ctx.lineTo(-14, 2); ctx.lineTo(-9, 2); ctx.lineTo(-12, 12); ctx.lineTo(-8, 12); ctx.lineTo(-4, 3); ctx.closePath(); ctx.fill(); ctx.restore(); };

  /* ================================================================ RENDLESHAM */
  const sRend = WP('Rendlesham_Forest_incident', 1367977189);
  R.add('w-rendlesham', {
    title: 'Rendlesham Forest incident', date: '26–28 DECEMBER 1980', place: 'Rendlesham Forest, outside RAF Woodbridge · Suffolk, England',
    status: 'DISPUTED', statusNote: NOTE, scene: 'rendlesham', sources: { wp: sRend },
    beats: [
      { at: 0, time: 'FRI 26 DEC · AROUND 03:00', kind: 'witness', src: 'wp', text: 'A USAF security patrol near the east gate of RAF Woodbridge sees lights apparently descending into Rendlesham Forest. At first the servicemen think an aircraft has come down.' },
      { at: .1, time: 'FRI 26 DEC · 03:00', kind: 'conflict', src: 'wp', text: 'Astronomers attribute this first light to a fireball — natural debris burning up over southern England at about that time. Halt’s later memo to the Ministry of Defence gives the date as 27 December.' },
      { at: .19, time: 'FRI 26 DEC · IN THE FOREST', kind: 'witness', src: 'wp', text: 'Per Halt’s memo, the patrol sees a glowing, metallic-looking object with coloured lights that seems to move through the trees; animals on a nearby farm go into a frenzy.' },
      { at: .28, time: 'LATER CLAIM', kind: 'conflict', src: 'wp', text: 'Sgt. Jim Penniston later says he touched a warm “craft of unknown origin”. There was no publicised mention of this at the time, and no other witness corroborates it.' },
      { at: .36, time: 'FRI 26 DEC · SHORTLY AFTER 04:00', kind: 'official', src: 'wp', text: 'Local police called to the scene report that the only lights they can see are from the Orford Ness lighthouse, miles away on the coast.' },
      { at: .45, time: 'FRI 26 DEC · DAYBREAK – 10:30', kind: 'event', src: 'wp', text: 'Servicemen find three small impressions in a clearing, plus burn marks and broken branches. Police called back at 10:30 think an animal could have made them; police and foresters later identify them as rabbit diggings.' },
      { at: .55, time: 'SUN 28 DEC · EARLY HOURS', kind: 'event', src: 'wp', text: 'Lt. Col. Charles Halt returns with several men and an AN/PDR-27 meter: 0.07 mR/h in the depressions against 0.03–0.04 elsewhere, around background. He narrates on a micro-cassette recorder.' },
      { at: .65, time: 'SUN 28 DEC · ON THE TAPE', kind: 'witness', src: 'wp', text: 'A flashing red light is seen across the field to the east, almost in line with a farmhouse — the same direction as on the first night.' },
      { at: .73, time: 'SUN 28 DEC · ANALYSIS', kind: 'conflict', src: 'wp', text: 'Timings on Halt’s tape put the flash at every five seconds — the Orfordness Lighthouse’s rate. It lies about 5 miles further east on the same line of sight.' },
      { at: .82, time: 'SUN 28 DEC · LATER', kind: 'witness', src: 'wp', text: 'Per the memo, three star-like lights hang about 10° above the horizon, two north and one south; the brightest hovers for two to three hours and seems to beam down light. Astronomers explain them as bright stars.' },
      { at: .91, time: 'OFFICIAL POSITION', kind: 'official', src: 'wp', text: 'The UK Ministry of Defence says the event posed no threat to national security and was never investigated as a security matter. The case remains disputed.' }
    ]
  }, function rendlesham(ctx, w, h, p, tw) {
    sky(ctx, w, h, '#02040a', '#0a1220', '#0c1410'); stars(ctx, w, h, 41, 240, .62, tw);
    const P = port(w, h), base = horizon(w, h, .7);
    // three star-like lights, two north one south (p .8+)
    const s3 = seg(p, .8, .84) * (1 - seg(p, .9, .93));
    [[.2, .3, 1], [.32, .26, .8], [.8, .32, .7]].forEach(([x, y, k], i) => { if (s3 <= 0) return; glow(ctx, w * x, h * y, 16 * k, '255,250,235', .55 * s3); ctx.fillStyle = `rgba(255,255,245,${s3})`; ctx.beginPath(); ctx.arc(w * x, h * y, 2.2 * k, 0, 7); ctx.fill(); if (i === 0) { const b = .5 + .5 * Math.sin(p * 120); ctx.fillStyle = `rgba(255,250,230,${.09 * s3 * b})`; ctx.beginPath(); ctx.moveTo(w * x - 2, h * y); ctx.lineTo(w * x + 2, h * y); ctx.lineTo(w * x + 30, base); ctx.lineTo(w * x - 30, base); ctx.fill(); } });
    // descending fireball (p 0 – .12)
    const f = seg(p, 0, .12); if (f > 0 && f < 1) { const x = lerp(w * .25, w * .62, ease(f)), y = lerp(h * .12, base - h * .08, ease(f)); ctx.strokeStyle = `rgba(255,220,170,${.5 * (1 - f)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 50, y - 26); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 1; glow(ctx, x, y, 22, '255,230,180', .8); }
    // lighthouse on the horizon (east, right): 5-second flash, driven by progress
    const lhx = w * .9, lhy = base - h * .05, flash = (Math.sin(p * 220) > .93) ? 1 : 0, lhOn = p > .34;
    if (lhOn) { glow(ctx, lhx, lhy, 26, '255,240,200', .25 + .6 * flash); if (flash) { ctx.fillStyle = 'rgba(255,240,200,.08)'; ctx.beginPath(); ctx.moveTo(lhx, lhy); ctx.lineTo(0, lhy - 40); ctx.lineTo(0, lhy + 30); ctx.fill(); } }
    ctx.fillStyle = 'rgba(190,255,220,.75)'; ctx.font = '600 10px ui-monospace,monospace'; ctx.textAlign = 'right'; if (lhOn) ctx.fillText('ORFORDNESS LIGHTHOUSE · ~5 MI EAST', w - 8, lhy - 22);
    // forest
    const r = rnd(5); for (let i = 0; i < 46; i++) { const x = r() * w * 1.05, ht = h * (.12 + r() * .14); tree(ctx, x, base + 4, ht, i % 2 ? '#04080a' : '#060c0d'); }
    ctx.fillStyle = '#030605'; ctx.fillRect(0, base, w, h - base);
    // east gate lights (left)
    ctx.fillStyle = 'rgba(255,214,150,.85)'; for (let i = 0; i < 4; i++) ctx.fillRect(w * .04 + i * 12, base - 6, 3, 3);
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(190,255,220,.7)'; ctx.fillText('RAF WOODBRIDGE · EAST GATE', 8, base + 18);
    // glowing object among the trees with coloured lights (p .17 – .33)
    const o = pulse(p, .17, .34);
    if (o > 0) { const ox = lerp(w * .5, w * .6, seg(p, .17, .34)), oy = base - h * .05; glow(ctx, ox, oy, 50, '255,245,220', .35 * o); ['255,60,60', '80,160,255', '255,230,120'].forEach((c, i) => glow(ctx, ox - 16 + i * 16, oy + 6, 7, c, o * (.5 + .5 * Math.sin(tw * 4 + i)))); }
    // three impressions + meter readout (p .45 – .64)
    const m = pulse(p, .45, .64);
    if (m > 0) { const cx = w * .42, cy = base + 14; ctx.strokeStyle = `rgba(255,196,107,${m})`; [[0, -14], [-16, 12], [16, 12]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, 5, 2.5, 0, 0, 7); ctx.stroke(); });
      if (p > .55) { const v = lerp(.03, .07, .5 + .5 * Math.sin(p * 90)); ctx.fillStyle = `rgba(4,12,8,${.9 * m})`; ctx.fillRect(cx + 24, cy - 84, 150, 40); ctx.fillStyle = `rgba(160,255,200,${m})`; ctx.textAlign = 'left'; ctx.font = '700 12px ui-monospace,monospace'; ctx.fillText(`${v.toFixed(2)} mR/h`, cx + 32, cy - 66); ctx.font = '600 9px ui-monospace,monospace'; ctx.fillText('AN/PDR-27 · AS RECORDED', cx + 32, cy - 52); } }
    // flashing red light across the field (p .64 – .8), same line as lighthouse
    const rl = pulse(p, .64, .8); if (rl > 0 && flash) glow(ctx, w * .8, base - h * .04, 16, '255,70,60', .9 * rl);
    if (seg(p, .72, .74) > 0 && p < .8) { ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(255,196,107,.5)'; ctx.beginPath(); ctx.moveTo(w * .45, base); ctx.lineTo(lhx, lhy); ctx.stroke(); ctx.setLineDash([]); }
    plate(ctx, w, h, seg(p, .91, .95), 'UK MINISTRY OF DEFENCE', 'NO THREAT TO NATIONAL SECURITY · NOT INVESTIGATED AS A SECURITY MATTER');
  });

  /* ================================================================ TEHRAN */
  const sTeh = WP('1976_Tehran_UFO_incident', 1387377984);
  R.add('w-tehran', {
    title: '1976 Tehran UFO incident', date: '19 SEPTEMBER 1976', place: 'Over Tehran, Iran · Imperial Iranian Air Force intercepts',
    status: 'DISPUTED', statusNote: NOTE, scene: 'tehran', sources: { wp: sTeh },
    beats: [
      { at: 0, time: 'SUN 19 SEP · EARLY HOURS', kind: 'witness', src: 'wp', text: 'At least four civilians report a shining object above Tehran’s Shemiran district. Mehrabad controller Hossein Pirouzi sees it too: rectangular, a large light at each end, a small red light circling its middle.' },
      { at: .09, time: 'SUN 19 SEP · EARLY HOURS', kind: 'official', src: 'wp', text: 'General Youssefi of the Imperial Iranian Air Force watches it from his balcony and authorises an interception, with Pirouzi giving directions.' },
      { at: .18, time: '01:30', kind: 'event', src: 'wp', text: 'Lt. Yadollah Nazeri’s F-4 Phantom II launches and can see the object from 70 miles. At 25 nautical miles he loses instruments and UHF/intercom; they return when he turns back.' },
      { at: .29, time: 'TEN MINUTES LATER', kind: 'event', src: 'wp', text: 'Maj. Parviz Jafari and 1st Lt. Jalal Damirian launch in a second F-4. Jafari reports a radar lock at 27 nautical miles, a return the size of a KC-135; at 25 miles it seems to keep its distance.' },
      { at: .4, time: 'CLOSING', kind: 'witness', src: 'wp', text: 'Jafari describes intense red, green, orange and blue lights, too bright to see a body. His communications cut out.' },
      { at: .5, time: 'WEAPONS PANEL', kind: 'witness', src: 'wp', text: 'A round object comes out of the first and heads at him “almost as if it were a missile”. As he tries to fire an AIM-9 Sidewinder, the weapons panel loses power. He dives; it settles 3–4 nautical miles behind, then rejoins the primary.' },
      { at: .61, time: 'RETURNING', kind: 'witness', src: 'wp', text: 'Heading home, Jafari sees another bright object leave the primary and descend; he expects an explosion, but says it lands gently, glowing. He drops from 25,000 to 15,000 ft to mark the spot. An airliner nearby also reports radio failure.' },
      { at: .71, time: 'MON 20 SEP', kind: 'event', src: 'wp', text: 'By helicopter, the crew finds nothing at the “landing” site; a beeping transponder is detected nearby. Residents report a loud noise and bright flash. Planned tests, including radiation checks, were never reported.' },
      { at: .8, time: 'SAME DAY', kind: 'official', src: 'wp', text: 'An initial report goes to the U.S. Joint Chiefs of Staff, then to the CIA, DIA, State and the White House among others — reportedly routine for incidents in the region.' },
      { at: .89, time: 'ANALYSIS', kind: 'conflict', src: 'wp', text: 'Journalist Philip Klass argues the pilots first saw a bright astronomical body, probably Jupiter, and that equipment faults and crew error explain the failures — citing a technician who said only the first F-4 failed, a jet with a history of outages.' }
    ]
  }, function tehran(ctx, w, h, p, tw) {
    sky(ctx, w, h, '#03030a', '#0e0c1c', '#1a1410'); stars(ctx, w, h, 23, 200, .6, tw);
    const P = port(w, h), base = horizon(w, h, .82);
    ridge(ctx, w, h, base - h * .06, h * .14, 3, '#0a0a12');
    ctx.fillStyle = '#06060a'; ctx.fillRect(0, base, w, h - base);
    const r0 = rnd(4); for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(255,${190 + r0() * 50 | 0},120,${.25 + r0() * .45})`; ctx.fillRect(r0() * w, base + 2 + r0() * (h - base - 4), 1.4, 1.4); }
    // primary object
    const ox = w * (P ? .66 : .7), oy = h * .22, ap = seg(p, 0, .04);
    if (ap > 0) {
      const bright = p > .38 && p < .7 ? 1 : .6, cols = ['255,60,60', '80,255,120', '255,160,40', '80,140,255'];
      glow(ctx, ox, oy, 40 * bright, '255,255,255', .35 * ap);
      if (p < .38) { ctx.fillStyle = `rgba(255,255,240,${ap})`; ctx.fillRect(ox - 16, oy - 2, 4, 4); ctx.fillRect(ox + 12, oy - 2, 4, 4); const a = p * 60; glow(ctx, ox + Math.cos(a) * 10, oy + Math.sin(a) * 3, 4, '255,60,60', .9); }
      else cols.forEach((c, i) => glow(ctx, ox + Math.cos(i * 1.57 + p * 40) * 9, oy + Math.sin(i * 1.57 + p * 40) * 6, 12, c, .8 * bright));
    }
    // first F-4 out and back (p .18 – .29)
    const j1 = seg(p, .18, .29); if (j1 > 0 && j1 < 1) { const out = j1 < .6, t = out ? j1 / .6 : (1 - j1) / .4; jet(ctx, lerp(w * .08, ox - w * .25, t), lerp(base - 20, oy + 40, t), .9, out ? -.25 : Math.PI - .25, 1); if (j1 > .55 && j1 < .65) { ctx.fillStyle = 'rgba(255,196,107,.9)'; ctx.font = '700 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('INSTRUMENTS · COMMS LOST', w * .4, oy + 70); } }
    // second F-4 (p .29 – .7)
    const j2 = seg(p, .29, .5), back = seg(p, .6, .7);
    if (p > .29 && p < .7) { const x = lerp(w * .06, ox - w * .2, ease(j2)) - back * w * .3, y = lerp(base - 30, oy + 30, ease(j2)) + (p > .5 && p < .58 ? Math.sin(seg(p, .5, .58) * 3.14) * 40 : 0); jet(ctx, x, y, 1, p > .6 ? Math.PI : -.18, 1, '#b3bccb');
      // smaller round object chases (p .5 – .58) then rejoins
      const c = pulse(p, .5, .6); if (c > 0) { const q = seg(p, .5, .6), sx = q < .6 ? lerp(ox, x + 40, q / .6) : lerp(x + 40, ox, (q - .6) / .4), sy = q < .6 ? lerp(oy, y, q / .6) : lerp(y, oy, (q - .6) / .4); glow(ctx, sx, sy, 10, '255,255,255', .9 * c); }
      if (p > .5 && p < .56) { ctx.fillStyle = 'rgba(255,90,80,.95)'; ctx.font = '700 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('WEAPONS PANEL · NO POWER', x, y - 22); } }
    // radar lock scope (p .29 – .4)
    const rs = pulse(p, .29, .41); if (rs > 0) { const Rr = Math.min(w, h) * .14, px = w * .18, py = h * .2; ctx.globalAlpha = rs; scope(ctx, px, py, Rr, p, 'F-4 RADAR · LOCK 27 NM · AS REPORTED'); blip(ctx, px, py - Rr * .8, 1); ctx.globalAlpha = 1; }
    // descending object (p .61 – .7)
    const d = seg(p, .61, .69); if (d > 0 && p < .71) { const x = lerp(ox, ox - w * .1, d), y = lerp(oy, base + 6, ease(d)); glow(ctx, x, y, 14 + d * 20, '255,250,230', .8); }
    if (p > .71 && p < .8) { ctx.strokeStyle = 'rgba(255,196,107,.8)'; ctx.beginPath(); ctx.arc(ox - w * .1, base + 8, 14 + 6 * Math.sin(p * 80), 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,196,107,.9)'; ctx.font = '600 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('SITE SEARCHED · NOTHING FOUND', ox - w * .1, base + 34); }
    plate(ctx, w, h, seg(p, .8, .84) * (1 - seg(p, .87, .89)), 'REPORT RELAYED · U.S. JOINT CHIEFS OF STAFF', 'CIA · DIA · STATE · WHITE HOUSE');
    const jup = seg(p, .89, .93); if (jup > 0) { glow(ctx, ox, oy, 30, '255,240,210', .6 * jup); ctx.fillStyle = `rgba(255,196,107,${jup})`; ctx.textAlign = 'center'; fit(ctx, 'KLASS: PROBABLY JUPITER · EQUIPMENT FAULTS', w - 24, 11, 700); ctx.fillText('KLASS: PROBABLY JUPITER · EQUIPMENT FAULTS', w / 2, oy + 64); }
  });

  /* ================================================================ BELGIUM */
  const sBel = WP('Belgian_UFO_wave', 1387378796);
  R.add('w-belgium', {
    title: 'Belgian UFO wave — the night of 30 March', date: '30–31 MARCH 1990', place: 'Southeast of Brussels · Glons CRC and Beauvechain Air Base',
    status: 'DISPUTED', statusNote: NOTE, scene: 'belgium', sources: { wp: sBel },
    beats: [
      { at: 0, time: 'NOV 1989 – MAR 1990', kind: 'witness', src: 'wp', text: 'The wave began in Eupen in November 1989: 143 people reported a large, low object, some describing a flat triangle with lights underneath — though most reports came a week or more later, after media coverage.' },
      { at: .1, time: 'FRI 30 MAR · AROUND 23:00', kind: 'witness', src: 'wp', text: 'The supervisor at the Glons Control Reporting Center hears of three unusual lights toward Thorembais-Gembloux, southeast of Brussels, and asks the Wavre gendarmerie to send a patrol.' },
      { at: .21, time: 'ABOUT 23:10', kind: 'witness', src: 'wp', text: 'A second set of lights is reported moving toward the first triangle.' },
      { at: .31, time: 'SCRAMBLE', kind: 'official', src: 'wp', text: 'Semmerzake traffic control tracks one object on radar; two F-16s are scrambled from Beauvechain. The Air Force report says the formation’s positions don’t change and it moves slowly against the stars.' },
      { at: .43, time: 'THE NEXT HOUR', kind: 'event', src: 'wp', text: 'The F-16s attempt nine interceptions and three times get a radar lock lasting a few seconds. Neither pilot ever reports seeing the objects.' },
      { at: .54, time: 'ANALYSIS', kind: 'conflict', src: 'wp', text: 'Skeptic Brian Dunning argues the locks were on each other, and that the other contacts were Bragg scattering, a known atmospheric radar interference.' },
      { at: .64, time: 'SAT 31 MAR · 00:40 – 01:00', kind: 'event', src: 'wp', text: 'Radar contact grows sporadic after 00:30; the last confirmed lock is at 00:40. The jets return to base shortly after 01:00.' },
      { at: .74, time: 'SAT 31 MAR · AROUND 01:30', kind: 'witness', src: 'wp', text: 'Gendarmerie Captain Pinson describes four lights in a square, making short jerky movements, then dimming and leaving in four separate directions.' },
      { at: .84, time: 'APRIL 1990', kind: 'event', src: 'wp', text: 'An anonymous photo of a black triangle with lights at its corners — the “Petit-Rechain photo” — becomes the wave’s defining image. For 20 years SOBEPS says it is genuine.' },
      { at: .92, time: '26 JULY 2011', kind: 'conflict', src: 'wp', text: 'On RTL, Patrick Maréchal says he faked it to fool workmates: a styrofoam triangle painted black, with a flashlight in each corner, hung from a string.' }
    ]
  }, function belgium(ctx, w, h, p, tw) {
    sky(ctx, w, h, '#02040a', '#0a1222', '#101418'); stars(ctx, w, h, 61, 220, .7, tw);
    const P = port(w, h), base = horizon(w, h, .82);
    ridge(ctx, w, h, base, h * .04, 9, '#05080c'); ctx.fillStyle = '#05080c'; ctx.fillRect(0, base, w, h - base);
    const r0 = rnd(12); for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,220,160,${.3 + r0() * .4})`; ctx.fillRect(r0() * w, base + 4 + r0() * (h - base - 8), 1.5, 1.5); }
    // the three lights + second set (p .1 – .64), moving slowly against the stars
    const t1 = seg(p, .1, .13) * (1 - seg(p, .64, .68)), drift = p * w * .05, cx = w * (P ? .5 : .6) + drift, cy = h * .24;
    const tri = (x, y, s, a) => { if (a <= 0) return; [[0, -s], [-s * .9, s * .6], [s * .9, s * .6]].forEach(([dx, dy]) => { glow(ctx, x + dx, y + dy, 9, '255,250,235', .7 * a); ctx.fillStyle = `rgba(255,255,245,${a})`; ctx.beginPath(); ctx.arc(x + dx, y + dy, 1.8, 0, 7); ctx.fill(); }); };
    tri(cx, cy, 16, t1);
    const t2 = seg(p, .21, .25) * (1 - seg(p, .64, .68)); tri(lerp(cx - w * .3, cx - w * .14, seg(p, .21, .3)), cy + 20, 12, t2);
    // radar + F-16s (p .31 – .68)
    const rs = seg(p, .31, .34) * (1 - seg(p, .66, .7));
    if (rs > 0) { const Rr = Math.min(w, h) * (P ? .2 : .15), px = w * (P ? .5 : .2), py = h * (P ? .5 : .32); ctx.globalAlpha = rs; scope(ctx, px, py, Rr, p, 'SEMMERZAKE / F-16 RADAR · AS DESCRIBED');
      const a = p * 30; blip(ctx, px + Math.cos(a) * Rr * .5, py + Math.sin(a) * Rr * .5, 1); blip(ctx, px + Math.cos(a + .3) * Rr * .55, py + Math.sin(a + .3) * Rr * .5, 1);
      const lock = [.45, .49, .6].some(q => Math.abs(p - q) < .012); if (lock) { ctx.strokeStyle = 'rgba(255,196,107,.95)'; ctx.strokeRect(px + Math.cos(a) * Rr * .5 - 7, py + Math.sin(a) * Rr * .5 - 7, 14, 14); ctx.fillStyle = 'rgba(255,196,107,.95)'; ctx.font = '700 10px ui-monospace,monospace'; ctx.fillText('LOCK · A FEW SECONDS', px, py - Rr - 8); }
      if (p > .54 && p < .64) { ctx.fillStyle = 'rgba(255,196,107,.9)'; ctx.font = '600 10px ui-monospace,monospace'; ctx.fillText('DUNNING: EACH OTHER · BRAGG SCATTERING', px, py + Rr + 30); }
      ctx.globalAlpha = 1;
      const jx = lerp(-40, w + 40, (p * 6) % 1); jet(ctx, jx, h * .12, .8, 0, .8); jet(ctx, jx - 50, h * .14, .8, 0, .8); }
    // Pinson's four lights in a square (p .74 – .84)
    const q = seg(p, .74, .77), go = seg(p, .79, .84);
    if (q > 0 && p < .85) { const sx = w * .5, sy = h * .3, d = 18 + go * w * .3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy], i) => { const j = Math.sin(tw * 9 + i * 2) * 2 * (1 - go); glow(ctx, sx + dx * d + j, sy + dy * d * .7, 9, '255,245,220', .8 * q * (1 - go)); }); }
    // Petit-Rechain photo plate and the styrofoam reveal
    const ph = seg(p, .84, .87);
    if (ph > 0) { ctx.fillStyle = `rgba(0,0,0,${.65 * ph})`; ctx.fillRect(0, 0, w, h); const W = Math.min(w * .6, 260), X = w / 2 - W / 2, Y = h * .2; ctx.fillStyle = `rgba(20,20,24,${ph})`; ctx.fillRect(X, Y, W, W * .7); ctx.strokeStyle = `rgba(235,240,230,${.7 * ph})`; ctx.strokeRect(X, Y, W, W * .7);
      const c = [X + W / 2, Y + W * .35], s = W * .22; ctx.fillStyle = `rgba(0,0,0,${ph})`; ctx.beginPath(); ctx.moveTo(c[0], c[1] - s); ctx.lineTo(c[0] - s, c[1] + s * .6); ctx.lineTo(c[0] + s, c[1] + s * .6); ctx.closePath(); ctx.fill(); [[0, -s * .7], [-s * .7, s * .4], [s * .7, s * .4]].forEach(([dx, dy]) => glow(ctx, c[0] + dx, c[1] + dy, 8, '255,255,240', .9 * ph));
      const rv = seg(p, .92, .95); if (rv > 0) { ctx.strokeStyle = `rgba(255,196,107,${rv})`; ctx.beginPath(); ctx.moveTo(c[0], Y); ctx.lineTo(c[0], c[1] - s); ctx.stroke(); }
      ctx.textAlign = 'center'; ctx.fillStyle = `rgba(235,240,230,${ph})`; ctx.font = '700 12px ui-monospace,monospace'; ctx.fillText('“PETIT-RECHAIN PHOTO” · APRIL 1990', w / 2, Y + W * .7 + 20);
      if (rv > 0) { ctx.fillStyle = `rgba(255,196,107,${rv})`; ctx.font = '600 11px ui-monospace,monospace'; ctx.fillText('2011: STYROFOAM · FLASHLIGHTS · STRING — A HOAX', w / 2, Y + W * .7 + 40); } }
  });

  /* ================================================================ EXETER */
  const sEx = WP('Exeter_incident', 1384286388);
  R.add('ps-035', {
    title: 'Exeter incident', date: 'FRIDAY 3 SEPTEMBER 1965', place: 'Route 150, Kensington — near Exeter, New Hampshire',
    status: 'DISPUTED', statusNote: NOTE, scene: 'exeter', sources: { wp: sEx },
    beats: [
      { at: 0, time: 'FRI 3 SEP · ABOUT 2:00 A.M.', kind: 'witness', src: 'wp', text: 'Norman Muscarello, 18, is hitchhiking home to Exeter along Route 150. In Kensington he sees five flashing bright red lights, at first taking them for a police car or fire engine.' },
      { at: .1, time: 'ROUTE 150', kind: 'witness', src: 'wp', text: 'The lights hover just above the trees, bathing a field and two houses in red. He puts it at 80–90 ft across. Silent, it moves toward him; he dives into a ditch.' },
      { at: .2, time: 'THE RUSSELL HOUSE', kind: 'witness', src: 'wp', text: 'It hovers over the Dining farmhouse. He pounds on the Russells’ door; they later say they heard him but were too frightened to open it. The object drifts off over the woods and a passing couple drive him to the police station.' },
      { at: .3, time: 'EXETER POLICE STATION', kind: 'event', src: 'wp', text: 'Night-desk officer Reginald Toland, who knows Muscarello, is struck by how frightened he is. He radios Officer Eugene Bertrand, who had earlier calmed a woman saying a red-lit object followed her car from Epping.' },
      { at: .4, time: 'THE DINING FARM', kind: 'witness', src: 'wp', text: 'In the field, horses kick and neigh and dogs howl. An object rises slowly from the trees — Bertrand calls it huge, dark, “as big as a barn”, with red flashing lights.' },
      { at: .5, time: 'THE FIELD', kind: 'witness', src: 'wp', text: 'Bertrand drops to one knee and draws his revolver, then thinks better of it and runs with Muscarello to the car. The lights pulse in sequence, right-to-left then back, each cycle under two seconds.' },
      { at: .6, time: 'MINUTES LATER', kind: 'witness', src: 'wp', text: 'Officer David Hunt arrives and watches it too until it rises over the trees and vanishes. He then hears a B-47 pass overhead and later tells John G. Fuller there was no comparison.' },
      { at: .7, time: 'SEPTEMBER 1965', kind: 'official', src: 'wp', text: 'The Pentagon tells reporters the men saw stars and planets twinkling in a temperature inversion; Blue Book later suggests “Operation Big Blast”, a SAC/NORAD exercise.' },
      { at: .79, time: 'DEC 29, 1965', kind: 'conflict', src: 'wp', text: 'Bertrand and Hunt write back: clear weather, no wind, no inversion, and the sighting came nearly an hour after Big Blast ended. It was silent, wingless, and lit the field and two houses red.' },
      { at: .87, time: 'JANUARY 1966', kind: 'official', src: 'wp', text: 'Lt. Col. John Spaulding of the Office of the Secretary of the Air Force replies: the Air Force has been unable to identify the object.' },
      { at: .94, time: '2011', kind: 'conflict', src: 'wp', text: 'In Skeptical Inquirer, Joe Nickell and retired Air Force Maj. James McGaha propose a KC-97 tanker: five bright red belly lights flashing in a 1-2-3-4-5-4-3-2-1 pattern before refuelling.' }
    ]
  }, function exeter(ctx, w, h, p, tw) {
    sky(ctx, w, h, '#020308', '#0a0e18', '#0d1010'); stars(ctx, w, h, 71, 230, .6, tw);
    const P = port(w, h), base = horizon(w, h, .76);
    const r = rnd(8); for (let i = 0; i < 40; i++) tree(ctx, r() * w, base + 2, h * (.08 + r() * .1), '#05080a');
    ctx.fillStyle = '#040605'; ctx.fillRect(0, base, w, h - base);
    // the road
    ctx.fillStyle = '#0b0d10'; ctx.beginPath(); ctx.moveTo(w * .1, h); ctx.lineTo(w * .46, base); ctx.lineTo(w * .5, base); ctx.lineTo(w * .45, h); ctx.fill();
    // light sequence 1-2-3-4-5-4-3-2-1 (driven by p)
    const k = Math.floor(p * 420) % 8, lit = [0, 1, 2, 3, 4, 3, 2, 1][k];
    const show = (ox, oy, s, a) => { if (a <= 0) return; ctx.fillStyle = `rgba(255,40,30,${.12 * a})`; ctx.fillRect(0, base - 10, w, h - base + 10); for (let i = 0; i < 5; i++) { const on = i === lit ? 1 : .18; glow(ctx, ox + (i - 2) * s, oy, s * .7, '255,40,30', a * on); ctx.fillStyle = `rgba(255,90,80,${a * on})`; ctx.beginPath(); ctx.arc(ox + (i - 2) * s, oy, 2.4, 0, 7); ctx.fill(); } };
    // two houses, lit red when the object is close
    const red = Math.max(pulse(p, .1, .3), pulse(p, .4, .62));
    [[.68, 1], [.84, .8]].forEach(([x, s]) => { const hx = w * x, hw = 46 * s, hh = 28 * s; ctx.fillStyle = red > 0 ? `rgb(${30 + 60 * red | 0},8,8)` : '#07090b'; ctx.fillRect(hx - hw / 2, base - hh, hw, hh); ctx.beginPath(); ctx.moveTo(hx - hw / 2 - 4, base - hh); ctx.lineTo(hx, base - hh - 18 * s); ctx.lineTo(hx + hw / 2 + 4, base - hh); ctx.fill(); });
    // first encounter (p 0 – .3)
    if (p < .3) { const ox = lerp(w * .8, w * .58, seg(p, .05, .18)) + (p > .2 ? seg(p, .2, .3) * w * .3 : 0), oy = base - h * .1 - seg(p, .2, .3) * h * .08; show(ox, oy, 12, seg(p, 0, .04) * (1 - seg(p, .27, .3))); }
    // walker / ditch
    if (p < .2) { const wx = w * .42, wy = base + (h - base) * .5 + seg(p, .1, .14) * 10; ctx.fillStyle = '#1a1d22'; ctx.fillRect(wx, wy - (p > .12 ? 6 : 18), 5, p > .12 ? 6 : 18); }
    // the station plate (p .3 – .4)
    plate(ctx, w, h, pulse(p, .3, .4), 'EXETER POLICE STATION · NIGHT DESK', 'OFFICER TOLAND RADIOS OFFICER BERTRAND');
    // the field, rising from the trees (p .4 – .62)
    if (p > .4 && p < .64) { const rise = ease(seg(p, .4, .48)), sway = Math.sin(p * 140) * 10, ox = w * .62 + sway, oy = base - h * .02 - rise * h * .1; ctx.fillStyle = `rgba(8,8,10,${.9 * rise})`; ctx.beginPath(); ctx.ellipse(ox, oy, 60, 14, Math.sin(p * 140) * .08, 0, 7); ctx.fill(); show(ox, oy, 18, rise * (1 - seg(p, .6, .63)));
      // corral fence + patrol car
      ctx.strokeStyle = 'rgba(80,60,50,.8)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(w * .12 + i * 14, base + 12); ctx.lineTo(w * .12 + i * 14, base + 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(w * .12, base + 6); ctx.lineTo(w * .12 + 70, base + 6); ctx.stroke();
      ctx.fillStyle = '#151a22'; ctx.fillRect(w * .3, base + 16, 44, 12); ctx.fillRect(w * .31, base + 9, 24, 8); if (p > .5) { glow(ctx, w * .31, base + 9, 6, '255,60,60', .7); glow(ctx, w * .33, base + 9, 6, '80,140,255', .7); } }
    // B-47 overhead (p .6 – .7)
    const b = seg(p, .6, .7); if (b > 0 && b < 1) { jet(ctx, lerp(-30, w + 30, b), h * .12, 1.1, 0, .8); ctx.fillStyle = 'rgba(190,255,220,.75)'; ctx.font = '600 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('B-47 · HEARD OVERHEAD', lerp(-30, w + 30, b), h * .12 + 22); }
    plate(ctx, w, h, pulse(p, .7, .79), 'PENTAGON: STARS AND PLANETS · TEMPERATURE INVERSION', 'BLUE BOOK: “OPERATION BIG BLAST”');
    plate(ctx, w, h, pulse(p, .87, .94), 'OFFICE OF THE SECRETARY OF THE AIR FORCE', '“UNABLE TO IDENTIFY THE OBJECT” · JAN 1966');
    // KC-97 explanation (p .94+)
    const kc = seg(p, .94, .97); if (kc > 0) { const x = w * .5, y = h * .26; jet(ctx, x, y, 2.2, 0, kc, '#5d6573'); ctx.strokeStyle = `rgba(160,170,185,${kc})`; ctx.beginPath(); ctx.moveTo(x - 20, y + 4); ctx.lineTo(x - 50, y + 50); ctx.stroke(); show(x, y + 14, 9, kc * .9); ctx.fillStyle = `rgba(255,196,107,${kc})`; ctx.font = '700 11px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('PROPOSED 2011 · KC-97 TANKER BELLY LIGHTS', x, y + 74); }
  });

  /* ================================================================ LUBBOCK */
  const sLub = WP('Lubbock_Lights', 1370319172);
  R.add('ps-038', {
    title: 'Lubbock Lights', date: 'AUGUST – SEPTEMBER 1951', place: 'Lubbock, Texas',
    status: 'DISPUTED', statusNote: NOTE, scene: 'lubbock', sources: { wp: sLub },
    beats: [
      { at: 0, time: 'SAT 25 AUG · AROUND 9 P.M.', kind: 'witness', src: 'wp', text: 'Per Edward Ruppelt, three Texas Tech professors in a backyard watch 20–30 lights, star-bright but larger, fly overhead. They rule out meteors — then a second, similar group passes.' },
      { at: .11, time: 'THAT NIGHT', kind: 'witness', src: 'wp', text: 'Per Jerome Clark, three Lubbock women also report “peculiar flashing lights” that night, as does German professor Carl Hemminger.' },
      { at: .21, time: 'SAT 25 AUG', kind: 'conflict', src: 'wp', text: 'Joe Bryant and his wife see groups of lights pass; a third group circles their home and is identified by sight and sound as plovers.' },
      { at: .31, time: 'THU 30 AUG · EVENING', kind: 'event', src: 'wp', text: 'Freshman Carl Hart Jr. sees 18–20 white lights in a V. He takes a 35-mm Kodak into the backyard; more lights pass, and he takes five photos before they’re gone.' },
      { at: .42, time: 'THE NEWSROOM', kind: 'event', src: 'wp', text: 'Avalanche-Journal editor Jay Harris buys the photos for $10 — and warns he’ll run Hart out of town if they’re fake. They run nationwide and in Life.' },
      { at: .52, time: 'WED 5 SEP', kind: 'witness', src: 'wp', text: 'In Robinson’s front yard, the professors see a dozen or more round, greenish-blue lights. One formation passes above thin cloud at about 2,000 ft, which lets them estimate over 600 mph.' },
      { at: .62, time: 'THE FORMATION', kind: 'conflict', src: 'wp', text: 'The professors say Hart’s photos don’t show what they saw: their lights flew in a U, not a V.' },
      { at: .71, time: 'LATE SEPTEMBER', kind: 'official', src: 'wp', text: 'Project Blue Book’s Ruppelt visits and concludes the professors saw plovers lit from below by Lubbock’s new vapor street lights.' },
      { at: .8, time: 'DISPUTED', kind: 'conflict', src: 'wp', text: 'Texas Tech biology head J.C. Cross and a game warden say they couldn’t be birds. The paper’s chief photographer shoots birds under street lights and can’t reproduce Hart’s images.' },
      { at: .9, time: 'THE RECORD', kind: 'official', src: 'wp', text: 'Ruppelt says the Hart photos were never proven hoax or genuine, and that officially all the sightings except the radar one are unknowns.' }
    ]
  }, function lubbock(ctx, w, h, p, tw) {
    sky(ctx, w, h, '#02040a', '#0b1424', '#12141a'); stars(ctx, w, h, 33, 240, .6, tw);
    const P = port(w, h), base = horizon(w, h, .82);
    // rooftops
    ctx.fillStyle = '#05070b'; const r = rnd(3); let x = -10; while (x < w) { const bw = 40 + r() * 50, bh = 14 + r() * 18; ctx.fillRect(x, base - bh, bw, bh + 1); ctx.beginPath(); ctx.moveTo(x - 4, base - bh); ctx.lineTo(x + bw / 2, base - bh - 14); ctx.lineTo(x + bw + 4, base - bh); ctx.fill(); x += bw + 8 + r() * 20; }
    ctx.fillRect(0, base, w, h - base);
    // new vapor street lights
    for (let i = 0; i < 6; i++) { const sx = w * (.08 + i * .17), sy = base - 30; ctx.fillStyle = '#0c0f14'; ctx.fillRect(sx, sy, 2, 30); glow(ctx, sx + 1, sy, 18, '170,220,255', p > .7 ? .5 : .25); }
    // formation passes: U (professors) / V (Hart) — progress driven
    const pass = (q, n, shape, col, a) => { if (a <= 0 || q <= 0 || q >= 1) return; const cx = lerp(-w * .2, w * 1.2, q), cy = h * .3; for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, X = cx + t * 60, Y = cy + (shape === 'V' ? 1 - Math.abs(t) : Math.sqrt(Math.max(0, 1 - t * t))) * 44; glow(ctx, X, Y, 8, col, .7 * a); ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(X - 1.2, Y - 1.2, 2.4, 2.4); } };
    pass(seg(p, 0, .1), 22, 'U', '235,245,255', 1);
    pass(seg(p, .06, .14), 20, 'U', '235,245,255', 1);
    // plovers over the Bryants' house (p .21 – .31)
    const pl = pulse(p, .21, .31); if (pl > 0) { const cx = w * .5, cy = h * .36; for (let i = 0; i < 9; i++) { const a = p * 60 + i * .7, X = cx + Math.cos(a) * 70, Y = cy + Math.sin(a) * 26; ctx.strokeStyle = `rgba(200,215,230,${pl})`; ctx.beginPath(); ctx.moveTo(X - 5, Y - 2); ctx.lineTo(X, Y + 1); ctx.lineTo(X + 5, Y - 2); ctx.stroke(); glow(ctx, X, Y + 1, 5, '170,220,255', .4 * pl); } ctx.fillStyle = `rgba(190,255,220,${.8 * pl})`; ctx.font = '600 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('BRYANT HOUSE · IDENTIFIED AS PLOVERS', cx, cy + 50); }
    // Hart's V and the five frames (p .31 – .42)
    pass(seg(p, .31, .4), 18, 'V', '255,255,255', 1);
    if (p > .34 && p < .52) { const n = Math.min(5, Math.floor(seg(p, .34, .41) * 5) + 1); for (let i = 0; i < n; i++) { const W = Math.min(w * .15, 70), X = w * .5 - 2.5 * (W + 6) + i * (W + 6), Y = h * (P ? .55 : .6); ctx.fillStyle = '#0d0d0f'; ctx.fillRect(X, Y, W, W * .7); ctx.strokeStyle = 'rgba(230,220,200,.7)'; ctx.strokeRect(X, Y, W, W * .7); for (let k = 0; k < 9; k++) { const t = k / 8 * 2 - 1; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(X + W / 2 + t * W * .3, Y + W * .2 + Math.abs(t) * W * .25 + i, 1.5, 1.5); } } ctx.fillStyle = 'rgba(235,230,215,.85)'; ctx.font = '600 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(p > .42 ? 'AVALANCHE-JOURNAL · $10 · REPRINTED IN LIFE' : 'CARL HART JR. · FIVE FRAMES · 35 MM', w / 2, h * (P ? .55 : .6) - 10); }
    // Sept 5: greenish-blue U above thin cloud (p .52 – .62)
    const cl = pulse(p, .52, .64); if (cl > 0) { ctx.fillStyle = `rgba(120,130,150,${.12 * cl})`; ctx.fillRect(0, h * .38, w, 14); pass(seg(p, .52, .62), 14, 'U', '140,255,220', cl); ctx.fillStyle = `rgba(190,255,220,${.8 * cl})`; ctx.font = '600 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('ABOVE THIN CLOUD · ~2,000 FT · EST. >600 MPH', w / 2, h * .38 + 30); }
    // U vs V comparison (p .62 – .71)
    const cmp = pulse(p, .62, .71); if (cmp > 0) { const draw = (cx, shape, lbl) => { for (let i = 0; i < 11; i++) { const t = i / 10 * 2 - 1, Y = h * .26 + (shape === 'V' ? Math.abs(t) * 40 : (t * t) * 40); glow(ctx, cx + t * 50, h * .52 - Y + h * .26, 6, '235,245,255', .8 * cmp); } ctx.fillStyle = `rgba(255,196,107,${cmp})`; ctx.font = '700 11px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(lbl, cx, h * .6); }; draw(w * .3, 'U', 'PROFESSORS: “U”'); draw(w * .7, 'V', 'HART PHOTOS: “V”'); }
    plate(ctx, w, h, pulse(p, .71, .8), 'PROJECT BLUE BOOK · RUPPELT', 'PLOVERS UNDER NEW VAPOR STREET LIGHTS');
    plate(ctx, w, h, pulse(p, .8, .9), 'DISPUTED', 'J.C. CROSS · GAME WARDEN · PHOTOS NOT REPRODUCED');
    plate(ctx, w, h, seg(p, .9, .94), 'OFFICIALLY: UNKNOWNS', 'HART PHOTOS NEVER PROVEN HOAX OR GENUINE');
  });

  /* ================================================================ KECKSBURG */
  const sKeck = WP('Kecksburg_UFO_incident', 1384565772);
  R.add('ps-051', {
    title: 'Kecksburg incident', date: 'THURSDAY 9 DECEMBER 1965', place: 'Kecksburg, Pennsylvania · and the Great Lakes fireball',
    status: 'DISPUTED', statusNote: NOTE, scene: 'kecksburg', sources: { wp: sKeck },
    beats: [
      { at: 0, time: 'THU 9 DEC · ABOUT 4:43–4:44 P.M. EST', kind: 'event', src: 'wp', text: 'A large, brilliant fireball streaks over the Detroit–Windsor area and is reported from six U.S. states and Canada. The FAA logs 23 pilot reports from 4:44 p.m.; a seismograph near Detroit records its shock waves.' },
      { at: .11, time: 'THAT EVENING', kind: 'event', src: 'wp', text: 'Hot metal debris over Michigan and northern Ohio, grass fires and sonic booms around Pittsburgh are attributed to the fireball.' },
      { at: .21, time: 'KECKSBURG', kind: 'witness', src: 'wp', text: 'In Kecksburg, about 30 miles southeast of Pittsburgh, some residents report wisps of blue smoke, vibrations and a “thump” — and say something from the sky has crashed in the woods.' },
      { at: .32, time: 'THAT NIGHT', kind: 'official', src: 'wp', text: 'The Greensburg Tribune-Review reports the area sealed off on the order of U.S. Army and State Police officials, awaiting Army engineers and possibly civilian scientists.' },
      { at: .43, time: 'THE SEARCH', kind: 'official', src: 'wp', text: 'State troopers and Air Force personnel search the woods and find “absolutely nothing”. A later edition runs the headline “Searchers Fail to Find Object”.' },
      { at: .53, time: 'DAYS AFTER', kind: 'conflict', src: 'wp', text: 'Astronomers Paul Annear, William Bidelman and Fred Hess and geophysicist George Wetherill call it a meteor; a Defense Department spokesman says first reports point to a natural phenomenon.' },
      { at: .63, time: '1966 – 1967', kind: 'conflict', src: 'wp', text: 'Sky & Telescope traces the path to western Lake Erie. A 1967 JRASC paper triangulates photographs of the trail: a steep descent, likely ending on Lake Erie’s northwestern shore near Windsor.' },
      { at: .73, time: '1990 – 2003', kind: 'witness', src: 'wp', text: 'On television, residents describe an acorn-shaped object the size of a Volkswagen Beetle with hieroglyph-like writing, removed in a secret military operation; John Hays recalls a flatbed truck leaving the site.' },
      { at: .83, time: 'DECEMBER 2005', kind: 'official', src: 'wp', text: 'NASA says experts examined fragments from the area and judged them Soviet satellite debris — but its records were lost in the 1980s. In 2007, under court order, NASA agrees to search; two boxes are missing.' },
      { at: .92, time: 'NASA, LATER', kind: 'conflict', src: 'wp', text: 'Later NASA commentary says the path was probably too steep for an orbital re-entry, and orbit analyses rule out Kosmos 96. Reports that it landed near Kecksburg remain unconfirmed.' }
    ]
  }, function kecksburg(ctx, w, h, p, tw) {
    const dusk = 1 - seg(p, .2, .32);
    sky(ctx, w, h, '#03050c', `rgb(${14 + 30 * dusk | 0},${16 + 14 * dusk | 0},${30 + 10 * dusk | 0})`, `rgb(${30 + 60 * dusk | 0},${22 + 26 * dusk | 0},${24 + 10 * dusk | 0})`); stars(ctx, w, h, 91, 200, .55, tw);
    const base = horizon(w, h, .76);
    ridge(ctx, w, h, base - h * .02, h * .08, 7, '#070a0c');
    const r = rnd(14); for (let i = 0; i < 52; i++) tree(ctx, r() * w, base + 4, h * (.06 + r() * .12), '#040607');
    ctx.fillStyle = '#030405'; ctx.fillRect(0, base, w, h - base);
    // fireball streak (p 0 – .12), steep, northwest to southeast across the frame
    const f = seg(p, 0, .12); if (f > 0 && f < 1) { const x = lerp(w * .1, w * .75, f), y = lerp(h * .08, base - h * .12, f * f); const g = ctx.createLinearGradient(x - 120, y - 70, x, y); g.addColorStop(0, 'rgba(255,200,120,0)'); g.addColorStop(1, 'rgba(255,230,180,.85)'); ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 120, y - 70); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 1; glow(ctx, x, y, 30, '255,230,170', .95); }
    // the shock wave on a seismograph trace
    const sg = pulse(p, .02, .2); if (sg > 0) { ctx.save(); ctx.globalAlpha = sg; const X = 12, Y = h * (port(w, h) ? .3 : .16), W = Math.min(w * .5, 220); ctx.fillStyle = 'rgba(4,10,8,.85)'; ctx.fillRect(X, Y, W, 44); ctx.strokeStyle = 'rgba(160,255,200,.9)'; ctx.beginPath(); for (let i = 0; i <= W; i += 2) { const t = i / W, hit = Math.exp(-Math.pow((t - .55) * 9, 2)) * (t < seg(p, .03, .1) ? 1 : 0); ctx.lineTo(X + i, Y + 22 + Math.sin(i * 1.7) * (1.5 + hit * 16)); } ctx.stroke(); ctx.fillStyle = 'rgba(190,255,220,.9)'; ctx.font = '600 9px ui-monospace,monospace'; ctx.textAlign = 'left'; ctx.fillText('SEISMOGRAPH NEAR DETROIT · AS REPORTED', X + 4, Y + 54); ctx.restore(); }
    // blue smoke wisps over the woods (p .21 – .32)
    const sm = pulse(p, .2, .34); if (sm > 0) for (let i = 0; i < 5; i++) { const x = w * .55 + i * 9, y = base - h * .06 - ((p * 400 + i * 20) % 60); glow(ctx, x + Math.sin(p * 90 + i) * 6, y, 14, '120,160,255', .25 * sm); }
    // cordon: lights and rope (p .32 – .53)
    const cd = pulse(p, .32, .54); if (cd > 0) { for (let i = 0; i < 3; i++) { const x = w * (.3 + i * .18), on = Math.sin(p * 300 + i * 2) > 0; glow(ctx, x, base + 8, 10, on ? '255,60,60' : '255,200,80', .8 * cd); } ctx.strokeStyle = `rgba(255,220,120,${.6 * cd})`; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(w * .2, base + 16); ctx.lineTo(w * .85, base + 16); ctx.stroke(); ctx.setLineDash([]);
      if (p > .43) for (let i = 0; i < 4; i++) { const a = p * 25 + i * 1.6; ctx.fillStyle = `rgba(255,250,220,${.07 * cd})`; ctx.beginPath(); ctx.moveTo(w * (.35 + i * .12), base + 10); ctx.lineTo(w * (.35 + i * .12) + Math.cos(a) * 80, base - 40 + Math.sin(a) * 20); ctx.lineTo(w * (.35 + i * .12) + Math.cos(a + .2) * 80, base - 40 + Math.sin(a + .2) * 20); ctx.fill(); } }
    plate(ctx, w, h, pulse(p, .44, .53), 'GREENSBURG TRIBUNE-REVIEW', '“SEARCHERS FAIL TO FIND OBJECT”');
    // trajectory map (p .53 – .73): Detroit, western Lake Erie, Kecksburg
    const mp = pulse(p, .53, .74); if (mp > 0) { ctx.save(); ctx.globalAlpha = mp; ctx.fillStyle = 'rgba(2,8,10,.88)'; ctx.fillRect(0, 0, w, h); const S = Math.min(w, h * .9) * .8, X0 = w / 2 - S / 2, Y0 = h * (port(w, h) ? .3 : .16), pt = (lon, lat) => [X0 + (lon + 84) / 6 * S, Y0 + (43.5 - lat) / 4 * S * .7];
      ctx.strokeStyle = 'rgba(120,200,255,.6)'; ctx.fillStyle = 'rgba(60,120,170,.25)'; ctx.beginPath(); [[-83.5, 41.7], [-82.5, 41.4], [-81, 41.6], [-79.8, 42.3], [-79, 42.9], [-80.5, 42.6], [-82.5, 42], [-83.2, 42]].forEach(([a, b], i) => { const [x, y] = pt(a, b); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.stroke();
      const dot = (lon, lat, t, c) => { const [x, y] = pt(lon, lat); glow(ctx, x, y, 8, c, .9); ctx.fillStyle = 'rgba(230,240,235,.95)'; ctx.font = '600 10px ui-monospace,monospace'; ctx.textAlign = 'left'; ctx.fillText(t, x + 8, y + 4); };
      dot(-83.05, 42.33, 'DETROIT', '255,230,170'); dot(-79.5, 40.2, 'KECKSBURG', '255,90,80'); dot(-82.9, 41.9, 'END OF PATH · 1967 STUDY', '160,255,200');
      const [ax, ay] = pt(-84, 42.6), [bx, by] = pt(-82.9, 41.9); ctx.strokeStyle = 'rgba(255,230,170,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, bx, seg(p, .55, .66)), lerp(ay, by, seg(p, .55, .66))); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = 'rgba(255,196,107,.95)'; ctx.textAlign = 'center'; fit(ctx, 'TRAJECTORY · SCHEMATIC, AFTER THE CITED STUDIES', w - 24, 10, 700); ctx.fillText('TRAJECTORY · SCHEMATIC, AFTER THE CITED STUDIES', w / 2, Y0 - 12); ctx.restore(); }
    // the described acorn on a flatbed (p .73 – .83), labelled as testimony
    const ac = pulse(p, .73, .84); if (ac > 0) { const x = lerp(w * .1, w * .7, seg(p, .73, .84)), y = base + 6; ctx.save(); ctx.globalAlpha = ac; ctx.fillStyle = '#1b1f26'; ctx.fillRect(x - 50, y - 6, 100, 10); ctx.fillRect(x + 50, y - 18, 22, 22); ctx.fillStyle = '#4a4235'; ctx.beginPath(); ctx.ellipse(x - 6, y - 20, 22, 14, 0, 0, 7); ctx.fill(); ctx.fillRect(x - 30, y - 16, 10, 10); ctx.fillStyle = 'rgba(255,196,107,.95)'; ctx.font = '600 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('AS LATER DESCRIBED BY RESIDENTS', x, y - 42); ctx.restore(); }
    plate(ctx, w, h, pulse(p, .83, .92), 'NASA · DECEMBER 2005', 'SOVIET SATELLITE DEBRIS · RECORDS LOST');
    plate(ctx, w, h, seg(p, .92, .95), 'NASA, LATER: TOO STEEP FOR RE-ENTRY', 'NOT KOSMOS 96 · KECKSBURG LANDING UNCONFIRMED');
  });

  /* ================================================================ O'HARE */
  const sOh = WP("2006_O'Hare_International_Airport_UFO_sighting", 1384392823);
  R.add('ps-023', {
    title: 'O’Hare Airport disc report', date: 'TUESDAY 7 NOVEMBER 2006', place: 'Gate C-17, O’Hare International Airport · Chicago',
    status: 'DISPUTED', statusNote: NOTE, scene: 'ohare', sources: { wp: sOh },
    beats: [
      { at: 0, time: 'TUE 7 NOV · ABOUT 4:15 P.M. CST', kind: 'witness', src: 'wp', text: 'A ramp employee pushing back United Flight 446, a 737 bound for Charlotte, sees an object above the aircraft and tells the crew.' },
      { at: .12, time: 'GATE C-17', kind: 'witness', src: 'wp', text: 'Twelve airport employees — pilots, management, mechanics — report a metallic, saucer-shaped craft hovering over Gate C-17: silent, dark gray, 6 to 24 ft across.' },
      { at: .24, time: 'ON THE RAMP', kind: 'witness', src: 'wp', text: 'Per the Chicago Tribune’s Jon Hilkevitch, employees heard chatter on the radio and raced outside; the disc was visible for about five minutes.' },
      { at: .36, time: 'THE TOWER', kind: 'official', src: 'wp', text: 'No air traffic controller sees it, and it does not show up on radar.' },
      { at: .47, time: 'OUTSIDE THE AIRPORT', kind: 'witness', src: 'wp', text: 'A witness outside the airport says a disc shot straight up at high speed, leaving a clear blue hole in the cloud layer that seemed to close soon after.' },
      { at: .58, time: 'THE ACCOUNTS', kind: 'conflict', src: 'wp', text: 'At least four eyewitness accounts disagree on the shape, height, movement, time — even the number of objects.' },
      { at: .68, time: 'AFTERWARD', kind: 'official', src: 'wp', text: 'United and the FAA first say they have no information. After a Tribune FOIA request, an FAA tape review turns up a United supervisor’s call to an FAA manager in the tower.' },
      { at: .79, time: 'FAA', kind: 'official', src: 'wp', text: 'The FAA calls it a “weather phenomenon” and declines to investigate. Astronomer Mark Hammergren says conditions that day suited a hole-punch cloud.' },
      { at: .9, time: 'DISPUTED', kind: 'conflict', src: 'wp', text: 'UFO investigators argue the refusal contradicts the FAA’s duty to look into possible airport security breaches; some witnesses tell the Tribune they are upset no one followed up.' }
    ]
  }, function ohare(ctx, w, h, p, tw) {
    // overcast afternoon: low cloud deck over the terminal
    sky(ctx, w, h, '#4a525e', '#6b7380', '#7d848c');
    const base = horizon(w, h, .78), deck = h * (port(w, h) ? .3 : .2);
    const r = rnd(21); for (let i = 0; i < 40; i++) { const x = r() * w, y = deck - 30 + r() * 50, s = 40 + r() * 70; ctx.fillStyle = `rgba(${140 + r() * 30 | 0},${146 + r() * 30 | 0},${156 + r() * 30 | 0},.5)`; ctx.beginPath(); ctx.ellipse(x, y, s, s * .35, 0, 0, 7); ctx.fill(); }
    // hole in the cloud layer (p .47 – .6), then closing
    const ox = w * .56, hole = pulse(p, .48, .66) * (1 - seg(p, .56, .66) * .9);
    if (hole > 0) { ctx.save(); ctx.globalAlpha = hole; const g = ctx.createRadialGradient(ox, deck, 2, ox, deck, 46); g.addColorStop(0, '#6aa6e6'); g.addColorStop(.7, '#8bb6e0'); g.addColorStop(1, 'rgba(139,182,224,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ox, deck, 46, 16, 0, 0, 7); ctx.fill(); ctx.restore(); }
    // terminal + tower
    ctx.fillStyle = '#2a2f36'; ctx.fillRect(0, base - h * .06, w * .9, h * .06); ctx.fillStyle = '#3a4048'; for (let i = 0; i < 10; i++) ctx.fillRect(w * .03 + i * w * .09, base - h * .05, w * .05, h * .018);
    const tx = w * .88; ctx.fillStyle = '#262a30'; ctx.fillRect(tx - 5, base - h * .2, 10, h * .2); ctx.fillRect(tx - 16, base - h * .23, 32, h * .035);
    if (pulse(p, .36, .47) > 0) { ctx.fillStyle = 'rgba(20,24,30,.9)'; ctx.fillRect(tx - 70, base - h * .32, 82, 26); ctx.fillStyle = '#ffc46b'; ctx.font = '700 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('RADAR: NO RETURN', tx - 29, base - h * .32 + 17); }
    ctx.fillStyle = '#1e2126'; ctx.fillRect(0, base, w, h - base);
    ctx.fillStyle = 'rgba(230,220,120,.6)'; for (let i = 0; i < 8; i++) ctx.fillRect(i * w / 8, base + 18, w / 16, 2);
    ctx.fillStyle = 'rgba(240,240,240,.85)'; ctx.font = '700 11px ui-monospace,monospace'; ctx.textAlign = 'left'; ctx.fillText('C17', w * .44, base - h * .065);
    // the 737 at the gate, pushed back
    const push = seg(p, 0, .2), px = w * .5 + push * 24, py = base + 4; ctx.save(); ctx.translate(px, py); ctx.fillStyle = '#d7dbe0'; ctx.beginPath(); ctx.ellipse(0, 0, 60, 8, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2b4a8a'; ctx.fillRect(-60, -4, 120, 3); ctx.fillStyle = '#b9bec5'; ctx.beginPath(); ctx.moveTo(-50, -2); ctx.lineTo(-62, -22); ctx.lineTo(-54, -22); ctx.lineTo(-40, -2); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#d8c23a'; ctx.fillRect(px + 64, py - 2, 16, 8);
    // people on the ramp (p .24 – .47)
    const ppl = seg(p, .22, .3); for (let i = 0; i < 12 && ppl > 0; i++) { const x = w * .2 + i * w * .05 + Math.sin(i) * 6, y = base + 24 + (i % 3) * 6; ctx.fillStyle = `rgba(30,34,40,${ppl})`; ctx.fillRect(x, y - 12, 4, 12); ctx.fillStyle = `rgba(255,140,40,${ppl})`; ctx.fillRect(x, y - 10, 4, 4); }
    // the disc: hovering under the deck, then up through it (p .47 – .52)
    const dIn = seg(p, .02, .08), up = seg(p, .47, .52), dy = lerp(deck + 34, deck - 60, ease(up)), da = dIn * (1 - seg(p, .5, .53)) * (1 - seg(p, .86, .9));
    if (da > 0 && up < 1) { ctx.save(); ctx.globalAlpha = da; ctx.fillStyle = '#3d4249'; ctx.beginPath(); ctx.ellipse(ox, dy, 22, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#50565f'; ctx.beginPath(); ctx.ellipse(ox, dy - 3, 10, 5, 0, Math.PI, 0); ctx.fill(); ctx.restore(); }
    // conflicting accounts: several ghost shapes at different heights (p .58 – .68)
    const cf = pulse(p, .58, .69); if (cf > 0) { [[.3, .38, 1], [.46, .34, .6], [.7, .42, 1.4], [.62, .3, .8]].forEach(([x, y, s], i) => { ctx.strokeStyle = `rgba(255,196,107,${.8 * cf})`; ctx.setLineDash([3, 3]); ctx.beginPath(); i === 2 ? ctx.arc(w * x, h * y, 10 * s, 0, 7) : ctx.ellipse(w * x, h * y, 15 * s, 4 * s, 0, 0, 7); ctx.stroke(); }); ctx.setLineDash([]); ctx.fillStyle = `rgba(255,196,107,${cf})`; ctx.textAlign = 'center'; fit(ctx, 'ACCOUNTS DIFFER · SHAPE · HEIGHT · NUMBER', w - 24, 11, 700); ctx.fillText('ACCOUNTS DIFFER · SHAPE · HEIGHT · NUMBER', w / 2, h * .48); }
    plate(ctx, w, h, pulse(p, .68, .79), 'CHICAGO TRIBUNE · FOIA REQUEST', 'FAA TAPE REVIEW FINDS THE SUPERVISOR’S CALL');
    plate(ctx, w, h, pulse(p, .79, .9), 'FAA: “WEATHER PHENOMENON”', 'NOT INVESTIGATED · HOLE-PUNCH CLOUD SUGGESTED');
  });

  /* ================================================================ SHAG HARBOUR */
  const sShag = WP('Shag_Harbour_UFO_incident', 1367347863);
  R.add('w-shag', {
    title: 'Shag Harbour incident', date: 'WEDNESDAY 4 OCTOBER 1967', place: 'Shag Harbour, Nova Scotia, Canada',
    status: 'DISPUTED', statusNote: NOTE, scene: 'shag', sources: { wp: sShag },
    beats: [
      { at: 0, time: 'WED 4 OCT · 7:15 P.M.', kind: 'witness', src: 'wp', text: 'Over Quebec, the crew of Air Canada Flight 305 watch a brilliantly lit rectangular object with a string of smaller lights pace them; they see two silent explosions near it, the second fading to a blue cloud.' },
      { at: .1, time: 'THAT EVENING', kind: 'witness', src: 'wp', text: 'Aboard the MV Nickerson, Captain Leo Mersey sees four stationary blips on his radar and four bright objects in a rough rectangle; nearly twenty fishermen watch from the deck.' },
      { at: .2, time: 'ABOUT 10:00 P.M.', kind: 'witness', src: 'wp', text: 'Callers tell Halifax newsrooms about glowing objects flying around the city.' },
      { at: .3, time: 'ABOUT 11:20 P.M.', kind: 'witness', src: 'wp', text: 'At least eleven people see a low-flying lit object head toward Shag Harbour. Witnesses hear a whistle “like a bomb”, a whoosh, then a loud bang.' },
      { at: .41, time: 'MINUTES LATER', kind: 'witness', src: 'wp', text: 'Laurie Wickens and four friends see an object floating 250–300 m offshore and call the RCMP to report a plane crash.' },
      { at: .51, time: 'WITHIN 15 MINUTES', kind: 'event', src: 'wp', text: 'Two RCMP officers arrive. Before any rescue can start, the object — lights still showing — sinks out of sight.' },
      { at: .61, time: 'THE SEARCH', kind: 'event', src: 'wp', text: 'Fishing boats head out within half an hour, and a Coast Guard cutter arrives about an hour later. They find no survivors, bodies or debris.' },
      { at: .71, time: 'THU 5 OCT · MORNING', kind: 'official', src: 'wp', text: 'Rescue Coordination Centre Halifax confirms no aircraft are missing, and its telex to the RCAF “Air Desk” in Ottawa labels the event a “UFO Report”. The Air Desk asks the Navy for an underwater search.' },
      { at: .81, time: '6–9 OCT', kind: 'official', src: 'wp', text: 'Navy divers from Fleet Diving Unit Atlantic search the seafloor for three days. The final report: no trace of an object was found.' },
      { at: .91, time: 'THE RECORD', kind: 'conflict', src: 'wp', text: 'The first call described a crashing airliner. The object was never identified, so Canadian government documents call it a UFO; the U.S. Condon Committee also investigated.' }
    ]
  }, function shag(ctx, w, h, p, tw) {
    sky(ctx, w, h, '#02040a', '#071222', '#0a1418'); stars(ctx, w, h, 15, 220, .55, tw);
    const base = horizon(w, h, .7);
    // headland on the left, open water to the right
    ctx.fillStyle = '#040608'; ctx.beginPath(); ctx.moveTo(0, base - h * .05); ctx.quadraticCurveTo(w * .25, base - h * .07, w * .38, base); ctx.lineTo(0, base); ctx.fill();
    const sea = ctx.createLinearGradient(0, base, 0, h); sea.addColorStop(0, '#0a1a26'); sea.addColorStop(1, '#03070b'); ctx.fillStyle = sea; ctx.fillRect(0, base, w, h - base);
    for (let i = 0; i < 26; i++) { const y = base + 4 + i * i * .6, a = .06 + .02 * Math.sin(i + p * 30); ctx.fillStyle = `rgba(150,190,220,${a})`; ctx.fillRect(0, y, w, 1); }
    // village lights on the headland
    const r0 = rnd(3); for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(255,214,150,${.5 + r0() * .4})`; ctx.fillRect(r0() * w * .32, base - h * .02 - r0() * h * .04, 2, 2); }
    // earlier sightings: rectangular lit object with trailing lights, explosions (p 0–.1); four lights in a rectangle (p .1–.2)
    const a1 = pulse(p, 0, .1); if (a1 > 0) { const x = w * .3 + p * w * 2, y = h * .2; ctx.fillStyle = `rgba(255,250,230,${a1})`; ctx.fillRect(x - 14, y - 4, 28, 8); for (let i = 1; i < 7; i++) glow(ctx, x - 16 - i * 9, y, 4, '255,240,210', .6 * a1); if (p > .05) glow(ctx, x + 30, y - 10, 24, '120,170,255', .5 * a1 * (1 - seg(p, .07, .1))); }
    const a2 = pulse(p, .1, .2); if (a2 > 0) [[.6, .16], [.7, .16], [.6, .22], [.7, .22]].forEach(([x, y]) => glow(ctx, w * x, h * y, 10, '255,255,240', .8 * a2));
    const a3 = pulse(p, .2, .3); if (a3 > 0) { ctx.fillStyle = `rgba(255,214,150,${.5 * a3})`; fit(ctx, 'HALIFAX · CALLS TO NEWSROOMS', w - 24, 10, 700); ctx.textAlign = 'center'; ctx.fillText('HALIFAX · CALLS TO NEWSROOMS', w / 2, h * .3); }
    // the descent (p .3–.41) and the floating object (p .41–.53)
    const ox = w * .66, oy = base + 10;
    const d = seg(p, .3, .4); if (d > 0 && d < 1) { const x = lerp(w * .05, ox, d), y = lerp(h * .14, oy, ease(d)); ctx.strokeStyle = `rgba(255,220,180,${.4 * (1 - d)})`; ctx.beginPath(); ctx.moveTo(x - 60, y - 30); ctx.lineTo(x, y); ctx.stroke(); glow(ctx, x, y, 14, '255,236,200', .9); }
    if (p > .38 && p < .44) { const k = seg(p, .38, .41); glow(ctx, ox, oy, 60 * k, '255,240,210', .5 * (1 - seg(p, .41, .44))); }
    const fl = Math.min(seg(p, .4, .42), 1 - seg(p, .5, .55)); if (fl > 0) { const sink = seg(p, .5, .55) * 10; for (let i = 0; i < 4; i++) glow(ctx, ox - 15 + i * 10, oy + sink, 6, i % 2 ? '255,120,90' : '255,240,210', .8 * fl); ctx.fillStyle = `rgba(255,240,210,${.08 * fl})`; ctx.fillRect(ox - 30, oy + 4, 60, 30); }
    // RCMP lights on shore (p .5–.62)
    const rc = pulse(p, .49, .62); if (rc > 0) { glow(ctx, w * .3, base - 4, 7, Math.sin(p * 400) > 0 ? '255,60,60' : '80,140,255', .9 * rc); }
    // boats and the cutter (p .61–.72)
    const bt = pulse(p, .6, .73); if (bt > 0) for (let i = 0; i < 6; i++) { const x = w * (.36 + i * .08) + Math.sin(p * 20 + i) * 6, y = base + 18 + (i % 2) * 14; ctx.fillStyle = `rgba(20,26,32,${bt})`; ctx.fillRect(x - 9, y - 3, 18, 5); glow(ctx, x + 6, y - 6, 5, '255,250,220', .9 * bt); ctx.fillStyle = `rgba(255,250,220,${.06 * bt})`; ctx.beginPath(); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x + 70, y + 30); ctx.lineTo(x + 40, y + 40); ctx.fill(); }
    plate(ctx, w, h, pulse(p, .71, .81), 'RCC HALIFAX → RCAF “AIR DESK”', 'LABELLED A “UFO REPORT” · NAVY SEARCH REQUESTED');
    // divers' bubbles (p .81–.91)
    const dv = pulse(p, .8, .92); if (dv > 0) { for (let i = 0; i < 24; i++) { const x = ox - 40 + (i * 37 % 80), y = h - ((p * 900 + i * 31) % (h - base)); ctx.strokeStyle = `rgba(180,220,255,${.4 * dv})`; ctx.beginPath(); ctx.arc(x, y, 1.5 + i % 3, 0, 7); ctx.stroke(); } ctx.fillStyle = `rgba(255,196,107,${dv})`; ctx.textAlign = 'center'; fit(ctx, 'NAVY DIVERS · THREE DAYS · NO TRACE', w - 24, 11, 700); ctx.fillText('NAVY DIVERS · THREE DAYS · NO TRACE', w / 2, base - 20); }
    plate(ctx, w, h, seg(p, .91, .95), 'NEVER IDENTIFIED', 'GOVERNMENT OF CANADA DOCUMENTS: “UFO”');
  });

  /* ================================================================ WESTALL */
  const sWest = WP('Westall_UFO', 1387964508);
  R.add('w-westall', {
    title: 'Westall school sighting', date: 'WEDNESDAY 6 APRIL 1966', place: 'Westall High School, Clayton South, Melbourne',
    status: 'DISPUTED', statusNote: NOTE, scene: 'westall', sources: { wp: sWest },
    beats: [
      { at: 0, time: 'WED 6 APR · MORNING BREAK', kind: 'witness', src: 'wp', text: 'Students and a teacher at Westall High School report a flying object: round with a domed top, white, grey or silver.' },
      { at: .11, time: 'THE GRANGE', kind: 'witness', src: 'wp', text: 'According to the students it descends behind a row of trees into the Grange, an open area south of the school. Some accounts say five unidentified aircraft were chasing it.' },
      { at: .22, time: 'THE GRANGE', kind: 'witness', src: 'wp', text: 'Shaun Matthews, on holiday at the Grange, reports an object with a slight purple hue, about twice the size of a family car.' },
      { at: .33, time: 'ACCOUNTS DIFFER', kind: 'conflict', src: 'wp', text: 'Some witnesses say it landed and took off again; others say it only hovered. Students who walked over describe one to three circles of grass — burnt, “boiled” or pressed down.' },
      { at: .44, time: 'SAT 9 APR', kind: 'official', src: 'wp', text: 'Air force personnel and UFO enthusiasts visit the field and report nothing of interest. The landowner later burns the field to keep people out.' },
      { at: .55, time: 'THU 7 APR', kind: 'official', src: 'wp', text: 'The Age suggests a weather balloon released at Laverton at 8:30 a.m. could have drifted over on the westerly wind. A later check finds no pilots reported anything unusual.' },
      { at: .66, time: 'A LATER EXPLANATION', kind: 'conflict', src: 'wp', text: 'Researcher Keith Basterfield found records suggesting a HIBAL balloon — used to monitor radiation after British nuclear tests — came down in a paddock near the school. Its silver look and trailing parachute fit some descriptions.' },
      { at: .77, time: 'THE CHASE', kind: 'conflict', src: 'wp', text: 'Skeptic Brian Dunning calls the balloon likely for the first half, and suggests a towed target drogue used by the local RAAF for the planes seen chasing it.' },
      { at: .88, time: '60 YEARS ON', kind: 'conflict', src: 'wp', text: 'Researcher Richard Saunders believes “something” happened but points to memory contagion: most witnesses were only interviewed systematically in the 2000s, and early reports already disagreed.' }
    ]
  }, function westall(ctx, w, h, p, tw) {
    // daylight
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5f86b0'); g.addColorStop(.6, '#a8c2d8'); g.addColorStop(1, '#c8d6c0'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const base = horizon(w, h, .74);
    const r = rnd(4); for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(r() * w, h * (.08 + r() * .2), 50 + r() * 60, 12 + r() * 8, 0, 0, 7); ctx.fill(); }
    // tree line (south, toward the Grange) and the field
    for (let i = 0; i < 40; i++) { const x = i / 39 * w, s = 18 + (i * 37 % 14); ctx.fillStyle = i % 2 ? '#2f4a2c' : '#38573a'; ctx.beginPath(); ctx.arc(x, base - 12, s, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#7c9a5a'; ctx.fillRect(0, base, w, h - base);
    // school building + kids (left foreground)
    ctx.fillStyle = '#b6a48a'; ctx.fillRect(0, base - h * .09, w * .28, h * .09); ctx.fillStyle = '#8b7a62'; for (let i = 0; i < 5; i++) ctx.fillRect(w * .02 + i * w * .05, base - h * .07, w * .03, h * .03);
    for (let i = 0; i < 18; i++) { const x = w * .05 + (i * 47 % Math.floor(w * .8)), y = base + 30 + (i % 4) * 14, look = p < .4; ctx.fillStyle = '#2a2f3a'; ctx.fillRect(x, y - 14, 4, 12); ctx.fillStyle = '#e8c9a8'; ctx.beginPath(); ctx.arc(x + 2, y - 17 - (look ? 1 : 0), 3, 0, 7); ctx.fill(); }
    // the object: domed disc, descends behind trees (p 0–.22)
    const ox = lerp(w * .25, w * .62, seg(p, 0, .16)), oy = lerp(h * .18, base - 10, ease(seg(p, .1, .2))) - (p > .26 && p < .33 ? seg(p, .26, .32) * h * .12 : 0);
    if (p < .34) { ctx.save(); ctx.globalAlpha = 1 - seg(p, .3, .34); ctx.fillStyle = '#d9dde2'; ctx.beginPath(); ctx.ellipse(ox, oy, 26, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#b8bec6'; ctx.beginPath(); ctx.ellipse(ox, oy - 5, 11, 8, 0, Math.PI, 0); ctx.fill(); if (p > .2 && p < .3) { ctx.globalAlpha = .35; ctx.fillStyle = '#b085ff'; ctx.beginPath(); ctx.ellipse(ox, oy, 30, 10, 0, 0, 7); ctx.fill(); } ctx.restore(); }
    // five aircraft circling (p .11–.22)
    const ac = pulse(p, .11, .23); if (ac > 0) for (let i = 0; i < 5; i++) { const a = p * 40 + i * 1.25; jet(ctx, ox + Math.cos(a) * 90, h * .24 + Math.sin(a) * 26, .6, a + Math.PI / 2, ac, '#3c4450'); }
    // circles in the grass: 1–3, drawn as conflicting dashed alternatives (p .33–.44)
    const cc = pulse(p, .33, .45); if (cc > 0) { ctx.setLineDash([4, 4]); ctx.strokeStyle = `rgba(80,50,20,${cc})`; [[.56, 0], [.64, 1], [.7, 2]].forEach(([x, k]) => { ctx.globalAlpha = k === 0 ? 1 : .55; ctx.beginPath(); ctx.ellipse(w * x, base + 12 + k * 6, 18, 5, 0, 0, 7); ctx.stroke(); }); ctx.globalAlpha = 1; ctx.setLineDash([]); ctx.fillStyle = `rgba(60,40,20,${cc})`; ctx.textAlign = 'center'; fit(ctx, 'ONE TO THREE CIRCLES · ACCOUNTS DIFFER', w - 24, 10, 700); ctx.fillText('ONE TO THREE CIRCLES · ACCOUNTS DIFFER', w / 2, base + 52); }
    // field burned (p .44–.55)
    const bn = pulse(p, .44, .56); if (bn > 0) { ctx.fillStyle = `rgba(40,30,20,${.45 * bn})`; ctx.fillRect(w * .45, base, w * .55, h * .06); }
    // weather balloon from Laverton (p .55–.66) and HIBAL balloon with parachute (p .66–.77)
    const wb = pulse(p, .55, .67); if (wb > 0) { const x = lerp(-20, w * .55, seg(p, .55, .66)); ctx.fillStyle = `rgba(250,250,250,${wb})`; ctx.beginPath(); ctx.arc(x, h * .2, 12, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(80,80,80,${wb})`; ctx.beginPath(); ctx.moveTo(x, h * .2 + 12); ctx.lineTo(x, h * .2 + 40); ctx.stroke(); }
    const hb = pulse(p, .66, .78); if (hb > 0) { const x = w * .6, y = lerp(h * .15, base - 30, seg(p, .66, .77)); ctx.fillStyle = `rgba(225,230,236,${hb})`; ctx.beginPath(); ctx.ellipse(x, y, 20, 14, 0, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(120,120,120,${hb})`; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x - 8, y - 34); ctx.moveTo(x, y - 14); ctx.lineTo(x + 8, y - 34); ctx.stroke(); ctx.fillStyle = `rgba(255,160,90,${hb})`; ctx.beginPath(); ctx.arc(x, y - 36, 10, Math.PI, 0); ctx.fill(); ctx.fillStyle = `rgba(30,40,50,${hb})`; ctx.textAlign = 'center'; fit(ctx, 'HIBAL BALLOON (PROPOSED)', w - 24, 10, 700); ctx.fillText('HIBAL BALLOON (PROPOSED)', x, y + 30); }
    // target drogue towed by one plane (p .77–.88)
    const dr = pulse(p, .77, .89); if (dr > 0) { const x = lerp(-40, w + 40, seg(p, .77, .88)), y = h * .2; jet(ctx, x, y, .7, 0, dr, '#3c4450'); ctx.strokeStyle = `rgba(60,60,60,${dr})`; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 90, y + 6); ctx.stroke(); ctx.fillStyle = `rgba(230,120,60,${dr})`; ctx.beginPath(); ctx.moveTo(x - 90, y + 2); ctx.lineTo(x - 120, y + 6); ctx.lineTo(x - 90, y + 10); ctx.fill(); }
    // memory: overlapping, fading versions of the object (p .88+)
    const mm = seg(p, .88, .92); if (mm > 0) { ctx.fillStyle = `rgba(20,30,40,${.35 * mm})`; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { ctx.globalAlpha = mm * (.15 + i * .08); ctx.fillStyle = '#e8ecf0'; ctx.beginPath(); ctx.ellipse(w * (.3 + i * .1), h * (.25 + (i % 2) * .05), 14 + i * 5, 4 + i * 2, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = `rgba(255,255,255,${mm})`; ctx.textAlign = 'center'; fit(ctx, 'ONE OBJECT, OR FIVE? MEMORIES DIVERGE', w - 24, 12, 700); ctx.fillText('ONE OBJECT, OR FIVE? MEMORIES DIVERGE', w / 2, h * .4); }
  });

  /* ================================================================ BETTY AND BARNEY HILL */
  const sHill = WP('Barney_and_Betty_Hill_incident', 1387383621);
  R.add('ps-034', {
    title: 'Betty and Barney Hill', date: '19–20 SEPTEMBER 1961', place: 'U.S. Route 3, White Mountains, New Hampshire',
    status: 'DISPUTED', statusNote: 'Matches the Atlas record: an abduction claim; explanations disputed.', scene: 'hill', sources: { wp: sHill },
    beats: [
      { at: 0, time: 'TUE 19 SEP · ABOUT 10:30 P.M.', kind: 'witness', src: 'wp', text: 'Driving home to Portsmouth on Route 3 south of Lancaster, Betty sees a bright point of light move up from below the Moon and Jupiter. It moves erratically and grows brighter.' },
      { at: .1, time: 'TWIN MOUNTAIN', kind: 'witness', src: 'wp', text: 'At a picnic area, Betty’s binoculars show an odd-shaped craft with flashing multicoloured lights crossing the face of the Moon. Barney first takes it for an airliner — until it descends toward them without seeming to turn.' },
      { at: .2, time: 'FRANCONIA NOTCH', kind: 'witness', src: 'wp', text: 'Driving slowly, they watch the silent, lit object pass near Cannon Mountain, rotating; Betty later judged it at least one and a half times the length of the Old Man of the Mountain profile.' },
      { at: .3, time: 'SOUTH OF INDIAN HEAD', kind: 'witness', src: 'wp', text: 'The craft descends and hovers 80–100 ft above their car. Barney walks toward it and, through binoculars, says he sees eight to eleven humanoid figures at the windows; one seems to tell him to stay and keep looking.' },
      { at: .41, time: 'THE GAP', kind: 'witness', src: 'wp', text: 'Barney runs back; they hear a beeping sound and fall into a daze. They come to near Concord. The 178-mile drive later works out at seven hours — three more than expected.' },
      { at: .52, time: 'NEXT MORNING', kind: 'event', src: 'wp', text: 'At home: shiny concentric circles on the car’s trunk, a torn binocular strap, scraped shoes, a torn dress with pink powder. Their police-chief friend advises them to call Pease Air Force Base.' },
      { at: .62, time: '21 OCT 1961', kind: 'event', src: 'wp', text: 'NICAP investigator Walter Webb interviews them for six hours and concludes they are telling the truth. Ten days after the drive, Betty had begun five nights of vivid dreams of being taken aboard.' },
      { at: .72, time: '1964 · HYPNOSIS', kind: 'conflict', src: 'wp', text: 'Under hypnosis with Boston psychiatrist Benjamin Simon, both describe being taken from the car and examined. Simon’s own conclusion: a singular psychological aberration.' },
      { at: .81, time: 'THE STAR MAP', kind: 'conflict', src: 'wp', text: 'Betty drew a “star map” she said she was shown; amateur astronomer Marjorie Fish matched it to Zeta Reticuli. Carl Sagan and Steven Soter called it a random alignment, and Hipparcos later put some of its stars much farther away.' },
      { at: .9, time: 'THE SKEPTICS', kind: 'conflict', src: 'wp', text: 'Jim Macdonald argues they saw the aircraft-warning beacon on Cannon Mountain appear and disappear along their route; Martin Kottmeyer notes an Outer Limits alien with wraparound eyes aired about two weeks before Barney’s first session.' }
    ]
  }, function hill(ctx, w, h, p, tw) {
    sky(ctx, w, h, '#02030a', '#0a0f1e', '#101418'); stars(ctx, w, h, 61, 220, .7, tw);
    const base = horizon(w, h, .76);
    // the Moon and Jupiter
    const mx = w * .72, my = h * (port(w, h) ? .3 : .16); glow(ctx, mx, my, 40, '230,236,255', .5); ctx.fillStyle = '#eef2ff'; ctx.beginPath(); ctx.arc(mx, my, 13, 0, 7); ctx.fill(); glow(ctx, mx - 34, my + 18, 6, '255,250,230', .9);
    // White Mountains: ridges, Cannon Mountain with a red beacon on top
    const rg = ridge(ctx, w, h, base - h * .02, h * .2, 5, '#070b10'); ridge(ctx, w, h, base + h * .01, h * .08, 9, '#05080b');
    const cx = w * .3, cy = base - h * .17; ctx.fillStyle = '#060a0e'; ctx.beginPath(); ctx.moveTo(cx - 70, base); ctx.lineTo(cx, cy); ctx.lineTo(cx + 70, base); ctx.fill();
    const bOn = Math.sin(p * 300) > .2; if (p < .3 || p > .89) glow(ctx, cx, cy - 4, 6, '255,60,50', bOn ? .95 : .15);
    // the road and the car
    ctx.fillStyle = '#0c0f13'; ctx.beginPath(); ctx.moveTo(w * .3, h); ctx.lineTo(w * .48, base); ctx.lineTo(w * .52, base); ctx.lineTo(w * .7, h); ctx.fill();
    const carY = base + (h - base) * .45; ctx.fillStyle = '#1f2630'; ctx.fillRect(w * .44, carY, w * .12, 16); ctx.fillRect(w * .46, carY - 10, w * .08, 12); if (p < .45) { ctx.fillStyle = 'rgba(255,240,200,.12)'; ctx.beginPath(); ctx.moveTo(w * .46, carY); ctx.lineTo(w * .42, base); ctx.lineTo(w * .58, base); ctx.lineTo(w * .54, carY); ctx.fill(); }
    // the light: up from below the Moon (p 0–.1), across the Moon (p .1–.2), past Cannon Mountain (p .2–.3), over the car (p .3–.41)
    let lx, ly, sz = 3;
    if (p < .1) { const t = seg(p, 0, .1); lx = mx - 20 + t * 10; ly = my + 40 - t * 50; }
    else if (p < .2) { const t = seg(p, .1, .2); lx = mx - 30 + t * 50; ly = my - 2; sz = 5; }
    else if (p < .3) { const t = seg(p, .2, .3); lx = lerp(w * .5, cx + 20, t); ly = cy - 20 + Math.sin(t * 6) * 8; sz = 8; }
    else { const t = ease(seg(p, .3, .38)); lx = lerp(cx + 20, w * .5, t); ly = lerp(cy - 20, carY - h * .16, t); sz = lerp(8, 40, t); }
    const la = 1 - seg(p, .41, .45);
    if (la > 0) { if (sz > 12) { ctx.save(); ctx.globalAlpha = la; ctx.fillStyle = '#20262e'; ctx.beginPath(); ctx.ellipse(lx, ly, sz * 1.6, sz * .42, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,240,200,.7)'; for (let i = 0; i < 8; i++) ctx.fillRect(lx - sz * 1.1 + i * sz * .3, ly - sz * .12, sz * .14, sz * .1); if (p > .34) { glow(ctx, lx - sz * 1.6, ly, 8, '255,60,60', .9); glow(ctx, lx + sz * 1.6, ly, 8, '255,60,60', .9); } ctx.restore(); } else { const cols = ['255,80,80', '120,255,160', '120,170,255']; glow(ctx, lx, ly, sz * 3, cols[Math.floor(p * 90) % 3], .9 * la); ctx.fillStyle = `rgba(255,255,255,${la})`; ctx.beginPath(); ctx.arc(lx, ly, sz * .5, 0, 7); ctx.fill(); } }
    // binocular vignette (p .1–.2 and .3–.4)
    const bin = Math.max(pulse(p, .1, .2), pulse(p, .32, .41)); if (bin > 0) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${.85 * bin})`; ctx.beginPath(); ctx.rect(0, 0, w, h); const bx = p < .25 ? mx : lx, by = p < .25 ? my : ly, br = Math.min(w, h) * .18; ctx.arc(bx - br * .55, by, br, 0, 7, true); ctx.arc(bx + br * .55, by, br, 0, 7, true); ctx.fill('evenodd'); ctx.restore(); }
    // the gap: road blur and a clock jumping (p .41–.52)
    const gp = pulse(p, .41, .53); if (gp > 0) { ctx.fillStyle = `rgba(4,6,10,${.85 * gp})`; ctx.fillRect(0, 0, w, h); ctx.fillStyle = `rgba(230,240,255,${gp})`; ctx.textAlign = 'center'; ctx.font = '700 30px ui-monospace,monospace'; const hrs = p < .47 ? '10:30' : '5:00'; ctx.fillText(hrs, w / 2, h * .4); fit(ctx, '178 MILES · ABOUT 7 HOURS · 3 UNACCOUNTED', w - 24, 11, 700); ctx.fillStyle = `rgba(255,196,107,${gp})`; ctx.fillText('178 MILES · ABOUT 7 HOURS · 3 UNACCOUNTED', w / 2, h * .4 + 26); }
    // trunk spots with a compass (p .52–.62)
    const tk = pulse(p, .52, .63); if (tk > 0) { ctx.fillStyle = `rgba(14,18,24,${.9 * tk})`; ctx.fillRect(0, 0, w, h); const x0 = w / 2, y0 = h * .38; ctx.fillStyle = `rgba(40,48,60,${tk})`; ctx.beginPath(); ctx.ellipse(x0, y0, w * .32, h * .08, 0, 0, 7); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.strokeStyle = `rgba(220,230,240,${.5 * tk})`; ctx.beginPath(); ctx.arc(x0 - 40 + i * 26, y0, 6, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x0 - 40 + i * 26, y0, 10, 0, 7); ctx.stroke(); } const cxp = x0 + 70, ang = p * 120; ctx.strokeStyle = `rgba(255,196,107,${tk})`; ctx.beginPath(); ctx.arc(cxp, y0 - 40, 16, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cxp, y0 - 40); ctx.lineTo(cxp + Math.cos(ang) * 13, y0 - 40 + Math.sin(ang) * 13); ctx.stroke(); }
    plate(ctx, w, h, pulse(p, .62, .72), 'NICAP · WALTER WEBB · 21 OCT 1961', 'SIX-HOUR INTERVIEW');
    plate(ctx, w, h, pulse(p, .72, .81), 'HYPNOSIS · DR BENJAMIN SIMON', 'HIS CONCLUSION: A PSYCHOLOGICAL ABERRATION');
    // the star map: points, with and without lines (p .81–.9)
    const sm = pulse(p, .81, .9); if (sm > 0) { ctx.fillStyle = `rgba(4,6,12,${.9 * sm})`; ctx.fillRect(0, 0, w, h); const r2 = rnd(77), pts = []; for (let i = 0; i < 15; i++) pts.push([w * (.2 + r2() * .6), h * (.18 + r2() * .3)]); const lines = p < .86; if (lines) { ctx.strokeStyle = `rgba(160,200,255,${.5 * sm})`; ctx.beginPath(); pts.slice(0, 8).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } pts.forEach(([x, y], i) => glow(ctx, x, y, i < 2 ? 8 : 5, '220,230,255', .9 * sm)); ctx.fillStyle = `rgba(255,196,107,${sm})`; ctx.textAlign = 'center'; const t = lines ? 'WITH LINES: A PATTERN (FISH, 1968)' : 'WITHOUT LINES: CHANCE POINTS? (SAGAN & SOTER)'; fit(ctx, t, w - 24, 11, 700); ctx.fillText(t, w / 2, h * .56); }
    // beacon emphasis for the skeptics' beat
    if (p > .89) { ctx.fillStyle = 'rgba(255,196,107,.95)'; ctx.textAlign = 'center'; fit(ctx, 'CANNON MOUNTAIN BEACON (MACDONALD)', w - 24, 11, 700); ctx.fillText('CANNON MOUNTAIN BEACON (MACDONALD)', cx, cy - 22); }
  });

  /* ================================================================ JAL 1628 */
  const sJal = WP('Japan_Air_Lines_Cargo_Flight_1628', 1371311945);
  R.add('ps-059', {
    title: 'Japan Air Lines Flight 1628', date: 'MONDAY 17 NOVEMBER 1986', place: 'Over eastern Alaska, en route to Anchorage',
    status: 'DISPUTED', statusNote: NOTE, scene: 'jal', sources: { wp: sJal },
    beats: [
      { at: 0, time: 'MON 17 NOV · 17:11', kind: 'witness', src: 'wp', text: 'A JAL Boeing 747 cargo flight from Reykjavík to Anchorage is cruising at 35,000 ft. Captain Kenji Terauchi reports three unidentified objects flying parallel, then very close.' },
      { at: .12, time: 'IN HIS WORDS', kind: 'witness', src: 'wp', text: 'News reports quoted him describing “the two small ships and the mother ship” — the largest “twice the size of an aircraft carrier”.' },
      { at: .24, time: '+6 MIN', kind: 'official', src: 'wp', text: 'He radios Anchorage FAA, which advises “evasive action” after seeing returns on radar. Terauchi descends and circles, but reports the lights stay with him.' },
      { at: .36, time: '400 MILES', kind: 'witness', src: 'wp', text: 'Terauchi says the objects followed for about 640 km, with rapid movements and sudden stops.' },
      { at: .48, time: 'NEARBY', kind: 'conflict', src: 'wp', text: 'A United Airlines airliner and a U.S. Air Force C-130 nearby report seeing nothing, visually or on radar. Fairbanks controllers saw only Flight 1628.' },
      { at: .59, time: 'ANCHORAGE', kind: 'official', src: 'wp', text: 'After landing, FAA investigators find the crew “normal, professional, rational” with no drug or alcohol involvement.' },
      { at: .7, time: 'ON REVIEW', kind: 'conflict', src: 'wp', text: 'The military radar returns were later dismissed as clutter, and the FAA return as a coincidental split image of the aircraft. The FAA also noted the pilot’s accounts of whether the object stayed with him changed.' },
      { at: .81, time: 'THE PLANETS', kind: 'conflict', src: 'wp', text: 'Philip Klass pointed out that Jupiter and Mars were where Terauchi saw two lights, and that he never mentioned seeing the planets. Jupiter, 10° above the horizon, would seem to be at his altitude.' },
      { at: .91, time: 'JANUARY 1987', kind: 'official', src: 'wp', text: 'Terauchi reported another sighting in the same area; it was attributed to village lights diffused by ice-crystal clouds. The FAA described him as a “UFO repeater”.' }
    ]
  }, function jal(ctx, w, h, p, tw) {
    sky(ctx, w, h, '#010208', '#050a18', '#0a0f1a'); stars(ctx, w, h, 23, 240, .9, tw);
    const P = port(w, h), base = horizon(w, h, .66);
    // snowy Alaska far below + village light points
    const gnd = ctx.createLinearGradient(0, base, 0, h); gnd.addColorStop(0, '#0d1420'); gnd.addColorStop(1, '#05070c'); ctx.fillStyle = gnd; ctx.fillRect(0, base, w, h - base);
    const r = rnd(9); for (let i = 0; i < 30; i++) { const a = .15 + r() * .35; ctx.fillStyle = `rgba(255,220,160,${a * (p > .9 ? 1.6 : 1)})`; ctx.fillRect(r() * w, base + r() * (h - base), 1.4, 1.4); }
    // Jupiter and Mars low on the horizon (brighter in the planets beat)
    const pl = .5 + .5 * seg(p, .8, .84); glow(ctx, w * .3, base - h * .06, 10 * pl, '255,245,220', .8 * pl); glow(ctx, w * .38, base - h * .045, 7 * pl, '255,160,120', .7 * pl);
    if (p > .81 && p < .91) { ctx.fillStyle = 'rgba(255,196,107,.95)'; ctx.textAlign = 'center'; ctx.font = '700 10px ui-monospace,monospace'; ctx.fillText('JUPITER', w * .3, base - h * .06 - 16); ctx.fillText('MARS', w * .38 + 6, base - h * .045 + 22); }
    // cockpit window frame
    ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.moveTo(w * .06, h * .08); ctx.lineTo(w * .94, h * .08); ctx.lineTo(w * .9, h * (P ? .78 : .8)); ctx.lineTo(w * .1, h * (P ? .78 : .8)); ctx.closePath(); ctx.fill('evenodd');
    ctx.strokeStyle = '#1b222c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * .5, h * .08); ctx.lineTo(w * .5, h * .8); ctx.stroke(); ctx.lineWidth = 1;
    // the lights: two small + one large group, pacing (p 0–.48), fading in the review
    const tr = 1 - seg(p, .7, .76) * .7, sway = Math.sin(p * 40) * 8, jerk = p > .36 && p < .48 ? (Math.sin(p * 160) > .7 ? 22 : 0) : 0;
    if (p < .8) { const gx = w * .3 + sway + jerk, gy = base - h * .1; glow(ctx, gx, gy, 9, '255,220,150', .9 * tr); glow(ctx, gx + 22, gy + 4, 9, '255,220,150', .9 * tr); if (p > .1) { const bx = w * .68, by = h * .3; for (let i = 0; i < 6; i++) glow(ctx, bx - 30 + i * 12, by + Math.sin(i + p * 20) * 3, 7, '255,200,120', .7 * tr * seg(p, .1, .14)); } }
    // radar scope (p .24–.36, then 'clutter' in review)
    const rs = Math.max(pulse(p, .24, .37), pulse(p, .7, .8)); if (rs > 0) { const R0 = Math.min(w, h) * .12, px = w * .2, py = h * .86; ctx.globalAlpha = rs; scope(ctx, px, py, R0, p, p < .5 ? 'ANCHORAGE FAA · AS REPORTED' : 'ON REVIEW: CLUTTER / SPLIT IMAGE'); blip(ctx, px + R0 * .2, py - R0 * .3, 1); if (p < .5) blip(ctx, px + R0 * .32, py - R0 * .36, .9); ctx.globalAlpha = 1; }
    // evasive turn: horizon tilt (p .26–.36)
    if (p > .26 && p < .36) { const tilt = Math.sin(seg(p, .26, .36) * Math.PI) * .25; ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(tilt); ctx.strokeStyle = 'rgba(125,255,200,.6)'; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-20, 0); ctx.moveTo(20, 0); ctx.lineTo(60, 0); ctx.stroke(); ctx.restore(); ctx.fillStyle = 'rgba(125,255,200,.9)'; ctx.font = '700 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('EVASIVE TURN', w / 2, h / 2 + 22); }
    // other aircraft see nothing (p .48–.59)
    const ot = pulse(p, .48, .6); if (ot > 0) { jet(ctx, w * .75, h * .22, .8, Math.PI, ot, '#59606c'); ctx.fillStyle = `rgba(255,196,107,${ot})`; ctx.textAlign = 'center'; fit(ctx, 'UNITED AIRLINER · USAF C-130: NOTHING SEEN', w - 24, 10, 700); ctx.fillText('UNITED AIRLINER · USAF C-130: NOTHING SEEN', w / 2, h * .14); }
    plate(ctx, w, h, pulse(p, .59, .7), 'FAA DEBRIEF · ANCHORAGE', '“NORMAL, PROFESSIONAL, RATIONAL”');
    if (p > .91) { ctx.fillStyle = 'rgba(255,196,107,.95)'; ctx.textAlign = 'center'; fit(ctx, 'JAN 1987: VILLAGE LIGHTS THROUGH ICE-CRYSTAL CLOUD', w - 24, 10, 700); ctx.fillText('JAN 1987: VILLAGE LIGHTS THROUGH ICE-CRYSTAL CLOUD', w / 2, base + 24); }
  });

  /* ================================================================ ARIEL SCHOOL */
  const sAriel = WP('Ariel_School_UFO_incident', 1374889115);
  R.add('w-ariel', {
    title: 'Ariel School sighting', date: 'FRIDAY 16 SEPTEMBER 1994', place: 'Ariel School, Ruwa, Zimbabwe',
    status: 'DISPUTED', statusNote: NOTE, scene: 'ariel', sources: { wp: sAriel },
    beats: [
      { at: 0, time: 'TWO DAYS EARLIER', kind: 'event', src: 'wp', text: 'A bright fireball crosses southern Africa at night and sets off a wave of UFO reports. Skeptic Brian Dunning identifies it as the re-entry of a Zenit-2 rocket stage from the Cosmos 2290 launch.' },
      { at: .11, time: 'FRI 16 SEP · ABOUT 10:00 A.M.', kind: 'witness', src: 'wp', text: 'During mid-morning break, with staff inside at a meeting, pupils say one or more silver objects, usually described as discs, float down into a field of brush just outside the school.' },
      { at: .22, time: 'FIFTEEN MINUTES', kind: 'witness', src: 'wp', text: 'Children describe one to four beings with big eyes, dressed in black, coming toward them. Many run; some, mostly older pupils, stay to watch. The only adult nearby is the woman running the tuck shop.' },
      { at: .33, time: 'BACK IN CLASS', kind: 'event', src: 'wp', text: 'The children tell their teachers, who at first dismiss them. At home they tell their parents, and the next day many come to the school; ZBC Radio carries the story.' },
      { at: .44, time: '19–20 SEP', kind: 'event', src: 'wp', text: 'BBC correspondent Tim Leach films interviews; researcher Cynthia Hind interviews pupils and has them draw what they saw. She reports they all told the same story.' },
      { at: .55, time: 'NOVEMBER 1994', kind: 'event', src: 'wp', text: 'Harvard psychiatrist John Mack interviews witnesses. Sixty-two children aged six to twelve say they saw at least one UFO.' },
      { at: .66, time: 'THE MESSAGE', kind: 'conflict', src: 'wp', text: 'In Mack’s interviews, children describe a telepathic environmental warning. Dunning notes this detail is not in Hind’s or Leach’s first reports, only Mack’s — though Hind later reported it.' },
      { at: .77, time: 'THE SKEPTICS', kind: 'conflict', src: 'wp', text: 'Some skeptics interpret the reports as mass hysteria. Not every pupil outside that day reported seeing anything.' },
      { at: .88, time: 'DECADES LATER', kind: 'witness', src: 'wp', text: 'Several of those who reported an encounter have maintained that their accounts were truthful.' }
    ]
  }, function ariel(ctx, w, h, p, tw) {
    const night = 1 - seg(p, .08, .12);
    if (night > 0) { sky(ctx, w, h, '#02030a', '#0a0f1e', '#141210'); stars(ctx, w, h, 33, 180, .6, tw); const t = seg(p, 0, .1); for (let i = 0; i < 5; i++) { const x = lerp(-20, w + 20, t) - i * 26, y = lerp(h * .1, h * .3, t) + i * 6; glow(ctx, x, y, 10 - i, '255,210,150', .8 * night); } }
    if (night < 1) {
      ctx.save(); ctx.globalAlpha = 1 - night;
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6e9cc9'); g.addColorStop(.65, '#c9d8e2'); g.addColorStop(1, '#d7c79c'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const base = horizon(w, h, .74);
      // brush field beyond a fence, msasa trees
      ctx.fillStyle = '#9c8a55'; ctx.fillRect(0, base, w, h - base);
      const r = rnd(12); for (let i = 0; i < 24; i++) { const x = r() * w, s = 10 + r() * 16; ctx.fillStyle = i % 2 ? '#5d6b38' : '#6f7c42'; ctx.beginPath(); ctx.ellipse(x, base - s * .4, s * 1.2, s * .6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#4a3a28'; ctx.fillRect(x - 1, base - s * .2, 2, s * .4); }
      ctx.strokeStyle = '#6b5f4a'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i / 11 * w, base + 22); ctx.lineTo(i / 11 * w, base + 8); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, base + 13); ctx.lineTo(w, base + 13); ctx.stroke();
      // children in the foreground (fleeing during the approach)
      const flee = seg(p, .25, .33);
      for (let i = 0; i < 16; i++) { const stay = i % 4 === 0, x0 = w * .05 + i * w * .058, x = x0 - (stay ? 0 : flee * w * .25), y = base + 46 + (i % 3) * 12; ctx.fillStyle = ['#2c4a7a', '#7a2c3a', '#2c6a4a'][i % 3]; ctx.fillRect(x, y - 12, 5, 11); ctx.fillStyle = ['#5a3a28', '#e8c9a8', '#8a5a3c'][i % 3]; ctx.beginPath(); ctx.arc(x + 2.5, y - 15, 3.2, 0, 7); ctx.fill(); }
      // the craft (p .11–.33)
      const cr = pulse(p, .11, .34); if (cr > 0) { const d = ease(seg(p, .11, .2)); for (let k = 0; k < 3; k++) { const x = w * (.5 + (k - 1) * .16), y = lerp(h * .12, base - 6 - k * 4, d), s = k === 1 ? 1.2 : .7; ctx.fillStyle = `rgba(210,215,222,${cr})`; ctx.beginPath(); ctx.ellipse(x, y, 22 * s, 6 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${.6 * cr})`; ctx.beginPath(); ctx.ellipse(x - 6 * s, y - 2 * s, 8 * s, 2 * s, 0, 0, 7); ctx.fill(); } }
      // the figures in black (p .22–.33)
      const fg = pulse(p, .22, .34); if (fg > 0) for (let k = 0; k < 2; k++) { const x = w * (.46 + k * .08) - seg(p, .22, .32) * w * .04, y = base + 10; ctx.fillStyle = `rgba(14,14,18,${fg})`; ctx.fillRect(x, y - 16, 5, 16); ctx.beginPath(); ctx.ellipse(x + 2.5, y - 21, 3.6, 4.6, 0, 0, 7); ctx.fill(); }
      // drawings pinned up (p .44–.55)
      const dr = pulse(p, .44, .56); if (dr > 0) { ctx.fillStyle = `rgba(30,24,18,${.75 * dr})`; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const W = Math.min(w * .26, 120), x = w * .06 + (i % 3) * (W + w * .04), y = h * .2 + Math.floor(i / 3) * (W * .8 + 12); ctx.fillStyle = `rgba(246,240,226,${dr})`; ctx.fillRect(x, y, W, W * .75); ctx.strokeStyle = `rgba(60,70,90,${dr})`; ctx.beginPath(); ctx.ellipse(x + W / 2, y + W * .3, W * .25, W * .07, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + W * .3, y + W * .6); ctx.lineTo(x + W * .3, y + W * .45); ctx.stroke(); ctx.beginPath(); ctx.arc(x + W * .3, y + W * .42, 3, 0, 7); ctx.stroke(); } ctx.fillStyle = `rgba(255,232,190,${dr})`; ctx.textAlign = 'center'; fit(ctx, 'PUPILS’ DRAWINGS (ILLUSTRATIVE)', w - 24, 10, 700); ctx.fillText('PUPILS’ DRAWINGS (ILLUSTRATIVE)', w / 2, h * .16); }
      ctx.restore();
    }
    plate(ctx, w, h, pulse(p, .33, .44), 'ZBC RADIO', 'THE STORY REACHES RESEARCHER CYNTHIA HIND');
    plate(ctx, w, h, pulse(p, .55, .66), 'DR JOHN MACK · NOVEMBER 1994', '62 CHILDREN · AGES 6–12');
    plate(ctx, w, h, pulse(p, .66, .77), 'THE MESSAGE: ONLY IN MACK’S INTERVIEWS AT FIRST', 'HIND LATER REPORTED IT TOO');
    plate(ctx, w, h, pulse(p, .77, .88), 'MASS HYSTERIA?', 'NOT EVERY PUPIL SAW SOMETHING');
    plate(ctx, w, h, seg(p, .88, .92), 'THEY STAND BY THEIR ACCOUNTS', 'DISPUTED · UNEXPLAINED');
  });

  /* ================================================================ GLOBAL ATLAS HOOK
     The world dossier is rebuilt on every selection; add the button when it holds a case we know. */
  const hookWorld = () => {
    const d = document.querySelector('.wx-dossier'); if (!d || d.hidden || d.querySelector('.rc-open')) return;
    const m = (d.querySelector('.wx-dh span')?.textContent || '').match(/INTL-([A-Z0-9-]+)/); if (!m) return;
    const id = 'w-' + m[1].toLowerCase(), C = R.CASES[id]; if (!C) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rc-open rc-open--wx';
    b.innerHTML = `<span class="rc-open-ic" aria-hidden="true">${PSI('play','atlas')}</span><span><b>Watch the reconstruction</b><small>${C.beats.length} sourced beats · ~25 s · scroll to scrub</small></span>`;
    b.addEventListener('click', e => { e.stopPropagation(); R.open(id); });
    const anchor = d.querySelector('dl'); anchor ? anchor.after(b) : d.append(b);
  };
  new MutationObserver(hookWorld).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
})();
