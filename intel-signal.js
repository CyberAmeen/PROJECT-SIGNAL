/* PROJECT SIGNAL — INTEL: "Signal Lock" loader, merged-coverage stream, animated scenes,
   hyperspace swipes, hologram headlines, optional sound, Signal of the Day and observer rank.
   Front-end only: reads the same public SENTINEL snapshot as before, sends nothing anywhere. */
(() => {
  'use strict';
  const C = window.IntelCore;
  const shell = document.getElementById('stream-shell'), view = document.getElementById('stream-view');
  if (!C || !shell || !view) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const rngFrom = seed => { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const ago = ms => { if (!ms) return 'time unknown'; const m = Math.max(0, (Date.now() - ms) / 60000); if (m < 60) return Math.max(1, Math.round(m)) + 'm ago'; const hr = m / 60; if (hr < 48) return Math.round(hr) + 'h ago'; return Math.round(hr / 24) + 'd ago'; };
  const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  /* ---------------------------------------------------------------- SOUND (off by default) */
  /* Sound now lives in the site-wide engine (signal-audio.js + sound-barrier.js). */
  const Sound = {
    get on() { return !!(window.SignalAudio && window.SignalAudio.enabled); },
    ensure() { if (window.SignalAudio) window.SignalAudio.unlock(); },
    play(name, o) { const S = window.SignalAudio; if (!S || !S.ui) return; const map = { tick: 'decode', whoosh: 'swipe', rank: 'rank' }; if (map[name]) S.ui(map[name], o); },
    toggle() { const S = window.SignalAudio; if (!S) return false; S.unlock(); S.enabled = !S.enabled; return S.enabled; }
  };

  /* ---------------------------------------------------------------- STATE */
  let lastSnap = null, model = { clusters: [], filtered: 0, total: 0 }, list = [], idx = -1, busy = false, settleTimer = 0, dwellTimer = 0, ticker = 0;
  const prevVisit = store.get('ps-intel-lastvisit', 0);
  let order = store.get('ps-intel-order2', 'top'); if (!['top', 'latest', 'shuffle'].includes(order)) order = 'top';
  if (typeof readSnapshot === 'function') { const orig = readSnapshot; readSnapshot = async p => { const r = await orig(p); lastSnap = r; return r; }; } // eslint-disable-line no-global-assign

  /* saved transmissions (full copies, so they survive after a story leaves the feed) */
  let saved = store.get('ps-intel-saved-v1', []); if (!Array.isArray(saved)) saved = [];
  const isSaved = id => saved.some(s => s.id === id);
  const persistSaved = () => store.set('ps-intel-saved-v1', saved.slice(0, 80));

  /* observer rank */
  const RANKS = [['CADET', 0], ['ANALYST', 8], ['FIELD AGENT', 25], ['COMMANDER', 60]];
  let rank = store.get('ps-intel-rank-v1', null);
  if (!rank || typeof rank !== 'object') rank = { n: 0, ids: [], day: dayKey(), today: [] };
  if (rank.day !== dayKey()) { rank.day = dayKey(); rank.today = []; }
  const rankOf = n => { let r = 0; RANKS.forEach((x, i) => { if (n >= x[1]) r = i; }); return r; };

  /* ---------------------------------------------------------------- ATLAS LINKS */
  const STATES = { alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA', colorado: 'CO', connecticut: 'CT', delaware: 'DE', florida: 'FL', georgia: 'GA', hawaii: 'HI', idaho: 'ID', illinois: 'IL', indiana: 'IN', iowa: 'IA', kansas: 'KS', kentucky: 'KY', louisiana: 'LA', maine: 'ME', maryland: 'MD', massachusetts: 'MA', michigan: 'MI', minnesota: 'MN', mississippi: 'MS', missouri: 'MO', montana: 'MT', nebraska: 'NE', nevada: 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM', 'north carolina': 'NC', 'north dakota': 'ND', ohio: 'OH', oklahoma: 'OK', oregon: 'OR', pennsylvania: 'PA', 'rhode island': 'RI', 'south carolina': 'SC', 'south dakota': 'SD', tennessee: 'TN', texas: 'TX', utah: 'UT', vermont: 'VT', virginia: 'VA', 'west virginia': 'WV', wisconsin: 'WI', wyoming: 'WY' };
  const PLACES = { 'skinwalker': 'UT', 'area 51': 'NV', 'roswell': 'NM' };
  function atlasTarget(c) {
    const cities = (window.__atlas && window.__atlas.cities) || []; if (!cities.length) return null;
    if (c.cityId) { const hit = cities.find(x => x.id === c.cityId); if (hit) return { id: hit.id, label: hit.name }; }
    const t = ' ' + c.title.toLowerCase().replace(/[^a-z0-9\s]/g, ' ') + ' ';
    const city = cities.find(x => x.name.length > 4 && !/washington|new york city/i.test(x.name) && t.includes(' ' + x.name.toLowerCase() + ' '));
    if (city) return { id: city.id, label: city.name };
    let code = null, name = '';
    for (const k of Object.keys(PLACES)) if (t.includes(' ' + k + ' ')) { code = PLACES[k]; name = k; break; }
    if (!code) for (const k of Object.keys(STATES).sort((a, b) => b.length - a.length)) if (t.includes(' ' + k + ' ')) { code = STATES[k]; name = k; break; }
    if (!code) return null;
    const inState = cities.filter(x => x.state === code); if (!inState.length) return null;
    const hub = inState.find(x => x.priority) || inState[0];
    const stateName = Object.keys(STATES).find(k => STATES[k] === code) || name;
    return { id: hub.id, label: stateName.replace(/\b\w/g, m => m.toUpperCase()) };
  }
  function openAtlasAt(id) {
    clearResume(); closeStream();
    const btn = document.getElementById('atlas-launch'); if (!btn) return;
    btn.click();
    setTimeout(() => { try { window.__atlasAscension && window.__atlasAscension.skipBoot && window.__atlasAscension.skipBoot(); } catch {} try { window.__atlas && window.__atlas.choose(id, true); } catch {} }, 140);
  }

  /* ---------------------------------------------------------------- SCENES (code-drawn, animated, no images) */
  function stars(rng, n, palette) {
    const out = []; for (let i = 0; i < n; i++) { const s = rng() < 0.12 ? 2 : 1; out.push(`${(rng() * 100).toFixed(2)}vw ${(rng() * 100).toFixed(2)}vh 0 ${s === 2 ? '.6px' : '0'} ${palette[Math.floor(rng() * palette.length)]}`); }
    return out.join(',');
  }
  function ridge(rng, base, amp, pts) {
    let d = `M0 100 L0 ${base}`; for (let i = 1; i <= pts; i++) { const x = (i / pts) * 400; const y = base - rng() * amp + (i % 2 ? amp * 0.25 : 0); d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    return d + ' L400 100 Z';
  }
  const tick = (min, max, dec, suf = '') => `data-tick="${min}|${max}|${dec}|${h(suf)}"`;
  function centerpiece(c, rng) {
    const text = c.text.toLowerCase();
    switch (c.scene) {
      case 'facility': return `
        <div class="fx-stage"><div class="fx-rig">
          <div class="fx-grid"></div>
          ${[1, 2, 3, 4].map(k => `<div class="fx-level l${k}"><i></i><i></i><i></i></div>`).join('')}
          <div class="fx-scan"></div>
          <b class="fx-node n1"></b><b class="fx-node n2"></b><b class="fx-node n3"></b>
        </div></div>
        <div class="fx-beam"></div>
        <div class="fx-callout c1"><b>LEVEL −1</b>ACCESS</div><div class="fx-callout c2"><b>LEVEL −3</b>STORAGE</div><div class="fx-callout c3"><b>DEPTH</b><span ${tick(40, 120, 0, ' m')}>— m</span></div>`;
      case 'sensor': return `
        <div class="sx-screen"><div class="sx-noise"></div>
          <div class="sx-horizon"><i></i></div><div class="sx-ladder sx-l"></div><div class="sx-ladder sx-r"></div>
          <div class="sx-path"><div class="sx-target"><i class="sx-obj"></i><div class="sx-reticle"><s></s><s></s><s></s><s></s></div></div></div>
          <div class="sx-cross"></div>
          <div class="sx-data tl">TRK 01 · <em>LOCK</em></div><div class="sx-data tr">AZ <span ${tick(200, 230, 1, '°')}>—</span></div>
          <div class="sx-data bl">EL <span ${tick(8, 20, 1, '°')}>—</span> · RNG <span ${tick(18, 40, 1, ' NM')}>—</span></div><div class="sx-data br">IR · WHT · <span ${tick(1, 9, 0, 'x')}>—</span></div>
        </div>`;
      case 'bio': return `
        <div class="bx-capsule"><div class="bx-helix">${Array.from({ length: 20 }, (_, i) => `<div class="bx-rung" style="--i:${i}"><i></i><s></s><b></b></div>`).join('')}</div>
          ${Array.from({ length: 9 }, (_, i) => `<u class="bx-bubble" style="--x:${(rng() * 80 + 10).toFixed(0)}%;--d:${(rng() * 4 + 3).toFixed(1)}s;--w:${(rng() * 3).toFixed(1)}s"></u>`).join('')}</div>
        <div class="bx-read r1"><b>SAMPLE</b> <span ${tick(100, 999, 0)}>—</span>-<span ${tick(10, 99, 0)}>—</span></div><div class="bx-read r2"><b>SEQUENCE</b> UNRESOLVED</div>`;
      case 'files': { const stamp = /declassif/.test(text) ? 'DECLASSIFIED' : 'RELEASED';
        return `<div class="dx-stage"><div class="dx-stack">${[1, 2, 3].map(k => `<div class="dx-page p${k}"><em>${k === 1 ? 'MEMORANDUM' : k === 2 ? 'SECRET // NOFORN' : 'CASE FILE'}</em>${Array.from({ length: 9 }, (_, i) => `<i class="${rng() < 0.3 ? 'r' : ''}" style="--w:${(45 + rng() * 50).toFixed(0)}%;--i:${i}"></i>`).join('')}</div>`).join('')}<div class="dx-scan"></div></div>
          <div class="dx-stamp">${stamp}</div></div>`; }
      case 'sighting': return `
        <div class="gx-sky"></div><div class="gx-aurora"></div>
        <div class="gx-craft"><div class="gx-trail"></div><i></i></div>
        <svg class="gx-ridge far" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="${ridge(rng, 62, 22, 14)}"/></svg>
        <div class="gx-glow"></div>
        <svg class="gx-ridge near" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="${ridge(rng, 78, 18, 9)}"/></svg>
        <div class="gx-vf"><s></s><s></s><s></s><s></s><span class="gx-rec">● REC</span><span class="gx-tc" ${tick(0, 59, 0)}>00</span></div>`;
      case 'cosmos': return `
        <div class="cx-planet"><i></i></div>
        <div class="cx-ant"><div class="cx-beam"></div><div class="cx-pulses"><i></i><i></i><i></i></div>
          <svg class="cx-dish" viewBox="0 0 200 170"><defs><linearGradient id="cxg${c.seed % 997}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeaff" stop-opacity=".9"/><stop offset="1" stop-color="#3d8bff" stop-opacity=".25"/></linearGradient></defs>
            <path class="bowl" d="M14 58 Q100 132 186 58 Q100 96 14 58Z" fill="url(#cxg${c.seed % 997})"/>
            <path d="M14 58 Q100 96 186 58" /><path d="M40 70 L100 22 L160 70 M100 22 L100 88" />
            <circle cx="100" cy="20" r="5"/>
            <path d="M100 96 L100 120 M70 160 L88 120 H112 L130 160 Z M56 160 H144" /></svg></div>
        <div class="cx-read">RX <span ${tick(1420, 1421, 3, ' MHz')}>—</span></div>`;
      case 'craft': return `
        <div class="kx-cone"></div>
        <div class="kx-stage"><div class="kx-holo"><i class="kx-r r1"></i><i class="kx-r r2"></i><i class="kx-r r3"></i><i class="kx-dome"></i></div></div>
        <div class="kx-scan"></div><div class="kx-tag">SCHEMATIC · ILLUSTRATIVE</div>`;
      case 'hearing': return `
        <svg class="hx-arc" viewBox="0 0 400 200">${Array.from({ length: 4 }, (_, r) => Array.from({ length: 11 + r * 3 }, (_, i) => { const cnt = 11 + r * 3; const ang = Math.PI * (0.1 + 0.8 * i / (cnt - 1)); const R = 80 + r * 26; return `<circle cx="${(200 - Math.cos(ang) * R).toFixed(1)}" cy="${(190 - Math.sin(ang) * R * 0.62).toFixed(1)}" r="3" style="--k:${((i * 7 + r * 3) % 11)}"/>`; }).join('')).join('')}</svg>
        <div class="hx-wave">${Array.from({ length: 24 }, (_, i) => `<i style="--k:${i};--a:${(0.3 + rng() * 0.7).toFixed(2)}"></i>`).join('')}</div>
        <div class="hx-lines"><i></i><i></i><i></i></div><div class="hx-tag">TESTIMONY · RECORDED</div>`;
      default:
        if (X() && X().SCENES[c.scene]) return X().html(c.scene, rng);
        return `
        <div class="ox-planet"><i></i></div><div class="ox-sat"><i></i><b></b></div>
        <div class="ox-rings"><i></i><i></i><i></i></div>`;
    }
  }
  /* Only the visible transmission and its neighbours keep a live scene (memory: iOS reloads the tab
     when too many composited layers pile up). Everything else is an empty, cheap slot. */
  let sceneCache = [];
  function mountScenes(center) {
    $$('.ix-scene-slot', view).forEach(slot => {
      const k = Number(slot.dataset.slot), want = Math.abs(k - center) <= 1;
      if (want && !slot.firstElementChild && sceneCache[k]) slot.innerHTML = sceneCache[k];
      else if (!want && slot.firstElementChild) slot.textContent = '';
    });
    $$('.ix-echo img', view).forEach(im => { const k = +im.dataset.slide, want = Math.abs(k - center) <= 1;
      if (want && !im.getAttribute('src')) { im.onload = () => im.classList.add('ok'); im.onerror = () => im.remove(); im.src = im.dataset.src; }
      else if (!want && im.getAttribute('src')) { im.classList.remove('ok'); im.removeAttribute('src'); } });
  }
  /* ---------------------------------------------------------------- GALACTIC REGIONS
     Each slide is lit by a region: scene hue/saturation, background, glows, accent lines and a decorative HUD.
     Pure gold is reserved for Gold Signal. Colour is atmosphere only — credibility and verification badges keep
     their own colours. Accent colours were checked for WCAG AA (≥4.5:1) against each region's panel and HUD chip. */
  const ORDER_UI = { top: { icon: 'star', label: 'Top stories', text: 'top stories first' }, latest: { icon: 'latest', label: 'Latest first', text: 'latest first' }, shuffle: { icon: 'shuffle', label: 'Shuffled', text: 'shuffled' } };
  const REGIONS = [
    { name: 'Emerald Core', code: 'EC', hue: -62, sat: 1.05, bri: 1.00, a: '#0b4a39', b: '#7DFFC8', c: '#8affd9', acc: '#7dffc8', pan: '#03120e' },
    { name: 'Rose Nebula', code: 'RN', hue: 112, sat: 1.10, bri: 1.02, a: '#57123f', b: '#ff6fb5', c: '#ffb3d9', acc: '#ffa3d1', pan: '#14040e' },
    { name: 'Violet Deep', code: 'VD', hue: 44, sat: 1.15, bri: 0.96, a: '#1f1063', b: '#8f6bff', c: '#c3b1ff', acc: '#bfadff', pan: '#080418' },
    { name: 'Pulsar Ice', code: 'PI', hue: -26, sat: 0.55, bri: 1.14, a: '#0b3550', b: '#bff4ff', c: '#ffffff', acc: '#c6f5ff', pan: '#03101a' },
    { name: 'Aurora Drift', code: 'AD', hue: -48, sat: 1.15, bri: 1.02, a: '#053f46', b: '#3fffd8', c: '#a8ffb8', acc: '#82f7e3', pan: '#021214' },
    { name: 'Red Giant', code: 'RG', hue: 142, sat: 1.15, bri: 0.94, a: '#4a0710', b: '#ff4d3d', c: '#ff9a6b', acc: '#ffa090', pan: '#140305' },
    { name: 'Solar Wind', code: 'SW', hue: 166, sat: 1.00, bri: 1.00, a: '#4a2208', b: '#ff8a3d', c: '#ffc49a', acc: '#ffb98c', pan: '#140903' },
    { name: 'Andromeda Dusk', code: 'AN', hue: 66, sat: 0.62, bri: 1.06, a: '#3a2550', b: '#ffb8a0', c: '#c7a6ff', acc: '#efcdf5', pan: '#0f0814' },
    { name: 'Cobalt Drift', code: 'CD', hue: 0, sat: 1.00, bri: 1.00, a: '#0a1a4c', b: '#3d8bff', c: '#9fd8ff', acc: '#9ccaff', pan: '#030817' }
  ];
  let regionSeq = [];
  function sessionSeed() { try { let s = sessionStorage.getItem('ps-intel-region-seed'); if (!s) { s = String(Math.floor(Math.random() * 1e9)); sessionStorage.setItem('ps-intel-region-seed', s); } return +s; } catch { return 7; } }
  // Emerald Core is home base (first transmission); after that a fresh shuffled journey each session, never the same region twice in a row.
  function buildRegions(n) {
    const rng = rngFrom(sessionSeed()), seq = [0]; let bag = [];
    while (seq.length < n) {
      if (!bag.length) { bag = REGIONS.map((_, k) => k); for (let k = bag.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [bag[k], bag[j]] = [bag[j], bag[k]]; } }
      let k = bag.findIndex(x => x !== seq[seq.length - 1]); if (k < 0) k = 0; seq.push(bag.splice(k, 1)[0]);
    }
    return seq;
  }
  const regionOf = i => REGIONS[regionSeq[i] ?? 0];
  function rgAttr(i) { const r = regionOf(i); return `data-region="${h(r.name)}" style="--rg-a:${r.a};--rg-b:${r.b};--rg-c:${r.c};--rg-acc:${r.acc};--rg-pan:${r.pan};--rg-sat:${r.sat};--rg-bri:${r.bri}"`; }
  /* ---------------------------------------------------------------- NEW HORIZONS: scene rotation
     Topical scenes (vault, tracker, specimen, dossier, testimony, salvage, nightwatch) still answer stories that match them,
     but no scene may return within the last 8 slides. Everything else draws from a seeded per-session shuffle-bag of the
     ambient scenes, never repeating a scene + region pair in a session, and preferring a different family and tone
     from the slide before it. */
  const X = () => window.PSScenesX;
  const TOPICAL = ['facility', 'sensor', 'bio', 'files', 'hearing', 'craft', 'sighting'];
  const OLD_META = { deep: ['planet', 'dark'], cosmos: ['dish', 'dark'], facility: ['hud', 'bright'], sensor: ['hud', 'dark'], bio: ['lab', 'bright'], files: ['docs', 'bright'], hearing: ['docs', 'dark'], craft: ['holo', 'bright'], sighting: ['earth', 'dark'] };
  const metaOf = id => { const m = X() && X().SCENES[id]; return m ? [id === 'array' ? 'dish' : m.family, m.tone] : (OLD_META[id] || ['planet', 'dark']); };
  let sceneSeq = [];
  function buildScenes(items) {
    const rng = rngFrom(sessionSeed() ^ 0x5bd1), pool = ['deep', 'cosmos', ...(X() ? X().ids : [])];
    const used = new Set(), out = []; let bag = [];
    const refill = () => { bag = pool.slice(); for (let k = bag.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [bag[k], bag[j]] = [bag[j], bag[k]]; } };
    const windowN = Math.min(8, pool.length - 2);
    items.forEach((c, i) => {
      const recent = out.slice(Math.max(0, i - windowN)), prev = out[i - 1], pm = prev ? metaOf(prev) : null, rg = regionSeq[i] ?? 0;
      const want = c && c.scene;
      if (want && TOPICAL.includes(want) && !recent.includes(want)) { out.push(want); used.add(want + '@' + rg); return; }
      if (!bag.length) refill();
      const ok = (id, lvl) => !recent.includes(id) && (lvl > 2 || !used.has(id + '@' + rg)) && (lvl > 1 || !pm || metaOf(id)[0] !== pm[0]) && (lvl > 0 || !pm || metaOf(id)[1] !== pm[1]);
      let pick = -1;
      for (let lvl = 0; lvl < 4 && pick < 0; lvl++) { pick = bag.findIndex(id => ok(id, lvl)); if (pick < 0 && lvl === 1) { const extra = pool.filter(id => !bag.includes(id)); bag.push(...extra); } }
      const id = pick < 0 ? bag[0] : bag[pick]; bag.splice(bag.indexOf(id), 1);
      out.push(id); used.add(id + '@' + rg);
    });
    return out;
  }
  const withScene = (c, i) => sceneSeq[i] && sceneSeq[i] !== c.scene ? Object.assign({}, c, { scene: sceneSeq[i] }) : c;
  let xLoad = null;
  function loadScenesX() {
    if (X()) return Promise.resolve(true);
    if (xLoad) return xLoad;
    const v = (document.querySelector('script[src*="intel-signal.js"]')?.src.match(/v=([^&]+)/) || [])[1] || '';
    xLoad = new Promise(res => {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'intel-scenes-x.css?v=' + v; document.head.appendChild(l);
      const s = document.createElement('script'); s.src = 'intel-scenes-x.js?v=' + v; s.async = true;
      s.onload = () => res(true); s.onerror = () => { xLoad = null; res(false); }; document.head.appendChild(s);
    });
    return xLoad;
  }
  // If the stream opened before the scene pack arrived, re-deal the off-screen slides once it lands.
  window.addEventListener('ps:scenesx', () => {
    if (!list.length || shell.hidden) return;
    const keep = sceneSeq[idx]; sceneSeq = buildScenes(list); if (idx >= 0 && idx < list.length) sceneSeq[idx] = keep;
    sceneCache = list.map((c, i) => i === idx ? sceneCache[i] : sceneHTML(withScene(c, i), i));
    $$('.ix-scene-slot', view).forEach(slot => { const k = Number(slot.dataset.slot); if (k !== idx && slot.firstElementChild) slot.textContent = ''; });
    mountScenes(idx);
  });
  function sceneHTML(c, i) {
    try { return sceneInner(c, i); } catch (err) { console.error(err); return sceneInner(Object.assign({}, c, { scene: 'deep' }), i); }
  }
  function sceneInner(c, i) {
    const rng = rngFrom(c.seed + 17);
    const R = regionOf(i), hue = Math.round(R.hue + rng() * 12 - 6), tilt = (rng() * 10 - 5).toFixed(1);
    const neb = `--nx:${(20 + rng() * 60).toFixed(0)}%;--ny:${(15 + rng() * 40).toFixed(0)}%;--nx2:${(10 + rng() * 80).toFixed(0)}%;--ny2:${(40 + rng() * 40).toFixed(0)}%`;
    return `<div class="ix-scene sc-${c.scene}${X() && X().SCENES[c.scene] ? ' nx' : ''}" aria-hidden="true" style="--hue:${hue}deg;--tilt:${tilt}deg;${neb};--spd:${(0.85 + rng() * 0.4).toFixed(2)}">
      <div class="ix-px" style="--d:.25"><div class="ix-stars s1" style="box-shadow:${stars(rng, 70, ['#9fd8ff', '#ffffff', '#7da7ff'])}"></div></div>
      <div class="ix-px" style="--d:.55"><div class="ix-nebula"></div><div class="ix-stars s2" style="box-shadow:${stars(rng, 36, ['#cfe9ff', '#8fb8ff', '#b9a8ff'])}"></div></div>
      <div class="ix-px ix-core" style="--d:1">${centerpiece(c, rng)}</div>
      <div class="ix-hud"><s></s><s></s><s></s><s></s>
        <span class="ix-hud-tl" title="Decorative navigation readout — not where the story came from">◈ ${h(R.name.toUpperCase())} · SECTOR ${R.code}-${String(100 + Math.floor(rng() * 900))}</span>
        <span class="ix-hud-bl">ARTIST RENDER · NOT EVIDENCE</span></div>
      <div class="ix-scanlines"></div></div>`;
  }

  /* ---------------------------------------------------------------- CARDS */
  function isNew(c) { const since = prevVisit || (Date.now() - 24 * 3600e3); return c.newest > since; }
  const FOIL = '<div class="ix-foil" aria-hidden="true"><i class="fs"></i><i class="fp"></i><i class="fe"><b></b></i></div>';
  function slideHTML(c, i, total, sotd) {
    const at = atlasTarget(c), reports = c.memberIds.length;
    const meter = Array.from({ length: 5 }, (_, k) => `<i class="${k < Math.min(5, c.count) ? 'on' : ''}"></i>`).join('');
    const brief = c.desc ? `<p class="ix-brief">${h(c.desc)}</p>` : `<p class="ix-brief ix-brief-thin">Headline only — the feed didn't include article details. Open a report below for the full story.</p>`;
    if (c.kind === 'community') return communityHTML(c, i, total);
    if (c.kind === 'video') return videoHTML(c, i, total);
    if (c.kind === 'archive') return archiveHTML(c, i, total);
    if (c.kind === 'gold') return goldHTML(c, i, total);
    const SHOW = 3;
    const chip = (o, k) => `<a class="ix-chip c-${h(o.tier || 'web')}${k >= SHOW ? ' ix-extra' : ''}" href="${h(o.url)}" target="_blank" rel="noopener noreferrer" title="${h(tierText(o.tier))}"><i class="ix-dot" aria-hidden="true"></i>${h(o.name)}${PSI('ext','intel', 'psi-after')}</a>`;
    const chips = c.outlets.map(chip).join('') + (c.outlets.length > SHOW ? `<button type="button" class="ix-chip ix-more" data-ix-more aria-expanded="false">+${c.outlets.length - SHOW} more</button>` : '');
    const cred = `<span class="ix-cred c-${h(c.tier || 'web')}" role="button" tabindex="0" data-ix-credinfo title="Credibility describes the publisher, not whether the claim is true">◇ ${h(tierText(c.tier))}${c.topTier && c.topTier !== c.tier && C.TIERS && C.TIERS[c.topTier] && C.TIERS[c.topTier].rank > C.TIERS[c.tier || 'web'].rank ? ` · also ${h(tierText(c.topTier))}` : ''}</span>`;
    return `<article ${rgAttr(i)} class="stream-slide${c.echoes && c.echoes.length ? ' has-echo' : ''} ix-slide${sotd ? ' ix-sotd' : ''}" data-index="${i}" data-cluster="${h(c.id)}" aria-label="Transmission ${i + 1} of ${total}">
      <div class="ix-scene-slot" data-slot="${i}"></div>
      <div class="ix-panel">${FOIL}
        ${sotd ? `<div class="ix-sotd-banner"><span>◆ SIGNAL OF THE DAY</span><small>${c.count > 1 ? 'Most-covered story in this scan' : 'Lead transmission'}</small></div>` : ''}
        <div class="ix-kicker"><span class="ix-label t-${c.label.tone}">◆ ${h(c.label.text)}</span>${isNew(c) ? `<span class="ix-new" title="${prevVisit ? 'New since your last visit' : 'Published in the last 24 hours'}">${prevVisit ? 'NEW SINCE LAST VISIT' : 'NEW · 24H'}</span>` : ''}<span class="ix-num">TX ${pad(i + 1)}/${pad(total)}</span></div>
        <h2 class="ix-title" aria-label="${h(c.title)}"><span aria-hidden="true">${h(c.title)}</span></h2>
        <div class="ix-readout">
          <div class="ix-meter" title="Outlets covering this story"><span class="ix-bars">${meter}</span><b>${c.count}</b> ${c.count === 1 ? 'outlet' : 'outlets'}${reports > c.count ? ` · ${reports} reports` : ''}</div>
          <div class="ix-fresh"><i></i>${h(ago(c.newest))}</div>
        </div>
        <div class="ix-credrow">${cred}${c.count > 1 ? `<span class="ix-covered">Covered by ${c.count} outlets</span>` : ''}</div>
        ${brief}
        <div class="ix-chips" aria-label="Outlets reporting">${chips}</div>
        ${echoHTML(c)}
        <div class="ix-actions">
          <a class="ix-btn ix-primary" href="${h(c.url)}" target="_blank" rel="noopener noreferrer">${PSI('ext','intel', 'psi-gap')}Full report</a>
          <button class="ix-btn" type="button" data-ix-save="${h(c.id)}" aria-pressed="${isSaved(c.id)}">${isSaved(c.id) ? PSI('bookmark', 'intel', 'psi-gap') + 'Saved' : PSI('bookmark-o', 'intel', 'psi-gap') + 'Save'}</button>
          <button class="ix-btn" type="button" data-ix-share="${h(c.id)}">${PSI('share','intel', 'psi-gap')}Share</button>
          ${at ? `<button class="ix-btn ix-atlas" type="button" data-ix-atlas="${h(at.id)}">◈ ${h(at.label)} on Atlas</button>` : ''}
        </div>
        <a class="ix-report" href="https://cyberameen.github.io/PROJECT-SIGNAL/support.html" target="_blank" rel="noopener noreferrer">Report a problem with this story</a>
        ${i < total - 1 ? '<div class="ix-swipe">SWIPE UP · NEXT TRANSMISSION</div>' : ''}
      </div></article>`;
  }
  function tierText(t) { return (C.TIERS && C.TIERS[t] ? C.TIERS[t].text : 'Web outlet'); }
  /* COMMUNITY CHATTER — the day's top Reddit posts. Always labelled unverified; links go to Reddit; thumbnails only if Reddit supplied one. */
  function communityItem() {
    const cm = data && data.community;
    if (!cm || !Array.isArray(cm.posts) || !cm.posts.length) return null;
    const posts = cm.posts.filter(p => p && p.title && /^https:\/\/(?:www\.)?reddit\.com\//i.test(p.url || '')).slice(0, 3);
    if (!posts.length) return null;
    const id = 'community-' + (cm.day || posts[0].url);
    return { kind: 'community', id, memberIds: [id], title: 'Community chatter', url: posts[0].url, outlet: 'Reddit', posts,
      label: { text: 'Community chatter — unverified', tone: 'warn' }, scene: 'sighting', seed: C.hash(id), outlets: [], count: posts.length,
      newest: Math.max(...posts.map(p => Date.parse(p.date) || 0)) || Date.now(), cityId: null, desc: '', text: posts.map(p => p.title).join(' · ') };
  }
  function communityHTML(c, i, total) {
    const fmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k' : String(n || 0);
    const rows = c.posts.map(p => {
      const thumb = /^https:\/\/[a-z0-9.-]*(?:redditmedia\.com|redd\.it)\//i.test(p.thumbnail || '') ? `<img class="ix-cc-thumb" src="${h(p.thumbnail)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="ix-cc-thumb ix-cc-none" aria-hidden="true">${PSI('target','intel')}</span>`;
      return `<li><a class="ix-cc-post" href="${h(p.url)}" target="_blank" rel="noopener noreferrer">${thumb}<span class="ix-cc-body"><small>${h(p.subreddit || '')} · ▲ ${fmt(p.upvotes)} · ${fmt(p.comments)} comments · ${h(ago(Date.parse(p.date) || Date.now()))}</small><b>${h(p.title)}</b></span><span class="ix-cc-go" aria-hidden="true">${PSI('ext','intel')}</span></a></li>`;
    }).join('');
    return `<article ${rgAttr(i)} class="stream-slide ix-slide ix-community" data-index="${i}" data-cluster="${h(c.id)}" aria-label="Community chatter, unverified. Transmission ${i + 1} of ${total}">
      <div class="ix-scene-slot" data-slot="${i}"></div>
      <div class="ix-panel">
        <div class="ix-kicker"><span class="ix-label t-warn">◆ COMMUNITY CHATTER — UNVERIFIED</span><span class="ix-num">TX ${pad(i + 1)}/${pad(total)}</span></div>
        <h2 class="ix-title" aria-label="What the UFO community is talking about today"><span aria-hidden="true">What the community is talking about today</span></h2>
        <p class="ix-brief ix-cc-note">Top posts from the last 24 hours on Reddit. These are user posts, not news reports. Nothing here has been checked.</p>
        <ul class="ix-cc-list">${rows}</ul>
        ${i < total - 1 ? '<div class="ix-swipe">SWIPE UP · NEXT TRANSMISSION</div>' : ''}
      </div></article>`;
  }
  /* VIDEO OF THE DAY — one on-topic video a day from a short list of credible channels (picked by SENTINEL).
     On the web it plays in place (privacy-enhanced embed, only after a tap); in the iPhone app it opens YouTube. */
  const nativeApp = () => !!(window.PSNative && window.PSNative.isNative);
  function videoItem() {
    const v = data && data.video;
    if (!v || !/^[\w-]{11}$/.test(v.id || '') || !v.title) return null;
    const id = 'video-' + v.id;
    return { kind: 'video', id, memberIds: [id], title: v.title, url: v.url, outlet: v.channel || 'YouTube', video: v,
      label: { text: 'Video of the day', tone: 'calm' }, scene: 'sensor', seed: C.hash(id), outlets: [], count: 1,
      newest: Date.parse(v.published) || Date.now(), cityId: null, desc: '', text: v.title };
  }
  function videoHTML(c, i, total) {
    const v = c.video;
    const dur = v.duration > 0 ? (v.duration >= 3600 ? Math.floor(v.duration / 3600) + ':' + String(Math.floor(v.duration / 60) % 60).padStart(2, '0') : Math.floor(v.duration / 60)) + ':' + String(v.duration % 60).padStart(2, '0') : '';
    const up = Date.parse(v.published), date = up ? new Date(up).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    const meta = [v.channel || 'YouTube', dur, date].filter(Boolean);
    const today = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();
    return `<article class="stream-slide ix-slide ix-video vx" data-index="${i}" data-cluster="${h(c.id)}" data-vx-slide="${i}" aria-label="Video of the day: ${h(v.title)}. Transmission ${i + 1} of ${total}">
      <div class="vx-bg" aria-hidden="true"><div class="vx-neb"></div><div class="vx-stars s1" style="box-shadow:${stars(rngFrom(c.seed + 5), 90, ['#ffffff', '#ffd6dc', '#ff9aa6', '#c9d8ff'])}"></div><div class="vx-stars s2" style="box-shadow:${stars(rngFrom(c.seed + 9), 34, ['#ffffff', '#ffc2ca'])}"></div><div class="vx-planet"></div><i></i><b></b></div>
      <div class="vx-wrap">
        <div class="vx-card"><span class="vx-k"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="1.5" y="4" width="17" height="12" rx="2.5"/><path d="M8.2 7.4v5.2l4.4-2.6z"/></svg>VIDEO OF THE DAY</span><span class="vx-d">${h(today)} · TX ${pad(i + 1)}/${pad(total)}</span></div>
        <div class="vx-screen" data-vx-id="${h(v.id)}" data-vx-url="${h(v.url)}">
          <button type="button" class="vx-poster" aria-label="Play: ${h(v.title)}"><img alt="" decoding="async" referrerpolicy="no-referrer" data-src="https://i.ytimg.com/vi/${h(v.id)}/maxresdefault.jpg" data-fb="https://i.ytimg.com/vi/${h(v.id)}/sddefault.jpg|https://i.ytimg.com/vi/${h(v.id)}/hqdefault.jpg"><span class="vx-owncard" aria-hidden="true"><small>${h(v.channel || 'YouTube')}</small><small class="vx-ownnote">Preview image unavailable</small></span><span class="vx-play" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.5"/><path d="M16 12.5v15l12-7.5z"/></svg></span></button>
        </div>
        <h2 class="vx-title">${h(v.title)}</h2>
        <p class="vx-meta">${meta.map(x => `<span>${h(x)}</span>`).join('<i aria-hidden="true">·</i>')}</p>
        <a class="vx-btn" href="${h(v.url)}" target="_blank" rel="noopener noreferrer">Watch on YouTube<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 13l6-6M8 7h5v5"/></svg></a>
        ${i < total - 1 ? '<div class="ix-swipe vx-swipe">SWIPE UP · NEXT TRANSMISSION</div>' : ''}
      </div></article>`;
  }
  /* The player: the official privacy-enhanced embed, created only while the slide is the current one or a neighbour,
     removed (not hidden) when it is further away, so swiping never accumulates players. Leaving the slide pauses it;
     playing it silences the site's own audio until it pauses again. In the iPhone app the poster opens YouTube. */
  const VX_ORIGIN = 'https://www.youtube-nocookie.com';
  let vxPlaying = null;
  function vxCmd(f, func) { try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), VX_ORIGIN); } catch {} }
  function vxDuck(on) {
    const S = window.SignalAudio; if (!S || !S.master || !S.ctx) return;
    try { S.master.gain.setTargetAtTime(on ? 0 : (S.enabled ? S.level : 0), S.ctx.currentTime, 0.12); } catch {}
  }
  function vxSet(slide, playing) {
    slide.classList.toggle('is-playing', playing);
    if (playing) { vxPlaying = slide; vxDuck(true); } else if (vxPlaying === slide) { vxPlaying = null; vxDuck(false); }
  }
  function vxFrame(screen, autoplay) {
    if (screen.querySelector('iframe')) return;
    const id = screen.dataset.vxId; if (!/^[\w-]{11}$/.test(id)) return;
    const f = document.createElement('iframe');
    f.className = 'vx-frame'; f.title = 'Video of the day (YouTube)'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin'; f.loading = 'eager';
    f.src = VX_ORIGIN + '/embed/' + id + '?enablejsapi=1&playsinline=1&rel=0&modestbranding=1' + (autoplay ? '&autoplay=1' : '') + '&origin=' + encodeURIComponent(location.origin);
    f.addEventListener('load', () => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'vx' }), VX_ORIGIN); } catch {} });
    screen.appendChild(f); screen.classList.add('has-frame');
  }
  function vxDrop(screen) {
    const f = screen.querySelector('iframe'); if (!f) return;
    const slide = screen.closest('.vx'); if (slide) vxSet(slide, false);
    f.src = 'about:blank'; f.remove(); screen.classList.remove('has-frame', 'vx-live');
  }
  function vxMount(center) {
    $$('.vx', view).forEach(slide => {
      const k = Number(slide.dataset.vxSlide), d = Math.abs(k - center), screen = $('.vx-screen', slide), img = $('.vx-poster img', slide);
      if (d <= 1 && img && !img.getAttribute('src')) {
        const next = () => { const fb = (img.dataset.fb || '').split('|').filter(Boolean); if (!fb.length) { const po = img.closest('.vx-poster'); if (po) po.classList.add('vx-own'); img.remove(); return; } img.src = fb.shift(); img.dataset.fb = fb.join('|'); };
        img.onerror = next; img.onload = () => { if (img.naturalWidth && img.naturalWidth <= 120) next(); };
        img.src = img.dataset.src;
      }
      if (!screen) return;
      if (k !== center) { const f = screen.querySelector('iframe'); if (f) vxCmd(f, 'pauseVideo'); vxSet(slide, false); }
      if (nativeApp()) return;
      if (d <= 1) vxFrame(screen, false); else if (d > 2) vxDrop(screen);
    });
  }
  // closing the deck (button, Back, or leaving the page) stops and removes the player
  const vxAll = () => { try { $$('.vx-screen', view).forEach(vxDrop); } catch {} };
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#stream-close')) vxAll(); }, true);
  addEventListener('pagehide', vxAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) $$('.vx-frame', view).forEach(f => vxCmd(f, 'pauseVideo')); });
  addEventListener('message', e => {
    if (e.origin !== VX_ORIGIN) return;
    let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
    const st = m && m.info && typeof m.info.playerState === 'number' ? m.info.playerState : null; if (st === null) return;
    const f = $$('.vx-frame', view).find(x => x.contentWindow === e.source); if (!f) return;
    const slide = f.closest('.vx'); if (slide) vxSet(slide, st === 1 || st === 3);
  });
  /* FROM THE ARCHIVE — on slow news days, one real historical record from the Vault or the Long Watch tied to today's date.
     Clearly labelled as history, never as news. */
  let otd = null;
  async function loadOnThisDay() {
    if (otd !== null) return otd;
    try { const r = await fetch('data/onthisday.json', { cache: 'force-cache' }); otd = (await r.json()).days || {}; } catch { otd = {}; }
    return otd;
  }
  function archiveItem() {
    if (!otd) return null;
    const d = new Date(), key = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), r = otd[key];
    if (!r || !r.id || !r.title) return null;
    const id = 'archive-' + key + '-' + r.id;
    return { kind: 'archive', id, memberIds: [id], title: r.title, url: '', outlet: r.kind === 'vault' ? 'The Vault' : 'The Long Watch', rec: r,
      label: { text: 'From the archive', tone: 'official' }, scene: 'files', seed: C.hash(id), outlets: [], count: 1, newest: 0, cityId: null, desc: r.hook || '', text: r.title };
  }
  function archiveHTML(c, i, total) {
    const r = c.rec, when = r.exact ? 'ON THIS DAY · ' + r.year : r.near === 'week' ? 'THIS WEEK IN ' + r.year : 'FROM ' + r.year;
    return `<article ${rgAttr(i)} class="stream-slide ix-slide ix-archive" data-index="${i}" data-cluster="${h(c.id)}" aria-label="From the archive. Transmission ${i + 1} of ${total}">
      <div class="ix-scene-slot" data-slot="${i}"></div>
      <div class="ix-panel">
        <div class="ix-kicker"><span class="ix-label t-official">◆ FROM THE ARCHIVE · ${h(when)}</span><span class="ix-num">TX ${pad(i + 1)}/${pad(total)}</span></div>
        <h2 class="ix-title">${h(r.title)}</h2>
        <p class="ix-vid-meta">${h([r.date, r.place].filter(Boolean).join(' · '))}</p>
        ${r.hook ? `<p class="ix-brief">${h(r.hook)}</p>` : ''}
        <p class="ix-brief ix-cc-note">A quiet news day. This is history from our own archive, not a new report.</p>
        <div class="ix-end-actions"><button class="ix-btn ix-primary" type="button" data-ix-archive-open="${h(r.kind)}" data-ix-archive-id="${h(r.id)}">${r.kind === 'vault' ? 'Open the file' : 'Read the chapter'}</button></div>
        ${i < total - 1 ? '<div class="ix-swipe">SWIPE UP · NEXT TRANSMISSION</div>' : ''}
      </div></article>`;
  }
  /* GOLD SIGNAL — the most recent one, pinned as the second card, always labelled with its honest age */
  function goldItem() {
    const g = data && data.gold; if (!g || !g.title || !g.issuedAt) return null;
    const id = 'gold-' + g.id;
    return { kind: 'gold', id, memberIds: [id], title: g.title, url: g.url || '', outlet: g.outlet || 'Gold Signal', gold: g,
      label: { text: 'Gold Signal', tone: 'official' }, scene: 'files', seed: C.hash(id), outlets: [], count: 1, newest: Date.parse(g.issuedAt) || 0, cityId: null, desc: g.summary || '', text: g.title };
  }
  function goldHTML(c, i, total) {
    const g = c.gold, G = window.PSGold, nw = G ? G.isNew(g) : false, ageTxt = G ? G.age(g) : '';
    const src = (g.sources || []).filter(x => /^https:\/\//.test(x.url || '')).slice(0, 4);
    return `<article ${rgAttr(i)} class="stream-slide ix-slide ix-gold" data-index="${i}" data-cluster="${h(c.id)}" aria-label="Latest Gold Signal, ${h(ageTxt)}. Transmission ${i + 1} of ${total}">
      <div class="ix-gold-bg" aria-hidden="true"><div class="ix-gold-neb"></div><div class="ix-stars s1" style="box-shadow:${stars(rngFrom(c.seed + 3), 80, ['#fff4d6', '#ffd15c', '#ffffff', '#e9c77a'])}"></div><div class="ix-stars s2" style="box-shadow:${stars(rngFrom(c.seed + 8), 28, ['#ffe39a', '#ffffff'])}"></div></div>

      <div class="ix-panel">
<div class="ix-gold-banner" aria-hidden="true"><svg viewBox="60 30 280 240" preserveAspectRatio="xMidYMid meet">
        <defs><radialGradient id="gh-g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset=".45" stop-color="#ffd15c" stop-opacity=".16"/><stop offset="1" stop-color="#ffd15c" stop-opacity="0"/></radialGradient>
        <linearGradient id="gh-d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3cc"/><stop offset=".5" stop-color="#ffd15c"/><stop offset="1" stop-color="#b8862a"/></linearGradient></defs>
        <circle cx="200" cy="150" r="140" fill="url(#gh-g)"/>
        <g class="gh-rays" stroke="#ffd15c" stroke-linecap="round">${Array.from({ length: 24 }, (_, k) => { const a = k * 15 * Math.PI / 180, r1 = k % 2 ? 78 : 70, r2 = k % 2 ? 92 : 112; return `<line x1="${(200 + r1 * Math.cos(a)).toFixed(1)}" y1="${(150 + r1 * Math.sin(a)).toFixed(1)}" x2="${(200 + r2 * Math.cos(a)).toFixed(1)}" y2="${(150 + r2 * Math.sin(a)).toFixed(1)}" stroke-opacity="${k % 2 ? .25 : .5}" stroke-width="${k % 2 ? 1 : 1.6}"/>`; }).join('')}</g>
        <circle class="gh-ring r1" cx="200" cy="150" r="58" fill="none" stroke="#ffd15c" stroke-opacity=".55" stroke-width="1.4"/>
        <circle class="gh-ring r2" cx="200" cy="150" r="124" fill="none" stroke="#ffd15c" stroke-opacity=".22" stroke-width="1" stroke-dasharray="2 7"/>
        <path d="M200 104l13 33 33 13-33 13-13 33-13-33-33-13 33-13z" fill="url(#gh-d)"/>
        <path d="M200 104l13 33 33 13-33 13-13 33-13-33-33-13 33-13z" fill="none" stroke="#fff6d8" stroke-opacity=".7" stroke-width="1"/>
      </svg></div>
        <div class="ix-kicker"><span class="ix-label ix-gold-k">${nw ? '<b class="ix-gold-new">NEW</b>' : ''}◆ LATEST GOLD SIGNAL · ${h(ageTxt.toUpperCase())}</span><span class="ix-num">TX ${pad(i + 1)}/${pad(total)}</span></div>
        <h2 class="ix-title">${h(g.title)}</h2>
        <p class="ix-vid-meta">${h([G ? G.when(g) : '', G ? G.KIND[g.kind] : '', g.outlet].filter(Boolean).join(' · '))}</p>
        ${g.summary ? `<p class="ix-brief">${h(g.summary)}</p>` : ''}
        ${src.length ? `<p class="ix-gold-src">Sources: ${src.map(x => `<a href="${h(x.url)}" target="_blank" rel="noopener noreferrer">${h(x.name)}</a>`).join(' · ')}</p>` : ''}
        <div class="ix-end-actions">${/^https:\/\//.test(g.url || '') ? `<a class="ix-btn ix-primary ix-gold-btn" href="${h(g.url)}" target="_blank" rel="noopener noreferrer">Read the primary source</a>` : ''}<button class="ix-btn" type="button" data-gs-open="${h(g.id)}">Past Gold Signals</button></div>
        ${i < total - 1 ? '<div class="ix-swipe">SWIPE UP · NEXT TRANSMISSION</div>' : ''}
      </div></article>`;
  }
  function endHTML(total) {
    const r = rankOf(rank.n), next = RANKS[r + 1];
    const todayRead = list.filter(c => rank.today.includes(c.id)).length;
    const pct = next ? Math.round(((rank.n - RANKS[r][1]) / (next[1] - RANKS[r][1])) * 100) : 100;
    const merged = model.total - model.clusters.length;
    return `<article ${rgAttr(total)} class="stream-slide ix-slide ix-end" data-index="${total}" aria-label="End of transmissions">
      <div class="ix-scene sc-deep" aria-hidden="true" style="--hue:0deg"><div class="ix-px" style="--d:.3"><div class="ix-stars s1" style="box-shadow:${stars(rngFrom(99), 80, ['#9fd8ff', '#fff'])}"></div></div><div class="ix-nebula"></div><div class="ix-px ix-core" style="--d:1"><div class="ox-rings big"><i></i><i></i><i></i></div></div><div class="ix-scanlines"></div></div>
      <div class="ix-end-card">
        <div class="ix-end-kicker">◆ END OF TRANSMISSIONS</div>
        <h2>Scan complete.</h2>
        <div class="ix-end-stats">
          <div><b class="ix-today">${todayRead}</b><small>of ${total} reviewed today</small></div>
          <div><b>${model.total}</b><small>reports received</small></div>
          <div><b>${Math.max(0, merged)}</b><small>repeats merged</small></div>
        </div>
        <div class="ix-rankcard"><div class="ix-rank-top"><span>OBSERVER RANK</span><b class="ix-rank-name">${RANKS[r][0]}</b></div>
          <div class="ix-rank-bar"><i style="width:${pct}%"></i></div>
          <small class="ix-rank-next">${next ? `${next[1] - rank.n} more transmissions to ${next[0]}` : 'Highest rank reached'}</small></div>
        ${model.filtered ? `<p class="ix-end-note">${model.filtered} off-topic ${model.filtered === 1 ? 'item was' : 'items were'} filtered out of this scan.</p>` : ''}
        <p class="ix-end-note">${h(document.getElementById('snapshot-state')?.textContent || '')}</p>
        <div class="ix-end-actions"><button class="ix-btn ix-primary" type="button" data-ix-top>${PSI('up','intel','psi-gap')}Back to first signal</button><button class="ix-btn" type="button" data-ix-saved>${PSI('bookmark','intel', 'psi-gap')}Saved (<span class="ix-saved-count">${saved.length}</span>)</button><button class="ix-btn" type="button" data-ix-atlas-open>◈ Open the Atlas</button></div>
        <div class="ix-journey"><div class="ix-end-kicker">${PSI('clock','intel','psi-gap')}THE INTEL ARCHIVE</div><p>You’re caught up. The feed never really ends — travel back through past weeks of transmissions.</p><button class="ix-btn ix-primary" type="button" data-ix-archive>${PSI('replay','intel','psi-gap')}Journey back</button></div>
      </div></article>`;
  }

  /* ---------------------------------------------------------------- STREAM CHROME */
  let rail, warp, toastEl, sheet, badge, chrome = false;
  function setupChrome() {
    if (chrome) return; chrome = true;
    shell.classList.add('ix');
    const top = $('.stream-top', shell), controls = $('.stream-controls', shell), brand = $('.stream-brand', shell);
    if (brand) brand.innerHTML = '<small>PS // INTEL UPLINK</small><span class="ix-brand">INTEL DECK</span><span class="ix-live"><i></i>LIVE<b class="ix-upd"></b></span>';
    updLive(); setInterval(() => { if (!shell.hidden) updLive(); }, 30000);
    const btns = document.createElement('div'); btns.className = 'ix-tools';
    btns.innerHTML = `
      <button type="button" class="ix-tool ix-badge" data-ix-rank aria-label="Observer rank"><span class="ix-chev"></span><span class="ix-badge-name"></span><span class="ix-badge-txt"></span></button>
      <button type="button" class="ix-tool" data-ix-order aria-label="Change order"></button>
      <button type="button" class="ix-tool" data-ix-sound aria-label="Sound effects" aria-pressed="false"></button>
      <button type="button" class="ix-tool" data-ix-tilt aria-label="Tilt parallax" hidden>${PSI('target','intel')}</button>
      <button type="button" class="ix-tool" data-ix-saved aria-label="Saved transmissions">${PSI('bookmark','intel')}<span class="ix-saved-n"></span></button>
      <button type="button" class="ix-tool" data-ix-archive aria-label="The Intel Archive: past weeks">${PSI('clock','intel')}</button>`;
    controls.insertBefore(btns, $('#stream-close', controls));
    const close = $('#stream-close', controls); if (close) { close.innerHTML = PSI('home', 'intel') + '<span class="ix-hide-sm">&nbsp;HUB</span>'; close.setAttribute('aria-label', 'Close and return to Mission Control'); }
    badge = $('.ix-badge', btns);
    rail = document.createElement('nav'); rail.className = 'ix-rail'; rail.setAttribute('aria-label', 'Transmissions'); shell.append(rail);
    warp = document.createElement('canvas'); warp.className = 'ix-warp'; warp.setAttribute('aria-hidden', 'true'); shell.append(warp);
    toastEl = document.createElement('div'); toastEl.className = 'ix-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); shell.append(toastEl);
    sheet = document.createElement('aside'); sheet.className = 'ix-sheet'; sheet.hidden = true; sheet.setAttribute('aria-label', 'Saved transmissions'); shell.append(sheet);
    refreshTools();
    setupTilt();
    shell.addEventListener('click', onClick);
  }
  function refreshTools() {
    const s = $('[data-ix-sound]', shell); if (s) { s.innerHTML = PSI(Sound.on ? 'sound-on' : 'sound-off', 'intel'); s.setAttribute('aria-pressed', String(Sound.on)); s.title = Sound.on ? 'Sound on' : 'Sound off'; }
    const o = $('[data-ix-order]', shell); if (o) { o.innerHTML = PSI(ORDER_UI[order].icon, 'intel'); o.title = 'Order: ' + ORDER_UI[order].text; }
    $$('.ix-saved-n', shell).forEach(n => { n.textContent = saved.length ? String(saved.length) : ''; }); $$('.ix-saved-count', shell).forEach(n => { n.textContent = String(saved.length); });
    if (badge) { const r = rankOf(rank.n); const todayRead = list.filter(c => rank.today.includes(c.id)).length; $('.ix-chev', badge).textContent = '▲'.repeat(r + 1); $('.ix-badge-name', badge).textContent = RANKS[r][0]; $('.ix-badge-txt', badge).textContent = `${todayRead}/${list.length}`; badge.title = `Observer rank: ${RANKS[r][0]}`; }
  }
  let toastTimer = 0;
  function toast(msg, big) { if (!toastEl) return; toastEl.innerHTML = msg; toastEl.className = 'ix-toast show' + (big ? ' big' : ''); clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.className = 'ix-toast'; }, big ? 2600 : 1700); }
  function buildRail() {
    const n = list.length + 1;
    rail.innerHTML = `<span class="ix-rail-n"><b>01</b>/${pad(list.length)}</span><div class="ix-rail-track">${Array.from({ length: n }, (_, i) => `<button type="button" data-ix-go="${i}" aria-label="${i < list.length ? 'Transmission ' + (i + 1) : 'Scan summary'}"></button>`).join('')}</div>`;
  }
  function updateRail() {
    if (!rail) return; $$('[data-ix-go]', rail).forEach((b, i) => { b.classList.toggle('on', i === idx); b.classList.toggle('seen', i < list.length && rank.today.includes(list[i].id)); });
    const n = $('.ix-rail-n b', rail); if (n) n.textContent = pad(Math.min(idx + 1, list.length));
  }
  function renderSheet() {
    sheet.innerHTML = `<div class="ix-sheet-head"><b>${PSI('bookmark','intel', 'psi-gap')}SAVED TRANSMISSIONS</b><button type="button" data-ix-sheet-close aria-label="Close saved">${PSI('close','intel')}</button></div>` +
      (saved.length ? `<ul>${saved.map(s => `<li><a href="${h(s.url)}" target="_blank" rel="noopener noreferrer"><small>${h(s.label || '')} · ${h(s.outlet || '')}</small>${h(s.title)}</a><button type="button" data-ix-unsave="${h(s.id)}" aria-label="Remove">${PSI('close','intel')}</button></li>`).join('')}</ul>`
        : `<p class="ix-sheet-empty">Nothing saved yet. Tap <b>${PSI('bookmark-o','intel', 'psi-gap')}Save</b> on any transmission and it'll be kept here on this device.</p>`);
  }
  /* ---------------------------------------------------------------- INTEL ARCHIVE: past weeks (daily snapshot file + this device's own history) */
  let arcData = null, arcWeek = 0;
  const wkStart = d => { const x = new Date(d); if (isNaN(x)) return null; const day = (x.getUTCDay() + 6) % 7; x.setUTCHours(0, 0, 0, 0); x.setUTCDate(x.getUTCDate() - day); return x.getTime(); };
  function rememberHistory(items) {
    try { const H = store.get('ps-intel-hist-v1', []), seen = new Set(H.map(x => x.u));
      for (const c of items) if (c.url && c.title && c.newest && !seen.has(c.url) && c.kind !== 'community') { H.push({ t: c.title, u: c.url, o: c.outlet || '', d: c.newest, l: c.label && c.label.text }); seen.add(c.url); }
      H.sort((a, b) => String(b.d).localeCompare(String(a.d))); store.set('ps-intel-hist-v1', H.slice(0, 800)); } catch {}
  }
  async function loadArchive() {
    if (arcData) return arcData;
    let items = []; try { const r = await fetch('data/intel-archive.json', { cache: 'no-cache' }); const j = await r.json(); items = (j.items || []).filter(x => !x.x).map(x => ({ t: noEmoji(x.t), u: x.u, o: x.o, d: x.d, l: '' })); } catch {}
    const mine = store.get('ps-intel-hist-v1', []), by = new Map();
    for (const x of [...items, ...mine]) if (x.u && x.d && !by.has(x.u)) by.set(x.u, x);
    const weeks = new Map(); for (const x of by.values()) { const k = wkStart(x.d); if (k == null) continue; if (!weeks.has(k)) weeks.set(k, []); weeks.get(k).push(x); }
    arcData = [...weeks.entries()].sort((a, b) => b[0] - a[0]).map(([k, v]) => ({ k, items: v.sort((a, b) => String(b.d).localeCompare(String(a.d))) }));
    return arcData;
  }
  const wkLabel = k => { const now = wkStart(Date.now()), n = Math.round((now - k) / 6048e5); return n <= 0 ? 'This week' : n === 1 ? 'Last week' : `${n} weeks ago`; };
  async function openArchive() {
    sheet.innerHTML = `<div class="ix-sheet-head"><b>${PSI('clock','intel','psi-gap')}THE INTEL ARCHIVE</b><button type="button" data-ix-sheet-close aria-label="Close archive">${PSI('close','intel')}</button></div><p class="ix-sheet-empty">Opening the archive…</p>`;
    sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('open'));
    const W = await loadArchive(); arcWeek = Math.min(arcWeek, Math.max(0, W.length - 1)); renderArchive();
  }
  function renderArchive() {
    const W = arcData || []; sheet.scrollTop = 0;
    if (!W.length) { sheet.innerHTML = `<div class="ix-sheet-head"><b>${PSI('clock','intel','psi-gap')}THE INTEL ARCHIVE</b><button type="button" data-ix-sheet-close aria-label="Close archive">${PSI('close','intel')}</button></div><p class="ix-sheet-empty">The archive is still filling: it grows every day, and every scan you run adds to this device’s own history.</p>`; return; }
    const w = W[arcWeek], fmt = k => new Date(k).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    sheet.innerHTML = `<div class="ix-sheet-head"><b>${PSI('clock','intel','psi-gap')}THE INTEL ARCHIVE</b><button type="button" data-ix-sheet-close aria-label="Close archive">${PSI('close','intel')}</button></div>
      <div class="ix-weeks" role="tablist">${W.map((x, i) => `<button type="button" role="tab" aria-selected="${i === arcWeek}" class="${i === arcWeek ? 'on' : ''}" data-ix-week="${i}"><b>${wkLabel(x.k)}</b><small>${fmt(x.k)} · ${x.items.length}</small></button>`).join('')}</div>
      <ul>${w.items.map(s => `<li><a href="${h(s.u)}" target="_blank" rel="noopener noreferrer"><small>${h(new Date(s.d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }))} · ${h(s.o || '')}</small>${h(s.t)}</a></li>`).join('')}</ul>
      <div class="ix-arc-nav">${arcWeek + 1 < W.length ? `<button type="button" class="ix-btn" data-ix-week="${arcWeek + 1}">${PSI('left','intel','psi-gap')}Further back</button>` : '<span class="ix-sheet-empty">The earliest week on record.</span>'}</div>`;
  }
  function openSheet() { renderSheet(); sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('open')); $('[data-ix-sheet-close]', sheet)?.focus(); }
  function closeSheet() { sheet.classList.remove('open'); setTimeout(() => { sheet.hidden = true; }, 260); }

  /* ---------------------------------------------------------------- ECHOES (precomputed once per scan; similar descriptions, never a proven link) */
  function computeEchoes(items) {
    const M = window.PSMotifs;
    for (const c of items) { c.echoes = []; if (!M || c.kind === 'community' || c.kind === 'gold') continue;
      try { c.motifs = M.tag(c.title + ' . ' + (c.desc || '')); c.echoes = M.echoes(c.motifs, c.id); } catch { c.echoes = []; } }
  }
  function echoHTML(c) {
    if (!c.echoes || !c.echoes.length) return '';
    const i = list.indexOf(c);
    return `<div class="ix-echoes" role="group" aria-label="Echoes: historical reports with similar descriptions">
      <div class="ix-echo-h"><b>◈ ECHOES</b><small>Similar descriptions in history, not a proven link</small></div>
      <div class="ix-echo-row n${c.echoes.length}">${c.echoes.map((e, k) => `<button type="button" class="ix-echo" data-ix-echo="${h(e.k)}" style="--k:${k}" aria-label="${h(e.when)}, ${h(e.title)}, ${h(e.place)}. ${h(e.why)}. Opens the ${e.k.startsWith('lw:') ? 'Long Watch entry' : 'Atlas dossier'}.">
        <span class="ix-echo-th">${e.thumb ? `<img alt="" decoding="async" referrerpolicy="no-referrer" data-slide="${i}" data-src="${h(e.thumb)}">` : ''}<i aria-hidden="true">${PSI(e.k.startsWith('w:') ? 'globe' : e.k.startsWith('v:') ? 'archive' : 'target','intel')}</i></span>
        <span class="ix-echo-tx"><b>${h(e.when)}</b><span class="ix-echo-pl">${h(e.place)}</span><small>${h(e.why)}</small></span></button>`).join('')}</div></div>`;
  }
  let echoBusy = false;
  function openEcho(btn) {
    if (echoBusy) return; echoBusy = true;
    const k = btn.dataset.ixEcho, c = list[idx];
    try { sessionStorage.setItem('ps-echo-return', JSON.stringify({ id: c && c.id, idx, t: Date.now() })); } catch {}
    const go = () => { echoBusy = false; clearResume(); clearInterval(ticker); clearTimeout(dwellTimer); closeStream();
      if (k.startsWith('lw:')) { const boot = document.getElementById('lw-launch'); window.PSConvergence && window.PSConvergence.openLongWatchEntry(k.slice(3), boot); }
      else if (k.startsWith('w:')) window.PSNav && window.PSNav.go('world', k.slice(2));
      else if (k.startsWith('v:')) window.PSNav && window.PSNav.go('vault', k.slice(2));
      else window.PSConvergence && window.PSConvergence.openAtlasDossier(k.slice(3)); };
    if (reduced()) { go(); return; }
    // light threads fire out of the echo tile, then the archive opens
    const r = btn.getBoundingClientRect(), sr = shell.getBoundingClientRect(), fx = document.createElement('div');
    fx.className = 'ix-threads'; fx.style.left = (r.left + r.width / 2 - sr.left) + 'px'; fx.style.top = (r.top + r.height / 2 - sr.top) + 'px';
    const len = Math.hypot(sr.width, sr.height);
    fx.innerHTML = Array.from({ length: 11 }, (_, n) => `<i style="--a:${(n * 360 / 11 + (n % 2 ? 9 : -7) - 90).toFixed(1)}deg;--l:${(len * (.55 + (n % 3) * .12)).toFixed(0)}px;--d:${(n % 4) * 28}ms"></i>`).join('') + '<b></b>';
    shell.appendChild(fx); btn.classList.add('fired');
    try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('decode'); } catch {}
    setTimeout(() => { go(); setTimeout(() => { fx.remove(); btn.classList.remove('fired'); }, 400); }, 560);
  }
  function onClick(e) {
    const ci = e.target.closest('[data-ix-credinfo]'); if (ci && shell.contains(ci)) { toast('<b>Credibility labels</b><br>Labels describe the publisher, not whether the claim is true.', true); return; }
    const t = e.target.closest('button,a'); if (!t || !shell.contains(t)) return;
    if (t.matches('[data-ix-go]')) return go(Number(t.dataset.ixGo));
    if (t.matches('[data-ix-top]')) return go(0);
    const vp = t.closest && t.closest('.vx-poster');
    if (vp) {
      const screen = vp.closest('.vx-screen');
      if (nativeApp() || !screen) { const a = document.createElement('a'); a.href = screen ? screen.dataset.vxUrl : '#'; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.click(); return; }
      const f = screen.querySelector('iframe');
      screen.classList.add('vx-live');
      if (f) { vxCmd(f, 'playVideo'); } else vxFrame(screen, true);
      return;
    }
    const ao = t.closest && t.closest('[data-ix-archive-open]');
    if (ao && window.PSNav) { window.PSNav.go(ao.dataset.ixArchiveOpen === 'vault' ? 'vault' : 'watch', ao.dataset.ixArchiveId); return; }
    if (t.matches('[data-ix-sound]')) { const on = Sound.toggle(); refreshTools(); toast(on ? PSI('sound-on', 'intel', 'psi-gap') + 'Audio on' : PSI('sound-off', 'intel', 'psi-gap') + 'Audio off'); return; }
    if (t.matches('[data-ix-order]')) { order = { top: 'latest', latest: 'shuffle', shuffle: 'top' }[order]; store.set('ps-intel-order2', order); renderStream(); go(0, true); refreshTools(); toast(ORDER_UI[order].icon + ' ' + ORDER_UI[order].label); return; }
    if (t.matches('[data-ix-rank]')) { const r = rankOf(rank.n), next = RANKS[r + 1]; toast(`<b>${RANKS[r][0]}</b> · ${rank.n} transmissions reviewed${next ? `<br>${next[1] - rank.n} more to ${next[0]}` : ''}`); return; }
    if (t.matches('[data-ix-saved]')) return openSheet();
    if (t.closest('[data-ix-archive]')) return openArchive();
    const wk = t.closest('[data-ix-week]'); if (wk) { arcWeek = +wk.dataset.ixWeek; renderArchive(); sheet.scrollTop = 0; return; }
    if (t.matches('[data-ix-sheet-close]')) return closeSheet();
    if (t.matches('[data-ix-unsave]')) { saved = saved.filter(s => s.id !== t.dataset.ixUnsave); persistSaved(); renderSheet(); syncSaveButtons(); refreshTools(); return; }
    if (t.matches('[data-ix-tilt]')) return enableTilt(true);
    if (t.matches('[data-ix-atlas-open]')) { clearResume(); closeStream(); document.getElementById('atlas-launch')?.click(); return; }
    if (t.matches('[data-ix-atlas]')) return openAtlasAt(t.dataset.ixAtlas);
    if (t.matches('[data-ix-echo]')) return openEcho(t);
    if (t.matches('[data-ix-more]')) { const box = t.closest('.ix-chips'); const open = !box.classList.contains('open'); box.classList.toggle('open', open); t.setAttribute('aria-expanded', String(open)); t.textContent = open ? 'Show fewer' : `+${box.querySelectorAll('.ix-extra').length} more`; Sound.play && Sound.play('tick'); return; }
    const c = list.find(x => x.id === (t.dataset.ixSave || t.dataset.ixShare));
    if (t.matches('[data-ix-save]') && c) {
      if (isSaved(c.id)) saved = saved.filter(s => s.id !== c.id);
      else { saved.unshift({ id: c.id, title: c.title, url: c.url, outlet: c.outlet, date: c.newest, label: c.label.text }); toast(PSI('bookmark', 'intel', 'psi-gap') + 'Saved to this device'); }
      persistSaved(); syncSaveButtons(); refreshTools(); return;
    }
    if (t.matches('[data-ix-share]') && c) {
      const payload = { title: c.title, text: c.title + ' — via PROJECT SIGNAL', url: c.url };
      if (navigator.share) navigator.share(payload).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(c.url).then(() => toast('Link copied'), () => toast('Couldn’t copy link'));
      return;
    }
  }
  function syncSaveButtons() { $$('[data-ix-save]', view).forEach(b => { const on = isSaved(b.dataset.ixSave); b.innerHTML = on ? PSI('bookmark', 'intel', 'psi-gap') + 'Saved' : PSI('bookmark-o', 'intel', 'psi-gap') + 'Save'; b.setAttribute('aria-pressed', String(on)); }); $$('.ix-saved-n', shell).forEach(n => { n.textContent = saved.length ? String(saved.length) : ''; }); $$('.ix-saved-count', shell).forEach(n => { n.textContent = String(saved.length); }); }

  /* ---------------------------------------------------------------- ORDER, RENDER, NAVIGATION */
  /* "Top stories" blend: coverage (how many outlets) + who published (official/major press above web/tabloid)
     + freshness that halves every ~30 hours, plus a lift for stories new since your last visit.
     Credibility here ranks publishers, never whether a claim is true. */
  const TIER_W = { official: 2.5, press: 2, specialist: 1.5, web: 0.5, tabloid: 0, witness: 0, community: 0 };
  function topScore(c, now) {
    const ageH = Math.max(0, (now - c.newest) / 3600e3);
    const base = 1 + Math.log2(1 + (c.count || 1)) * 3 + (TIER_W[c.topTier || c.tier] ?? 0.5) + Math.min(2, (c.memberIds.length - (c.count || 1)) * 0.25);
    return base * Math.pow(0.5, ageH / 30) + (prevVisit && c.newest > prevVisit ? 2.5 : 0);
  }
  function arrange() {
    const cl = model.clusters.slice(); if (!cl.length) return [];
    const now = Date.now(), sc = new Map(cl.map(c => [c, topScore(c, now)]));
    const sotd = cl.slice().sort((a, b) => sc.get(b) - sc.get(a) || b.newest - a.newest)[0];
    let rest = cl.filter(c => c !== sotd);
    if (order === 'shuffle') { for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } }
    else if (order === 'top') rest.sort((a, b) => sc.get(b) - sc.get(a) || b.newest - a.newest);
    else rest.sort((a, b) => b.newest - a.newest);
    const out = [sotd, ...rest], cc = communityItem(), vd = videoItem();
    if (vd) out.splice(Math.min(2, out.length), 0, vd);
    if (cc) out.splice(Math.min(4, out.length), 0, cc);
    const gd = goldItem(); if (gd) out.splice(Math.min(window.PSGold && window.PSGold.isNew(gd.gold) ? 1 : 7, out.length), 0, gd);
    // slow news day (fewer than 6 stories from the last 24 hours): add one dated record from our own archive
    const fresh = cl.filter(c => now - c.newest < 24 * 3600e3).length, ar = fresh < 6 ? archiveItem() : null;
    if (ar) out.splice(Math.min(fresh + (vd ? 1 : 0) + 1, out.length), 0, ar);
    return out;
  }
  // headlines arrive with emoji from publishers; the site renders none (iOS colour glyphs clash with the deck icons)
  const noEmoji = t => String(t || '').replace(/[\u{1F000}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{231A}\u{231B}\u{23E9}-\u{23FA}\u{25B6}\u{25C0}\u{2194}-\u{2199}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/\s{2,}/g, ' ').trim();
  function renderStream() {
    if (Array.isArray(data.stories)) for (const st of data.stories) { if (st && st.title) st.title = noEmoji(st.title); if (st && st.description) st.description = noEmoji(st.description); }
    model = C.build(Array.isArray(data.stories) ? data.stories : []);
    list = arrange();
    computeEchoes(list);
    rememberHistory(list);
    try { reading = list; } catch {}
    if (!list.length) {
      view.innerHTML = '<div class="stream-empty ix-empty"><div class="ix-empty-orb">' + PSI('target', 'intel') + '</div><h2>No signals received.</h2><p>The public snapshot is unavailable and nothing is saved on this device yet. Try another scan in a few minutes.</p><button type="button" id="stream-go-scan">Return to scanner</button><button type="button" class="ix-btn" data-ix-archive>' + PSI('clock', 'intel', 'psi-gap') + 'Browse the Intel Archive</button></div>';
      if (rail) rail.innerHTML = ''; idx = -1; return;
    }
    regionSeq = buildRegions(list.length + 1); regionSeq[list.length] = 0;
    if (regionSeq[list.length - 1] === 0 && list.length > 1) regionSeq[list.length - 1] = 4; // keep the home-base end card distinct
    sceneSeq = buildScenes(list);
    sceneCache = list.map((c, i) => sceneHTML(withScene(c, i), i));
    view.innerHTML = list.map((c, i) => slideHTML(c, i, list.length, i === 0)).join('') + endHTML(list.length);
    buildRail(); idx = -1;
  }
  function slides() { return $$('.stream-slide', view); }
  function go(i, instant) { const s = slides(); if (!s.length) return; i = Math.max(0, Math.min(i, s.length - 1)); view.scrollTo({ top: s[i].offsetTop - view.offsetTop * 0 - (s[0].offsetTop || 0), behavior: instant || reduced() ? 'auto' : 'smooth' }); shell.scrollTop = 0; if (instant || reduced() || Math.abs(view.scrollTop - (s[i].offsetTop - (s[0].offsetTop || 0))) < 2) setIndex(i, !!instant); }
  function indexFromScroll() { return Math.round(view.scrollTop / Math.max(1, view.clientHeight)); }
  function setIndex(i, initial) {
    const s = slides(); if (!s.length) return; i = Math.max(0, Math.min(i, s.length - 1)); if (i === idx) return;
    const prev = idx; idx = i; try { streamIndex = i; } catch {}
    mountScenes(i); vxMount(i); saveResume(); foilKick();
    s.forEach((el, k) => el.classList.toggle('is-visible', k === i));
    const el = s[i];
    if (!initial && !reduced()) { burst(i > prev ? 1 : -1, regionOf(i), Math.abs(swipeV) > 1.6); Sound.play('whoosh', { dir: i > prev ? 1 : -1 }); el.classList.remove('ix-arrive'); void el.offsetWidth; el.classList.add('ix-arrive'); }
    const title = $('.ix-title span', el); if (title) holo(title);
    updateRail();
    try { window.dispatchEvent(new CustomEvent('intel:slide', { detail: { index: i, initial: !!initial, sotd: i === 0 && list.length > 0, end: i === list.length } })); } catch {}
    clearTimeout(dwellTimer);
    if (i < list.length) dwellTimer = setTimeout(() => record(list[i]), 1200);
    if (i === list.length) { const t = $('.ix-today', el); if (t) t.textContent = list.filter(c => rank.today.includes(c.id)).length; }
  }
  function record(c) {
    if (!c || shell.hidden) return;
    let changed = false;
    if (!rank.today.includes(c.id)) { rank.today.push(c.id); changed = true; }
    const fresh = !c.memberIds.some(id => rank.ids.includes(id));
    if (fresh) {
      const before = rankOf(rank.n); rank.n++; rank.ids = [...new Set([...c.memberIds, ...rank.ids])].slice(0, 600); changed = true;
      const after = rankOf(rank.n);
      if (after > before) rankUp(RANKS[after][0]);
    }
    if (changed) { store.set('ps-intel-rank-v1', rank); refreshTools(); updateRail(); }
  }
  function rankUp(name) {
    Sound.play('rank');
    toast(`<span class="ix-rankup-k">◆ RANK UP</span><b>${h(name)}</b><small>Keep reviewing transmissions to climb.</small>`, true);
    if (badge) { badge.classList.remove('ix-pop'); void badge.offsetWidth; badge.classList.add('ix-pop'); }
  }

  /* hologram headline decode */
  const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+<>/\\=';
  function holo(span) {
    const full = span.dataset.full || span.textContent; span.dataset.full = full;
    if (reduced()) { span.textContent = full; return; }
    const start = performance.now(), dur = Math.min(1100, 320 + full.length * 7);
    span.parentElement.classList.remove('ix-flicker'); void span.offsetWidth; span.parentElement.classList.add('ix-flicker');
    let lastTick = 0;
    const step = now => {
      if (span.dataset.full !== full) return;
      const p = Math.min(1, (now - start) / dur), n = Math.floor(p * full.length);
      let out = full.slice(0, n);
      for (let k = n; k < Math.min(full.length, n + 7); k++) out += full[k] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      span.textContent = out;
      if (now - lastTick > 70 && p < 1) { Sound.play('tick'); lastTick = now; }
      if (p < 1) requestAnimationFrame(step); else span.textContent = full;
    };
    requestAnimationFrame(step);
  }

  /* telemetry digits in the visible scene */
  // "LIVE · updated 6m ago": when SENTINEL last finished a scan (it checks its sources every 10 minutes)
  function updLive() {
    const el = $('.ix-upd', shell); if (!el) return;
    const t = Date.parse(data && data.last || '');
    el.textContent = Number.isFinite(t) ? ' · ' + (Date.now() - t < 90e3 ? 'just now' : ago(t)) : '';
    el.title = Number.isFinite(t) ? 'Sources checked every 10 minutes. Last scan ' + new Date(t).toLocaleTimeString() : '';
    // phones hide the LIVE pill for room: the small line over the deck title carries a short version instead
    const sm = $('.stream-brand small', shell);
    if (sm) sm.textContent = data && data.offline ? 'OFFLINE' : innerWidth <= 520 && Number.isFinite(t) ? 'LIVE · ' + (Date.now() - t < 90e3 ? 'NOW' : ago(t).replace(/ ago$/, '').toUpperCase()) : 'PS // INTEL UPLINK';
  }
  function startTicker() {
    clearInterval(ticker);
    ticker = setInterval(() => {
      if (shell.hidden) { clearInterval(ticker); return; }
      const el = slides()[idx]; if (!el || reduced()) return;
      $$('[data-tick]', el).forEach(t => {
        const [min, max, dec, suf] = t.dataset.tick.split('|'); const lo = +min, hi = +max;
        let v = parseFloat(t.dataset.v); if (!Number.isFinite(v)) v = lo + Math.random() * (hi - lo);
        v += (Math.random() - 0.5) * (hi - lo) * 0.06; v = Math.max(lo, Math.min(hi, v)); t.dataset.v = v;
        t.textContent = (+dec ? v.toFixed(+dec) : pad(Math.round(v))) + (suf || '');
      });
    }, 140);
  }

  /* hyperspace streak burst between transmissions */
  let burstRaf = 0;
  const rgbOf = hx => { const n = parseInt(hx.slice(1), 16); return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; };
  function burst(dir, R, fast) {
    if (!warp) return;
    const dpr = Math.min(2, devicePixelRatio || 1), w = shell.clientWidth, hgt = shell.clientHeight;
    if (warp.width !== Math.round(w * dpr) || warp.height !== Math.round(hgt * dpr)) { warp.width = Math.round(w * dpr); warp.height = Math.round(hgt * dpr); }
    const ctx = warp.getContext('2d'); if (!ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = w / 2, cy = hgt * (dir > 0 ? 0.42 : 0.58), N = 150, max = Math.hypot(w, hgt) * 0.6;
    const parts = Array.from({ length: N }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random() * max * 0.25, v: 0.6 + Math.random() * 1.6, c: Math.random() < 0.55 ? rgbOf((R || REGIONS[8]).b) : (Math.random() < 0.5 ? '255,255,255' : rgbOf((R || REGIONS[8]).c)) }));
    const t0 = performance.now(), D = fast ? 360 : 560; cancelAnimationFrame(burstRaf); warp.classList.add('on');
    const frame = now => {
      const p = Math.min(1, (now - t0) / D), e = p * p;
      ctx.clearRect(0, 0, w, hgt);
      const alpha = p < 0.35 ? p / 0.35 : 1 - (p - 0.35) / 0.65;
      parts.forEach(s => {
        const r1 = s.r + e * max * s.v, r0 = Math.max(0, r1 - (20 + e * 260) * s.v);
        ctx.strokeStyle = `rgba(${s.c},${(alpha * 0.85).toFixed(3)})`; ctx.lineWidth = s.v > 1.6 ? 1.8 : 1;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(s.a) * r0, cy + Math.sin(s.a) * r0); ctx.lineTo(cx + Math.cos(s.a) * r1, cy + Math.sin(s.a) * r1); ctx.stroke();
      });
      if (p < 1) burstRaf = requestAnimationFrame(frame); else { ctx.clearRect(0, 0, w, hgt); warp.classList.remove('on'); }
    };
    burstRaf = requestAnimationFrame(frame);
  }

  /* ---------------------------------------------------------------- HOLOGRAPHIC FOIL (PRISM part 1)
     Light moves across the visible card: an iridescent sheen tinted by the slide's region, a specular highlight and a
     bevelled-glass edge, all behind the text. Input: tilt (the site-wide motion grant), else finger/cursor, else a slow
     idle shimmer. Only the visible card's four elements get a transform, once per frame; nothing else is touched. */
  const foil = { x: 0, y: 0, tx: 0, ty: 0, last: 0, raf: 0, el: null, parts: null, t0: performance.now(), wide: false };
  function foilBind() {
    const el = slides()[idx], panel = el && $('.ix-panel', el); if (!panel || foil.el === panel) return;
    if (foil.el) { foil.el.style.transform = ''; foil.parts && foil.parts.forEach(p => { if (p) p.style.transform = ''; }); }
    foil.el = panel; foil.parts = [panel.querySelector('.ix-foil .fs'), panel.querySelector('.ix-foil .fp'), panel.querySelector('.ix-foil .fe b')]; foil.wide = innerWidth >= 860;
  }
  function foilAim(x, y) { foil.tx = Math.max(-1, Math.min(1, x)); foil.ty = Math.max(-1, Math.min(1, y)); foil.last = performance.now(); foilKick(); }
  function foilKick() { if (!foil.raf && !shell.hidden && !reduced()) foil.raf = requestAnimationFrame(foilFrame); }
  function foilFrame(now) {
    foil.raf = 0; if (shell.hidden || reduced() || document.hidden) return;
    foilBind(); if (!foil.el) return;
    if (now - foil.last > 2600) { const t = (now - foil.t0) / 1000; foil.tx = Math.sin(t * .31) * .7; foil.ty = Math.cos(t * .23) * .45; } // idle shimmer
    foil.x += (foil.tx - foil.x) * .12; foil.y += (foil.ty - foil.y) * .12;
    const x = foil.x, y = foil.y, [sheen, spec, edge] = foil.parts;
    if (!sheen || !spec) return; // cards without the foil layers (community, video, archive)
    sheen.style.transform = `translate3d(${(-x * 22).toFixed(2)}%,${(-y * 14).toFixed(2)}%,0) rotate(${(x * 8).toFixed(2)}deg)`;
    spec.style.transform = `translate3d(${(x * 62).toFixed(2)}%,0,0) scaleX(${(1 + Math.abs(y) * .5).toFixed(2)})`;
    if (edge) edge.style.transform = `rotate(${(Math.atan2(y, x || .001) * 57.3).toFixed(1)}deg)`;
    // the card floats a little above the scene: it moves more than the scene's parallax layers do
    foil.el.style.transform = foil.wide ? `translateY(-50%) perspective(1200px) rotateY(${(x * 3.2).toFixed(2)}deg) rotateX(${(-y * 2.4).toFixed(2)}deg) translate3d(${(x * 9).toFixed(1)}px,${(y * 6).toFixed(1)}px,0)` : `translate3d(${(x * 5).toFixed(1)}px,${(y * 3).toFixed(1)}px,0)`;
    foil.raf = requestAnimationFrame(foilFrame);
  }
  shell.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !foil.el) return; foilAim((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2); }, { passive: true });
  shell.addEventListener('touchmove', e => { if (tiltOn || !foil.el) return; const t = e.touches[0], r = foil.el.getBoundingClientRect(); foilAim((t.clientX - r.left) / r.width * 2 - 1, (t.clientY - r.top) / r.height * 2 - 1); }, { passive: true });

  /* tilt / pointer parallax */
  let tiltOn = false, tx = 0, ty = 0, pend = false;
  const applyTilt = () => { pend = false; shell.style.setProperty('--tx', tx.toFixed(2)); shell.style.setProperty('--ty', ty.toFixed(2)); };
  const queue = () => { if (!pend) { pend = true; requestAnimationFrame(applyTilt); } };
  function onOrient(e) { if (shell.hidden) return; const g = e.gamma || 0, b = (e.beta || 0) - 45; foilAim(g / 25, b / 25); tx = Math.max(-1, Math.min(1, g / 25)) * 14; ty = Math.max(-1, Math.min(1, b / 25)) * 14; queue(); }
  function enableTilt(fromTap, already) {
    const D = window.DeviceOrientationEvent;
    const start = () => { if (tiltOn) return; tiltOn = true; try { window.PSMotion && window.PSMotion.markGranted(); } catch {} addEventListener('deviceorientation', onOrient); store.set('ps-intel-tilt', true); const b = $('[data-ix-tilt]', shell); if (b) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); } if (fromTap) toast(PSI('target', 'intel', 'psi-gap') + 'Tilt parallax on'); };
    if (D && typeof D.requestPermission === 'function' && !already) { if (!fromTap) return; D.requestPermission().then(s => { if (s === 'granted') start(); else toast('Motion access was declined'); }).catch(() => toast('Motion access unavailable')); }
    else start();
  }
  function setupTilt() {
    const coarse = matchMedia('(pointer: coarse)').matches, D = window.DeviceOrientationEvent;
    if (coarse && D) {
      const b = $('[data-ix-tilt]', shell);
      if (window.PSMotion && window.PSMotion.granted) enableTilt(false, true);
      else if (typeof D.requestPermission === 'function') { if (b) b.hidden = false; }
      else enableTilt(false);
    }
    if (!coarse) shell.addEventListener('pointermove', e => { if (reduced()) return; tx = ((e.clientX / innerWidth) - 0.5) * 2 * 12; ty = ((e.clientY / innerHeight) - 0.5) * 2 * 10; queue(); }, { passive: true });
  }

  /* ---------------------------------------------------------------- OPEN / CLOSE */
  function openIntel() {
    if (otd === null) loadOnThisDay();
    setTimeout(updLive, 0);
    loadScenesX();
    setupChrome();
    const st = document.getElementById('snapshot-state'); if (st) st.textContent = streamMessage;
    renderStream();
    shell.hidden = false; document.body.classList.add('stream-active');
    view.scrollTop = 0; idx = -1; setIndex(0, true);
    const first = slides()[0]; if (first && !reduced()) { first.classList.remove('ix-arrive'); void first.offsetWidth; first.classList.add('ix-arrive'); }
    refreshTools(); startTicker(); foilKick(); if (!tiltOn && window.PSMotion && window.PSMotion.granted) enableTilt(false, true);
    store.set('ps-intel-lastvisit', Date.now());
    const fresh = prevVisit ? list.filter(c => c.kind !== 'community' && isNew(c)).length : 0;
    if (fresh) setTimeout(() => toast(`◆ <b>${fresh}</b> new ${fresh === 1 ? 'story' : 'stories'} since your last visit`), 900);
    $('#stream-close')?.focus({ preventScroll: true });
  }
  // neutralise the old stream renderer and route its navigation through this one
  try { goStreamIndex = (i) => go(i); } catch {}
  try { activateVisibleSlide = () => {}; } catch {}
  /* region bleed: a light veil whose colours follow the finger between two regions; streaks scale with speed */
  let veil = null, veilRaf = 0, lastTop = 0, lastT = 0, swipeV = 0;
  function paintVeil() {
    veilRaf = 0; if (!veil || !list.length) return;
    const H = Math.max(1, view.clientHeight), f = view.scrollTop / H, i0 = Math.floor(f), t = f - i0;
    const A = regionOf(i0), B = regionOf(Math.min(i0 + 1, list.length)), mid = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
    veil.style.setProperty('--va', A.b); veil.style.setProperty('--vb', B.b); veil.style.setProperty('--vc', B.c);
    veil.style.setProperty('--seam', ((1 - t) * 100).toFixed(1) + '%');
    veil.style.opacity = (mid * (reduced() ? 0.3 : 0.55)).toFixed(3);
    veil.style.setProperty('--streak', reduced() ? 0 : Math.min(1, Math.abs(swipeV) / 2.2).toFixed(3));
  }
  view.addEventListener('scroll', () => {
    if (!list.length) return;
    const now = performance.now(); if (now - lastT > 8) { swipeV = swipeV * 0.5 + 0.5 * (view.scrollTop - lastTop) / (now - lastT); lastTop = view.scrollTop; lastT = now; }
    if (!veil) { veil = document.createElement('div'); veil.className = 'ix-veil'; veil.setAttribute('aria-hidden', 'true'); veil.innerHTML = '<i></i>'; shell.appendChild(veil); }
    if (!veilRaf) veilRaf = requestAnimationFrame(paintVeil);
    const i = indexFromScroll(); if (i !== idx) setIndex(i);
    clearTimeout(settleTimer); settleTimer = setTimeout(() => { setIndex(indexFromScroll()); swipeV = 0; paintVeil(); }, 90);
  }, { passive: true });
  document.addEventListener('keydown', e => {
    if (shell.hidden) return;
    if (e.key === 'Escape' && sheet && !sheet.hidden) { e.stopImmediatePropagation(); e.preventDefault(); closeSheet(); }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.defaultPrevented) { e.stopImmediatePropagation(); e.preventDefault(); go(idx + (e.key === 'ArrowDown' ? 1 : -1)); }
  }, true);
  $('#stream-close')?.addEventListener('click', () => {
    clearResume(); clearInterval(ticker); clearTimeout(dwellTimer); if (sheet) { sheet.hidden = true; sheet.classList.remove('open'); }
    // leave quietly: no streak burst or colour veil left mid-flight, no loader overlay left behind
    cancelAnimationFrame(burstRaf); if (warp) { warp.classList.remove('on'); try { warp.getContext('2d').clearRect(0, 0, warp.width, warp.height); } catch {} }
    if (veil) veil.style.opacity = '0'; document.querySelectorAll('.ixl').forEach(n => n.remove());
    // then release the story scenes a few at a time once Mission Control is on screen
    const slots = [...view.querySelectorAll('.ix-scene-slot')].filter(n => n.firstElementChild);
    const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 60));
    const chunk = d => { if (!shell.hidden) return; let n = 0; while (slots.length && (n < 2 || d.timeRemaining() > 4)) { slots.shift().textContent = ''; n++; } if (slots.length) idle(chunk, { timeout: 500 }); };
    idle(chunk, { timeout: 500 });
  });

  /* ---------------------------------------------------------------- SIGNAL LOCK LOADER */
  function loaderHTML() {
    const ticks = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2, r1 = 132, r2 = i % 5 ? 126 : 120; return `<line x1="${(150 + Math.cos(a) * r1).toFixed(1)}" y1="${(150 + Math.sin(a) * r1).toFixed(1)}" x2="${(150 + Math.cos(a) * r2).toFixed(1)}" y2="${(150 + Math.sin(a) * r2).toFixed(1)}"/>`; }).join('');
    const dial = Array.from({ length: 41 }, (_, i) => { const a = Math.PI * (1.15 + 0.7 * i / 40), r1 = 104, r2 = i % 10 ? 98 : 92; return `<line x1="${(150 + Math.cos(a) * r1).toFixed(1)}" y1="${(150 + Math.sin(a) * r1).toFixed(1)}" x2="${(150 + Math.cos(a) * r2).toFixed(1)}" y2="${(150 + Math.sin(a) * r2).toFixed(1)}"/>`; }).join('');
    return `<canvas class="ixl-bg"></canvas><div class="ixl-vignette"></div>
      <div class="ixl-power"><i></i></div>
      <div class="ixl-device">
        <div class="ixl-frame"><s></s><s></s><s></s><s></s></div>
        <div class="ixl-top"><span>PS-OS 7.0 // DEEP SPACE INTEL TERMINAL</span><span class="ixl-clock">--:--:--</span></div>
        <div class="ixl-core">
          <svg class="ixl-rings" viewBox="0 0 300 300" aria-hidden="true">
            <circle class="ixl-ring a" cx="150" cy="150" r="142"/><g class="ixl-ticks">${ticks}</g>
            <circle class="ixl-ring b" cx="150" cy="150" r="112"/><g class="ixl-dial">${dial}</g>
            <circle class="ixl-ring c" cx="150" cy="150" r="78"/><circle class="ixl-ring d" cx="150" cy="150" r="60"/>
            <g class="ixl-needle"><line x1="150" y1="150" x2="150" y2="44"/><circle cx="150" cy="150" r="4"/></g>
            <g class="ixl-orbit"><circle cx="150" cy="8" r="3.5"/></g>
          </svg>
          <canvas class="ixl-wave" aria-hidden="true"></canvas>
          <div class="ixl-freq"><b>0000.000</b><small>MHz · HYDROGEN LINE</small></div>
        </div>
        <div class="ixl-title" data-text="ACQUIRING SIGNAL">ACQUIRING SIGNAL</div>
        <div class="ixl-phase" aria-live="polite">POWER-ON SELF TEST</div>
        <div class="ixl-bar"><i></i></div>
        <div class="ixl-grid">
          <div class="ixl-checks">${[['QUANTUM RELAY', 'OK'], ['SUBSPACE ARRAY', 'OK'], ['DECRYPTION CORE', 'OK'], ['SENTINEL UPLINK', 'LINKING']].map(([a, b], i) => `<div class="ixl-check" data-k="${i}"><span>${a}</span><em></em><b>${b}</b></div>`).join('')}</div>
          <div class="ixl-term" aria-hidden="true"></div>
        </div>
        <div class="ixl-stats"><div><b data-stat="sources">00</b><small>SOURCES</small></div><div><b data-stat="reports">00</b><small>REPORTS</small></div><div><b data-stat="signals">00</b><small>SIGNALS</small></div></div>
        <button type="button" class="ixl-skip">SKIP ›</button>
      </div>
      <div class="ixl-stamp"><span>SIGNAL ACQUIRED</span></div>
      <div class="ixl-flash"></div>`;
  }
  function runLoader(dataReady) {
    return new Promise(resolve => {
      const el = document.createElement('div'); el.className = 'ixl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Acquiring intelligence signal');
      el.innerHTML = loaderHTML(); document.body.append(el); document.body.style.overflow = 'hidden';
      let short = false; try { short = sessionStorage.getItem('short-scan') === 'yes'; } catch {}
      const calm = reduced(); if (calm) el.classList.add('ixl-calm');
      const S = short ? 0.42 : 1; // compressed timeline after a skip earlier this session
      const T = { boot: 0.45 * S, checks: [0.75, 1.05, 1.35, 1.65].map(x => x * S), tune: 1.45 * S, lock: 4.2 * S, jump: 5.0 * S, flash: 5.5 * S, end: 6.0 * S };
      const bg = $('.ixl-bg', el), wave = $('.ixl-wave', el), bctx = bg.getContext('2d'), wctx = wave.getContext('2d');
      const phaseEl = $('.ixl-phase', el), bar = $('.ixl-bar i', el), freq = $('.ixl-freq b', el), needle = $('.ixl-needle', el), term = $('.ixl-term', el), clock = $('.ixl-clock', el);
      const dpr = Math.min(2, devicePixelRatio || 1);
      let W = 0, H = 0, ww = 0, wh = 0;
      const fit = () => { W = innerWidth; H = innerHeight; bg.width = W * dpr; bg.height = H * dpr; bctx && bctx.setTransform(dpr, 0, 0, dpr, 0, 0); const r = wave.getBoundingClientRect(); ww = r.width; wh = r.height; wave.width = ww * dpr; wave.height = wh * dpr; wctx && wctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      fit(); addEventListener('resize', fit);
      const field = Array.from({ length: 420 }, () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(), c: Math.random() < 0.75 ? '170,215,255' : Math.random() < 0.5 ? '255,255,255' : '175,150,255' }));
      let ready = false, failed = false, model2 = null, lockedAt = 0, jumped = false, flashed = false, skipped = false, checksShown = 0, termIdx = 0, lastTerm = 0, done = false;
      const timer0 = performance.now();
      dataReady.then(m => { ready = true; model2 = m; failed = !!m.failed; }).catch(() => { ready = true; failed = true; model2 = { clusters: [], total: 0 }; });
      $('.ixl-skip', el).addEventListener('click', () => { try { sessionStorage.setItem('short-scan', 'yes'); } catch {} if (!skipped && AU) AU.skip(); skipped = true; });
      $('.ixl-skip', el).focus({ preventScroll: true });
      const SA = window.SignalAudio, AU = SA && SA.ctx ? SA.intel : null; if (AU) AU.start(); if (SA) el.append(SA.muteButton('ixl-mute'));
      let onSnd = false, needleSnd = false, orbitN = 0, riserOn = false;
      const setPhase = t => { if (phaseEl.textContent !== t) phaseEl.textContent = t; };
      const countUp = (key, to, ms) => { const b = $(`[data-stat="${key}"]`, el); const t0 = performance.now(); let last = 0; const f = now => { const p = Math.min(1, (now - t0) / ms), v = Math.round(to * (1 - Math.pow(1 - p, 3))); b.textContent = pad(v); if (v !== last) { last = v; if (AU) AU.count(v, to); } if (p < 1 && !done) requestAnimationFrame(f); }; requestAnimationFrame(f); };
      let counted = false;
      const decodeLine = (txt) => { if (AU) AU.line(); const line = document.createElement('div'); line.className = 'ixl-line'; term.append(line); while (term.children.length > 4) term.firstChild.remove(); const full = '› ' + txt.toUpperCase().slice(0, 64) + (txt.length > 64 ? '…' : ''); const t0 = performance.now(); const f = now => { const p = Math.min(1, (now - t0) / 420), n = Math.floor(p * full.length); let o = full.slice(0, n); for (let k = n; k < Math.min(full.length, n + 5); k++) o += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]; line.textContent = o; if (p < 1 && !done) requestAnimationFrame(f); else line.textContent = full; }; requestAnimationFrame(f); };

      const frame = now => {
        if (done) return;
        let t = (now - timer0) / 1000;
        const c = new Date(); clock.textContent = `${pad(c.getHours())}:${pad(c.getMinutes())}:${pad(c.getSeconds())}`;
        if (t >= T.boot) { el.classList.add('ixl-on'); if (!onSnd) { onSnd = true; if (AU) { AU.deviceOn(); AU.rings(); } } }
        if (AU && !needleSnd && t >= T.boot + 0.7) { needleSnd = true; AU.needle(); }
        if (AU && !lockedAt && Math.floor(t / 2.6) > orbitN) { orbitN = Math.floor(t / 2.6); AU.orbit(0); }
        while (checksShown < 4 && t >= T.checks[checksShown]) { const row = $(`.ixl-check[data-k="${checksShown}"]`, el); row.classList.add('in'); if (checksShown < 3 && AU) AU.check(checksShown); checksShown++; }
        if (t >= T.tune && !lockedAt) setPhase(ready ? 'TUNING · DEEP SPACE BAND' : (t > T.lock ? 'SEARCHING FOR CARRIER…' : 'TUNING · DEEP SPACE BAND'));
        if (ready && !counted && t >= T.tune) {
          counted = true;
          const up = $('.ixl-check[data-k="3"] b', el); up.textContent = failed ? 'CACHED' : 'ONLINE'; up.parentElement.classList.toggle('warn', failed); up.parentElement.classList.add('ok');
          countUp('sources', (lastSnap && lastSnap.sourcesChecked) || new Set((data.stories || []).map(s => s.source)).size, 900);
          countUp('reports', model2.total || 0, 1000); countUp('signals', (model2.clusters || []).length, 1100);
          if (AU) AU.uplink(!failed);
        }
        if (ready && counted && model2.clusters && termIdx < Math.min(5, model2.clusters.length) && now - lastTerm > 380 * S) { decodeLine(model2.clusters[termIdx].title); termIdx++; lastTerm = now; }
        if (AU && ready && !lockedAt && !riserOn && !skipped && !calm && T.lock - t <= 0.9 && T.lock - t > 0.15) { riserOn = true; AU.riser(T.lock - t); }
        // lock: needs data, and either time or a skip
        if (!lockedAt && ready && (t >= T.lock || skipped || calm)) {
          lockedAt = now; el.classList.add('ixl-locked'); if (failed) el.classList.add('ixl-weak');
          $('.ixl-stamp span', el).textContent = failed ? 'SIGNAL WEAK · CACHE' : 'SIGNAL ACQUIRED';
          setPhase(failed ? 'PUBLIC SNAPSHOT UNAVAILABLE · USING SAVED' : 'CARRIER LOCKED · DECRYPTED'); if (AU) AU.lock(!failed);
          $('.ixl-title', el).textContent = 'SIGNAL LOCKED'; $('.ixl-title', el).dataset.text = 'SIGNAL LOCKED';
          if (skipped || calm) { T.jump = t + (calm ? 0.6 : 0.15); T.flash = T.jump + (calm ? 0.2 : 0.4); T.end = T.flash + 0.45; }
          else { T.jump = Math.max(T.jump, t + 0.8); T.flash = T.jump + 0.5; T.end = T.flash + 0.5; }
        }
        const lockP = lockedAt ? 1 : Math.max(0, Math.min(ready ? 0.88 : 0.55, (t - T.tune) / (T.lock - T.tune) * 0.88));
        bar.style.transform = `scaleX(${lockedAt ? 1 : Math.min(0.96, t / T.lock).toFixed(3)})`;
        const target = 1420.405;
        freq.textContent = (lockedAt ? target : target + (1 - lockP) * (Math.sin(t * 7.3) * 38 + (Math.random() - 0.5) * 9)).toFixed(3);
        needle.style.transform = `rotate(${lockedAt ? 0 : ((1 - lockP) * Math.sin(t * 2.6) * 58 + (Math.random() - 0.5) * 4 * (1 - lockP)).toFixed(2)}deg)`;
        if (AU && t >= T.tune && !lockedAt) AU.tune(parseFloat(needle.style.transform.slice(7)) || 0, parseFloat(freq.textContent) - target, lockP, ready);
        if (!jumped && lockedAt && t >= T.jump) { jumped = true; el.classList.add('ixl-jump'); if (AU) AU.jump(Math.max(0.2, T.flash - T.jump)); }
        if (!flashed && jumped && t >= T.flash) { flashed = true; el.classList.add('ixl-flashing'); if (AU) AU.flash(); try { openIntel(); } catch (err) { console.error(err); } }
        // background starfield → hyperspace
        if (bctx && !calm) {
          const jp = jumped ? Math.min(1, (t - T.jump) / Math.max(0.2, T.flash - T.jump)) : 0;
          const speed = 0.0016 + lockP * 0.002 + jp * jp * 0.06;
          bctx.fillStyle = jumped ? `rgba(2,6,18,${(0.35 - jp * 0.25).toFixed(3)})` : 'rgba(2,6,18,.9)'; bctx.fillRect(0, 0, W, H);
          const g = bctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, Math.max(W, H) * 0.7);
          g.addColorStop(0, `rgba(40,90,200,${(0.16 + lockP * 0.08 + jp * 0.3).toFixed(3)})`); g.addColorStop(0.5, 'rgba(60,40,140,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          bctx.fillStyle = g; bctx.fillRect(0, 0, W, H);
          const cx = W / 2, cy = H * 0.42, F = Math.min(W, H) * 0.9;
          field.forEach(s => {
            const z0 = s.z; s.z -= speed; if (s.z <= 0.02) { s.z = 1; s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; return; }
            const x1 = cx + s.x / s.z * F * 0.5, y1 = cy + s.y / s.z * F * 0.5, x0 = cx + s.x / z0 * F * 0.5, y0 = cy + s.y / z0 * F * 0.5;
            const a = Math.min(1, (1 - s.z) * 1.4);
            bctx.strokeStyle = `rgba(${s.c},${a.toFixed(3)})`; bctx.lineWidth = Math.max(0.6, (1 - s.z) * 2.2);
            bctx.beginPath(); bctx.moveTo(x0, y0); bctx.lineTo(jp > 0.05 ? x1 + (x1 - x0) * jp * 6 : x1 + 0.1, jp > 0.05 ? y1 + (y1 - y0) * jp * 6 : y1 + 0.1); bctx.stroke();
          });
        }
        // oscilloscope
        if (wctx && ww) {
          wctx.clearRect(0, 0, ww, wh);
          const L = lockedAt ? 1 : lockP, mid = wh / 2, amp = wh * 0.32;
          const draw = (lw, alpha) => {
            wctx.beginPath();
            for (let x = 0; x <= ww; x += 2) {
              const u = x / ww, env = Math.sin(u * Math.PI);
              const clean = Math.sin(u * Math.PI * 6 - t * 9) * amp * env;
              const noise = (Math.random() - 0.5) * amp * 1.6 * env + Math.sin(u * 47 + t * 31) * amp * 0.4 * env;
              const y = mid + clean * (0.25 + L * 0.75) + noise * (1 - L);
              x ? wctx.lineTo(x, y) : wctx.moveTo(x, y);
            }
            wctx.strokeStyle = `rgba(${lockedAt ? '190,235,255' : '120,190,255'},${alpha})`; wctx.lineWidth = lw; wctx.stroke();
          };
          draw(6, 0.12); draw(2.2, 0.35); draw(1, 0.95);
        }
        if (flashed && t >= T.end) { finish(); return; }
        requestAnimationFrame(frame);
      };
      const finish = () => {
        if (done) return; done = true; removeEventListener('resize', fit); clearTimeout(safety);
        el.classList.add('ixl-out'); document.body.style.overflow = '';
        if (!flashed) { if (AU) AU.stop(0.3); try { openIntel(); } catch (err) { console.error(err); } }
        setTimeout(() => { try { bg.width = bg.height = 0; wave.width = wave.height = 0; } catch {} el.remove(); }, 520); resolve();
      };
      const safety = setTimeout(() => { if (!done) { ready = true; finish(); } }, 26000);
      requestAnimationFrame(frame);
    });
  }

  async function launch(e) {
    if (e) { e.preventDefault(); e.stopImmediatePropagation(); }
    if (busy) return; busy = true;
    if (window.SignalAudio) window.SignalAudio.unlock();
    if (Sound.on) Sound.ensure();
    const ready = (async () => {
      let failed = false;
      loadScenesX();
      try { await Promise.all([refresh(), loadOnThisDay()]); } catch { failed = true; }
      await Promise.race([loadScenesX(), new Promise(r => setTimeout(r, 2500))]);
      if (/failed/i.test(streamMessage || '')) failed = true;
      const m = C.build(Array.isArray(data.stories) ? data.stories : []);
      m.failed = failed; return m;
    })();
    try { await runLoader(ready); } finally { busy = false; }
  }

  // Replace the old warp launcher on the scan button (and any other entry points into the stream).
  const oldBtn = document.getElementById('refresh');
  if (oldBtn) { const btn = oldBtn.cloneNode(true); oldBtn.replaceWith(btn); btn.addEventListener('click', launch); }
  ['open-stream', 'nav-stream'].forEach(id => { const b = document.getElementById(id); if (b) { const n = b.cloneNode(true); b.replaceWith(n); n.addEventListener('click', () => openIntel()); } });

  /* ---------------------------------------------------------------- RELOAD GUARD
     If the tab reloads while the feed is open (e.g. iOS reclaiming memory), put the person back
     on the transmission they were reading instead of dropping them on the hub. */
  const RESUME = 'ps-intel-resume';
  let resumeT = 0;
  function saveResume() {
    clearTimeout(resumeT);
    resumeT = setTimeout(() => { try { if (shell.hidden || !list.length) return; const c = list[Math.min(idx, list.length - 1)]; sessionStorage.setItem(RESUME, JSON.stringify({ open: true, id: c && c.id, idx, order, t: Date.now() })); } catch {} }, 150);
  }
  function clearResume() { clearTimeout(resumeT); try { sessionStorage.removeItem(RESUME); } catch {} }
  function readResume() { try { const r = JSON.parse(sessionStorage.getItem(RESUME) || 'null'); return r && r.open && Date.now() - r.t < 15 * 60e3 ? r : null; } catch { return null; } }
  ['open-stream', 'nav-stream', 'atlas-launch'].forEach(id => document.getElementById(id)?.addEventListener('click', clearResume));
  async function resume(r) {
    try { await Promise.all([refresh(), loadOnThisDay()]); } catch {}
    openIntel();
    let k = list.findIndex(c => c.id === r.id); if (k < 0) k = Math.min(r.idx || 0, list.length);
    if (k > 0) { go(k, true); }
    toast(PSI('target', 'intel', 'psi-gap') + 'Signal restored — back where you left off');
  }
  new MutationObserver(() => { if (shell.hidden) clearResume(); }).observe(shell, { attributes: true, attributeFilter: ['hidden'] });
  const pendingResume = readResume();
  if (pendingResume) {
    if (document.getElementById('power-gate')) window.addEventListener('pg:done', () => resume(pendingResume), { once: true });
    else resume(pendingResume);
  }
  window.addEventListener('signal-audio-change', () => { if (chrome) refreshTools(); });
  window.__intel = { launch, openIntel, get model() { return model; }, get list() { return list; }, go, get index() { return idx; } };
})();
