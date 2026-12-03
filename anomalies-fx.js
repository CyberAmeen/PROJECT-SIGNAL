/* PROJECT SIGNAL — ANOMALIES fx (lazy, loaded on the first spawn). Original SVG art + flight + capture + foil card. */
(() => {
  'use strict';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 64×64 art. "c" = tier colour (currentColor); "k" = soft fill; "w" = light core
  const ART = {
    probe: '<circle cx="32" cy="30" r="8" class="k"/><path class="s" d="M24 30H10M40 30h14M32 38v10"/><path class="s d" d="M10 24v12M54 24v12"/><path class="s" d="M26 48h12"/><circle cx="32" cy="30" r="2" class="w"/>',
    sail: '<path class="k" d="M14 50L32 10l18 40z"/><path class="s d" d="M32 10v40M20 38h24"/><path class="s" d="M32 50c-2 4-6 6-10 6"/><circle cx="32" cy="24" r="2" class="w"/>',
    spore: '<circle cx="32" cy="32" r="9" class="k"/><path class="s" d="M32 8v10M32 46v10M8 32h10M46 32h10M15 15l7 7M42 42l7 7M49 15l-7 7M22 42l-7 7"/><circle cx="32" cy="32" r="2.5" class="w"/>',
    stamp: '<rect x="14" y="36" width="36" height="10" rx="2" class="k"/><path class="k" d="M26 36V24a6 6 0 0 1 12 0v12z"/><path class="s d" d="M12 54h40"/><path class="s" d="M18 41h28"/>',
    clip: '<path class="s" d="M24 50V18a8 8 0 0 1 16 0v28a5 5 0 0 1-10 0V22"/><path class="s d" d="M12 30h6M46 30h6"/><circle cx="32" cy="12" r="2" class="w"/>',
    redact: '<rect x="10" y="26" width="44" height="12" rx="2" class="k"/><path class="s d" d="M12 20h40M12 44h28"/><circle cx="50" cy="44" r="2" class="w"/>',
    safe: '<rect x="14" y="14" width="36" height="36" rx="5" class="k"/><circle cx="32" cy="32" r="9" class="s"/><path class="s" d="M32 23v4M32 37v4M23 32h4M37 32h4"/><circle cx="32" cy="32" r="2" class="w"/>',
    sat: '<rect x="27" y="27" width="10" height="10" class="k"/><path class="k" d="M10 28h14v8H10zM40 28h14v8H40z"/><path class="s d" d="M17 28v8M47 28v8"/><circle cx="32" cy="32" r="2" class="w"/><path class="s" d="M32 27v-8"/>',
    aurora: '<path class="s" d="M8 40c8-14 16 6 24-8s16 6 24-10"/><path class="s d" d="M8 48c8-14 16 6 24-8s16 6 24-10"/><circle cx="52" cy="18" r="2" class="w"/>',
    skater: '<circle cx="32" cy="32" r="16" class="k"/><path class="s" d="M32 16a16 16 0 0 1 0 32"/><circle cx="32" cy="16" r="3" class="w"/><path class="s d" d="M16 54h32"/>',
    cadet: '<path class="w" d="M32 16l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"/><path class="s" d="M22 46l10 5 10-5"/>',
    gull: '<path class="s" d="M10 34c8-8 14-8 22 0 8-8 14-8 22 0"/><circle cx="32" cy="35" r="2" class="w"/><path class="s d" d="M18 46h28"/>',
    badge: '<circle cx="32" cy="30" r="14" class="k"/><path class="w" d="M32 21l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z"/><path class="s" d="M24 42l-4 12 12-6 12 6-4-12"/>',
    sun: '<circle cx="32" cy="32" r="10" class="k"/><path class="s" d="M32 10v8M32 46v8M10 32h8M46 32h8M16 16l6 6M42 42l6 6M48 16l-6 6M16 48l6-6"/><path class="s d" d="M28 30h2M34 30h2M28 36q4 3 8 0"/>',
    trace: '<path class="s" d="M8 40c6 0 6-16 12-16s6 22 12 22 6-28 12-28 6 14 12 14"/><circle cx="56" cy="32" r="2.5" class="w"/>',
    keyhole: '<circle cx="28" cy="26" r="7" class="k"/><path class="k" d="M25 30h6l2 14h-10z"/><path class="s d" d="M36 20l16-8M38 26l18-2"/><circle cx="54" cy="12" r="2" class="w"/>',
    gate: '<circle cx="32" cy="32" r="18" class="s"/><circle cx="32" cy="32" r="11" class="s d"/><circle cx="32" cy="32" r="4" class="w"/><path class="s" d="M32 10v4M32 50v4M10 32h4M50 32h4"/>',
    frog: '<ellipse cx="32" cy="38" rx="16" ry="10" class="k"/><circle cx="24" cy="26" r="5" class="k"/><circle cx="40" cy="26" r="5" class="k"/><circle cx="24" cy="26" r="2" class="w"/><circle cx="40" cy="26" r="2" class="w"/><path class="s" d="M26 42q6 4 12 0"/>',
    buoy: '<path class="k" d="M24 42h16l-3-18h-10z"/><path class="s" d="M32 24V12"/><circle cx="32" cy="10" r="3" class="w"/><path class="s d" d="M8 48c6-4 10 4 16 0s10 4 16 0 10 4 16 0"/>',
    mote: '<circle cx="32" cy="32" r="7" class="w"/><circle cx="32" cy="32" r="14" class="k"/><path class="s" d="M32 12v6M32 46v6M12 32h6M46 32h6"/>',
    moth: '<path class="k" d="M32 30C20 14 8 18 10 30s14 10 22 4c8 6 20 8 22-4s-10-16-22 0z"/><path class="s" d="M32 26v18M30 24l-4-6M34 24l4-6"/><path class="s d" d="M14 26h6M15 30h8M44 26h6M41 30h8"/>',
    pin: '<path class="k" d="M32 54C22 40 18 34 18 26a14 14 0 0 1 28 0c0 8-4 14-14 28z"/><circle cx="32" cy="26" r="5" class="w"/><path class="s d" d="M24 56h16"/>',
    wisp: '<path class="s" d="M14 44c6-14 22-6 18-18-3-8-14-4-10 4 3 6 14 4 16-4 3-10 14-12 16-4"/><circle cx="48" cy="22" r="3" class="w"/>',
    ping: '<circle cx="32" cy="32" r="4" class="w"/><circle cx="32" cy="32" r="12" class="s"/><circle cx="32" cy="32" r="21" class="s d"/>',
    saucer: '<ellipse cx="32" cy="36" rx="22" ry="7" class="k"/><path class="k" d="M20 34c2-9 22-9 24 0"/><circle cx="24" cy="37" r="1.6" class="w"/><circle cx="32" cy="38" r="1.6" class="w"/><circle cx="40" cy="37" r="1.6" class="w"/>',
    mite: '<ellipse cx="32" cy="34" rx="10" ry="13" class="k"/><path class="s" d="M22 28l-8-4M22 34h-9M22 40l-8 4M42 28l8-4M42 34h9M42 40l8 4M28 21l-3-6M36 21l3-6"/><path class="s d" d="M27 32h10M27 37h10"/>',
    blip: '<rect x="26" y="26" width="12" height="12" class="w"/><path class="s d" d="M14 32h6M44 32h6M32 14v6M32 44v6"/>',
    fly: '<ellipse cx="32" cy="38" rx="6" ry="9" class="w"/><path class="k" d="M30 30c-10-12-20-4-14 4 4 4 10 0 14-4zM34 30c10-12 20-4 14 4-4 4-10 0-14-4z"/><path class="s" d="M30 24l-3-6M34 24l3-6"/>',
    orbiter: '<rect x="27" y="27" width="10" height="10" class="w"/><rect x="8" y="29" width="15" height="6" class="k"/><rect x="41" y="29" width="15" height="6" class="k"/><path class="s" d="M23 32h4M37 32h4M32 27v-8"/><circle cx="32" cy="17" r="2.5" class="w"/>',
    cat: '<path class="k" d="M18 46V26l6-8 4 8h8l4-8 6 8v20z"/><rect x="24" y="30" width="5" height="4" class="w"/><rect x="35" y="30" width="5" height="4" class="w"/><path class="s d" d="M14 38h8M42 38h8M46 46c6 0 8-6 6-10"/>',
    compass: '<circle cx="32" cy="32" r="18" class="k"/><path class="w" d="M32 16l5 16-5 16-5-16z"/><circle cx="32" cy="32" r="18" class="s"/>',
    fish: '<path class="k" d="M12 34c8-12 26-12 34 0-8 12-26 12-34 0z"/><path class="k" d="M46 34l10-8v16z"/><path class="s" d="M24 24c0-8 8-10 12-14"/><circle cx="37" cy="10" r="3.5" class="w"/><circle cx="20" cy="32" r="2" class="w"/>',
    ringship: '<ellipse cx="32" cy="32" rx="24" ry="10" class="s"/><ellipse cx="32" cy="32" rx="17" ry="6" class="s d"/><circle cx="12" cy="30" r="2" class="w"/><circle cx="52" cy="34" r="2" class="w"/>',
    twin: '<circle cx="24" cy="32" r="8" class="k"/><circle cx="40" cy="32" r="8" class="k"/><circle cx="24" cy="32" r="3" class="w"/><circle cx="40" cy="32" r="3" class="w"/><path class="s d" d="M24 18v-4M40 18v-4M24 46v4M40 46v4"/>',
    candle: '<rect x="26" y="30" width="12" height="22" rx="2" class="k"/><path class="w" d="M32 12c6 7 5 14 0 16-5-2-6-9 0-16z"/><path class="s d" d="M20 52h24"/>',
    crane: '<path class="k" d="M8 38l22-6 6-18 6 18 14 4-16 4-6 12-4-12z"/><path class="s" d="M36 14l-6 18M42 32l-12 0"/>',
    eel: '<path class="s" d="M6 40c8-16 16 8 24-6s16 6 24-8"/><path class="s d" d="M8 46c8-14 16 8 24-6s16 6 24-8"/><circle cx="54" cy="26" r="3" class="w"/>',
    beetle: '<ellipse cx="32" cy="36" rx="13" ry="16" class="k"/><path class="s" d="M32 20v32"/><circle cx="32" cy="36" r="6" class="s"/><path class="s" d="M32 36v-4M32 36l3 2"/><path class="s d" d="M19 30l-7-3M19 40l-8 2M45 30l7-3M45 40l8 2"/>',
    squid: '<path class="k" d="M20 30c0-16 24-16 24 0v6H20z"/><path class="s" d="M22 36c-2 8-6 12-8 18M28 36c0 8-2 12-2 18M36 36c0 8 2 12 2 18M42 36c2 8 6 12 8 18"/><circle cx="28" cy="28" r="2" class="w"/><circle cx="36" cy="28" r="2" class="w"/>',
    whale: '<path class="k" d="M6 36c4-12 26-18 40-8 4 3 6 2 10-4 0 8-2 12-6 14-6 10-34 12-44-2z"/><circle cx="18" cy="34" r="2" class="w"/><path class="s d" d="M20 20c2-4 0-8 4-10M26 22c2-4 6-6 4-10"/>',
    jack: '<circle cx="32" cy="36" r="16" class="k"/><path class="w" d="M24 32l4-5 4 5zM34 32l4-5 4 5zM22 40c6 6 14 6 20 0l-4 2-2-2-2 2-2-2-2 2-2-2z"/><path class="s" d="M32 20c0-6 4-8 6-8"/>',
    teacup: '<path class="k" d="M14 30h30l-4 16H18z"/><path class="s" d="M44 33c8 0 8 9 0 9"/><ellipse cx="29" cy="50" rx="20" ry="4" class="s"/><path class="s d" d="M22 22c0-4 4-4 4-8M30 22c0-4 4-4 4-8"/>',
    stag: '<path class="k" d="M24 52V34l-6-6 6-2 8 4 8-4 6 2-6 6v18z"/><path class="s" d="M26 26l-8-12M22 20l-8-2M38 26l8-12M42 20l8-2M20 16l-2-6M44 16l2-6"/><circle cx="18" cy="14" r="2" class="w"/><circle cx="46" cy="14" r="2" class="w"/><circle cx="14" cy="18" r="1.6" class="w"/><circle cx="50" cy="18" r="1.6" class="w"/>',
    moonmoth: '<path class="k" d="M32 30C18 8 4 18 10 32c6 12 16 6 22 0 6 6 16 12 22 0 6-14-8-24-22-2z"/><circle cx="20" cy="26" r="4" class="w"/><circle cx="44" cy="26" r="4" class="w"/><path class="s" d="M32 26v20M26 46l-4 10M38 46l4 10"/>',
    keeper: '<path class="k" d="M22 54V24a10 10 0 0 1 20 0v30z"/><circle cx="32" cy="22" r="4" class="w"/><path class="s" d="M14 30l8 2M50 30l-8 2M16 40h6M42 40h6"/><path class="s d" d="M32 6v6"/>',
    spark: '<path class="w" d="M32 8l5 19 19 5-19 5-5 19-5-19-19-5 19-5z"/><circle cx="32" cy="32" r="16" class="s d"/>',
    eye: '<path class="k" d="M6 32c10-14 42-14 52 0-10 14-42 14-52 0z"/><circle cx="32" cy="32" r="9" class="s"/><circle cx="32" cy="32" r="4" class="w"/><path class="s d" d="M32 12v-6M18 16l-4-5M46 16l4-5"/>'
  };
  const svg = (a, cls = '') => `<svg class="an-art ${cls}" viewBox="0 0 64 64" aria-hidden="true">${ART[a.art] || ART.mote}</svg>`;

  function sound(kind) {
    const s = window.SignalAudio; if (!s || !s.live || !s.live()) return;
    try {
      if (kind === 'in') { s.tone({ f: 2093, dur: 0.6, gain: 0.012, a: 0.01, rev: 0.8, dly: 0.3, pan: -0.4 }); s.tone({ at: 0.12, f: 2637, dur: 0.6, gain: 0.01, a: 0.01, rev: 0.8, pan: 0.4 }); }
      if (kind === 'cap') { s.noise({ f: 300, to: 6000, q: 0.8, dur: 0.35, gain: 0.05, a: 0.01 }); s.impact({ at: 0.3, gain: 0.22 }); [0, 4, 7, 11, 14, 19].forEach((st, i) => s.tone({ at: 0.36 + i * 0.06, f: 783.99 * Math.pow(2, st / 12), dur: 1.6, gain: 0.02, type: 'triangle', a: 0.003, rev: 0.85, dly: 0.25 })); }
    } catch {}
  }

  let layer = null;
  function run(a, where, tier, done) {
    if (!layer) { layer = document.createElement('div'); layer.className = 'an-layer'; layer.setAttribute('aria-live', 'polite'); document.body.appendChild(layer); }
    const b = document.createElement('button'); b.type = 'button'; b.className = `an an--${a.tier}`;
    b.setAttribute('aria-label', `Anomaly spotted: ${a.name}. Tap to capture. A playful collectible, not evidence.`);
    b.innerHTML = `<span class="an-glow" aria-hidden="true"></span>${svg(a)}`;
    layer.appendChild(b); sound('in');
    const vw = innerWidth, vh = innerHeight, top = Math.random() < 0.55, y = (top ? 0.12 + Math.random() * 0.08 : 0.72 + Math.random() * 0.1) * vh, ltr = Math.random() < 0.5;
    let anim, finished = false;
    const end = () => { if (finished) return; finished = true; b.classList.add('out'); setTimeout(() => { b.remove(); done(); }, 500); };
    if (RM()) {
      b.style.transform = `translate3d(${ltr ? 18 : vw - 78}px,${y}px,0)`; b.classList.add('rm');
      setTimeout(() => { if (!b.classList.contains('cap')) end(); }, 9000);
    } else {
      const x0 = ltr ? -70 : vw + 10, x1 = ltr ? vw + 10 : -70, dur = 7000 + Math.random() * 4500, kf = [];
      for (let i = 0; i <= 8; i++) { const p = i / 8, x = x0 + (x1 - x0) * p, yy = y + Math.sin(p * Math.PI * 2.2 + (ltr ? 0 : 1.4)) * 26 + (i === 4 ? -14 : 0); kf.push({ transform: `translate3d(${x.toFixed(1)}px,${yy.toFixed(1)}px,0) rotate(${(Math.sin(p * 9) * 8).toFixed(1)}deg)`, offset: p }); }
      anim = b.animate(kf, { duration: dur, easing: 'linear', fill: 'forwards' }); anim.onfinish = () => { if (!b.classList.contains('cap')) end(); };
    }
    b.addEventListener('click', () => capture(a, where, tier, b, anim, done), { once: true });
  }
  function capture(a, where, tier, b, anim, done) {
    try { const PN = window.PSNative; if (PN && PN.isNative) PN.haptic(tier === 'mythic' || tier === 'legendary' ? 'heavy' : 'success'); } catch {}
    const r = b.getBoundingClientRect(); if (anim) anim.pause();
    b.style.transform = `translate3d(${r.left}px,${r.top}px,0)`; if (anim) anim.cancel();
    b.classList.add('cap'); b.disabled = true; sound('cap');
    const A = window.PSAgent; let count = 1;
    if (A) A.update(s => { const p = s.codex[a.id]; count = (p ? p.n || 1 : 0) + 1; s.codex[a.id] = { at: p ? p.at : Date.now(), last: Date.now(), where, n: p ? count : 1 }; });
    const have = A ? Object.keys(A.state.codex).length : 1, total = window.PSAnomalies.list.length;
    setTimeout(() => { b.remove(); card(a, tier, have, total, done); }, RM() ? 60 : 640);
  }
  function card(a, tier, have, total, done) {
    const c = document.createElement('div'); c.className = `an-cardwrap an--${a.tier}`; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', `Captured ${a.name}`);
    c.innerHTML = `<div class="an-card">${foil()}<span class="an-tier">${tier.label}</span>${svg(a, 'big')}<b>${a.name}</b><p>${a.line}</p><span class="an-file">FILED TO YOUR CODEX · ${have} / ${total}</span><small>ANOMALY — a playful collectible, not evidence.</small></div>`;
    layer.appendChild(c); requestAnimationFrame(() => c.classList.add('in'));
    const card = c.querySelector('.an-card'); const off = bindFoil(card);
    const close = () => { if (c.classList.contains('bye')) return; c.classList.add('bye'); off(); setTimeout(() => { c.remove(); done(); }, 420); };
    c.addEventListener('click', close); setTimeout(close, 5200);
    try { window.PSAgent && window.PSAgent.render && window.PSAgent.render(); } catch {}
  }
  const foil = () => '<span class="an-foil" aria-hidden="true"><i></i><i></i></span>';
  // foil follows the finger / mouse / device tilt (transform + CSS vars only)
  function bindFoil(el) {
    if (RM()) return () => {};
    let raf = 0, tx = 0.5, ty = 0.5;
    const set = () => { raf = 0; el.style.setProperty('--mx', tx.toFixed(3)); el.style.setProperty('--my', ty.toFixed(3)); el.style.transform = `perspective(700px) rotateY(${((tx - 0.5) * 16).toFixed(2)}deg) rotateX(${((0.5 - ty) * 12).toFixed(2)}deg)`; };
    const mv = e => { const r = el.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; tx = Math.min(1, Math.max(0, (p.clientX - r.left) / r.width)); ty = Math.min(1, Math.max(0, (p.clientY - r.top) / r.height)); raf || (raf = requestAnimationFrame(set)); };
    addEventListener('pointermove', mv, { passive: true }); addEventListener('touchmove', mv, { passive: true });
    let un = null; const M = window.PSMotion; if (M && M.subscribe) un = M.subscribe(o => { if (o && o.gamma != null) { tx = Math.min(1, Math.max(0, 0.5 + o.gamma / 50)); ty = Math.min(1, Math.max(0, 0.5 + (o.beta - 40) / 60)); raf || (raf = requestAnimationFrame(set)); } });
    let t0 = performance.now(), idle = 0; const drift = () => { const t = (performance.now() - t0) / 1000; tx = 0.5 + Math.sin(t * 0.9) * 0.3; ty = 0.5 + Math.cos(t * 0.7) * 0.25; set(); idle = requestAnimationFrame(drift); };
    idle = requestAnimationFrame(drift); const stopDrift = () => { cancelAnimationFrame(idle); removeEventListener('pointermove', stopDrift); }; addEventListener('pointermove', stopDrift, { once: true });
    return () => { removeEventListener('pointermove', mv); removeEventListener('touchmove', mv); cancelAnimationFrame(raf); cancelAnimationFrame(idle); un && un(); };
  }
  window.PSAnomFX = { run, svg, foil, bindFoil, ART };
})();
