/* PROJECT SIGNAL — OTHER EARTHS deck. Ten real habitable-zone rocky worlds as live WebGL scientific visualizations.
   Phase B: shell, orbit view (spin / pinch / tap a region), Stand-here toggle, interstellar jump with light-year counter,
   permanent visualization label, scenario toggles, habitability dials with uncertainty bars, profile (facts vs estimates) and sources.
   Data: other-earths-data.js (NASA Exoplanet Archive + PHL HWC; see OE-SOURCES.md). Renderer: other-earths-gl.js. */
(() => {
  'use strict';
  const D = window.OEData, W = D.worlds, N = W.length;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const H5 = document.documentElement;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const fx = (v, d = 2) => v == null || !isFinite(v) ? '—' : (+v).toFixed(d).replace(/\.?0+$/, m => m.includes('.') ? '' : m);
  const num = v => Math.round(v).toLocaleString('en-US');
  const SVG = (p, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IC = {
    x: SVG('<path d="M6 6l12 12M18 6L6 18"/>'),
    prev: SVG('<path d="M15 5l-7 7 7 7"/>'), next: SVG('<path d="M9 5l7 7-7 7"/>'),
    orbit: SVG('<circle cx="12" cy="12" r="4.5"/><ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-20 12 12)"/>'),
    stand: SVG('<path d="M3 19h18"/><path d="M5 19c2-4 4.5-6 7-6s5 2 7 6"/><circle cx="17" cy="6" r="2"/>'),
    dial: SVG('<path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l4-5"/>'),
    file: SVG('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>'),
    ext: SVG('<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>'),
    flask: SVG('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>'),
  };
  const xyz = w => { const r = Math.PI / 180, cd = Math.cos(w.dec * r); return [w.ly * cd * Math.cos(w.ra * r), w.ly * cd * Math.sin(w.ra * r), w.ly * Math.sin(w.dec * r)]; };
  const between = (a, b) => { const p = xyz(a), q = xyz(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  const isFact = kind => /^measured/.test(kind || '');
  const badge = f => f ? '<span class="oe-b f">Fact</span>' : '<span class="oe-b e">Estimate</span>';
  const SA = () => { const a = window.SignalAudio; return a && a.live && a.live() ? a : null; };

  let S = null; // the open deck

  /* ---------------------------------------------------------------- dials */
  const ARC = { cx: 60, cy: 58, r: 46 };
  const pt = (f, r = ARC.r) => [ARC.cx - r * Math.cos(Math.PI * f), ARC.cy - r * Math.sin(Math.PI * f)];
  const arc = (f0, f1) => { f0 = clamp(f0, 0, 1); f1 = clamp(f1, 0, 1); if (f1 - f0 < 0.002) f1 = f0 + 0.002; const a = pt(f0), b = pt(f1); return `M${a[0].toFixed(2)} ${a[1].toFixed(2)}A${ARC.r} ${ARC.r} 0 0 1 ${b[0].toFixed(2)} ${b[1].toFixed(2)}`; };
  function dial(o) {
    const f = v => (v - o.min) / (o.max - o.min); const fv = clamp(f(o.v), 0, 1);
    let band = '';
    if (o.err && o.err[0] != null && o.err[1] != null) band = `<path class="oe-arc-err" d="${arc(f(o.v + o.err[0]), f(o.v + o.err[1]))}"><title>Uncertainty range</title></path>`;
    let earth = '';
    if (o.earth != null) { const fe = clamp(f(o.earth), 0, 1), a = pt(fe, 38), b = pt(fe, 55), t = pt(fe, 64); earth = `<line class="oe-arc-earth" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/><text class="oe-arc-earth-t" x="${t[0].toFixed(1)}" y="${(t[1] + 2).toFixed(1)}" text-anchor="middle">EARTH</text>`; }
    const p = pt(fv), c = [ARC.cx, ARC.cy];
    return `<div class="oe-dial${o.wide ? ' oe-dial-wide' : ''}" role="img" aria-label="${esc(o.name)}: ${esc(o.say)}">
      <svg viewBox="0 -8 120 72"><path class="oe-arc-bg" d="${arc(0, 1)}"/>${band}<path class="oe-arc-val" d="${arc(0, fv)}"/>${earth}
      <line x1="${c[0]}" y1="${c[1]}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/><circle class="oe-needle" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.2"/><circle cx="${c[0]}" cy="${c[1]}" r="2.6" fill="#fff"/></svg>
      <span class="v">${o.txt}${o.unit ? `<small>${o.unit}</small>` : ''}</span><span class="n">${esc(o.name)}</span>${badge(o.fact)}<span class="s">${esc(o.s)}</span></div>`;
  }
  function dials(w) {
    const mMax = Math.max(3, Math.ceil((w.M || 1) + 1));
    const errAbs = (e) => e && e[0] != null ? e : null;
    const teqC = w.Teq - 273.15;
    const L = [
      dial({ name: 'Size', v: w.R, min: 0, max: 2, earth: 1, err: errAbs(w.Rerr), txt: fx(w.R), unit: '× Earth', fact: isFact(w.Rkind), s: isFact(w.Rkind) ? 'Measured from the transit depth.' : 'Not measured — inferred from the mass with a rocky model.', say: `${fx(w.R)} times Earth's radius` }),
      dial({ name: 'Mass', v: w.M, min: 0, max: mMax, earth: 1, err: errAbs(w.Merr), txt: (/minimum/.test(w.Mkind) ? '≥ ' : '') + fx(w.M), unit: '× Earth', fact: isFact(w.Mkind) || /minimum/.test(w.Mkind), s: /minimum/.test(w.Mkind) ? 'A minimum: the tilt of the orbit is unknown.' : isFact(w.Mkind) ? 'Measured from the star’s wobble or transit timing.' : 'Not measured — estimated from the size.', say: `${fx(w.M)} Earth masses` }),
      dial({ name: 'Starlight', v: w.S, min: 0, max: 2, earth: 1, err: errAbs(w.Serr), txt: fx(w.S), unit: '× Earth', fact: true, s: 'Energy arriving from its star, compared with what Earth gets from the Sun.', say: `${fx(w.S)} times the sunlight Earth receives` }),
      dial({ name: 'Temperature', v: w.Teq, min: 150, max: 350, earth: 255, err: errAbs(w.Teqerr), txt: num(w.Teq), unit: 'K', fact: false, s: `Equilibrium, about ${num(teqC)} °C — before any greenhouse warming (Earth’s is 255 K).`, say: `${num(w.Teq)} kelvin equilibrium temperature` }),
      dial({ name: 'Earth Similarity', v: w.esi, min: 0, max: 1, earth: 1, txt: fx(w.esi), unit: '/ 1', fact: false, s: 'PHL index from size and starlight. Similar numbers, not proof of a similar world.', say: `index ${fx(w.esi)} of 1` }),
      dial({ name: 'Flare risk', v: w.flare.v, min: 0, max: 1, txt: esc(w.flare.label.replace(/\s*\(estimate\)/, '')), fact: !!w.flare.src, s: w.flare.n, say: w.flare.label }),
      dial({ name: 'Atmosphere evidence', v: w.atmo.v, min: 0, max: 1, txt: esc(w.atmo.label), fact: !!w.atmo.src, s: w.atmo.n, say: w.atmo.label, wide: true }),
    ];
    return `<section class="oe-card" aria-labelledby="oe-h-dials"><h3 id="oe-h-dials">${IC.dial}Habitability dials</h3>
      <p class="lede">Needle: best value. Violet band: the measurement’s uncertainty. Blue tick: Earth.</p><div class="oe-dials">${L.join('')}</div></section>`;
  }

  /* ---------------------------------------------------------------- profile */
  function profile(w) {
    const minM = /minimum/.test(w.Mkind);
    const pm = e => e && e[0] != null ? ` <small>(${e[0] === -e[1] ? '±' + fx(Math.abs(e[1]), 3) : '+' + fx(e[1], 3) + ' / −' + fx(Math.abs(e[0]), 3)})</small>` : '';
    const rows = [
      ['Radius', `${fx(w.R)} × Earth${pm(w.Rerr)}`, isFact(w.Rkind), isFact(w.Rkind) ? '' : 'Inferred from the minimum mass assuming an Earth-like rocky interior.'],
      ['Mass', `${minM ? '≥ ' : ''}${fx(w.M, 3)} × Earth${pm(w.Merr)}`, isFact(w.Mkind) || minM, minM ? 'Radial-velocity data give only a lower limit; the true mass depends on the unknown tilt of the orbit.' : isFact(w.Mkind) ? '' : 'No mass measurement yet — estimated from the size using a mass–radius relation.'],
      ['Surface gravity', `${fx(w.g)} g`, /measured mass and radius/.test(w.gKind), /measured/.test(w.gKind) ? '' : 'Follows from the estimated values above.'],
      ['Year length', `${fx(w.P, 2)} days`, true, `Earth: 365.26 days. One year there is ${fx(365.256 / w.P, 1)} of its years.`],
      ['Distance from its star', `${fx(w.a, 4)} AU`, true, 'From the orbital period and the star’s mass. Earth: 1 AU.'],
      ['Starlight received', `${fx(w.S)} × Earth${pm(w.Serr)}`, true, ''],
      ['Equilibrium temperature', `${num(w.Teq)} K`, false, 'Assumes it reflects light like Earth and has no greenhouse effect; real surface temperature depends on an atmosphere nobody has measured yet.'],
      ['Tidally locked', esc(w.tidal.v[0].toUpperCase() + w.tidal.v.slice(1)), false, w.tidal.n],
      ['Habitable zone', w.hz === 'conservative' ? 'Conservative zone' : 'Optimistic zone', false, 'PHL Habitable Worlds Catalog classification (Kopparapu et al. limits).'],
      ['Earth Similarity Index', fx(w.esi), false, ''],
      ['Star', `${esc(w.spec || w.starKind)} · ${num(w.teff)} K`, true, esc(w.starKind[0].toUpperCase() + w.starKind.slice(1)) + '.'],
      ['Star size', `${fx(w.srad, 3)} × Sun`, true, `From the surface it would look ${fx(w.starVsSun, 1)} × as wide as the Sun looks from Earth.`],
      ['Distance from us', `${fx(w.ly, 2)} light-years`, true, 'From the star’s parallax (Gaia).'],
      ['Discovered', `${w.disc.year} · ${w.disc.how === 'rv' ? 'radial velocity' : 'transit'}`, true, esc(w.disc.tel) + '.'],
    ];
    const seen = new Set(); const src = w.src.filter(s => !seen.has(s.url) && seen.add(s.url));
    return `<section class="oe-card" aria-labelledby="oe-h-prof"><h3 id="oe-h-prof">${IC.file}Profile</h3>
      <p class="oe-key"><span>${badge(true)} measured or derived directly from measurements</span><span>${badge(false)} model-based, or not yet measured</span></p>
      <dl class="oe-rows">${rows.map(r => `<div class="oe-row"><dt>${r[0]} ${badge(r[2])}</dt><dd>${r[1]}</dd>${r[3] ? `<span class="note">${r[3]}</span>` : ''}</div>`).join('')}</dl>
      <ul class="oe-src">${src.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${IC.ext}<span>${esc(s.label)}</span></a></li>`).join('')}</ul></section>`;
  }

  /* ---------------------------------------------------------------- sheet */
  function sheet(w) {
    const sc = S.scen[w.id]; const sd = w.scen.find(s => s.id === sc) || w.scen[0];
    const kc = S.gl ? S.gl.kelvin(w.teff).map(v => Math.round(clamp(v, 0, 1) * 255)).join(',') : '255,220,180';
    return `<div class="oe-head"><small>${esc(w.starKind)} · ${esc(w.constellation)}</small><h2 id="oe-title">${esc(w.name)}</h2><p class="hook">${esc(w.hook)}</p>
      <div class="oe-chips"><span class="oe-chip" style="--c:rgb(${kc})"><i></i>${num(w.teff)} K star</span><span class="oe-chip">${fx(w.ly, 1)} light-years</span><span class="oe-chip">${w.hz === 'conservative' ? 'Conservative' : 'Optimistic'} habitable zone</span><span class="oe-chip">Found ${w.disc.year}</span></div>
      <div class="oe-dots" role="tablist" aria-label="Worlds">${W.map((x, i) => `<button type="button" role="tab" aria-label="${esc(x.name)}" aria-current="${i === S.i}" data-i="${i}"></button>`).join('')}</div>
      <span class="oe-swipe">Swipe here or on open space to jump to the next star</span></div>
      <section class="oe-card oe-scen-note" aria-live="polite"><h3>${IC.flask}Scenario: ${esc(sd.name)}</h3><p>${esc(sd.d)}</p>${w.scen.length > 1 ? `<p class="lede" style="margin:6px 0 0">Science allows more than one outcome here — switch scenarios on the render.</p>` : ''}</section>
      ${dials(w)}${profile(w)}
      <section class="oe-card" aria-labelledby="oe-h-why"><h3 id="oe-h-why">${IC.file}Why these ten</h3><ul style="margin:4px 0 0;padding-left:18px;color:var(--oe-dim);font-size:13.5px">${D.meta.criteria.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>
      <p class="oe-foot">${esc(D.meta.label)} ${esc(D.meta.data)}</p>`;
  }
  function paintSheet() {
    const w = W[S.i]; S.$sheet.innerHTML = sheet(w);
    S.$count.textContent = `${String(S.i + 1).padStart(2, '0')} / ${N}`;
    S.root.setAttribute('aria-label', 'Other Earths: ' + w.name);
    paintControls();
  }
  function paintControls() {
    const w = W[S.i];
    S.$modes.innerHTML = `<button type="button" data-m="orbit" aria-pressed="${!S.surface}">${IC.orbit}Orbit</button><button type="button" data-m="surface" aria-pressed="${S.surface}">${IC.stand}Stand here</button>`;
    S.$scen.innerHTML = w.scen.length > 1 ? w.scen.map(s => `<button type="button" data-s="${s.id}" aria-pressed="${S.scen[w.id] === s.id}">${esc(s.name)}</button>`).join('') : '';
    S.$scen.hidden = w.scen.length < 2;
  }

  /* ---------------------------------------------------------------- world + view */
  // frame the planet to ~40% of the stage's short side (radius), whatever the aspect ratio
  const ORBIT = () => { const st = S && S.$stage, w = st ? st.clientWidth : innerWidth, h = st ? st.clientHeight : innerHeight * .64; const k = 0.62 * 0.4 * Math.min(w, h) / h; return { yaw: 0.2, pitch: 0.22, dist: 1 / Math.sin(Math.atan(k)) }; };
  function applyWorld() {
    const w = W[S.i]; if (!S.gl) return;
    S.gl.setWorld(w, S.scen[w.id]);
    if (S.surface) enterSurface(); else S.gl.setView(Object.assign(ORBIT(), {}));
  }
  function enterSurface() {
    const w = W[S.i]; const locked = w.tidal.v !== 'uncertain';
    const elev = locked ? 0.07 : 0.32; S.gl.setMode('surface', { elev, az: 0 }); S.gl.setView({ yaw: 0, pitch: elev * 0.55 + 0.06 });
  }
  function setMode(surface) {
    if (!S.gl || surface === S.surface) return; S.surface = surface;
    if (surface) { S.saved = Object.assign({}, S.gl.view); enterSurface(); } else { S.gl.setMode('orbit'); S.gl.setView(S.saved || ORBIT()); }
    S.vel = [0, 0]; hideRegion(); paintControls(); S.dirty = true;
    const a = SA(); if (a) a.tone({ f: surface ? 330 : 440, to: surface ? 220 : 660, dur: 0.35, gain: 0.05, type: 'triangle', rev: 0.3 });
  }

  /* ---------------------------------------------------------------- jump */
  function jump(dir, to) {
    if (!S || S.jump) return; const ni = to != null ? to : (S.i + dir + N) % N; if (ni === S.i) return;
    const from = W[S.i], dest = W[ni], d = between(from, dest);
    const rm = RM(); S.jump = { t0: performance.now(), dur: rm ? 420 : 1600, ni, d, swapped: false, rm, col: S.gl ? S.gl.kelvin(dest.teff) : [1, .9, .8] };
    hideRegion(); hint(false);
    S.$ly.innerHTML = `<small>Interstellar jump</small><b>${rm ? fx(d, 1) : '0.0'}</b><em>light-years · ${esc(from.star)} to ${esc(dest.star)}</em>`; S.$ly.classList.add('is-on');
    if (!rm) { S.$jump.style.opacity = '1'; seedStreaks(); }
    const a = SA(); if (a && !rm) { a.noise({ f: 260, to: 3200, ft: 'lowpass', dur: 0.75, gain: 0.07, swell: true, rev: 0.4 }); a.tone({ at: 0.78, f: 180, to: 60, dur: 0.9, gain: 0.08, rev: 0.5 }); a.tone({ at: 0.8, f: 880, to: 1320, dur: 0.5, gain: 0.025, type: 'triangle', rev: 0.6 }); }
  }
  function seedStreaks() { S.parts = Array.from({ length: innerWidth < 600 ? 150 : 240 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.6 + Math.random() * 1.4, w: 0.5 + Math.random() * 1.4 })); }
  function jumpFrame(t) {
    const J = S.jump, k = clamp((t - J.t0) / J.dur, 0, 1);
    if (!J.rm) {
      const out = k < .5 ? ease(k * 2) : 1 - ease((k - .5) * 2);
      if (S.gl && !S.surface) S.gl.setView({ dist: ORBIT().dist * (1 + 9 * out * out), yaw: (S.gl.view.yaw || 0) + 0.02 * out });
      S.$ly.querySelector('b').textContent = fx(J.d * ease(clamp((k - .1) / .75, 0, 1)), 1).padEnd(1, '0');
      drawStreaks(k);
    } else S.$gl.style.opacity = String(1 - Math.sin(Math.PI * k));
    if (k >= .5 && !J.swapped) { J.swapped = true; S.i = J.ni; try { sessionStorage.setItem('ps-oe-i', String(S.i)); } catch {} applyWorld(); paintSheet(); if (!J.rm && S.gl && !S.surface) S.gl.setView({ dist: ORBIT().dist * 10, yaw: 0.2 - 0.5, pitch: 0.22 }); }
    if (k >= 1) {
      S.jump = null; S.$jump.style.opacity = '0'; S.$gl.style.opacity = ''; setTimeout(() => S && !S.jump && S.$ly.classList.remove('is-on'), J.rm ? 900 : 650);
      if (S.gl && !S.surface) S.gl.setView(ORBIT());
      S.$ly.querySelector('b').textContent = fx(J.d, 1);
    }
  }
  function drawStreaks(k) {
    const c = S.$jump, x = S.jctx; const w = c.width, h = c.height, cx = w / 2, cy = h / 2, R = Math.hypot(w, h) * .55;
    x.clearRect(0, 0, w, h); const inten = Math.sin(Math.PI * k);
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    const col = S.jump.col, mix = k < .5 ? 0.25 : 0.85; // streaks pick up the destination star's colour as you arrive
    const r = Math.round(255 * (0.75 * (1 - mix) + col[0] * mix)), g = Math.round(255 * (0.95 * (1 - mix) + col[1] * mix)), b = Math.round(255 * (1 * (1 - mix) + col[2] * mix));
    for (const p of S.parts) {
      const rr = (p.r + k * p.v * 1.8) % 1.15; const len = (0.04 + rr * 0.5) * inten * inten; const r0 = rr * R, r1 = (rr + len) * R;
      const ca = Math.cos(p.a), sa = Math.sin(p.a);
      x.strokeStyle = `rgba(${r},${g},${b},${(0.15 + 0.75 * inten * rr).toFixed(3)})`; x.lineWidth = p.w * (1 + rr * 2) * (w / 800 + .5);
      x.beginPath(); x.moveTo(cx + ca * r0, cy + sa * r0); x.lineTo(cx + ca * r1, cy + sa * r1); x.stroke();
    }
    const fl = Math.max(0, 1 - Math.abs(k - .5) * 7); if (fl > 0) { const gr = x.createRadialGradient(cx, cy, 0, cx, cy, R * .7); gr.addColorStop(0, `rgba(255,255,255,${(fl * .85).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }
    x.globalCompositeOperation = 'source-over';
  }

  /* ---------------------------------------------------------------- input */
  function hint(show) { if (!S) return; S.$hint.classList.toggle('is-gone', !show); }
  let regionT = 0;
  function showRegion(r) { clearTimeout(regionT); S.$region.innerHTML = `<b>${esc(r.name)}</b><p>${esc(r.d)}</p>`; S.$region.hidden = false; regionT = setTimeout(hideRegion, 5200); const a = SA(); if (a) a.tone({ f: 660, to: 990, dur: 0.18, gain: 0.03, type: 'sine', rev: 0.4 }); }
  function hideRegion() { if (S) S.$region.hidden = true; }
  function planetRadiusPx() { const v = S.gl.view; const H = S.$gl.clientHeight; return H * Math.tan(Math.asin(1 / Math.max(1.05, v.dist))) / 0.62; }
  function bindStage() {
    const el = S.$gl, P = new Map(); let g = null;
    const down = e => {
      if (S.jump) return; el.setPointerCapture && el.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (P.size === 2) { const [a, b] = [...P.values()]; g = { kind: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y), z0: S.gl.view.dist }; return; }
      const rc = el.getBoundingClientRect(); const dx = e.clientX - (rc.left + rc.width / 2), dy = e.clientY - (rc.top + rc.height / 2);
      const onPlanet = S.surface || Math.hypot(dx, dy) < planetRadiusPx() * 1.12;
      g = { kind: onPlanet ? 'spin' : 'swipe', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), lt: performance.now(), moved: 0 };
      S.vel = [0, 0]; S.touched = performance.now(); hint(false);
    };
    const move = e => {
      if (!P.has(e.pointerId) || !g) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (g.kind === 'pinch' && P.size === 2) { const [a, b] = [...P.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (!S.surface) S.gl.setView({ dist: clamp(g.z0 * g.d0 / Math.max(20, d), 2.1, 9) }); return; }
      const dx = e.clientX - g.x, dy = e.clientY - g.y, now = performance.now(), dt = Math.max(8, now - g.lt); g.moved += Math.abs(dx) + Math.abs(dy); g.x = e.clientX; g.y = e.clientY; g.lt = now;
      if (g.kind === 'spin') {
        const v = S.gl.view;
        if (S.surface) S.gl.setView({ yaw: v.yaw + dx * 0.0045, pitch: clamp(v.pitch + dy * 0.0045, -0.3, 1.3) });
        else { const k = 0.0065 * v.dist / 4.4; S.gl.setView({ yaw: v.yaw - dx * k, pitch: clamp(v.pitch + dy * k, -1.2, 1.2) }); S.vel = [-dx * k / dt * 16, dy * k / dt * 16]; }
      }
    };
    const up = e => {
      if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (!g) return;
      if (g.kind === 'pinch') { if (P.size === 0) g = null; return; }
      const tdx = g.x - g.x0, tdy = g.y - g.y0, dur = performance.now() - g.t0;
      if (g.moved < 8 && dur < 450 && !S.surface) { const rc = el.getBoundingClientRect(); const r = S.gl.pick((e.clientX - rc.left) / rc.width, (e.clientY - rc.top) / rc.height); if (r) showRegion(r); else hideRegion(); }
      else if (g.kind === 'swipe' && Math.abs(tdx) > 56 && Math.abs(tdx) > Math.abs(tdy) * 1.3) jump(tdx < 0 ? 1 : -1);
      g = null;
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); if (!S.surface) S.gl.setView({ dist: clamp(S.gl.view.dist * Math.exp(e.deltaY * 0.0012), 2.1, 9) }); }, { passive: false });
  }
  function bindSheetSwipe() {
    let s = null; const el = S.$sheet;
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || e.target.closest('a,button')) return; s = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });
    el.addEventListener('pointerup', e => { if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.6 && performance.now() - s.t < 700) jump(dx < 0 ? 1 : -1); s = null; }, { passive: true });
    el.addEventListener('pointercancel', () => { s = null; });
  }

  /* ---------------------------------------------------------------- loop */
  function covered() { if (innerWidth >= 900) return false; return S.root.scrollTop > S.$stage.offsetHeight - 8; }
  function frame(t) {
    if (!S) return; S.raf = requestAnimationFrame(frame);
    if (S.jump) jumpFrame(t);
    if (!S.gl || covered()) return;
    // inertia + gentle idle drift (none with reduced motion)
    if (!S.surface && !S.jump) {
      const v = S.gl.view; if (Math.abs(S.vel[0]) + Math.abs(S.vel[1]) > 1e-4) { S.gl.setView({ yaw: v.yaw + S.vel[0], pitch: clamp(v.pitch + S.vel[1], -1.2, 1.2) }); S.vel[0] *= 0.94; S.vel[1] *= 0.94; }
      else if (!S.rm && t - (S.touched || 0) > 3500) S.gl.setView({ yaw: v.yaw + 0.0009 });
    }
    // adaptive quality: hold 60 fps (and 120 Hz screens) by lowering the internal resolution when frames run long
    const dt = t - (S.lt || t); S.lt = t;
    if (dt > 0 && dt < 200) { S.ema = S.ema ? S.ema * 0.95 + dt * 0.05 : dt; S.n = (S.n || 0) + 1;
      if (S.n > 45 && S.ema > 21 && S.gl.quality > 0.5) { S.gl.quality = Math.max(0.5, S.gl.quality * 0.84); S.n = 0; S.ema = 0; }
      else if (S.n > 400 && S.ema < 11 && S.gl.quality < 1) { S.gl.quality = Math.min(1, S.gl.quality * 1.12); S.n = 0; } }
    S.gl.render(S.rm && !S.surface ? t * 0.25 : t);
  }
  const onVis = () => { if (!S) return; if (document.hidden) { cancelAnimationFrame(S.raf); S.raf = 0; } else if (!S.raf) { S.lt = 0; S.raf = requestAnimationFrame(frame); } };
  const onKey = e => {
    if (!S) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight' && !/input|textarea/i.test(e.target.tagName)) jump(1);
    else if (e.key === 'ArrowLeft' && !/input|textarea/i.test(e.target.tagName)) jump(-1);
    else if (e.key === 'Tab') { const f = [...S.root.querySelectorAll('button,a[href]')].filter(n => n.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  };

  /* ---------------------------------------------------------------- open / close */
  function open(opts = {}) {
    if (S) return;
    let i = 0; if (opts.id) i = Math.max(0, W.findIndex(w => w.id === opts.id)); else { try { i = +(sessionStorage.getItem('ps-oe-i') || 0) % N; } catch {} }
    const root = document.createElement('div'); root.className = 'oe'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="oeDialG" x1="0" x2="1"><stop offset="0" stop-color="#5fe3d4"/><stop offset=".6" stop-color="#8d74ff"/><stop offset="1" stop-color="#ff9ec0"/></linearGradient></defs></svg>
      <div class="oe-stage"><canvas class="oe-gl" aria-label="Live 3D visualization of the planet. Drag to spin, pinch to zoom, tap to identify a region." role="img"></canvas><canvas class="oe-jump" aria-hidden="true"></canvas>
        <header class="oe-top"><button type="button" class="oe-ib oe-x" aria-label="Close Other Earths">${IC.x}</button><div class="oe-brand"><small>Other Earths</small><b class="oe-count"></b></div></header>
        <div class="oe-hint">Drag the planet to spin · pinch to zoom · tap a region</div>
        <button type="button" class="oe-ib oe-nav prev" aria-label="Previous world">${IC.prev}</button><button type="button" class="oe-ib oe-nav next" aria-label="Next world">${IC.next}</button>
        <div class="oe-region" role="status" hidden></div><div class="oe-ly" aria-live="polite"></div>
        <div class="oe-ctl"><div class="oe-seg oe-modes" role="group" aria-label="View"></div><div class="oe-seg oe-scen" role="group" aria-label="Climate scenario"></div></div>
        <p class="oe-label">${esc(D.meta.label)}</p></div>
      <div class="oe-sheet"></div>`;
    document.body.appendChild(root);
    const q = s => root.querySelector(s);
    S = { root, i, scen: {}, surface: false, vel: [0, 0], rm: RM(), $stage: q('.oe-stage'), $gl: q('.oe-gl'), $jump: q('.oe-jump'), $sheet: q('.oe-sheet'), $count: q('.oe-count'), $modes: q('.oe-modes'), $scen: q('.oe-scen'), $region: q('.oe-region'), $ly: q('.oe-ly'), $hint: q('.oe-hint'), back: document.activeElement };
    W.forEach(w => S.scen[w.id] = w.scen[0].id);
    S.jctx = S.$jump.getContext('2d');
    try { S.gl = window.OEGL.create(S.$gl); } catch (e) { S.gl = null; S.$stage.insertAdjacentHTML('beforeend', '<div class="oe-nogl">This device could not start WebGL, so the live render is unavailable. Every fact and source below still works.</div>'); }
    H5.classList.add('oe-open');
    paintSheet(); applyWorld();
    const size = () => { if (!S) return; S.gl && S.gl.resize(); const d = Math.min(devicePixelRatio || 1, 1.5); S.$jump.width = Math.round(S.$stage.clientWidth * d); S.$jump.height = Math.round(S.$stage.clientHeight * d); };
    S.ro = new ResizeObserver(size); S.ro.observe(S.$stage); size();
    q('.oe-x').addEventListener('click', close);
    q('.oe-nav.prev').addEventListener('click', () => jump(-1)); q('.oe-nav.next').addEventListener('click', () => jump(1));
    S.$modes.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m === 'surface'); });
    S.$scen.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const w = W[S.i]; S.scen[w.id] = b.dataset.s; S.gl && S.gl.setScenario(b.dataset.s); paintSheet(); });
    S.$sheet.addEventListener('click', e => { const b = e.target.closest('.oe-dots [data-i]'); if (b) jump(0, +b.dataset.i); });
    if (S.gl) bindStage(); bindSheetSwipe();
    addEventListener('keydown', onKey); document.addEventListener('visibilitychange', onVis);
    setTimeout(() => hint(false), 7000);
    requestAnimationFrame(() => { root.classList.add('is-in'); q('.oe-x').focus({ preventScroll: true }); });
    S.raf = requestAnimationFrame(frame);
    const a = SA(); if (a) a.tone({ f: 220, to: 440, dur: 0.6, gain: 0.04, type: 'sine', rev: 0.5 });
  }
  function close() {
    if (!S) return; const s = S; S = null;
    cancelAnimationFrame(s.raf); s.ro && s.ro.disconnect(); clearTimeout(regionT);
    removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis);
    s.root.classList.remove('is-in'); H5.classList.remove('oe-open');
    setTimeout(() => { try { s.gl && s.gl.dispose(); } catch {} s.root.remove(); }, RM() ? 0 : 420);
    const t = document.getElementById('oe-launch'); (t || s.back) && (t || s.back).focus && (t || s.back).focus({ preventScroll: true });
  }
  window.PSOtherEarths = { open, close, get state() { return S ? { i: S.i, id: W[S.i].id, surface: S.surface, jumping: !!S.jump, quality: S.gl && S.gl.quality } : null; } };
})();
