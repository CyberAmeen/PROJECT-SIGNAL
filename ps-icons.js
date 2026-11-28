/* PROJECT SIGNAL — DECK ICONS.
   Every icon on the site is an inline SVG from this file: no emoji and no emoji-prone characters,
   because iOS swaps those for its own colour glyphs. One set of core glyphs (24-unit grid), drawn in the
   style of the deck they appear in:
     hub     Mission Control: clean emerald line
     intel   Intel Deck: line + a live signal node and a short transmission arc
     atlas   Atlas Deck: fine line inside cartographic reticle ticks
     watch   Watch Deck: woodcut: heavy square-cut strokes with an ochre misregistered print
     vault   Vault Deck: glyph struck inside a rubber-stamp frame with notched corners
     agent / decrypt / signal / fc: emerald line with a field bracket
   Usage: PSI('ext', 'intel') returns an <svg> string; PSI.el(...) returns a node.
   Decorative by default (aria-hidden); the button or link around it carries the label. */
(() => {
  'use strict';
  const C = {
    ext: '<path d="M7 17L17 7M9.5 7H17v7.5"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    play: '<path class="f" d="M8.5 5.8v12.4l9.6-6.2z"/>',
    pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
    replay: '<path d="M5.5 12a6.5 6.5 0 1 0 2-4.7"/><path d="M5.2 4.6v3.6h3.6"/>',
    lock: '<rect x="6" y="10.5" width="12" height="9" rx="1.6"/><path d="M8.6 10.5V8a3.4 3.4 0 0 1 6.8 0v2.5M12 14v2"/>',
    check: '<path d="M5.5 12.6l4.2 4.2 8.8-9.4"/>',
    star: '<path class="f" d="M12 3.8l2.4 5 5.4.7-4 3.7 1 5.4L12 16l-4.8 2.6 1-5.4-4-3.7 5.4-.7z"/>',
    'star-o': '<path d="M12 3.8l2.4 5 5.4.7-4 3.7 1 5.4L12 16l-4.8 2.6 1-5.4-4-3.7 5.4-.7z"/>',
    flame: '<path d="M12 3.5c.6 3.4 5.5 5.3 5.5 10a5.5 5.5 0 0 1-11 0c0-2.6 1.6-4.3 2.6-5.2.1 1.8.9 2.8 2 3.1-.3-3 .2-5.6.9-7.9z"/>',
    'sound-on': '<path d="M4.5 9.6h3.2l4.3-3.8v12.4l-4.3-3.8H4.5z"/><path d="M15 9.4a3.6 3.6 0 0 1 0 5.2M17.6 6.9a7.2 7.2 0 0 1 0 10.2"/>',
    'sound-off': '<path d="M4.5 9.6h3.2l4.3-3.8v12.4l-4.3-3.8H4.5z"/><path d="M15.5 9.8l4.4 4.4M19.9 9.8l-4.4 4.4"/>',
    menu: '<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>',
    link: '<path d="M4.5 12h15M7.8 8.6L4.4 12l3.4 3.4M16.2 8.6l3.4 3.4-3.4 3.4"/>',
    spark: '<path class="f" d="M12 3.5l1.9 6.6 6.6 1.9-6.6 1.9-1.9 6.6-1.9-6.6L3.5 12l6.6-1.9z"/>',
    'spark-o': '<path d="M12 3.5l1.9 6.6 6.6 1.9-6.6 1.9-1.9 6.6-1.9-6.6L3.5 12l6.6-1.9z"/>',
    'heart-o': '<path d="M12 19.2s-6.8-4.2-6.8-9.3a3.8 3.8 0 0 1 6.8-2.3 3.8 3.8 0 0 1 6.8 2.3c0 5.1-6.8 9.3-6.8 9.3z"/>',
    note: '<path d="M9.5 16.5V6.2l8.5-2v10.3"/><circle class="f" cx="7.6" cy="16.6" r="2.1"/><circle class="f" cx="16.1" cy="14.6" r="2.1"/>',
    home: '<path d="M4.5 11.2L12 4.8l7.5 6.4M6.8 9.6v9.6h10.4V9.6M10.3 19.2v-5h3.4v5"/>',
    alert: '<circle class="f" cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="8"/>',
    target: '<circle cx="12" cy="12" r="7.8"/><circle cx="12" cy="12" r="3.4"/>',
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.6 2.3 3.6 5 3.6 8s-1 5.7-3.6 8c-2.6-2.3-3.6-5-3.6-8s1-5.7 3.6-8z"/>',
    map: '<path d="M4.5 6.5l5-2 5 2 5-2v13l-5 2-5-2-5 2z"/><path d="M9.5 4.5v13M14.5 6.5v13"/>',
    density: '<circle class="f" cx="12" cy="12" r="2.2"/><circle cx="12" cy="12" r="5.4"/><circle cx="12" cy="12" r="8.4" stroke-dasharray="2 2.4"/>',
    up: '<path d="M12 19V5.5M6.5 11l5.5-5.5 5.5 5.5"/>',
    down: '<path d="M12 5v13.5M6.5 13l5.5 5.5 5.5-5.5"/>',
    back: '<path d="M14.5 6l-6 6 6 6"/>',
    left: '<path d="M19 12H5.5M11 6.5L5.5 12l5.5 5.5"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    pin: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v4.5M12 16v4.5M3.5 12H8M16 12h4.5"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M14.6 14.6l4.6 4.6"/>',
    info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5.2"/><circle class="f" cx="12" cy="8" r="1"/>',
    share: '<path d="M12 14.5V4.5M8 8.3l4-3.8 4 3.8M6.5 11.5v7.5h11v-7.5"/>',
    shuffle: '<path d="M4.5 7.5h3.2c4.6 0 4 9 8.6 9h3.2M4.5 16.5h3.2c1.6 0 2.5-1 3.2-2.4M13.3 9.9c.7-1.4 1.6-2.4 3-2.4h3.2M17 5l2.5 2.5L17 10M17 14l2.5 2.5L17 19"/>',
    latest: '<path d="M12 4.5v10M7.5 10.5l4.5 4.5 4.5-4.5M6 19.5h12"/>',
    terminal: '<rect x="4" y="5.5" width="16" height="13" rx="1.6"/><path d="M7.5 10l2.6 2-2.6 2M12.5 14.5h4"/>',
    bolt: '<path d="M13.2 3.8L6.8 13h4.6l-1 7.2 6.8-9.6h-4.7z"/>',
    stream: '<path d="M12 20V7M7 11.5l5-5 5 5M7 4.5h10"/>',
    enter: '<path d="M18.5 6.5v5.2a2 2 0 0 1-2 2H6.5M10 10.2l-3.5 3.5 3.5 3.5"/>',
    backspace: '<path d="M9 6.5h10.5v11H9L4 12z"/><path d="M11.8 9.6l4.8 4.8M16.6 9.6l-4.8 4.8"/>',
    rec: '<circle class="f" cx="12" cy="12" r="4.6"/>',
    chev: '<path d="M6.5 14.5L12 9l5.5 5.5"/>',
    seal: '<circle cx="12" cy="12" r="8"/><path d="M8.2 12.3l2.6 2.6 5-5.2"/>',
    archive: '<rect x="4.5" y="5" width="15" height="4.5" rx=".8"/><path d="M5.8 9.5v9.5h12.4V9.5M10 13h4"/>',
    door: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/><path d="M12 4v4.8M12 15.2V20M4 12h4.8M15.2 12H20"/>'
  };
  // deck decorators: drawn behind/around the core, in the same 24-unit space
  const D = {
    hub: '',
    intel: '<circle class="f dk" cx="20.2" cy="3.8" r="1.25"/><path class="dk" d="M16.4 2.6a4.6 4.6 0 0 1 5 5"/>',
    atlas: '<path class="dk" d="M12 .6v2.2M12 21.2v2.2M.6 12h2.2M21.2 12h2.2"/>',
    watch: '',
    vault: '<path class="dk" d="M2.6 4.6V2.6h2M19.4 2.6h2v2M21.4 19.4v2h-2M4.6 21.4h-2v-2"/>',
    agent: '<path class="dk" d="M2.4 6V2.4H6M18 21.6h3.6V18"/>',
    decrypt: '<path class="dk" d="M2.4 6V2.4H6M18 21.6h3.6V18"/>',
    signal: '<path class="dk" d="M2.4 6V2.4H6M18 21.6h3.6V18"/>',
    fc: '<path class="dk" d="M2.4 6V2.4H6M18 21.6h3.6V18"/>'
  };
  function PSI(name, deck = 'hub', cls = '') {
    const core = C[name]; if (!core) return '';
    const d = D[deck] !== undefined ? deck : 'hub';
    // woodcut: a faint offset impression under the main print
    const under = d === 'watch' ? `<g class="mis" transform="translate(.9 .7)">${core}</g>` : '';
    return `<svg class="psi psi--${d}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${D[d]}${under}${core}</svg>`;
  }
  PSI.el = (n, d, c) => { const t = document.createElement('template'); t.innerHTML = PSI(n, d, c); return t.content.firstChild; };
  PSI.names = Object.keys(C);
  // CSS mask for pseudo-elements: url("data:image/svg+xml,...") of a core glyph
  PSI.mask = (n, d = 'hub') => `url("data:image/svg+xml,${encodeURIComponent(PSI(n, d).replace(/<g class="mis".*?<\/g>/, '').replace('class="psi', 'xmlns="http://www.w3.org/2000/svg" stroke="black" fill="none" stroke-width="2" class="psi').replace(/class="f( dk)?"/g, 'fill="black"'))}")`;
  window.PSI = PSI;

  const css = `
.psi{display:inline-block;width:1.05em;height:1.05em;vertical-align:-.16em;flex:none;overflow:visible;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.psi .f{fill:currentColor;stroke:none}
.psi .dk{stroke-width:1.2;opacity:.55}
.psi--intel .dk{opacity:.7}
.psi--atlas{stroke-width:1.55}.psi--atlas .dk{stroke-width:1.1;opacity:.6}
.psi--watch{stroke-width:2.35;stroke-linecap:square;stroke-linejoin:miter}
.psi--watch .mis{opacity:.32;color:#e1904a}
.psi--vault .dk{stroke-width:1.5;opacity:.75;color:#ff6a6a}
.psi--vault{stroke-width:2}
.psi-lg{width:1.4em;height:1.4em;vertical-align:-.3em}
.psi-gap{margin-right:.42em}
button .psi:only-child,a .psi:only-child{vertical-align:-.18em}
@media (prefers-reduced-motion:no-preference){.psi--intel .dk.f{animation:psi-ping 2.4s ease-in-out infinite}}
@keyframes psi-ping{50%{opacity:.15}}`;
  const st = document.createElement('style'); st.id = 'ps-icons-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
})();
