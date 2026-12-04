// Atlas World: original artist's renderings for research records that have no free-licensed image.
// Each scene is composed from the Long Watch art kit (tools/lw-art/kit.mjs) out of a small spec in art-specs.mjs:
// a sky, a ground and a handful of drawn items, showing only what the record's sources describe.
// Every picture carries the permanent "ARTIST'S RENDERING" label. Nothing here imitates a photograph, and no
// real person's likeness is drawn (figures are plain silhouettes).
// Run from the repo root:  node tools/world/art.mjs [id ...]   then   python3 tools/world/art-raster.py
import fs from 'node:fs';
import { W, H, rng, id, ridge, stars, radial, linear, glow, sil, blurFilter, vignette, label, svgDoc } from '../lw-art/kit.mjs';
import { SPECS } from './art-specs.mjs';
const f = n => +n.toFixed(1);
const SKY = {
  night: [[0, '#040814'], [.55, '#0b1a33'], [1, '#18304a']], dusk: [[0, '#141433'], [.45, '#5a2f55'], [.78, '#c8603c'], [1, '#f2a85c']],
  dawn: [[0, '#16233f'], [.5, '#4d5f86'], [.8, '#d98f6a'], [1, '#f6cf94']], day: [[0, '#3f7fb8'], [.7, '#9cc4de'], [1, '#dcebf0']],
  haze: [[0, '#6f8fa6'], [.7, '#c2cfc9'], [1, '#e6dcc2']], indoor: [[0, '#1a140e'], [1, '#2c2015']]
};
const INK = { night: '#03060c', dusk: '#150a14', dawn: '#101624', day: '#1d2a22', haze: '#27322c', indoor: '#0c0805' };
const acacia = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><path d="M-4 0 L-2 -70 L-40 -96 L-36 -100 L0 -80 L34 -104 L38 -100 L4 -70 L5 0Z"/><ellipse cx="0" cy="-108" rx="92" ry="18"/><ellipse cx="-46" cy="-100" rx="44" ry="12"/><ellipse cx="50" cy="-102" rx="48" ry="12"/></g>`;
const palm = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><path d="M-5 0 Q6 -90 -2 -180 L6 -180 Q16 -90 6 0Z"/>${[-150, -110, -70, -30, 10, 50].map(a => `<path transform="translate(2 -180) rotate(${a})" d="M0 0 Q50 -22 104 4 Q50 -6 0 8Z"/>`).join('')}</g>`;
const hut = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><rect x="-44" y="-46" width="88" height="46"/><path d="M-62 -42 L0 -104 L62 -42Z"/></g>`;
const headframe = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${fill}" stroke-width="9" stroke-linejoin="round"><path d="M-50 0 L-18 -190 L18 -190 L50 0 M-40 -60 H40 M-30 -120 H30 M-44 -30 L36 -90 M44 -30 L-36 -90 M18 -190 L150 0"/><circle cx="0" cy="-204" r="20"/></g>`;
const heli = (x, y, s, fill, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" fill="${fill}"><path d="M-70 0 Q-74 -34 -30 -38 L30 -38 Q64 -34 70 -6 L190 -16 L196 -52 L206 -52 L204 -4 L70 12 Q40 30 -30 28 Q-70 26 -70 0Z"/><rect x="-6" y="-56" width="12" height="20"/><rect x="-170" y="-62" width="340" height="6" rx="3"/><path d="M-50 46 H50 M-30 28 V46 M30 28 V46" stroke="${fill}" stroke-width="6" fill="none"/></g>`;
const ITEMS = {
  // objects in the sky
  disc: (d, o, x, y, s = 1, c = {}) => (c.glow ? glow(d, x, y, 190 * s, c.glow, { k: .7 }) : '') + sil.lens(x, y, 300 * s, 78 * s, { fill: c.fill || '#b9c4cc', rim: c.rim || '#fff', dome: c.dome !== false, lights: c.lights || null }),
  orb: (d, o, x, y, s = 1, c = {}) => glow(d, x, y, 150 * s, c.color || '#fff2c2', { core: c.core || '#fff' }),
  ball: (d, o, x, y, s = 1, c = {}) => sil.egg(x, y, 210 * s, (c.h || 110) * s, c.fill || '#c9d2d8') + (c.bands ? [-.25, .05, .3].map(t => `<rect x="${f(x + t * 210 * s)}" y="${f(y - 46 * s)}" width="${f(14 * s)}" height="${f(92 * s)}" fill="#1c232b" opacity=".75"/>`).join('') : ''),
  cone: (d, o, x, y, s = 1, c = {}) => glow(d, x, y, 170 * s, c.glow || '#ffd9a0', { k: .6 }) + `<path d="M${x - 60 * s} ${y} Q${x - 62 * s} ${y + 60 * s} ${x} ${y + 64 * s} Q${x + 62 * s} ${y + 60 * s} ${x + 60 * s} ${y} L${x} ${y - 96 * s}Z" fill="${c.fill || '#f4ead2'}"/>`,
  streak: (d, o, x, y, s = 1, c = {}) => { const r = rng(c.seed || 5), g = id('k'); d.push(linear(g, [[0, c.color || '#ffd9a0', 0], [1, '#fff', 1]], { x1: 0, y1: 0, x2: 1, y2: 0 })); let b = `<g transform="translate(${x} ${y}) rotate(${c.rot || 12}) scale(${s})"><rect x="-620" y="-5" width="620" height="10" rx="5" fill="url(#${g})"/>`; for (let i = 0; i < (c.n || 9); i++) { const px = -r() * 520, py = (r() - .5) * 70; b += `<rect x="${f(px - 90)}" y="${f(py - 2)}" width="90" height="4" rx="2" fill="url(#${g})" opacity=".8"/>` + glow(d, px, py, 16 + r() * 16, c.color || '#ffb46a'); } return b + glow(d, 0, 0, 60, c.color || '#ffd9a0') + '</g>'; },
  fireball: (d, o, x, y, s = 1, c = {}) => glow(d, x, y, 320 * s, c.color || '#ffcf7a', { k: .9 }) + glow(d, x, y, 120 * s, '#fff') + `<path d="M${x} ${y} L${x - 520 * s} ${y - 300 * s}" stroke="#ffe7b8" stroke-width="${7 * s}" stroke-linecap="round" opacity=".55"/>`,
  star: (d, o, x, y, s = 1, c = {}) => glow(d, x, y, 60 * s, c.color || '#cfe4ff') + `<path d="M${x - 90 * s} ${y} H${x + 90 * s} M${x} ${y - 90 * s} V${y + 90 * s}" stroke="#dbe9ff" stroke-width="2" opacity=".7"/>` + (c.companion ? `<circle cx="${x + 46 * s}" cy="${y - 20 * s}" r="${4 * s}" fill="#dbe9ff" opacity=".8"/><ellipse cx="${x}" cy="${y}" rx="${52 * s}" ry="${30 * s}" fill="none" stroke="#dbe9ff" stroke-width="1.5" stroke-dasharray="6 8" opacity=".6" transform="rotate(-24 ${x} ${y})"/>` : ''),
  beam: (d, o, x, y, s = 1, c = {}) => `<path d="M${x - 20 * s} ${y} L${x - 110 * s} ${c.to || H * .78} H${x + 110 * s} L${x + 20 * s} ${y}Z" fill="${c.color || '#fff6c8'}" opacity=".22"/>`,
  ladder: (d, o, x, y, s = 1) => `<g stroke="#e9eef2" stroke-width="${5 * s}" fill="none"><path d="M${x - 16 * s} ${y} v${90 * s} M${x + 16 * s} ${y} v${90 * s} M${x - 16 * s} ${y + 22 * s} h${32 * s} M${x - 16 * s} ${y + 50 * s} h${32 * s} M${x - 16 * s} ${y + 78 * s} h${32 * s}"/></g>`,
  // aircraft
  jet: (d, o, x, y, s = 1, c = {}) => sil.jet(x, y, s, c.fill || o.ink, c.rot || 0), airliner: (d, o, x, y, s = 1, c = {}) => sil.airliner(x, y, s, c.fill || o.ink, c.rot || 0),
  twinprop: (d, o, x, y, s = 1, c = {}) => sil.twinProp(x, y, s, c.fill || o.ink, c.rot || 0), prop: (d, o, x, y, s = 1, c = {}) => sil.cessna(x, y, s, c.fill || o.ink, c.rot || 0),
  heli: (d, o, x, y, s = 1, c = {}) => heli(x, y, s, c.fill || o.ink, c.flip),
  cockpit: (d, o) => `<path d="M0 ${H} V${H * .52} Q${W * .5} ${H * .38} ${W} ${H * .52} V${H} Z M${W * .06} ${H * .9} V${H * .6} Q${W * .28} ${H * .5} ${W * .47} ${H * .49} V${H * .9}Z M${W * .53} ${H * .9} V${H * .49} Q${W * .72} ${H * .5} ${W * .94} ${H * .6} V${H * .9}Z" fill="#05070a" fill-rule="evenodd"/><rect x="0" y="${H * .88}" width="${W}" height="${H * .12}" fill="#05070a"/>` + [.2, .3, .4, .6, .7, .8].map(t => `<circle cx="${W * t}" cy="${H * .94}" r="9" fill="${t > .5 ? '#7dffc8' : '#ffb066'}" opacity=".7"/>`).join(''),
  // things on the ground
  people: (d, o, x, y, s = 1, c = {}) => Array.from({ length: c.n || 4 }, (_, i) => sil.figure(x + i * (c.gap || 44) * s, y + (i % 2) * 6, 1.6 * s, c.fill || o.ink)).join(''),
  small: (d, o, x, y, s = 1, c = {}) => Array.from({ length: c.n || 3 }, (_, i) => sil.figure(x + i * 40 * s, y, .95 * s, c.fill || '#e9eef2')).join(''),
  acacias: (d, o, x, y, s = 1, c = {}) => (c.at || [0, 520, 1040]).map((dx, i) => acacia(x + dx, y + (i % 2) * 14, s * (1 - (i % 3) * .15), o.ink)).join(''),
  palms: (d, o, x, y, s = 1, c = {}) => (c.at || [0, 150, 980, 1120]).map((dx, i) => palm(x + dx, y, s * (1 - (i % 2) * .18), o.ink)).join(''),
  huts: (d, o, x, y, s = 1, c = {}) => (c.at || [0, 170, 380]).map((dx, i) => hut(x + dx, y, s * (1 - (i % 2) * .15), o.ink)).join(''),
  mine: (d, o, x, y, s = 1) => headframe(x, y, s, o.ink) + headframe(x + 420 * s, y + 10, s * .7, o.ink) + `<path d="M${x + 560 * s} ${y} l${150 * s} ${-120 * s} l${190 * s} ${120 * s}Z" fill="${o.ink}"/>`,
  city: (d, o, x, y, s = 1, c = {}) => sil.roofs(c.seed || 3, y, 0, o.ink, { style: 'gable', w: 80 * s }) + (c.lamps ? Array.from({ length: 9 }, (_, i) => glow(d, 90 + i * 180, y - 20, 26, '#ffd27a')).join('') : ''),
  tower: (d, o, x, y, s = 1) => `<g fill="${o.ink}"><rect x="${x - 30 * s}" y="${y - 260 * s}" width="${60 * s}" height="${260 * s}"/><rect x="${x - 40 * s}" y="${y - 280 * s}" width="${80 * s}" height="${24 * s}"/><path d="M${x - 20 * s} ${y - 280 * s} L${x} ${y - 330 * s} L${x + 20 * s} ${y - 280 * s}Z"/></g>`,
  cliff: (d, o, x, y, s = 1) => `<path d="M-20 ${H} V${y - 330 * s} L${x} ${y - 360 * s} L${x + 60} ${y - 120 * s} L${x + 220} ${y - 90 * s} L${x + 300} ${y} L${W + 20} ${y + 30} V${H}Z" fill="${o.ink}"/>` + Array.from({ length: 8 }, (_, i) => `<rect x="${f(x + 40 + i * 30)}" y="${f(y - 70 - (i % 3) * 22)}" width="20" height="26" fill="#f0b46a" opacity="${.35 + (i % 2) * .3}"/>`).join(''),
  volcano: (d, o, x, y, s = 1) => `<path d="M${x - 420 * s} ${y} Q${x - 160 * s} ${y - 40 * s} ${x - 70 * s} ${y - 250 * s} L${x + 70 * s} ${y - 250 * s} Q${x + 160 * s} ${y - 40 * s} ${x + 420 * s} ${y}Z" fill="${o.far}"/>`,
  mountain: (d, o, x, y, s = 1) => `<path d="M${x - 620 * s} ${y} Q${x - 300 * s} ${y - 60 * s} ${x - 150 * s} ${y - 300 * s} Q${x} ${y - 350 * s} ${x + 150 * s} ${y - 300 * s} Q${x + 300 * s} ${y - 60 * s} ${x + 620 * s} ${y}Z" fill="${o.far}"/><path d="M${x - 150 * s} ${y - 300 * s} Q${x} ${y - 350 * s} ${x + 150 * s} ${y - 300 * s} L${x + 100 * s} ${y - 262 * s} L${x + 40 * s} ${y - 286 * s} L${x - 30 * s} ${y - 258 * s} L${x - 100 * s} ${y - 280 * s}Z" fill="#eef3f6" opacity=".9"/>`,
  corn: (d, o, x, y, s = 1) => { const r = rng(11); let b = ''; for (let i = 0; i < 90; i++) { const px = r() * W, h = 60 + r() * 60; b += `<path d="M${f(px)} ${y + 40} q${f((r() - .5) * 16)} ${-h / 2} 0 ${-h} m0 ${f(h * .4)} q16 -10 24 4 m-24 ${f(h * .2)} q-16 -10 -24 4" stroke="${o.ink}" stroke-width="4" fill="none"/>`; } return b; },
  sphere: (d, o, x, y, s = 1, c = {}) => `<ellipse cx="${x}" cy="${y + 58 * s}" rx="${120 * s}" ry="${16 * s}" fill="#000" opacity=".4"/><circle cx="${x}" cy="${y}" r="${62 * s}" fill="${c.fill || '#8d969c'}"/><path d="M${x - 62 * s} ${y} Q${x} ${y + 16 * s} ${x + 62 * s} ${y}" stroke="#39424a" stroke-width="${5 * s}" fill="none"/><ellipse cx="${x - 20 * s}" cy="${y - 24 * s}" rx="${20 * s}" ry="${12 * s}" fill="#fff" opacity=".28"/>`,
  ring: (d, o, x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${190 * s}" ry="${48 * s}" fill="none" stroke="#2a2420" stroke-width="${30 * s}"/><ellipse cx="${x}" cy="${y - 4 * s}" rx="${190 * s}" ry="${48 * s}" fill="none" stroke="#8c7f74" stroke-width="${12 * s}"/>`,
  tube: (d, o, x, y, s = 1) => `<g transform="translate(${x} ${y}) rotate(-6) scale(${s})"><rect x="-330" y="-34" width="660" height="68" rx="30" fill="#7f888d"/><rect x="-330" y="-34" width="660" height="22" rx="11" fill="#c2cacf" opacity=".6"/><path d="M330 -34 l40 14 l-30 16 l44 20 l-54 18Z" fill="#59626a"/><path d="M-120 -34 v68 M90 -34 v68" stroke="#4a5258" stroke-width="5"/></g>`,
  tape: (d, o, x, y, s = 1) => `<path d="M${x} ${y} H${x + 760 * s}" stroke="#f2c230" stroke-width="${9 * s}" stroke-dasharray="26 14"/>`,
  crater: (d, o, x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${150 * s}" ry="${26 * s}" fill="#000" opacity=".35"/>`,
  searchers: (d, o, x, y, s = 1, c = {}) => Array.from({ length: c.n || 12 }, (_, i) => sil.figure(x + i * 96 * s, y - (i % 3) * 5, 1.1 * s, c.fill || o.ink)).join('') + Array.from({ length: 5 }, (_, i) => `<circle cx="${x + 60 + i * 230 * s}" cy="${y + 26}" r="${7 * s}" fill="#0c0c0c"/>`).join(''),
  // indoor still lifes
  page: (d, o, x, y, s = 1, c = {}) => `<g transform="translate(${x} ${y}) rotate(${c.rot || -5}) scale(${s})"><rect x="-240" y="-320" width="480" height="640" fill="#e9e1cc"/>${Array.from({ length: 15 }, (_, i) => `<rect x="-190" y="${-230 + i * 34}" width="${300 + ((i * 37) % 80)}" height="8" fill="#3a352c" opacity=".55"/>`).join('')}<rect x="-190" y="-290" width="170" height="26" fill="none" stroke="#9b2a1c" stroke-width="5"/><g transform="rotate(-18)"><rect x="-150" y="-50" width="300" height="90" fill="none" stroke="#b0221a" stroke-width="10"/><text x="0" y="24" text-anchor="middle" font-family="Oxanium, Arial, sans-serif" font-weight="800" font-size="74" letter-spacing="8" fill="#b0221a">${c.stamp || 'HOAX'}</text></g></g>`,
  lamp: (d, o, x, y, s = 1) => glow(d, x, y, 520 * s, '#ffcf7a', { k: .5 }),
  glyphs: (d, o, x, y, s = 1) => { const st = (col, op) => `fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"`; return `<rect x="${x - 620}" y="${y - 150}" width="1240" height="300" fill="#b89a6a"/><rect x="${x - 620}" y="${y - 150}" width="1240" height="300" fill="none" stroke="#5c4526" stroke-width="10"/><g ${st('#3f2d14', .9)}><path d="M${x - 520} ${y + 30} q70 -70 150 -40 l110 6 l40 -26 M${x - 500} ${y + 40} h260"/><path d="M${x - 150} ${y - 40} h230 l40 34 l-270 0Z M${x - 60} ${y - 40} v-36 h60"/><path d="M${x + 210} ${y - 10} q90 -80 250 -30 l-30 44 h-200Z M${x + 300} ${y + 34} v40 M${x + 400} ${y + 34} v40"/></g><g ${st('#2f6f7a', .55)}><path d="M${x - 510} ${y + 20} q20 -90 90 -70 M${x - 440} ${y - 50} l70 90 M${x - 400} ${y - 50} l-50 70"/><path d="M${x - 140} ${y - 20} q110 -70 220 0 M${x - 30} ${y - 50} v80"/><path d="M${x + 230} ${y + 10} h240 M${x + 260} ${y - 40} l40 60 M${x + 420} ${y - 40} l-40 60"/></g>`; },
};
const GROUND = {
  savanna: (o, y) => ridge(21, y - 40, 26, { fill: o.far, rough: .5 }) + ridge(8, y, 14, { fill: o.ink, rough: .4 }),
  desert: (o, y) => ridge(31, y - 50, 60, { fill: o.far, rough: .2 }) + ridge(12, y, 34, { fill: o.ink, rough: .2 }),
  hills: (o, y) => ridge(41, y - 90, 120, { fill: o.far, rough: .7 }) + ridge(14, y, 46, { fill: o.ink, rough: .6 }),
  field: (o, y) => ridge(9, y, 8, { fill: o.ink, rough: .3 }),
  sea: (o, y) => `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${o.far}"/>` + Array.from({ length: 16 }, (_, i) => `<rect x="${(i * 173) % W}" y="${y + 20 + i * 14}" width="${120 + (i * 61) % 200}" height="2" fill="#fff" opacity=".12"/>`).join(''),
  none: () => ''
};
export function scene(spec, labelText) {
  const defs = [], sky = id('s'), mood = spec.sky || 'night', o = { ink: spec.ink || INK[mood], far: spec.far || (mood === 'night' ? '#0a1626' : mood === 'day' ? '#4f7a5e' : mood === 'haze' ? '#5d6f62' : '#2a1c2e') };
  defs.push(linear(sky, SKY[mood]));
  let b = `<rect width="${W}" height="${H}" fill="url(#${sky})"/>`;
  if (mood === 'night') b += stars(spec.seed || 4, 220, { maxY: H * .7 }); else if (mood === 'dusk' || mood === 'dawn') b += stars(spec.seed || 4, 60, { maxY: H * .35, op: [.15, .6] });
  const gy = spec.gy || H * .8; let back = '', front = '';
  for (const [type, x, y, s, c] of spec.items) { const fn = ITEMS[type]; if (!fn) throw new Error('unknown item ' + type); const out = fn(defs, o, x, y, s, c || {}); if (c && c.front) front += out; else back += out; }
  b += back + (GROUND[spec.ground || 'field'])(o, gy) + front;
  b += vignette(defs, .5, '#02040a') + label({ text: labelText || "ARTIST'S RENDERING — based on the recorded account" });
  return svgDoc(defs, b);
}
const out = 'data/world/art-src'; fs.mkdirSync(out, { recursive: true });
const want = process.argv.slice(2); let n = 0;
for (const [k, spec] of Object.entries(SPECS)) { if (want.length && !want.includes(k)) continue; fs.writeFileSync(`${out}/${k}.svg`, scene(spec)); n++; }
console.log(n, 'scenes written to', out);
