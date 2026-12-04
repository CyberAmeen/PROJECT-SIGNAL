/* PROJECT SIGNAL — GLOBAL ATLAS boot (eager, tiny): adds the ◎ WORLD control to the Atlas and loads the globe on demand. */
(() => {
  'use strict';
  const V = '20261204j3'; let loading = null;
  const css = () => new Promise(res => { if (document.getElementById('wx-css')) return res(); const l = document.createElement('link'); l.id = 'wx-css'; l.rel = 'stylesheet'; l.href = 'atlas-world.css?v=' + V; l.onload = res; l.onerror = res; document.head.appendChild(l); });
  const js = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?v=' + V; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const idx = () => window.PSWorldIndex ? Promise.resolve() : fetch('data/world/index.json?v=' + V).then(r => { if (!r.ok) throw new Error('world index ' + r.status); return r.json(); }).then(j => { window.PSWorldIndex = j; });
  window.__worldV = V;
  const load = () => loading || (loading = Promise.all([css(), idx().then(() => js('atlas-world.js'))]).catch(e => { loading = null; throw e; }));
  async function openWorld(opts) {
    const sh = document.getElementById('atlas-shell');
    if (sh && sh.hidden) { // open the Atlas first, skip its boot, then pull back to the globe
      document.getElementById('atlas-launch')?.click(); const t0 = performance.now();
      await new Promise(r => { const w = () => (!sh.hidden || performance.now() - t0 > 3000) ? r() : requestAnimationFrame(w); w(); });
      setTimeout(() => { try { window.__atlasAscension && window.__atlasAscension.skipBoot(); } catch {} }, 120); await new Promise(r => setTimeout(r, 650));
    }
    await load(); window.PSWorld && window.PSWorld.open(opts || {});
  }
  window.__worldOpen = openWorld; window.__worldLoad = load;
  function add() {
    const tools = document.querySelector('#atlas-shell .map-tools'); if (!tools || tools.querySelector('#world-view')) return;
    const b = document.createElement('button'); b.id = 'world-view'; b.type = 'button'; b.innerHTML = (window.PSI ? PSI('globe', 'atlas', 'psi-gap') : '') + 'WORLD'; b.setAttribute('aria-label', 'Open the global atlas');
    b.addEventListener('click', () => openWorld()); b.addEventListener('pointerenter', () => load().catch(() => {}), { once: true });
    tools.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
  if (/^#world(\/|$)/.test(location.hash)) { const c = location.hash.split('/')[1]; try { history.replaceState(null, '', location.pathname + location.search); } catch {} const go = () => setTimeout(() => openWorld(c ? { case: c } : undefined), 450); if (document.getElementById('power-gate')) { addEventListener('pg:done', go, { once: true }); setTimeout(() => dispatchEvent(new Event('ps:quickboot')), 60); } else go(); }
})();
