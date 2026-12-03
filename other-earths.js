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
    if (o.earth != null) { const fe = clamp(f(o.earth), 0, 1), a = pt(fe, 38), b = pt(fe, 55), t = pt(fe, 64); const edge = fe > 0.85 || fe < 0.15; earth = `<line class="oe-arc-earth" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/><text class="oe-arc-earth-t" x="${(edge ? b[0] : t[0]).toFixed(1)}" y="${(edge ? b[1] - 8 : t[1] + 2).toFixed(1)}" text-anchor="${edge ? (fe > .5 ? 'end' : 'start') : 'middle'}">EARTH</text>`; }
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
      dial({ name: 'Size', v: w.R, min: 0, max: 2, earth: 1, err: errAbs(w.Rerr), txt: fx(w.R), unit: '× Earth', fact: isFact(w.Rkind), s: isFact(w.Rkind) ? 'Measured from the transit depth.' : 'Not measured — inferred from the minimum mass with a rocky model; no error bar exists for it.', say: `${fx(w.R)} times Earth's radius` }),
      dial({ name: 'Mass', v: w.M, min: 0, max: mMax, earth: 1, err: errAbs(w.Merr), txt: (/minimum/.test(w.Mkind) ? '≥ ' : '') + fx(w.M), unit: '× Earth', fact: isFact(w.Mkind) || /minimum/.test(w.Mkind), s: /minimum/.test(w.Mkind) ? 'A minimum: the tilt of the orbit is unknown.' : isFact(w.Mkind) ? 'Measured from the star’s wobble or transit timing.' : 'Not measured — estimated from the size.', say: `${fx(w.M)} Earth masses` }),
      dial({ name: 'Starlight', v: w.S, min: 0, max: 2, earth: 1, err: errAbs(w.Serr), txt: fx(w.S), unit: '× Earth', fact: true, s: 'Energy arriving from its star, compared with what Earth gets from the Sun.', say: `${fx(w.S)} times the sunlight Earth receives` }),
      dial({ name: 'Temperature', v: w.Teq, min: 150, max: 350, earth: 255, err: errAbs(w.Teqerr), txt: num(w.Teq), unit: 'K', fact: false, s: `Equilibrium, about ${num(teqC)} °C: no greenhouse warming counted (Earth’s is 255 K, its surface 288 K).`, say: `${num(w.Teq)} kelvin equilibrium temperature` }),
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
      ['Year length', `${fx(w.P, 2)} days`, true, `Earth: 365.26 days, so one Earth year lasts ${fx(365.256 / w.P, 1)} of its years.`],
      ['Distance from its star', `${fx(w.a, 4)} AU`, true, 'From the orbital period and the star’s mass. Earth: 1 AU.'],
      ['Starlight received', `${fx(w.S)} × Earth${pm(w.Serr)}`, true, ''],
      ['Equilibrium temperature', `${num(w.Teq)} K`, false, 'A blackbody estimate with no greenhouse effect; the reflectivity assumed differs between studies. The real surface temperature depends on an atmosphere nobody has measured yet.'],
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

  /* ================================================================ PHASE C panels */
  const IC2 = {
    eye: SVG('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    scale: SVG('<circle cx="8" cy="13" r="5"/><circle cx="17" cy="11" r="3"/>'),
    scope: SVG('<path d="M3 15l12-6 2 4-12 6z"/><path d="M15 9l3-1.5 2 4-3 1.5M9 17l-2 4M11 16l2 5"/>'),
    route: SVG('<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18c6 0 4-12 10-12"/>'),
    sky: SVG('<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>'),
    leaf: SVG('<path d="M5 19C5 9 11 5 20 4c-1 9-5 15-15 15z"/><path d="M5 19l8-8"/>'),
    ear: SVG('<path d="M4 18a10 10 0 0 1 16-12"/><path d="M8 18a6 6 0 0 1 9-7"/><circle cx="12" cy="17" r="1.6"/>'),
    play: SVG('<path d="M8 5v14l11-7z"/>'),
  };
  const hue = t => t < 3100 ? 'deep orange-red' : t < 4000 ? 'orange' : t < 5300 ? 'warm pale orange' : 'yellow-white';
  const rgb = (w, a = 1) => { const k = window.OEGL.kelvin(w.teff).map(v => Math.round(clamp(v, 0, 1) * 255)); return `rgba(${k.join(',')},${a})`; };
  const MOON = 0.518; // degrees, mean apparent diameter of our Moon
  function biggestSibling(w) {
    const me = w.sibs.find(s => s.self); let best = null;
    for (const s of w.sibs) { if (s.self || !s.R) continue; const deg = 2 * s.R * 6371 / (Math.abs(s.a - me.a) * 1.496e8) * 180 / Math.PI; if (!best || deg > best.deg) best = { n: s.n, deg }; }
    return best;
  }
  /* ---------- Stand here */
  const LOCKED = w => w.tidal.v === 'very likely' || w.tidal.v === 'likely';
  const SPOTS = w => !LOCKED(w)
    ? [{ k: 'rise', name: 'Sunrise', elev: 0.06 }, { k: 'noon', name: 'Midday', elev: 1.0 }, { k: 'night', name: 'Night', elev: -0.4 }]
    : [{ k: 'twilight', name: 'Twilight band', elev: 0.07 }, { k: 'sub', name: 'Under the star', elev: 1.2 }, { k: 'night', name: 'Night side', elev: -0.4 }];
  function spotText(w, k) {
    const sib = biggestSibling(w), star = w.star, locked = LOCKED(w);
    const disc = `${star} would look ${fx(w.starVsSun, 1)} × as wide as our Sun, a ${hue(w.teff)} disc.`;
    const ir = w.teff < 4000 ? ' Much of its light is infrared, so to our eyes the day would seem dimmer and warmer-coloured than the energy suggests.' : '';
    const sb = sib && sib.deg > MOON * 0.25 ? ` At their closest, the sibling planet ${esc(w.star)} ${esc(sib.n)} would look ${sib.deg >= MOON ? fx(sib.deg / MOON, 1) + ' × the size of our Moon' : 'about ' + Math.round(sib.deg / MOON * 100) + '% the width of our Moon'}.` : sib ? ' Its sibling planets would appear as bright, moving points of light.' : '';
    const ex = w.sky && w.sky.extra ? ' ' + w.sky.extra : '';
    if (k === 'night') return (locked ? 'The star never rises here. ' : 'Night falls as the planet turns. ') + 'With the glare gone, the sky fills with stars' + (sb ? ', and the siblings shine like planets in our own night sky.' : '.') + ex;
    if (k === 'sub' || k === 'noon') return (locked ? 'The star stands straight overhead, and never moves. ' : 'Noon. ') + disc + ir + sb;
    return (locked ? 'The star sits on the horizon forever, in a permanent dusk. ' : 'The star clears the horizon. ') + disc + ir + sb + ex;
  }
  /* ---------- TECHNICOLOR: each world's signature look (artistic; the facts below stay scientific) */
  function signatureCard(w) {
    const lk = window.OEGL.look(w.id);
    return `<section class="oe-card oe-sig" aria-labelledby="oe-h-sig" style="--s0:${lk.sw[0]};--s1:${lk.sw[1]};--s2:${lk.sw[2]}"><h3 id="oe-h-sig">${IC2.eye}Signature look <span class="oe-b e">Artistic</span></h3>
      <div class="oe-sw" aria-hidden="true">${lk.sw.map(c => `<i style="background:${c}"></i>`).join('')}</div>
      <p class="oe-sig-n">${esc(lk.name)}</p><p>${esc(lk.feature)}.</p>
      <p class="oe-sig-night"><b>At night:</b> ${esc(lk.night)}.${lk.speculative ? ' <span class="oe-b e">Speculative</span>' : ''}</p>
      <p class="lede" style="margin:8px 0 0">An artist\u2019s take, grounded in what we know: the colour of its star, whether one side always faces it, and the friendliest climate it could have.</p></section>`;
  }
  function standCard(w) {
    const sp = SPOTS(w), cur = S.spot || sp[0].k;
    return `<section class="oe-card" aria-labelledby="oe-h-stand"><h3 id="oe-h-stand">${IC2.eye}Stand here</h3>
      <p class="lede">Pick a spot, then drag to look around this world’s sky. The star’s colour comes from its real temperature; sizes and positions in the sky are artistic.</p>
      <div class="oe-seg oe-spots" role="group" aria-label="Where to stand">${sp.map(s => `<button type="button" data-spot="${s.k}" aria-pressed="${S.surface && cur === s.k}">${esc(s.name)}</button>`).join('')}</div>
      <p class="oe-spot-t" aria-live="polite">${spotText(w, cur)}</p></section>`;
  }
  function applySpot(k) {
    const w = W[S.i], s = SPOTS(w).find(x => x.k === k) || SPOTS(w)[0]; S.spot = s.k;
    if (!S.surface) setMode(true);
    if (S.gl) { S.gl.setMode('surface', { elev: s.elev, az: 0 }); S.gl.setView({ yaw: 0, pitch: s.elev > .5 ? Math.min(1.0, s.elev * .78) : s.elev < 0 ? .32 : s.elev * .55 + .06 }); }
    S.$sheet.querySelectorAll('[data-spot]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.spot === s.k)));
    const t = S.$sheet.querySelector('.oe-spot-t'); if (t) t.innerHTML = spotText(w, s.k);
    if (innerWidth < 900) S.root.scrollTo({ top: 0, behavior: S.rm ? 'auto' : 'smooth' });
  }
  /* ---------- Earth comparison */
  const DISC = { eyeball: 'radial-gradient(circle at 60% 45%,#3f8fa0 0 22%,#16485c 40%,#d8e3ea 72%,#9fb3bf)', ocean: 'radial-gradient(circle at 35% 35%,#5ab0c4,#14506a 55%,#08263a)', rotating: 'radial-gradient(circle at 35% 35%,#6dbad0,#1a5874 50%,#0a2840)', dry: 'radial-gradient(circle at 35% 35%,#d39a6a,#8a4e2c 55%,#3d2214)', airless: 'radial-gradient(circle at 35% 35%,#a8a29c,#5e5954 55%,#2a2826)', frozen: 'radial-gradient(circle at 35% 35%,#f2f7fb,#a9c1d2 55%,#5b7487)', snowball: 'radial-gradient(circle at 35% 35%,#fbfdff,#b9cddc 55%,#62798c)', ice: 'radial-gradient(circle at 35% 35%,#eef5fa,#9fb8ca 55%,#55708a)', greenhouse: 'radial-gradient(circle at 35% 35%,#f4e3c4,#c7a77a 55%,#6e5838)' };
  function earthCard(w) {
    const sc = S.scen[w.id], areaPct = Math.round((w.R * w.R - 1) * 100), est = !isFact(w.Rkind);
    let wt = ''; try { wt = JSON.parse(localStorage.getItem('ps-oe-wt') || 'null') || ''; } catch {}
    let age = ''; try { age = localStorage.getItem('ps-oe-age') || ''; } catch {}
    const locked = LOCKED(w);
    return `<section class="oe-card" aria-labelledby="oe-h-earth"><h3 id="oe-h-earth">${IC2.scale}Earth comparison</h3>
      <p class="lede">True scale. Slide ${esc(w.name)} across Earth.</p>
      <div class="oe-scale" style="--R:${w.R};--t:0"><div class="oe-scale-st"><i class="oe-ed" title="Earth"></i><i class="oe-pd" style="background:${DISC[sc] || DISC.ocean}" title="${esc(w.name)}"></i></div>
        <div class="oe-scale-lb"><span>Earth</span><span>${esc(w.name)}</span></div>
        <input type="range" class="oe-range" min="0" max="100" value="0" aria-label="Slide ${esc(w.name)} over Earth to compare sizes"></div>
      <p class="oe-scale-t">${esc(w.name)} is ${fx(w.R)} × Earth’s width${areaPct ? `, with ${Math.abs(areaPct)}% ${areaPct > 0 ? 'more' : 'less'} surface area` : ''}.${est ? ' Its size is an estimate.' : ''}</p>
      <div class="oe-me"><label>Your weight<span><input type="number" inputmode="decimal" min="1" max="700" step="0.1" class="oe-in" data-me="wt" value="${esc(wt && wt.v || '')}" placeholder="70" aria-label="Your weight"><select class="oe-in" data-me="unit" aria-label="Unit"><option value="kg"${wt && wt.u === 'lb' ? '' : ' selected'}>kg</option><option value="lb"${wt && wt.u === 'lb' ? ' selected' : ''}>lb</option></select></span></label>
        <label>Your age<span><input type="number" inputmode="numeric" min="0" max="130" step="1" class="oe-in" data-me="age" value="${esc(age)}" placeholder="30" aria-label="Your age in Earth years"><em>years</em></span></label></div>
      <div class="oe-me-out" aria-live="polite"></div>
      <dl class="oe-rows oe-mini-rows"><div class="oe-row"><dt>One year there</dt><dd>${fx(w.P, 1)} Earth days</dd></div><div class="oe-row"><dt>One day there</dt><dd>${w.tidal.v === 'very likely' ? 'Same as its year (if locked, as expected)' : w.tidal.v === 'likely' ? 'Probably the same as its year' : w.tidal.v === 'possible' ? 'Unknown — it may be locked' : 'Unknown'}</dd></div></dl>
      <p class="oe-priv">Your weight and age stay on this device only. They are never sent anywhere.</p></section>`;
  }
  function updateMe() {
    const w = W[S.i], q = s => S.$sheet.querySelector(s); if (!q('.oe-me-out')) return;
    const v = parseFloat(q('[data-me=wt]').value), u = q('[data-me=unit]').value, a = parseFloat(q('[data-me=age]').value);
    try { if (isFinite(v) && v > 0) localStorage.setItem('ps-oe-wt', JSON.stringify({ v, u })); else localStorage.removeItem('ps-oe-wt'); if (isFinite(a) && a >= 0) localStorage.setItem('ps-oe-age', String(a)); else localStorage.removeItem('ps-oe-age'); } catch {}
    const out = [];
    if (isFinite(v) && v > 0) out.push(`<div><b>${fx(v * w.g, 1)} ${u}</b><span>what a scale would read there${/measured/.test(w.gKind) ? '' : ' (estimated gravity)'}${/least/.test(w.gKind) ? ' — at least, since the mass is a minimum' : ''}</span></div>`);
    if (isFinite(a) && a >= 0) { const y = a * 365.256 / w.P; out.push(`<div><b>${y >= 100 ? num(y) : fx(y, 1)}</b><span>your age in ${esc(w.name)} years</span></div>`); }
    q('.oe-me-out').innerHTML = out.join('');
  }
  /* ---------- How we found it */
  function overlap(d, k) { // fraction of a unit star disc covered by a disc of radius k at centre distance d (no limb darkening)
    if (d >= 1 + k) return 0; if (d <= 1 - k) return k * k;
    const a = k * k * Math.acos(clamp((d * d + k * k - 1) / (2 * d * k), -1, 1)) + Math.acos(clamp((d * d + 1 - k * k) / (2 * d), -1, 1)) - 0.5 * Math.sqrt(Math.max(0, (-d + k + 1) * (d + k - 1) * (d - k + 1) * (d + k + 1)));
    return a / Math.PI;
  }
  function foundCard(w) {
    const tr = w.disc.how === 'transit';
    const demo = tr ? `<div class="oe-demo" data-demo="transit"><svg viewBox="0 0 300 120" class="oe-demo-sky" aria-hidden="true"><defs><radialGradient id="oeStarG"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="${rgb(w)}"/><stop offset="1" stop-color="${rgb(w, .55)}"/></radialGradient></defs><circle cx="150" cy="60" r="50" fill="url(#oeStarG)"/><circle class="oe-tp" cx="0" cy="60" r="${(50 * Math.sqrt(w.depthPct / 100)).toFixed(2)}" fill="#02060b"/><circle class="oe-tpr" cx="0" cy="60" r="${(50 * Math.sqrt(w.depthPct / 100) + 6).toFixed(2)}" fill="none" stroke="#5fe3d4" stroke-width="1" stroke-dasharray="2 3"/></svg>
        <svg viewBox="0 0 300 92" class="oe-demo-curve" role="img" aria-label="Light curve: brightness drops by ${fx(w.depthPct, 3)} percent during the transit"><path class="oe-lc" d=""/><circle class="oe-lcd" r="4" cx="0" cy="0"/><text x="4" y="12" class="oe-ax">100%</text><text x="4" y="86" class="oe-ax oe-ax-lo"></text></svg>
        <div class="oe-demo-ctl"><button type="button" class="oe-ib oe-play" aria-label="Play the transit">${IC2.play}</button><input type="range" class="oe-range oe-tr" min="0" max="1000" value="80" aria-label="Move the planet across its star"></div>
        <p class="oe-demo-t">Brightness now: <b class="oe-fl">100.000%</b>. At mid-transit it drops by <b>${fx(w.depthPct, 3)}%</b> — the real dip, from (planet size ÷ star size)². Drawn crossing the star’s centre; the curve’s height is stretched so you can see it, and the star’s darker edges are ignored.</p></div>`
      : `<div class="oe-demo" data-demo="rv"><svg viewBox="0 0 300 120" class="oe-demo-sky" aria-hidden="true"><defs><radialGradient id="oeStarG"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="${rgb(w)}"/><stop offset="1" stop-color="${rgb(w, .55)}"/></radialGradient><linearGradient id="oeSpec" x1="0" x2="1"><stop offset="0" stop-color="#6a3cff"/><stop offset=".2" stop-color="#2f7bff"/><stop offset=".4" stop-color="#2fd28a"/><stop offset=".6" stop-color="#f6e64a"/><stop offset=".8" stop-color="#ff9a3a"/><stop offset="1" stop-color="#e2353a"/></linearGradient></defs>
          <ellipse cx="150" cy="44" rx="110" ry="22" fill="none" stroke="rgba(160,240,235,.25)" stroke-dasharray="3 4"/><circle class="oe-rs" cx="150" cy="44" r="16" fill="url(#oeStarG)"/><circle class="oe-rp" cx="260" cy="44" r="4" fill="#9fe3ff"/>
          <rect x="20" y="86" width="260" height="22" rx="4" fill="url(#oeSpec)"/><g class="oe-rl">${[60, 118, 172, 230].map(x => `<rect x="${x}" y="86" width="3" height="22" fill="#02060b"/>`).join('')}</g></svg>
        <svg viewBox="0 0 300 92" class="oe-demo-curve" role="img" aria-label="Velocity curve: the star moves toward and away from us by ${fx(w.rvK, 2)} metres per second"><path class="oe-lc" d=""/><circle class="oe-lcd" r="4" cx="0" cy="0"/><text x="4" y="12" class="oe-ax">away</text><text x="4" y="86" class="oe-ax">toward</text></svg>
        <div class="oe-demo-ctl"><button type="button" class="oe-ib oe-play" aria-label="Play the orbit">${IC2.play}</button><input type="range" class="oe-range oe-tr" min="0" max="1000" value="0" aria-label="Move the planet around its orbit"></div>
        <p class="oe-demo-t">Star speed along our line of sight: <b class="oe-fl">0.00 m/s</b>. The planet tugs ${esc(w.star)} back and forth by just <b>${fx(w.rvK, 2)} m/s</b> — ${w.rvK < 1.4 ? 'slower than' : 'about'} a walking pace. Spectrograph lines shift by a few thousandths of a pixel; the shift and wobble here are greatly exaggerated.</p></div>`;
    return `<section class="oe-card" aria-labelledby="oe-h-found"><h3 id="oe-h-found">${IC2.scope}How we found it</h3>
      <p class="lede">${w.disc.year} · ${esc(w.disc.tel)} · ${tr ? 'transit method' : 'radial-velocity method'}</p><p>${esc(w.disc.what)}</p>${demo}</section>`;
  }
  function demoSet(f) {
    const w = W[S.i], el = S.$sheet.querySelector('.oe-demo'); if (!el) return; const tr = el.dataset.demo === 'transit';
    if (tr) {
      const k = Math.sqrt(w.depthPct / 100), d = (f * 2 - 1) * (1 + k) * 1.25, flux = 1 - overlap(Math.abs(d), k);
      el.querySelector('.oe-tp').setAttribute('cx', (150 + d * 50).toFixed(2)); el.querySelector('.oe-tpr').setAttribute('cx', (150 + d * 50).toFixed(2));
      const dep = w.depthPct / 100, y = fl => 12 + (1 - fl) / (dep * 1.25) * 70;
      if (!el.dataset.curve) { let p = ''; for (let i = 0; i <= 150; i++) { const ff = i / 150, dd = Math.abs((ff * 2 - 1) * (1 + k) * 1.25); p += (i ? 'L' : 'M') + (ff * 280 + 10).toFixed(1) + ' ' + y(1 - overlap(dd, k)).toFixed(2); } el.querySelector('.oe-lc').setAttribute('d', p); el.querySelector('.oe-ax-lo').textContent = fx(100 - w.depthPct * 1.25, 3) + '%'; el.dataset.curve = 1; }
      const dot = el.querySelector('.oe-lcd'); dot.setAttribute('cx', (f * 280 + 10).toFixed(1)); dot.setAttribute('cy', y(flux).toFixed(2));
      el.querySelector('.oe-fl').textContent = (flux * 100).toFixed(3) + '%';
    } else {
      const ph = f * Math.PI * 2, K = w.rvK || 1, v = -K * Math.sin(ph); // +: moving away (redshift)
      el.querySelector('.oe-rp').setAttribute('cx', (150 + 110 * Math.cos(ph)).toFixed(1)); el.querySelector('.oe-rp').setAttribute('cy', (44 + 22 * Math.sin(ph)).toFixed(1));
      el.querySelector('.oe-rs').setAttribute('cx', (150 - 7 * Math.cos(ph)).toFixed(1));
      el.querySelector('.oe-rl').setAttribute('transform', `translate(${(v / K * 7).toFixed(2)} 0)`);
      if (!el.dataset.curve) { let p = ''; for (let i = 0; i <= 150; i++) { const ff = i / 150; p += (i ? 'L' : 'M') + (ff * 280 + 10).toFixed(1) + ' ' + (48 - 32 * -Math.sin(ff * Math.PI * 2)).toFixed(2); } el.querySelector('.oe-lc').setAttribute('d', p); el.dataset.curve = 1; }
      const dot = el.querySelector('.oe-lcd'); dot.setAttribute('cx', (f * 280 + 10).toFixed(1)); dot.setAttribute('cy', (48 - 32 * (v / K)).toFixed(2));
      el.querySelector('.oe-fl').textContent = (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2) + ' m/s ' + (v >= 0 ? '(away, redder)' : '(toward, bluer)');
    }
  }
  function demoPlay() {
    const r = S.$sheet.querySelector('.oe-tr'); if (!r) return; cancelAnimationFrame(S.demoRaf);
    if (S.rm) { r.value = 500; demoSet(.5); return; }
    const t0 = performance.now(), v0 = +r.value / 1000;
    const step = t => { if (!S) return; const f = (v0 + (t - t0) / 5000) % 1; r.value = Math.round(f * 1000); demoSet(f); if (t - t0 < 5000) S.demoRaf = requestAnimationFrame(step); };
    S.demoRaf = requestAnimationFrame(step);
  }
  /* ---------- The journey */
  function journeyCard(w) {
    const lightDays = w.ly * 365.25;
    return `<section class="oe-card" aria-labelledby="oe-h-jr"><h3 id="oe-h-jr">${IC2.route}The journey</h3>
      <div class="oe-stats"><div><b>${fx(w.ly, 2)}</b><span>light-years away · ${num(w.ly * 9.4607)} trillion km</span></div>
        <div><b>${w.lightLeft}</b><span>the year the starlight you could see tonight set off</span></div>
        <div><b>${num(w.voyagerYears)}</b><span>years to get there at Voyager 1’s speed (${D.meta.voyagerKms} km/s)</span></div>
        <div><b>${fx(w.ly, 1)}</b><span>years at the speed of light — the limit nothing can beat</span></div></div>
      <div class="oe-trip" role="img" aria-label="Voyager 1, our farthest probe, has covered one light-day — ${(1 / lightDays * 100).toPrecision(2)} percent of the way."><i style="width:${Math.max(0.6, 100 / lightDays).toFixed(3)}%"></i></div>
      <p class="lede" style="margin:8px 0 0">On 18 November 2026, after 49 years, Voyager 1 became the first spacecraft one light-day from Earth. That is ${(100 / lightDays).toPrecision(2)}% of the way to ${esc(w.star)}.</p><ul class="oe-src"><li><a href="https://svs.gsfc.nasa.gov/15120" target="_blank" rel="noopener noreferrer">${IC.ext}<span>NASA — How far away is Voyager 1? One light-day, explained</span></a></li></ul></section>`;
  }
  /* ---------- Where in our sky (3D map relative to the Sun) */
  function skyCard(w) {
    const ra = w.ra / 15, h = Math.floor(ra), m = Math.round((ra - h) * 60), dd = Math.abs(w.dec), dg = Math.floor(dd), dm = Math.round((dd - dg) * 60);
    const hemi = w.dec < -30 ? 'Best seen from the Southern Hemisphere.' : w.dec > 30 ? 'Best seen from the Northern Hemisphere.' : 'Visible from both hemispheres.';
    return `<section class="oe-card" aria-labelledby="oe-h-sky"><h3 id="oe-h-sky">${IC2.sky}Where in our sky</h3>
      <p>In the constellation <b>${esc(w.constellation)}</b>. ${hemi} Right ascension ${h}h ${String(m).padStart(2, '0')}m, declination ${w.dec < 0 ? '−' : '+'}${dg}° ${String(dm).padStart(2, '0')}′.</p>
      <p class="lede">The star shines at magnitude ${fx(w.vmag, 1)} — ${w.vmag > 6 ? `about ${num(Math.pow(2.512, w.vmag - 6))} × too faint for the naked eye; you would need a telescope.` : 'visible to the naked eye.'}</p>
      <div class="oe-map3"><canvas class="oe-map3c" role="img" aria-label="3D map of the ten host stars around the Sun. Drag to turn it."></canvas><span class="oe-map3k">Equatorial frame · log distances · drag to turn</span></div></section>`;
  }
  const STARS = () => { const seen = new Map(); W.forEach((w, i) => { if (!seen.has(w.star)) seen.set(w.star, { star: w.star, ly: w.ly, p: xyz(w), teff: w.teff, i }); }); return [...seen.values()]; };
  function map3Start() { const c = S.$sheet.querySelector('.oe-map3c'); if (c) S.map3 = starMap(c); }
  /* ---------- Life, SETI */
  function lifeCard(w) {
    return `<section class="oe-card oe-spec" aria-labelledby="oe-h-life"><h3 id="oe-h-life">${IC2.leaf}What could life look like? <span class="oe-b e">Speculative</span></h3>
      <p class="lede">No life has been detected on any exoplanet. This is informed imagination, built on published research about photosynthesis under other stars.</p>
      <div class="oe-light"><i style="background:radial-gradient(circle,#fff,${rgb(w)} 60%,${rgb(w, .3)})"></i><span>${esc(w.star)}’s light: ${hue(w.teff)}, peaking ${w.teff < 4000 ? 'in the near-infrared' : 'in red-orange light'}.</span></div>
      <p>${esc(w.life)}</p><ul class="oe-src">${w.lifeSrc.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${IC.ext}<span>${esc(s.label)}</span></a></li>`).join('')}</ul></section>`;
  }
  function setiCard(w) {
    return `<section class="oe-card" aria-labelledby="oe-h-seti"><h3 id="oe-h-seti">${IC2.ear}Has anyone listened?</h3>
      ${w.seti.length ? w.seti.map(s => `<div class="oe-seti"><b>${esc(s.t)}</b><p>${esc(s.d)}</p>${s.src ? `<a href="${esc(s.src.url)}" target="_blank" rel="noopener noreferrer">${IC.ext}<span>${esc(s.src.label)}</span></a>` : ''}</div>`).join('') : `<p>${esc(w.setiNone)}</p>`}
      <p class="lede" style="margin-top:10px">No search, anywhere, has found a confirmed signal from another civilisation.</p></section>`;
  }
  /* ================================================================ PHASE D: overview map, compare, entrance, links */
  const IC3 = {
    map: SVG('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="17" cy="8" r="1.2" fill="currentColor"/><circle cx="7" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="17" r="1" fill="currentColor"/>'),
    cmp: SVG('<path d="M4 20V10M10 20V4M14 20v-7M20 20V8"/>'),
  };
  // a draggable 3D map of the host stars around the Sun (log distance); used in the Sky card and fullscreen as the overview
  function starMap(c, o = {}) {
    const x = c.getContext('2d'); const st = STARS(); const maxL = Math.log10(1 + Math.max(...st.map(s => s.ly)));
    let yaw = o.yaw || 0.6, pitch = 0.42, drag = null, last = 0, pts = [], hot = null; const M = { on: false, raf: 0 };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(c.clientWidth * d); c.height = Math.round(c.clientHeight * d); };
    const draw = t => {
      if (!S || M.dead) return; M.raf = M.on && !S.rm ? requestAnimationFrame(draw) : 0;
      if (!drag && !S.rm && t) yaw += Math.min(50, t - (last || t)) * (o.big ? 0.00006 : 0.00012); last = t;
      const W2 = c.width, H2 = c.height, k = W2 / (o.big ? 520 : 300), cx = W2 / 2, cy = H2 / 2 + H2 * .04, R = Math.min(W2, H2) * (o.big ? .42 : .44); x.clearRect(0, 0, W2, H2);
      const P = v => { const L = Math.hypot(...v) || 1, r = Math.log10(1 + L) / maxL; const u = [v[0] / L * r, v[1] / L * r, v[2] / L * r]; const cY = Math.cos(yaw), sY = Math.sin(yaw); const a = [u[0] * cY - u[1] * sY, u[0] * sY + u[1] * cY, u[2]]; const cP = Math.cos(pitch), sP = Math.sin(pitch); return [cx + a[0] * R, cy - (a[2] * cP - a[1] * sP) * R, a[2] * sP + a[1] * cP]; };
      x.lineWidth = Math.max(1, k); x.font = `${Math.round(10 * k)}px Oxanium,ui-sans-serif`;
      for (const ly of [10, 100, 1000]) { const r = Math.log10(1 + ly) / maxL; if (r > 1.05) continue; x.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; const p = P([Math.cos(a) * ly, Math.sin(a) * ly, 0]); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.strokeStyle = 'rgba(160,240,235,.16)'; x.stroke(); const lp = P([ly, 0, 0]); x.fillStyle = 'rgba(160,240,235,.45)'; x.fillText(ly + ' ly', lp[0] + 4, lp[1]); }
      const sun = P([0.001, 0, 0]); pts = st.map(s => ({ s, p: P(s.p) })).sort((a, b) => a.p[2] - b.p[2]); const placed = [[sun[0] + 8 * k, sun[1] - 6 * k]]; { const ci = pts.findIndex(q => q.s.star === W[S.i].star); if (ci >= 0) { const c0 = pts[ci].p; placed.push([c0[0] + 9.5 * k, c0[1] + 3 * k]); } }
      for (const { s, p } of pts) { const cur = s.star === W[S.i].star, h = hot === s.star; x.strokeStyle = cur ? 'rgba(95,227,212,.7)' : 'rgba(160,240,235,.14)'; x.beginPath(); x.moveTo(sun[0], sun[1]); x.lineTo(p[0], p[1]); x.stroke();
        const kc = window.OEGL.kelvin(s.teff).map(v => Math.round(clamp(v, 0, 1) * 255)); const r = (cur || h ? 5.5 : 3.6) * k; x.fillStyle = `rgb(${kc})`; x.shadowColor = `rgb(${kc})`; x.shadowBlur = cur ? 14 * k : 6 * k; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); x.shadowBlur = 0;
        if (cur) { x.strokeStyle = '#5fe3d4'; x.beginPath(); x.arc(p[0], p[1], r + 4 * k, 0, 7); x.stroke(); }
        if (cur || o.big || W2 > 500) { const lx = p[0] + r + 4 * k, ly2 = p[1] + 3 * k; if (cur || !placed.some(q => Math.abs(q[0] - lx) < 90 * k && Math.abs(q[1] - ly2) < 12 * k)) { placed.push([lx, ly2]); x.fillStyle = cur ? '#e9fbff' : 'rgba(200,230,235,.7)'; x.fillText(s.star + (o.big ? ` · ${fx(s.ly, 1)} ly` : ''), lx, ly2); } } }
      x.fillStyle = '#ffe9a8'; x.shadowColor = '#ffd27a'; x.shadowBlur = 12 * k; x.beginPath(); x.arc(sun[0], sun[1], 4.5 * k, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = '#ffe9a8'; x.fillText('Sun', sun[0] + 8 * k, sun[1] - 6 * k);
    };
    const at = e => { const rc = c.getBoundingClientRect(), d = c.width / rc.width, mx = (e.clientX - rc.left) * d, my = (e.clientY - rc.top) * d; let b = null, bd = 28 * d; for (const { s, p } of pts) { const dd = Math.hypot(p[0] - mx, p[1] - my); if (dd < bd) { bd = dd; b = s; } } return b; };
    size(); draw(0);
    c.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (!drag) return; yaw -= (e.clientX - drag.x) * 0.008; pitch = clamp(pitch + (e.clientY - drag.y) * 0.006, -1.3, 1.3); drag.x = e.clientX; drag.y = e.clientY; if (!M.raf) draw(0); });
    c.addEventListener('pointerup', e => { const tap = drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8; drag = null; if (tap && o.onPick) { const s = at(e); if (s) { hot = s.star; draw(0); o.onPick(s); } } });
    c.addEventListener('pointercancel', () => { drag = null; });
    M.io = new IntersectionObserver(es => { M.on = es[0].isIntersecting && !document.hidden; if (M.on && !M.raf && !S.rm) M.raf = requestAnimationFrame(draw); }); M.io.observe(c);
    M.resize = () => { size(); draw(0); };
    M.stop = () => { M.dead = true; cancelAnimationFrame(M.raf); M.io.disconnect(); };
    return M;
  }
  /* ---------- overview: fullscreen map, tap a star to warp */
  function openOverview() {
    closePanels(); const el = document.createElement('div'); el.className = 'oe-pane oe-ov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Star map of all ten worlds');
    el.innerHTML = `<div class="oe-pane-top"><button type="button" class="oe-ib" data-pane-x aria-label="Close star map">${IC.x}</button><div class="oe-brand"><small>Star map</small><b>Ten worlds around the Sun</b></div></div>
      <canvas class="oe-ovc" role="img" aria-label="3D map of the host stars. Drag to turn; tap a star to warp there."></canvas>
      <div class="oe-ov-pick" aria-live="polite"></div>
      <div class="oe-ov-list">${W.map((w, i) => `<button type="button" data-warp="${i}" aria-current="${i === S.i}"><i style="background:${rgb(w)}"></i><b>${esc(w.name)}</b><span>${fx(w.ly, 1)} ly</span></button>`).join('')}</div>
      <p class="oe-ov-k">Seen in our sky’s equatorial frame, with distances on a log scale so near and far stars both fit. Drag to turn · tap a star to warp.</p>`;
    S.root.appendChild(el); S.pane = el;
    const pick = el.querySelector('.oe-ov-pick');
    S.ovMap = starMap(el.querySelector('.oe-ovc'), { big: true, onPick: s => { const ws = W.map((w, i) => [w, i]).filter(([w]) => w.star === s.star); pick.innerHTML = `<b>${esc(s.star)}</b> · ${fx(s.ly, 1)} light-years ${ws.map(([w, i]) => `<button type="button" class="oe-warp" data-warp="${i}">Warp to ${esc(w.name)}</button>`).join('')}`; } });
    requestAnimationFrame(() => el.classList.add('is-in')); el.querySelector('[data-pane-x]').focus({ preventScroll: true });
  }
  /* ---------- compare two worlds */
  const CMP = [
    ['Size', w => w.R, w => `${fx(w.R)} × Earth`, w => isFact(w.Rkind), 2],
    ['Mass', w => w.M, w => `${/minimum/.test(w.Mkind) ? '≥ ' : ''}${fx(w.M)} × Earth`, w => isFact(w.Mkind) || /minimum/.test(w.Mkind), 6],
    ['Starlight', w => w.S, w => `${fx(w.S)} × Earth`, () => true, 2],
    ['Equilibrium temperature', w => w.Teq, w => `${num(w.Teq)} K`, () => false, 350],
    ['Earth Similarity', w => w.esi, w => fx(w.esi), () => false, 1],
    ['Year length', w => w.P, w => `${fx(w.P, 1)} days`, () => true, 120],
    ['Distance from us', w => w.ly, w => `${fx(w.ly, 1)} ly`, () => true, 1300],
    ['Flare risk', w => w.flare.v, w => w.flare.label.replace(/\s*\(estimate\)/, ''), w => !!w.flare.src, 1],
    ['Atmosphere evidence', w => w.atmo.v, w => w.atmo.label, w => !!w.atmo.src, 1],
  ];
  function compareHTML(a, b) {
    const A = W[a], B = W[b], E = { R: 1, M: 1, S: 1, Teq: 255, esi: 1, P: 365.256, ly: 0 };
    const bar = (v, mx, log) => `<i style="width:${(clamp(log ? Math.log10(1 + v) / Math.log10(1 + mx) : v / mx, 0.01, 1) * 100).toFixed(1)}%"></i>`;
    return `<div class="oe-cmp-h"><span>${esc(A.name)}</span><span>${esc(B.name)}</span></div>` + CMP.map(([n, v, t, f, mx]) => { const log = n === 'Distance from us' || n === 'Year length'; return `<div class="oe-cmp-r"><dt>${n}</dt><dd class="a">${bar(v(A), mx, log)}<span>${esc(t(A))} ${badge(f(A))}</span></dd><dd class="b">${bar(v(B), mx, log)}<span>${esc(t(B))} ${badge(f(B))}</span></dd></div>`; }).join('') + `<p class="oe-ov-k">Earth for reference: size, mass and starlight 1; equilibrium temperature 255 K; year 365.26 days.</p>`;
  }
  function openCompare() {
    closePanels(); let b = (S.i + 1) % N; try { const v = +sessionStorage.getItem('ps-oe-cmp'); if (v >= 0 && v < N && v !== S.i && sessionStorage.getItem('ps-oe-cmp') !== null) b = v; } catch {}
    const el = document.createElement('div'); el.className = 'oe-pane oe-cmp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Compare two worlds');
    const sel = (cls, cur) => `<select class="oe-in ${cls}" aria-label="${cls === 'ca' ? 'First' : 'Second'} world">${W.map((w, i) => `<option value="${i}"${i === cur ? ' selected' : ''}>${esc(w.name)}</option>`).join('')}</select>`;
    el.innerHTML = `<div class="oe-pane-top"><button type="button" class="oe-ib" data-pane-x aria-label="Close compare">${IC.x}</button><div class="oe-brand"><small>Compare</small><b>Two worlds, side by side</b></div></div>
      <div class="oe-cmp-sel">${sel('ca', S.i)}${sel('cb', b)}</div><dl class="oe-cmp-t">${compareHTML(S.i, b)}</dl>`;
    S.root.appendChild(el); S.pane = el;
    el.addEventListener('change', () => { const a = +el.querySelector('.ca').value, bb = +el.querySelector('.cb').value; try { sessionStorage.setItem('ps-oe-cmp', String(bb)); } catch {} el.querySelector('.oe-cmp-t').innerHTML = compareHTML(a, bb); });
    requestAnimationFrame(() => el.classList.add('is-in')); el.querySelector('[data-pane-x]').focus({ preventScroll: true });
  }
  function closePanels() { if (!S || !S.pane) return; const p = S.pane; S.pane = null; S.ovMap && S.ovMap.stop(); S.ovMap = null; p.classList.remove('is-in'); setTimeout(() => p.remove(), S.rm ? 0 : 300); }
  /* ---------- cross-deck links */
  function linksCard() {
    return `<section class="oe-card oe-links" aria-labelledby="oe-h-links"><h3 id="oe-h-links">${IC3.map}Elsewhere on the ship</h3>
      <button type="button" data-go="fc"><b>First Contact</b><span>How scientists would test a signal before believing it.</span></button>
      <button type="button" data-go="watch"><b>The Long Watch</b><span>Ten thousand years of people looking up at the sky.</span></button>
      <button type="button" data-go="map"><b>Star map</b><span>All ten worlds around the Sun, in 3D.</span></button>
      <button type="button" data-go="cmp"><b>Compare</b><span>Put any two worlds side by side.</span></button></section>`;
  }
  function goDeck(k) {
    if (k === 'map') return openOverview(); if (k === 'cmp') return openCompare();
    close(); setTimeout(() => { if (k === 'fc') window.__fcOpen && window.__fcOpen(); else document.getElementById('lw-launch')?.click(); }, 460);
  }
  /* ---------- entrance: leave Earth orbit, the Sun shrinks, the Milky Way, ten points ignite, warp (once per session) */
  function intro(done) {
    const rm = S.rm, el = document.createElement('div'); el.className = 'oe-intro'; el.setAttribute('aria-hidden', 'false');
    el.innerHTML = `<canvas></canvas><p class="oe-intro-cap" aria-live="polite"></p><button type="button" class="oe-intro-skip">Skip</button>`;
    S.root.appendChild(el); S.intro = el; const c = el.querySelector('canvas'), x = c.getContext('2d'), cap = el.querySelector('.oe-intro-cap');
    const d = Math.min(devicePixelRatio || 1, 1.5); const fit = () => { c.width = Math.round(innerWidth * d); c.height = Math.round(innerHeight * d); }; fit();
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
    const field = Array.from({ length: 420 }, () => ({ x: rnd(), y: rnd(), m: rnd() ** 3 }));
    const band = Array.from({ length: 2200 }, () => { const t = rnd() * 2 - 1, sp = (rnd() + rnd() + rnd() - 1.5) * 0.09; return { t, sp, m: rnd() ** 2, h: rnd() }; });
    const ten = STARS().map((s, i) => ({ s, pc: window.OEGL.look(W[s.i].id).sw[s.star === 'Kepler-442' ? 2 : 0], a: (i / 9) * Math.PI * 2 + 0.4, r: 0.18 + 0.22 * Math.log10(1 + s.ly) / 3.1, t: 4.9 + i * 0.12 }));
    const caps = [[0, 'Leaving Earth orbit'], [1.7, 'The Sun becomes one star among many'], [3.3, 'The Milky Way — hundreds of billions of suns'], [4.9, 'Ten worlds that might be habitable'], [6.3, 'Jump']];
    const DUR = rm ? 2.6 : 7.2; let t0 = 0, raf = 0, fin = false;
    const a = SA(); if (a && !rm) { a.tone({ f: 55, to: 110, dur: 6.5, gain: 0.05, a: 1.5, rev: 0.6 }); a.tone({ at: 4.9, f: 659, dur: 2, gain: 0.015, rev: 0.9, dly: 0.4 }); a.noise({ at: 5.9, f: 200, to: 4000, ft: 'lowpass', dur: 1.2, gain: 0.07, swell: true, rev: 0.5 }); }
    const end = () => { if (fin) return; fin = true; cancelAnimationFrame(raf); try { sessionStorage.setItem('ps-oe-in', '1'); } catch {} el.classList.add('is-out'); setTimeout(() => { el.remove(); if (S) S.intro = null; }, rm ? 200 : 600); done && done(); };
    el.querySelector('.oe-intro-skip').addEventListener('click', end); el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); end(); } });
    S.introEnd = end;
    const frame = now => {
      if (!t0) t0 = now; const t = (now - t0) / 1000; const T = rm ? 5.2 : t; // reduced motion: hold the "ten worlds" composition
      const W2 = c.width, H2 = c.height, cx = W2 / 2, cy = H2 / 2, U = Math.min(W2, H2);
      x.fillStyle = '#010309'; x.fillRect(0, 0, W2, H2);
      const mw = clamp((T - 3.0) / 1.2, 0, 1); // Milky Way
      for (const p of field) { x.fillStyle = `rgba(220,235,255,${(0.15 + 0.6 * p.m) * (0.4 + 0.6 * clamp(T / 1.5, 0, 1))})`; x.fillRect(p.x * W2, p.y * H2, 1 + p.m * 1.4 * d, 1 + p.m * 1.4 * d); }
      if (mw > 0) { const ang = -0.45 + T * 0.01; const ca = Math.cos(ang), sa = Math.sin(ang); for (const p of band) { const px = p.t * U * 1.1, py = p.sp * U * (1 - 0.5 * Math.abs(p.t)); const X = cx + px * ca - py * sa, Y = cy + px * sa + py * ca; const hue = p.h < 0.7 ? '230,225,255' : '255,210,190'; x.fillStyle = `rgba(${hue},${(0.16 + 0.55 * p.m) * mw})`; x.fillRect(X, Y, 1.7 * d, 1.7 * d); }
        const g = x.createRadialGradient(cx, cy, 0, cx, cy, U * .5); g.addColorStop(0, `rgba(190,170,255,${0.26 * mw})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W2, H2); }
      if (T < 1.9) { const k = ease(clamp(T / 1.8, 0, 1)); const R = U * (1.4 - 1.2 * k), Y = H2 + R * 0.35 + k * U * .3; const g = x.createRadialGradient(cx, Y - R * .2, R * .2, cx, Y, R); g.addColorStop(0, '#5aa6ff'); g.addColorStop(.75, '#1c4e9a'); g.addColorStop(.97, '#7fd0ff'); g.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = g; x.globalAlpha = 1 - clamp((T - 1.4) / .5, 0, 1); x.beginPath(); x.arc(cx, Y, R, 0, 7); x.fill(); x.globalAlpha = 1; }
      if (T > 0.6 && T < 3.6) { const k = clamp((T - 0.6) / 2.6, 0, 1); const r = U * (0.12 * (1 - ease(k)) + 0.004); const sx = cx + U * 0.22 * (1 - k), sy = cy - U * 0.18 * (1 - k); const g = x.createRadialGradient(sx, sy, 0, sx, sy, r * 4); g.addColorStop(0, '#fff8e0'); g.addColorStop(.25, 'rgba(255,220,140,.9)'); g.addColorStop(1, 'rgba(255,200,120,0)'); x.globalAlpha = 1 - clamp((T - 3.2) / .4, 0, 1); x.fillStyle = g; x.beginPath(); x.arc(sx, sy, r * 4, 0, 7); x.fill(); x.globalAlpha = 1; }
      x.font = `${Math.round(11 * d)}px Oxanium,ui-sans-serif`;
      for (const p of ten) { const k = clamp((T - p.t) / 0.35, 0, 1); if (!k) continue; const kc = [1, 3, 5].map(j => parseInt(p.pc.slice(j, j + 2), 16)); const px = cx + Math.cos(p.a) * p.r * U, py = cy + Math.sin(p.a) * p.r * U * 0.8; const w = (T > 6.2 ? 1 + (T - 6.2) * 3 : 1);
        x.fillStyle = `rgba(${kc},${k})`; x.shadowColor = `rgb(${kc})`; x.shadowBlur = 16 * d * (1 + (1 - k) * 2); x.beginPath(); x.arc(cx + (px - cx) * w, cy + (py - cy) * w, (3.6 + 4 * (1 - k)) * d, 0, 7); x.fill(); x.shadowBlur = 0;
        if (T < 6.2) { x.fillStyle = `rgba(220,245,250,${0.75 * k})`; x.fillText(p.s.star, px + 8 * d, py + 4 * d); } }
      if (!rm && T > 6.2) { const k = clamp((T - 6.2) / 1.0, 0, 1); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (let i = 0; i < 160; i++) { const an = i * 2.399, rr = ((i * 0.618) % 1 + k * 1.6) % 1.2, L = rr * U * 0.9, len = (0.05 + rr * 0.4) * U * k; x.strokeStyle = `rgba(190,220,255,${0.6 * k})`; x.lineWidth = d * (1 + rr * 2); x.beginPath(); x.moveTo(cx + Math.cos(an) * L, cy + Math.sin(an) * L); x.lineTo(cx + Math.cos(an) * (L + len), cy + Math.sin(an) * (L + len)); x.stroke(); }
        x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgba(255,255,255,${clamp((T - 6.8) / 0.4, 0, 1)})`; x.fillRect(0, 0, W2, H2); }
      const cc = rm ? caps[3] : [...caps].reverse().find(q => T >= q[0]); if (cc && cap.textContent !== cc[1]) cap.textContent = cc[1];
      if (t >= DUR) return end(); raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); setTimeout(() => el.querySelector('.oe-intro-skip').focus({ preventScroll: true }), 50);
  }
  /* ---------------------------------------------------------------- sheet */
  function sheet(w) {
    const sc = S.scen[w.id]; const sd = w.scen.find(s => s.id === sc) || w.scen[0];
    const kc = S.gl ? S.gl.kelvin(w.teff).map(v => Math.round(clamp(v, 0, 1) * 255)).join(',') : '255,220,180';
    return `<div class="oe-head"><small>${esc(w.starKind)} · ${esc(w.constellation)}</small><h2 id="oe-title">${esc(w.name)}</h2><p class="hook">${esc(w.hook)}</p>
      <div class="oe-chips"><span class="oe-chip" style="--c:rgb(${kc})"><i></i>${num(w.teff)} K star</span><span class="oe-chip">${fx(w.ly, 1)} light-years</span><span class="oe-chip">${w.hz === 'conservative' ? 'Conservative' : 'Optimistic'} habitable zone</span><span class="oe-chip">Found ${w.disc.year}</span></div>
      <div class="oe-dots" role="tablist" aria-label="Worlds">${W.map((x, i) => `<button type="button" role="tab" aria-label="${esc(x.name)}" aria-current="${i === S.i}" data-i="${i}" style="--dc:${window.OEGL.look(x.id).sw[0]}"></button>`).join('')}</div>
      <span class="oe-swipe">Swipe to jump to the next star</span></div>
      <p class="oe-scen-line">Shown in its most life-friendly scenario. Some models suggest harsher conditions.</p>${signatureCard(w)}
      ${standCard(w)}${earthCard(w)}${foundCard(w)}${journeyCard(w)}${skyCard(w)}${dials(w)}${lifeCard(w)}${setiCard(w)}${profile(w)}${linksCard()}
      <section class="oe-card" aria-labelledby="oe-h-why"><h3 id="oe-h-why">${IC.file}Why these ten</h3><ul style="margin:4px 0 0;padding-left:18px;color:var(--oe-dim);font-size:13.5px">${D.meta.criteria.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>
      <p class="oe-foot">${esc(D.meta.label)} ${esc(D.meta.data)}</p>`;
  }
  function paintSheet() {
    const w = W[S.i]; if (S.map3) { S.map3.stop(); S.map3 = null; } cancelAnimationFrame(S.demoRaf); S.$sheet.innerHTML = sheet(w); updateMe(); { const r = S.$sheet.querySelector('.oe-tr'); r && demoSet(+r.value / 1000); } map3Start();
    S.$count.textContent = `${String(S.i + 1).padStart(2, '0')} / ${N} · ${w.name}`;
    { const lk = window.OEGL.look(w.id); S.root.style.setProperty('--acc', lk.sw[0] === '#ffffff' || lk.sw[0] === '#f2f6ff' || lk.sw[0] === '#e9e6f2' ? lk.sw[1] : lk.sw[0]); S.root.style.setProperty('--acc2', lk.sw[1]); }
    S.root.setAttribute('aria-label', 'Other Earths: ' + w.name);
    paintControls();
    const pv = S.root.querySelector('.oe-nav.prev'), nx = S.root.querySelector('.oe-nav.next'); if (pv) pv.setAttribute('aria-label', 'Previous world: ' + W[(S.i - 1 + N) % N].name); if (nx) nx.setAttribute('aria-label', 'Next world: ' + W[(S.i + 1) % N].name);
  }
  function paintControls() {
    const w = W[S.i];
    S.$modes.innerHTML = `<button type="button" data-m="orbit" aria-pressed="${!S.surface}">${IC.orbit}Orbit</button><button type="button" data-m="surface" aria-pressed="${S.surface}">${IC.stand}Stand here</button>`;
    S.$scen.innerHTML = ''; S.$scen.hidden = true;
  }

  /* ---------------------------------------------------------------- world + view */
  // frame the planet to ~40% of the stage's short side (radius), whatever the aspect ratio
  const ORBIT = () => { const st = S && S.$stage, w = st ? st.clientWidth : innerWidth, h = st ? st.clientHeight : innerHeight * .64; const k = 0.62 * (w < h ? 0.37 : 0.4) * Math.min(w, h) / h; const lk = S && window.OEGL.look(W[S.i].id); return { yaw: lk ? lk.VIEW : 0.05, pitch: 0.24, dist: 1 / Math.sin(Math.atan(k)) }; };
  function applyWorld() {
    const w = W[S.i]; if (!S.gl) return;
    S.gl.setWorld(w, S.scen[w.id]);
    if (S.surface) enterSurface(); else S.gl.setView(Object.assign(ORBIT(), {}));
  }
  function enterSurface() {
    const w = W[S.i]; const locked = w.tidal.v === 'very likely' || w.tidal.v === 'likely';
    const elev = locked ? 0.07 : 0.32; S.gl.setMode('surface', { elev, az: 0 }); S.gl.setView({ yaw: 0, pitch: elev * 0.55 + 0.06 });
  }
  function setMode(surface) {
    if (!S.gl || surface === S.surface) return; S.surface = surface;
    if (surface) { S.saved = Object.assign({}, S.gl.view); enterSurface(); if (S.spot) { const sp = SPOTS(W[S.i]).find(x => x.k === S.spot); sp && S.gl.setMode('surface', { elev: sp.elev, az: 0 }); } } else { S.gl.setMode('orbit'); S.gl.setView(S.saved || ORBIT()); }
    S.vel = [0, 0]; hideRegion(); paintControls(); S.dirty = true; S.$hint.textContent = surface ? 'Drag to look around the sky' : 'Drag the planet to spin · pinch to zoom · tap a region'; hint(true); clearTimeout(S.hintT); S.hintT = setTimeout(() => hint(false), 3500); S.$sheet.querySelectorAll('[data-spot]').forEach(b => b.setAttribute('aria-pressed', String(surface && b.dataset.spot === (S.spot || SPOTS(W[S.i])[0].k))));
    const a = SA(); if (a) a.tone({ f: surface ? 330 : 440, to: surface ? 220 : 660, dur: 0.35, gain: 0.05, type: 'triangle', rev: 0.3 });
  }

  /* ---------------------------------------------------------------- jump */
  function jump(dir, to) {
    if (!S || S.jump) return; const ni = to != null ? to : (S.i + dir + N) % N; if (ni === S.i) return;
    const from = W[S.i], dest = W[ni], d = between(from, dest);
    const same = from.star === dest.star, au = same ? Math.abs(dest.a - from.a) : 0;
    const rm = RM(); const hx = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)); const lf = window.OEGL.look(from.id), lt = window.OEGL.look(dest.id);
    S.jump = { t0: performance.now(), dur: rm ? 420 : 1700, ni, d, au, same, swapped: false, rm, pa: lf.sw.map(hx), pb: lt.sw.map(hx) };
    hideRegion(); hint(false);
    S.$sheet.classList.add('is-jumping');
    S.$ly.innerHTML = same ? `<small>Same star system</small><b>${fx(au, 3)}</b><em>AU · ${esc(from.name)} to ${esc(dest.name)}, ${dest.a > from.a ? 'one orbit out' : 'one orbit in'}</em>` : `<small>Interstellar jump</small><b>${rm ? fx(d, 1) : '0.0'}</b><em>light-years · ${esc(from.star)} to ${esc(dest.star)}</em>`; S.$ly.classList.add('is-on');
    if (!rm) { S.$jump.style.opacity = '1'; seedStreaks(); }
    const a = SA(); if (a && !rm) { a.noise({ f: 260, to: 3200, ft: 'lowpass', dur: 0.75, gain: 0.07, swell: true, rev: 0.4 }); a.tone({ at: 0.78, f: 180, to: 60, dur: 0.9, gain: 0.08, rev: 0.5 }); a.tone({ at: 0.8, f: 880, to: 1320, dur: 0.5, gain: 0.025, type: 'triangle', rev: 0.6 }); }
  }
  function seedStreaks() { S.parts = Array.from({ length: innerWidth < 600 ? 150 : 240 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.6 + Math.random() * 1.4, w: 0.5 + Math.random() * 1.4, c: Math.random() < .55 ? 0 : Math.random() < .6 ? 1 : 2 })); }
  function jumpFrame(t) {
    const J = S.jump, k = clamp((t - J.t0) / J.dur, 0, 1);
    if (!J.rm) {
      const out = k < .5 ? ease(k * 2) : 1 - ease((k - .5) * 2);
      if (S.gl && !S.surface) S.gl.setView({ dist: ORBIT().dist * (1 + 9 * out * out), yaw: (S.gl.view.yaw || 0) + 0.02 * out });
      S.$ly.querySelector('b').textContent = J.same ? fx(J.au * ease(clamp((k - .1) / .75, 0, 1)), 3) : fx(J.d * ease(clamp((k - .1) / .75, 0, 1)), 1);
      drawStreaks(k); if (S.gl) S.gl.setBloom(k > .5 ? Math.pow(1 - (k - .5) * 2, 1.6) * .85 : k * .7);
    } else S.$gl.style.opacity = String(1 - Math.sin(Math.PI * k));
    if (k >= .5 && !J.swapped) { J.swapped = true; S.i = J.ni; S.spot = null; try { sessionStorage.setItem('ps-oe-i', String(S.i)); } catch {} applyWorld(); paintSheet(); if (!J.rm && S.gl && !S.surface) S.gl.setView({ dist: ORBIT().dist * 10, yaw: 0.2 - 0.5, pitch: 0.22 }); }
    if (k >= 1) {
      S.jump = null; S.$sheet.classList.remove('is-jumping'); S.$jump.style.opacity = '0'; setTimeout(() => S && window.PSAnomalies && window.PSAnomalies.visit('oe'), 2500); S.$gl.style.opacity = ''; setTimeout(() => S && !S.jump && S.$ly.classList.remove('is-on'), J.rm ? 900 : 650);
      if (S.gl && !S.surface) S.gl.setView(ORBIT()); S.gl && S.gl.setBloom(0); try { window.dispatchEvent(new CustomEvent('oe:world', { detail: { i: S.i, id: W[S.i].id } })); } catch {}
      S.$ly.querySelector('b').textContent = J.same ? fx(J.au, 3) : fx(J.d, 1);
    }
  }
  function drawStreaks(k) {
    const c = S.$jump, x = S.jctx; const w = c.width, h = c.height, cx = w / 2, cy = h / 2, R = Math.hypot(w, h) * .55;
    x.clearRect(0, 0, w, h); const inten = Math.sin(Math.PI * k);
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    const J = S.jump, mix = clamp((k - .2) / .55, 0, 1); // streak colours travel from this world's palette to the next one's
    for (const p of S.parts) {
      const ca0 = J.pa[p.c], cb0 = J.pb[p.c], r = Math.round(ca0[0] + (cb0[0] - ca0[0]) * mix), g = Math.round(ca0[1] + (cb0[1] - ca0[1]) * mix), b = Math.round(ca0[2] + (cb0[2] - ca0[2]) * mix);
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
    if (!S.gl || covered() || (S.intro && !S.intro.classList.contains('is-out'))) return;
    // inertia + gentle idle drift (none with reduced motion)
    if (!S.surface && !S.jump) {
      const v = S.gl.view; if (Math.abs(S.vel[0]) + Math.abs(S.vel[1]) > 1e-4) { S.gl.setView({ yaw: v.yaw + S.vel[0], pitch: clamp(v.pitch + S.vel[1], -1.2, 1.2) }); S.vel[0] *= 0.94; S.vel[1] *= 0.94; }
      else if (!S.rm && t - (S.touched || 0) > 3500) { const home = ORBIT().yaw + 0.32 * Math.sin(t / 11000); let dy = Math.atan2(Math.sin(home - v.yaw), Math.cos(home - v.yaw)); const back = t - (S.touched || 0) > 9000 ? 0.012 : 0.0035; S.gl.setView({ yaw: v.yaw + clamp(dy, -1, 1) * back, pitch: v.pitch + (0.24 - v.pitch) * back }); }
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
    if (e.key === 'Escape') { e.preventDefault(); if (S.intro) S.introEnd(); else if (S.pane) closePanels(); else close(); }
    else if (S.pane || S.intro) return; else if (e.key === 'ArrowRight' && !/input|textarea|select/i.test(e.target.tagName)) jump(1);
    else if (e.key === 'ArrowLeft' && !/input|textarea|select/i.test(e.target.tagName)) jump(-1);
    else if (e.key === 'Tab') { const f = [...(S.intro || S.pane || S.root).querySelectorAll('button,a[href],select,input')].filter(n => n.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  };

  /* ---------------------------------------------------------------- open / close */
  function open(opts = {}) {
    if (S) return;
    let i = 0; if (opts.id) i = Math.max(0, W.findIndex(w => w.id === opts.id)); else { try { i = +(sessionStorage.getItem('ps-oe-i') || 0) % N; } catch {} }
    const root = document.createElement('div'); root.className = 'oe'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="oeDialG" x1="0" x2="1"><stop offset="0" stop-color="#5fe3d4"/><stop offset=".6" stop-color="#8d74ff"/><stop offset="1" stop-color="#ff9ec0"/></linearGradient></defs></svg>
      <div class="oe-stage"><canvas class="oe-gl" aria-label="Live 3D visualization of the planet. Drag to spin, pinch to zoom, tap to identify a region." role="img"></canvas><canvas class="oe-jump" aria-hidden="true"></canvas>
        <header class="oe-top"><button type="button" class="oe-ib oe-x" aria-label="Close Other Earths">${IC.x}</button><div class="oe-brand"><small>Other Earths</small><b class="oe-count"></b></div><button type="button" class="oe-ib" data-go="cmp" aria-label="Compare two worlds">${IC3.cmp}</button><button type="button" class="oe-ib" data-go="map" aria-label="Star map of all ten worlds">${IC3.map}</button></header>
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
    paintSheet(); applyWorld(); try { window.dispatchEvent(new CustomEvent('oe:world', { detail: { i: S.i, id: W[S.i].id } })); } catch {}
    const size = () => { if (!S) return; S.gl && S.gl.resize(); const d = Math.min(devicePixelRatio || 1, 1.5); S.$jump.width = Math.round(S.$stage.clientWidth * d); S.$jump.height = Math.round(S.$stage.clientHeight * d); S.ovMap && S.ovMap.resize(); };
    S.ro = new ResizeObserver(size); S.ro.observe(S.$stage); size();
    q('.oe-x').addEventListener('click', close);
    q('.oe-nav.prev').addEventListener('click', () => jump(-1)); q('.oe-nav.next').addEventListener('click', () => jump(1));
    S.$modes.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m === 'surface'); });
    S.$scen.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const w = W[S.i]; S.scen[w.id] = b.dataset.s; S.$gl.classList.remove('is-swap'); void S.$gl.offsetWidth; S.$gl.classList.add('is-swap'); S.gl && S.gl.setScenario(b.dataset.s); paintSheet(); });
    S.$region.addEventListener('click', hideRegion);
    S.$sheet.addEventListener('click', e => { const b = e.target.closest('.oe-dots [data-i]'); if (b) return jump(0, +b.dataset.i); const sp = e.target.closest('[data-spot]'); if (sp) return applySpot(sp.dataset.spot); if (e.target.closest('.oe-play')) demoPlay(); });
    S.$sheet.addEventListener('input', e => { const t = e.target; if (t.classList.contains('oe-tr')) { cancelAnimationFrame(S.demoRaf); demoSet(+t.value / 1000); } else if (t.matches('.oe-scale .oe-range')) t.closest('.oe-scale').style.setProperty('--t', t.value / 100); else if (t.dataset.me) updateMe(); });
    S.$sheet.addEventListener('change', e => { if (e.target.dataset.me) updateMe(); });
    root.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) return goDeck(g.dataset.go); const wv = e.target.closest('[data-warp]'); if (wv) { closePanels(); return jump(0, +wv.dataset.warp); } if (e.target.closest('[data-pane-x]')) closePanels(); });
    if (S.gl) bindStage(); bindSheetSwipe();
    addEventListener('keydown', onKey); document.addEventListener('visibilitychange', onVis);
    setTimeout(() => hint(false), 7000);
    requestAnimationFrame(() => { root.classList.add('is-in'); q('.oe-x').focus({ preventScroll: true }); });
    S.raf = requestAnimationFrame(frame);
    let seen = false; try { seen = !!sessionStorage.getItem('ps-oe-in'); } catch {}
    const after = () => { if (!S) return; setTimeout(() => { if (S && window.PSAnomalies) window.PSAnomalies.visit('oe'); }, 5000); };
    if (!seen && !opts.id && !opts.noIntro) intro(after); else { const a = SA(); if (a) a.tone({ f: 220, to: 440, dur: 0.6, gain: 0.04, type: 'sine', rev: 0.5 }); after(); }
  }
  function close(o = {}) {
    if (!S) return; const s = S; S = null;
    const instant = o.instant || RM(); // on Back iOS is already animating: hide now, release the GPU at idle
    cancelAnimationFrame(s.raf); cancelAnimationFrame(s.demoRaf); s.map3 && s.map3.stop(); s.ovMap && s.ovMap.stop(); s.ro && s.ro.disconnect(); clearTimeout(regionT);
    removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis);
    if (instant) s.root.style.display = 'none'; else s.root.style.transition = 'opacity .18s ease';
    s.root.classList.remove('is-in'); H5.classList.remove('oe-open');
    const release = () => { try { s.gl && s.gl.dispose(); } catch {} s.root.remove(); };
    if (instant) (window.requestIdleCallback || (f => setTimeout(f, 60)))(release, { timeout: 700 }); else setTimeout(release, 200);
    const t = document.getElementById('oe-launch'); (t || s.back) && (t || s.back).focus && (t || s.back).focus({ preventScroll: true });
  }
  window.PSOtherEarths = { open, close, get state() { return S ? { i: S.i, id: W[S.i].id, surface: S.surface, jumping: !!S.jump, quality: S.gl && S.gl.quality } : null; } };
})();
