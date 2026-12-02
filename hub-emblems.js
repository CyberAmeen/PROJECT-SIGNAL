/* PROJECT SIGNAL — MISSION CONTROL DECK EMBLEMS (ART DIRECTOR, 2026-12-02).
   One medallion family for the five deck tiles: the same tick ring as the Commander Bean crest and the Codex
   cards, one deck motif inside, and one slow moving part each (transform/opacity only; still under reduced motion).
   Other Earths keeps its live porthole. Drawn in currentColor so every tile's own ink colour applies. */
(() => {
  'use strict';
  const P = (r, deg) => [20 + r * Math.cos(deg * Math.PI / 180), 20 - r * Math.sin(deg * Math.PI / 180)];
  const f = n => (Math.round(n * 10) / 10).toString();
  let ticks = '';
  for (let k = 0; k < 24; k++) { const [x0, y0] = P(k % 6 ? 16.3 : 15.4, k * 15), [x1, y1] = P(17.6, k * 15); ticks += `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`; }
  const frame = `<circle cx="20" cy="20" r="18.8" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="${ticks}" stroke="currentColor" stroke-width=".8" opacity=".6"/>`;
  const arc = (r, a0, a1) => { const [x0, y0] = P(r, a0), [x1, y1] = P(r, a1); return `M${f(x0)} ${f(y0)}A${r} ${r} 0 ${(((a1 - a0) % 360) + 360) % 360 > 180 ? 1 : 0} 0 ${f(x1)} ${f(y1)}`; };
  const S = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
  const ART = {
    // First Contact: the BEACON over an academy chevron
    '.fc-insignia': `<path d="${arc(6.6, 70, 380)}" ${S} stroke-width="1.9" transform="translate(-.6 -1.6)"/><path d="M19.4 12.900l1.100 3.900 3.900 1.100-3.900 1.100-1.100 3.900-1.100-3.900-3.900-1.100 3.900-1.100z" fill="currentColor"/><g class="pse-pulse"><path d="${arc(9.4, 33, 57)}" ${S} stroke-width="1.3" transform="translate(-.6 -1.6)"/><path d="${arc(11.6, 35, 55)}" ${S} stroke-width="1.100" opacity=".7" transform="translate(-.6 -1.6)"/></g><path d="M13.500 28.200l6.500 2.600 6.500-2.600" ${S} stroke-width="1.700"/>`,
    // Intel: a radar with a turning sweep
    '.scan-glyph': `<circle cx="20" cy="20" r="5.200" ${S} stroke-width="1" opacity=".7"/><circle cx="20" cy="20" r="10.400" ${S} stroke-width="1.100"/><path d="M20 7.800v3M20 29.200v3M7.800 20h3M29.200 20h3" ${S} stroke-width="1.100" opacity=".7"/><g class="pse-spin"><path d="M20 20L${P(12.8, 78).map(f).join(' ')}A12.800 12.800 0 0 0 ${P(12.8, 118).map(f).join(' ')}Z" fill="currentColor" opacity=".28"/><path d="M20 20L${P(12.8, 78).map(f).join(' ')}" ${S} stroke-width="1.500"/></g><circle cx="25.600" cy="15.400" r="1.500" fill="currentColor"/><circle cx="15.200" cy="24.600" r="1" fill="currentColor" opacity=".7"/><circle cx="20" cy="20" r="1.400" fill="currentColor"/>`,
    // Atlas: a globe with one live marker
    '.atlas-insignia': `<circle cx="20" cy="20" r="11.400" ${S} stroke-width="1.400"/><ellipse cx="20" cy="20" rx="4.600" ry="11.400" ${S} stroke-width="1" opacity=".75"/><path d="M8.600 20h22.800M10.400 14.200q9.600-2.600 19.200 0M10.400 25.800q9.600 2.600 19.200 0" ${S} stroke-width="1" opacity=".75"/><circle cx="24.400" cy="16" r="1.600" fill="currentColor"/><circle class="pse-ring" cx="24.400" cy="16" r="3.600" ${S} stroke-width="1"/>`,
    // Long Watch: a woodcut sun on the horizon, and something small crossing it
    '.lw-glyph': `<path d="M9.400 24.600a10.600 10.600 0 0 1 21.200 0z" fill="currentColor" opacity=".9"/><path d="M20 9.400V6.800M12.300 12.600l-1.900-1.900M27.700 12.600l1.900-1.900M8.800 19.200l-2.500-.7M31.200 19.200l2.500-.7" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="square"/><path d="M6.400 24.600h27.200M10 28.200h20M13.600 31.600h12.800" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="square"/><g class="pse-drift"><ellipse cx="27" cy="12.400" rx="3.600" ry="1.200" fill="currentColor" transform="rotate(-14 27 12.400)"/></g>`,
    // Vault: the door wheel
    '.vault-glyph': `<circle cx="20" cy="20" r="11.600" ${S} stroke-width="1.500"/><g class="pse-turn"><circle cx="20" cy="20" r="7" ${S} stroke-width="1.300"/><path d="M20 13v14M13.900 16.500l12.200 7M13.900 23.500l12.200-7" ${S} stroke-width="1.300"/><circle cx="20" cy="20" r="2.300" fill="currentColor"/></g>${[0, 60, 120, 180, 240, 300].map(a => { const [x, y] = P(14.2, a + 30); return `<circle cx="${f(x)}" cy="${f(y)}" r="1" fill="currentColor"/>`; }).join('')}`
  };
  const css = `.pse{animation:none!important;transform:none!important;overflow:visible}
.ps-portal .pse{width:48px!important;height:48px!important;flex:none}
.pse .pse-spin,.pse .pse-turn,.pse .pse-ring,.pse .pse-pulse,.pse .pse-drift{transform-box:view-box;transform-origin:20px 20px}
.pse .pse-ring{transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:no-preference){
.pse .pse-spin{animation:pse-spin 5s linear infinite}
.pse .pse-turn{animation:pse-turn 7s ease-in-out infinite}
.pse .pse-ring{animation:pse-ring 2.6s ease-out infinite}
.pse .pse-pulse{animation:pse-pulse 2.8s ease-in-out infinite}
.pse .pse-drift{animation:pse-drift 9s ease-in-out infinite}}
@keyframes pse-spin{to{transform:rotate(360deg)}}
@keyframes pse-turn{0%,100%{transform:rotate(-24deg)}50%{transform:rotate(36deg)}}
@keyframes pse-ring{0%{transform:scale(.5);opacity:1}100%{transform:scale(1.5);opacity:0}}
@keyframes pse-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes pse-drift{0%,100%{transform:translate(-2.5px,1px)}50%{transform:translate(2.5px,-1px)}}`;
  function mount() {
    let n = 0;
    for (const sel in ART) { const svg = document.querySelector(sel); if (!svg || svg.classList.contains('pse')) continue; svg.setAttribute('viewBox', '0 0 40 40'); svg.innerHTML = (frame + ART[sel]).replace(/(\.\d)00(?!\d)/g, '$1'); svg.classList.add('pse'); n++; }
    if (n && !document.getElementById('pse-css')) { const st = document.createElement('style'); st.id = 'pse-css'; st.textContent = css; document.head.appendChild(st); }
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', mount); else mount();
})();
