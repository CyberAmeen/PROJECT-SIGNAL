/* PROJECT SIGNAL — THE LONG WATCH (Project Signal Chronology)
   A journey from the first carved sky-watchers to this month's declassified files.
   · Native scroll is the time machine: one passive listener stores scrollTop; one rAF loop reads cached geometry.
   · Era backdrops: only the current era ±1 is mounted. Card images attach inside a ±2.5-screen window and are
     released beyond it, so memory stays flat across the whole journey and back.
   · Everything animated is transform/opacity, plus two small canvases (ambient particles, corner globe) at capped DPR.
   · Reduced motion: no descent, no particles, no parallax; content and integrity are identical.
   · Sound only when site audio is already live. Never autoplays from silence. */
(() => {
  'use strict';
  if (window.LongWatch) return;
  const D = window.LW_DATA; if (!D) return;
  const ERAS = D.eras, EV = D.events, MOT = D.motifs, BAD = D.badges;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => RM.matches;
  const SA = () => window.SignalAudio;
  // GLOBAL ATLAS: Long Watch entries outside the U.S. that have a world hub
  const WORLD = {"pori": "w-pori","manises": "w-manises","florence": "w-florence","berwyn": "w-berwyn","taylor": "w-dechmont","canary": "w-canary","brazil1986": "w-brazil1986","hangzhou": "w-hangzhou","naga": "w-naga","yukon": "w-yukon","pokhara": "w-pokhara","minmin": "w-minmin","fortbeaufort": "w-fortbeaufort","leadmasks": "w-leadmasks","tully": "w-tully","bonilla": "w-bonilla", "belgium": "w-belgium", "rendlesham": "w-rendlesham", "hessdalen": "w-hessdalen", "ghostrockets": "w-ghostrockets", "tehran": "w-tehran", "ariel": "w-ariel", "westall": "w-westall", "valentich": "w-valentich", "colares": "w-colares", "varginha": "w-varginha", "shag": "w-shag", "nuremberg": "w-nuremberg", "basel": "w-basel", "utsurobune": "w-utsuro", "azuma": "w-azuma", "shenkuo": "w-shenkuo", "joseon": "w-joseon", "livy": "w-livy", "sigiburg": "w-sigiburg", "valcamonica": "w-valcamonica"};
  const audible = () => { const s = SA(); return !!(s && s.live && s.live()); };
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch {} } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const fmtYear = y => { y = Math.round(y); if (y < 0) return { n: -y, s: 'BCE' }; if (y === 0) y = 1; return { n: y, s: y < 1000 ? 'CE' : '' }; }; // data uses historical years: -218 = 218 BCE
  const yearLabel = y => { const f = fmtYear(y); return f.n + (f.s ? ' ' + f.s : ''); };
  const eraIx = Object.fromEntries(ERAS.map((e, i) => [e.id, i]));
  const ERA_ACC = { deep: '#e88a3c', ancient: '#e3b65a', medieval: '#d8a64a', woodblock: '#ff6a4d', press: '#efd9a8', bluebook: '#e0c98a', broadcast: '#8fb8ff', sensor: '#3dffb0' };

  /* ── VISIONS: every entry has a hero (a real image, or an original rendering that is always labelled) ── */
  const VIS = window.LW_VISUALS || {}, IMG_BASE = 'lw/img/';
  const heroOf = e => (VIS[e.id] || [])[0] || null;
  const sizeFor = (v, w) => v.sizes.includes(w) ? w : v.sizes[v.sizes.length - 1];
  const pic = (v, w, lazy = true, cls = '') => { const a = `${IMG_BASE}${v.key}-${sizeFor(v, w)}`, d = lazy ? 'data-' : ''; return `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" ${d}srcset="${a}.avif"><source type="image/webp" ${d}srcset="${a}.webp"><img alt="${esc(v.caption)}" decoding="async" ${d}src="${a}.webp" width="${v.w}" height="${v.h}"></picture>`; };
  /* a file the browser cannot decode never leaves a blank: drop the AVIF source and use the WebP */
  const picFallback = img => { img.addEventListener('error', () => { const pc = img.parentNode; if (!pc || img.dataset.fb) return; img.dataset.fb = 1; pc.querySelectorAll('source').forEach(x => x.remove()); const w = img.getAttribute('src') || img.dataset.src; if (w) img.src = w.replace(/\.avif$/, '.webp'); }); };
  let avifOK = null;
  const avifTest = new Promise(res => { const i = new Image(); i.onload = () => res(avifOK = i.width > 0); i.onerror = () => res(avifOK = false); i.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A='; });
  const urlOf = (v, w) => `${IMG_BASE}${v.key}-${sizeFor(v, w)}.${avifOK ? 'avif' : 'webp'}`;
  /* heroes near the reading position are fetched and decoded ahead of time, so a reveal never waits; pruned beyond the window */
  const pre = new Map();
  function preloadAround(i) {
    if (avifOK === null) { avifTest.then(() => preloadAround(i)); return; }
    for (let k = i - 1; k <= i + 2; k++) { const e = EV[k], v = e && heroOf(e); if (!v || pre.has(k)) continue; const im = new Image(); im.decoding = 'async'; im.src = urlOf(v, 1280); if (im.decode) im.decode().catch(() => {}); pre.set(k, im); }
    for (const k of [...pre.keys()]) if (k < i - 3 || k > i + 4) pre.delete(k); // just drop the reference: clearing src mid-decode kept the element alive
  }

  /* ================================================================ DOM */
  let shell, scroller, track, bgs, amb, fx, hud, odo, odoEra, globeEl, globeCv, globeLbl, rail, motifsEl, threadBar, sheet, scrim, threadsSvg, finale;
  const items = []; // { e, el, card, img, top, h, cy, side }
  const eraSecs = []; // { el, top, ghost }
  let built = false;
  function svgIcon(d) { return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }
  function build() {
    if (built) return; built = true;
    shell = document.createElement('div'); shell.id = 'lw-shell'; shell.hidden = true;
    shell.setAttribute('role', 'dialog'); shell.setAttribute('aria-modal', 'true'); shell.setAttribute('aria-label', 'The Long Watch: a chronology of reported sky phenomena');
    const SG = D.saga || { cold: [], acts: [], bridges: {}, beats: {} };
    const actOf = id => SG.acts.find(a => a.eras.includes(id));
    const bridge = e => SG.bridges[e.id] ? `<p class="lw-bridge"><span>${esc(SG.bridges[e.id])}</span></p>` : '';
    const beat = e => SG.beats[e.id] ? `<div class="lw-beat"><p>${esc(SG.beats[e.id])}</p></div>` : '';
    const actCard = a => `<section class="lw-act" aria-label="Act ${a.id}: ${esc(a.title)}"><div><small>ACT ${a.id}</small><h2>${esc(a.title)}</h2><em>${esc(a.span)}</em>${a.open.map(l => `<p>${esc(l)}</p>`).join('')}</div></section>`;
    const actEnd = a => `<section class="lw-actend" aria-label="End of act ${a.id}"><div><small>THE TURNING POINT</small><p class="turn">${esc(a.turn)}</p><p class="cliff">${esc(a.cliff)}</p></div></section>`;
    const eraHTML = ERAS.map(era => {
      const list = EV.filter(e => e.era === era.id), act = actOf(era.id);
      const first = act && act.eras[0] === era.id, last = act && act.eras[act.eras.length - 1] === era.id;
      if (act) ACT_LABEL[era.id] = 'Act ' + act.id;
      return `${first ? actCard(act) : ''}<section class="lw-era" data-era="${era.id}" aria-labelledby="lw-era-${era.id}">
        <header class="lw-era-card"><div class="ghost" aria-hidden="true">${esc(era.name.split(' ').pop())}</div>
          <div class="span">${esc(yearLabel(era.from))} — ${era.to >= 2026 ? 'TODAY' : esc(yearLabel(era.to))}</div>
          <h2 id="lw-era-${era.id}">${esc(era.title)}</h2><div class="name">${esc(era.name)}</div><p>${esc(era.line)}</p></header>
        <div class="lw-list">${list.map(e => bridge(e) + cardHTML(e) + beat(e) + (MIR_AFTER[e.id] ? mirrorHTML(MIR_AFTER[e.id]) : '')).join('')}</div></section>${last ? actEnd(act) : ''}`;
    }).join('');
    shell.innerHTML = `
      <div class="lw-bgs" aria-hidden="true"></div>
      <canvas class="lw-amb" aria-hidden="true"></canvas>
      <div class="lw-scroll" tabindex="-1"><div class="lw-track">
        <svg class="lw-threads" aria-hidden="true"></svg>
        <section class="lw-prologue lw-cold">
          ${SG.cold.map((c, k) => `<div class="lw-co${c.big ? ' is-big' : ''}">${c.k ? `<small>${esc(c.k)}</small>` : ''}${c.big ? `<b>${esc(c.big)}</b>` : ''}<p>${esc(c.t)}</p>${c.hint ? '<div class="hint"><i></i>Scroll to travel back</div>' : ''}${k === 0 ? '<button type="button" class="lw-resume" hidden></button><div class="hint hint--first"><i></i>Scroll to begin</div>' : ''}</div>`).join('')}
          <div class="lw-co lw-co-title"><div class="k">Watch Deck · Project Signal</div>
            <h1>THE LONG WATCH<span>A history of looking up, in five acts</span></h1>
            <p class="lw-integrity">Some of these accounts are well documented. Some are legends, and a few are hoaxes. Every entry tells you which, and what the doubters say.</p></div>
        </section>
        ${eraHTML}
        <section class="lw-finale" aria-labelledby="lw-fin-h">
          <div class="k" id="lw-fin-h">Epilogue · The Watch Continues</div>
          <div class="lw-const"><canvas aria-hidden="true"></canvas></div>
          <div class="lw-tl" aria-hidden="true"></div>
          <p class="lw-stat"></p>
          <p class="lw-close-lines">${(SG.epilogue ? SG.epilogue.lines : []).map(l => `<span>${esc(l)}</span>`).join('')}</p>
          <div class="lw-keep"><small>KEEP WATCHING</small><div><button type="button" data-keep="atlas">The Atlas: see where</button><button type="button" data-keep="vault">The Vault: read the files</button><button type="button" data-keep="fc">First Contact: the briefing</button></div></div>
          <button class="lw-return" type="button">${svgIcon('M15 6l-6 6 6 6')}Return to the Observation Deck</button>
          <p class="lw-sources-note">Every entry links to its sources. Images: Wikimedia Commons, public domain or free licence, credited in each record.</p>
        </section>
      </div></div>
      <div class="lw-fx" aria-hidden="true"><i class="vig"></i><i class="grain"></i><i class="scan"></i><i class="track"></i><i class="hud"></i><i class="osd">PLAY ${PSI('play','watch', 'psi-gap')}<span></span></i></div>
      <header class="lw-hud">
        <button class="lw-iconbtn lw-x" type="button" aria-label="Leave the Long Watch">${svgIcon('M6 6l12 12M18 6L6 18')}</button>
        <div class="lw-odo" role="button" tabindex="0" aria-label="Jump to an era"><div class="lw-odo-row" aria-hidden="true"><span class="lw-digits"></span><span class="lw-sfx"></span></div><div class="lw-odo-era" aria-live="polite"></div></div>
        <button class="lw-iconbtn lw-thr" type="button" aria-pressed="false" aria-label="Pattern threads" aria-expanded="false">${svgIcon('M4 18c4-10 8 4 12-6s4-6 4-6M4 18h0M20 6h0')}</button>
      </header>
      <div class="lw-motifs" hidden role="dialog" aria-label="Pattern threads"><h3>Pattern threads</h3><p>Follow one motif through every era. Matching records light up and a thread joins them.</p><div class="chips"></div></div>
      <div class="lw-threadbar" role="status"><span></span><button type="button">Clear</button></div>
      <nav class="lw-rail" aria-label="Eras">${ERAS.map((e, i) => `<button type="button" data-i="${i}" style="color:${ERA_ACC[e.id]}"><span>${esc(e.name)}</span><i></i></button>`).join('')}</nav>
      <div class="lw-tally" aria-live="off"><b>0</b> accounts · <b>0</b> continents · <b>0</b> centuries</div>
      <div class="lw-globe" aria-hidden="true"><canvas width="208" height="208"></canvas><span></span></div>
      <div class="lw-scrim"></div>
      <aside class="lw-sheet" role="dialog" aria-modal="true" aria-labelledby="lw-sheet-title"><div class="lw-sheet-head"><i class="grab"></i><span class="lw-sy" aria-hidden="true">${Array.from({ length: 4 }, () => `<span class="lw-sy-d"><span>${'0123456789'.split('').map(d => `<b>${d}</b>`).join('')}</span></span>`).join('')}<small></small></span><span class="crumb"></span><button class="lw-iconbtn lw-sheet-x" type="button" aria-label="Close record">${svgIcon('M6 6l12 12M18 6L6 18')}</button></div><div class="lw-sheet-body"></div></aside>`;
    document.body.appendChild(shell);
    scroller = shell.querySelector('.lw-scroll'); track = shell.querySelector('.lw-track'); bgs = shell.querySelector('.lw-bgs'); amb = shell.querySelector('.lw-amb'); fx = shell.querySelector('.lw-fx');
    hud = shell.querySelector('.lw-hud'); odo = shell.querySelector('.lw-digits'); odoEra = shell.querySelector('.lw-odo-era');
    globeEl = shell.querySelector('.lw-globe'); globeCv = globeEl.querySelector('canvas'); globeLbl = globeEl.querySelector('span');
    rail = shell.querySelector('.lw-rail'); motifsEl = shell.querySelector('.lw-motifs'); threadBar = shell.querySelector('.lw-threadbar');
    sheet = shell.querySelector('.lw-sheet'); scrim = shell.querySelector('.lw-scrim'); threadsSvg = shell.querySelector('.lw-threads'); finale = shell.querySelector('.lw-finale');
    shell.querySelectorAll('.lw-era').forEach(el => eraSecs.push({ el, top: 0, ghost: el.querySelector('.ghost') }));
    shell.querySelectorAll('.lw-item').forEach(el => { const i = +el.dataset.i; items.push({ e: EV[i], el, card: el.querySelector('.lw-card'), img: el.querySelector('img'), top: 0, h: 0, cy: 0 }); });
    // motif chips with counts
    shell.querySelector('.lw-motifs .chips').innerHTML = Object.entries(MOT).map(([k, v]) => `<button class="lw-chip" type="button" data-m="${k}" aria-pressed="false">${esc(v)}<b>${EV.filter(e => e.motifs.includes(k)).length}</b></button>`).join('');
    buildOdo(); buildTimeline(); wire(); mmWire();
  }
  const ACT_LABEL = {};
  function cardHTML(e) {
    const i = EV.indexOf(e), v = heroOf(e), b = BAD[e.badge];
    return `<div class="lw-item" data-i="${i}"><button class="lw-card" type="button" data-i="${i}" aria-label="${esc(e.title)}, ${esc(e.date)}. ${esc(b.label)}. Open record">
      <span class="lw-card-media" style="--lq:url('${v.lqip}')">${pic(v, 640)}<span class="kind${v.real ? '' : ' rend'}">${esc(v.real ? v.kind : "Artist's rendering")}</span></span>
      <span class="lw-card-body"><span class="lw-card-date">${esc(e.date)}</span><span class="lw-card-title">${esc(e.title)}</span><span class="lw-card-hook">${esc(e.saga ? e.saga.headline : e.hook)}</span>
      <span class="lw-card-meta"><b class="lw-badge lw-badge--${e.badge}">${esc(b.label)}</b><span>${esc(e.place)}${e.region && !e.place.includes(e.region) ? ' · ' + esc(e.region) : ''}</span><span class="lw-card-more" aria-hidden="true">Open${PSI('ext','watch', 'psi-after')}</span></span></span></button></div>`;
  }

  /* ================================================================ ODOMETER */
  let digitEls = [], sfxEl, lastYearShown = null, digitCount = 0;
  function buildOdo() {
    // 0–9 plus a trailing 0, so a strip can roll from 9 back to 0 without jumping
    odo.innerHTML = Array.from({ length: 4 }, () => `<span class="lw-digit"><span>${'01234567890'.split('').map(d => `<b>${d}</b>`).join('')}</span></span>`).join('');
    digitEls = [...odo.querySelectorAll('.lw-digit')].map(el => ({ el, strip: el.firstChild, pos: -1 })); sfxEl = shell.querySelector('.lw-sfx');
  }
  /* A true odometer: scroll drives a fractional year; each wheel's position is continuous (the lower wheel's last
     unit carries the next one over), written straight to transform. No CSS transitions are restarted per frame. */
  function setOdo(y) {
    let n = y < 0 ? -y : Math.max(1, y); n = Math.min(9999, n);
    const f = fmtYear(y), key = f.n + f.s; lastYearShown = key;
    const cnt = String(Math.round(n)).length;
    if (cnt !== digitCount) { digitCount = cnt; digitEls.forEach((d, i) => d.el.classList.toggle('off', i < 4 - cnt)); }
    for (let i = 0; i < 4; i++) {
      const k = 3 - i, p10 = 10 ** k, d = digitEls[i];
      let v = Math.floor(n / p10) % 10;
      const rem = n % p10, carry = rem - (p10 - 1); if (k > 0 && carry > 0) v += carry; else if (k === 0) v = n % 10;
      const pos = Math.round(v * 100) / 100; if (pos === d.pos) continue; d.pos = pos;
      d.strip.style.transform = `translate3d(0,${(-pos * 100 / 11).toFixed(3)}%,0)`;
    }
    if (sfxEl.textContent !== f.s) sfxEl.textContent = f.s;
  }

  /* ================================================================ GEOMETRY (measured on open/resize only) */
  let vh = 800, vw = 400, contentH = 0, finaleTop = 0;
  function measure() {
    vh = scroller.clientHeight; vw = scroller.clientWidth;
    // offset chains ignore the reveal transforms, so geometry is exact before cards animate in
    const off = el => { let y = 0, x = 0; while (el && el !== track) { y += el.offsetTop; x += el.offsetLeft; el = el.offsetParent; } return [x, y]; };
    for (const s of eraSecs) s.top = off(s.el)[1];
    for (const it of items) { const [x, y] = off(it.card); it.top = y; it.h = it.card.offsetHeight; it.cy = y + it.h * 0.5; it.left = x; it.right = x + it.card.offsetWidth; }
    finaleTop = off(finale)[1]; contentH = track.scrollHeight;
    sizeAmb(); dioFrame(); for (const el of bgLayers.values()) dioLayout(el); if (thread.motif) drawThreads(thread.motif, false);
  }

  /* ================================================================ LIVING DIORAMAS (PRISM part 3)
     Five painted depth layers per era (sky, distant land, midground, near, foreground), original art, bottom-anchored
     in a 2.4:1 frame that is cropped to the centre on phones. Only the current and next era hold images; parallax and
     the layer-by-layer era change write transform/opacity only. Reduced motion: still dioramas, no lights. */
  const DIO = {"deep":{"h":[1.0,0.806,0.441,0.496,0.215],"lights":[{"k":"fire","layer":3,"x":0.7916666666666666,"y":0.93}]},"ancient":{"h":[1.0,0.458,0.608,0.332,0.281],"lights":[{"k":"torch","layer":3,"x":0.23333333333333334,"y":0.68},{"k":"torch","layer":3,"x":0.7666666666666667,"y":0.68}]},"medieval":{"h":[1.0,0.344,0.708,0.308,0.722],"lights":[]},"woodblock":{"h":[1.0,0.663,0.45,0.228,0.184],"lights":[]},"press":{"h":[1.0,0.488,0.618,0.128,0.188],"lights":[]},"bluebook":{"h":[1.0,0.368,0.448,0.191,0.366],"lights":[{"k":"head","layer":3,"x":0.575,"y":0.895}]},"broadcast":{"h":[1.0,0.468,0.481,0.342,0.178],"lights":[{"k":"street","layer":3,"x":0.215,"y":0.686},{"k":"street","layer":3,"x":0.8316666666666667,"y":0.686},{"k":"head","layer":3,"x":0.55,"y":0.935}]},"sensor":{"h":[1.0,0.348,0.628,0.199,0.158],"lights":[{"k":"blink","layer":2,"x":0.6829166666666666,"y":0.382},{"k":"blink","layer":1,"x":0.1925,"y":0.662},{"k":"blink","layer":4,"x":0.895,"y":0.856}]}};
  const DEPTH = [0.03, 0.08, 0.15, 0.24, 0.36], dioSize = () => (vw >= 900 || devicePixelRatio > 2.5 && vw > 600) ? 2400 : 1200;
  let dioF = { fw: 0, fh: 0 };
  function dioFrame() { const fh = Math.max(vw / 2.4, vh * .62); dioF = { fw: fh * 2.4, fh }; }
  function dioMount(el, i) {
    if (el._dio || !DIO[ERAS[i].id]) return; const id = ERAS[i].id, m = DIO[id], w = dioSize();
    const box = document.createElement('div'); box.className = 'lw-dio';
    box.innerHTML = m.h.map((h, k) => `<img class="dl d${k}" alt="" decoding="async" src="lw/dio/${id}-${k}-${w}.webp">`).join('') +
      m.lights.map(l => `<i class="lt lt-${l.k}" data-l="${l.layer}" data-x="${l.x}" data-y="${l.y}"></i>`).join('') + `<i class="atm atm-${id}"></i>`;
    el.appendChild(box); el._dio = { box, imgs: [...box.querySelectorAll('.dl')], lights: [...box.querySelectorAll('.lt')], h: m.h, op: [], tf: [] };
    dioLayout(el);
  }
  function dioUnmount(el) { if (!el._dio) return; el._dio.box.remove(); el._dio = null; }
  function dioLayout(el) {
    const D = el._dio; if (!D) return; const { fw, fh } = dioF;
    D.imgs.forEach((im, k) => { if (k === 0) return; im.style.width = fw + 'px'; im.style.marginLeft = (-fw / 2) + 'px'; });
    D.lights.forEach(l => { l._x = (+l.dataset.x - .5) * fw; l._y = -(1 - +l.dataset.y) * fh; l._k = +l.dataset.l; });
    D.tf = [];
  }
  // p: progress through this era (0..1); w: how present the era is (1 = current, 0 = gone); dir: +1 arriving, -1 leaving
  function dioPose(el, p, w, dir) {
    const D = el._dio; if (!D) return; const still = reduced();
    for (let k = 0; k < 5; k++) {
      const stage = dir > 0 ? clamp(w * 1.7 - k * .16, 0, 1) : clamp(w * 1.7 - (4 - k) * .16, 0, 1);  // arrive far→near, leave near→far
      const op = k === 0 ? 1 : stage, rise = still ? 0 : (1 - stage) * (24 + k * 14);
      const y = still ? 0 : (.5 - p) * vh * DEPTH[k] + rise;
      const tf = k === 0 ? `translate3d(0,${(y * .6).toFixed(1)}px,0)` : `translate3d(0,${y.toFixed(1)}px,0)`;
      if (D.tf[k] !== tf) { D.tf[k] = tf; D.imgs[k].style.transform = tf; }
      const o = op.toFixed(2); if (D.op[k] !== o) { D.op[k] = o; D.imgs[k].style.opacity = o; }
      for (const l of D.lights) if (l._k === k) { const t2 = `translate3d(${l._x.toFixed(1)}px,${(l._y + y).toFixed(1)}px,0)`; if (l._tf !== t2) { l._tf = t2; l.style.transform = t2; } if (l._o !== o) { l._o = o; l.style.opacity = o; } }
    }
  }

  /* ================================================================ ERA BACKDROPS (mount window: current ±1) */
  const bgLayers = new Map();
  function bgLayer(i) {
    let el = bgLayers.get(i); if (el) return el;
    el = document.createElement('div'); el.className = 'lw-bg lw-bg--' + ERAS[i].id; el.style.zIndex = String(i); el.innerHTML = '<i class="f1"></i><i class="f2"></i>';
    bgs.appendChild(el); bgLayers.set(i, el); return el;
  }
  const setOp = (el, v) => { const s = v <= 0 ? '0' : v >= 1 ? '1' : v.toFixed(2); if (el._op === s) return; el._op = s; el.style.opacity = s; el.classList.toggle('off', s === '0'); };
  function setBackdrops(cur, blend, p) {
    for (const [i, el] of bgLayers) if (i < cur - 1 || i > cur + 1) { el.remove(); bgLayers.delete(i); }
    const c = bgLayer(cur); setOp(c, 1); dioMount(c, cur); dioPose(c, p, 1 - blend, -1);
    if (cur > 0) { const pr = bgLayer(cur - 1); setOp(pr, 0); dioUnmount(pr); }
    if (cur < ERAS.length - 1) { const n = bgLayer(cur + 1); setOp(n, blend); if (blend > .001 || p > .4) { dioMount(n, cur + 1); dioPose(n, 0, Math.sqrt(blend), 1); } else dioUnmount(n); /* loads ahead, while the era is still on its way */ }
  }

  /* ================================================================ AMBIENT PARTICLES (one canvas, era-specific motion) */
  let actx = null, aw = 0, ah = 0, adpr = 1, pools = new Map(), budget = 1;
  function sizeAmb() {
    if (reduced()) { amb.width = amb.height = 1; actx = null; return; }
    adpr = 1; aw = vw; ah = vh; // particles are a few px: 1x backing store keeps the per-frame upload small
    amb.width = Math.round(aw * adpr); amb.height = Math.round(ah * adpr); actx = amb.getContext('2d', { alpha: true }); actx.setTransform(adpr, 0, 0, adpr, 0, 0);
  }
  const R = Math.random;
  const STYLE = {
    deep: { n: 46, add: true, spawn: p => { p.x = R() * aw; p.y = ah + R() * ah * 0.6; p.vx = (R() - .5) * 12; p.vy = -(18 + R() * 40); p.r = .8 + R() * 1.8; p.c = R() < .7 ? '255,150,60' : '255,210,120'; p.life = 3 + R() * 4; }, step: (p, dt, t) => { p.x += (p.vx + Math.sin(t * 1.7 + p.r * 9) * 10) * dt; p.y += p.vy * dt; p.a = clamp(p.age / .6, 0, 1) * clamp((p.life - p.age) / 1.2, 0, 1) * (.55 + .45 * Math.sin(t * 9 + p.r * 30)); } },
    ancient: { n: 40, add: true, spawn: p => { p.x = R() * aw; p.y = R() * ah; p.vx = 4 + R() * 6; p.vy = 6 + R() * 8; p.r = .6 + R() * 1.4; p.c = '255,214,130'; p.life = 6 + R() * 6; }, step: (p, dt, t) => { p.x += p.vx * dt; p.y += p.vy * dt; p.a = .7 * Math.sin(Math.PI * p.age / p.life) * (.5 + .5 * Math.sin(t * 4 + p.r * 17)); } },
    medieval: { n: 34, add: false, spawn: p => { p.x = R() * aw; p.y = R() * ah; p.vx = (R() - .5) * 6; p.vy = 3 + R() * 6; p.r = .7 + R() * 1.6; p.c = '240,220,180'; p.life = 7 + R() * 6; }, step: (p, dt) => { p.x += p.vx * dt; p.y += p.vy * dt; p.a = .35 * Math.sin(Math.PI * p.age / p.life); } },
    woodblock: { n: 44, add: false, spawn: p => { p.x = -10 + R() * aw * .4; p.y = ah * (.45 + R() * .55); p.vx = 30 + R() * 50; p.vy = -(4 + R() * 10); p.r = .8 + R() * 1.7; p.c = '241,233,216'; p.life = 4 + R() * 5; }, step: (p, dt, t) => { p.x += p.vx * dt; p.y += (p.vy + Math.sin(t * 2 + p.r * 5) * 8) * dt; p.a = .6 * Math.sin(Math.PI * p.age / p.life); } },
    press: { n: 30, add: false, spawn: p => { p.x = R() * aw; p.y = R() * ah; p.vx = (R() - .5) * 5; p.vy = 4 + R() * 5; p.r = .6 + R() * 1.2; p.c = '235,220,190'; p.life = 6 + R() * 6; }, step: (p, dt) => { p.x += p.vx * dt; p.y += p.vy * dt; p.a = .4 * Math.sin(Math.PI * p.age / p.life); } },
    bluebook: { n: 38, add: true, spawn: p => { p.x = aw * (.3 + R() * .4); p.y = R() * ah; p.vx = (R() - .5) * 8; p.vy = (R() - .5) * 8; p.r = .5 + R() * 1.3; p.c = '240,228,190'; p.life = 3 + R() * 5; }, step: (p, dt, t) => { p.x += (p.vx + Math.sin(t + p.r * 40) * 6) * dt; p.y += (p.vy + Math.cos(t * .8 + p.r * 30) * 6) * dt; p.a = .55 * Math.sin(Math.PI * p.age / p.life); } },
    broadcast: { n: 70, add: false, streak: true, spawn: p => { p.x = R() * aw; p.y = -20 - R() * ah; p.vx = -40; p.vy = 520 + R() * 260; p.r = 1; p.l = 10 + R() * 12; p.c = '210,200,255'; p.life = 3; }, step: (p, dt) => { p.x += p.vx * dt; p.y += p.vy * dt; p.a = .22; } },
    sensor: { n: 70, add: true, star: true, spawn: p => { p.x = R() * aw; p.y = R() * ah * 3; p.r = .4 + R() * 1.3; p.d = .05 + R() * .25; p.c = R() < .2 ? '61,255,176' : '230,255,245'; p.life = 1e9; p.tw = R() * 6; }, step: (p, dt, t) => { p.a = .35 + .45 * (0.5 + 0.5 * Math.sin(t * (1 + p.d * 6) + p.tw)); } }
  };
  function pool(i) {
    let p = pools.get(i); if (p) return p;
    const st = STYLE[ERAS[i].id]; p = []; for (let k = 0; k < st.n; k++) { const q = { age: 0 }; st.spawn(q); q.age = R() * Math.min(q.life, 6); p.push(q); }
    pools.set(i, p); return p;
  }
  function drawAmb(cur, blend, dt, t, sTop) {
    if (!actx) return;
    for (const k of pools.keys()) if (k < cur || k > cur + 1) pools.delete(k);
    actx.clearRect(0, 0, aw, ah);
    const pass = (i, w) => {
      if (w < .02) return; const st = STYLE[ERAS[i].id], P = pool(i), n = Math.ceil(P.length * budget);
      actx.globalCompositeOperation = st.add ? 'lighter' : 'source-over';
      for (let k = 0; k < n; k++) {
        const p = P[k]; p.age += dt; if (p.age > p.life) { p.age = 0; st.spawn(p); }
        st.step(p, dt, t);
        let x = p.x, y = p.y; if (st.star) { y = ((p.y - sTop * p.d) % (ah * 3) + ah * 3) % (ah * 3); if (y > ah) continue; }
        else if (x < -20 || x > aw + 20 || y < -20 || y > ah + 20) { p.age = p.life + 1; continue; }
        const a = clamp(p.a * w, 0, 1); if (a < .02) continue;
        actx.fillStyle = `rgba(${p.c},${a.toFixed(3)})`;
        if (st.streak) actx.fillRect(x, y, 1.2, p.l); else if (p.r < 1.1) actx.fillRect(x, y, p.r * 1.6, p.r * 1.6); else { actx.beginPath(); actx.arc(x, y, p.r, 0, 6.283); actx.fill(); }
      }
    };
    pass(cur, 1 - blend); if (cur + 1 < ERAS.length) pass(cur + 1, blend);
    actx.globalCompositeOperation = 'source-over';
  }

  /* ================================================================ GLOBE (shared projection with the Atlas: PSGeo) */
  let landCoarse = null, landFine = null, landMed = null;
  function decimate(step) {
    const G = window.PSGeo; if (!G) return [];
    return G.land().map(r => { const out = []; let lx = 1e9, ly = 1e9; for (let i = 0; i < r.length; i += 2) { const x = r[i], y = r[i + 1]; if (Math.abs(x - lx) + Math.abs(y - ly) >= step || i >= r.length - 2) { out.push(x, y); lx = x; ly = y; } } return out.length >= 6 ? out : null; }).filter(Boolean);
  }
  function drawGlobe(ctx, S, lon0, lat0, land, opt) {
    const G = window.PSGeo, R0 = S / 2 - 3, cx = S / 2, cy = S / 2;
    ctx.clearRect(0, 0, S, S);
    const g = ctx.createRadialGradient(cx - R0 * .35, cy - R0 * .4, R0 * .1, cx, cy, R0);
    g.addColorStop(0, opt.sea0); g.addColorStop(1, opt.sea1);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R0, 0, 6.283); ctx.fill();
    if (!G) return;
    const P = G.orthographic(lon0, lat0, R0, cx, cy);
    ctx.strokeStyle = opt.land; ctx.lineWidth = opt.lw; ctx.beginPath();
    for (const r of land) { let pen = false; for (let i = 0; i < r.length; i += 2) { const p = P(r[i], r[i + 1]); if (p[2] > 0) { if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; } } else pen = false; } }
    ctx.stroke();
    ctx.strokeStyle = opt.rim; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R0, 0, 6.283); ctx.stroke();
    return P;
  }
  const gState = { lon: 10, lat: 30, tlon: 10, tlat: 30, dirty: true, ctx: null, visited: new Set(), cur: -1 };
  function globeTarget(i) {
    if (i === gState.cur || i < 0) return; gState.cur = i; const e = EV[i];
    gState.tlon = e.lon; gState.tlat = clamp(e.lat, -60, 70); gState.dirty = true; gState.visited.add(i); preloadAround(i);
    globeLbl.textContent = e.region === 'Antarctica' ? 'Antarctica' : (e.region || e.continent);
  }
  let gAcc = 0;
  function stepGlobe(dt) {
    if (!gState.ctx) { gState.ctx = globeCv.getContext('2d'); landCoarse = landCoarse || decimate(3.2); landFine = landFine || decimate(1.4); }
    let dl = ((gState.tlon - gState.lon + 540) % 360) - 180, da = gState.tlat - gState.lat;
    const settled = Math.abs(dl) < .05 && Math.abs(da) < .05;
    if (settled && !gState.dirty) return;
    // while turning: half-rate redraws (third-rate when frames run long) on a coarse coastline; one fine pass when it settles
    gAcc += dt; if (!settled && !reduced() && (frames % (slow > 12 ? 3 : 2))) return;
    const k = reduced() ? 1 : 1 - Math.exp(-gAcc * 3.2); gAcc = 0;
    gState.lon += dl * k; gState.lat += da * k;
    const done = reduced() || (Math.abs(dl * (1 - k)) < .05 && Math.abs(da * (1 - k)) < .05); if (done) { gState.lon = gState.tlon; gState.lat = gState.tlat; gState.dirty = false; }
    const ctx = gState.ctx, S = globeCv.width, acc = ERA_ACC[ERAS[curEra].id];
    const P = drawGlobe(ctx, S, gState.lon, gState.lat, done ? landFine : landCoarse, { sea0: 'rgba(40,46,60,.95)', sea1: 'rgba(6,8,14,.96)', land: 'rgba(255,240,220,.55)', lw: 1.4, rim: 'rgba(255,255,255,.22)' });
    if (!P) return;
    for (const i of gState.visited) { const e = EV[i], p = P(e.lon, e.lat); if (p[2] <= 0) continue; ctx.fillStyle = i === gState.cur ? acc : 'rgba(255,230,200,.55)'; ctx.beginPath(); ctx.arc(p[0], p[1], i === gState.cur ? 6 : 2.6, 0, 6.283); ctx.fill(); }
    const e = EV[gState.cur]; if (e) { const p = P(e.lon, e.lat); if (p[2] > 0) { ctx.strokeStyle = acc; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, 6.283); ctx.stroke(); } }
  }

  /* ================================================================ MAIN LOOP */
  let raf = 0, running = false, lastT = 0, sTop = 0, curEra = 0, curItem = -1, dirtyScroll = true, slow = 0, frames = 0;
  function onScroll() { dirtyScroll = true; } // no reads here: scrollTop is read once at the top of the next frame, before any writes
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, lastT ? (now - lastT) / 1000 : .016); lastT = now; const t = now / 1000;
    // adaptive particle budget: drop when frames run long (>24ms) for a while, recover slowly
    if (dt > .024) slow = Math.min(60, slow + 1); else slow = Math.max(0, slow - .25);
    budget = slow > 30 ? .45 : slow > 12 ? .7 : 1;
    if (dirtyScroll) sTop = scroller.scrollTop;
    const c = sTop + vh * 0.55;
    if (dirtyScroll) {
      dirtyScroll = false;
      // era + blend toward the next era as its section approaches mid-screen
      let e = 0; for (let i = 0; i < eraSecs.length; i++) if (eraSecs[i].top <= c) e = i;
      const nextTop = e + 1 < eraSecs.length ? eraSecs[e + 1].top : Infinity;
      const blend = sstep(nextTop - vh * .95, nextTop, c);
      if (e !== curEra) { curEra = e; eraChanged(); }
      const eTop = eraSecs[e].top, eEnd = nextTop === Infinity ? contentH : nextTop;
      setBackdrops(curEra, blend, clamp((c - eTop) / Math.max(1, eEnd - eTop), 0, 1));
      const shown = blend > .5 && e + 1 < ERAS.length ? e + 1 : e; if (shell.dataset.era !== ERAS[shown].id) { shell.dataset.era = ERAS[shown].id; odoEra.innerHTML = (ACT_LABEL[ERAS[shown].id] ? '<b>' + ACT_LABEL[ERAS[shown].id] + '</b>' : '') + '<i>' + esc(ERAS[shown].name) + '</i>'; railOn(shown); }
      backdropBlend = blend;
      // year: interpolate between card centres, with a plateau on each card
      let y;
      if (c <= items[0].cy) { const k0 = clamp((c - vh * .55) / Math.max(1, items[0].cy - vh * .55), 0, 1); y = lerp(COLD_YEAR, items[0].e.year, sstep(.42, .97, k0)); settleY = k0 < .7 ? COLD_YEAR : items[0].e.year; if (!inCold !== !(k0 < .7)) { inCold = k0 < .7; shell.classList.toggle('lw-in-cold', inCold); } }
      else if (c >= items[items.length - 1].cy) { y = c > finaleTop - vh * .3 ? 2026 : items[items.length - 1].e.year; if (curItem !== items.length - 1) { curItem = items.length - 1; globeTarget(curItem); } }
      else { let lo = 0, hi = items.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (items[m].cy <= c) lo = m; else hi = m; }
        const a = items[lo], b = items[hi], k = sstep(.2, .8, (c - a.cy) / (b.cy - a.cy)); y = lerp(a.e.year, b.e.year, k);
        const near = (c - a.cy) / (b.cy - a.cy) < .5 ? lo : hi; if (near !== curItem) { curItem = near; globeTarget(near); } }
      if (c <= items[0].cy && curItem !== 0) { curItem = 0; globeTarget(0); }
      if (c > items[0].cy) { settleY = c > finaleTop - vh * .3 ? 2026 : items[Math.max(0, curItem)].e.year; if (inCold) { inCold = false; shell.classList.remove('lw-in-cold'); } }
      odoY = y; lastScrollAt = now; setOdo(y); tally(c);
      shell.classList.toggle('lw-at-start', c < items[0].top - vh * .2);
      const atEnd = sTop + vh > finaleTop + vh * .35; shell.classList.toggle('lw-at-end', atEnd);
      if (atEnd && !finaleLit) lightFinale();
      // ghost era titles drift with gentle parallax (only the visible ones)
      if (!reduced()) for (const s of eraSecs) { const d = s.top - sTop; if (d > -vh * 1.5 && d < vh * 1.5) { const v = Math.round(d * -0.18); if (v !== s.gy) { s.gy = v; s.ghost.style.transform = `translate3d(-50%,${v}px,0)`; } } }
    }
    // particles: full rate normally; half/third rate only if frames run long (the motion stays dt-correct)
    ambAcc += dt; if ((!sheetOpen || vw >= 900) && frames % (slow > 30 ? 3 : slow > 12 ? 2 : 1) === 0) { drawAmb(curEra, backdropBlend, ambAcc, t, sTop); ambAcc = 0; }
    // the year always settles on a whole year: once scrolling stops, ease to the nearest record's year
    if (odoY !== settleY && now - lastScrollAt > 170) { const d = settleY - odoY; odoY = Math.abs(d) < .6 ? settleY : odoY + d * Math.min(1, dt * 7); setOdo(odoY); }
    stepGlobe(dt);
    if (finaleLit && finaleVisible) drawFinale(t);
    if (frames++ % 30 === 0) { const osd = fx.querySelector('.osd span'); if (shell.dataset.era === 'broadcast') { const d = new Date(); osd.textContent = 'SP ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0'); } }
  }
  let backdropBlend = 0, ambAcc = 0, odoY = 0, settleY = 0, lastScrollAt = 0;
  const COLD_YEAR = 2021; let inCold = false;
  /* running tally: real counts of what the reader has passed so far (accounts, continents, centuries) */
  let tallyN = -1, tallyEl = null;
  function tally(c) {
    let n = 0; for (const it of items) { if (it.cy <= c) n++; else break; }
    if (n === tallyN) return; tallyN = n;
    tallyEl = tallyEl || shell.querySelector('.lw-tally'); if (!tallyEl) return;
    const seen = items.slice(0, n).map(it => it.e), cont = new Set(seen.map(e => e.continent)), cen = new Set(seen.map(e => Math.floor(e.year / 100)));
    const b = tallyEl.querySelectorAll('b'); b[0].textContent = n; b[1].textContent = cont.size; b[2].textContent = cen.size;
    tallyEl.classList.toggle('on', n > 0);
    if (n > 2) { try { localStorage.setItem('ps-lw-pos', items[n - 1].e.id); } catch {} }
  }
  function startLoop() { if (running) return; running = true; lastT = 0; raf = requestAnimationFrame(frame); }
  function stopLoop() { running = false; cancelAnimationFrame(raf); }
  function railOn(i) { rail.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i)); }

  /* ================================================================ ERA SOUND (only if site audio is live) */
  let lastEraSound = -1, sfxGroup = null;
  function eraChanged() {
    try { window.dispatchEvent(new CustomEvent('lw:era', { detail: { era: ERAS[curEra] && ERAS[curEra].id } })); } catch {}
    if (!audible() || curEra === lastEraSound || !opened) return; lastEraSound = curEra;
    const S = SA(); try { if (sfxGroup) sfxGroup.kill(.3); sfxGroup = S.group(); const g = sfxGroup;
      ({
        deep() { S.noise({ f: 900, to: 300, ft: 'lowpass', dur: 1.4, gain: .05, a: .2, rev: .3 }, g); S.clicks && S.clicks(10, 1.2, { gain: .02 }, g); S.tone({ f: 82, dur: 1.8, gain: .05, type: 'triangle', a: .3, rev: .4 }, g); },
        ancient() { S.tone({ f: 659, dur: 2.6, gain: .035, type: 'sine', a: .004, rev: .8 }, g); S.tone({ f: 988, dur: 2, gain: .02, a: .004, rev: .8, at: .02 }, g); },
        medieval() { S.noise({ f: 2600, q: 1.2, dur: .5, gain: .03, a: .05, rev: .3 }, g); S.tone({ f: 220, dur: 2.2, gain: .03, type: 'sawtooth', lp: 700, a: .4, rev: .6 }, g); S.tone({ f: 330, dur: 2.2, gain: .02, type: 'sawtooth', lp: 700, a: .5, rev: .6 }, g); },
        woodblock() { S.tone({ f: 523, dur: .7, gain: .045, type: 'triangle', a: .002, rev: .5, dly: .2 }, g); S.tone({ f: 784, dur: .7, gain: .035, type: 'triangle', a: .002, rev: .5, at: .14 }, g); S.tone({ f: 659, dur: .9, gain: .03, type: 'triangle', a: .002, rev: .6, at: .3 }, g); },
        press() { [0, .09, .2, .27].forEach(at => S.noise({ at, f: 3000, q: 2, dur: .03, gain: .05, a: .001 }, g)); S.tone({ at: .4, f: 1760, dur: .25, gain: .02, a: .002, rev: .3 }, g); },
        bluebook() { S.tone({ f: 60, dur: 1.8, gain: .03, type: 'sawtooth', lp: 260, a: .3, rev: .2 }, g); S.clicks && S.clicks(14, 1.4, { gain: .015 }, g); },
        broadcast() { S.noise({ f: 6000, to: 9000, ft: 'highpass', dur: .9, gain: .025, a: .05 }, g); S.tone({ at: .5, f: 880, dur: .12, gain: .03, type: 'square', lp: 2400, a: .002 }, g); },
        sensor() { S.tone({ f: 1320, to: 1280, dur: 1.6, gain: .035, a: .003, rev: .8, dly: .35 }, g); }
      })[ERAS[curEra].id]();
    } catch {}
  }

  /* ================================================================ CARD REVEAL + IMAGE WINDOW */
  let revealIO = null, imgIO = null;
  function observe() { mmObserve();
    revealIO = new IntersectionObserver(es => { for (const en of es) if (en.isIntersecting) { const el = en.target; el.classList.add('in'); revealIO.unobserve(el); setTimeout(() => el.classList.add('done'), 1000); } }, { root: scroller, rootMargin: '0px 0px -8% 0px', threshold: .08 });
    imgIO = new IntersectionObserver(es => { for (const en of es) { const pc = en.target.querySelector('.lw-card-media picture'); if (!pc) continue; const img = pc.querySelector('img');
      if (en.isIntersecting) { if (!img.getAttribute('src')) { pc.querySelectorAll('source').forEach(x => x.srcset = x.dataset.srcset); img.onload = () => img.classList.add('ok'); if (!img.dataset.fbw) { img.dataset.fbw = 1; picFallback(img); } img.src = img.dataset.src; } }
      else if (img.getAttribute('src')) detachPic(pc); } }, { root: scroller, rootMargin: '250% 0px 250% 0px' });
    for (const it of items) { if (reduced()) it.el.classList.add('in'); else revealIO.observe(it.el); imgIO.observe(it.card); }
  }
  function detachPic(pc) { const img = pc.querySelector('img'); img.classList.remove('ok'); pc.querySelectorAll('source').forEach(x => x.removeAttribute('srcset')); img.removeAttribute('src'); }
  function unobserve() { mmRelease(); revealIO && revealIO.disconnect(); imgIO && imgIO.disconnect(); shell.querySelectorAll('.lw-card-media picture').forEach(pc => { if (pc.querySelector('img').getAttribute('src')) detachPic(pc); }); }

  /* ================================================================ ENTRY SHEET */
  let sheetOpen = false, sheetIx = -1, lastFocus = null, visIx = 0, rvTimer = 0, revealing = false, sheetYearShown = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* era-specific reveal layers (all transform/opacity; one-off, about 1.3 s) */
  function rvLayers(era, v) {
    const h0 = v.hotspots[0] || { x: .5, y: .5 };
    switch (era) {
      case 'deep': return `<i class="rv-torch"></i>${Array.from({ length: 10 }, (_, k) => `<i class="rv-ember" style="left:${rnd(8, 92).toFixed(1)}%;--dx:${rnd(-40, 40).toFixed(0)}px;--d:${(k * .07).toFixed(2)}s"></i>`).join('')}`;
      case 'ancient': return `<i class="rv-gold"></i>${Array.from({ length: 26 }, (_, k) => { const t = k / 26, side = k % 4, tx = side === 0 ? t * 100 : side === 1 ? 100 : side === 2 ? 100 - t * 100 : 0, ty = side === 0 ? 0 : side === 1 ? t * 100 : side === 2 ? 100 : 100 - t * 100; return `<i class="rv-flake" style="left:${tx.toFixed(1)}%;top:${ty.toFixed(1)}%;--fx:${rnd(-160, 160).toFixed(0)}px;--fy:${rnd(-120, 120).toFixed(0)}px;--r:${rnd(-200, 200).toFixed(0)}deg;--d:${(k * .018).toFixed(3)}s"></i>`; }).join('')}`;
      case 'medieval': return `${pic(v, 1280, false, 'rv-dup rv-wood')}<i class="rv-parch"></i>${Array.from({ length: 6 }, (_, k) => `<i class="rv-ink" style="left:${rnd(10, 80).toFixed(0)}%;top:${rnd(5, 70).toFixed(0)}%;--s:${rnd(3.2, 5).toFixed(2)};--d:${(k * .06).toFixed(2)}s"></i>`).join('')}`;
      case 'woodblock': return `<i class="rv-wave"></i>`;
      case 'press': return `${pic(v, 1280, false, 'rv-dup rv-sepia')}<i class="rv-dots"></i>`;
      case 'bluebook': return `<i class="rv-leak"></i><i class="rv-grain"></i>`;
      case 'broadcast': return `<i class="rv-snow"></i><i class="rv-band" style="--d:0s"></i><i class="rv-band" style="--d:.22s"></i><i class="rv-band" style="--d:.45s"></i>`;
      case 'sensor': return `${pic(v, 1280, false, 'rv-dup rv-flir')}<i class="rv-box" style="left:${(h0.x * 100).toFixed(1)}%;top:${(h0.y * 100).toFixed(1)}%"><b></b><b></b><b></b><b></b><s></s></i><i class="rv-read">TRK · <span>LOCK</span> · ${String(Math.round(h0.x * 360)).padStart(3, '0')}°</i>`;
    }
    return '';
  }
  function heroHTML(e, v) {
    const all = VIS[e.id] || [], h0 = v.hotspots[0] || { x: .5, y: .5 };
    const tag = v.real ? `<span class="lw-hero-tag real">◉ ${esc(v.kind)}</span>` : `<span class="lw-hero-tag rend">${esc(v.label || "ARTIST'S RENDERING — based on the recorded account")}</span>`;
    return `<div class="lw-hero-wrap"><div class="lw-hero" data-era="${e.era}" style="--lq:url('${v.lqip}')">
        <div class="lw-hero-frame" style="aspect-ratio:${v.w}/${v.h};--ar:${(v.w / v.h).toFixed(4)}">
          <div class="lw-kb" style="--ox:${(h0.x * 100).toFixed(1)}%;--oy:${(h0.y * 100).toFixed(1)}%">${pic(v, 1280, false, 'lw-hero-pic')}
            ${v.hotspots.map((h, k) => `<button type="button" class="lw-hs" data-h="${k}" style="left:${(h.x * 100).toFixed(2)}%;top:${(h.y * 100).toFixed(2)}%;--k:${k}" aria-label="${esc(h.text)}"><i></i></button>`).join('')}</div>
          <div class="lw-rv" aria-hidden="true">${reduced() ? '' : rvLayers(e.era, v)}</div>
          <div class="lw-tip" role="status" hidden></div>
          <button type="button" class="lw-hero-zoom" aria-label="View image full screen">${svgIcon('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}</button>
        </div>${tag}</div>
      <p class="lw-hero-cap"><b>${esc(v.real ? v.kind : "Artist's rendering")}</b> ${esc(v.caption)} <small>${esc(v.credit)}${String(v.credit || '').toLowerCase().includes(String(v.license || '').toLowerCase()) ? '' : ' · ' + esc(v.license)}${v.page ? ` · <a href="${esc(v.page)}" target="_blank" rel="noopener noreferrer">Source${PSI('ext','watch', 'psi-after')}</a>` : ''}</small></p>
      ${all.length > 1 ? `<div class="lw-gal" role="tablist" aria-label="Visuals for this entry">${all.map((x, k) => `<button type="button" role="tab" class="lw-gal-i${x === v ? ' on' : ''}" data-vis="${k}" aria-selected="${x === v}" aria-label="${esc((x.real ? x.kind : "Artist's rendering") + ': ' + x.caption)}" style="--lq:url('${x.lqip}')">${pic(x, 640, false)}<span>${x.real ? 'Real' : 'Rendering'}</span></button>`).join('')}</div>` : ''}</div>`;
  }
  function setSheetYear(y) {
    const box = sheet.querySelector('.lw-sy'); const f = fmtYear(y), n = String(Math.min(9999, f.n));
    box.querySelector('small').textContent = f.s; const strips = box.querySelectorAll('.lw-sy-d');
    strips.forEach((st, k) => { const ch = n.padStart(4, ' ')[k]; st.classList.toggle('off', ch === ' '); if (ch !== ' ') { st.firstChild.style.transitionDelay = `${k * 70}ms`; st.firstChild.style.transform = `translate3d(0,${-(+ch) * 10}%,0)`; } });
    box.classList.remove('lock'); void box.offsetWidth; box.classList.add('lock');
  }
  function finishReveal() {
    if (!revealing) return; revealing = false; clearTimeout(rvTimer);
    const hero = sheet.querySelector('.lw-hero'); if (hero) { hero.classList.add('rv-skip'); const r = hero.querySelector('.lw-rv'); if (r) r.innerHTML = ''; }
    sheet.classList.add('rv-text-done');
  }
  function playReveal(firstTip) {
    const hero = sheet.querySelector('.lw-hero'); if (!hero) return;
    clearTimeout(rvTimer); revealing = true; sheet.classList.remove('rv-text-done');
    const kids = [...sheet.querySelectorAll('.lw-sheet-body > *')]; kids.forEach((k, n) => k.style.setProperty('--i', Math.min(n, 10)));
    sheet.classList.remove('rv-text'); void sheet.offsetWidth; sheet.classList.add('rv-text');
    // MOTION RESTRAINT: the picture reveal plays in full for the first record of a session; after that records simply open
    const seenRv = ss.get('ps-lw-rv'); ss.set('ps-lw-rv', '1');
    if (reduced() || seenRv) { hero.classList.add('rv-rm'); const r0 = hero.querySelector('.lw-rv'); if (r0) r0.innerHTML = ''; revealing = false; return; }
    hero.classList.add('rv');
    rvTimer = setTimeout(() => { revealing = false; const r = hero.querySelector('.lw-rv'); if (r) r.innerHTML = ''; hero.classList.add('rv-end'); if (firstTip) showTip(0, 3200); }, 1250);
    if (audible()) try { const S = SA(); S.tone({ f: 523, to: 784, dur: .5, gain: .02, a: .02, rev: .6 }); S.noise({ at: .05, f: 2400, to: 600, ft: 'lowpass', dur: .5, gain: .015, a: .02 }); } catch {}
  }
  let tipT = 0;
  function showTip(k, ms) {
    const hero = sheet.querySelector('.lw-hero'); if (!hero) return; const e = EV[sheetIx], v = (VIS[e.id] || [])[visIx]; const h = v && v.hotspots[k]; if (!h) return;
    const frame = hero.querySelector('.lw-hero-frame'), dot = hero.querySelector(`.lw-hs[data-h="${k}"]`), tip = hero.querySelector('.lw-tip');
    const fr = frame.getBoundingClientRect(), dr = dot.getBoundingClientRect(); const x = dr.left + dr.width / 2 - fr.left, y = dr.top + dr.height / 2 - fr.top;
    tip.textContent = h.text; tip.hidden = false; tip.classList.remove('on');
    const tw = Math.min(fr.width - 20, 280); tip.style.width = tw + 'px'; tip.style.left = clamp(x - tw / 2, 10, fr.width - tw - 10) + 'px';
    const below = y < fr.height * .55; tip.style.top = below ? (y + 22) + 'px' : ''; tip.style.bottom = below ? '' : (fr.height - y + 22) + 'px';
    hero.querySelectorAll('.lw-hs').forEach(d => d.classList.toggle('act', d === dot));
    requestAnimationFrame(() => tip.classList.add('on'));
    clearTimeout(tipT); if (ms) tipT = setTimeout(() => { tip.classList.remove('on'); dot.classList.remove('act'); }, ms);
  }
  function renderHero(e, k, animate) {
    const all = VIS[e.id] || []; visIx = clamp(k, 0, all.length - 1); const v = all[visIx];
    const wrap = sheet.querySelector('.lw-hero-wrap'), html = heroHTML(e, v);
    if (wrap) wrap.outerHTML = html; else sheet.querySelector('.lw-sheet-body').insertAdjacentHTML('afterbegin', html);
    sheet.querySelectorAll('.lw-hero-wrap img').forEach(picFallback); const img = sheet.querySelector('.lw-hero-pic img'); const done = () => img.classList.add('ok'); if (img.complete && img.naturalWidth) done(); else img.addEventListener('load', done, { once: true });
    if (!animate) { const hero = sheet.querySelector('.lw-hero'); hero.classList.add(reduced() ? 'rv-rm' : 'rv-quick'); return; }
  }
  /* side paths: a few other records from the same era, so every entry opens onto more */
  function moreHTML(i) {
    const e = EV[i]; const pool = EV.map((x, k) => k).filter(k => EV[k].era === e.era && Math.abs(k - i) > 1); if (pool.length < 2) return '';
    const n = Math.min(4, pool.length), pick = Array.from({ length: n }, (_, k) => pool[(Math.floor(k * pool.length / n) + i) % pool.length]).sort((a, b) => a - b);
    return `<div class="lw-more"><h4>More from this era</h4><div class="lw-more-row">${[...new Set(pick)].map(k => `<button type="button" data-go="${k}"><small>${esc(fmtYear(EV[k].year).n + ' ' + fmtYear(EV[k].year).s)}</small><b>${esc(EV[k].title)}</b></button>`).join('')}</div></div>`;
  }
  function openSheet(i, from) {
    const e = EV[i], b = BAD[e.badge], era = ERAS[eraIx[e.era]];
    sheetIx = i; if (!sheetOpen) lastFocus = from || document.activeElement;
    sheet.querySelector('.crumb').textContent = era.name;
    sheet.dataset.era = e.era;
    const prev = EV[i - 1], next = EV[i + 1], sg = e.saga;
    const quoteHTML = e.text ? `<blockquote><q>${esc(e.text.quote)}</q><cite>${esc(e.text.translation)}</cite></blockquote>` : '';
    sheet.querySelector('.lw-sheet-body').innerHTML = `
      <h3 id="lw-sheet-title">${esc(e.title)}</h3>
      <div class="when"><span>${PSI('clock','watch', 'psi-gap')}${esc(e.date)}</span><span>${PSI('pin','watch', 'psi-gap')}${esc(e.place)}${e.region && !e.place.includes(e.region) ? ', ' + esc(e.region) : ''}</span><span>${esc(e.continent)}</span></div>
      <div class="badgebox"><b class="lw-badge lw-badge--${e.badge}">${esc(b.label)}</b><span>${esc(b.note)}</span></div>
      ${sg ? `<p class="lw-headline">${esc(sg.headline)}</p>` : ''}
      ${sg && sg.shape === 'quote' && e.text ? quoteHTML : ''}
      <h4>${sg ? 'The story' : 'What was reported'}</h4><p${sg ? ' class="lw-story"' : ''}>${esc(sg ? sg.story : e.reported)}</p>
      ${!(sg && sg.shape === 'quote') && e.text ? quoteHTML : ''}
      ${sg && sg.detail ? `<div class="lw-otr"><b>ON THE RECORD</b><p>${esc(sg.detail)}</p></div>` : ''}
      ${sg && sg.hard ? `<h4>Why it is hard to dismiss</h4><p>${esc(sg.hard)}</p>` : ''}
      ${e.reading ? `<div class="reading"><b>Modern reinterpretation · ${esc(e.reading.year)}</b>${esc(e.reading.by)}: ${esc(e.reading.summary)}</div>` : ''}
      ${sg ? `<details class="lw-side"${/^(explained|hoax|modern)$/.test(e.badge) ? ' open' : ''}><summary><b>The other side</b><span>${esc(e.skeptics.split(/(?<=[.!?])\s/)[0])}</span></summary><p>${esc(e.skeptics)}</p></details>` : `<h4>What skeptics say</h4><p>${esc(e.skeptics)}</p>`}
      <h4>${sg ? 'Why it matters' : 'Why it endures'}</h4><p>${esc(e.endures)}</p>${moreHTML(i)}
      <h4>Sources</h4><ul class="src">${e.sources.map(s => s.url ? `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a></li>` : `<li class="src-note">${esc(s.label)}</li>`).join('')}</ul>
      <button type="button" class="ps-share-btn" data-ps-share="long-watch/${esc(e.id)}" data-title="${esc(e.title)}">${PSI('share','watch','psi-gap')}Share this record</button>
      ${e.atlas ? `<button class="lw-atlas" type="button" data-atlas="${esc(e.atlas)}">◈ View in Encounter Atlas</button>` : ''}${WORLD[e.id] ? `<button class="lw-atlas" type="button" data-world="${WORLD[e.id]}">${PSI('globe','watch','psi-gap')}View on the Global Atlas</button>` : ''}
      <div class="lw-sheet-nav"><button type="button" data-go="${i - 1}" ${prev ? '' : 'disabled'}><small>${PSI('left','watch','psi-gap')}Previous</small>${prev ? esc(prev.title) : ''}</button><button type="button" data-go="${i + 1}" ${next ? '' : 'disabled'}><small>Next →</small>${next ? esc(next.title) : ''}</button></div>`;
    renderHero(e, 0, true);
    { const sb = sheet.querySelector('.lw-sheet-body'); try { window.PSNav && window.PSNav.rail(sb, 'watch', e.id, sb.querySelector('.lw-sheet-nav')); } catch {} }
    sheet.querySelector('.lw-sheet-body').scrollTop = 0;
    setSheetYear(e.year);
    const wasOpen = sheetOpen;
    if (!sheetOpen) { sheetOpen = true; sheet.classList.add('on'); scrim.classList.add('on'); scroller.setAttribute('aria-hidden', 'true'); setTimeout(() => sheet.querySelector('.lw-sheet-x').focus({ preventScroll: true }), 60); }
    // the reveal starts as the sheet settles (or at once when stepping between records)
    setTimeout(() => playReveal(true), wasOpen || reduced() ? 0 : 160);
    preloadAround(i);
  }
  function closeSheet() {
    if (!sheetOpen) return; finishReveal(); closeLightbox(); sheetOpen = false; sheet.classList.remove('on'); scrim.classList.remove('on'); scroller.removeAttribute('aria-hidden');
    const it = items[sheetIx]; const target = it ? it.card : lastFocus; if (target && target.focus) target.focus({ preventScroll: true });
  }
  function gotoSheet(i) {
    if (i < 0 || i >= EV.length) return; openSheet(i);
    const it = items[i]; const y = clamp(it.top - vh * .3, 0, contentH);
    scroller.scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' });
  }

  /* ================================================================ MIRROR MOMENTS (CONVERGENCE part 3)
     An older account melts into a modern one whose description matches, then the frame splits at a seam the reader
     can drag. One WebGL canvas is shared and moved into whichever moment is on screen; textures are released when it
     leaves. Reduced motion (or no WebGL) shows a clean side-by-side with a crossfade. */
  const EVI = Object.fromEntries(EV.map((e, i) => [e.id, i]));
  const MIR = ((window.LW_DATA && window.LW_DATA.mirrors) || []).filter(m => EVI[m.a] != null && EVI[m.b] != null && VIS[m.a] && VIS[m.b]);
  const MIR_AFTER = Object.fromEntries(MIR.map(m => [m.a, m]));
  const yr = y => y < 0 ? `${-y} BCE` : String(y);
  function mirrorHTML(m) {
    const A = EV[EVI[m.a]], B = EV[EVI[m.b]], va = VIS[m.a][0], vb = VIS[m.b][0], k = MIR.indexOf(m);
    const tag = v => v.real ? `◉ ${esc(v.kind)}` : esc(v.label || "ARTIST'S RENDERING — based on the recorded account");
    const side = (E, v, c, src, cls) => { const b = BAD[E.badge]; return `<article class="lw-mm-card ${cls}"><div class="when">${esc(yr(E.year))} · ${esc(E.place)}</div><b>${esc(E.title)}</b>
      <span class="lw-badge lw-badge--${E.badge}">${esc(b.label)}</span><p>${esc(c)}</p><cite>${esc(src)}</cite>
      <div class="acts"><button type="button" class="lw-mm-open" data-mm-open="${EVI[E.id]}">Open record</button>${E.sources[0] ? `<a href="${esc(E.sources[0].url)}" target="_blank" rel="noopener noreferrer">${esc(E.sources[0].label)}${PSI('ext','watch', 'psi-after')}</a>` : ''}</div>
      <small class="vis">${v.real ? 'Image: ' + esc(v.credit) + ' · ' + esc(v.license) : "Artist's rendering — based on the recorded account"}</small></article>`; };
    return `<section class="lw-mirror" data-mm="${k}" aria-label="Mirror moment: ${esc(A.title)} and ${esc(B.title)}">
      <div class="lw-mm-head"><span class="k">◈ Mirror moment · time folds</span><h3>${esc(m.line)}</h3><p>Matching detail: ${esc(m.match)}</p></div>
      <div class="lw-mm-stage" style="--lqa:url('${va.lqip}');--lqb:url('${vb.lqip}')">
        <div class="lw-mm-static" aria-hidden="true"><div class="a">${pic(va, 1280)}</div><div class="b">${pic(vb, 1280)}</div></div>
        <i class="lw-mm-ring" aria-hidden="true"></i>
        <span class="lw-mm-tag a${va.real ? ' real' : ''}">${tag(va)}</span><span class="lw-mm-tag b${vb.real ? ' real' : ''}">${tag(vb)}</span>
        <span class="lw-mm-yr a">${esc(yr(A.year))}</span><span class="lw-mm-yr b">${esc(yr(B.year))}</span>
        <div class="lw-mm-seam" role="slider" tabindex="0" aria-label="Sweep between ${esc(yr(A.year))} and ${esc(yr(B.year))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i></i></div>
        <button type="button" class="lw-mm-replay" aria-label="Play the fold again">${PSI('replay','watch')}</button>
      </div>
      <div class="lw-mm-cards">${side(A, va, m.ca, m.sa, 'a')}${side(B, vb, m.cb, m.sb, 'b')}</div>
      <p class="lw-mm-honest">Pairing shows similar descriptions across time, not a proven link.</p></section>`;
  }
  const MMV = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
  const MMF = `precision mediump float;varying vec2 v;uniform sampler2D ta,tb;uniform vec4 ma,mb;uniform float pr,w,md,t,asp;uniform vec2 fc;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float fb(vec2 q){float s=0.,a=.5;for(int k=0;k<4;k++){s+=a*n(q);q*=2.07;a*=.5;}return s;}
void main(){vec2 q=vec2(v.x*asp,v.y);float r=length((v-fc)*vec2(asp,1.));
float N=fb(q*3.2+vec2(0.,t*.06))*.75+r*.35;float th=pr*1.45-.2;
float e=pr>0.&&pr<1.?exp(-pow((th-N)/.045,2.)):0.;
float k=smoothstep(N-.03,N+.03,th);
vec2 ua=v*ma.xy+ma.zw+vec2(0.,e*.012+(1.-k)*pr*.01);vec2 ub=v*mb.xy+mb.zw-vec2(0.,(1.-k)*.006);
float m=md<.5?k:smoothstep(w-.0016,w+.0016,v.x);
vec3 A=texture2D(ta,ua).rgb,B=texture2D(tb,ub).rgb;
vec3 c=mix(A,B,m);c+=vec3(.45,1.,.75)*e*.9;
if(md>.5){float s=exp(-pow((v.x-w)*asp*260.,2.));c=mix(c,vec3(.85,1.,.92),s*.9);}
gl_FragColor=vec4(c,1.);}`;
  const mm = { io: null, gl: null, cv: null, pr: null, u: {}, tex: [null, null], el: null, m: null, raf: 0, st: null, imgs: [null, null], dpr: 1 };
  function mmGL() {
    if (mm.gl !== null) return mm.gl;
    const cv = document.createElement('canvas'); cv.className = 'lw-mm-cv'; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) { mm.gl = false; return false; }
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, MMV)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, MMF)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { mm.gl = false; return false; }
    gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const k of ['ta', 'tb', 'ma', 'mb', 'pr', 'w', 'md', 't', 'asp', 'fc']) mm.u[k] = gl.getUniformLocation(pr, k);
    gl.uniform1i(mm.u.ta, 0); gl.uniform1i(mm.u.tb, 1);
    mm.cv = cv; mm.gl = gl; mm.pr = pr; return gl;
  }
  // uv window that crops an image to the stage around its matching detail (fx, fy) at zoom z
  function fit(iw, ih, cw, ch, f) {
    const ia = iw / ih, ca = cw / ch, z = f[2] || 1; let sx, sy;
    if (ia > ca) { sy = 1 / z; sx = ca / ia / z; } else { sx = 1 / z; sy = ia / ca / z; }
    const ox = clamp(f[0] - sx / 2, 0, 1 - sx), oy = clamp(f[1] - sy / 2, 0, 1 - sy);
    return { sx, sy, ox, oy, px: (f[0] - ox) / sx, py: (f[1] - oy) / sy };
  }
  function mmTex(i, img) { const gl = mm.gl; if (mm.tex[i]) gl.deleteTexture(mm.tex[i]); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); mm.tex[i] = t; }
  const loadImg = (v, w) => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(im)); im.onerror = () => { if (/\.avif$/.test(im.src)) im.src = im.src.replace(/\.avif$/, '.webp'); else rej(); }; im.src = urlOf(v, w); });
  function mmSize() {
    const el = mm.el, st = el.querySelector('.lw-mm-stage'), r = { width: st.offsetWidth, height: st.offsetHeight }; mm.dpr = Math.min(2, devicePixelRatio || 1); // layout size: the stage may still be mid-unfold
    const W = Math.max(2, Math.round(r.width * mm.dpr)), H = Math.max(2, Math.round(r.height * mm.dpr));
    if (mm.cv.width !== W || mm.cv.height !== H) { mm.cv.width = W; mm.cv.height = H; mm.gl.viewport(0, 0, W, H); }
    const m = mm.m, a = fit(mm.imgs[0].naturalWidth, mm.imgs[0].naturalHeight, W, H, m.fa), b = fit(mm.imgs[1].naturalWidth, mm.imgs[1].naturalHeight, W, H, m.fb);
    mm.fa = a; mm.fb = b; const g = mm.gl;
    g.uniform4f(mm.u.ma, a.sx, a.sy, a.ox, a.oy); g.uniform4f(mm.u.mb, b.sx, b.sy, b.ox, b.oy); g.uniform1f(mm.u.asp, W / H); g.uniform2f(mm.u.fc, a.px, a.py);
    st.style.setProperty('--rx', (a.px * 100).toFixed(2) + '%'); st.style.setProperty('--ry', (a.py * 100).toFixed(2) + '%');
    st.style.setProperty('--rbx', (b.px * 100).toFixed(2) + '%'); st.style.setProperty('--rby', (b.py * 100).toFixed(2) + '%');
  }
  function mmDraw(p, w, md, t) { const g = mm.gl; if (!g || !mm.tex[1]) return; g.uniform1f(mm.u.pr, p); g.uniform1f(mm.u.w, w); g.uniform1f(mm.u.md, md); g.uniform1f(mm.u.t, t); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  // the fold: 0.5 s hold on the old account, 2.8 s melt into the new, 0.9 s for the frame to split
  function mmPlay(fromStart) {
    cancelAnimationFrame(mm.raf); const el = mm.el, st = el.querySelector('.lw-mm-stage'); const t0 = performance.now();
    el.classList.remove('split'); el.classList.add('folding'); mm.st = { w: .5, done: false };
    const fr = now => {
      const s = (now - t0) / 1000; let p, w = 0, md = 0;
      if (!fromStart || s >= 4.2) { p = 1; md = 1; w = .5; }
      else if (s < .5) p = 0; else if (s < 3.3) p = ease((s - .5) / 2.8); else { p = 1; md = 1; w = .5 * ease(Math.min(1, (s - 3.3) / .9)); }
      el.classList.toggle('late', p > .5);
      mmDraw(p, w, md, s);
      if (md && w >= .5) { mm.st.done = true; el.classList.remove('folding'); el.classList.add('split'); mmSeam(.5); return; }
      mm.raf = requestAnimationFrame(fr);
    };
    mm.raf = requestAnimationFrame(fr);
  }
  function mmSeam(w) { if (!mm.el) return; mm.st.w = w; const st = mm.el.querySelector('.lw-mm-stage'); st.style.setProperty('--w', (w * 100).toFixed(2) + '%');
    const sm = mm.el.querySelector('.lw-mm-seam'); sm.setAttribute('aria-valuenow', String(Math.round(w * 100))); sm.setAttribute('aria-valuetext', w < .35 ? 'Mostly modern' : w > .65 ? 'Mostly the older account' : 'Split evenly');
    mmDraw(1, w, 1, 0); }
  async function mmActivate(el) {
    if (mm.el === el) return; mmDeactivate();
    const m = MIR[+el.dataset.mm]; mm.el = el; mm.m = m;
    if (reduced() || !mmGL()) { mmStatic(el); return; }
    const st = el.querySelector('.lw-mm-stage'); st.prepend(mm.cv); el.classList.add('gl', 'in');
    try { const ims = await Promise.all([loadImg(VIS[m.a][0], 1280), loadImg(VIS[m.b][0], 1280)]); if (mm.el !== el) return; mm.imgs = ims; }
    catch { el.classList.remove('gl'); mmStatic(el); return; }
    mmTex(0, mm.imgs[0]); mmTex(1, mm.imgs[1]); mmSize(); el.classList.add('ready');
    if (el.dataset.played) { el.classList.add('split'); mmSeam(mm.st ? mm.st.w : .5); mm.st = { w: .5, done: true }; mmSeam(.5); }
    else { el.dataset.played = '1'; mmPlay(true); }
  }
  function mmStatic(el) { el.classList.add('static', 'in');
    el.querySelectorAll('.lw-mm-static picture').forEach((pc, i) => { const img = pc.querySelector('img'); if (img.getAttribute('src')) return; const f = MIR[+el.dataset.mm][i ? 'fb' : 'fa'];
      img.style.objectPosition = `${(f[0] * 100).toFixed(1)}% ${(f[1] * 100).toFixed(1)}%`; picFallback(img); pc.querySelectorAll('source').forEach(x => x.srcset = x.dataset.srcset); img.onload = () => img.classList.add('ok'); img.src = img.dataset.src; }); }
  function mmDeactivate() {
    cancelAnimationFrame(mm.raf); mm.raf = 0;
    if (mm.gl) { for (let i = 0; i < 2; i++) if (mm.tex[i]) { mm.gl.deleteTexture(mm.tex[i]); mm.tex[i] = null; } }
    if (mm.el) { mm.el.classList.remove('ready', 'folding', 'gl'); if (mm.cv && mm.cv.parentNode) mm.cv.remove(); }
    mm.imgs = [null, null]; mm.el = null; mm.m = null;
  }
  function mmObserve() {
    const els = [...shell.querySelectorAll('.lw-mirror')]; if (!els.length) return;
    mm.io = new IntersectionObserver(es => { for (const en of es) {
      if (en.isIntersecting && en.intersectionRatio >= .45) mmActivate(en.target);
      else if (!en.isIntersecting && mm.el === en.target) mmDeactivate(); } }, { root: scroller, threshold: [0, .45] });
    els.forEach(el => mm.io.observe(el));
  }
  function mmRelease() { mm.io && mm.io.disconnect(); mm.io = null; mmDeactivate(); if (mm.gl) { try { const x = mm.gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); } catch {} } mm.gl = null; mm.cv = null; }
  function mmWire() {
    let drag = null;
    shell.addEventListener('pointerdown', e => { const st = e.target.closest('.lw-mirror.gl .lw-mm-stage'); if (!st || e.target.closest('button') || !mm.el || !mm.el.contains(st) || !mm.tex[1]) return;
      cancelAnimationFrame(mm.raf); mm.el.classList.remove('folding'); mm.el.classList.add('split'); drag = { id: e.pointerId, r: st.getBoundingClientRect(), x: e.clientX, y: e.clientY, on: false }; });
    shell.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; if (!drag.on) { if (Math.abs(e.clientX - drag.x) < 6) return; if (Math.abs(e.clientY - drag.y) > Math.abs(e.clientX - drag.x)) { drag = null; return; } drag.on = true; }
      mmSeam(clamp((e.clientX - drag.r.left) / drag.r.width, .02, .98)); }, { passive: true });
    const up = e => { if (drag && e.pointerId === drag.id) { if (!drag.on && mm.st && !mm.st.done) mmSeam(.5); if (mm.st) mm.st.done = true; drag = null; } };
    shell.addEventListener('pointerup', up); shell.addEventListener('pointercancel', up);
    shell.addEventListener('keydown', e => { const sm = e.target.closest && e.target.closest('.lw-mm-seam'); if (!sm || !mm.st || !mm.el || !mm.el.contains(sm)) return; const d = { ArrowLeft: -.05, ArrowRight: .05 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); mmSeam(clamp(mm.st.w + d, .02, .98)); } });
    addEventListener('resize', () => { if (mm.el && mm.tex[1]) { mmSize(); mmSeam(mm.st ? mm.st.w : .5); } }, { passive: true });
  }

  /* ================================================================ FULL-SCREEN VIEWER (pinch / pan / double-tap / wheel) */
  let lb = null;
  function openLightbox(v) {
    if (lb) closeLightbox();
    lb = document.createElement('div'); lb.className = 'lw-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image viewer');
    lb.innerHTML = `<div class="lw-lb-stage"><div class="lw-lb-img">${pic(v, 1280, false)}</div></div>
      <div class="lw-lb-bar"><div class="lw-lb-txt">${v.real ? `<b>${esc(v.kind)}</b>` : `<b class="rend">${esc(v.label || "ARTIST'S RENDERING — based on the recorded account")}</b>`}<span>${esc(v.caption)}</span><small>${esc(v.credit)}${v.license && !v.licenseUrl && String(v.credit || '').toLowerCase().includes(String(v.license).toLowerCase()) ? '' : ' · '}${v.licenseUrl ? `<a href="${esc(v.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(v.license)}</a>` : (String(v.credit || '').toLowerCase().includes(String(v.license || '').toLowerCase()) ? '' : esc(v.license))}${v.page ? ` · <a href="${esc(v.page)}" target="_blank" rel="noopener noreferrer">Original on Wikimedia Commons${PSI('ext','watch', 'psi-after')}</a>` : ''}${v.real ? ' · resized for this site' : ''}</small></div>
      <button type="button" class="lw-iconbtn lw-lb-x" aria-label="Close viewer">${svgIcon('M6 6l12 12M18 6L6 18')}</button></div><div class="lw-lb-hint">${matchMedia('(pointer:coarse)').matches ? 'Pinch or double-tap to zoom' : 'Scroll or double-click to zoom'}</div>`;
    shell.appendChild(lb); requestAnimationFrame(() => lb.classList.add('on'));
    const stage = lb.querySelector('.lw-lb-stage'), el = lb.querySelector('.lw-lb-img'), st = { s: 1, x: 0, y: 0 }, P = new Map();
    let base = null, lastTap = 0, moved = false;
    const apply = () => { el.style.transform = `translate3d(${st.x.toFixed(1)}px,${st.y.toFixed(1)}px,0) scale(${st.s.toFixed(3)})`; lb.classList.toggle('zoomed', st.s > 1.01); };
    const C = () => { const r = stage.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const zoomAt = (px, py, s) => { s = clamp(s, 1, 6); const [cx, cy] = C(), qx = (px - cx - st.x) / st.s, qy = (py - cy - st.y) / st.s; st.s = s; st.x = px - cx - s * qx; st.y = py - cy - s * qy; if (s === 1) st.x = st.y = 0; apply(); };
    const snap = () => { base = { s: st.s, x: st.x, y: st.y, pts: [...P.values()].map(q => ({ ...q })) }; };
    stage.addEventListener('pointerdown', ev => { stage.setPointerCapture(ev.pointerId); P.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); snap(); moved = false;
      if (P.size === 1) { const now = performance.now(); if (now - lastTap < 300) { zoomAt(ev.clientX, ev.clientY, st.s > 1.01 ? 1 : 2.6); lastTap = 0; } else lastTap = now; } });
    stage.addEventListener('pointermove', ev => { if (!P.has(ev.pointerId)) return; P.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); const pts = [...P.values()];
      if (pts.length >= 2 && base.pts.length >= 2) { const [a, b] = pts, [a0, b0] = base.pts, d = Math.hypot(a.x - b.x, a.y - b.y), d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y) || 1;
        const [cx, cy] = C(), m0x = (a0.x + b0.x) / 2, m0y = (a0.y + b0.y) / 2, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, s = clamp(base.s * d / d0, 1, 6), qx = (m0x - cx - base.x) / base.s, qy = (m0y - cy - base.y) / base.s;
        st.s = s; st.x = mx - cx - s * qx; st.y = my - cy - s * qy; moved = true; apply(); }
      else if (pts.length === 1 && base.s > 1.01) { st.x = base.x + pts[0].x - base.pts[0].x; st.y = base.y + pts[0].y - base.pts[0].y; moved = true; apply(); } });
    const up = ev => { P.delete(ev.pointerId); snap(); if (st.s <= 1.01) { st.s = 1; st.x = st.y = 0; apply(); } };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', ev => { ev.preventDefault(); zoomAt(ev.clientX, ev.clientY, st.s * (ev.deltaY < 0 ? 1.18 : 1 / 1.18)); }, { passive: false });
    stage.addEventListener('click', ev => { if (ev.target === stage && st.s <= 1.01 && !moved) closeLightbox(); });
    lb.querySelector('.lw-lb-x').addEventListener('click', closeLightbox); lb.querySelectorAll('img').forEach(picFallback);
    setTimeout(() => lb && lb.querySelector('.lw-lb-x').focus({ preventScroll: true }), 50);
  }
  function closeLightbox() { if (!lb) return; const l = lb; lb = null; l.classList.remove('on'); setTimeout(() => l.remove(), 260); const z = sheet && sheet.querySelector('.lw-hero-zoom'); if (z && sheetOpen) z.focus({ preventScroll: true }); }

  /* ================================================================ PATTERN THREADS */
  const thread = { motif: null };
  function setMotif(m) {
    thread.motif = m === thread.motif ? null : m;
    shell.querySelectorAll('.lw-chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.m === thread.motif)));
    shell.querySelector('.lw-thr').setAttribute('aria-pressed', String(!!thread.motif));
    shell.classList.toggle('lw-threading', !!thread.motif);
    for (const it of items) it.el.classList.toggle('th', !!thread.motif && it.e.motifs.includes(thread.motif));
    if (thread.motif) { const n = items.filter(it => it.e.motifs.includes(thread.motif)); threadBar.querySelector('span').textContent = `${MOT[thread.motif]} · ${n.length} records across ${new Set(n.map(it => it.e.era)).size} eras`; threadBar.classList.add('on'); drawThreads(thread.motif, true); }
    else { threadBar.classList.remove('on'); threadsSvg.innerHTML = ''; }
  }
  function drawThreads(m, animate) {
    const pts = items.filter(it => it.e.motifs.includes(m)).map(it => { const wide = vw >= 860; const x = wide ? vw / 2 : (it.left + it.right) / 2; return [x, it.cy]; });
    threadsSvg.setAttribute('width', vw); threadsSvg.setAttribute('height', contentH); threadsSvg.setAttribute('viewBox', `0 0 ${vw} ${contentH}`); threadsSvg.style.height = contentH + 'px';
    if (pts.length < 2) { threadsSvg.innerHTML = ''; return; }
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const sw = (i % 2 ? 1 : -1) * Math.min(vw * .34, 40 + (y1 - y0) * .04); d += ` C${(x0 + sw).toFixed(1)} ${(y0 + (y1 - y0) * .35).toFixed(1)} ${(x1 + sw).toFixed(1)} ${(y1 - (y1 - y0) * .35).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
    threadsSvg.innerHTML = `<path class="glow" d="${d}"/><path class="core draw" d="${d}"/>${pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6"/>`).join('')}`;
    const core = threadsSvg.querySelector('.core'); const L = core.getTotalLength ? core.getTotalLength() : 1e5;
    core.style.strokeDasharray = L; core.style.strokeDashoffset = animate && !reduced() ? L : 0;
    if (animate && !reduced()) requestAnimationFrame(() => requestAnimationFrame(() => { core.style.strokeDashoffset = 0; }));
    if (audible() && animate) try { SA().tone({ f: 392, to: 784, dur: .8, gain: .03, a: .1, rev: .6, dly: .3 }); } catch {}
  }

  /* ================================================================ FINALE: the constellation */
  let finaleLit = false, finaleVisible = false, finaleT0 = 0, fctx = null, fS = 0;
  function buildTimeline() {
    const tl = shell.querySelector('.lw-tl'), n = ERAS.length;
    const xOf = y => { const ei = ERAS.findIndex(e => y < e.to || e === ERAS[n - 1]); const e = ERAS[ei]; return (ei + clamp((y - e.from) / (e.to - e.from), 0, 1)) / n * 100; };
    tl.innerHTML = EV.map((e, i) => `<i style="left:${xOf(e.year).toFixed(2)}%;--c:${ERA_ACC[e.era]};transition-delay:${(i * 70)}ms"></i>`).join('') +
      [[-8000, '8000 BCE'], [-1500, '1500 BCE'], [400, '400'], [1940, '1940'], [2026, '2026']].map(([y, l], k) => `<b style="left:${xOf(y).toFixed(2)}%${k === 1 || k === 2 ? ';display:var(--mid,block)' : ''}">${l}</b>`).join('');
    const span = 2026 - ERAS[0].from - 1; // 8000 BCE → 2026 CE: there is no year 0
    const conts = new Set(EV.map(e => e.continent)).size;
    shell.querySelector('.lw-stat').innerHTML = `You traveled <b>${span.toLocaleString('en-US')}</b> years. <b>${EV.length}</b> encounters.${new Set(EV.map(e => e.era)).size === ERAS.length ? ' Every era.' : ''}${conts >= 7 ? ' Every continent.' : ` ${conts} continents.`}`;
    if (matchMedia('(max-width:520px)').matches) tl.style.setProperty('--mid', 'none');
  }
  function lightFinale() {
    finaleLit = true; finaleT0 = performance.now() / 1000; finale.classList.add('lit'); shell.querySelector('.lw-tl').classList.add('lit');
    const cv = finale.querySelector('canvas'); const r = cv.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1);
    fS = Math.round(r.width * d); cv.width = cv.height = fS; fctx = cv.getContext('2d'); landMed = landMed || decimate(.7);
    new IntersectionObserver(es => { finaleVisible = es[0].isIntersecting; }, { root: scroller }).observe(cv); finaleVisible = true;
    if (reduced()) drawFinale(finaleT0 + 30);
    if (audible()) try { const S = SA(); [523, 659, 784, 1047].forEach((f, k) => S.tone({ at: k * .35, f, dur: 2.4, gain: .025, a: .02, rev: .9, dly: .3 })); } catch {}
  }
  function drawFinale(t) {
    if (!fctx) return; const el = t - finaleT0, lon0 = reduced() ? -20 : -20 + el * 9, lat0 = 18;
    const P = drawGlobe(fctx, fS, lon0, lat0, landMed, { sea0: 'rgba(30,34,52,.9)', sea1: 'rgba(4,5,10,.95)', land: 'rgba(200,255,230,.28)', lw: fS / 340, rim: 'rgba(160,255,220,.35)' });
    if (!P) return; const ctx = fctx, step = .07;
    // arcs between consecutive encounters, drawn progressively (great-circle interpolation)
    ctx.lineWidth = fS / 420;
    for (let i = 1; i < EV.length; i++) {
      const k = clamp((el - i * step) / .6, 0, 1); if (k <= 0) break;
      const a = EV[i - 1], b = EV[i]; ctx.strokeStyle = ERA_ACC[b.era] + '88'; ctx.beginPath(); let pen = false;
      const A = toV(a), B = toV(b), N = 24;
      for (let s = 0; s <= N * k; s++) { const v = slerp(A, B, s / N), ll = toLL(v), p = P(ll[0], ll[1]); if (p[2] > 0) { if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; } } else pen = false; }
      ctx.stroke();
    }
    for (let i = 0; i < EV.length; i++) {
      const k = clamp((el - i * step) / .35, 0, 1); if (k <= 0) break; const e = EV[i], p = P(e.lon, e.lat); if (p[2] <= 0) continue;
      const r = fS / 150 * (1 + (1 - k) * 2.5), c = ERA_ACC[e.era];
      ctx.globalAlpha = .25 * k; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p[0], p[1], r * 3, 0, 6.283); ctx.fill();
      ctx.globalAlpha = k; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p[0], p[1], r * .7, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
    }
  }
  const D2R = Math.PI / 180;
  const toV = e => { const la = e.lat * D2R, lo = e.lon * D2R; return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; };
  const toLL = v => [Math.atan2(v[1], v[0]) / D2R, Math.asin(clamp(v[2], -1, 1)) / D2R];
  function slerp(a, b, t) { const d = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1), w = Math.acos(d); if (w < 1e-4) return a; const s = Math.sin(w), p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s; return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q]; }

  /* ================================================================ ENTRANCE: temporal descent */
  const STOPS = [[2026, ''], [1947, 'Roswell'], [1561, 'Nuremberg'], [-218, 'Ships in the sky'], [-8000, 'The first watchers']];
  function descent(mode) {
    // mode: 'full' (~6s, first time this session) · 'short' (~1.3s) · 'reduced' (crossfade)
    return new Promise(done => {
      const ov = document.createElement('div'); ov.className = 'lw-entrance';
      ov.innerHTML = `<div class="veil"></div><canvas></canvas><div class="lens"></div><div class="lw-ring"><svg viewBox="-360 -360 720 720" xmlns:xlink="http://www.w3.org/1999/xlink"><defs><path id="lw-rp" d="M0,-300a300,300 0 1,1 0,600a300,300 0 1,1 0,-600"/></defs><circle r="318" fill="none" stroke="rgba(255,210,170,.25)" stroke-dasharray="2 10"/><circle r="282" fill="none" stroke="rgba(190,140,255,.22)"/><text><textPath href="#lw-rp" xlink:href="#lw-rp">${'2026 · 1997 · 1976 · 1947 · 1897 · 1803 · 1639 · 1561 · 1235 · 776 · 100 BCE · 218 BCE · 593 BCE · 1600 BCE · 8000 BCE · '.repeat(1)}</textPath></text></svg></div><div class="lw-year"><b>2026</b><small></small></div><button class="lw-skip" type="button">Skip ›</button>`;
      document.body.appendChild(ov);
      const yb = ov.querySelector('.lw-year b'), ys = ov.querySelector('.lw-year small'), ring = ov.querySelector('.lw-ring'), veil = ov.querySelector('.veil'), cv = ov.querySelector('canvas');
      let finished = false, rafE = 0, g = null;
      const finish = () => { if (finished) return; finished = true; cancelAnimationFrame(rafE); document.removeEventListener('keydown', onKey, true); try { g && g.kill(.25); } catch {}
        ov.classList.add('out'); setTimeout(() => ov.remove(), 950); done(); };
      const onKey = ev => { if (ev.key === 'Escape') { ev.preventDefault(); finish(); } };
      document.addEventListener('keydown', onKey, true);
      ov.querySelector('.lw-skip').addEventListener('click', finish);
      if (mode === 'reduced') { veil.style.opacity = '1'; yb.textContent = '8000'; ys.textContent = 'BCE · The first watchers'; setTimeout(finish, 650); return; }
      const DUR = mode === 'full' ? 6.0 : 1.3;
      requestAnimationFrame(() => { veil.style.opacity = '.92'; ov.classList.add('go'); });
      document.body.classList.add('lw-departing');
      if (audible()) try { const S = SA(); g = S.group(); S.noise({ f: 200, to: 4200, ft: 'bandpass', q: .8, dur: DUR * .8, gain: .06, swell: true, rev: .6 }, g); S.tone({ f: 110, to: 41, dur: DUR, gain: .06, type: 'triangle', a: DUR * .3, rev: .5 }, g); } catch {}
      // star rewind: spiralling inward, bent around a lens at the centre
      const W = innerWidth, H = innerHeight, d = W * H > 600000 ? 1 : Math.min(1.5, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; const ctx = cv.getContext('2d'); ctx.scale(d, d);
      // streaks are batched into 6 paths (3 colours × 2 widths): one stroke() each, not one per star
      const COLS = ['255,255,255', '255,200,150', '190,150,255'];
      const N = Math.round(clamp(W * H / 1700, 220, 520)), st = Array.from({ length: N }, () => { const r = Math.random(); return { r: 20 + Math.random() * Math.hypot(W, H) * .6, a: Math.random() * 6.283, s: .4 + Math.random(), c: r < .15 ? 2 : r < .4 ? 1 : 0 }; });
      const t0 = performance.now(); let lastStop = -1;
      const step = now => {
        const tt = (now - t0) / 1000, p = clamp(tt / DUR, 0, 1);
        // speed profile: accelerate, cruise, brake
        const v = Math.sin(Math.PI * clamp(p * 1.05, 0, 1)) ** 1.4;
        ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(0,0,0,${.28 + (1 - v) * .4})`; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter'; const cx = W / 2, cy = H / 2, E = Math.min(W, H) * .12 * sstep(0, .4, p), E2 = E * E;
        const alpha = (.35 + .65 * v).toFixed(2), maxR = Math.hypot(W, H);
        for (let col = 0; col < 3; col++) for (let wide = 0; wide < 2; wide++) {
          ctx.beginPath(); ctx.strokeStyle = `rgba(${COLS[col]},${alpha})`; ctx.lineWidth = wide ? 1.7 : .9;
          for (const s of st) {
            if (s.c !== col || (s.s > .9) !== !!wide) continue;
            const r0 = s.r, a0 = s.a; s.a -= (0.4 + 3.2 * v) * s.s * 0.016 * (180 / (r0 + 40)); s.r -= (40 + 900 * v) * s.s * 0.016 * (r0 / 600);
            if (s.r < 8) { s.r = maxR * (.45 + Math.random() * .2); s.a = Math.random() * 6.283; continue; }
            const R1 = s.r + E2 / Math.max(s.r, 1), R0 = r0 + E2 / Math.max(r0, 1); // weak-lens approximation: light bends around the centre
            ctx.moveTo(cx + Math.cos(a0) * R0, cy + Math.sin(a0) * R0); ctx.lineTo(cx + Math.cos(s.a) * R1, cy + Math.sin(s.a) * R1);
          }
          ctx.stroke();
        }
        // ring of years spins backward and slows
        ring.style.transform = `rotate(${(-p * (mode === 'full' ? 540 : 260) * (1 - .35 * p)).toFixed(2)}deg) scale(${(1.15 - .25 * p).toFixed(3)})`;
        // the year counter falls through milestones
        // 2026 holds briefly, then each leg travels for 65% of its time and holds on the milestone (label shown) for 35%
        const q = clamp((p - .06) / .8, 0, 1), segs = STOPS.length - 1, sp = q * segs, si = Math.min(segs - 1, Math.floor(sp)), local = sp - si, sk = sstep(0, .65, local);
        const a = STOPS[si][0], b = STOPS[si + 1][0];
        const yv = Math.round(lerp(a, b, sk)); const f = fmtYear(yv); yb.textContent = String(f.n);
        const stopNow = p < .06 ? 0 : (local >= .65 || q >= 1 ? si + 1 : -1);
        if (stopNow < 0 && lastStop < 0) { const want = f.s || '\u00a0'; if (ys.textContent !== want) ys.textContent = want; }
        if (stopNow !== lastStop) { lastStop = stopNow; if (stopNow < 0) ys.textContent = f.s || '\u00a0'; else { const S0 = STOPS[stopNow]; const fs = fmtYear(S0[0]); ys.textContent = (fs.s ? fs.s + (S0[1] ? ' · ' : '') : '') + (S0[1] || 'Today'); }
          if (audible() && stopNow > 0) try { SA().tone({ f: 1400 - stopNow * 180, dur: .18, gain: .03, a: .002, rev: .5, dly: .2 }, g); } catch {} }
        if (p > .86 && !ov.classList.contains('land')) { ov.classList.add('land'); if (audible()) try { SA().tone({ f: 196, dur: 2.2, gain: .05, a: .4, rev: .8, type: 'triangle' }, g); } catch {} }
        if (p >= 1) { finish(); return; }
        rafE = requestAnimationFrame(step);
      };
      rafE = requestAnimationFrame(step);
    });
  }
  function ascent() {
    // the way home: time spins forward to 2026 and the Observation Deck rises back
    return new Promise(done => {
      if (reduced()) { done(); return; }
      const ov = document.createElement('div'); ov.className = 'lw-entrance go';
      ov.innerHTML = `<div class="veil" style="opacity:.0"></div><div class="lw-year"><b>8000</b><small>BCE</small></div>`; document.body.appendChild(ov);
      const v = ov.querySelector('.veil'), yb = ov.querySelector('b'), ys = ov.querySelector('small'); requestAnimationFrame(() => { v.style.opacity = '.96'; });
      const t0 = performance.now(), DUR = 1.1;
      const step = now => { const p = clamp((now - t0) / 1000 / DUR, 0, 1), y = Math.round(lerp(-8000, 2026, sstep(0, 1, p))), f = fmtYear(y); yb.textContent = f.n; ys.textContent = f.s || 'Observation Deck';
        if (p < 1) requestAnimationFrame(step); else { ov.classList.add('out'); setTimeout(() => ov.remove(), 950); done(); } };
      requestAnimationFrame(step);
      if (audible()) try { SA().tone({ f: 41, to: 220, dur: 1.2, gain: .05, type: 'triangle', a: .3, rev: .5 }); } catch {}
    });
  }

  /* ================================================================ OPEN / CLOSE */
  let opened = false, pushed = false, resizeT = 0, busy = false;
  async function open(opts = {}) {
    if (opened || busy) return; busy = true; build();
    if (location.hash === '#long-watch') pushed = true; // the address was set when the button was pressed
    try { window.SignalAudio && window.SignalAudio.unlock && audible() && window.SignalAudio.unlock(); } catch {}
    const mode = reduced() ? 'reduced' : (opts.instant ? 'none' : 'short'); // the cold open now does the rewind; the long tunnel would play it twice
    ss.set('ps-lw-intro', '1');
    const showShell = () => {
      shell.hidden = false; document.body.classList.add('lw-open'); opened = true;
      scroller.scrollTop = 0; sTop = 0; curEra = -1; curItem = -1; dirtyScroll = true; lastEraSound = -1; lastYearShown = null; digitCount = 0; digitEls.forEach(d => d.pos = -1);
      measure(); observe(); curEra = 0; startLoop(); tallyN = -1; odoY = settleY = COLD_YEAR;
      // resume where the reader left off (saved by the tally as they scroll)
      const rb = shell.querySelector('.lw-resume'); let pos = null; try { pos = localStorage.getItem('ps-lw-pos'); } catch {}
      const ri = pos ? items.findIndex(it => it.e.id === pos) : -1;
      if (rb) { if (ri > 2) { rb.hidden = false; rb.dataset.i = ri; rb.textContent = 'Resume at ' + items[ri].e.title + ' (' + yearLabel(items[ri].e.year) + ')'; } else rb.hidden = true; }
    };
    if (mode === 'none') showShell();
    else { const p = descent(mode); setTimeout(showShell, mode === 'full' ? 4600 : mode === 'short' ? 700 : 300); await p; if (!opened) showShell(); }
    document.body.classList.remove('lw-departing');
    if (!pushed) { try { history.pushState({ lw: 1 }, '', location.pathname + location.search + '#long-watch'); pushed = true; } catch {} }
    setTimeout(() => scroller.focus({ preventScroll: true }), 50);
    busy = false;
  }
  async function close(opts = {}) {
    if (!opened || busy) return; busy = true;
    closeSheet(); closeMotifs(); if (thread.motif) setMotif(thread.motif);
    const fast = true; // exits are quick and quiet; the descent is for entering
    if (!fast) { await new Promise(r => { ascent().then(r); setTimeout(() => { hideShell(); }, 520); }); }
    else hideShell();
    if (pushed && !opts.fromPop) { pushed = false; try { history.back(); } catch {} } else pushed = false;
    busy = false;
    const b = document.getElementById('lw-launch'); if (b && !opts.toAtlas) b.focus({ preventScroll: true });
    try { window.dispatchEvent(new CustomEvent('lw:closed', { detail: { toAtlas: !!opts.toAtlas } })); } catch {}
  }
  /* CONVERGENCE: open straight onto one entry (used by Intel ECHOES) */
  async function openEntry(id) {
    const i = EV.findIndex(e => e.id === id);
    if (!opened) await open({ quick: true }); if (i < 0 || !opened) return;
    measure(); const it = items[i];
    scroller.scrollTop = clamp(it.top - vh * .3, 0, Math.max(0, scroller.scrollHeight - vh)); sTop = scroller.scrollTop; dirtyScroll = true;
    it.el.classList.add('in');
    setTimeout(() => openSheet(i, it.card), reduced() ? 0 : 160);
  }
  function hideShell() {
    if (!opened) return; opened = false; stopLoop(); unobserve();
    shell.hidden = true; document.body.classList.remove('lw-open', 'lw-departing'); // hide first: the hub paints this frame
    (window.requestIdleCallback || (f => setTimeout(f, 60)))(() => { if (opened) return;
    // release everything heavy: backdrops, particle pools, canvas backing stores
    for (const el of bgLayers.values()) el.remove(); bgLayers.clear(); pools.clear();
    pre.clear();
    amb.width = amb.height = 1; actx = null; gState.ctx = null; gState.visited.clear(); gState.cur = -1;
    if (fctx) { const cv = finale.querySelector('canvas'); cv.width = cv.height = 1; fctx = null; } finaleLit = false; finale.classList.remove('lit'); shell.querySelector('.lw-tl').classList.remove('lit');
    for (const it of items) it.el.classList.remove('in', 'done');
    }, { timeout: 800 });
    if (window.PSRoutes && window.PSRoutes.popping) return; // no arrival flourish on Back
    document.body.classList.add('lw-arriving'); requestAnimationFrame(() => requestAnimationFrame(() => { document.body.classList.remove('lw-arriving'); document.body.classList.add('lw-arrived'); setTimeout(() => document.body.classList.remove('lw-arrived'), 1100); }));
  }
  async function toAtlas(id) {
    await close({ fast: true, toAtlas: true });
    const launch = document.getElementById('atlas-launch'), atlasShell = document.getElementById('atlas-shell'); if (!launch || !atlasShell) return;
    launch.click();
    const t0 = performance.now();
    const wait = () => { if (!atlasShell.hidden || performance.now() - t0 > 3000) {
      setTimeout(() => { try { window.__atlasAscension && window.__atlasAscension.skipBoot && window.__atlasAscension.skipBoot(); } catch {}
        setTimeout(() => { try { window.__atlasAscension && window.__atlasAscension.openDossier(id); } catch {} }, 420); }, 120);
    } else requestAnimationFrame(wait); };
    wait();
  }

  /* ================================================================ MOTIF MENU */
  function openMotifs() { motifsEl.hidden = false; shell.querySelector('.lw-thr').setAttribute('aria-expanded', 'true'); const f = motifsEl.querySelector('.lw-chip'); f && f.focus({ preventScroll: true }); }
  function closeMotifs() { if (motifsEl.hidden) return; motifsEl.hidden = true; shell.querySelector('.lw-thr').setAttribute('aria-expanded', 'false'); }

  /* ================================================================ WIRING */
  function wire() {
    scroller.addEventListener('scroll', onScroll, { passive: true });
    // a swipe or a scroll of the record skips the reveal straight to its end state
    sheet.addEventListener('touchmove', () => { if (revealing) finishReveal(); }, { passive: true });
    sheet.addEventListener('wheel', () => { if (revealing) finishReveal(); }, { passive: true });
    shell.addEventListener('click', ev => {
      const t = ev.target;
      if (revealing && t.closest('.lw-sheet')) { finishReveal(); if (!t.closest('button,a')) return; }
      const mo = t.closest('[data-mm-open]'); if (mo) { openSheet(+mo.dataset.mmOpen, mo); return; }
      const rp = t.closest('.lw-mm-replay'); if (rp) { if (mm.el && mm.tex[1]) mmPlay(true); return; }
      const hsb = t.closest('.lw-hs'); if (hsb) { showTip(+hsb.dataset.h, 5000); return; }
      const gal = t.closest('[data-vis]'); if (gal) { renderHero(EV[sheetIx], +gal.dataset.vis, false); return; }
      if (t.closest('.lw-hero-zoom') || (t.closest('.lw-hero-frame') && !t.closest('.lw-tip'))) { const v = (VIS[EV[sheetIx].id] || [])[visIx]; if (v) openLightbox(v); return; }
      const card = t.closest('.lw-card'); if (card) { openSheet(+card.dataset.i, card); return; }
      if (t.closest('.lw-x')) { close(); return; }
      if (t.closest('.lw-return')) { close(); return; }
      const rs = t.closest('.lw-resume'); if (rs) { const it = items[+rs.dataset.i]; if (it) scroller.scrollTo({ top: Math.max(0, it.top - vh * .3), behavior: 'auto' }); return; }
      const kp = t.closest('[data-keep]'); if (kp) { const k = kp.dataset.keep; close({ quick: true }).then(() => { try { document.querySelector(k === 'fc' ? '.fc-launch' : k === 'vault' ? '.vault-launch' : '#atlas-launch').click(); } catch {} }); return; }
      if (t.closest('.lw-sheet-x') || t === scrim) { closeSheet(); return; }
      const go = t.closest('[data-go]'); if (go) { gotoSheet(+go.dataset.go); return; }
      const at = t.closest('[data-atlas]'); if (at) { toAtlas(at.dataset.atlas); return; }
      const wd = t.closest('[data-world]'); if (wd && window.__worldOpen) { const id = wd.dataset.world; close({ fast: true }).then(() => window.__worldOpen({ case: id })); return; }
      if (t.closest('.lw-thr')) { motifsEl.hidden ? openMotifs() : closeMotifs(); return; }
      const chip = t.closest('.lw-chip'); if (chip) { setMotif(chip.dataset.m); closeMotifs(); return; }
      if (t.closest('.lw-threadbar button')) { if (thread.motif) setMotif(thread.motif); return; }
      const rb = t.closest('.lw-rail button'); if (rb) { jumpEra(+rb.dataset.i); return; }
      if (t.closest('.lw-odo')) { jumpEra((curEra + 1) % ERAS.length); return; }
      if (!t.closest('.lw-motifs')) closeMotifs();
    });
    document.addEventListener('keydown', ev => {
      if (!opened) return;
      if (revealing) finishReveal();
      if (ev.key === 'Escape') { ev.preventDefault(); if (lb) { closeLightbox(); return; } if (sheetOpen) closeSheet(); else if (!motifsEl.hidden) closeMotifs(); else close(); return; }
      if (sheetOpen && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) { gotoSheet(sheetIx + (ev.key === 'ArrowRight' ? 1 : -1)); return; }
      if (sheetOpen && ev.key === 'Tab') { const f = [...sheet.querySelectorAll('button:not([disabled]),a[href]')]; if (!f.length) return; const a = f[0], z = f[f.length - 1];
        if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } }
      if ((ev.key === 'Enter' || ev.key === ' ') && document.activeElement && document.activeElement.classList.contains('lw-odo')) { ev.preventDefault(); jumpEra((curEra + 1) % ERAS.length); }
    });
    addEventListener('resize', () => { if (!opened) return; clearTimeout(resizeT); resizeT = setTimeout(() => { measure(); dirtyScroll = true; }, 140); }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!opened) return; if (document.hidden) stopLoop(); else startLoop(); });
    addEventListener('popstate', () => { if (opened && pushed) { pushed = false; close({ fromPop: true, fast: true }); } });
    RM.addEventListener && RM.addEventListener('change', () => { if (opened) { sizeAmb(); for (const it of items) it.el.classList.add('in'); } });
  }
  function jumpEra(i) { const s = eraSecs[i]; if (!s) return; scroller.scrollTo({ top: Math.max(0, s.top - vh * .1), behavior: reduced() ? 'auto' : 'smooth' }); }

  window.LongWatch = { open, openEntry, close, get isOpen() { return opened; }, _debug: () => ({ era: ERAS[curEra] && ERAS[curEra].id, item: curItem, year: lastYearShown, bgLayers: bgLayers.size, pools: pools.size, imgsAttached: shell.querySelectorAll('.lw-card img[src]').length, imgsLoaded: shell.querySelectorAll('.lw-card img.ok').length, preloaded: pre.size, revealing, budget }) };
})();
