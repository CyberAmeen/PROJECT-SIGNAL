/* PROJECT SIGNAL — INSIGNIA (ART DIRECTOR, 2026-12-01).
   Original identity art, drawn in code from the three parts of the BEACON mark (ring, spark, signal arcs):
     PSInsignia.crest()            Commander Bean's crest (an insignia, never a face)
     PSInsignia.rank(name)         rank badge: 'cadet' | 'agent' | 'investigator' | 'director'
                                   (the last two are reserved slots; nothing on the site awards them yet)
     PSInsignia.briefed()          the BRIEFED seal earned by finishing First Contact
   Each call returns an inline <svg> string that scales to its box. Decorative by default (aria-hidden). */
(() => {
  'use strict';
  let uid = 0;
  const P = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
  const f = n => (Math.round(n * 10) / 10).toString();
  const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = P(cx, cy, r, a0), [x1, y1] = P(cx, cy, r, a1), large = ((a1 - a0) % 360 + 360) % 360 > 180 ? 1 : 0; return `M${f(x0)} ${f(y0)}A${r} ${r} 0 ${large} 0 ${f(x1)} ${f(y1)}`; };
  const spark = (cx, cy, R, w) => { let d = ''; for (let k = 0; k < 8; k++) { const [x, y] = P(cx, cy, k % 2 ? w : R, 90 - k * 45); d += (k ? 'L' : 'M') + f(x) + ' ' + f(y); } return d + 'Z'; };
  // the BEACON, at any size: broken ring (gap to the upper right), upright spark, three leaving arcs
  const beacon = (cx, cy, r, g, arcs = true) => `<path d="${arc(cx, cy, r, 70, 380)}" fill="none" stroke="url(#${g})" stroke-width="${f(r * .2)}" stroke-linecap="round"/>` +
    `<path d="${spark(cx, cy, r * .62, r * .13)}" fill="#fff"/>` +
    (arcs ? [1.36, 1.6, 1.84].map((k, i) => `<path d="${arc(cx, cy, r * k, 33, 57)}" fill="none" stroke="url(#${g})" stroke-width="${f(r * .1)}" stroke-linecap="round" opacity="${1 - i * .25}"/>`).join('') : '');
  const defs = id => `<defs>
<linearGradient id="${id}b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8b6cff"/><stop offset=".5" stop-color="#78e8ff"/><stop offset="1" stop-color="#fff"/></linearGradient>
<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#ffd98a"/><stop offset="1" stop-color="#c98f2e"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef5ff"/><stop offset=".5" stop-color="#9fb3c8"/><stop offset="1" stop-color="#5d6f86"/></linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9fff0"/><stop offset=".5" stop-color="#7dffc8"/><stop offset="1" stop-color="#1fa97a"/></linearGradient>
<linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#78e8ff"/><stop offset=".4" stop-color="#b99ce8"/><stop offset=".7" stop-color="#ff9fe0"/><stop offset="1" stop-color="#ffd98a"/></linearGradient>
<radialGradient id="${id}p" cx="50%" cy="34%" r="75%"><stop offset="0" stop-color="#16357e"/><stop offset=".6" stop-color="#0a1a45"/><stop offset="1" stop-color="#040a1c"/></radialGradient>
</defs>`;
  const wrap = (id, cls, body, vb = '0 0 120 120') => `<svg class="psx ${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${defs(id)}${body}</svg>`;

  function crest() {
    const id = 'psx' + (++uid);
    let ticks = '';
    for (let k = 0; k < 48; k++) { const long = k % 4 === 0, [x0, y0] = P(60, 60, long ? 49.5 : 51, k * 7.5), [x1, y1] = P(60, 60, 53.5, k * 7.5); ticks += `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`; }
    const pips = [-14, 0, 14].map(dx => `<path d="M${60 + dx} 17.4l3.4 3.4-3.4 3.4-3.4-3.400z" fill="url(#${id}g)"/>`).join('').replace(/\.400/g, '.4');
    return wrap(id, 'psx-crest', `<circle cx="60" cy="60" r="57" fill="url(#${id}p)" stroke="url(#${id}g)" stroke-width="2.4"/>
<path d="${ticks}" stroke="url(#${id}g)" stroke-width="1" opacity=".7"/>
<circle cx="60" cy="60" r="46.5" fill="none" stroke="url(#${id}g)" stroke-width="1" opacity=".55"/>
${pips}
${beacon(57, 62, 21, id + 'b')}
<path d="M38 93.500l22 8.500 22-8.500M44 100.500l16 6 16-6" fill="none" stroke="url(#${id}g)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`.replace(/\.500/g, '.5'));
  }

  const RANKS = {
    cadet: { n: 1, grad: 's', ring: false, label: 'CADET' },
    agent: { n: 2, grad: 'e', ring: true, label: 'AGENT' },
    investigator: { n: 3, grad: 'g', ring: true, label: 'INVESTIGATOR' },
    director: { n: 3, grad: 'm', ring: true, bar: true, label: 'DIRECTOR' }
  };
  function rank(name) {
    const r = RANKS[name] || RANKS.cadet, id = 'psx' + (++uid), g = id + r.grad;
    const top = 76 - (r.n - 1) * 5.5;
    const chev = Array.from({ length: r.n }, (_, i) => `<path d="M40 ${f(top + i * 11)}l20 9 20-9" fill="none" stroke="url(#${g})" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    const mark = r.ring ? beacon(59, 43, 13.5, id + 'b', true) : `<path d="${spark(60, 44, 15, 3.2)}" fill="url(#${g})"/>`;
    return wrap(id, 'psx-rank psx-' + (RANKS[name] ? name : 'cadet'), `<path d="M60 5l45 16v37c0 28-20 46-45 57C35 104 15 86 15 58V21z" fill="url(#${id}p)" stroke="url(#${g})" stroke-width="3" stroke-linejoin="round"/>
<path d="M60 12.500l38 13.500v32c0 23.500-16.500 39.500-38 49.500-21.500-10-38-26-38-49.500V26z" fill="none" stroke="url(#${g})" stroke-width="1" opacity=".45"/>
${r.bar ? `<path d="M42 21.500h36" stroke="url(#${g})" stroke-width="3" stroke-linecap="round"/>` : ''}${mark}${chev}`.replace(/\.500/g, '.5'));
  }

  function briefed() {
    const id = 'psx' + (++uid);
    let edge = '';
    for (let k = 0; k < 28; k++) { const [x, y] = P(60, 60, k % 2 ? 53.5 : 57.5, k * (360 / 28)); edge += (k ? 'L' : 'M') + f(x) + ' ' + f(y); }
    return wrap(id, 'psx-briefed', `<path d="${edge}Z" fill="url(#${id}p)" stroke="url(#${id}e)" stroke-width="2" stroke-linejoin="round"/>
<circle cx="60" cy="60" r="46" fill="none" stroke="url(#${id}e)" stroke-width="1" opacity=".6"/>
<circle cx="60" cy="60" r="31" fill="none" stroke="url(#${id}e)" stroke-width="1" opacity=".6"/>
<path id="${id}t" d="M60 60m-38.500 0a38.500 38.500 0 1 1 77 0a38.500 38.500 0 1 1-77 0" fill="none"/>
<text font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="7.200" font-weight="700" fill="#bff5dd"><textPath href="#${id}t" startOffset="0" textLength="238" lengthAdjust="spacing">FIRST CONTACT · BRIEFED · PROJECT SIGNAL · </textPath></text>
<path d="M45 61l10.500 10.500L77 48" fill="none" stroke="url(#${id}e)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`.replace(/(\.\d)00/g, '$1'));
  }

  window.PSInsignia = { crest, rank, briefed, ranks: Object.keys(RANKS) };
  const st = document.createElement('style'); st.id = 'ps-insignia-css';
  st.textContent = '.psx{display:block;width:100%;height:100%;overflow:visible}';
  (document.head || document.documentElement).appendChild(st);
})();
