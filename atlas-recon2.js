/* PROJECT SIGNAL — RECONSTRUCTIONS batch 2.
   Registers five more cases with the player in atlas-recon.js (PSRecon.add):
   Rendlesham 1980, Tehran 1976, Belgium 1990 (opened from the Global Atlas dossier),
   Exeter 1965 and Lubbock 1951 (opened from the U.S. Atlas dossier).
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

  /* ================================================================ GLOBAL ATLAS HOOK
     The world dossier is rebuilt on every selection; add the button when it holds a case we know. */
  const hookWorld = () => {
    const d = document.querySelector('.wx-dossier'); if (!d || d.hidden || d.querySelector('.rc-open')) return;
    const m = (d.querySelector('.wx-dh span')?.textContent || '').match(/INTL-([A-Z0-9-]+)/); if (!m) return;
    const id = 'w-' + m[1].toLowerCase(), C = R.CASES[id]; if (!C) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rc-open rc-open--wx';
    b.innerHTML = `<span class="rc-open-ic" aria-hidden="true">▶</span><span><b>Watch the reconstruction</b><small>${C.beats.length} sourced beats · ~25 s · scroll to scrub</small></span>`;
    b.addEventListener('click', e => { e.stopPropagation(); R.open(id); });
    const anchor = d.querySelector('dl'); anchor ? anchor.after(b) : d.append(b);
  };
  new MutationObserver(hookWorld).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
})();
