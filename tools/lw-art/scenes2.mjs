// THE LONG WATCH: THE SAGA — original renderings for the 25 entries added in Saga 5.
// Same rules as scenes.mjs: original SVG compositions, each showing only what its source records,
// each carrying the permanent "ARTIST'S RENDERING" label. Styles follow the era: fresco, rock, relief, woodcut, press engraving.
import { W, H, rng, id, ridge, stars, radial, linear, glow, sil, plaster, brushFilter, blurFilter, hatch, vignette, label, svgDoc } from './kit.mjs';
const hs = (x, y, text) => ({ x: +(x / W).toFixed(4), y: +(y / H).toFixed(4), text });
const INK = '#1b130b', PAPER = '#efe3c6', NEWS = '#ebe6d8', NAVY = '#16202e';
const fig = (n, x0, y, dx, s, fill, o = {}) => Array.from({ length: n }, (_, i) => sil.figure(x0 + i * dx + (i % 3) * 5, y + (i % 2) * 10, s, fill, { spear: o.spear && i % 2 === 0, run: !!o.run })).join('');
const rays = (x, y, r0, r1, n, col, w = 4, alt = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = r1 + (i % 2) * alt; return `<path d="M${(x + Math.cos(a) * r0).toFixed(1)} ${(y + Math.sin(a) * r0).toFixed(1)} L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; }).join('');

/* ── frames ── */
function fresco(defs, stops) {
  const sky = id('s'); defs.push(linear(sky, stops)); const br = brushFilter(defs, 7);
  const cr = rng(77); let c = '';
  for (let i = 0; i < 26; i++) { let x = cr() * W, y = cr() * H, d = `M${x | 0} ${y | 0}`; for (let k = 0; k < 6; k++) { x += (cr() - .5) * 90; y += (cr() - .5) * 90; d += ` L${x | 0} ${y | 0}`; } c += `<path d="${d}" stroke="#3a2412" stroke-width="${.6 + cr()}" fill="none" opacity=".22"/>`; }
  const end = c + `<rect width="${W}" height="${H}" fill="none" stroke="#7d2418" stroke-width="64"/><rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="#d8b56a" stroke-width="5"/>` + plaster(defs, { freq: .9, k: .28, color: [.45, .36, .24] }) + vignette(defs, .4, '#2a1608');
  return { open: `<rect width="${W}" height="${H}" fill="url(#${sky})"/><g filter="url(#${br})">`, close: `</g>` + end + label() };
}
function woodcut(defs, { tint = [], base = PAPER, skyH = 560, gap = 8 } = {}) {
  const hz = hatch(defs, { gap, w: 2, angle: 0 }); const bl = blurFilter(defs, 16);
  let b = `<rect width="${W}" height="${H}" fill="${base}"/>` + plaster(defs, { freq: 1.1, k: .18, color: [.45, .35, .2] }) + `<rect x="60" y="60" width="${W - 120}" height="${skyH}" fill="url(#${hz})" opacity=".5"/>`;
  if (tint.length) b += `<g filter="url(#${bl})" style="mix-blend-mode:multiply">${tint.map(([x, y, r, c, o = .5]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`).join('')}</g>`;
  return { open: b, close: `<rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="${base}" stroke-width="28"/><rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="${INK}" stroke-width="10"/><rect x="48" y="48" width="${W - 96}" height="${H - 96}" fill="none" stroke="${INK}" stroke-width="3"/>` + label({ band: 'rgba(27,19,11,.82)' }) };
}
function press(defs, { night = false, skyH = 620 } = {}) {
  const hz = hatch(defs, { gap: night ? 5 : 9, w: night ? 3.1 : 1.5, angle: 0, color: NAVY }), hx = hatch(defs, { gap: 7, w: 1.6, angle: 90, color: NAVY });
  let b = `<rect width="${W}" height="${H}" fill="${NEWS}"/>` + plaster(defs, { freq: 1.3, k: .14, color: [.4, .38, .3] }) + `<rect x="70" y="70" width="${W - 140}" height="${skyH}" fill="url(#${hz})" opacity="${night ? .92 : .42}"/>` + (night ? `<rect x="70" y="70" width="${W - 140}" height="${skyH}" fill="url(#${hx})" opacity=".35"/>` : '');
  return { open: b, close: `<rect x="28" y="28" width="${W - 56}" height="${H - 56}" fill="none" stroke="${NEWS}" stroke-width="56"/><rect x="56" y="56" width="${W - 112}" height="${H - 112}" fill="none" stroke="${NAVY}" stroke-width="5"/><rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${NAVY}" stroke-width="1.5"/>` + label({ band: 'rgba(22,32,46,.86)' }) };
}
/* ── shared pieces ── */
const land = (y, { fill = PAPER, ink = INK, amp = 30, hz = null, bottom = 944 } = {}) => `<path d="M60 ${bottom} L60 ${y} Q420 ${y - amp} 820 ${y + amp * .4} Q1220 ${y + amp} ${W - 60} ${y - amp * .6} L${W - 60} ${bottom}Z" fill="${fill}" stroke="${ink}" stroke-width="5"/>` + (hz ? `<path d="M60 ${bottom} L60 ${y + 70} Q420 ${y + 40} 820 ${y + 82} Q1220 ${y + 110} ${W - 60} ${y + 60} L${W - 60} ${bottom}Z" fill="url(#${hz})" opacity=".5"/>` : '');
const sea = (y, { fill = PAPER, ink = INK, bottom = 944, n = 26, seed = 5 } = {}) => { const r = rng(seed); let s = `<rect x="60" y="${y}" width="${W - 120}" height="${bottom - y}" fill="${fill}"/><path d="M60 ${y} H${W - 60}" stroke="${ink}" stroke-width="5"/>`; for (let i = 0; i < n; i++) { const x = 90 + r() * (W - 260), yy = y + 26 + r() * (bottom - y - 60), w = 40 + r() * 70; s += `<path d="M${x | 0} ${yy | 0} q${w / 4} -12 ${w / 2} 0 q${w / 4} 12 ${w / 2} 0" stroke="${ink}" stroke-width="3" fill="none" opacity=".8"/>`; } return s; };
const sailship = (x, y, s, ink = INK, fill = PAPER) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="${4 / s}" fill="${fill}"><path d="M-110 -6 Q-104 30 -70 34 H70 Q112 28 124 -16 L92 -8 H-84Z" fill="${ink}"/><path d="M-40 -8 V-150 M30 -8 V-172 M92 -10 V-110"/><path d="M-78 -40 Q-40 -56 -4 -40 L-8 -120 Q-40 -132 -72 -120Z M-6 -44 Q30 -62 68 -44 L62 -146 Q30 -160 0 -146Z M74 -40 Q92 -50 112 -40 L108 -96 Q92 -104 78 -96Z"/><path d="M30 -172 l26 8 l-26 8" fill="${ink}"/></g>`;
const steamer = (x, y, s, ink = NAVY, fill = NEWS) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="${4 / s}"><path d="M-190 -10 L-170 30 H170 L196 -18 H-150Z" fill="${ink}"/><rect x="-80" y="-44" width="150" height="28" fill="${fill}"/><rect x="-20" y="-96" width="30" height="54" fill="${ink}"/><path d="M-120 -16 V-120 M110 -18 V-110" fill="none"/><path d="M-6 -100 q-40 -30 -110 -24 q-50 6 -90 -14" fill="none" stroke-width="${9 / s}" opacity=".5" stroke-linecap="round"/></g>`;
const cow = (x, y, s, ink) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${ink}"><path d="M-40 -34 Q-44 -44 -30 -46 H26 Q40 -48 46 -58 L56 -60 L60 -46 L52 -36 Q46 -30 38 -30 L36 0 H28 L26 -22 H-22 L-24 0 H-32 L-34 -24Z"/><path d="M-40 -40 Q-52 -30 -48 -12" stroke="${ink}" stroke-width="3" fill="none"/></g>`;
const barn = (x, y, s, ink, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" stroke="${ink}" stroke-width="${5 / s}"><rect x="-70" y="-60" width="140" height="60"/><path d="M-80 -60 L-44 -104 H44 L80 -60Z"/><rect x="-14" y="-36" width="28" height="36" fill="${ink}"/></g>`;
const cigar = (x, y, s, ink, fill, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-200 0 Q-150 -44 0 -46 Q150 -44 200 0 Q150 44 0 46 Q-150 44 -200 0Z" fill="${fill}" stroke="${ink}" stroke-width="${5 / s}"/><path d="M-150 -26 Q0 -44 150 -26 M-176 0 H176 M-150 26 Q0 44 150 26" stroke="${ink}" stroke-width="${2.4 / s}" fill="none"/><path d="M-70 44 L-50 78 H50 L70 44" fill="none" stroke="${ink}" stroke-width="${3 / s}"/><rect x="-56" y="76" width="112" height="20" fill="${ink}"/></g>`;
const beam = (x, y, x2, y2, w, col, op = .5) => `<path d="M${x} ${y} L${x2 - w} ${y2} L${x2 + w} ${y2}Z" fill="${col}" opacity="${op}"/>`;
const pines = (seed, y, n, ink, hmin = 60, hmax = 150, x0 = 80, x1 = W - 80) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) s += sil.pine(x0 + r() * (x1 - x0), y + r() * 26, hmin + r() * (hmax - hmin), ink); return s; };
const church = (x, y, s, ink, fill) => sil.church(x, y, s, fill).replace(`fill="${fill}"`, `fill="${fill}" stroke="${ink}" stroke-width="${6 / s}"`);
const bolide = (x, y, r, len, ang, ink, fill, parts = 0) => { const dx = Math.cos(ang), dy = Math.sin(ang); let s = `<path d="M${x - dx * len} ${y - dy * len} L${x + dy * r * .8} ${y - dx * r * .8} L${x - dy * r * .8} ${y + dx * r * .8}Z" fill="${fill}" stroke="${ink}" stroke-width="4" opacity=".9"/>`; for (let i = 1; i <= parts; i++) s += `<circle cx="${x - dx * len * (.25 + i * .2)}" cy="${y - dy * len * (.25 + i * .2) + (i % 2 ? 22 : -18)}" r="${r * (.42 - i * .07)}" fill="${fill}" stroke="${ink}" stroke-width="4"/>`; return s + `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="5"/>` + rays(x, y, r + 10, r + 34, 14, ink, 3, 14); };

export const SCENES2 = {
  constantine() {
    const defs = [], F = fresco(defs, [[0, '#35618a'], [.55, '#9bb7c0'], [1, '#ecd09c']]); let b = F.open;
    b += glow(defs, 800, 330, 330, '#ffe6a8', { k: .95 }) + `<circle cx="800" cy="380" r="74" fill="#fff4cf"/>` + `<g stroke="#fffdf0" stroke-linecap="round" opacity=".95"><path d="M800 120 V330" stroke-width="26"/><path d="M700 210 H900" stroke-width="26"/></g><g stroke="#f3c96a" stroke-linecap="round" opacity=".8"><path d="M800 120 V330" stroke-width="8"/><path d="M700 210 H900" stroke-width="8"/></g>`;
    b += ridge(21, 760, 60, { fill: '#8a8f5c', rough: .6 }) + ridge(22, 830, 40, { fill: '#9c6b39', rough: .5 }) + fig(26, 130, 930, 52, 1.9, '#2a1a10', { spear: true });
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(800, 210, 'A cross of light above the Sun, as Eusebius reports the emperor describing it'), hs(800, 900, 'The army on the march. Eusebius says the soldiers saw it too')], cap: 'A cross of light above the midday Sun, over an army on the march.' };
  },
  josephus() {
    const defs = [], F = fresco(defs, [[0, '#2c3f66'], [.5, '#b0624e'], [.82, '#eeb06a'], [1, '#f4d59a']]); let b = F.open;
    const soft = blurFilter(defs, 3);
    b += `<g filter="url(#${soft})" opacity=".9">${[[330, 300, 1], [700, 250, 1.15], [1090, 310, .95]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fbe9c6"><ellipse cx="0" cy="40" rx="190" ry="34" opacity=".5"/><circle cx="-40" cy="0" r="30" fill="none" stroke="#fbe9c6" stroke-width="7"/><path d="M-40 -30 V30 M-70 0 H-10" stroke="#fbe9c6" stroke-width="4"/><path d="M-20 -6 H60 L72 -44 H96 V-6 H110" stroke="#fbe9c6" stroke-width="8" fill="none"/><path d="M110 -6 q40 -30 70 -8 q-10 -30 10 -44 q-30 0 -44 20Z"/></g>`).join('')}${fig(9, 420, 430, 60, 1.5, '#fbe9c6', { spear: true })}${fig(8, 930, 440, 60, 1.4, '#fbe9c6', { spear: true })}</g>`;
    b += glow(defs, 240, 760, 240, '#ffcf7a', { k: .8 }) + ridge(31, 800, 70, { fill: '#5b4a3a', rough: .7 }) + `<g fill="#d9c39a" stroke="#4a3520" stroke-width="3"><rect x="520" y="740" width="560" height="110"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${524 + i * 47}" y="722" width="26" height="20"/>`).join('')}<rect x="700" y="660" width="200" height="190"/><path d="M690 660 L800 610 L910 660Z"/></g>` + sil.roofs(33, 900, 0, '#8e3f2a', { w: 70 });
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(700, 280, 'Chariots and armed troops "running about among the clouds", before sunset'), hs(800, 740, 'Jerusalem, four years before the city fell')], cap: 'Chariots and armed ranks among the sunset clouds above a walled city.' };
  },
  plutarch() {
    const defs = [], F = fresco(defs, [[0, '#3f6a86'], [.6, '#a9bcae'], [1, '#e4c79a']]); let b = F.open;
    const sv = id('ag'); defs.push(linear(sv, [[0, '#ffffff'], [.5, '#cfd6dc'], [1, '#7f8c98']], { x1: 0, y1: 0, x2: 1, y2: 1 }));
    b += `<path d="M560 60 L640 200 L600 230 L700 380 L760 300 L720 250 L800 60Z" fill="#fff6dc" opacity=".55"/>` + glow(defs, 800, 470, 250, '#ffe2a0', { k: .8 }) + `<g transform="translate(800 470) rotate(14)"><path d="M-46 -120 Q-70 -110 -64 -84 Q-120 -30 -96 60 Q-70 130 0 138 Q70 130 96 60 Q120 -30 64 -84 Q70 -110 46 -120Z" fill="url(#${sv})" stroke="#4a5560" stroke-width="5"/><path d="M-64 -84 H64" stroke="#4a5560" stroke-width="4"/></g>` + `<path d="M770 300 L740 140 M830 300 L850 120 M800 290 L800 90" stroke="#fff2c8" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;
    b += ridge(41, 790, 60, { fill: '#8a8f5c', rough: .6 }) + ridge(42, 850, 40, { fill: '#9c6b39', rough: .5 }) + fig(11, 110, 930, 50, 1.9, '#2a1a10', { spear: true }) + fig(11, 980, 930, 50, 1.9, '#5a1c12', { spear: true });
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(800, 470, 'A flame-like body shaped like a wine jar, the colour of molten silver'), hs(380, 900, 'The Roman line'), hs(1240, 900, 'The army of Mithridates. Both sides drew apart')], cap: 'A silver, jar-shaped body falling between two armies drawn up for battle.' };
  },
  alexander() {
    const defs = [], F = fresco(defs, [[0, '#2f5d8a'], [.6, '#9cc0c8'], [1, '#e9d3a0']]); let b = F.open;
    for (const [x, y, r] of [[560, 240, 44], [800, 190, 60], [1040, 240, 44]]) b += glow(defs, x, y, r * 2.6, '#f5f8ff', { k: .6 }) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#dfe6ee" stroke="#5a6672" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="none" stroke="#5a6672" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * .16}" fill="#5a6672"/>`;
    b += `<rect x="60" y="760" width="${W - 120}" height="200" fill="#2f6f8a"/>` + `<g fill="#d9c39a" stroke="#4a3520" stroke-width="3"><rect x="760" y="640" width="700" height="150"/>${Array.from({ length: 15 }, (_, i) => `<rect x="${764 + i * 47}" y="620" width="26" height="22"/>`).join('')}<rect x="1180" y="560" width="110" height="230"/></g>` + sil.galley(380, 800, 1.2, '#2a1a10') + sil.galley(620, 850, .9, '#2a1a10');
    const F2 = F.close.replace(label(), label({ text: "ARTIST'S RENDERING — of a story invented in 1959. No ancient source describes this" }));
    return { svg: svgDoc(defs, b + F2), hotspots: [hs(800, 190, 'The "flying shields" of the modern story. No ancient historian mentions them'), hs(1100, 700, 'Tyre, which Alexander besieged in 332 BCE')], cap: 'The "flying shields" over Tyre, as the 1959 story tells it. No ancient source describes this.', lab: "ARTIST'S RENDERING — of a story invented in 1959. No ancient source describes this" };
  },
  nazca() {
    const defs = []; const g = id('n'); defs.push(linear(g, [[0, '#b9825a'], [1, '#8a5a3c']]));
    let b = `<rect width="${W}" height="${H}" fill="url(#${g})"/>` + plaster(defs, { freq: .5, k: .3, color: [.35, .22, .14] });
    const L = (d, w = 7) => `<path d="${d}" stroke="#ecd9b4" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>`;
    b += L('M-20 760 L1640 300', 9) + L('M-20 240 L1640 620', 6) + L('M300 1020 L760 -20', 5) + `<path d="M980 1010 L1180 -10 L1330 -10 L1260 1010Z" fill="#ecd9b4" opacity=".5"/>`;
    let sp = 'M520 500'; for (let t = 0; t < 30; t++) { const a = t * .62, r = 8 + t * 5.4; sp += ` L${(520 + Math.cos(a) * r).toFixed(1)} ${(500 + Math.sin(a) * r).toFixed(1)}`; } b += L(sp, 6);
    b += L('M760 700 l60 -90 l60 90 l60 -90 l60 90 l60 -90 l60 90', 6) + L('M240 330 h150 v-90 h-110 v54 h66', 6);
    b += vignette(defs, .5, '#2a160a') + label({ band: 'rgba(42,22,10,.82)' });
    return { svg: svgDoc(defs, b), hotspots: [hs(800, 530, 'Straight lines running for kilometres across the desert'), hs(1180, 480, 'A cleared trapezoid: the shape von Däniken called a runway'), hs(520, 500, 'Lines made by lifting dark stones off the pale ground beneath')], cap: 'Lines, a trapezoid and a spiral on the desert floor, seen from the air.' };
  },
  tassili() {
    const defs = []; const g = id('r'); defs.push(linear(g, [[0, '#c98f5a'], [.6, '#b9774a'], [1, '#8a5234']]));
    let b = `<rect width="${W}" height="${H}" fill="url(#${g})"/>` + plaster(defs, { freq: .35, k: .45, color: [.3, .16, .08] }) + plaster(defs, { freq: 1.6, k: .2, color: [.7, .5, .3] });
    const br = brushFilter(defs, 9);
    b += `<g filter="url(#${br})"><g fill="#f1e2c4" stroke="#5a2a14" stroke-width="7" opacity=".93"><path d="M800 170 Q880 170 884 250 Q886 310 850 330 Q960 360 980 470 L1010 700 Q1000 730 960 716 L930 520 L920 860 Q880 884 850 860 L820 640 L790 860 Q750 884 716 860 L700 520 L660 716 Q620 730 610 700 L640 470 Q660 360 760 330 Q716 310 718 250 Q722 170 800 170Z"/></g><g fill="none" stroke="#5a2a14" stroke-width="6" opacity=".8"><path d="M740 250 H860 M750 280 H850"/><path d="M700 430 Q800 470 900 430 M690 500 Q800 540 910 500"/></g>`;
    b += fig(5, 250, 820, 70, 2.1, '#7a2a14') + fig(4, 1160, 830, 76, 2.0, '#7a2a14') + `<g fill="#7a2a14"><path d="M300 400 q40 -30 90 -10 q30 -20 60 0 l-20 30 l-10 60 h-12 l-4 -44 h-70 l-6 44 h-12 l-2 -60Z"/><path d="M1180 420 q40 -30 90 -10 q30 -20 60 0 l-20 30 l-10 60 h-12 l-4 -44 h-70 l-6 44 h-12 l-2 -60Z"/></g></g>`;
    b += vignette(defs, .55, '#1c0c04') + label({ band: 'rgba(28,12,4,.82)' });
    return { svg: svgDoc(defs, b), hotspots: [hs(800, 250, 'A round, featureless head: the detail read as a helmet'), hs(800, 600, 'A figure about three metres tall, painted on a rock shelter wall'), hs(390, 800, 'Smaller human figures and animals painted nearby')], cap: 'A tall round-headed figure painted on sandstone, among smaller figures and animals.' };
  },
  pakal() {
    const defs = []; const g = id('p'); defs.push(linear(g, [[0, '#8f9684'], [1, '#5f6a5c']]));
    let b = `<rect width="${W}" height="${H}" fill="#2c312b"/><rect x="380" y="50" width="840" height="880" fill="url(#${g})" stroke="#262a24" stroke-width="8"/>` ;
    const st = 'fill="none" stroke="#2c312b" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
    for (let i = 0; i < 9; i++) b += `<rect x="${400 + i * 90}" y="66" width="70" height="46" rx="12" ${st}/><rect x="${400 + i * 90}" y="868" width="70" height="46" rx="12" ${st}/>`;
    for (let i = 0; i < 8; i++) b += `<rect x="396" y="${130 + i * 92}" width="46" height="72" rx="12" ${st}/><rect x="1158" y="${130 + i * 92}" width="46" height="72" rx="12" ${st}/>`;
    b += `<g ${st}><path d="M800 150 V560 M650 300 H950 M650 300 q-30 -10 -30 -40 M950 300 q30 -10 30 -40 M700 300 v40 M900 300 v40"/><path d="M760 150 q40 -40 80 0 q20 30 -10 44 h-60 q-30 -14 -10 -44Z M800 120 l30 -30 M800 120 l-30 -30"/><path d="M640 640 q40 -90 150 -70 q30 -50 80 -30 q40 20 20 60 q60 20 70 80 l-60 20 q-10 -40 -50 -30 l-40 60 l-90 10 l-20 -50 q-40 10 -60 -50Z"/><circle cx="868" cy="560" r="26"/><path d="M560 820 q60 -120 240 -110 q180 -10 240 110 q-120 40 -240 20 q-120 20 -240 -20Z"/><path d="M600 800 l30 -40 l30 40 M940 800 l30 -40 l30 40"/></g>`;
    b += plaster(defs, { freq: .8, k: .3, color: [.2, .22, .18] }) + vignette(defs, .5, '#0c0e0b') + label({ band: 'rgba(12,14,11,.85)' });
    return { svg: svgDoc(defs, b), hotspots: [hs(800, 640, 'The king, reclining. Read in 1968 as a pilot at the controls'), hs(800, 300, 'A cross-shaped tree with a bird at its top, a standard Maya image'), hs(800, 820, 'The open jaws of the underworld beneath him')], cap: 'A simplified drawing of the carved lid: a reclining king, a cross-shaped tree, and open jaws below.' };
  },
  asc793() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 2.2, angle: -40 }), F = woodcut(defs, { tint: [[520, 260, 220, '#d9472a', .45], [1080, 300, 200, '#e57a2a', .4]] }); let b = F.open;
    const dragon = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" stroke="${INK}" stroke-width="${5 / s}" fill="#e0552e"><path d="M-220 30 q40 -70 90 -20 q40 50 90 0 q40 -60 100 -20 l60 -26 l-10 30 l34 14 l-44 14 q-60 60 -130 14 q-40 44 -96 0 q-40 -40 -94 -6Z"/><path d="M-60 -6 q-10 -110 110 -130 q-40 50 -10 110Z" fill="${PAPER}"/><path d="M110 -10 l-4 -16 M180 -6 l40 -6" fill="none"/></g>` + Array.from({ length: 5 }, (_, i) => `<path d="M${x + (flip ? -1 : 1) * (150 + i * 16) * s} ${y - 6 * s + (i - 2) * 9} l${(flip ? -1 : 1) * 60} ${(i - 2) * 6}" stroke="${INK}" stroke-width="3"/>`).join('');
    b += dragon(520, 260, 1.05, false) + dragon(1080, 310, .9, true) + `<path d="M820 70 l-30 110 l44 -10 l-40 130" stroke="${INK}" stroke-width="6" fill="none"/>`;
    b += sea(700, { n: 20 }) + `<path d="M60 944 L60 760 Q300 640 620 700 Q860 740 940 944Z" fill="${PAPER}" stroke="${INK}" stroke-width="5"/><path d="M60 944 L60 820 Q300 720 600 770 Q800 800 860 944Z" fill="url(#${hz})" opacity=".5"/>` + church(330, 720, 1.05, INK, PAPER) + fig(6, 470, 800, 34, 1.3, INK);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(520, 250, '"Fiery dragons flying in the air", in the words of the chronicle'), hs(820, 190, 'Whirlwinds and sheets of lightning over Northumbria'), hs(330, 650, 'Lindisfarne, raided later the same year')], cap: 'Dragons and lightning in the sky above a church on the Northumbrian coast.' };
  },
  agobard() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 2.2, angle: 35 }), F = woodcut(defs, { tint: [[800, 240, 300, '#6f8fb0', .35]] }); let b = F.open;
    const cloud = (x, y, w) => `<path d="M${x - w / 2} ${y} q${w * .1} -50 ${w * .26} -24 q${w * .1} -60 ${w * .26} -20 q${w * .14} -50 ${w * .26} 0 q${w * .12} -20 ${w * .22} 44Z" fill="${PAPER}" stroke="${INK}" stroke-width="5"/>`;
    b += cloud(800, 380, 760) + sailship(800, 300, 1.35) + cloud(330, 240, 320) + cloud(1300, 260, 300) + Array.from({ length: 40 }, (_, i) => `<path d="M${420 + (i * 37) % 760} ${420 + (i * 53) % 150} l-10 26" stroke="${INK}" stroke-width="3"/>`).join('');
    b += land(680, { hz }) + sil.roofs(71, 760, 0, INK, { w: 60 }).split('<path').slice(0, 7).join('<path') + fig(9, 520, 880, 34, 1.5, INK, { spear: true }) + fig(4, 900, 880, 30, 1.5, '#8e2a1a') + `<path d="M890 850 h110" stroke="${INK}" stroke-width="4" stroke-dasharray="8 6"/>` + `<g transform="translate(1100 884) scale(1.7)" fill="${INK}"><circle cx="0" cy="-58" r="7"/><path d="M-9 -50 H9 L12 0 H-12Z"/><path d="M0 -66 l-6 -14 h12Z"/><rect x="14" y="-70" width="3" height="70"/><path d="M10 -70 q6 -10 12 0" fill="none" stroke="${INK}" stroke-width="2"/></g>`;
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(800, 300, 'A ship in the clouds from "Magonia": the belief Agobard set out to refute'), hs(960, 860, 'Four captives, three men and a woman, shown in chains'), hs(1100, 800, 'The bishop, who argued until the crowd let them go')], cap: 'A crowd, four chained captives and a bishop, beneath a ship riding the storm clouds.' };
  },
  byland() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 2.2, angle: -35 }), F = woodcut(defs, { tint: [[820, 250, 200, '#9fb3c8', .4]] }); let b = F.open;
    b += `<ellipse cx="820" cy="250" rx="170" ry="52" fill="#e9eef2" stroke="${INK}" stroke-width="6"/><ellipse cx="820" cy="240" rx="120" ry="22" fill="none" stroke="${INK}" stroke-width="3"/>` + rays(820, 250, 190, 230, 16, INK, 3, 18);
    b += land(660, { hz }) + `<g fill="${PAPER}" stroke="${INK}" stroke-width="6"><path d="M420 700 V470 L520 380 L620 470 V700Z"/><circle cx="520" cy="500" r="44"/><path d="M620 700 V560 H900 V700Z"/>${[660, 730, 800].map(x => `<path d="M${x} 700 V610 q24 -30 48 0 V700Z"/>`).join('')}</g>` + rays(520, 500, 0, 44, 8, INK, 3) + fig(7, 980, 850, 44, 1.6, INK);
    const lab = "ARTIST'S RENDERING — of a 1953 HOAX. No medieval manuscript exists";
    return { svg: svgDoc(defs, b + F.close.replace(label({ band: 'rgba(27,19,11,.82)' }), label({ text: lab, band: 'rgba(27,19,11,.82)' }))), hotspots: [hs(820, 250, 'The "large round silver thing" of the story. It was written in 1953'), hs(1100, 820, 'The monks of the tale. No abbey record mentions any of this')], cap: 'The silver disc over a Yorkshire abbey, as the 1953 hoax letter told it.', lab };
  },
  columbus() {
    const defs = [], F = woodcut(defs, { skyH: 520, gap: 5, tint: [[1250, 470, 90, '#f0a030', .7]] }); let b = F.open;
    b += stars(81, 60, { maxY: 480, color: PAPER, min: 2, max: 4, op: [.9, 1] }).replace(/<circle/g, `<circle stroke="${INK}" stroke-width="1.5"`);
    b += `<circle cx="1250" cy="470" r="13" fill="#fff1c0" stroke="${INK}" stroke-width="4"/>` + rays(1250, 470, 22, 40, 10, INK, 3, 10) + `<path d="M1250 520 v20 M1250 420 v-20" stroke="${INK}" stroke-width="3" stroke-dasharray="5 6"/>`;
    b += sea(580, { n: 34, seed: 9 }) + sailship(520, 700, 1.9) + sailship(210, 640, .8) + sailship(900, 630, .7) + `<circle cx="672" cy="652" r="9" fill="${INK}"/><path d="M664 662 h16 l2 30 h-20Z" fill="${INK}"/>`;
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(1250, 470, 'A small light that rose and fell, like a candle being lifted'), hs(672, 660, 'Columbus on the sterncastle, at ten at night'), hs(210, 600, 'Land was sighted four hours later, at two in the morning')], cap: 'Three ships at night, and one small light rising and falling on the horizon.' };
  },
  robozero() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 2.2, angle: -35 }), F = woodcut(defs, { tint: [[860, 300, 260, '#e0562a', .5], [860, 760, 200, '#f0a030', .3]] }); let b = F.open;
    b += `<circle cx="860" cy="300" r="120" fill="#f6b25a" stroke="${INK}" stroke-width="6"/>` + rays(860, 300, 134, 190, 26, INK, 4, 30) + beam(800, 400, 640, 640, 40, '#f6d79a', .55) + beam(920, 400, 1060, 640, 40, '#f6d79a', .55) + `<path d="M800 400 L600 640 M800 400 L680 640 M920 400 L1020 640 M920 400 L1100 640" stroke="${INK}" stroke-width="3"/>`;
    b += sea(640, { n: 22, seed: 12 }) + `<path d="M60 944 L60 700 Q200 640 420 690 Q520 720 560 944Z" fill="${PAPER}" stroke="${INK}" stroke-width="5"/><path d="M60 944 L60 760 Q200 710 400 750 Q480 780 500 944Z" fill="url(#${hz})" opacity=".5"/>`;
    b += `<g fill="${PAPER}" stroke="${INK}" stroke-width="5"><rect x="150" y="610" width="130" height="90"/><path d="M140 610 L215 560 L290 610Z"/><rect x="200" y="520" width="30" height="50"/><path d="M196 520 q19 -50 38 0Z"/><path d="M215 470 v-30 M203 452 h24"/></g>` + fig(8, 300, 790, 28, 1.3, INK) + sil.rowboat(1180, 800, 1.3, INK);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(860, 300, 'A great fire over the lake, out of a clear sky at midday'), hs(860, 560, 'Two beams of flame ran out in front of it'), hs(1180, 800, 'Fishermen on the lake said the heat scorched them'), hs(215, 620, 'The congregation came out of the church to watch')], cap: 'A great fire with two beams over a lake, a church on the shore and a boat on the water.' };
  },
  cavallo() {
    const defs = [], F = woodcut(defs, { skyH: 600, gap: 5, tint: [[1000, 240, 200, '#8fb0c8', .5]] }); let b = F.open;
    b += stars(91, 50, { maxY: 520, color: PAPER, min: 2, max: 3.6, op: [.9, 1] }) + bolide(1040, 240, 46, 560, -.12, INK, '#eaf2f6', 3);
    b += land(700) + `<g fill="${PAPER}" stroke="${INK}" stroke-width="6"><rect x="150" y="600" width="520" height="130"/>${Array.from({ length: 11 }, (_, i) => `<rect x="${154 + i * 47}" y="578" width="26" height="24"/>`).join('')}<rect x="330" y="470" width="150" height="260"/>${Array.from({ length: 4 }, (_, i) => `<rect x="${334 + i * 39}" y="450" width="22" height="22"/>`).join('')}</g><path d="M405 450 v-70 l50 14 l-50 14" stroke="${INK}" stroke-width="5" fill="${INK}"/>` + `<rect x="700" y="760" width="760" height="14" fill="${INK}"/>` + fig(6, 800, 756, 50, 1.9, INK);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(1040, 240, 'A roundish luminous body, about half the apparent width of the Moon'), hs(700, 290, 'It broke into several smaller bodies, each with a tail'), hs(920, 720, 'The party on the castle terrace. A rumble arrived about ten minutes later')], cap: 'A brilliant fireball breaking into pieces above a castle terrace and its watchers.' };
  },
  denison() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 1.8, angle: -35, color: NAVY }), F = press(defs); let b = F.open;
    b += `<ellipse cx="900" cy="240" rx="96" ry="34" fill="${NAVY}"/>` + `<path d="M1020 250 q140 20 300 -40" stroke="${NAVY}" stroke-width="3" stroke-dasharray="12 10" fill="none"/>`;
    b += land(720, { fill: NEWS, ink: NAVY, hz }) + pines(101, 700, 5, NAVY, 90, 150, 1150, 1450) + sil.figure(520, 850, 2.6, NAVY) + `<path d="M534 760 L600 690" stroke="${NAVY}" stroke-width="6" stroke-linecap="round"/>` + `<g transform="translate(600 860) scale(1.5)" fill="${NAVY}"><path d="M-30 -22 q10 -16 34 -12 l22 -12 l6 8 l-10 10 l-4 28 h-7 l-2 -18 h-24 l-2 18 h-7Z"/></g>`;
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(900, 240, 'A dark object, "about the size of a large saucer" when overhead'), hs(520, 780, 'John Martin, out hunting on a January morning')], cap: 'A hunter and his dog, looking up at a dark object high overhead.' };
  },
  maunder() {
    const defs = [], F = press(defs, { night: true }); let b = F.open;
    const g = id('m'); defs.push(linear(g, [[0, '#cfe8b0', 0], [.5, '#e6f5c8', 1], [1, '#cfe8b0', 0]], { x1: 0, y1: 0, x2: 1, y2: 0 }));
    b += `<path d="M150 560 Q800 -40 1450 560" stroke="${NEWS}" stroke-width="3" stroke-dasharray="6 14" fill="none" opacity=".7"/>` + `<g transform="translate(800 262) rotate(-2)"><ellipse rx="330" ry="46" fill="#dff0c0" stroke="${NAVY}" stroke-width="5"/><ellipse rx="230" ry="20" fill="#f4fbe2"/></g>` + `<path d="M1200 430 a44 44 0 1 0 30 76 a36 36 0 1 1 -30 -76Z" fill="${NEWS}" stroke="${NAVY}" stroke-width="3"/>`;
    b += `<rect x="70" y="690" width="${W - 140}" height="254" fill="${NEWS}"/><path d="M70 690 H${W - 70}" stroke="${NAVY}" stroke-width="5"/>` + `<g fill="${NEWS}" stroke="${NAVY}" stroke-width="6"><rect x="560" y="640" width="480" height="304"/><path d="M660 640 a140 140 0 0 1 280 0Z"/><path d="M800 500 V640" stroke-width="16"/><rect x="590" y="720" width="60" height="90"/><rect x="950" y="720" width="60" height="90"/></g>` + sil.roofs(111, 944, 0, NAVY, { w: 80 }) + sil.figure(1090, 690, 1.6, NAVY);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(800, 262, 'A greenish "torpedo" of light, crossing the sky in about two minutes'), hs(1215, 468, 'It passed above the Moon'), hs(800, 600, 'The Royal Observatory, Greenwich, where Maunder watched from the roof')], cap: 'A long spindle of pale light crossing the night sky above an observatory dome.' };
  },
  hamilton() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 1.8, angle: -35, color: NAVY }), F = press(defs, { night: true }); let b = F.open;
    b += beam(800, 330, 760, 760, 90, '#fff3c0', .55) + cigar(800, 250, 1.5, NAVY, NEWS) + `<path d="M800 392 L770 760" stroke="#b02a1a" stroke-width="6"/>` + cow(770, 800, 2.2, NAVY);
    b += `<rect x="70" y="690" width="${W - 140}" height="254" fill="${NEWS}"/><path d="M70 690 H${W - 70}" stroke="${NAVY}" stroke-width="5"/><rect x="70" y="780" width="${W - 140}" height="164" fill="url(#${hz})" opacity=".5"/>` + cow(770, 800, 2.2, NAVY) + cow(1000, 850, 1.8, NAVY) + barn(300, 760, 1.5, NAVY, NEWS) + fig(3, 1200, 860, 44, 2, NAVY) + Array.from({ length: 16 }, (_, i) => `<path d="M${560 + i * 40} 830 v-46 M${560 + i * 40} 800 h40" stroke="${NAVY}" stroke-width="4"/>`).join('');
    const lab = "ARTIST'S RENDERING — of an 1897 TALL TALE, later admitted to be a hoax";
    return { svg: svgDoc(defs, b + F.close.replace(label({ band: 'rgba(22,32,46,.86)' }), label({ text: lab, band: 'rgba(22,32,46,.86)' }))), hotspots: [hs(800, 250, 'The 300-foot "airship" of Hamilton\'s story'), hs(770, 600, 'A red cable around a heifer: the detail that made the story famous'), hs(1240, 840, 'Hamilton, his son and a hired man, in the telling')], cap: 'The airship and the roped heifer of the 1897 Kansas story, which was a hoax.', lab };
  },
  supply() {
    const defs = [], F = press(defs, { skyH: 560 }); let b = F.open;
    const cl = (x, y, w) => `<path d="M${x - w / 2} ${y} q${w * .1} -40 ${w * .26} -18 q${w * .1} -46 ${w * .26} -14 q${w * .14} -40 ${w * .26} 0 q${w * .12} -14 ${w * .22} 32Z" fill="${NEWS}" stroke="${NAVY}" stroke-width="4"/>`;
    b += cl(420, 250, 520) + cl(1150, 220, 600) + cl(800, 300, 420);
    for (const [x, y, rx, ry] of [[1020, 400, 78, 56], [860, 450, 42, 42], [740, 486, 28, 28]]) b += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#d8412a" stroke="${NAVY}" stroke-width="5"/>`;
    b += `<path d="M700 500 L1180 330" stroke="${NAVY}" stroke-width="3" stroke-dasharray="10 10"/><path d="M1180 330 l-26 -4 l12 22Z" fill="${NAVY}"/>` + sea(630, { fill: NEWS, ink: NAVY, n: 30, seed: 14 }) + steamer(430, 730, 1.5);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(1020, 400, 'The largest: egg-shaped, with an apparent area of about six suns'), hs(800, 468, 'Two smaller round ones behind it, in echelon, bright red'), hs(1150, 240, 'They rose and passed above the broken clouds'), hs(430, 700, 'USS Supply, 28 February 1904')], cap: 'Three red bodies in echelon, climbing past the clouds ahead of a steamship.' };
  },
  egryn() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 1.8, angle: -35, color: NAVY }), F = press(defs, { night: true }); let b = F.open;
    for (const [x, y, r] of [[560, 300, 30], [700, 380, 20], [470, 420, 16], [1180, 260, 24]]) b += glow(defs, x, y, r * 5, '#ffe9a0', { k: .9 }) + `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d0" stroke="${NAVY}" stroke-width="4"/>` + rays(x, y, r + 8, r + 30, 12, NEWS, 3, 10);
    b += `<path d="M70 944 L70 620 Q300 470 620 560 Q900 640 1100 540 Q1320 440 ${W - 70} 560 L${W - 70} 944Z" fill="${NAVY}"/><path d="M70 944 L70 760 Q500 700 900 760 Q1300 800 ${W - 70} 740 L${W - 70} 944Z" fill="${NEWS}" stroke="${NAVY}" stroke-width="5"/><path d="M70 944 L70 830 Q500 780 900 830 Q1300 860 ${W - 70} 810 L${W - 70} 944Z" fill="url(#${hz})" opacity=".5"/>`;
    b += `<g fill="${NEWS}" stroke="${NAVY}" stroke-width="6"><rect x="520" y="640" width="220" height="150"/><path d="M506 640 L630 560 L754 640Z"/><path d="M606 790 v-70 q24 -30 48 0 v70Z" fill="${NAVY}"/><rect x="546" y="676" width="34" height="56" fill="#fff0b0"/><rect x="680" y="676" width="34" height="56" fill="#fff0b0"/></g>` + fig(5, 900, 850, 50, 1.8, NAVY);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(560, 300, 'Lights reported over the chapel and along the hillside'), hs(630, 700, 'Egryn chapel, where Mary Jones preached'), hs(1000, 830, 'Reporters from London came to stand in the road and watch')], cap: 'Lights above a small chapel at night, with watchers in the road.' };
  },
  tunguska() {
    const defs = [], F = press(defs, { skyH: 560 }); let b = F.open;
    b += bolide(960, 250, 60, 620, -.3, NAVY, '#f4b860', 0) + rays(960, 250, 120, 260, 30, NAVY, 2, 60);
    b += `<rect x="70" y="620" width="${W - 140}" height="324" fill="${NEWS}"/><path d="M70 620 H${W - 70}" stroke="${NAVY}" stroke-width="5"/>`;
    const r = rng(121); for (let i = 0; i < 150; i++) { const x = 100 + r() * (W - 200), y = 650 + r() * 280, a = Math.atan2(y - 520, x - 900), l = 50 + r() * 60; b += `<path d="M${x | 0} ${y | 0} l${(Math.cos(a) * l) | 0} ${(Math.sin(a) * l * .5) | 0}" stroke="${NAVY}" stroke-width="${2.5 + r() * 2}" stroke-linecap="round"/>`; }
    b += pines(122, 700, 7, NAVY, 60, 110, 820, 1000);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(960, 250, 'A body that exploded in the air. It left no crater'), hs(500, 820, 'Trees felled outward, pointing away from the blast'), hs(910, 660, 'Near the centre, trees were left standing, stripped of branches')], cap: 'A fireball bursting above a forest whose trees lie flattened outward from one point.' };
  },
  kettle() {
    const defs = [], F = press(defs, { night: true }); let b = F.open;
    b += stars(131, 40, { maxY: 560, color: NEWS, min: 1.6, max: 3, op: [.8, 1] }) + beam(660, 300, 520, 700, 70, '#fff3c0', .5) + `<g transform="translate(880 260)"><ellipse rx="250" ry="52" fill="${NAVY}" stroke="${NEWS}" stroke-width="4"/></g>` + glow(defs, 660, 300, 70, '#fff3c0') + `<circle cx="660" cy="300" r="14" fill="#fffbe0"/>`;
    b += `<rect x="70" y="760" width="${W - 140}" height="184" fill="${NEWS}"/>` + sil.roofs(132, 780, 0, NAVY, { w: 120 }) + `<rect x="70" y="780" width="${W - 140}" height="164" fill="${NEWS}"/><path d="M70 780 H${W - 70}" stroke="${NAVY}" stroke-width="5"/>` + `<g fill="${NAVY}"><rect x="1180" y="560" width="10" height="240"/><path d="M1160 560 h50 l-8 -40 h-34Z"/></g>` + glow(defs, 1185, 540, 60, '#ffe9a0', { k: .7 }) + `<g transform="translate(420 900) scale(2.4)" fill="${NAVY}"><circle cx="0" cy="-58" r="7"/><path d="M-8 -66 q8 -14 16 0Z"/><path d="M-8 -50 H8 L10 -8 H-10Z"/><path d="M-8 -8 L-8 0 H-1 L0 -8 L1 0 H8 L8 -8Z"/></g>`;
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(880, 260, 'A dark, oblong body, heard before it was seen'), hs(660, 300, 'A powerful light'), hs(420, 800, 'Police Constable Kettle, on his beat at about five in the morning')], cap: 'A dark oblong body with a bright light above sleeping rooftops, and a constable looking up.' };
  },
  nz1909() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 1.8, angle: -35, color: NAVY }), F = press(defs); let b = F.open;
    b += cigar(860, 250, 1.05, NAVY, NEWS, -6) + `<path d="M1100 240 q160 -60 320 -20" stroke="${NAVY}" stroke-width="3" stroke-dasharray="12 10" fill="none"/>`;
    b += `<path d="M70 640 L70 520 L300 400 L460 500 L700 380 L900 520 L1150 420 L${W - 70} 540 V640Z" fill="${NEWS}" stroke="${NAVY}" stroke-width="5"/><path d="M300 400 L340 470 L280 500 M700 380 L740 470 L690 520 M1150 420 L1190 500" stroke="${NAVY}" stroke-width="3" fill="none"/>` + land(700, { fill: NEWS, ink: NAVY, hz });
    b += `<g fill="${NEWS}" stroke="${NAVY}" stroke-width="6"><rect x="250" y="640" width="300" height="130"/><path d="M236 640 L400 570 L564 640Z"/><rect x="380" y="530" width="40" height="50"/><rect x="290" y="680" width="50" height="60"/><rect x="460" y="680" width="50" height="60"/></g>` + fig(12, 640, 860, 46, 1.25, NAVY) + sil.figure(1230, 856, 2, NAVY);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(860, 250, 'Boat-shaped, the children said. They drew it afterwards'), hs(900, 480, 'It came from the direction of the Blue Mountains and went back that way'), hs(880, 840, 'The pupils of Kelso school, at noon')], cap: 'A boat-shaped airship above a country school, with the pupils outside looking up.' };
  },
  procession() {
    const defs = [], F = press(defs, { night: true }); let b = F.open;
    b += stars(141, 50, { maxY: 600, color: NEWS, min: 1.6, max: 3, op: [.8, 1] });
    for (let i = 0; i < 11; i++) { const x = 1380 - i * 112, y = 230 + i * 14 + (i % 2) * 22, r = 22 - (i % 3) * 5; b += `<path d="M${x} ${y} L${x - 150} ${y + 14}" stroke="#f6c070" stroke-width="${r * .9}" stroke-linecap="round" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffe2a0" stroke="${NAVY}" stroke-width="4"/>`; }
    b += `<rect x="70" y="760" width="${W - 140}" height="184" fill="${NEWS}"/>` + sil.roofs(142, 780, 0, NAVY, { w: 110 }) + `<rect x="70" y="780" width="${W - 140}" height="164" fill="${NEWS}"/><path d="M70 780 H${W - 70}" stroke="${NAVY}" stroke-width="5"/>` + church(1250, 780, 1.1, NAVY, NEWS) + fig(8, 380, 900, 60, 2, NAVY);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(1380, 240, 'Fireballs in a line, slow and level, group after group'), hs(600, 340, 'Each followed the same track. The procession took minutes to pass'), hs(600, 880, 'It was seen from Canada to ships off Brazil')], cap: 'A long, level line of slow fireballs crossing the night sky over a town.' };
  },
  fatima() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 1.8, angle: -35, color: NAVY }), F = press(defs); let b = F.open;
    const cl = (x, y, w) => `<path d="M${x - w / 2} ${y} q${w * .1} -40 ${w * .26} -18 q${w * .1} -46 ${w * .26} -14 q${w * .14} -40 ${w * .26} 0 q${w * .12} -14 ${w * .22} 32Z" fill="${NEWS}" stroke="${NAVY}" stroke-width="4"/>`;
    b += glow(defs, 800, 280, 260, '#ffd98a', { k: .7 }) + `<circle cx="800" cy="280" r="84" fill="#e9eef2" stroke="${NAVY}" stroke-width="6"/>`;
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; b += `<path d="M${800 + Math.cos(a) * 100} ${280 + Math.sin(a) * 100} Q${800 + Math.cos(a + .5) * 170} ${280 + Math.sin(a + .5) * 170} ${800 + Math.cos(a + .8) * 230} ${280 + Math.sin(a + .8) * 230}" stroke="${['#d8412a', '#e0a020', '#3a6fb0'][i % 3]}" stroke-width="7" fill="none" stroke-linecap="round"/>`; }
    b += cl(330, 330, 420) + cl(1290, 360, 440) + land(700, { fill: NEWS, ink: NAVY, hz });
    const r = rng(151); for (let i = 0; i < 90; i++) { const x = 110 + r() * (W - 220), y = 760 + r() * 170; b += sil.figure(x, y, .9 + (y - 760) / 170 * 1.1, NAVY) + (i % 4 === 0 ? `<path d="M${x - 16} ${y - 74} q16 -22 32 0Z M${x} ${y - 74} v40" fill="${NAVY}" stroke="${NAVY}" stroke-width="2"/>` : ''); }
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(800, 280, 'Many said the Sun turned like a wheel and threw off colours'), hs(800, 860, 'A crowd of tens of thousands, soaked by the morning rain'), hs(330, 320, 'The clouds had just parted')], cap: 'A pale Sun throwing off spirals of colour above a vast crowd with umbrellas.' };
  },
  roerich() {
    const defs = [], hz = hatch(defs, { gap: 7, w: 1.8, angle: -35, color: NAVY }), F = press(defs, { skyH: 600 }); let b = F.open;
    b += `<g transform="translate(900 220) rotate(-14)"><ellipse rx="92" ry="44" fill="#eef2f4" stroke="${NAVY}" stroke-width="5"/><path d="M-70 -18 Q0 -44 70 -18" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/></g>` + `<path d="M900 80 L900 180 M940 300 Q900 380 780 440" stroke="${NAVY}" stroke-width="3" stroke-dasharray="12 10" fill="none"/>` + `<path d="M520 400 q30 -24 60 -4 q24 -22 56 2 q-30 -6 -56 12 q-28 -16 -60 -10Z" fill="${NAVY}"/>`;
    b += `<path d="M70 700 L70 560 L260 430 L380 520 L560 380 L760 540 L980 400 L1180 520 L1360 440 L${W - 70} 560 V700Z" fill="${NEWS}" stroke="${NAVY}" stroke-width="5"/><path d="M560 380 L600 450 L540 480 L580 520 M980 400 L1020 470 L960 500 M260 430 L290 480" stroke="${NAVY}" stroke-width="3" fill="none"/>` + land(720, { fill: NEWS, ink: NAVY, hz });
    b += [[420, 820], [560, 840], [300, 850]].map(([x, y]) => `<path d="M${x - 60} ${y} L${x} ${y - 80} L${x + 60} ${y}Z" fill="${NEWS}" stroke="${NAVY}" stroke-width="5"/><path d="M${x} ${y - 80} V${y}" stroke="${NAVY}" stroke-width="3"/>`).join('') + fig(7, 760, 860, 48, 1.8, NAVY) + cow(1240, 870, 1.6, NAVY) + cow(1340, 880, 1.6, NAVY);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(900, 220, '"An oval form with shiny surface", bright on the side facing the Sun'), hs(578, 400, 'They had first been watching a large black eagle'), hs(900, 840, 'Seven members of the caravan watched. Some used field glasses')], cap: 'A shining oval high above a caravan camp in the mountains of Central Asia.' };
  },
  ghostfliers() {
    const defs = [], F = press(defs, { night: true }); let b = F.open;
    const r = rng(161); for (let i = 0; i < 220; i++) b += `<circle cx="${(80 + r() * (W - 160)) | 0}" cy="${(80 + r() * 600) | 0}" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="${NEWS}" opacity="${(.5 + r() * .5).toFixed(2)}"/>`;
    b += beam(760, 300, 620, 720, 80, '#fff3c0', .45) + `<g transform="translate(800 280) rotate(-6) scale(1.5)" fill="#9aa3ad" stroke="${NEWS}" stroke-width="2"><path d="M-110 0 Q-100 -12 -40 -12 L70 -8 Q104 -6 112 0 Q104 6 70 8 L-40 12 Q-100 12 -110 0Z"/><path d="M-30 -8 L20 -8 L-10 -110 L-36 -110Z"/><path d="M-30 8 L20 8 L-10 110 L-36 110Z"/><path d="M80 -6 L104 -40 L112 -40 L104 -4Z M80 6 L104 40 L112 40 L104 4Z"/><ellipse cx="-70" cy="0" rx="10" ry="34"/></g>`;
    b += `<path d="M70 944 L70 700 Q400 640 800 690 Q1200 740 ${W - 70} 680 L${W - 70} 944Z" fill="${NEWS}" stroke="${NAVY}" stroke-width="5"/>` + pines(162, 720, 16, NAVY, 90, 190) + `<g fill="${NEWS}" stroke="${NAVY}" stroke-width="5"><rect x="1080" y="800" width="120" height="70"/><path d="M1070 800 L1140 756 L1210 800Z"/><rect x="1100" y="822" width="24" height="26" fill="#fff0b0"/></g>` + fig(2, 960, 890, 40, 1.8, NAVY);
    return { svg: svgDoc(defs, b + F.close), hotspots: [hs(800, 280, 'A grey aircraft with no markings, flying in a snowstorm'), hs(650, 600, 'Witnesses reported searchlights sweeping the ground'), hs(1140, 820, 'Remote northern districts, far from any airfield')], cap: 'An unmarked grey aircraft with a searchlight, flying through snow over a northern forest.' };
  }
};
