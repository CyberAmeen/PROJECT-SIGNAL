/* THE SIGNAL — AN ORIGINAL STORY (FICTION). Engine (lazy): fragment viewer, location beacons, transmission log.
 * Ultraviolet transmission styling so it can never be mistaken for the site's factual reporting. */
(() => {
  'use strict';
  const D = window.PSSignalData, A = window.PSAgent, C = window.PSClock; if (!D || !A || !C) return;
  const F = D.f, RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const avail = () => Math.max(0, Math.min(F.length, C.day()));
  const got = n => !!A.state.log[n];
  const SA = () => { const s = window.SignalAudio; return s && s.live && s.live() ? s : null; };
  const sfx = {
    rx() { const s = SA(); if (!s) return; s.noise({ f: 6000, to: 900, q: 0.8, dur: 0.6, gain: 0.05, a: 0.01 }); [0, 3, 7, 10].forEach((st, i) => s.tone({ at: 0.15 + i * 0.09, f: 466.16 * Math.pow(2, st / 12), dur: 1.4, gain: 0.02, type: 'triangle', a: 0.004, rev: 0.85, dly: 0.3 })); },
    beacon() { const s = SA(); if (!s) return; s.tone({ f: 1864.66, dur: 0.12, gain: 0.02, type: 'square', lp: 3000, a: 0.002, rev: 0.6 }); s.tone({ at: 0.18, f: 1864.66, dur: 0.12, gain: 0.02, type: 'square', lp: 3000, a: 0.002, rev: 0.6 }); },
    ok() { const s = SA(); if (!s) return; [0, 4, 7, 12].forEach((st, i) => s.tone({ at: i * 0.07, f: 587.33 * Math.pow(2, st / 12), dur: 1.2, gain: 0.025, a: 0.004, rev: 0.8 })); },
    no() { const s = SA(); s && s.tone({ f: 220, to: 160, dur: 0.25, gain: 0.04, type: 'sawtooth', lp: 800, a: 0.004 }); }
  };

  /* ---------------------------------------------------------------- art (original, procedural SVG) */
  function wave(pulses, seed) {
    const W = 600, H = 120, mid = 60; let d = `M0 ${mid}`; const T = 32;
    for (let x = 0; x <= W; x += 3) {
      const t = x / W * T; let y = Math.sin(x * 0.21 + seed) * 3 + Math.sin(x * 0.047) * 2;
      for (const p of pulses) { const k = t - p; if (k > -0.35 && k < 0.6) y += Math.sin(k * 40) * 34 * Math.exp(-Math.abs(k) * 6); }
      d += ` L${x} ${(mid - y).toFixed(1)}`;
    }
    const ticks = pulses.map(p => `<text x="${p / T * W}" y="114" text-anchor="middle">${p}</text>`).join('');
    return `<svg class="sg-wave" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="g" d="M0 60H600"/><path class="w" d="${d}"/><g class="tk">${ticks}</g><rect class="sw" x="0" y="0" width="3" height="104"/></svg>`;
  }
  function rng(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  const ART = {
    spheres() { const r = rng(1561); let s = ''; for (let i = 0; i < 42; i++) { const x = 30 + r() * 540, y = 20 + r() * 220, k = 4 + r() * 10; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${k.toFixed(1)}" class="${r() < 0.35 ? 'b' : 'a'}"/>`; } return `<svg viewBox="0 0 600 260" class="sg-art"><circle cx="300" cy="130" r="34" class="sun"/>${s}</svg>`; },
    list() { const r = rng(11); let s = '', prev = null; for (let i = 0; i < 24; i++) { const x = 40 + i * 22 + r() * 10, y = 210 - Math.pow(i / 23, 1.6) * 170 + r() * 26; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="3.4" class="a"/>`; if (prev) s += `<path class="ln" d="M${prev} L${x.toFixed(0)} ${y.toFixed(0)}"/>`; prev = `${x.toFixed(0)} ${y.toFixed(0)}`; } return `<svg viewBox="0 0 600 260" class="sg-art"><text x="40" y="250" class="lbl">10,000 YEARS →</text>${s}</svg>`; },
    spiral() { let d = '', pts = ''; for (let i = 0; i <= 300; i++) { const a = i * 0.075, rr = 6 + i * 0.38, x = 300 + Math.cos(a) * rr, y = 130 + Math.sin(a) * rr * 0.92; d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); if (i % 37 === 0 && i < 296) pts += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="a"/>`; } return `<svg viewBox="0 0 600 260" class="sg-art"><path class="ln" d="${d}"/>${pts}<circle cx="${(300 + Math.cos(22.5) * 120).toFixed(1)}" cy="${(130 + Math.sin(22.5) * 110).toFixed(1)}" r="6" class="open"/></svg>`; },
    note() { return `<svg viewBox="0 0 600 260" class="sg-art"><rect x="150" y="34" width="300" height="190" rx="4" class="paper" transform="rotate(-3 300 130)"/><text x="300" y="118" class="hand" text-anchor="middle" transform="rotate(-3 300 130)">KEEP THE ARRAY</text><text x="300" y="160" class="hand" text-anchor="middle" transform="rotate(-3 300 130)">POINTED.</text><text x="392" y="200" class="hand s" text-anchor="middle" transform="rotate(-3 300 130)">— B.</text></svg>`; },
    formation() { const p = [[300, 90], [255, 120], [345, 120], [210, 150], [390, 150]]; return `<svg viewBox="0 0 600 260" class="sg-art"><rect x="0" y="0" width="600" height="260" class="cam"/>${p.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" class="l"/>`).join('')}<path class="roof" d="M0 230 L180 214 L420 214 L600 230 V260 H0Z"/><text x="18" y="26" class="osd">CAM-ROOF  ● REC  [POWER: OFF]</text><text x="582" y="26" class="osd" text-anchor="end">+30D 02:14:00</text></svg>`; },
    overhead() { return `<svg viewBox="0 0 600 260" class="sg-art"><rect width="600" height="260" class="cam"/><rect x="230" y="90" width="140" height="90" class="bld"/><circle cx="410" cy="110" r="38" class="dish"/><path class="ln" d="M410 110 L440 82"/><rect x="250" y="112" width="14" height="10" class="win"/><text x="18" y="26" class="osd">NADIR VIEW · ALT UNKNOWN</text><text x="582" y="26" class="osd" text-anchor="end">TONIGHT 23:59</text></svg>`; },
    watchers() { const L = ['VAL CAMONICA', 'NEBRA', 'NUREMBERG', 'BASEL', 'KYOTO COAST', 'SACRAMENTO', 'AURORA', 'WASHINGTON', 'FARMINGTON', 'TEHRAN', 'HESSDALEN', 'PHOENIX', 'ATLANTIC RANGES', 'PROJECT SIGNAL — 1 STATION']; return `<svg viewBox="0 0 600 260" class="sg-art"><g class="roll">${L.map((t, i) => `<text x="300" y="${40 + i * 30}" text-anchor="middle" class="${i === L.length - 1 ? 'last' : 'row'}">${t}</text>`).join('')}</g></svg>`; },
    earth() { const r = rng(30); let st = ''; for (let i = 0; i < 70; i++) st += `<circle cx="${(r() * 600).toFixed(0)}" cy="${(r() * 260).toFixed(0)}" r="${(r() * 1.1 + 0.3).toFixed(1)}" class="s"/>`; return `<svg viewBox="0 0 600 260" class="sg-art">${st}<circle cx="300" cy="130" r="74" class="earth"/><circle cx="276" cy="112" r="3" class="me"/></svg>`; }
  };

  /* ---------------------------------------------------------------- viewer */
  let el = null, cur = 0, lastFocus = null;
  function build() {
    el = document.createElement('div'); el.className = 'hk-modal sg-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'sg-h');
    el.innerHTML = `<div class="hk-scrim" data-x></div><section class="hk-sheet sg-sheet"><header class="hk-head"><div><span class="sg-label">${esc(D.label)}</span><h2 id="sg-h"></h2></div><button class="hk-x" type="button" data-x aria-label="Close">${PSI('close','signal')}</button></header><div class="hk-scroll sg-body"></div><footer class="sg-foot"><button type="button" class="hk-btn" data-prev>‹ PREV</button><button type="button" class="hk-btn" data-log>TRANSMISSION LOG</button><button type="button" class="hk-btn" data-next>NEXT ›</button></footer></section>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('[data-x]')) return close();
      if (t.closest('[data-prev]')) return step(-1);
      if (t.closest('[data-next]')) return step(1);
      if (t.closest('[data-log]')) return showLog();
      const o = t.closest('[data-open]'); if (o) return show(+o.dataset.open);
      const g = t.closest('[data-go]'); if (g) { close(); goTo(F[+g.dataset.go - 1]); return; }
      const sub = t.closest('[data-solve]'); if (sub) return solve(+sub.dataset.solve);
    });
    el.addEventListener('submit', e => { e.preventDefault(); const f = e.target.closest('[data-cf]'); if (f) solve(+f.dataset.cf); });
    document.addEventListener('keydown', e => { if (el && !el.hidden && e.key === 'Escape') { e.preventDefault(); close(); } });
  }
  function openModal() { if (!el) build(); if (!el.hidden && el.classList.contains('in')) return; lastFocus = document.activeElement; el.hidden = false; document.documentElement.classList.add('hk-lock'); requestAnimationFrame(() => el.classList.add('in')); setTimeout(() => el.querySelector('.hk-x').focus({ preventScroll: true }), 60); }
  function close() { if (!el || el.hidden) return; el.classList.remove('in'); setTimeout(() => { el.hidden = true; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }, RM() ? 0 : 260); }
  function frag(f) {
    const agent = A.id, line = s => esc(s).replace('{AGENT}', `<b class="sg-me">${esc(agent)}</b>`);
    let body = '';
    if (f.type === 'wave') body = `<div class="sg-card sg-w">${wave(f.pulses, f.n)}<div class="sg-cap">PULSES AT ${f.pulses.join(' · ')} s</div></div>`;
    if (f.type === 'log') body = `<pre class="sg-card sg-log">${f.lines.map(esc).join('\n')}</pre>`;
    if (f.type === 'coords') body = `<div class="sg-card sg-co"><div><span>SKY</span><b>${esc(f.sky)}</b></div><div><span>GROUND</span><b>${esc(f.ground)}</b></div></div>`;
    if (f.type === 'image') body = `<div class="sg-card sg-img">${ART[f.img] ? ART[f.img]() : ''}</div>`;
    if (f.type === 'cipher') {
      const solved = A.state.log[f.n] && A.state.log[f.n].solved;
      body = `<div class="sg-card sg-ci"><div class="ct">${esc(f.cipher)}</div><p class="m">${esc(f.method)}</p>${solved ? `<div class="pt">${esc(f.answer)}</div>` : `<form data-cf="${f.n}" class="cf"><label class="sr" for="sg-in">Your decoding</label><input id="sg-in" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="DECODE HERE"><button class="hk-btn hk-primary" data-solve="${f.n}" type="submit">DECODE</button></form><p class="hint" hidden></p><button type="button" class="sg-reveal" data-solve="-${f.n}">Reveal the plain text</button>`}</div>`;
    }
    const text = f.type === 'log' ? '' : `<div class="sg-text">${f.lines.map(l => `<p>${line(l)}</p>`).join('')}</div>`;
    const fin = f.finale ? `<p class="sg-end">END OF SEASON 1 · THE SIGNAL WILL RETURN</p>` : '';
    return `<div class="sg-meta"><span>FRAGMENT ${f.n} / ${F.length}</span><span>${esc(f.type.toUpperCase())}</span><span>RECEIVED ${new Date(A.state.log[f.n].at).toLocaleDateString()}</span></div>${body}${text}${fin}<p class="sg-fic">This is fiction — an original serial story. It is not a real transmission, case or document.</p>`;
  }
  function show(n) {
    openModal(); const f = F[n - 1]; if (!f) return; cur = n;
    el.querySelector('#sg-h').textContent = got(n) ? f.t : `FRAGMENT ${n}`;
    const b = el.querySelector('.sg-body'); b.scrollTop = 0;
    if (got(n)) b.innerHTML = frag(f);
    else if (n <= avail()) b.innerHTML = `<div class="sg-wait"><b>◈ FRAGMENT ${n} IS WAITING</b><p>${esc(f.loc.hint || 'Open the transmission tile in Mission Control.')}</p><p class="s">A small ultraviolet beacon appears when you get there.</p>${f.loc.k !== 'hub' ? `<button type="button" class="hk-btn hk-primary" data-go="${n}">GO THERE</button>` : ''}</div>`;
    else b.innerHTML = `<div class="sg-wait"><b>◈ NOT YET RECEIVED</b><p>Fragment ${n} arrives on day ${n}.</p></div>`;
    el.querySelector('[data-prev]').disabled = n <= 1; el.querySelector('[data-next]').disabled = n >= avail();
    const w = b.querySelector('.sg-wave .sw'); if (w && !RM()) w.classList.add('go');
  }
  function step(d) { const n = Math.max(1, Math.min(avail(), cur + d)); if (n !== cur) show(n); }
  function showLog() {
    openModal(); el.querySelector('#sg-h').textContent = 'TRANSMISSION LOG'; cur = 0;
    const a = avail(), b = el.querySelector('.sg-body');
    b.innerHTML = `<p class="sg-sum">${Object.keys(A.state.log).length} of ${a} available fragments received · Season 1 has ${F.length}.</p><ol class="sg-list">${F.map(f => {
      const st = got(f.n) ? 'got' : f.n <= a ? 'wait' : 'lock';
      return `<li class="${st}"><button type="button" data-open="${f.n}" ${st === 'lock' ? 'disabled' : ''}><span class="n">${String(f.n).padStart(2, '0')}</span><span class="t">${st === 'got' ? esc(f.t) : st === 'wait' ? 'WAITING — ' + esc(f.loc.hint || 'hub') : 'Arrives on day ' + f.n}</span></button></li>`;
    }).join('')}</ol>`;
    el.querySelector('[data-prev]').disabled = el.querySelector('[data-next]').disabled = true;
  }
  function receive(n, where) {
    if (got(n)) return; A.update(s => { s.log[n] = { at: Date.now(), where }; s.seen['tx' + n] = Date.now(); }); sfx.rx();
    try { window.PSAnomalies && window.PSAnomalies.visit('signal'); } catch {}
  }
  function solve(n) {
    const reveal = n < 0; n = Math.abs(n); const f = F[n - 1], inp = el.querySelector('#sg-in');
    const norm = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (reveal || norm(inp && inp.value) === norm(f.answer)) { A.update(s => { s.log[n].solved = reveal ? 'shown' : 'solved'; }); reveal ? sfx.rx() : sfx.ok(); show(n); return; }
    sfx.no(); const h = el.querySelector('.sg-ci .hint'); if (h) { h.hidden = false; h.textContent = `Not quite. It starts with “${f.answer.slice(0, 2)}…”.`; }
  }

  /* ---------------------------------------------------------------- hub tile, beacons, navigation */
  function openLatest() {
    const a = avail(); if (!a) { showLog(); return; }
    // receive every waiting hub fragment, then show the newest one the visitor has
    for (let n = 1; n <= a; n++) if (!got(n) && F[n - 1].loc.k === 'hub') receive(n, 'hub');
    A.update(s => { s.seen['tx' + a] = Date.now(); });
    show(got(a) ? a : a);
  }
  let bk = null, bkFor = 0;
  function beacon(k, id) {
    const a = avail(); let n = 0;
    for (let i = 1; i <= a; i++) { const L = F[i - 1].loc; if (!got(i) && L.k === k && (!L.id || L.id === id) && (!L.era || L.era === id)) { n = i; break; } }
    if (!n) { hideBeacon(); return; }
    if (bk && bkFor === n) return;
    hideBeacon(); bkFor = n;
    bk = document.createElement('button'); bk.type = 'button'; bk.className = 'sg-beacon'; bk.setAttribute('aria-label', `Incoming transmission: fragment ${n} of The Signal, an original fiction story`);
    bk.innerHTML = `<i aria-hidden="true"></i><span>◈ INCOMING TRANSMISSION</span><small>FICTION · FRAGMENT ${n}</small>`;
    bk.addEventListener('click', () => { receive(n, k); hideBeacon(); show(n); });
    document.body.appendChild(bk); requestAnimationFrame(() => bk && bk.classList.add('in')); sfx.beacon();
  }
  function hideBeacon() { if (!bk) return; const b = bk; bk = null; bkFor = 0; b.classList.remove('in'); setTimeout(() => b.remove(), 300); }
  function goTo(f) {
    const L = f.loc;
    if (L.k === 'decrypt') { window.PSHooked.decrypt().then(d => d.open()); return; }
    if (L.k === 'atlas') { document.getElementById('atlas-launch')?.click(); return; }
    if (L.k === 'intel') { document.getElementById('refresh')?.click(); return; }
    if (L.k === 'lw') { if (window.LongWatch) window.LongWatch.open(); else document.getElementById('lw-launch')?.click(); }
  }
  window.PSSignal = { openLatest, open: show, log: showLog, beacon, hideBeacon, receive, _F: F };
})();
