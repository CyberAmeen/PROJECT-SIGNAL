/* THE SKY TONIGHT: the small part that loads with the page. It binds the Mission Control tile, opens the deck on
   demand (styles, data module, cards and screen are fetched only then), answers #sky and projectsignal://open/sky,
   and, once a place has been chosen, writes tonight's one-line summary on the tile and a TODAY row when something
   notable is due. The summary is calculated on the device in the same worker; the worker is stopped straight after. */
(() => {
  'use strict';
  const V = (document.currentScript && document.currentScript.src.match(/[?&]v=([\w.-]+)/) || [])[1] || '';
  const q = f => f + (V ? '?v=' + V : '');
  const css = href => { if (document.querySelector(`link[data-sky="${href}"]`)) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = q(href); l.dataset.sky = href; document.head.appendChild(l); };
  const js = src => new Promise((res, rej) => { if (document.querySelector(`script[data-sky="${src}"]`)) return res(); const s = document.createElement('script'); s.src = q(src); s.dataset.sky = src; s.onload = res; s.onerror = () => { s.remove(); rej(new Error(src)); }; document.head.appendChild(s); });
  let all = null, data = null;
  const loadData = () => data || (data = js('sky/sky-data.js').catch(e => { data = null; throw e; }));
  const load = () => all || (all = (async () => { css('sky/sky.css'); await loadData(); await Promise.all([js('sky/sky-cards.js'), js('sky/sky.js')]); })().catch(e => { all = null; throw e; }));
  const tile = () => document.getElementById('sky-launch'), sub = () => { const t = tile(); return t && t.querySelector('.oe-sub'); };
  const T = iso => new Date(Math.round(Date.parse(iso) / 6e4) * 6e4).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  async function go(opts) {
    const b = tile(); b && b.classList.add('is-loading');
    try { await load(); window.PSSkyDeck.open(opts || {}); }
    catch { const s = sub(); if (s) s.textContent = 'Could not load. Tap to try again.'; }
    finally { b && b.classList.remove('is-loading'); }
  }
  window.__skyOpen = go; window.__skyLoad = load;

  /* the tile's line and the TODAY row */
  let lastSum = 0, summing = false;
  async function summary() {
    let has = false; try { has = !!localStorage.getItem('ps-sky-place'); } catch {}
    const s = sub(); if (!s) return;
    if (!has) { s.textContent = 'See what is really overhead.'; todayRow(null); return; }
    if (summing || (window.PSSkyDeck && window.PSSkyDeck.isOpen())) return; summing = true;
    try {
      await loadData(); const d = await window.PSSky.tonight(); lastSum = Date.now();
      const bits = [], now = Date.now(), up = d.planets.filter(p => p.visible && Date.parse(p.visibleFrom) <= now + 6e4).sort((a, b) => a.mag - b.mag)[0], vis = up || d.planets.filter(p => p.visible).sort((a, b) => Date.parse(a.visibleFrom) - Date.parse(b.visibleFrom))[0];
      if (vis) bits.push(Date.parse(vis.visibleFrom) <= now + 6e4 && vis.set && Date.parse(vis.set) > now ? `${vis.name} sets ${T(vis.set)}` : `${vis.name} from ${T(vis.visibleFrom)}`);
      const st = d.passes.find(p => (p.id === 'iss' || p.id === 'tiangong') && Date.parse(p.end) > now);
      if (st) bits.push(`${st.id === 'iss' ? 'Space station' : 'Tiangong'} ${T(st.start)}`);
      if (!bits.length && d.moon.visible) bits.push(`Moon, ${d.moon.phase.toLowerCase()}`);
      s.textContent = bits.length ? bits.join(' · ') : 'Nothing bright is due tonight. See the full sky.';
      // notable in the next 12 hours: a station pass above 40 degrees, a Starlink train, or a shower's peak night
      const soon = t => Date.parse(t) > now && Date.parse(t) < now + 12 * 3600e3;
      const hi = d.passes.find(p => (p.id === 'iss' || p.id === 'tiangong') && p.peakAlt >= 40 && soon(p.start)), tr = d.trains.find(p => soon(p.start)), sh = d.showers.find(x => x.visible && x.daysToPeak === 0);
      todayRow(hi ? { t: `${hi.name} at ${T(hi.start)}`, s: `${hi.peakAlt >= 75 ? 'Almost overhead' : 'High'} in the ${hi.peakDir}` } : tr ? { t: `Starlink train at ${T(tr.start)}`, s: `Toward the ${tr.peakDir}` } : sh ? { t: `${sh.name} peak tonight`, s: `Best around ${T(sh.bestAt)}` } : null);
    } catch {} finally { summing = false; try { if (!(window.PSSkyDeck && window.PSSkyDeck.isOpen())) window.PSSky.stop(); } catch {} }
  }
  function todayRow(x) {
    const strip = document.querySelector('.hk-today'); let r = document.querySelector('.hk-trow.hk-sky');
    if (!x || !strip) { r && r.remove(); return; }
    if (!r) { r = document.createElement('button'); r.type = 'button'; r.className = 'hk-trow hk-sky'; r.innerHTML = '<span class="k">THE SKY TONIGHT</span><b class="t"></b><span class="s"></span>'; r.addEventListener('click', () => go()); strip.appendChild(r); }
    r.querySelector('.t').textContent = x.t; r.querySelector('.s').textContent = x.s;
  }
  const idle = f => (window.requestIdleCallback || setTimeout)(f, { timeout: 4000 });
  function mount() {
    const b = tile(); if (!b || b.dataset.skyBound) return; b.dataset.skyBound = '1';
    b.addEventListener('click', () => go());
    const warm = () => idle(() => load().catch(() => {}));
    b.addEventListener('pointerenter', warm, { once: true, passive: true }); b.addEventListener('touchstart', warm, { once: true, passive: true });
    const start = () => setTimeout(() => idle(summary), 2500);
    if (document.getElementById('power-gate')) addEventListener('pg:done', start, { once: true }); else start();
    addEventListener('sky:closed', () => setTimeout(summary, 400));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lastSum > 30 * 6e4) idle(summary); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  if (/^#sky(?:\/|$)/.test(location.hash)) { const start = () => go(); if (document.getElementById('power-gate')) addEventListener('pg:done', () => setTimeout(start, 450), { once: true }); else setTimeout(start, 400); }
})();
