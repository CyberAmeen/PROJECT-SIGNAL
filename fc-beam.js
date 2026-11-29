/* PROJECT SIGNAL — FIRST CONTACT: THE BEAM-UP (CLEAN SIGNAL part 2).
   From Mission Control the scene darkens, a saucer glides in with its underside lights rippling, a tractor beam falls,
   particles rise, the page lifts away, the camera rises through the beam into the ship, light blooms and the
   briefing space resolves: "Welcome aboard, Cadet."  ~7 s · skippable · once per session · reduced motion: a gentle
   beam-of-light fade. One 2D canvas, capped particles, DPR ≤ 2, nothing allocated per frame except gradients.
   Audio (only when the site's sound is on): a low hum that swells, shimmering beam tones as particles rise,
   a soft whoosh into the ship and a warm chime on arrival. The hub music fades out under it (zone "beam") and the
   First Contact theme fades in after it (zone "fc"), so there are no hard cuts. */
(() => {
  'use strict';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = 7000; // total length (ms)
  const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const easeOut = p => 1 - Math.pow(1 - p, 3);
  const html = document.documentElement;

  const CSS = `.fcb{position:fixed;inset:0;z-index:985;pointer-events:auto;contain:strict}
.fcb canvas{position:absolute;inset:0;width:100%;height:100%}
.fcb-line{position:absolute;left:0;right:0;top:42%;text-align:center;opacity:0;transform:translate3d(0,10px,0);transition:opacity .7s ease,transform .9s cubic-bezier(.2,.8,.2,1);color:#f2f8ff;text-shadow:0 2px 24px rgba(40,110,255,.6)}
.fcb-line small{display:block;font:700 10px/1 ui-monospace,monospace;letter-spacing:.3em;color:#bfe3ff;margin-bottom:10px}
.fcb-line b{font:700 clamp(24px,7vw,38px)/1.15 Oxanium,ui-sans-serif;letter-spacing:.02em}
.fcb.say .fcb-line{opacity:1;transform:none}
.fcb.said .fcb-line{opacity:0;transition:opacity .45s ease}
.fcb.said .fcb-skip{opacity:0;pointer-events:none;transition:opacity .3s}
.fcb:not(.rm) .fcb-line{color:#0b1d4d;text-shadow:0 0 18px rgba(255,255,255,.95),0 0 3px rgba(255,255,255,.9)}
.fcb:not(.rm) .fcb-line small{color:#1d4fa8}
.fcb-skip{position:absolute;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));padding:9px 16px;border-radius:20px;border:1px solid rgba(190,225,255,.4);background:rgba(6,14,30,.55);color:#e6f3ff;font:700 11px/1 Oxanium,ui-sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
.fcb.out{opacity:0;transition:opacity .7s ease}
.fcb.rm{background:radial-gradient(55% 85% at 50% 0%,#9fd4ff 0%,#3f6fc4 38%,#0a1a45 70%,#040a1c 100%);opacity:0;transition:opacity .6s ease}
.fcb.rm.in{opacity:1}.fcb.rm.out{opacity:0}
.wrap{transition:transform 2.4s cubic-bezier(.45,0,.2,1),opacity 2.2s ease}
.fc-lifting .wrap{transform:translate3d(0,-9vh,0) scale(.97);opacity:.18}
@media (prefers-reduced-motion:reduce){.fc-lifting .wrap{transform:none}}`;
  if (!document.getElementById('fcb-css')) { const st = document.createElement('style'); st.id = 'fcb-css'; st.textContent = CSS; document.head.appendChild(st); }

  /* ---------------------------------------------------------------- sound */
  function sound() {
    const SA = window.SignalAudio; if (!SA || !SA.live || !SA.live()) return { at() {}, stop() {} };
    let g; try { g = SA.group(); } catch { return { at() {}, stop() {} }; }
    const c = SA.ctx, t0 = c.currentTime + 0.03, timers = [];
    // the hum: a low saw + sine through a lowpass that opens as the ship arrives, with a 6 Hz ripple matching the lights
    const hum = c.createGain(), lp = c.createBiquadFilter(), trem = c.createGain(), lfo = c.createOscillator(), ld = c.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 140; lp.Q.value = 2.5; hum.gain.value = 0.0001; trem.gain.value = 1;
    lfo.frequency.value = 6; ld.gain.value = 0.18; lfo.connect(ld); ld.connect(trem.gain);
    const oscs = [[55, 'sawtooth', 0.45], [82.4, 'sine', 0.5], [110, 'triangle', 0.18], [164.8, 'sine', 0.06]].map(([f, type, v]) => { const o = c.createOscillator(), k = c.createGain(); o.type = type; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 8; k.gain.value = v; o.connect(k); k.connect(lp); o.start(t0); return o; });
    lp.connect(trem); trem.connect(hum); SA.route(hum, { rev: 0.35 }, g); lfo.start(t0);
    hum.gain.setValueAtTime(0.0001, t0); hum.gain.exponentialRampToValueAtTime(0.05, t0 + 0.7); hum.gain.exponentialRampToValueAtTime(0.08, t0 + 1.8); hum.gain.exponentialRampToValueAtTime(0.16, t0 + 4.2); hum.gain.exponentialRampToValueAtTime(0.0001, t0 + 6.4);
    lp.frequency.setValueAtTime(140, t0); lp.frequency.exponentialRampToValueAtTime(520, t0 + 4.2); lp.frequency.exponentialRampToValueAtTime(1400, t0 + 5.4);
    // beam tones: E Lydian sparkle, more of them as the beam brightens
    const sc = [76, 78, 80, 82, 83, 85, 87, 88, 90, 92], mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    for (let k = 0; k < 26; k++) { const at = 1.9 + Math.pow(k / 26, 0.8) * 3.2 + Math.random() * 0.12; SA.tone({ at: t0 - c.currentTime + at, f: mtof(sc[Math.floor(Math.random() * sc.length)]), dur: 0.7, gain: 0.006 + 0.008 * (k / 26), a: 0.02, pan: (Math.random() - .5) * 1.2, rev: 0.8, dly: 0.45 }, g); }
    // whoosh into the ship
    SA.noise({ at: t0 - c.currentTime + 4.1, f: 300, to: 6000, q: 0.9, dur: 1.5, gain: 0.05, swell: true, rev: 0.6 }, g);
    // arrival chime: warm E major bell bloom
    [64, 68, 71, 76, 80].forEach((m, i) => SA.tone({ at: t0 - c.currentTime + 5.55 + i * 0.07, f: mtof(m), dur: 2.6, gain: 0.03 - i * 0.003, a: 0.008, type: i < 2 ? 'triangle' : 'sine', pan: (i - 2) * 0.2, rev: 0.9, dly: 0.3 }, g));
    return {
      at(name) { if (name === 'skip') { const t = c.currentTime; hum.gain.cancelScheduledValues(t); hum.gain.setValueAtTime(hum.gain.value, t); hum.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); SA.tone({ f: mtof(76), dur: 1.4, gain: 0.02, a: 0.01, rev: 0.9 }, g); } },
      stop() { timers.forEach(clearTimeout); setTimeout(() => { try { oscs.forEach(o => o.stop()); lfo.stop(); } catch {} g.kill(0.6); }, 1600); }
    };
  }

  /* ---------------------------------------------------------------- picture */
  function play({ onArrive } = {}) {
    return new Promise(resolve => {
      const box = document.createElement('div'); box.className = 'fcb'; box.setAttribute('role', 'presentation');
      box.innerHTML = `<canvas aria-hidden="true"></canvas><div class="fcb-line" aria-live="polite"><small>COMMANDER BEAN</small><b>Welcome aboard, Cadet.</b></div><button type="button" class="fcb-skip">Skip</button>`;
      document.body.appendChild(box); html.classList.add('fc-beaming');
      let done = false, arrived = false, raf = 0;
      const snd = sound();
      const arrive = () => { if (arrived) return; arrived = true; try { onArrive && onArrive(); } catch {} };
      const finish = skipped => {
        if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('keydown', onKey); arrive(); if (skipped) snd.at('skip');
        if (!skipped && !box.classList.contains('said')) box.classList.add('say'); html.classList.remove('fc-lifting');
        setTimeout(() => box.classList.add('out'), skipped ? 350 : 900);
        setTimeout(() => { box.remove(); html.classList.remove('fc-beaming'); snd.stop(); resolve(); }, skipped ? 1000 : 1700);
      };
      const skipBtn = box.querySelector('.fcb-skip'); skipBtn.setAttribute('aria-label', 'Skip the beam-up'); skipBtn.addEventListener('click', () => finish(true));
      function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); finish(true); } }
      addEventListener('keydown', onKey);
      try { skipBtn.focus({ preventScroll: true }); } catch {}

      if (RM()) { // a gentle beam-of-light fade, no motion
        box.classList.add('rm'); requestAnimationFrame(() => box.classList.add('in'));
        setTimeout(arrive, 700); setTimeout(() => { box.classList.add('say'); }, 750); setTimeout(() => finish(false), 1900);
        return;
      }
      const cv = box.querySelector('canvas'), ctx = cv.getContext('2d', { alpha: true });
      const d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.scale(d, d);
      const cx = W / 2, sy = H * 0.2, sw = Math.min(W * 0.62, 300); // saucer centre and width
      const N = W < 500 ? 110 : 160, P = Array.from({ length: N }, () => ({ x: (Math.random() - .5), y: Math.random(), v: .18 + Math.random() * .32, r: .6 + Math.random() * 1.6, tw: Math.random() * 6.283 }));
      const STARS = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + .2, a: Math.random() }));
      const t0 = performance.now(); let lifted = false, last = t0;

      function saucer(x, y, w, t, lights) {
        const h = w * 0.22;
        // underside glow
        let g = ctx.createRadialGradient(x, y + h * .35, 0, x, y + h * .35, w * .55); g.addColorStop(0, `rgba(150,220,255,${.35 * lights})`); g.addColorStop(1, 'rgba(150,220,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y + h * .35, w * .55, h * 1.1, 0, 0, 6.283); ctx.fill();
        // dome
        g = ctx.createLinearGradient(x, y - h * 1.1, x, y); g.addColorStop(0, 'rgba(200,235,255,.9)'); g.addColorStop(1, 'rgba(60,110,170,.6)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y - h * .15, w * .2, h * .9, 0, Math.PI, 0); ctx.fill();
        // hull
        g = ctx.createLinearGradient(x, y - h * .5, x, y + h * .5); g.addColorStop(0, '#cfd8e6'); g.addColorStop(.45, '#7d8aa0'); g.addColorStop(.55, '#3c4558'); g.addColorStop(1, '#1b2130'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, w * .5, h * .5, 0, 0, 6.283); ctx.fill();
        ctx.strokeStyle = 'rgba(220,240,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y - h * .04, w * .5, h * .36, 0, Math.PI * .05, Math.PI * .95, true); ctx.stroke();
        // rim lights rippling in sequence
        const n = 11; for (let i = 0; i < n; i++) { const a = Math.PI * (0.08 + 0.84 * i / (n - 1)), lx = x - Math.cos(a) * w * .44, ly = y + Math.sin(a) * h * .3; const ph = (Math.sin(t / 140 - i * .75) + 1) / 2, k = lights * (.25 + .75 * ph);
          ctx.fillStyle = `rgba(${180 + 60 * ph | 0},${230},255,${k})`; ctx.beginPath(); ctx.arc(lx, ly, 1.6 + 2 * ph * lights, 0, 6.283); ctx.fill(); }
      }

      const frame = now => {
        const t = now - t0, dt = Math.min(50, now - last); last = now;
        ctx.clearRect(0, 0, W, H);
        // 1) the scene darkens (the hub stays faintly visible beneath)
        const dark = seg(t, 0, 900), toStars = seg(t, 3600, 5000);
        const clear = 1 - seg(t, 5800, 6700); // after arrival the veil lifts off the briefing space
        ctx.fillStyle = `rgba(2,4,12,${(.62 * ease(dark) + .38 * toStars) * clear})`; ctx.fillRect(0, 0, W, H);
        if (dark > .3 && clear > 0) for (const s of STARS) { ctx.fillStyle = `rgba(220,235,255,${(.25 + .5 * Math.abs(Math.sin(t / 900 + s.a * 6))) * (dark - .3) * clear})`; ctx.fillRect(s.x, s.y, s.r, s.r); }
        // 2) the saucer glides in (from upper left, settling above the planet), then 4) the camera rises into it
        const glide = easeOut(seg(t, 350, 2100)), rise = ease(seg(t, 3900, 5600));
        const zoom = 1 + rise * 9, sx = -sw + (cx + sw) * glide, syy = -H * .12 + (sy + H * .12) * glide + rise * H * .28, lights = seg(t, 900, 1700);
        // 3) the beam: a soft cone from the underside to the bottom, bands sliding upward, particles rising
        const beam = ease(seg(t, 1800, 2800)) * (1 - .3 * rise);
        if (beam > 0) {
          const top = syy + sw * zoom * .1, wt = sw * zoom * .26, wb = W * (.6 + .5 * rise);
          ctx.save(); ctx.beginPath(); ctx.moveTo(sx - wt, top); ctx.lineTo(sx + wt, top); ctx.lineTo(sx + wb, H); ctx.lineTo(sx - wb, H); ctx.closePath(); ctx.clip();
          let g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, `rgba(190,235,255,${.55 * beam})`); g.addColorStop(.5, `rgba(120,200,255,${.22 * beam})`); g.addColorStop(1, `rgba(100,180,255,${.1 * beam})`); ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top);
          for (let b = 0; b < 7; b++) { const y = top + (((b / 7) - t / 2600) % 1 + 1) % 1 * (H - top); ctx.fillStyle = `rgba(220,245,255,${.07 * beam})`; ctx.fillRect(0, y, W, 6 + b % 3 * 4); }
          for (const p of P) { p.y -= p.v * dt / 1000 * (1 + 2 * rise); if (p.y < 0) { p.y = 1; p.x = (Math.random() - .5); }
            const yy = top + p.y * (H - top), half = wt + (wb - wt) * p.y, xx = sx + p.x * 2 * half * .9, tw = .55 + .45 * Math.sin(t / 220 + p.tw);
            ctx.fillStyle = `rgba(230,248,255,${beam * tw * (.35 + .65 * (1 - p.y))})`; ctx.beginPath(); ctx.arc(xx, yy, p.r, 0, 6.283); ctx.fill(); }
          ctx.restore();
          if (!lifted && t > 2200) { lifted = true; html.classList.add('fc-lifting'); } // the page lifts away, pulled up the beam
        }
        if (rise < .96) saucer(sx, syy, sw * zoom, t, lights);
        // 5) light bloom, then the briefing space resolves
        const bloom = seg(t, 4800, 5600) * (1 - seg(t, 5900, T));
        if (bloom > 0) { const g = ctx.createRadialGradient(cx, H * .45, 0, cx, H * .45, Math.max(W, H) * .8); g.addColorStop(0, `rgba(235,248,255,${bloom})`); g.addColorStop(.6, `rgba(170,215,255,${.85 * bloom})`); g.addColorStop(1, `rgba(60,110,200,${.7 * bloom})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
        if (t > 5300) arrive();   // the briefing opens under the bloom
        if (t > 5000 && !box.classList.contains('say')) box.classList.add('say');   // the line lands in the bloom…
        if (t > 5850 && !box.classList.contains('said')) box.classList.add('said'); // …and leaves before the briefing shows
        if (t < T) raf = requestAnimationFrame(frame); else finish(false);
      };
      raf = requestAnimationFrame(frame);
    });
  }
  window.PSBeam = { play };
})();
