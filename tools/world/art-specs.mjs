// One spec per research record that needs an original rendering. Keys are record ids.
// { sky, ground, gy, items: [[type, x, y, scale, options]] }  (canvas is 1600 x 1000; options.front draws over the ground)
// Draw only what the record's own image brief describes.
export const SPECS = {
  // ── batch 1: Africa ──
  'w-ivorycoast-2020': { sky: 'day', ground: 'field', gy: 760, items: [['streak', 1250, 210, .8, { rot: 14, color: '#fff3d6', n: 6 }], ['palms', 120, 770, 1.5], ['huts', 980, 772, 1.5, { at: [0, 210, 400] }], ['tube', 760, 850, 1, { front: true }]] },
  'w-elisabethville-1952': { sky: 'dusk', ground: 'field', gy: 800, items: [['disc', 620, 250, .9, { fill: '#d9c9b0', glow: '#ff7a2a', dome: false }], ['disc', 1040, 330, .7, { fill: '#d9c9b0', glow: '#ff7a2a', dome: false }], ['prop', 330, 560, 1.1, { rot: -24 }], ['mine', 760, 805, 1.25]] },
  'w-abydos-helicopter': { sky: 'indoor', ground: 'none', items: [['lamp', 800, 480, 1.3], ['glyphs', 800, 480, 1]] },
  'w-mukuku-2024': { sky: 'haze', ground: 'field', gy: 720, items: [['acacias', 180, 730, 1.3, { at: [0, 1180] }], ['huts', 560, 728, 1.1, { at: [0, 150] }], ['ring', 800, 850, 1.1, { front: true }], ['tape', 120, 772, 1.8, { front: true }], ['people', 180, 762, 1, { n: 7, gap: 60, front: true }], ['people', 1080, 762, 1, { n: 5, gap: 64, front: true }]] },
  'w-tananarive-1954': { sky: 'dusk', ground: 'hills', gy: 830, items: [['orb', 560, 330, 1.1, { color: '#7dffb0', core: '#eafff2' }], ['ball', 900, 350, 1.25, { fill: '#cfd6dc', h: 96 }], ['tower', 1180, 800, .8], ['city', 0, 880, 1.1, { front: true, seed: 6 }]] },
  'w-dogon-sirius': { sky: 'night', ground: 'none', items: [['star', 1040, 250, 1.5, { companion: true }], ['cliff', 560, 900, 1.7]] },
  'w-morocco-1976': { sky: 'night', ground: 'sea', gy: 800, items: [['streak', 1320, 300, 1.25, { rot: 8, color: '#dfe9f2', n: 12, seed: 9 }], ['tower', 260, 800, .75], ['city', 0, 806, .9, { seed: 12, lamps: true }]] },
  'w-namibia-2011': { sky: 'day', ground: 'savanna', gy: 740, ink: '#6b5a34', far: '#8f7a48', items: [['acacias', 220, 720, .7, { at: [0, 1100] }], ['crater', 620, 880, 1.3, { front: true }], ['sphere', 930, 840, 1.25, { front: true }]] },
  'w-petite-ile-1975': { sky: 'day', ground: 'field', gy: 800, items: [['volcano', 1080, 800, 1.1], ['disc', 720, 500, .8, { fill: '#e2e6e9' }], ['ladder', 720, 530, 1.5], ['small', 880, 770, 1.6], ['corn', 0, 800, 1, { front: true }]] },
  'w-klarer-1956': { sky: 'day', ground: 'hills', gy: 820, items: [['mountain', 1000, 800, 1.3], ['disc', 980, 300, 1, { fill: '#d5dbe0' }], ['people', 520, 838, 2.4, { n: 1, front: true }]] },
  'w-kalahari-1989': { sky: 'indoor', ground: 'none', items: [['lamp', 620, 380, 1.4], ['page', 800, 520, 1.15, { rot: -6, stamp: 'HOAX' }]] },
  'w-pretoria-1996': { sky: 'dawn', ground: 'field', gy: 860, items: [['orb', 1180, 300, 1.2, { color: '#ffffff' }], ['heli', 480, 420, 1.1, { flip: true }], ['city', 0, 870, 1, { front: true, seed: 17 }]] },
  'w-jeffreysbay-2016': { sky: 'night', ground: 'none', items: [['orb', 980, 300, .9, { color: '#59ff9a', core: '#eafff0' }], ['beam', 980, 320, .5, { color: '#59ff9a', to: 620 }], ['cockpit', 0, 0, 1]] },
  'w-almahata-sitta-2008': { sky: 'dawn', ground: 'desert', gy: 800, ink: '#b58a5c', far: '#8a6650', items: [['fireball', 1100, 230, .8], ['searchers', 200, 870, 1.3, { n: 10, front: true, fill: '#1c1410' }]] },
  'w-kilimanjaro-1951': { sky: 'dawn', ground: 'savanna', gy: 880, items: [['mountain', 980, 860, 1.5], ['ball', 1260, 330, .8, { bands: true, h: 70, fill: '#dfe5ea' }], ['twinprop', 440, 420, 1.2, { rot: -4 }]] },
  'w-zimbabwe-1985': { sky: 'dusk', ground: 'savanna', gy: 850, items: [['cone', 1080, 250, 1.1], ['jet', 420, 520, .9, { rot: -22 }], ['jet', 640, 640, .7, { rot: -22 }], ['acacias', 240, 850, 1, { front: true }]] },
  // ── batch 2: Middle East and Central Asia ──
  'w-topol-spiral-2012': { sky: 'dusk', ground: 'hills', gy: 840, items: [['spiral', 900, 300, 1], ['blocks', 0, 900, .5, { front: true, seed: 5 }]] },
  'w-mosul-orb': { sky: 'haze', ink: '#30363a', far: '#4a5257', ground: 'none', items: [['grid', 0, 0, 1], ['orb', 860, 470, .45, { color: '#ffffff' }], ['reticle', 0, 0, 1]] },
  'w-kadima-1993': { sky: 'dawn', ground: 'field', gy: 760, ink: '#22301f', items: [['orb', 1180, 520, .8, { color: '#ff9a3d', core: '#ffe2b8' }], ['orchard', 60, 762, 1.2], ['flat', 900, 880, 1.2, { front: true }]] },
  'w-jerusalem-2011': { sky: 'night', ground: 'field', gy: 800, items: [['orb', 800, 330, .4, { color: '#ffffff' }], ['dome', 800, 800, 1.3], ['city', 0, 806, .8, { seed: 21, lamps: true }], ['frame', 0, 0, 1, { front: true }], ['stamp', 1220, 250, 1, { front: true }]] },
  'w-jafr-2010': { sky: 'indoor', ground: 'none', items: [['lamp', 700, 420, 1.4], ['paper', 800, 500, 1.05, { kind: 'news', rot: -4 }]] },
  'w-kyzylorda-2014': { sky: 'night', ground: 'field', gy: 860, items: [['plume', 1150, 260, 1.1, { rot: -14 }], ['lake', 0, 880, 1, { front: true }], ['blocks', 0, 862, .8, { seed: 8 }]] },
  'w-kuwait-1978': { sky: 'night', ground: 'desert', gy: 800, ink: '#4a3d2c', far: '#33291d', items: [['disc', 760, 700, 1.5, { fill: '#aeb8bf', lights: ['#fff6d8'], glow: '#ff5a4a' }], ['pipes', 1120, 830, 1, { front: true, fill: '#0c0a08' }], ['people', 180, 880, 1.1, { n: 4, gap: 54, front: true, fill: '#0c0a08' }]] },
  'w-shaitan-mazar': { sky: 'haze', ground: 'hills', gy: 760, ink: '#3c444a', far: '#59636a', items: [['wreck', 800, 800, 1.1, { front: true }], ['snow', 0, 0, 1, { front: true }]] },
  'w-dyatlov-1959': { sky: 'night', ground: 'desert', gy: 760, ink: '#c9d3dc', far: '#93a2b0', items: [['orb', 1180, 520, .35, { color: '#ff9a3d' }], ['orb', 1300, 500, .28, { color: '#ff9a3d' }], ['tent', 620, 850, 1.3, { front: true }], ['snow', 0, 0, 1, { front: true, seed: 9 }]] },
  'w-dalnegorsk-1986': { sky: 'night', ground: 'hills', gy: 780, ink: '#aab4bd', far: '#6f7c88', items: [['orb', 900, 400, .6, { color: '#d8402e', core: '#ffb0a0' }], ['blocks', 0, 960, .6, { front: true, seed: 11 }]] },
  'w-chelyabinsk-2013': { sky: 'dawn', ground: 'field', gy: 720, ink: '#dfe6ea', far: '#b9c4cc', items: [['twin', 1150, 250, 1], ['fireball', 1150, 250, .7, { color: '#fff3c8' }], ['dash', 0, 0, 1, { front: true }]] },
  'w-fergana-astronaut': { sky: 'indoor', ground: 'none', items: [['lamp', 800, 400, 1.4], ['paper', 800, 500, 1.05, { kind: 'magazine', rot: 3 }]] },
  // ── batch 3: South Asia ──
  'w-coxs-bazar-2026': { sky: 'dusk', ground: 'sea', gy: 760, items: [['plume', 1100, 260, 1, { rot: -22, color: '#ffe0c2' }], ['phones', 240, 940, 1, { n: 7, front: true }]] },
  'w-vaimanika-shastra': { sky: 'indoor', ground: 'none', items: [['lamp', 800, 420, 1.4], ['paper', 800, 500, 1.05, { kind: 'drawing', rot: -3 }]] },
  'w-kerala-red-rain': { sky: 'haze', ground: 'none', items: [['roofleaf', 0, 760, 1], ['rain', 0, 0, 1, { front: true }]] },
  'w-ladakh-2013': { sky: 'dusk', ground: 'hills', gy: 700, items: [['orb', 820, 470, .35, { color: '#fff6d8' }], ['orb', 960, 450, .3, { color: '#fff6d8' }], ['lake', 0, 800, 1, { front: true }], ['theodolite', 300, 960, 1, { front: true }]] },
  'w-mohenjo-daro-atomic': { sky: 'day', ground: 'none', items: [['bricks', 0, 700, 1]] },
  'w-pia-2021': { sky: 'day', ground: 'none', items: [['disc', 900, 330, .7, { fill: '#fffbe6', glow: '#fff6c8', dome: false }], ['cockpit', 0, 0, 1]] },
  'w-polonnaruwa-2012': { sky: 'dusk', ground: 'field', gy: 800, ink: '#1c2a1c', items: [['fireball', 760, 300, .6, { color: '#c8ff6a' }], ['lake', 0, 830, 1, { front: true }], ['inset', 1140, 560, 1, { front: true }]] },
};
