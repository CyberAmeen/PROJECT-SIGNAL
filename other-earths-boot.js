/* PROJECT SIGNAL — OTHER EARTHS boot (eager, small). Binds the full-width Mission Control tile, draws a live mini planet into its
   porthole while the tile is on screen, and lazy-loads the deck. Deep link: #other-earths (or #other-earths/<world-id>). */
(() => {
  'use strict';
  const V = '20261205s1';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const H5 = document.documentElement;
  const css = () => new Promise(res => { if (document.getElementById('oe-css')) return res(); const l = document.createElement('link'); l.id = 'oe-css'; l.rel = 'stylesheet'; l.href = 'other-earths.css?v=' + V; l.onload = res; l.onerror = res; document.head.appendChild(l); });
  const jsP = {};
  const js = src => jsP[src] || (jsP[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?v=' + V; s.onload = res; s.onerror = () => { delete jsP[src]; rej(new Error(src)); }; document.head.appendChild(s); }));
  const core = () => Promise.all([js('other-earths-data.js'), js('other-earths-gl.js')]);
  let loading = null;
  const load = () => loading || (loading = Promise.all([css(), core().then(() => js('other-earths.js'))]).catch(e => { loading = null; throw e; }));

  /* ---------- live mini planet in the tile (only while visible; one tiny GL context, released when the deck opens) ---------- */
  const mini = { gl: null, raf: 0, on: false, i: 0, t0: 0, last: 0, swap: 0 };
  const coveredByDeck = () => H5.classList.contains('oe-open') || H5.classList.contains('sky-open') || H5.classList.contains('fc-open') || H5.classList.contains('fc-lifting') || H5.classList.contains('hk-lock') || H5.classList.contains('rc-lock') || document.body.classList.contains('vault-open') || document.body.classList.contains('lw-open') || !!document.querySelector('.wx:not([hidden])') || !!(document.getElementById('atlas-shell') && !document.getElementById('atlas-shell').hidden);
  function miniName() { const s = document.querySelector('#oe-launch .oe-sub'); if (s && window.OEData) s.title = 'In the porthole: ' + window.OEData.worlds[mini.i].name + ' · ' + window.OEData.worlds[mini.i].ly.toFixed(1) + ' light-years'; } // the line itself stays a plain description
  function miniStop(release) {
    cancelAnimationFrame(mini.raf); mini.raf = 0;
    if (release && mini.gl) { try { mini.gl.dispose(); } catch {} mini.gl = null; const w = document.querySelector('#oe-launch .oe-mini'); w && w.classList.remove('is-live'); const c = w && w.querySelector('canvas'); if (c) { const n = c.cloneNode(); c.replaceWith(n); } }
  }
  async function miniStart() {
    if (mini.raf || !mini.on || document.hidden || coveredByDeck()) return;
    const wrap = document.querySelector('#oe-launch .oe-mini'); if (!wrap) return;
    try { await core(); } catch { return; }
    if (!mini.on || document.hidden || coveredByDeck() || mini.raf) return;
    if (!mini.gl) {
      const c = wrap.querySelector('canvas');
      try { mini.gl = window.OEGL.create(c); } catch { return; }
      const W = window.OEData.worlds; let d = 0; try { d = +(sessionStorage.getItem('ps-oe-mini') || Math.floor(Math.random() * W.length)); } catch {}
      mini.i = d % W.length; mini.gl.setWorld(W[mini.i]); miniName(); mini.gl.setView({ dist: 3.55, pitch: 0.18, yaw: 0.35 }); mini.gl.resize(); mini.swap = performance.now() + 14000;
      wrap.classList.add('is-live');
    }
    const still = RM();
    const step = t => {
      mini.raf = still ? 0 : requestAnimationFrame(step);
      if (!still && t - mini.last < 33) return; mini.last = t; // ~30 fps is plenty for a 64 px porthole
      if (!still && t > mini.swap) { const W = window.OEData.worlds; mini.i = (mini.i + 1) % W.length; try { sessionStorage.setItem('ps-oe-mini', String(mini.i)); } catch {} mini.gl.setWorld(W[mini.i]); miniName(); mini.swap = t + 14000; }
      mini.gl.setView({ yaw: 0.35 + (still ? 0 : t / 1000 * 0.12) }); mini.gl.render(still ? 4000 : t);
    };
    if (still) step(4000); else mini.raf = requestAnimationFrame(step);
  }
  function miniSync() { if (mini.on && !document.hidden && !coveredByDeck()) miniStart(); else miniStop(coveredByDeck() && !(H5.classList.contains('hk-lock') && !document.body.classList.contains('vault-open') && !document.body.classList.contains('lw-open') && !document.body.classList.contains('stream-active'))); } // a sheet only pauses the porthole; a deck releases it

  function bind(b) {
    if (b.dataset.oeBound) return; b.dataset.oeBound = '1';
    b.addEventListener('click', () => { try { window.SignalAudio && window.SignalAudio.unlock(); } catch {} go(); });
    const warm = () => (window.requestIdleCallback || setTimeout)(() => load().catch(() => {}), { timeout: 800 });
    b.addEventListener('pointerenter', warm, { once: true, passive: true }); b.addEventListener('touchstart', warm, { once: true, passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { mini.on = es[es.length - 1].isIntersecting; (window.requestIdleCallback || setTimeout)(miniSync, { timeout: 600 }); }, { rootMargin: '80px' }).observe(b);
    document.addEventListener('visibilitychange', miniSync);
    new MutationObserver(miniSync).observe(H5, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(miniSync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  async function go(opts) {
    const b = document.getElementById('oe-launch'); b && b.classList.add('is-loading');
    try { await load(); miniStop(true); window.PSOtherEarths && window.PSOtherEarths.open(opts || {}); }
    catch { const s = b && b.querySelector('.oe-sub'); if (s) s.textContent = 'Connection lost — tap to try again.'; }
    finally { b && b.classList.remove('is-loading'); }
  }
  window.__oeOpen = go; window.__oeLoad = load;
  const mount = () => { const b = document.getElementById('oe-launch'); if (b) bind(b); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  const deep = () => { const m = location.hash.match(/^#other-earths(?:\/([a-z0-9-]+))?/); if (!m) return; const start = () => go({ id: m[1] }); if (document.getElementById('power-gate')) addEventListener('pg:done', () => setTimeout(start, 450), { once: true }); else setTimeout(start, 400); };
  deep();
})();
