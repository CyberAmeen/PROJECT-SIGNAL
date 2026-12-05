/* THE SKY TONIGHT: the screen. An observatory, not a game.
   Everything shown is calculated on the device by sky-engine.js (through sky-data.js). This file draws it:
   a header, one static sky chart, a time scrubber, and lists that carry every fact in words (the chart is
   decorative for VoiceOver). It never says what anyone saw; it says what was in the sky.
   Motion: a 200 ms fade when the chart is redrawn for a chosen event, one 400 ms arc draw. Nothing loops.
   Closing the screen stops the worker, the timers and the listeners, and drops the canvas. */
(() => {
  'use strict';
  const P = window.PSSky, H = document.documentElement, MIN = 60000, DAY = 864e5, D2R = Math.PI / 180;
  const ME = document.currentScript, BASE = ME && ME.src ? ME.src.replace(/sky\.js.*$/, '') : 'sky/';
  const VER = ME && ME.src && (ME.src.match(/[?&]v=([\w.-]+)/) || [])[1] || '';
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const I = (n, c) => window.PSI ? window.PSI(n, 'hub', c || '') : '';
  const minute = ms => Math.round(ms / MIN) * MIN;
  /* Tonight: the phone's clock. A past night: time by the Sun at that place (no time zone table is carried or implied). */
  const hist = () => !!(S && S.history);
  const T = ms => hist() ? new Date(minute(+new Date(ms)) + S.off).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) : new Date(minute(+new Date(ms))).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const DAYNAME = ms => hist() ? new Date(ms + S.off).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) : new Date(ms).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
  const dnum = ms => hist() ? new Date(ms + S.off).getUTCDate() : new Date(ms).getDate();
  const heightWord = a => a < 20 ? 'low' : a < 50 ? 'about halfway up' : a < 75 ? 'high' : 'almost overhead';
  const planetBright = (id, m) => id === 'mercury' ? 'Bright, but low in the twilight and easy to miss' : m <= -3.5 ? 'Brilliant: the brightest point of light in the sky' : m <= -1.5 ? 'Very bright, brighter than any star' : m <= 0.5 ? 'Bright' : 'As bright as the brighter stars';
  const COLOR = { mercury: '#cdd3dd', venus: '#fff4d6', mars: '#ff9f7c', jupiter: '#f6e0bb', saturn: '#ead8a0', moon: '#eef1ff' };
  const ICON = { planet: 'target', moon: 'target', pass: 'orbit', train: 'link', shower: 'spark' };

  let root = null, S = null, timers = [], raf = 0, stars = null, places = null, lastFocus = null;
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };

  // ---------- shell ----------
  function build() {
    root = document.createElement('div'); root.className = 'sk'; root.id = 'sky-deck'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'The Sky Tonight');
    root.innerHTML = `
      <header class="sk-top">
        <button type="button" class="sk-ic" data-act="close" aria-label="Close The Sky Tonight">${I('back')}</button>
        <div class="sk-title"><small>THE SKY TONIGHT</small><h1 class="sk-place" tabindex="-1">The sky tonight</h1></div>
        <button type="button" class="sk-ic" data-act="place" aria-label="Change place">${I('pin')}</button>
      </header>
      <div class="sk-scroll"><div class="sk-body" aria-live="polite"></div></div>
      <div class="sk-veil" hidden></div>
      <section class="sk-sheet" hidden role="dialog" aria-modal="true" aria-label="Details"><div class="sk-grab" aria-hidden="true"></div><button type="button" class="sk-ic sk-x" data-act="sheet-close" aria-label="Close">${I('close')}</button><div class="sk-sheet-in"></div></section>`;
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); if (!root.querySelector('.sk-sheet').hidden) closeSheet(); else close(); } });
    document.body.appendChild(root);
  }
  const body = () => root.querySelector('.sk-body');

  /* open({date, lat, lon, name, caption}): with a date and place it shows that night (Sun, Moon and planets only) */
  async function open(opts) {
    opts = opts || {};
    if (root) close({ instant: true });
    lastFocus = document.activeElement;
    S = { opts, over: !!opts.over, history: !!(opts.date && isFinite(opts.lat) && isFinite(opts.lon)), sel: null, tSel: null, data: null, live: true };
    S.off = S.history ? Math.round(opts.lon / 15 * 60) * MIN : 0;
    loadLinks(); build(); H.classList.add(S.history || S.over ? 'sky-night' : 'sky-open'); /* a past night opens over a dossier and keeps out of the deck routes */
    if (S.history) root.classList.add('sk--night');
    if (opts.card) later(() => root && card(opts.card), 700);
    requestAnimationFrame(() => root && root.classList.add('on'));
    later(() => { const h = root && root.querySelector('.sk-place'); h && h.focus({ preventScroll: true }); }, 60);
    addEventListener('resize', onResize); document.addEventListener('visibilitychange', onVis);
    if (S.history) return loadHistory();
    if (!P.place()) return intro();
    return load();
  }
  function close(o) {
    if (!root) return;
    const el = root; root = null; S = null;
    timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
    removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis);
    try { P.stop(); } catch {}
    H.classList.remove('sky-open', 'sky-night');
    const c = el.querySelector('canvas'); if (c) { c.width = c.height = 0; }
    if (o && o.instant) el.remove(); else { el.classList.remove('on'); setTimeout(() => el.remove(), 220); }
    try { lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); } catch {}
    try { window.dispatchEvent(new CustomEvent('sky:closed')); } catch {}
  }
  const onResize = () => { if (root && S && S.data) { sizeCanvas(); draw(); } };
  const onVis = () => { if (!document.hidden && root && S && S.data && !S.history && S.live) { S.tSel = Date.now(); syncScrub(); draw(); lists(); } };

  // ---------- no place yet ----------
  function intro(note) {
    root.querySelector('.sk-place').textContent = 'The sky tonight';
    body().innerHTML = `
      <section class="sk-intro">
        <div class="sk-emblem" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="36"/><circle cx="60" cy="60" r="18"/><path d="M60 6v108M6 60h108"/><circle class="f" cx="82" cy="44" r="3.2"/><circle class="f" cx="39" cy="71" r="2"/><path class="a" d="M24 40Q62 22 98 76"/></svg></div>
        <h2>Your sky depends on where you stand</h2>
        <p>Project Signal uses your approximate location to work out which planets and satellites are above you. The calculation happens on your iPhone. Your location is not sent to us or to anyone else, and it is not stored on a server.</p>
        ${note ? `<p class="sk-note" role="status">${esc(note)}</p>` : ''}
        <div class="sk-actions"><button type="button" class="sk-btn sk-btn--key" data-act="locate">Use my location</button><button type="button" class="sk-btn" data-act="place">Choose a city instead</button></div>
        <p class="sk-fine">Either way works. Your position is rounded to about 11 km before it is used, and you can remove it at any time.</p>
      </section>`;
  }
  async function locate(btn) {
    if (btn) { btn.disabled = true; btn.textContent = 'Finding your sky'; }
    const fail = why => intro(why);
    try {
      let p = null;
      if (window.SignalNative && window.SignalNative.skyLocation) {
        const r = await window.SignalNative.skyLocation();
        if (r && r.state === 'ok') p = { lat: r.lat, lon: r.lon };
        else return fail(r && r.state === 'denied' ? 'Location is switched off for Project Signal. You can choose a city instead, or allow it in Settings.' : 'Your location could not be found just now. You can choose a city instead.');
      } else if (navigator.geolocation) {
        p = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(g => res({ lat: g.coords.latitude, lon: g.coords.longitude }), rej, { enableHighAccuracy: false, timeout: 15000, maximumAge: 6 * 3600e3 }));
      } else return fail('This browser cannot share a location. You can choose a city instead.');
      if (!root) return;
      P.setPlace({ lat: p.lat, lon: p.lon, name: '', source: 'device' });
      load();
    } catch (e) { if (root) fail(e && e.code === 1 ? 'Location was not allowed. You can choose a city instead.' : 'Your location could not be found just now. You can choose a city instead.'); }
  }

  // ---------- data ----------
  async function load() {
    const pl = P.place(); if (!pl) return intro();
    root.querySelector('.sk-place').textContent = placeName(pl);
    body().innerHTML = `<p class="sk-wait" role="status">Working out your sky</p>`;
    try {
      const [d] = await Promise.all([P.tonight({ lat: pl.lat, lon: pl.lon }), loadStars()]);
      if (!root) return;
      S.data = d; S.place = pl; S.t0 = Date.parse(d.from); S.tSel = S.t0; S.tHome = S.t0; S.live = true;
      S.tEnd = scrubEnd(d); S.items = makeItems(d);
      render();
    } catch (e) {
      if (!root) return;
      body().innerHTML = `<section class="sk-intro"><h2>The sky could not be worked out</h2><p>Something went wrong while calculating. Nothing was sent anywhere. Please try again.</p><div class="sk-actions"><button type="button" class="sk-btn sk-btn--key" data-act="retry">Try again</button></div></section>`;
    }
  }
  async function loadHistory() {
    const o = S.opts, when = new Date(o.date);
    root.querySelector('.sk-title small').textContent = 'THE SKY THAT NIGHT';
    root.querySelector('.sk-place').textContent = o.name || `${Math.abs(o.lat).toFixed(1)}° ${o.lat >= 0 ? 'N' : 'S'}, ${Math.abs(o.lon).toFixed(1)}° ${o.lon >= 0 ? 'E' : 'W'}`;
    root.querySelector('[data-act="place"]').hidden = true;
    body().innerHTML = `<p class="sk-wait" role="status">Working out that sky</p>`;
    try {
      const [d] = await Promise.all([P.tonight({ lat: o.lat, lon: o.lon, date: when }), loadStars()]);
      if (!root) return;
      d.passes = []; d.trains = []; // satellites cannot be reconstructed for a past date from today's orbit data
      S.data = d; S.place = { lat: P.round1(o.lat), lon: P.round1(o.lon), name: o.name || '', source: 'record' }; S.t0 = Date.parse(d.from); S.live = false;
      S.tEnd = S.t0 + 15 * 3600e3; S.items = makeItems(d);
      /* open on the evening sky: half an hour after the end of civil twilight, or 9 pm where there is none */
      { const dusk = d.sun.civilDusk ? Date.parse(d.sun.civilDusk) + 30 * MIN : 0; S.tHome = dusk > S.t0 && dusk < S.tEnd ? minute(dusk) : S.t0 + 4 * 3600e3; S.tSel = S.tHome; }
      render();
    } catch (e) { if (root) body().innerHTML = `<section class="sk-intro"><h2>That sky could not be worked out</h2><p>Please try again.</p></section>`; }
  }
  let links = null;
  const loadLinks = () => links ? Promise.resolve(links) : fetch(BASE + 'sky-links.json' + (VER ? '?v=' + VER : '')).then(r => r.json()).then(j => (links = j)).catch(() => null);
  const loadStars = () => stars ? Promise.resolve(stars) : fetch(BASE + 'stars.json' + (VER ? '?v=' + VER : '')).then(r => r.json()).then(j => { stars = j.stars.map(s => ({ ra: s[0], sd: Math.sin(s[1] * D2R), cd: Math.cos(s[1] * D2R), m: s[2], n: s[3] || '' })); return stars; }).catch(() => (stars = []));
  const placeName = p => p.name ? p.name : p.source === 'device' ? 'Near you' : `${Math.abs(p.lat).toFixed(1)}° ${p.lat >= 0 ? 'N' : 'S'}, ${Math.abs(p.lon).toFixed(1)}° ${p.lon >= 0 ? 'E' : 'W'}`;
  /* the scrubber runs from now to the next sunrise (or 24 hours where the Sun does not rise) */
  function scrubEnd(d) { const sr = d.sun.sunrise ? Date.parse(d.sun.sunrise) : 0, t0 = Date.parse(d.from); return sr > t0 + 30 * MIN ? Math.min(sr, t0 + DAY) : t0 + DAY; }

  /* one list of everything that can be seen, each fully described in words */
  function makeItems(d) {
    const out = [];
    const win = (o, extra) => Object.assign({ t: Date.parse(o.visibleFrom), tEnd: Date.parse(o.visibleTo), tPeak: Date.parse(o.bestAt) }, extra);
    for (const p of d.planets) if (p.visible) out.push(win(p, { key: p.id, kind: 'planet', card: p.id, name: p.name, color: COLOR[p.id], bright: planetBright(p.id, p.mag),
      where: Date.parse(p.visibleTo) - Date.parse(p.bestAt) < 10 * MIN ? `Climbs until dawn, reaching ${heightWord(p.bestAlt)} in the ${p.bestDir} by ${T(p.visibleTo)}.` : `Highest around ${T(p.bestAt)}, ${heightWord(p.bestAlt)} in the ${p.bestDir}. ${p.set && Date.parse(p.set) > Date.parse(p.visibleFrom) && Date.parse(p.set) < Date.parse(p.visibleTo) + 40 * MIN ? `Sets at ${T(p.set)}.` : `In view until ${T(p.visibleTo)}.`}` }));
    if (d.moon.visible) out.push(win(d.moon, { key: 'moon', kind: 'moon', card: 'moon', name: 'The Moon', color: COLOR.moon, bright: `${d.moon.phase}, ${d.moon.illuminated}% lit`,
      where: `Highest around ${T(d.moon.bestAt)}, ${heightWord(d.moon.bestAlt)} in the ${d.moon.bestDir}.` }));
    for (const p of d.passes.concat(d.trains)) {
      const station = p.id === 'iss' || p.id === 'tiangong', train = p.kind === 'train';
      out.push({ key: p.id + '@' + p.start, kind: p.kind, card: station ? p.id : train ? 'starlink' : 'satellite', name: train ? `Starlink train, ${p.countWords}` : station ? p.name : satName(p.name), minor: !station && !train,
        t: Date.parse(p.start), tEnd: Date.parse(p.end), tPeak: Date.parse(p.peak), where: p.where, approx: p.approximate, pass: p,
        bright: station ? cap(p.brightness) : train ? (p.brightness === 'bright' ? 'A line of lights, easy to see' : 'A faint line of lights; needs a dark sky') : 'A steady point like an average star; easier under a dark sky' });
    }
    for (const s of d.showers) if (s.visible) out.push(win(s, { key: s.id, kind: 'shower', card: 'meteor', name: `${s.name} meteor shower`, bright: s.daysToPeak === 0 ? 'Peak night' : s.daysToPeak > 0 ? `Peaks in ${s.daysToPeak} day${s.daysToPeak === 1 ? '' : 's'}` : `Peaked ${-s.daysToPeak} day${s.daysToPeak === -1 ? '' : 's'} ago`,
      where: `Meteors can appear anywhere in the sky. Best around ${T(s.bestAt)}, when the point they seem to come from is ${heightWord(s.bestAlt)} in the ${s.bestDir}.`, note: `${s.rateNote} Active ${dm(s.activeFrom)} to ${dm(s.activeTo)}; peak night ${dm(s.peakDate)}.`, noteSrc: s.source, shower: s }));
    return out.sort((a, b) => a.t - b.t);
  }
  const dm = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString([], { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
  const satName = n => / R\/B$/.test(n) ? `Spent rocket stage (${n.replace(/ R\/B$/, '')})` : n.replace(/\b([A-Z])([A-Z]+)\b/g, (m, a, b) => m.length > 3 ? a + b.toLowerCase() : m);

  // ---------- render ----------
  function render() {
    const d = S.data, sun = d.sun, m = d.moon, hist = S.history, tz = tzNote();
    const dark = [];
    if (d.polar === 'day') dark.push('The Sun does not set here today');
    else if (d.polar === 'night') dark.push('The Sun does not rise here today');
    else { if (sun.sunset) dark.push(`Sunset ${T(sun.sunset)}`); if (sun.civilDusk) dark.push(`Dark enough from ${T(sun.civilDusk)}`); if (sun.sunrise) dark.push(`Sunrise ${T(sun.sunrise)}`); }
    body().innerHTML = `
      <section class="sk-head">
        <h2>${hist ? esc(DAYNAME(S.t0)) + ' ' + new Date(S.t0).getFullYear() : 'Tonight, ' + esc(DAYNAME(S.t0))}</h2><div class="sk-when"><p>${dark.map(esc).join(' <i aria-hidden="true">·</i> ')}</p>${tz ? `<p class="sk-tz">${esc(tz)}</p>` : ''}</div>
        <div class="sk-moon" role="img" aria-label="The Moon: ${esc(m.phase)}, ${m.illuminated} percent lit">${moonSVG(m.phaseAngle, S.place.lat < 0)}<span>${esc(m.phase)}<b>${m.illuminated}% lit</b></span></div>
      </section>
      <p class="sk-state" hidden></p>
      <section class="sk-dome"><canvas aria-hidden="true"></canvas><p class="sk-cap">${hist ? 'Calculated positions of the Moon and planets. This does not explain the case.' : 'Looking up: the centre is overhead, the rim is the horizon. East is on the left, as it is when you hold a chart above you.'}</p></section>
      <section class="sk-scrub" aria-label="Time">
        <div class="sk-clock"><b class="sk-time" aria-live="off"></b><span class="sk-sun"></span><button type="button" class="sk-chip" data-act="now" hidden>${hist ? 'Dusk' : 'Now'}</button></div>
        <div class="sk-track"><div class="sk-ticks" aria-hidden="true"></div><input type="range" min="0" max="${Math.round((S.tEnd - S.t0) / MIN)}" step="1" value="0" aria-label="Time, from ${hist ? 'late afternoon' : 'now'} to ${T(S.tEnd)}"></div>
        <div class="sk-ends" aria-hidden="true"><span>${hist ? T(S.t0) : 'Now'}</span><span>${T(S.tEnd)}</span></div>
      </section>
      <section class="sk-list" data-list="next"></section>
      <section class="sk-list" data-list="night"></section>
      <section class="sk-list" data-list="minor"></section>
      <section class="sk-list" data-list="also"><h3>Also in any night sky</h3><p class="sk-fine">Not calculated here, and often behind a report.</p>${[['stars', 'Bright stars near the horizon', 'They flash and change colour'], ['starlink', 'Starlink satellites', 'Trains after a launch, and brief flares'], ['satellite', 'Satellites and rocket stages', 'Steady movers and tumbling flashers'], ['meteor', 'Meteors and fireballs', 'Seconds long, sometimes brilliant'], ['aircraft', 'Aircraft', 'Lights that seem to hover']].map(a => `<button type="button" class="sk-row sk-row--plain" data-card="${a[0]}"><span class="sk-rt"><b>${a[1]}</b><span>${a[2]}</span></span>${I('chev', 'sk-go')}</button>`).join('')}</section>
      <footer class="sk-foot"></footer>`;
    const rng = root.querySelector('.sk-track input');
    rng.value = Math.round((S.tSel - S.t0) / MIN);
    rng.addEventListener('input', () => { S.tSel = S.t0 + +rng.value * MIN; S.live = S.tSel === S.tHome; S.sel = null; paintClock(); queueDraw(); });
    rng.addEventListener('change', lists);
    ticks(); sizeCanvas(); paintClock(); lists(); foot(); draw(); state();
  }
  const tzNote = () => { const p = S.place; if (S.history) return 'Times are by the Sun at that place, usually within an hour of the clock time there.'; if (p.source === 'device') return ''; let z = ''; try { z = new Intl.DateTimeFormat([], { timeZoneName: 'short' }).formatToParts(new Date(S.t0)).find(x => x.type === 'timeZoneName').value; } catch {} return `Times are shown in your phone's time zone${z ? ` (${z})` : ''}.`; };
  function moonSVG(ang, south) {
    const r = 15, a = ((ang % 360) + 360) % 360, wax = a <= 180, k = Math.abs(Math.cos(a * D2R)) * r, gib = a > 90 && a < 270;
    const lit = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${k.toFixed(2)} ${r} 0 0 ${gib ? 1 : 0} 0 ${-r}Z`, flip = (wax ? 1 : -1) * (south ? -1 : 1);
    return `<svg viewBox="-17 -17 34 34" aria-hidden="true"><circle r="${r}" class="d"/><path d="${lit}" class="l" transform="scale(${flip} 1)"/><circle r="${r}" class="o"/></svg>`;
  }
  function state() {
    const el = root.querySelector('.sk-state'), d = S.data; if (!el) return; let msg = '';
    if (S.history) msg = 'Satellite positions cannot be reconstructed for this date.';
    else if (d.polar === 'day') msg = 'The Sun does not set here today, so the sky stays bright. Satellites cannot be seen in daylight; the Moon may still be visible.';
    else if (d.sun.altNow > -4) { const f = S.items.find(i => !i.minor && i.tEnd > Date.now()); msg = `The sky is too bright right now.${f ? ` First visible event: ${f.name} at ${T(Math.max(f.t, S.t0))}.` : ''}`; }
    el.hidden = !msg; el.textContent = msg;
  }
  function paintClock() {
    const t = S.tSel, sa = sunAltAt(t), el = root.querySelector('.sk-time'); if (!el) return;
    el.textContent = T(t) + (dnum(t) !== dnum(S.t0) ? ' tomorrow' : '');
    root.querySelector('.sk-sun').textContent = sa > 0 ? 'Daylight' : sa > -6 ? 'Twilight' : sa > -18 ? 'Deep twilight' : 'Full darkness';
    root.querySelector('[data-act="now"]').hidden = S.tSel === S.tHome;
    const rng = root.querySelector('.sk-track input'); rng.setAttribute('aria-valuetext', el.textContent);
    rng.parentNode.style.setProperty('--p', (+rng.value / (+rng.max || 1)).toFixed(4));
  }
  function syncScrub() { const rng = root.querySelector('.sk-track input'); if (!rng) return; rng.value = Math.max(0, Math.round((S.tSel - S.t0) / MIN)); paintClock(); }
  function ticks() {
    const el = root.querySelector('.sk-ticks'), span = S.tEnd - S.t0; if (!el) return;
    el.innerHTML = S.items.filter(i => !i.minor && i.t > S.t0 && i.t < S.tEnd).map(i => `<i class="${i.kind}" style="left:${((i.t - S.t0) / span * 100).toFixed(2)}%"></i>`).join('');
  }
  function row(i, now) {
    const live = i.t <= now && i.tEnd >= now, when = live ? 'Now' : T(i.t);
    return `<button type="button" class="sk-row${S.sel === i.key ? ' is-sel' : ''}" data-key="${esc(i.key)}"><span class="sk-ri sk-ri--${i.kind}" ${i.color ? `style="--c:${i.color}"` : ''}>${I(ICON[i.kind] || 'target')}</span><span class="sk-rt"><b>${esc(i.name)}</b><span>${esc(i.where)}</span><em>${esc(i.bright)}${i.approx ? ' · time approximate' : ''}</em></span><time>${esc(when)}${!live && dnum(i.t) !== dnum(S.t0) ? '<small>tomorrow</small>' : live && i.kind !== 'planet' && i.kind !== 'moon' && i.kind !== 'shower' ? `<small>until ${T(i.tEnd)}</small>` : ''}</time></button>`;
  }
  function lists() {
    if (!root || !S.data) return; const d = S.data, now = S.history ? S.t0 : Math.max(S.t0, S.live ? Date.now() : S.t0);
    const next = S.items.filter(i => !i.minor && i.tEnd >= now), minor = S.items.filter(i => i.minor && i.tEnd >= now);
    const q = n => root.querySelector(`[data-list="${n}"]`);
    q('next').innerHTML = `<h3>${S.history ? 'In the sky that night' : 'Up next'}</h3>` + (next.length ? next.map(i => row(i, now)).join('') : `<p class="sk-empty">${d.polar === 'day' ? 'Nothing can be picked out while the Sun is up.' : 'Nothing bright is due before sunrise. The fainter satellites are listed below.'}</p>`);
    const bodies = [d.moon].concat(d.planets);
    q('night').innerHTML = `<h3>${S.history ? 'Rise and set' : 'Up all night'}</h3><div class="sk-table" role="table" aria-label="Rise and set times"><div role="row" class="h"><span role="columnheader">Object</span><span role="columnheader">Rises</span><span role="columnheader">Sets</span></div>` +
      bodies.map(b => `<button type="button" role="row" class="sk-trow" data-card="${b.id}"><span role="cell"><i style="--c:${COLOR[b.id]}"></i>${esc(b.name)}<small>${b.up ? `Up now, ${heightWord(b.alt)} in the ${b.dir}` : 'Below the horizon now'}</small></span><span role="cell">${b.rise ? T(b.rise) : 'none'}</span><span role="cell">${b.set ? T(b.set) : 'none'}</span></button>`).join('') + `</div>`;
    q('minor').innerHTML = S.history || !minor.length ? '' : `<details><summary><span>Other satellites tonight</span><b>${minor.length}</b></summary><p class="sk-fine">Spent rocket stages and large satellites that reach naked-eye brightness on a good pass. Only passes that climb at least 40 degrees are listed.</p>${minor.map(i => row(i, now)).join('')}</details>`;
  }
  function foot() {
    const d = S.data.data, el = root.querySelector('.sk-foot'); let line = '';
    if (S.history) line = 'The Sun, Moon and planets can be calculated for any date. Satellites cannot.';
    else if (!d.fetched) line = 'Satellite data could not be loaded. Planets, the Moon and meteor showers are calculated on your iPhone and are not affected.';
    else { const f = new Date(d.fetched), when = `${f.getUTCDate()} ${f.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}, ${String(f.getUTCHours()).padStart(2, '0')}:${String(f.getUTCMinutes()).padStart(2, '0')} UTC`;
      line = d.hidden ? `Satellite passes are hidden because the orbit data is ${Math.round(d.ageDays)} days old (from ${when}). Planets, the Moon and meteor showers are calculated on your iPhone and are not affected.` : d.approximate ? `Orbit data from ${when}. Satellite times are approximate: the data is ${Math.round(d.ageDays)} days old.` : `Orbit data from ${when}.`; }
    el.innerHTML = `<p class="sk-fresh${d && (d.hidden || d.approximate || !d.fetched) && !S.history ? ' is-warn' : ''}">${esc(line)}</p><p class="sk-honest">This shows what is in the sky. It cannot tell you what you saw, and it does not know about clouds.</p>
      <div class="sk-links"><button type="button" data-act="sources">How this is calculated</button>${S.history ? '' : `<button type="button" data-act="place">Change place</button><button type="button" data-act="forget">Forget my location</button>`}</div>`;
  }

  // ---------- the chart ----------
  let cv = null, cx = null, R = 0, W = 0, dpr = 1, arcT = 0;
  function sizeCanvas() {
    cv = root.querySelector('.sk-dome canvas'); if (!cv) return;
    const w = Math.min(cv.parentNode.clientWidth, 460); dpr = Math.min(window.devicePixelRatio || 1, 3);
    W = w; cv.style.width = cv.style.height = w + 'px'; cv.width = cv.height = Math.round(w * dpr); cx = cv.getContext('2d'); R = w / 2 - 20;
  }
  const queueDraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  function trackAt(arr, t, pair) {
    const tr = S.data.track, f = Math.max(0, Math.min(tr.n - 1, (t - tr.t0) / tr.step)), i = Math.min(tr.n - 2, Math.floor(f)), u = f - i;
    if (!pair) return arr[i] + (arr[i + 1] - arr[i]) * u;
    const a0 = arr[2 * i], z0 = arr[2 * i + 1], a1 = arr[2 * i + 2], z1 = arr[2 * i + 3]; let dz = z1 - z0; if (dz > 180) dz -= 360; if (dz < -180) dz += 360;
    return [a0 + (a1 - a0) * u, (z0 + dz * u + 360) % 360];
  }
  const sunAltAt = t => trackAt(S.data.track.sun, t);
  /* zenith at the centre, horizon at the rim, north up, east on the left (the sky seen from below) */
  const xy = (alt, az) => { const r = (90 - alt) / 90 * R, a = az * D2R; return [W / 2 - r * Math.sin(a), W / 2 - r * Math.cos(a)]; };
  function passPos(p, t) {
    const a = p.path, s = (t - Date.parse(p.start)) / 1000; if (s < 0 || s > a[a.length - 3]) return null;
    for (let i = 0; i + 3 < a.length; i += 3) if (s <= a[i + 3]) { const u = (s - a[i]) / Math.max(1, a[i + 3] - a[i]); let dz = a[i + 5] - a[i + 2]; if (dz > 180) dz -= 360; if (dz < -180) dz += 360; return [a[i + 1] + (a[i + 4] - a[i + 1]) * u, a[i + 2] + dz * u]; }
    return [a[a.length - 2], a[a.length - 1]];
  }
  function draw() {
    if (!root || !cx || !S || !S.data) return;
    const t = S.tSel, d = S.data, c = cx, mid = W / 2, sa = sunAltAt(t);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, W);
    // the field: night navy, lifting toward slate as the Sun nears the horizon
    const k = Math.max(0, Math.min(1, (sa + 12) / 14)), mix = (a, b) => Math.round(a + (b - a) * k);
    const g = c.createRadialGradient(mid, mid, 0, mid, mid, R);
    g.addColorStop(0, `rgb(${mix(9, 44)},${mix(13, 66)},${mix(34, 112)})`); g.addColorStop(1, `rgb(${mix(5, 62)},${mix(8, 86)},${mix(22, 130)})`);
    c.beginPath(); c.arc(mid, mid, R, 0, 7); c.fillStyle = g; c.fill();
    c.save(); c.beginPath(); c.arc(mid, mid, R, 0, 7); c.clip();
    // stars: static points, no twinkle; they fade as the sky brightens
    const sAlpha = Math.max(0, Math.min(1, (-sa - 3) / 7));
    if (sAlpha > 0 && stars && stars.length) {
      const lat = S.place.lat * D2R, sl = Math.sin(lat), cl = Math.cos(lat), jd = t / DAY + 2440587.5, lst = (280.46061837 + 360.98564736629 * (jd - 2451545) + S.place.lon) * D2R;
      for (const s of stars) {
        const ha = lst - s.ra * D2R, sinAlt = s.sd * sl + s.cd * cl * Math.cos(ha); if (sinAlt <= 0.01) continue;
        const alt = Math.asin(sinAlt) / D2R, az = Math.atan2(-s.cd * Math.sin(ha), s.sd * cl - s.cd * sl * Math.cos(ha)) / D2R, p = xy(alt, az);
        c.globalAlpha = sAlpha * (s.m < 1 ? .95 : s.m < 2.5 ? .7 : .42); c.fillStyle = '#dfe5ff';
        c.beginPath(); c.arc(p[0], p[1], s.m < 0.5 ? 1.7 : s.m < 1.6 ? 1.3 : s.m < 3 ? .95 : .65, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
    }
    // altitude rings
    c.strokeStyle = 'rgba(160,176,255,.13)'; c.lineWidth = 1;
    for (const a of [30, 60]) { c.beginPath(); c.arc(mid, mid, (90 - a) / 90 * R, 0, 7); c.stroke(); }
    // satellite arcs: stations and trains for the whole night; the fainter ones only while they are up or chosen
    const sel = S.sel, font = "600 11px 'Space Grotesk',ui-sans-serif,system-ui,sans-serif";
    for (const i of S.items) {
      if (!i.pass) continue; const on = t >= i.t && t <= i.tEnd, chosen = sel === i.key;
      if (i.minor && !chosen) continue; /* the fainter satellites are drawn only when chosen from the list: an unlabelled line explains nothing */
      const a = i.pass.path, n = a.length / 3, upto = chosen && arcT < 1 ? Math.max(2, Math.ceil(n * arcT)) : n;
      c.beginPath(); for (let j = 0; j < upto; j++) { const p = xy(a[3 * j + 1], a[3 * j + 2]); j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
      c.strokeStyle = chosen ? '#ffffff' : i.minor ? 'rgba(190,200,255,.5)' : 'rgba(147,165,255,.9)'; c.lineWidth = chosen ? 2.2 : i.minor ? 1 : 1.5; c.setLineDash(i.kind === 'train' ? [5, 4] : []); c.stroke(); c.setLineDash([]);
      if (upto === n && n > 2) { // arrowhead at the end, time at the peak
        const e = xy(a[3 * n - 2], a[3 * n - 1]), b = xy(a[3 * n - 5], a[3 * n - 4]), ang = Math.atan2(e[1] - b[1], e[0] - b[0]);
        c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[0] - 7 * Math.cos(ang - .45), e[1] - 7 * Math.sin(ang - .45)); c.moveTo(e[0], e[1]); c.lineTo(e[0] - 7 * Math.cos(ang + .45), e[1] - 7 * Math.sin(ang + .45)); c.stroke();
        if (!i.minor || chosen) { const pk = xy(i.pass.peakAlt, i.pass.peakAz); label(c, T(i.tPeak), pk[0], pk[1] - 7, font, chosen ? '#fff' : 'rgba(205,214,255,.92)'); }
      }
      if (on) { const q = passPos(i.pass, t); if (q) { const p = xy(q[0], q[1]); c.beginPath(); c.arc(p[0], p[1], 3.4, 0, 7); c.fillStyle = '#fff'; c.fill(); } }
    }
    // meteor shower radiant: a small cross, only in darkness
    for (const i of S.items) if (i.shower && sAlpha > .4 && t >= i.t && t <= i.tEnd) { /* the radiant moves with the stars */
      const s = i.shower, lat = S.place.lat * D2R, jd = t / DAY + 2440587.5, lst = (280.46061837 + 360.98564736629 * (jd - 2451545) + S.place.lon) * D2R, ra = radiant(s.id);
      if (!ra) continue; const ha = lst - ra[0] * D2R, sd = Math.sin(ra[1] * D2R), cd = Math.cos(ra[1] * D2R), sinAlt = sd * Math.sin(lat) + cd * Math.cos(lat) * Math.cos(ha); if (sinAlt <= 0) continue;
      const p = xy(Math.asin(sinAlt) / D2R, Math.atan2(-cd * Math.sin(ha), sd * Math.cos(lat) - cd * Math.sin(lat) * Math.cos(ha)) / D2R);
      c.strokeStyle = 'rgba(205,214,255,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0] - 5, p[1]); c.lineTo(p[0] + 5, p[1]); c.moveTo(p[0], p[1] - 5); c.lineTo(p[0], p[1] + 5); c.stroke(); label(c, s.name, p[0], p[1] + 16, font, 'rgba(205,214,255,.85)');
    }
    // the Sun (when up), the Moon and the planets
    const tr = d.track;
    if (sa > 0) { /* daylight: the Sun, and the Moon if it is up; planets cannot be picked out and are not drawn */
      const i = Math.max(0, Math.min(tr.n - 1, Math.round((t - tr.t0) / tr.step))), p = xy(sa, tr.sunAz[i]);
      c.beginPath(); c.arc(p[0], p[1], 7, 0, 7); c.fillStyle = '#fff6da'; c.fill(); label(c, 'Sun', p[0], p[1] - 12, font, '#eef1ff');
    }
    for (const id of ['saturn', 'jupiter', 'mars', 'mercury', 'venus', 'moon']) {
      if (sa > 0 && id !== 'moon') continue;
      const q = trackAt(tr.bodies[id], t, true); if (q[0] <= 0) continue;
      const p = xy(q[0], q[1]), r = id === 'moon' ? 5.5 : id === 'venus' ? 4 : id === 'jupiter' ? 3.6 : 3;
      c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fillStyle = COLOR[id]; c.fill();
      if (sel === id) { c.beginPath(); c.arc(p[0], p[1], r + 5, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); }
      label(c, id === 'moon' ? 'Moon' : id[0].toUpperCase() + id.slice(1), p[0], p[1] - r - 5, font, '#eef1ff');
    }
    c.restore(); flushLabels(c);
    // rim and compass letters
    c.beginPath(); c.arc(mid, mid, R, 0, 7); c.strokeStyle = 'rgba(147,165,255,.55)'; c.lineWidth = 1; c.stroke();
    c.font = "700 12px 'Oxanium','Space Grotesk',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c8d1ff';
    c.fillText('N', mid, mid - R - 10); c.fillText('S', mid, mid + R + 11); c.fillText('E', mid - R - 11, mid); c.fillText('W', mid + R + 11, mid);
  }
  let LQ = [];
  const label = (c, text, x, y, font, color) => LQ.push([text, x, y, font, color]);
  function flushLabels(c) {
    const done = [];
    for (const [text, x0, y0, font, color] of LQ) { c.font = font; const w = c.measureText(text).width / 2 + 3; let x = Math.max(w + 1, Math.min(W - w - 1, x0)), y = Math.max(13, y0);
      for (let k = 0; k < 3 && done.some(d => Math.abs(d[0] - x) < d[2] + w && Math.abs(d[1] - y) < 13); k++) y += k === 0 ? 26 : 13;
      done.push([x, y, w]); paintLabel(c, text, x, y, font, color); }
    LQ = [];
  }
  function paintLabel(c, text, x, y, font, color) {
    c.font = font; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.lineWidth = 3; c.strokeStyle = 'rgba(5,8,22,.85)'; c.strokeText(text, x, y); c.fillStyle = color; c.fillText(text, x, y);
  }
  const RADIANT = { quadrantids: [229.5, 49.5], lyrids: [271, 34], 'eta-aquariids': [338, -1], 'southern-delta-aquariids': [340, -16.4], perseids: [48, 57.6], orionids: [95, 15.5], leonids: [152, 21.6], geminids: [112, 32.2], ursids: [217, 74.8] };
  const radiant = id => RADIANT[id];

  /* choosing an event: the chart moves to that moment with a 200 ms fade, and its arc is drawn once over 400 ms */
  function select(key) {
    const i = S.items.find(x => x.key === key); if (!i) return;
    S.sel = i.key; S.live = false; S.tSel = Math.max(S.t0, Math.min(S.tEnd, i.pass ? i.tPeak : Math.max(i.t, Math.min(S.tSel, i.tEnd))));
    if (i.pass && (i.tPeak > S.tEnd)) S.tSel = S.tEnd;
    syncScrub(); lists();
    if (reduce() || !cv) { arcT = 1; draw(); return; }
    cv.classList.remove('fade'); void cv.offsetWidth; cv.classList.add('fade');
    if (!i.pass) { arcT = 1; draw(); return; }
    const t0 = performance.now(); arcT = 0; cancelAnimationFrame(raf);
    const step = now => { if (!root) return; arcT = Math.min(1, (now - t0) / 400); draw(); if (arcT < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }

  // ---------- sheets ----------
  function sheet(html, label) {
    const s = root.querySelector('.sk-sheet'), v = root.querySelector('.sk-veil');
    s.querySelector('.sk-sheet-in').innerHTML = html; s.setAttribute('aria-label', label || 'Details'); s.hidden = v.hidden = false; s.scrollTop = 0; s.querySelector('.sk-sheet-in').scrollTop = 0;
    requestAnimationFrame(() => { s.classList.add('on'); v.classList.add('on'); });
    S.sheetFocus = document.activeElement; later(() => { const h = s.querySelector('h2,input'); h && h.focus({ preventScroll: true }); }, 80);
  }
  function closeSheet() {
    if (!root) return; const s = root.querySelector('.sk-sheet'), v = root.querySelector('.sk-veil'); if (s.hidden) return;
    s.classList.remove('on'); v.classList.remove('on'); later(() => { if (root) { s.hidden = v.hidden = true; s.querySelector('.sk-sheet-in').innerHTML = ''; } }, 200);
    try { S.sheetFocus && S.sheetFocus.focus({ preventScroll: true }); } catch {}
  }
  function card(id, item) {
    const C = (window.PSSkyCards || {})[id]; if (!C) return;
    const d = S.data, b = !d ? null : id === 'moon' ? d.moon : d.planets.find(p => p.id === id);
    let tonight = '';
    if (item) tonight = `<p>${esc(item.where)}</p><p class="sk-fine">${esc(item.bright)}${item.pass ? ` · ${T(item.t)} to ${T(item.tEnd)}` : ''}${item.approx ? ' · time approximate' : ''}</p>${item.note ? `<p>${esc(item.note)} <a class="sk-inl" href="${esc(item.noteSrc)}" target="_blank" rel="noopener noreferrer">International Meteor Organization${I('ext')}</a></p>` : ''}`;
    else if (b) tonight = `<p>${b.visible ? `In a dark sky from about ${T(b.visibleFrom)} to ${T(b.visibleTo)}. Highest around ${T(b.bestAt)}, ${heightWord(b.bestAlt)} in the ${b.bestDir}.` : `${b.name === 'The Moon' ? 'The Moon is' : b.name + ' is'} not well placed in a dark sky in the next 24 hours.`}</p><p class="sk-fine">Rises ${b.rise ? T(b.rise) : 'not in the next 24 hours'} · Sets ${b.set ? T(b.set) : 'not in the next 24 hours'}</p>`;
    const why = (C.why || []).map(w => `<li>${esc(w.t)} ${src(w)}</li>`).join('');
    const seen = new Set((C.files || []).map(f => f.deck + ':' + f.id)), more = ((links && links.objects[id]) || []).filter(f => !seen.has(f.deck + ':' + f.id)).slice(0, Math.max(0, 8 - seen.size)).map(f => ({ deck: f.deck, id: f.id, title: f.title + (f.year ? ', ' + f.year : ''), why: '\u201c' + f.quote + '\u201d' }));
    const files = (C.files || []).concat(more).map(f => `<button type="button" class="sk-file" data-go="${esc(f.deck)}:${esc(f.id)}"><b>${esc(f.title)}</b><span>${esc(f.why)}</span></button>`).join('');
    sheet(`<small class="sk-eyebrow">${esc(C.kind)}</small><h2 tabindex="-1">${esc(C.name)}</h2><p class="sk-lede">${esc(C.what)}</p>
      ${tonight ? `<h3>${S.history ? 'That night' : 'Tonight'}</h3>${tonight}` : ''}
      ${why ? `<h3>Why this gets reported as a UFO</h3><ul class="sk-why">${why}</ul>` : ''}
      ${files ? `<h3>Connected files</h3><p class="sk-fine">Records in the app whose own text names this object among the explanations.</p><div class="sk-files">${files}</div>` : ''}
      <p class="sk-honest">This shows what was in the sky. It cannot tell you what you saw.</p>`, C.name);
  }
  const src = w => w.url ? `<a href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">${esc(w.src)}${I('ext')}</a>` : w.src ? `<span class="sk-src">${esc(w.src)}</span>` : '';
  function sources() {
    const d = S.data && S.data.data || {};
    sheet(`<small class="sk-eyebrow">SOURCES AND METHOD</small><h2 tabindex="-1">How this is calculated</h2>
      <p class="sk-lede">Every position and time on this screen is worked out on your iPhone from public data. Nothing about you is sent anywhere to do it.</p>
      <h3>The Sun, the Moon and the planets</h3><p>Positions, rise and set times and the Moon's phase come from Astronomy Engine, an open source library by Don Cross (MIT licence). They need no network and work for any date. In our checks they agree with the U.S. Naval Observatory and NASA JPL Horizons to within two minutes.</p>
      <h3>The space stations and satellites</h3><p>Orbits come from CelesTrak (celestrak.org), which republishes U.S. Space Force catalogue data. The app reads one small file from our site, the same file for everyone, and predicts each pass with satellite.js (MIT licence). A pass is listed only when the sky is dark where you are, the satellite is in sunlight, and it climbs at least 10 degrees. ${d.fetched ? `The file on this iPhone holds ${P.dataInfo() ? P.dataInfo().count : 'the'} objects.` : ''}</p>
      <p>Brightness is given as an estimate for the two space stations and in plain words for everything else. Orbit data ages: after three days the times are marked approximate, and after seven the passes are hidden.</p>
      <h3>Starlink trains</h3><p>A train is found from the data itself: satellites from one launch that still share an orbit and fly close together. Older Starlinks have spread out and are not listed one by one.</p>
      <h3>Meteor showers</h3><p>Dates, rates and directions are from the International Meteor Organization's calendar (imo.net). The hourly rate is the most a watcher could count under a perfect dark sky; most people see fewer.</p>
      <h3>The star field</h3><p>The ${stars ? stars.length : 518} background stars are from the Yale Bright Star Catalogue (public domain), magnitude 4 and brighter. They are there for orientation only.</p>
      <h3>What it cannot know</h3><p>Clouds, haze, city lights, buildings and hills. Aircraft, drones, balloons and rocket launches are not calculated. A blank chart does not mean the sky was empty.</p>
      <h3>Your location</h3><p>${S.history ? 'This view uses the place recorded in the case file, not your location.' : `Your place is stored only on this iPhone, rounded to a tenth of a degree (about 11 km): ${esc(placeName(S.place))}. It is never sent to us. "Forget my location" removes it.`}</p>
      <p class="sk-fine">${esc(P.CREDITS)}</p>`, 'How this is calculated');
  }
  async function placeSheet() {
    sheet(`<small class="sk-eyebrow">PLACE</small><h2 tabindex="-1">Where are you watching from?</h2>
      <div class="sk-actions sk-actions--row"><button type="button" class="sk-btn sk-btn--key" data-act="locate">Use my location</button></div>
      <label class="sk-field"><span>Search for a city</span><input type="search" class="sk-q" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="City or town" enterkeyhint="search"></label>
      <div class="sk-results" role="listbox" aria-label="Cities"></div>
      <details class="sk-manual"><summary><span>Enter latitude and longitude</span></summary><div class="sk-ll"><label class="sk-field"><span>Latitude (south is negative)</span><input inputmode="decimal" class="sk-lat" placeholder="51.5"></label><label class="sk-field"><span>Longitude (west is negative)</span><input inputmode="decimal" class="sk-lon" placeholder="-0.1"></label><button type="button" class="sk-btn" data-act="manual">Use this position</button></div><p class="sk-note" hidden role="status"></p></details>
      <p class="sk-fine">The city list is stored in the app (Natural Earth, public domain). Searching it sends nothing anywhere.</p>`, 'Choose a place');
    const q = root.querySelector('.sk-q'), out = root.querySelector('.sk-results');
    if (!places) { try { places = (await (await fetch(BASE + 'places.json' + (VER ? '?v=' + VER : ''))).json()).places.map(p => ({ n: p[0], c: p[1], lat: p[2], lon: p[3], k: norm(p[0] + ' ' + (p[4] || '') + ' ' + p[1]) })); } catch { places = []; } }
    if (!root || !q.isConnected) return;
    const show = () => { const s = norm(q.value.trim()); if (s.length < 2) { out.innerHTML = ''; return; } const hit = []; for (const p of places) { const at = p.k.indexOf(s); if (at === 0 || (at > 0 && p.k[at - 1] === ' ')) { hit.push([at === 0 ? 0 : 1, p]); if (hit.length > 60) break; } } hit.sort((a, b) => a[0] - b[0]);
      out.innerHTML = hit.slice(0, 12).map(([, p]) => `<button type="button" role="option" class="sk-res" data-lat="${p.lat}" data-lon="${p.lon}" data-name="${esc(p.n + ', ' + p.c)}"><b>${esc(p.n)}</b><span>${esc(p.c)}</span></button>`).join('') || `<p class="sk-empty">No city by that name in the list. You can enter a latitude and longitude instead.</p>`; };
    q.addEventListener('input', show);
  }
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // ---------- input ----------
  function onClick(e) {
    const t = e.target.closest('[data-act],[data-key],[data-card],[data-go],.sk-res,.sk-veil'); if (!t || !root) return;
    if (t.classList.contains('sk-veil')) return closeSheet();
    if (t.classList.contains('sk-res')) { P.setPlace({ lat: +t.dataset.lat, lon: +t.dataset.lon, name: t.dataset.name, source: 'city' }); closeSheet(); return load(); }
    if (t.dataset.key) { const i = S.items.find(x => x.key === t.dataset.key); select(t.dataset.key); return i && card(i.card, i); }
    if (t.dataset.card) { S.sel = t.dataset.card; draw(); return card(t.dataset.card, S.items.find(x => x.key === t.dataset.card)); }
    if (t.dataset.go) { const [deck, id] = t.dataset.go.split(':'); const go = () => { if (window.PSNext && window.PSNext.open) window.PSNext.open(deck, id); else if (window.PSNav) window.PSNav.go(deck, id); }; close({ instant: true }); return setTimeout(go, 30); }
    const a = t.dataset.act;
    if (a === 'close') return !S.history && !S.over && window.history.state && window.history.state.psDeck === 'sky' ? history.back() : close();
    if (a === 'sheet-close') return closeSheet();
    if (a === 'place') return placeSheet();
    if (a === 'locate') { closeSheet(); return locate(t.closest('.sk-intro') ? t : null); }
    if (a === 'retry') return load();
    if (a === 'sources') return sources();
    if (a === 'now') { S.tSel = S.tHome; S.live = true; S.sel = null; syncScrub(); lists(); return draw(); }
    if (a === 'forget') { P.forget(); S.data = null; return intro('Your location has been removed from this iPhone.'); }
    if (a === 'manual') { const la = parseFloat(root.querySelector('.sk-lat').value.replace(',', '.')), lo = parseFloat(root.querySelector('.sk-lon').value.replace(',', '.')), n = root.querySelector('.sk-manual .sk-note');
      if (!isFinite(la) || !isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) { n.hidden = false; n.textContent = 'Latitude runs from -90 to 90 and longitude from -180 to 180.'; return; }
      P.setPlace({ lat: la, lon: lo, name: '', source: 'manual' }); closeSheet(); return load(); }
  }

  window.PSSkyDeck = { open, close, isOpen: () => !!root };
})();
