/* PROJECT SIGNAL — GLOBAL ATLAS (lazy). The U.S. map pulls back into space and becomes an explorable Earth.
 * Canvas 2D orthographic globe on the same Natural Earth geometry as the Atlas opening (PSGeo): emerald coastlines,
 * atmosphere rim, the real-time day/night terminator (NOAA sun, shared with atlas-sky), emerald city lights on the
 * night side, drifting cloud haze, and encounter hubs across every continent. Coastlines only — no borders drawn.
 * Renders only while something moves; idle drift runs at a reduced rate and stops when hidden. */
(() => {
  'use strict';
  const G = window.PSGeo, IX = window.PSWorldIndex; if (!G || !IX || !IX.rows) return;
  const D2R = Math.PI / 180, RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const unit = (lon, lat) => { const l = lon * D2R, p = lat * D2R, c = Math.cos(p); return [c * Math.sin(l), Math.sin(p), c * Math.cos(l)]; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const MOTIF = Object.fromEntries(((window.__PSMotifData && window.__PSMotifData.taxonomy) || []).map(t => [t.id, t.label]));
  const STATUS_C = { 'Official record / proceeding': '#9fd3ff', 'Reported event · explanation disputed': '#c496ff', 'Conventional explanation documented': '#7dffc8', 'Allegation · not independently verified': '#ff9b7a', 'Widely regarded as hoax or unreliable': '#8b949c' };
  // One compact row per record (data/world/index.json, built by tools/world/build.mjs). Full dossiers load per region on demand.
  const CASES = IX.rows.map(r => ({ id: r[0], lat: r[1], lon: r[2], y: r[3], status: IX.status[r[4]], region: IX.regions[r[5]], tags: r[6], title: r[7], hist: !!(r[8] & 1), hoax: !!(r[8] & 2), u: unit(r[2], r[1]) }));
  const BYID = new Map(CASES.map(c => [c.id, c])), REG = {}, VQ = window.__worldV ? '?v=' + window.__worldV : '';
  const region = rg => REG[rg] || (REG[rg] = fetch(`data/world/region-${rg}.json${VQ}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => j.records).catch(e => { delete REG[rg]; throw e; }));
  const full = k => region(k.region).then(m => ({ ...k, ...(m[k.id] || {}) }));
  const US = { id: 'us', lat: 39, lon: -98, u: unit(-98, 39) };
  const REGIONS = [['AMERICAS', -75, 10, 1.25], ['EUROPE', 12, 50, 2.1], ['AFRICA · MIDDLE EAST', 30, 10, 1.4], ['ASIA · PACIFIC', 125, 5, 1.2]];

  /* ---------------------------------------------------------------- geometry (prepared once) */
  let land = null, meta = null, metaLo = null, places = null, stars = null, haze = null, shade = null, sctx = null, simg = null, grat = null;
  function ringMeta(rs) { return rs.map(r => { const n = r.length / 2, u = new Float32Array(3 * n); let x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { const v = unit(r[2 * i], r[2 * i + 1]); u.set(v, 3 * i); x += v[0]; y += v[1]; z += v[2]; } const m = Math.hypot(x, y, z) || 1, c = [x / m, y / m, z / m]; let mn = 1; for (let i = 0; i < n; i++) mn = Math.min(mn, u[3 * i] * c[0] + u[3 * i + 1] * c[1] + u[3 * i + 2] * c[2]); return { n, u, c, mn }; }); }
  function prep() {
    if (land) return;
    land = G.land(); meta = ringMeta(land); metaLo = ringMeta(land.map(r => { if (r.length < 80) return r; const o = []; for (let i = 0; i < r.length; i += 4) o.push(r[i], r[i + 1]); return o; })); places = (G.places() || []).map(p => ({ u: unit(p[0], p[1]), r: p[2] || 1 }));
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
    stars = Array.from({ length: 260 }, () => ({ x: rnd(), y: rnd(), s: rnd() < .08 ? 1.4 : .35 + rnd() * .7, a: .25 + rnd() * .6 }));
    grat = []; for (let lon = -180; lon < 180; lon += 30) { const r = []; for (let lat = -80; lat <= 80; lat += 4) r.push(unit(lon, lat)); grat.push(r); } for (let lat = -60; lat <= 60; lat += 30) { const r = []; for (let lon = -180; lon <= 180; lon += 4) r.push(unit(lon, lat)); grat.push(r); }
    haze = document.createElement('canvas'); haze.width = haze.height = 256; const hc = haze.getContext('2d'), img = hc.createImageData(256, 256), N = 32, g = new Float32Array((N + 1) * (N + 1)).map(() => rnd());
    const smp = (x, y) => { const i = Math.floor(x) % N, j = Math.floor(y) % N, u = x - Math.floor(x), v = y - Math.floor(y), a = g[j * (N + 1) + i], b = g[j * (N + 1) + i + 1], c = g[(j + 1) * (N + 1) + i], d = g[(j + 1) * (N + 1) + i + 1]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const n = smp(x / 256 * N, y / 256 * N) * .6 + smp(x / 128 * N % N, y / 128 * N % N) * .4, a = Math.max(0, n - .52) * 2.4, k = (y * 256 + x) * 4; img.data[k] = 215; img.data[k + 1] = 240; img.data[k + 2] = 235; img.data[k + 3] = Math.min(255, a * a * 200); }
    hc.putImageData(img, 0, 0);
    shade = document.createElement('canvas'); shade.width = shade.height = 128; sctx = shade.getContext('2d'); simg = sctx.createImageData(128, 128);
  }
  function sunVec() { try { const S = window.__atlasSky && window.__atlasSky.sun ? window.__atlasSky.sun(new Date()) : null; if (S) return unit(S.lon, S.dec); } catch {} const d = new Date(), h = d.getUTCHours() + d.getUTCMinutes() / 60; return unit(-(h - 12) * 15, 0); }

  /* ---------------------------------------------------------------- camera */
  const cam = { lon: -98, lat: 39, z: 3.2 }; let sun = null, sunT = 0;
  function rotFns() { const l0 = cam.lon * D2R, sp = Math.sin(cam.lat * D2R), cp = Math.cos(cam.lat * D2R), sl = Math.sin(l0), cl = Math.cos(l0); return { cl, sl, cp, sp, rot: v => { const x = v[0] * cl - v[2] * sl, z0 = v[0] * sl + v[2] * cl; return [x, v[1] * cp - z0 * sp, v[1] * sp + z0 * cp]; } }; }

  /* ---------------------------------------------------------------- DOM */
  let el = null, cv = null, ctx = null, dpr = 1, Wd = 0, Ht = 0, R = 0, cx = 0, cy = 0, raf = 0, dirty = true, opened = false, sel = null, hover = null;
  const L = { density: false, lines: false, lights: true }; let yr = [-8000, 2026];
  function build() {
    el = document.createElement('div'); el.className = 'wx'; el.hidden = true; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Global encounter atlas');
    el.innerHTML = `<canvas class="wx-cv" aria-hidden="true"></canvas>
      <header class="wx-top"><div class="wx-mark"><span>◈ ATLAS DECK · WORLD</span><b>THE WHOLE WATCH</b></div><button type="button" class="wx-us" data-us>${PSI('map','atlas','psi-gap')}U.S. MAP</button></header>
      <nav class="wx-regions" aria-label="Fly to a region">${REGIONS.map((r, i) => `<button type="button" data-reg="${i}">${r[0]}</button>`).join('')}</nav>
      <div class="wx-tools"><div class="wx-layers" role="group" aria-label="Layers"><button type="button" data-layer="density" aria-pressed="false">DENSITY</button><button type="button" data-layer="lines" aria-pressed="false">CONSTELLATIONS</button><button type="button" data-layer="lights" aria-pressed="true">CITY LIGHTS</button></div>
        <div class="wx-time" role="group" aria-label="Year range"><span>FROM <b class="f"></b> TO <b class="t"></b></span><div class="wx-range"><i aria-hidden="true"></i><input type="range" min="0" max="400" value="0" data-yr="0" aria-label="Earliest year"><input type="range" min="0" max="400" value="400" data-yr="1" aria-label="Latest year"></div><div class="wx-ticks" aria-hidden="true">${[[12, '0'], [26, '1500'], [44, '1900'], [62, '1950'], [84, '2000']].map(t => `<span style="--p:${t[0] / 100}">${t[1]}</span>`).join('')}</div></div>
        <div class="wx-legend" aria-label="Marker colours"><span><i style="--c:#9fd3ff"></i>Official record</span><span><i style="--c:#c496ff"></i>Disputed</span><span><i style="--c:#7dffc8"></i>Explained</span><span><i style="--c:#ff9b7a"></i>Unverified claim</span><span><i style="--c:#ffcf9a"></i>Historical</span></div>
        <span class="wx-count" aria-live="polite"></span></div>
      <button type="button" class="wx-listbtn" data-listbtn aria-expanded="false">${PSI('menu','atlas', 'psi-gap')}CASES</button>
      <ul class="wx-list" aria-label="International cases"></ul>
      <div class="wx-tip" aria-hidden="true"></div>
      <div class="wx-route" role="status" aria-live="polite"></div>
      <aside class="wx-dossier" hidden aria-live="polite"></aside>
      <p class="wx-note">Markers show the region of a report, not an exact site. Coastlines only — no borders are drawn.</p>`;
    (document.getElementById('atlas-shell') || document.body).appendChild(el);
    cv = el.querySelector('.wx-cv'); ctx = cv.getContext('2d');
    el.addEventListener('click', onClick); el.addEventListener('input', onInput);
    cv.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu); cv.addEventListener('pointerleave', () => { hover = null; tip(); });
    cv.addEventListener('wheel', e => { e.preventDefault(); if (route) return; stopFly(); cam.z = clamp(cam.z * Math.exp(-e.deltaY * .0016), .8, 6.5); dirty = true; kick(); }, { passive: false });
    addEventListener('resize', size); document.addEventListener('visibilitychange', () => { if (!document.hidden && opened) kick(); });
    list(); paintTime();
  }
  function size() { if (!el || el.hidden) return; dpr = Math.min(2, devicePixelRatio || 1); Wd = el.clientWidth; Ht = el.clientHeight; cv.width = Wd * dpr; cv.height = Ht * dpr; cv.style.width = Wd + 'px'; cv.style.height = Ht + 'px'; try { const nav = el.querySelector('.wx-regions'); uiTop = nav ? nav.getBoundingClientRect().bottom - el.getBoundingClientRect().top + 6 : 0; } catch { uiTop = 0; } dirty = true; kick(); }
  let uiTop = 0, lpT = 0; // bottom edge of the region chips; long-press timer
  const YEARS = [...new Set(CASES.map(c => c.y))].sort((a, b) => a - b);
  const STOPS = [[0, -8000], [12, 0], [26, 1500], [44, 1900], [62, 1950], [84, 2000], [100, 2026]]; // uneven on purpose: most records fall after 1900
  const sliderYear = v => { const p = v / 4; for (let i = 1; i < STOPS.length; i++) if (p <= STOPS[i][0]) { const a = STOPS[i - 1], b = STOPS[i]; return Math.round(a[1] + (p - a[0]) / (b[0] - a[0]) * (b[1] - a[1])); } return 2026; };
  const visible = c => c.y >= yr[0] && c.y <= yr[1];
  function paintTime() { { const a = el.querySelectorAll('[data-yr]'), rg = el.querySelector('.wx-range'); if (rg && a.length === 2) { rg.style.setProperty('--lo', +a[0].value / 400); rg.style.setProperty('--hi', +a[1].value / 400); a[0].style.zIndex = +a[0].value > 360 ? 3 : 1; const vt = y => y < 0 ? `${-y} BCE` : String(y); a[0].setAttribute('aria-valuetext', vt(yr[0])); a[1].setAttribute('aria-valuetext', vt(yr[1])); } } const f = el.querySelector('.wx-time .f'), t = el.querySelector('.wx-time .t'), fy = y => y < 0 ? `${-y} BCE` : String(y); f.textContent = fy(yr[0]); t.textContent = fy(yr[1]); const n = CASES.filter(visible).length; el.querySelector('.wx-count').textContent = `${n} INTERNATIONAL RECORD${n === 1 ? '' : 'S'}`; }
  function list() { el.querySelector('.wx-list').innerHTML = CASES.filter(visible).sort((a, b) => a.y - b.y).map(c => `<li><button type="button" data-case="${c.id}" class="${c.hist ? 'hist' : ''}"><i style="--c:${STATUS_C[c.status] || '#7dffc8'}"></i><span>${esc(c.title)}</span><em>${c.y < 0 ? -c.y + ' BCE' : c.y}</em></button></li>`).join(''); }

  /* ---------------------------------------------------------------- render */
  function draw() {
    raf = 0; if (!opened) return;
    const now = performance.now();
    if (!sun || now - sunT > 60000) { sun = sunVec(); sunT = now; }
    const narrow = Wd < 760, liftTo = narrow && sel && !route ? 1 : 0;   // on a phone the open dossier covers the lower half: raise the globe so the selected spot stays in view
    if (liftV !== liftTo) { liftV = RM() ? liftTo : liftV + clamp(liftTo - liftV, -(now - lastT) / 420, (now - lastT) / 420); if (Math.abs(liftTo - liftV) < .004) liftV = liftTo; dirty = true; }
    const idle = !fly && !drag && !inert && !route && liftV === liftTo;
    if (idle && (frame++ & 1)) { kick(); return; } // idle drift and pulses run at half rate
    if (fly) stepFly(now); else if (drift && !drag && !RM()) { cam.lon += (now - lastT) * 0.0025; dirty = true; }
    lastT = now;
    if (!dirty && !fly && !route) return; dirty = false;
    const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, Wd, Ht);
    R = Math.min(Wd, Ht) * (narrow ? .42 : .36) * cam.z; cx = narrow ? Wd / 2 : Wd * .44; cy = Ht * (narrow ? .46 - .19 * ease(liftV) : .5);
    // stars
    c.fillStyle = '#dff8ee'; for (const s of stars) { c.globalAlpha = s.a; c.fillRect(s.x * Wd, s.y * Ht, s.s, s.s); } c.globalAlpha = 1;
    // atmosphere
    let g = c.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.16); g.addColorStop(0, 'rgba(90,255,190,.32)'); g.addColorStop(.35, 'rgba(60,200,170,.12)'); g.addColorStop(1, 'rgba(20,80,70,0)');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R * 1.16, 0, 6.2832); c.fill();
    // ocean
    g = c.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); g.addColorStop(0, '#0d3a36'); g.addColorStop(.7, '#062420'); g.addColorStop(1, '#031512');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 6.2832); c.fill();
    const V = rotFns(), P = (v) => { const r = V.rot(v); return r; };
    // graticule
    c.strokeStyle = 'rgba(125,255,200,.07)'; c.lineWidth = 1; c.beginPath();
    for (const ring of grat) { let pen = false; for (const v of ring) { const r = P(v); if (r[2] > 0) { const x = cx + r[0] * R, y = cy - r[1] * R; pen ? c.lineTo(x, y) : c.moveTo(x, y); pen = true; } else pen = false; } }
    c.stroke();
    // land
    const dir = V.rot([0, 0, 1]); const viewDir = [ -V.sl * V.cp * 0, 0, 0 ]; // unused, kept for clarity
    c.beginPath();
    const MS = cam.z < 1.7 ? metaLo : meta;
    for (let k = 0; k < MS.length; k++) {
      const m = MS[k], rc = P(m.c); if (rc[2] < -Math.sqrt(Math.max(0, 1 - m.mn * m.mn)) - .02 && m.mn > 0) continue; // whole ring behind
      const u = m.u; let pen = false, fx = 0, fy = 0;
      for (let i = 0; i < m.n; i++) { const r = P([u[3 * i], u[3 * i + 1], u[3 * i + 2]]); if (r[2] > -0.01) { const x = cx + r[0] * R, y = cy - r[1] * R; if (!pen) { c.moveTo(x, y); fx = x; fy = y; pen = true; } else c.lineTo(x, y); } else if (pen) { const d = Math.hypot(r[0], r[1]) || 1; c.lineTo(cx + r[0] / d * R, cy - r[1] / d * R); } }
      if (pen) c.closePath();
    }
    c.fillStyle = '#0f4a3c'; c.fill();
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(80,255,180,.22)'; c.lineWidth = 3.2; c.stroke();
    c.strokeStyle = 'rgba(170,255,220,.85)'; c.lineWidth = .9; c.stroke();
    // night side shading (small texture, scaled)
    const s = V.rot(sun), Wt = 128, d = simg.data;
    for (let j = 0; j < Wt; j++) for (let i = 0; i < Wt; i++) { const u = (i + .5) / Wt * 2 - 1, v = 1 - (j + .5) / Wt * 2, q = u * u + v * v, k = (j * Wt + i) * 4; if (q > 1) { d[k + 3] = 0; continue; } const z = Math.sqrt(1 - q), dot = u * s[0] + v * s[1] + z * s[2], night = clamp((0.06 - dot) / 0.22, 0, 1), tw = Math.exp(-((dot / 0.07) ** 2)); d[k] = 2 + tw * 40; d[k + 1] = 6 + tw * 110; d[k + 2] = 12 + tw * 80; d[k + 3] = Math.min(255, (night * .78 + tw * .12) * 255); }
    sctx.putImageData(simg, 0, 0); c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 6.2832); c.clip(); c.imageSmoothingEnabled = true; c.drawImage(shade, cx - R, cy - R, 2 * R, 2 * R);
    // clouds / haze drifting with time
    c.globalAlpha = .22; const off = (now / 90000) % 1; c.drawImage(haze, cx - R + off * 2 * R - 2 * R, cy - R, 2 * R, 2 * R); c.drawImage(haze, cx - R + off * 2 * R, cy - R, 2 * R, 2 * R); c.globalAlpha = 1;
    // city lights on the night side
    if (L.lights) { c.globalCompositeOperation = 'lighter'; for (const p of places) { const r = V.rot(p.u); if (r[2] <= 0.02) continue; const lit = p.u[0] * sun[0] + p.u[1] * sun[1] + p.u[2] * sun[2]; if (lit > 0.03) continue; const a = clamp((0.03 - lit) * 6, 0, 1) * (.35 + .25 * Math.min(2, p.r)); c.fillStyle = `rgba(120,255,190,${a.toFixed(3)})`; const x = cx + r[0] * R, y = cy - r[1] * R, rr = Math.max(.6, .9 * Math.sqrt(cam.z)); c.fillRect(x - rr, y - rr, rr * 2, rr * 2); } c.globalCompositeOperation = 'source-over'; }
    c.restore();
    // limb highlight
    c.strokeStyle = 'rgba(160,255,215,.35)'; c.lineWidth = 1.2; c.beginPath(); c.arc(cx, cy, R, 0, 6.2832); c.stroke();
    // layers: density, constellations
    const vis = clusters(), pos = new Map();
    for (const k of vis) { const r = V.rot(k.u); if (r[2] > 0) pos.set(k.id, [cx + r[0] * R, cy - r[1] * R, r[2]]); }
    if (L.density) { c.globalCompositeOperation = 'lighter'; for (const k of vis) { const p = pos.get(k.id); if (!p) continue; const rad = 46 * Math.sqrt(cam.z) * (k.cluster ? Math.min(1.8, 1 + k.n / 12) : 1), gg = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], rad); gg.addColorStop(0, `rgba(196,150,255,${k.cluster ? .46 : .32})`); gg.addColorStop(1, 'rgba(196,150,255,0)'); c.fillStyle = gg; c.beginPath(); c.arc(p[0], p[1], rad, 0, 6.2832); c.fill(); } c.globalCompositeOperation = 'source-over'; }
    if (L.lines) { c.lineWidth = 1.2; for (const [a, b] of pairs()) if (visible(a) && visible(b)) arc(V, a.u, b.u); }
    // U.S. cluster
    { const r = V.rot(US.u); if (r[2] > 0) { const x = cx + r[0] * R, y = cy - r[1] * R; c.fillStyle = 'rgba(125,255,200,.16)'; c.beginPath(); c.arc(x, y, 16, 0, 6.2832); c.fill(); c.strokeStyle = '#7dffc8'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 9, 0, 6.2832); c.stroke(); c.fillStyle = '#dfffee'; c.font = "700 10px Oxanium, sans-serif"; c.textAlign = 'center'; { const ly = y - 26 > uiTop ? y - 16 : y + 28; if (ly > uiTop + 10) c.fillText('U.S. ATLAS', x, ly); } pos.set('us', [x, y, r[2]]); } }
    // hubs: single records, then merged dots with a count and a ring split by status
    const pulse = (Math.sin(now / 420) + 1) / 2, pop = RM() ? 1 : clamp((now - clT) / 220, 0, 1), ps = .6 + .4 * ease(pop); if (pop < 1) dirty = true;
    for (const k of vis) { if (k.cluster) continue; const p = pos.get(k.id); if (!p) continue; const col = STATUS_C[k.status] || '#7dffc8', on = sel && sel.id === k.id, hv = hover && hover.id === k.id, rr = (on ? 7 : hv ? 6 : 4.5) * (.8 + .2 * p[2]) * (on ? 1 : ps);
      c.globalAlpha = .25 + .2 * pulse; c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], rr * 2.6, 0, 6.2832); c.fill(); c.globalAlpha = 1;
      c.fillStyle = k.hist ? '#ffcf9a' : col; c.beginPath(); c.arc(p[0], p[1], rr, 0, 6.2832); c.fill();
      c.strokeStyle = k.hist ? 'rgba(255,207,154,.9)' : 'rgba(255,255,255,.85)'; c.lineWidth = on ? 2 : 1; c.beginPath(); c.arc(p[0], p[1], rr + (on ? 5 + pulse * 4 : 2), 0, 6.2832); c.stroke(); }
    if (route) drawRoute(c, V, now);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const k of vis) { if (!k.cluster) continue; const p = pos.get(k.id); if (!p) continue; const hv = hover && hover.id === k.id, rr = (9 + Math.min(9, Math.sqrt(k.n) * 2.2)) * (.85 + .15 * p[2]) * ps * (hv ? 1.12 : 1);
      c.globalAlpha = .16 + .1 * pulse; c.fillStyle = k.mix[0][0]; c.beginPath(); c.arc(p[0], p[1], rr + 7, 0, 6.2832); c.fill(); c.globalAlpha = 1;
      c.fillStyle = 'rgba(3,18,15,.92)'; c.beginPath(); c.arc(p[0], p[1], rr, 0, 6.2832); c.fill();
      c.lineWidth = 3; let a0 = -Math.PI / 2; for (const [col, n] of k.mix) { const a1 = a0 + n / k.n * 6.2832; c.strokeStyle = col; c.beginPath(); c.arc(p[0], p[1], rr, a0 + (k.mix.length > 1 ? .06 : 0), a1); c.stroke(); a0 = a1; }
      c.fillStyle = '#f2fff9'; c.font = `700 ${rr > 14 ? 12 : 10.5}px Oxanium, sans-serif`; c.fillText(String(k.n), p[0], p[1] + .5); }
    c.textBaseline = 'alphabetic';
    if (cam.z >= 1.9) { c.font = "600 10.5px 'Space Grotesk', sans-serif"; c.textAlign = 'left'; c.lineWidth = 3; c.strokeStyle = 'rgba(2,10,8,.85)'; c.fillStyle = 'rgba(225,255,240,.9)'; const used = [];
      for (const k of vis) { if (k.cluster) continue; const p = pos.get(k.id); if (!p || p[2] < .35) continue; const lab = k.title.length > 26 ? k.title.slice(0, 24) + '…' : k.title, x0 = p[0] + 10, y0 = p[1] - 8, w = lab.length * 6.1, on = sel && sel.id === k.id; if (!on && y0 - 10 < uiTop) continue; if (!on && used.some(b => x0 < b[0] + b[2] && x0 + w > b[0] && y0 < b[1] + 15 && y0 + 15 > b[1])) continue; used.push([x0, y0, w]); c.strokeText(lab, x0, p[1] + 4); c.fillText(lab, x0, p[1] + 4); } }
    grid = new Map(); for (const [id, p] of pos) { const g = ((p[0] >> 6) << 12) | ((p[1] >> 6) & 4095); const a = grid.get(g); a ? a.push(id) : grid.set(g, [id]); }
    hubPos = pos;
    if (fly || (drift && !RM()) || sel || drag || inert || pop < 1) kick();
  }
  function arc(V, a, b) {
    const c = ctx, dot = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1), om = Math.acos(dot); if (om < 1e-3) return; const so = Math.sin(om);
    c.strokeStyle = 'rgba(196,150,255,.35)'; c.beginPath(); let pen = false;
    for (let i = 0; i <= 24; i++) { const t = i / 24, k1 = Math.sin((1 - t) * om) / so, k2 = Math.sin(t * om) / so, lift = 1 + .08 * Math.sin(t * Math.PI), v = [(a[0] * k1 + b[0] * k2) * lift, (a[1] * k1 + b[1] * k2) * lift, (a[2] * k1 + b[2] * k2) * lift], r = V.rot(v); if (r[2] > 0) { const x = cx + r[0] * R, y = cy - r[1] * R; pen ? c.lineTo(x, y) : c.moveTo(x, y); pen = true; } else pen = false; }
    c.stroke();
  }
  let hubPos = new Map(), drift = true, lastT = performance.now(), frame = 0;
  /* ---------------------------------------------------------------- clusters
   * Records closer than the merge radius for the current zoom band share one dot with a count; zooming in (or tapping the
   * dot) splits it. Clusters are geographic, so they do not flicker while the globe turns, and are rebuilt only when the
   * zoom band, the year range or the selection changes. */
  const BANDS = [[1.5, 12], [2.3, 5.4], [3.4, 2.2], [4.8, 1], [6, .45], [99, 0]];
  let clKey = '', CL = [], CLBY = new Map(), clT = 0, grid = new Map();
  function clusters() {
    const bi = BANDS.findIndex(b => cam.z < b[0]), thr = BANDS[bi][1], key = bi + '|' + yr[0] + '|' + yr[1] + '|' + (sel ? sel.id : '');
    if (key === clKey) return CL; if (clKey && clKey.split('|')[0] !== String(bi)) clT = performance.now(); clKey = key;
    const cs = Math.cos(thr * D2R), out = [];
    for (const k of CASES) { if (!visible(k)) continue; let hit = null;
      if (thr > 0 && !(sel && sel.id === k.id)) for (const c of out) { if (c.solo) continue; const u = c.u0; if (u[0] * k.u[0] + u[1] * k.u[1] + u[2] * k.u[2] >= cs) { hit = c; break; } }
      if (hit) hit.m.push(k); else out.push({ u0: k.u, m: [k], solo: !!(sel && sel.id === k.id) }); }
    CL = out.map(c => { if (c.m.length === 1) return c.m[0]; let x = 0, y = 0, z = 0; const mix = {}; for (const k of c.m) { x += k.u[0]; y += k.u[1]; z += k.u[2]; const col = k.hist ? '#ffcf9a' : (STATUS_C[k.status] || '#7dffc8'); mix[col] = (mix[col] || 0) + 1; } const m = Math.hypot(x, y, z) || 1, u = [x / m, y / m, z / m];
      return { id: 'c:' + c.m[0].id, cluster: true, n: c.m.length, m: c.m, u, lat: Math.asin(u[1]) / D2R, lon: Math.atan2(u[0], u[2]) / D2R, mix: Object.entries(mix).sort((a, b) => b[1] - a[1]), next: Math.min(6.5, BANDS[bi][0] + .25), title: `${c.m.length} records` }; });
    CLBY = new Map(CL.map(c => [c.id, c])); return CL;
  }
  const item = id => id === 'us' ? US : CLBY.get(id) || BYID.get(id) || null;
  const GENERIC = new Set(['mass', 'official', 'military']); let PAIRS = null;
  function pairs() { if (PAIRS) return PAIRS; const out = new Set(); for (const a of CASES) { const near = CASES.filter(b => b !== a && b.tags.some(t => !GENERIC.has(t) && a.tags.includes(t))).map(b => [b, a.u[0] * b.u[0] + a.u[1] * b.u[1] + a.u[2] * b.u[2]]).sort((x, y) => y[1] - x[1]).slice(0, 2); for (const [b] of near) out.add([a.id, b.id].sort().join('|')); } PAIRS = [...out].map(k => k.split('|').map(id => BYID.get(id))); return PAIRS; }
  const kick = () => { raf || (raf = requestAnimationFrame(draw)); };

  /* ---------------------------------------------------------------- flights */
  let fly = null;
  function flyTo(lon, lat, z, dur = 1400, done, pk) {
    stopFly(); if (RM()) { cam.lon = lon; cam.lat = lat; cam.z = z; dirty = true; kick(); done && done(); return; }
    let dl = ((lon - cam.lon) % 360 + 540) % 360 - 180; const from = { ...cam }, peak = Math.min(from.z, z, 1.1) * (Math.abs(dl) > 60 || Math.abs(lat - from.lat) > 40 ? .8 : 1);
    fly = { from, to: { lon: from.lon + dl, lat, z }, peak: pk || peak, t0: performance.now(), dur, done }; kick();
  }
  function stepFly(now) { const f = fly, k = clamp((now - f.t0) / f.dur, 0, 1), e = ease(k); cam.lon = f.from.lon + (f.to.lon - f.from.lon) * e; cam.lat = f.from.lat + (f.to.lat - f.from.lat) * e; const zl = f.from.z + (f.to.z - f.from.z) * e, dip = Math.sin(k * Math.PI) * Math.max(0, (Math.min(f.from.z, f.to.z) - f.peak)); cam.z = zl - dip; dirty = true; if (k >= 1) { const d = f.done; fly = null; d && d(); } }
  function stopFly() { fly = null; }

  /* ---------------------------------------------------------------- input */
  let drag = null, inert = null; const ptrs = new Map();
  function near(e, rad) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, n = Math.ceil(rad / 64); let best = null, bd = rad; for (let gx = (x >> 6) - n; gx <= (x >> 6) + n; gx++) for (let gy = (y >> 6) - n; gy <= (y >> 6) + n; gy++) { const a = grid.get((gx << 12) | (gy & 4095)); if (!a) continue; for (const id of a) { const p = hubPos.get(id); if (!p) continue; const d = Math.hypot(p[0] - x, p[1] - y) - (id.startsWith('c:') ? 8 : 0); if (d < bd) { bd = d; best = id; } } } return best; }
  function pd(e) { if (route) return; clearTimeout(lpT); if (e.pointerType !== 'mouse') { const at = { clientX: e.clientX, clientY: e.clientY }; lpT = setTimeout(() => { if (!drag || drag.moved >= 8 || ptrs.size !== 1) return; drag.long = true; const id = near(at, 64); const h = id ? item(id) : null; if (!h) return; hover = h; dirty = true; kick(); tip(at); try { const N = window.PSNative; N && N.isNative && N.haptic('light'); } catch {} }, 450); }
    cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); stopFly(); drift = false; inert = null; drag = { x: e.clientX, y: e.clientY, lon: cam.lon, lat: cam.lat, z: cam.z, t: performance.now(), moved: 0, vx: 0, vy: 0, d0: ptrs.size === 2 ? dist() : 0 }; }
  const dist = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  function pm(e) {
    if (!drag) { hoverAt(e); return; }
    if (!ptrs.has(e.pointerId)) return; const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) { if (!drag.d0) { drag.d0 = dist(); drag.z = cam.z; } cam.z = clamp(drag.z * dist() / drag.d0, .8, 6.5); drag.moved += 10; dirty = true; kick(); return; }
    const k = 90 / (R || 300), dx = e.clientX - prev.x, dy = e.clientY - prev.y; drag.moved += Math.abs(dx) + Math.abs(dy);
    cam.lon -= dx * k; cam.lat = clamp(cam.lat + dy * k, -75, 80); const now = performance.now(), dt = Math.max(8, now - drag.t); drag.vx = -dx * k / dt; drag.vy = dy * k / dt; drag.t = now; dirty = true; kick();
  }
  function pu(e) {
    ptrs.delete(e.pointerId); if (!drag) return; if (ptrs.size) { drag.d0 = 0; return; }
    clearTimeout(lpT); if (drag.long) { setTimeout(() => { hover = null; tip(); dirty = true; kick(); }, 2200); } else if (drag.moved < 8) pick(e); else if (!RM()) { inert = { vx: drag.vx, vy: drag.vy }; const step = () => { if (!inert) return; cam.lon += inert.vx * 16; cam.lat = clamp(cam.lat + inert.vy * 16, -75, 80); inert.vx *= .94; inert.vy *= .94; dirty = true; if (Math.abs(inert.vx) + Math.abs(inert.vy) < .0005) inert = null; else requestAnimationFrame(step); kick(); }; requestAnimationFrame(step); }
    drag = null;
  }
  const hit = e => near(e, 22);
  function hoverAt(e) { if (e.pointerType !== 'mouse') return; const id = hit(e); const h = id ? item(id) : null; if ((h && h.id) !== (hover && hover.id)) { hover = h; dirty = true; kick(); tip(e); cv.style.cursor = h ? 'pointer' : 'grab'; } else if (h) tip(e); }
  function tip(e) { const t = el.querySelector('.wx-tip'); if (!hover || !e) { t.classList.remove('on'); return; } t.textContent = hover.id === 'us' ? `U.S. ATLAS — ${(window.__atlas && window.__atlas.archive && window.__atlas.archive.length) || ''} records · fly back` : hover.cluster ? `${hover.n} records · tap to zoom in` : `${hover.title} · ${hover.y < 0 ? -hover.y + ' BCE' : hover.y}`; const r = el.getBoundingClientRect(); t.style.transform = `translate3d(${e.clientX - r.left + 14}px,${e.clientY - r.top + 10}px,0)`; t.classList.add('on'); }
  function pick(e) { const id = hit(e); if (id === 'us') { toUS(); return; } const k = id && item(id); if (!k) return; if (k.cluster) { drift = false; hover = null; tip(); flyTo(k.lon, clamp(k.lat, -70, 78), k.next, 520); try { const N = window.PSNative; N && N.isNative && N.haptic('light'); } catch {} return; } select(id); }

  /* ---------------------------------------------------------------- dossier */
  let selN = 0;
  function select(id, opts = {}) {
    const k = BYID.get(id); if (!k) return; sel = k; drift = false; const n = ++selN;
    if (!visible(k)) { yr = [-8000, 2026]; el.querySelectorAll('[data-yr]').forEach((r, i) => r.value = i ? 400 : 0); paintTime(); list(); }
    if (!opts.stay) flyTo(k.lon, clamp(k.lat, -60, 70), Math.max(cam.z, 2.1), opts.instant ? 1 : 1300);
    const d = el.querySelector('.wx-dossier'), col = STATUS_C[k.status] || '#7dffc8';
    const head = `<div class="wx-dh"><span>◈ INTERNATIONAL DOSSIER · ${esc(k.id.replace('w-', 'INTL-').toUpperCase())}</span><button type="button" class="wx-x" data-dx aria-label="Close dossier">${PSI('close','atlas')}</button></div>
      <h3>${esc(k.title)}</h3><span class="wx-st" style="--c:${col}">${esc(k.status.toUpperCase())}</span>${k.hoax ? '<span class="wx-st wx-hoax" style="--c:#8b949c">HOAX · KEPT AS A HOAX</span>' : ''}`;
    d.innerHTML = head + '<p class="wx-wait" role="status">Opening the file…</p>'; d.scrollTop = 0;
    d.hidden = false; requestAnimationFrame(() => d.classList.add('in'));
    try { const s = window.SignalAudio; s && s.ui && s.ui('atlasSelect', {}); } catch {}
    full(k).then(f => { if (n !== selN || !sel || sel.id !== k.id) return; d.innerHTML = head + body(f); }).catch(() => { if (n !== selN) return; d.innerHTML = head + `<p class="wx-wait" role="status">This file did not load. Check the connection and try again.</p><div class="wx-links"><button type="button" data-case="${esc(k.id)}"><b>TRY AGAIN</b><span>Reload this dossier</span></button></div>`; });
  }
  function body(k) {
    const links = [k.lw && `<button type="button" data-lw="${esc(k.lw)}"><b>LONG WATCH</b><span>Open the Long Watch entry</span></button>`, k.vault && `<button type="button" data-vault="${esc(k.vault)}"><b>THE VAULT</b><span>Read the original document</span></button>`].filter(Boolean).join('');
    const im = k.image && k.image.file ? k.image : null, cred = im ? (im.real ? [im.author, im.license].filter(Boolean).join(' · ') : (im.label || "ARTIST'S RENDERING")) : '';
    const fig = im ? `<figure class="wx-fig${im.real ? '' : ' art'}"><img src="${esc(im.file)}" alt="${esc(im.caption || k.title)}" loading="lazy" decoding="async" onerror="this.closest('figure').hidden=true"><figcaption><b>${esc(im.real ? (im.kind || 'Photograph').toUpperCase() : "ARTIST'S RENDERING")}</b>${esc(im.caption || '')}${im.real ? ` <span>${im.page ? `<a href="${esc(im.page)}" target="_blank" rel="noopener">${esc(cred)}</a>` : esc(cred)}</span>` : ''}</figcaption></figure>` : '';
    return `${fig}<dl><div><dt>DATE</dt><dd>${esc(k.date)}</dd></div><div><dt>LOCATION</dt><dd>${esc(k.place)}</dd></div><div><dt>CLASSIFICATION</dt><dd>${esc(k.cat)}</dd></div></dl>
      <p>${esc(k.summary)}</p>
      ${k.skeptic ? `<p class="wx-skeptic"><b>THE SKEPTIC'S READ</b>${esc(k.skeptic)}</p>` : ''}
      ${window.PSSkyNight ? window.PSSkyNight.line(k.date, k.lat, k.lon, k.place, 'world:' + k.id) : ''}
      ${k.tags && k.tags.length ? `<div class="wx-tags">${k.tags.map(t => `<span>${esc(MOTIF[t] || t)}</span>`).join('')}</div>` : ''}
      ${links ? `<div class="wx-links">${links}</div>` : ''}
      <div class="wx-src"><b>SOURCES</b>${(k.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}${PSI('ext','atlas', 'psi-after')}</a>`).join('')}<small>Summary written from these sources — consult the originals for detail. The marker shows the region, not an exact site.</small></div>
      <div class="ax-next"><button type="button" class="ax-next-btn" data-wnext><span class="ax-next-t"><span class="ax-next-k">NEXT CASE</span><span class="ax-next-s">A surprise file, anywhere on the globe</span></span><span class="ax-next-go" aria-hidden="true">›</span></button></div>`;
  }
  /* ---- NEXT CASE: the card steps aside, a line is drawn along the great circle while the camera pulls back and follows it,
     the destination rings once, then the new dossier comes up. Under two seconds; touches are ignored until it lands. */
  let route = null, liftV = 0;
  function cancelRoute() { route = null; const ch = el.querySelector('.wx-route'); if (ch) ch.classList.remove('on'); el.classList.remove('is-route'); dirty = true; kick(); }
  function nextFlight(k) {
    const a = sel; if (RM() || !a) { select(k.id); return; }
    const d = el.querySelector('.wx-dossier'); d.classList.remove('in'); ++selN;
    const dot = clamp(a.u[0] * k.u[0] + a.u[1] * k.u[1] + a.u[2] * k.u[2], -1, 1), ang = Math.acos(dot), dur = Math.round(820 + 520 * ang / Math.PI);
    const r = route = { a: a.u, b: k.u, ang, t0: performance.now() + 140, dur, id: k.id, land: 0 };
    sel = k; drift = false; hover = null; tip(); full(k).catch(() => {});   // start the file loading so the card is ready on landing
    const ch = el.querySelector('.wx-route'); ch.innerHTML = `<b>NEXT CASE</b><span>${esc(k.title)}</span><small>${esc([k.place, k.y < 0 ? -k.y + ' BCE' : k.y].filter(Boolean).join(' · '))}</small>`; ch.classList.add('on'); el.classList.add('is-route');
    try { const s = window.SignalAudio; s && s.ui && s.ui('wide'); } catch {}
    const z0 = cam.z, pk = Math.max(.9, Math.min(z0, 2.4) - 1.5 * Math.min(1, ang / 1.2));   // a short hop barely pulls back; a long one shows the whole globe
    setTimeout(() => { if (route !== r) return; flyTo(k.lon, clamp(k.lat, -60, 70), 2.4, dur, () => { if (route !== r) return; r.land = performance.now(); try { const N = window.PSNative; N && N.isNative && N.haptic('light'); } catch {}
      setTimeout(() => { if (route !== r) return; cancelRoute(); select(k.id, { stay: true }); }, 200); }, pk); }, 140);
    kick();
  }
  function drawRoute(c, V, now) {
    const r = route, k = clamp((now - r.t0) / r.dur, 0, 1), head = ease(k), tail = Math.max(0, head - .5), so = Math.sin(r.ang) || 1e-6, N = 28;
    const at = t => { const w0 = Math.sin((1 - t) * r.ang) / so, w1 = Math.sin(t * r.ang) / so, h = 1 + .06 * Math.sin(t * Math.PI) * Math.min(1, r.ang); return V.rot([(r.a[0] * w0 + r.b[0] * w1) * h, (r.a[1] * w0 + r.b[1] * w1) * h, (r.a[2] * w0 + r.b[2] * w1) * h]); };
    c.save(); c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) { const t0 = tail + (head - tail) * i / N, t1 = tail + (head - tail) * (i + 1) / N, p0 = at(t0), p1 = at(t1); if (p0[2] <= 0 || p1[2] <= 0) continue; const f = (i + 1) / N;
      c.strokeStyle = `rgba(190,255,228,${(.08 + .8 * f * f).toFixed(3)})`; c.lineWidth = .8 + 2 * f; c.beginPath(); c.moveTo(cx + p0[0] * R, cy - p0[1] * R); c.lineTo(cx + p1[0] * R, cy - p1[1] * R); c.stroke(); }
    const h = at(head); if (h[2] > 0 && !r.land) { const x = cx + h[0] * R, y = cy - h[1] * R, g = c.createRadialGradient(x, y, 0, x, y, 14); g.addColorStop(0, 'rgba(235,255,246,.95)'); g.addColorStop(.3, 'rgba(125,255,200,.5)'); g.addColorStop(1, 'rgba(125,255,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 14, 0, 6.2832); c.fill(); }
    if (r.land) { const q = clamp((now - r.land) / 420, 0, 1), e = at(1); if (e[2] > 0) { c.strokeStyle = `rgba(215,255,238,${(.9 * (1 - q)).toFixed(3)})`; c.lineWidth = 2; c.beginPath(); c.arc(cx + e[0] * R, cy - e[1] * R, 8 + 34 * ease(q), 0, 6.2832); c.stroke(); } }
    c.restore(); dirty = true;
  }
  function closeDossier() { const d = el.querySelector('.wx-dossier'); d.classList.remove('in'); setTimeout(() => { d.hidden = true; }, 260); sel = null; dirty = true; kick(); }
  function onClick(e) {
    const t = e.target; if (route) cancelRoute();
    if (t.closest('[data-us]')) { toUS(); return; }
    const lb = t.closest('[data-listbtn]'); if (lb) { const on = !el.classList.contains('show-list'); el.classList.toggle('show-list', on); lb.setAttribute('aria-expanded', String(on)); return; }
    if (t.closest('[data-dx]')) { closeDossier(); return; }
    if (t.closest('[data-wnext]')) { const cur = sel, pool = CASES.filter(c => visible(c) && (!cur || c.id !== cur.id)), far = pool.filter(c => !cur || c.region !== cur.region || c.u[0] * cur.u[0] + c.u[1] * cur.u[1] + c.u[2] * cur.u[2] < .9), from = far.length ? far : pool; if (from.length) nextFlight(from[Math.floor(Math.random() * from.length)]); return; }
    const rg = t.closest('[data-reg]'); if (rg) { const r = REGIONS[+rg.dataset.reg]; drift = false; flyTo(r[1], r[2], r[3]); try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('wide'); } catch {} return; }
    const ly = t.closest('[data-layer]'); if (ly) { const k = ly.dataset.layer; L[k] = !L[k]; ly.setAttribute('aria-pressed', String(L[k])); dirty = true; kick(); try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui(L[k] ? 'layerOn' : 'layerOff', {}); } catch {} return; }
    const cs = t.closest('[data-case]'); if (cs) { el.classList.remove('show-list'); select(cs.dataset.case); return; }
    const lw = t.closest('[data-lw]'); if (lw) { const id = lw.dataset.lw; close(true); const as = document.getElementById('atlas-shell'), x = as && as.querySelector('#atlas-exit,.atlas-exit,[data-atlas-exit]'); if (x) x.click(); setTimeout(async () => { try { if (window.__lwLoad) await window.__lwLoad(); window.LongWatch && window.LongWatch.openEntry(id); } catch {} }, 450); return; }
    const vt = t.closest('[data-vault]'); if (vt && window.__vaultOpen) { const id = vt.dataset.vault; close(true); const as = document.getElementById('atlas-shell'), x = as && as.querySelector('#atlas-exit,.atlas-exit,[data-atlas-exit]'); if (x) x.click(); setTimeout(() => window.__vaultOpen({ doc: id }), 450); return; }
  }
  function onInput(e) { const r = e.target.closest('[data-yr]'); if (!r) return; const a = el.querySelectorAll('[data-yr]'); let lo = +a[0].value, hi = +a[1].value; if (lo > hi) { if (r === a[0]) a[1].value = hi = lo; else a[0].value = lo = hi; } yr = [sliderYear(lo), sliderYear(hi)]; if (!yrRaf) yrRaf = requestAnimationFrame(() => { yrRaf = 0; paintTime(); list(); dirty = true; kick(); }); }
  let yrRaf = 0;

  /* ---------------------------------------------------------------- enter / leave */
  const mapEl = () => document.querySelector('#atlas-shell .atlas-inner') || document.querySelector('#atlas-shell .atlas-grid');
  function open(opts = {}) {
    setTimeout(() => { try { window.PSAnomalies && window.PSAnomalies.visit('world'); } catch {} }, 3200);
    prep(); if (!el) build(); if (opened) { if (opts.case) select(opts.case); return; }
    opened = true; el.hidden = false; size(); sel = null; drift = true;
    const m = mapEl(); if (m) m.classList.add('wx-away');
    cam.lon = -98; cam.lat = 39; cam.z = 3.2; dirty = true; el.classList.remove('out'); requestAnimationFrame(() => el.classList.add('in'));
    try { const s = window.SignalAudio; s && s.ui && s.ui('wide'); } catch {}
    setTimeout(() => { if (opts.case) select(opts.case); else flyTo(-30, 22, 1, 1600); }, RM() ? 0 : 320);
    document.addEventListener('keydown', onKey);
  }
  function onKey(e) { if (!opened) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const d = el.querySelector('.wx-dossier'); if (!d.hidden) closeDossier(); else toUS(); } }
  function toUS() { closeDossierQuiet(); drift = false; flyTo(-98, 39, 3.2, 1100, () => close()); }
  function closeDossierQuiet() { const d = el && el.querySelector('.wx-dossier'); if (d) { d.classList.remove('in'); d.hidden = true; } sel = null; }
  function close(fast) { if (!opened) return; opened = false; stopFly(); inert = null; cancelAnimationFrame(raf); raf = 0; document.removeEventListener('keydown', onKey); el.classList.remove('in'); el.classList.add('out'); const m = mapEl(); if (m) m.classList.remove('wx-away'); setTimeout(() => { if (!opened) { el.hidden = true; ctx && ctx.clearRect(0, 0, cv.width, cv.height); } }, fast ? 0 : 520); try { const s = window.SignalAudio; s && s.ui && s.ui('zoomIn', {}); } catch {} }

  window.PSWorld = { open, close, select: id => open({ case: id }), get isOpen() { return opened; }, _cam: cam, _cases: CASES, _clusters: () => clusters(), _full: id => full(BYID.get(id)), _pos: () => hubPos };
})();
