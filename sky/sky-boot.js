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
  /* "THE SKY THAT NIGHT": a quiet line for any dossier with a known day and place. Sun, Moon and planets only (they can be
     calculated for any date). parse() accepts "1969-01-06", "6 January 1969", "18–19 September 1976" (first day),
     "November 17, 1986". No day, no line. Years before 1600 are left out: the calendar in old sources is uncertain. */
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function parseDay(str) {
    const t = String(str || ''); let y, mo, d, m;
    if ((m = t.match(/^(\d{4})-(\d{2})-(\d{2})/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = t.match(/\b(\d{1,2})(?:\s*[–-]\s*\d{1,2})?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})\b/))) { d = +m[1]; mo = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1; y = +m[3]; }
    else if ((m = t.match(/\b([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:\s*[–-]\s*\d{1,2})?,\s*(\d{4})\b/))) { mo = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1; d = +m[2]; y = +m[3]; }
    if (!y || !mo || !d || d > 31 || y < 1600 || y > new Date().getFullYear()) return null;
    return { y, mo, d };
  }
  /* 17:00 by the Sun at that longitude, so the whole evening and night follow: no time zone table is needed and none is implied */
  const eveningUTC = (p, lon) => new Date(Date.UTC(p.y, p.mo - 1, p.d, 17, 0) - Math.round(lon / 15 * 60) * 6e4);
  const escA = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* sky/sky-links.json: which records name a sky object as an explanation, built from their own text (tools/sky/build-links.mjs) */
  let links = null; const NAMES = { venus: 'Venus', jupiter: 'Jupiter', mars: 'Mars', moon: 'The Moon', stars: 'Bright stars', iss: 'The space station', starlink: 'Starlink', satellite: 'Satellites and rockets', meteor: 'Meteors and fireballs', aircraft: 'Aircraft' };
  const loadLinks = () => fetch(q('sky/sky-links.json')).then(r => r.json()).then(j => { links = j; }).catch(() => {});
  function line(date, lat, lon, name, key) {
    const p = parseDay(date), objs = key && links && links.records[key] || [];
    const night = p && isFinite(lat) && isFinite(lon) ? `<div class="ps-skyline"><span><b>THE SKY THAT NIGHT</b>Where the Moon and planets stood. This does not explain the case.</span><button type="button" data-skynight="${p.y}-${p.mo}-${p.d}" data-lat="${(+lat).toFixed(1)}" data-lon="${(+lon).toFixed(1)}" data-name="${escA(name || '')}">Check the sky</button></div>` : '';
    const named = objs.length ? `<div class="ps-skyline ps-skyline--obj"><span><b>NAMED IN THIS FILE</b>This file mentions ${objs.length === 1 ? 'an ordinary sky object' : 'ordinary sky objects'} among the explanations. See how each one looks.</span><span class="ps-skyobjs">${objs.map(o => `<button type="button" data-skycard="${o}">${NAMES[o] || o}</button>`).join('')}</span></div>` : '';
    return night + named;
  }
  document.addEventListener('click', e => {
    const c = e.target && e.target.closest && e.target.closest('[data-skycard]');
    if (c && !c.closest('.sk')) { e.preventDefault(); e.stopPropagation(); return go({ card: c.dataset.skycard, over: true }); }
    const b = e.target && e.target.closest && e.target.closest('[data-skynight]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const [y, mo, d] = b.dataset.skynight.split('-').map(Number), lon = +b.dataset.lon;
    go({ date: eveningUTC({ y, mo, d }, lon), lat: +b.dataset.lat, lon, name: b.dataset.name });
  }, true);
  { const st = document.createElement('style'); st.textContent = '.ps-skyline{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0;padding:12px 14px;border:1px solid rgba(147,165,255,.3);border-radius:10px;background:rgba(147,165,255,.06);font:400 13px/1.45 "Space Grotesk",ui-sans-serif,system-ui,sans-serif;color:rgba(226,232,255,.82);text-align:left}.ps-skyline b{display:block;font:700 11px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.16em;color:#aab8ff;margin-bottom:3px}.ps-skyline button{all:unset;box-sizing:border-box;flex:none;min-height:44px;padding:10px 14px;border-radius:999px;border:1px solid rgba(147,165,255,.6);font:700 12px/1.6 "Oxanium","Space Grotesk",sans-serif;letter-spacing:.1em;color:#dfe5ff;cursor:pointer;white-space:nowrap}.ps-skyline button:focus-visible{outline:2px solid #c8d1ff;outline-offset:2px}.ps-skyline--obj{display:grid}.ps-skyobjs{display:flex;flex-wrap:wrap;gap:8px}'; document.head.appendChild(st); }
  window.PSSkyNight = { parseDay, line };
  const idle = f => (window.requestIdleCallback || setTimeout)(f, { timeout: 4000 });
  function mount() {
    const b = tile(); if (!b || b.dataset.skyBound) return; b.dataset.skyBound = '1';
    b.addEventListener('click', () => go());
    const warm = () => idle(() => load().catch(() => {}));
    b.addEventListener('pointerenter', warm, { once: true, passive: true }); b.addEventListener('touchstart', warm, { once: true, passive: true });
    const start = () => setTimeout(() => idle(() => { loadLinks(); summary(); }), 2500);
    if (document.getElementById('power-gate')) addEventListener('pg:done', start, { once: true }); else start();
    addEventListener('sky:closed', () => setTimeout(summary, 400));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lastSum > 30 * 6e4) idle(summary); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  if (/^#sky(?:\/|$)/.test(location.hash)) { const start = () => go(); if (document.getElementById('power-gate')) addEventListener('pg:done', () => setTimeout(start, 450), { once: true }); else setTimeout(start, 400); }
})();
