/* PROJECT SIGNAL — FIRST CONTACT (lazy). Cadet training: a cinematic, interactive briefing in 8 short chapters.
   Entrance (briefing room powers on, holographic projector ignites, "Welcome, Cadet.") → chapter map with a progress
   ring → chapters (swipe game, story cards, case walk-through, cockpit scene, drag timeline, flip cards, weigh-the-
   evidence, vote) → promotion ceremony (CADET → AGENT [ID], BRIEFED) → personalised launch into the other decks.
   Progress lives in the agent file (PSAgent.fc), so it resumes and transfers with the Agent File export. */
(() => {
  'use strict';
  const D = window.PSFirstContactData; if (!D) return;
  const CH = D.chapters;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const I = (n, c = '') => window.PSI ? PSI(n, 'fc', c) : '';
  const A = () => window.PSAgent;
  const fc = () => (A() ? A().fc : (window.__fcLocal || (window.__fcLocal = { ch: {} })));
  const save = fn => { if (A()) A().update(s => { s.fc = s.fc || { ch: {} }; s.fc.ch = s.fc.ch || {}; fn(s.fc); }); else fn(fc()); };
  const sfx = k => { try { const S = window.SignalAudio; if (!S) return; if (S.ui) S.ui(k, {}); } catch {} };
  const tone = (f, d = .08, g = .02, type = 'sine') => { try { const S = window.SignalAudio; S && S.live && S.live() && S.tone({ f, dur: d, gain: g, type }); } catch {} };
  const srcHTML = list => (list && list.length) ? `<div class="fc-src">${list.map(s => s.vault ? `<button type="button" class="fc-srcl" data-vault="${esc(s.vault)}">${I('archive', 'psi-gap')}${esc(s.label)}</button>` : `<a class="fc-srcl" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}${I('ext', 'psi-after')}</a>`).join('')}</div>` : '';
  const bean = (line, mood = '') => `<div class="fc-bean ${mood}"><div class="fc-bean-av${window.PSInsignia ? ' is-crest' : ''}" aria-hidden="true">${window.PSInsignia ? PSInsignia.crest() : I('spark')}</div><div class="fc-bean-b"><small>COMMANDER BEAN</small><p>${line}</p></div></div>`;

  let el = null, view = null, cur = -1, lastFocus = null;

  /* ------------------------------------------------------------ CADET v2: intel points
     A light score that rewards looking at the evidence. It is not a rank ladder: the only promotion is still the
     one at the end of the briefing. Stored with the rest of the First Contact progress. */
  const pts = () => (fc().pts | 0);
  function award(n, why) {
    if (!n) return; save(f => { f.pts = (f.pts | 0) + n; });
    const chip = el && el.querySelector('.fc-pts'); if (!chip) return;
    chip.querySelector('b').textContent = pts().toLocaleString('en-US');
    const pop = document.createElement('i'); pop.className = 'fc-pop'; pop.textContent = '+' + n + (why ? ' ' + why : ''); chip.appendChild(pop); setTimeout(() => pop.remove(), 1300);
    chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
  }

  /* ------------------------------------------------------------ CADET v2: proof exhibits
     Wherever a claim rests on a file in the Vault Deck, show the actual scan, cropped to the highlighted passage.
     The scans, highlight boxes and notes all come from vault-data.js (real documents only); nothing is redrawn. */
  const HL_DEFAULT = { 'odni-2021': 1 };
  let vaultP = null;
  const vaultData = () => window.PSVaultData ? Promise.resolve(window.PSVaultData) : vaultP || (vaultP = new Promise(res => {
    const boot = document.querySelector('script[src*="vault-boot.js"]'), v = boot && (boot.src.match(/[?&]v=([^&]+)/) || [])[1];
    const s = document.createElement('script'); s.src = 'vault-data.js' + (v ? '?v=' + v : ''); s.onload = () => res(window.PSVaultData || null); s.onerror = () => { vaultP = null; res(null); }; document.head.appendChild(s);
  }));
  const proofSlot = (id, hl) => id ? `<div class="fc-proof" data-proof="${esc(id)}" data-hl="${hl == null ? (HL_DEFAULT[id] || 0) : hl}"></div>` : '';
  const firstVault = list => (list || []).find(s => s.vault);
  const pct = n => (n * 100).toFixed(2) + '%';
  async function hydrate(root) {
    const slots = [...root.querySelectorAll('.fc-proof:not(.on):not(.none)')]; if (!slots.length) return;
    const data = await vaultData();
    for (const s of slots) {
      const d = data && data.docs.find(x => x.id === s.dataset.proof);
      if (!d || !d.pages || !d.pages.length) { s.classList.add('none'); continue; }
      const h = (d.hl || [])[+s.dataset.hl] || (d.hl || [])[0], pg = d.pages[h ? h.p : 0] || d.pages[0];
      const agency = String(d.agency || '').split(/ — | \(| with /)[0];
      let win;
      if (h) {
        const [bx0, by0, bx1, by1] = h.b, px = .08, py = Math.max(.045, (by1 - by0) * .9);
        const x0 = Math.max(0, bx0 - px), x1 = Math.min(1, bx1 + px), y0 = Math.max(0, by0 - py), y1 = Math.min(1, by1 + py), cw = x1 - x0, ch = y1 - y0;
        win = `<button type="button" class="fc-proof-win" data-vault="${esc(d.id)}" aria-label="Open the full document in the Vault Deck" style="aspect-ratio:${(cw * pg.w).toFixed(0)}/${(ch * pg.h).toFixed(0)}"><img src="${esc(pg.f)}-1600.webp" alt="Scan of the original document, cropped to the highlighted passage" loading="lazy" decoding="async" style="width:${pct(1 / cw)};left:${pct(-x0 / cw)};top:${pct(-y0 / ch)}"><i class="fc-proof-hl" style="left:${pct((bx0 - x0) / cw)};top:${pct((by0 - y0) / ch)};width:${pct((bx1 - bx0) / cw)};height:${pct((by1 - by0) / ch)}"></i></button>`;
      } else {
        win = `<button type="button" class="fc-proof-win is-full" data-vault="${esc(d.id)}" aria-label="Open the full record in the Vault Deck" style="aspect-ratio:${pg.w}/${pg.h}"><img src="${esc(pg.f)}-900.webp" alt="The official record" loading="lazy" decoding="async" style="width:100%;left:0;top:0"></button>`;
      }
      s.innerHTML = `<div class="fc-proof-tag">${I('seal', 'psi-gap')}<b>${h ? 'THE REAL DOCUMENT' : 'THE OFFICIAL RELEASE'}</b><span>${esc(agency)} · ${esc(String(d.year || ''))}</span></div>${win}<p class="fc-proof-cap">${h ? esc(h.n) + ' ' : ''}<span>Tap the scan to open the full file.</span></p>`;
      s.classList.add('on');
    }
  }
  const heroHTML = c => c.hero ? `<figure class="fc-hero"><img src="${esc(c.hero.img)}" alt="${esc(c.hero.cap)}" decoding="async" style="object-position:${esc(c.hero.pos || '50% 40%')}"><span class="fc-hero-tag ${c.hero.real ? 'real' : 'art'}">${c.hero.real ? 'REAL RECORD' : 'ARTWORK'}</span><figcaption>${esc(c.hero.cap)} <small>${esc(c.hero.credit)}</small></figcaption></figure>` : '';

  /* ------------------------------------------------------------ GLOSSARY: tap a dotted word for a plain definition.
     Applied to every chapter's text as it renders (first use of each term per paragraph). */
  const GL = (D.glossary || []).map(([t, d]) => ({ t, d, re: new RegExp('(^|[^A-Za-z])(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])') }));
  const related = g => GL.filter(o => o.t.includes(g.t) || g.t.includes(o.t)).map(o => o.t);
  function glossify(root) {
    if (!GL.length || !root || !root.querySelectorAll) return;
    const blocks = root.matches && root.matches('p, li, h3') ? [root] : [...root.querySelectorAll('p, li, h3')];
    for (const el of blocks) {
      if (el.dataset.gl || el.closest('button, a, .fc-def, .fc-src, .fc-title')) continue;
      el.dataset.gl = '1';
      const seen = new Set();
      for (const g of GL) {
        if (seen.has(g.t)) continue;
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let n, done = false;
        while (!done && (n = walker.nextNode())) {
          if (n.parentElement.closest('.fc-term, button, a')) continue;
          const m = n.nodeValue.match(g.re); if (!m) continue;
          const start = m.index + m[1].length, after = n.splitText(start); after.splitText(m[2].length);
          const b = document.createElement('button'); b.type = 'button'; b.className = 'fc-term'; b.textContent = m[2];
          b.dataset.def = g.d; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', m[2] + ': what is this?');
          after.replaceWith(b); related(g).forEach(t => seen.add(t)); done = true;
        }
      }
    }
  }
  let defEl = null, defFor = null;
  function closeDef() { if (defEl) { defEl.remove(); defEl = null; } if (defFor) { defFor.setAttribute('aria-expanded', 'false'); defFor = null; } }
  function openDef(b) {
    if (defFor === b) return closeDef(); closeDef();
    defEl = document.createElement('div'); defEl.className = 'fc-def'; defEl.setAttribute('role', 'note');
    defEl.innerHTML = `<b>${esc(b.textContent)}</b><span>${esc(b.dataset.def)}</span>`;
    (el || document.body).appendChild(defEl); defFor = b; b.setAttribute('aria-expanded', 'true');
    const r = b.getBoundingClientRect(), w = Math.min(320, innerWidth - 24);
    defEl.style.width = w + 'px';
    defEl.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
    const h = defEl.offsetHeight, below = r.bottom + 8 + h < innerHeight - 8;
    defEl.style.top = (below ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px';
    requestAnimationFrame(() => defEl && defEl.classList.add('on'));
  }
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.fc-term'); if (t) { e.preventDefault(); e.stopPropagation(); openDef(t); return; } if (defEl && !e.target.closest('.fc-def')) closeDef(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && defEl) { closeDef(); e.stopPropagation(); } }, true);
  addEventListener('scroll', () => closeDef(), true);

  /* ------------------------------------------------------------ shell */
  function build() {
    el = document.createElement('div'); el.className = 'fc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'fc-h');
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) glossify(n); }).observe(el, { childList: true, subtree: true });
    el.innerHTML = `<div class="fc-bg" aria-hidden="true"><canvas class="fc-stars"></canvas></div>
      <header class="fc-top"><button type="button" class="fc-x" data-fc-close aria-label="Leave First Contact">${I('close')}</button>
        <div class="fc-title"><small>CADET TRAINING</small><b id="fc-h">Briefing</b></div>
        <div class="fc-pts" aria-label="Intel points"><small>INTEL</small><b>0</b></div>
        <button type="button" class="fc-map" data-fc-map aria-label="All missions"><span class="fc-pr"></span></button></header>
      <main class="fc-view" tabindex="-1"></main>`;
    document.body.appendChild(el); view = el.querySelector('.fc-view');
    el.addEventListener('click', onClick);
    starfield(el.querySelector('.fc-stars'));
  }
  /* ------------------------------------------------------------ LIVING SPACE (CLEAN SIGNAL part 4)
     One lightweight canvas: a pre-rendered far star layer and faint nebula (parallax with the page scroll), twinkling near
     stars, an occasional shooting star, a slow comet every minute or so, and a distant saucer silhouette once per chapter.
     Reactions: a correct answer sends a soft shimmer of stars; finishing a chapter brightens the sky for a moment.
     Smooth beats busy: 30 fps, 15 fps and no new events while a card is being swiped or a rail scrolled, paused when the
     deck is hidden or closed; DPR ≤ 1.5; particle counts capped. Reduced motion: one still, beautiful frame. */
  let sky = { shimmer() {}, brighten() {}, calm() {}, chapter() {}, wake() {} };
  function starfield(cv) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, d = 1, far = null, neb = null, NEAR = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const off = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
    function fit() {
      d = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      // far stars: pre-rendered once, 1.5 screens tall so parallax can wrap
      far = off(W * d, H * 1.5 * d); const f = far.getContext('2d'); f.scale(d, d);
      for (let k = 0; k < Math.round(W * H / 2600); k++) { const r = Math.random() < .9 ? rnd(.35, .85) : rnd(.9, 1.4); f.globalAlpha = rnd(.35, .9); f.fillStyle = Math.random() < .15 ? '#ffe9cf' : Math.random() < .3 ? '#cfe0ff' : '#ffffff'; f.beginPath(); f.arc(rnd(0, W), rnd(0, H * 1.5), r, 0, 6.283); f.fill(); }
      // nebula: soft clouds at half resolution (drawn scaled up — free blur)
      neb = off(W / 2, H * 1.5 / 2); const n = neb.getContext('2d');
      [['90,120,255', .2, .15, .35], ['170,90,255', .7, .45, .3], ['60,200,255', .35, .8, .28], ['255,120,200', .8, 1.15, .16]].forEach(([c, x, y, a]) => { const g = n.createRadialGradient(neb.width * x, neb.height * y / 1.5, 0, neb.width * x, neb.height * y / 1.5, neb.width * .55); g.addColorStop(0, `rgba(${c},${a * .62})`); g.addColorStop(.5, `rgba(${c},${a * .22})`); g.addColorStop(1, `rgba(${c},0)`); n.fillStyle = g; n.fillRect(0, 0, neb.width, neb.height); });
      NEAR = Array.from({ length: Math.min(90, Math.round(W * H / 6000)) }, () => ({ x: rnd(0, W), y: rnd(0, H * 1.3), r: rnd(.8, 1.9), a: rnd(.4, 1), p: rnd(0, 6.283), sp: rnd(900, 2200) }));
    }
    let scrollY = 0, calmUntil = 0, glow = 0, raf = 0, last = 0, running = false, t0 = performance.now();
    const fx = { shoot: null, comet: null, saucer: null, sparks: [] };
    let nextShoot = performance.now() + rnd(5000, 11000), nextComet = performance.now() + rnd(25000, 45000);
    function drawLayer(img, depth, alpha) { if (!img) return; const h = H * 1.5, y = -((scrollY * depth + (performance.now() - t0) * .002 * depth * 10) % h); ctx.globalAlpha = alpha; ctx.drawImage(img, 0, y, W, h); ctx.drawImage(img, 0, y + h, W, h); ctx.globalAlpha = 1; }
    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      const b = 1 + glow * .8;
      drawLayer(neb, .03, Math.min(1, .9 * b));
      drawLayer(far, .06, Math.min(1, .85 * b));
      for (const s of NEAR) { const y = ((s.y - scrollY * .14) % (H * 1.3) + H * 1.3) % (H * 1.3) - H * .15; ctx.globalAlpha = Math.min(1, s.a * (.55 + .45 * Math.sin(now / s.sp + s.p)) * b); ctx.fillStyle = '#e8f3ff'; ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.283); ctx.fill(); }
      ctx.globalAlpha = 1;
      const calm = now < calmUntil;
      // shooting star
      if (!fx.shoot && !calm && now > nextShoot) { const fromL = Math.random() < .5; fx.shoot = { t: now, x: fromL ? rnd(-40, W * .4) : rnd(W * .6, W + 40), y: rnd(-20, H * .35), vx: (fromL ? 1 : -1) * rnd(.9, 1.3), vy: rnd(.35, .6), life: 800 }; nextShoot = now + rnd(9000, 20000); }
      if (fx.shoot) { const s = fx.shoot, k = (now - s.t) / s.life; if (k >= 1) fx.shoot = null; else { const x = s.x + s.vx * (now - s.t), y = s.y + s.vy * (now - s.t), tx = x - s.vx * 110, ty = y - s.vy * 110, a = Math.sin(k * Math.PI);
          const g = ctx.createLinearGradient(tx, ty, x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(235,245,255,${.85 * a})`); ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke(); } }
      // a slow comet crossing every so often
      if (!fx.comet && !calm && now > nextComet) { fx.comet = { t: now, y: rnd(H * .12, H * .5), dir: Math.random() < .5 ? 1 : -1, life: rnd(14000, 18000) }; nextComet = now + rnd(55000, 80000); }
      if (fx.comet) { const c = fx.comet, k = (now - c.t) / c.life; if (k >= 1) fx.comet = null; else { const x = c.dir > 0 ? -60 + (W + 120) * k : W + 60 - (W + 120) * k, y = c.y + Math.sin(k * 3) * 12, a = Math.min(1, Math.sin(k * Math.PI) * 1.6), tl = 90;
          const g = ctx.createLinearGradient(x - c.dir * tl, y - 10, x, y); g.addColorStop(0, 'rgba(140,210,255,0)'); g.addColorStop(1, `rgba(200,240,255,${.55 * a})`); ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - c.dir * tl, y - 10); ctx.lineTo(x, y); ctx.stroke();
          const h = ctx.createRadialGradient(x, y, 0, x, y, 9); h.addColorStop(0, `rgba(255,255,255,${.95 * a})`); h.addColorStop(1, 'rgba(160,220,255,0)'); ctx.fillStyle = h; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.283); ctx.fill(); } }
      // a distant saucer silhouette, once per chapter
      if (fx.saucer) { const s = fx.saucer, k = (now - s.t) / 10000; if (k >= 1) fx.saucer = null; else if (k > 0) { const x = s.dir > 0 ? -30 + (W + 60) * k : W + 30 - (W + 60) * k, y = s.y + Math.sin(k * 6) * 4, a = Math.sin(k * Math.PI) * .7;
          ctx.globalAlpha = a; ctx.fillStyle = '#0a1430'; ctx.beginPath(); ctx.ellipse(x, y, 13, 3.2, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y - 2.4, 4.6, 3, 0, Math.PI, 0); ctx.fill();
          ctx.strokeStyle = 'rgba(160,200,255,.5)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(x, y, 13, 3.2, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
          for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(190,230,255,${.5 + .5 * Math.sin(now / 120 + i * 2)})`; ctx.fillRect(x - 6 + i * 6, y + 1.2, 1.4, 1.4); } ctx.globalAlpha = 1; } }
      // correct-answer shimmer
      for (let i = fx.sparks.length - 1; i >= 0; i--) { const p = fx.sparks[i], k = (now - p.t) / p.life; if (k >= 1) { fx.sparks.splice(i, 1); continue; } const x = p.x + p.vx * k * 70, y = p.y + p.vy * k * 70 - k * 18; ctx.globalAlpha = (1 - k) * .9; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(x, y, p.r * (1 - k * .5), 0, 6.283); ctx.fill(); }
      ctx.globalAlpha = 1;
      glow = Math.max(0, glow - .012);
    }
    function loop(now) { if (!running) return; raf = requestAnimationFrame(loop); const step = now < calmUntil ? 66 : 33; if (now - last < step) return; last = now; draw(now); }
    const visible = () => el && !el.hidden && el.classList.contains('on') && !document.hidden;
    function wake() { if (RM()) { draw(performance.now()); return; } if (running || !visible()) return; running = true; last = 0; raf = requestAnimationFrame(loop); }
    function sleep() { running = false; cancelAnimationFrame(raf); }
    fit(); addEventListener('resize', () => { fit(); if (RM() || !running) draw(performance.now()); });
    document.addEventListener('visibilitychange', () => visible() ? wake() : sleep());
    new MutationObserver(() => visible() ? wake() : sleep()).observe(el, { attributes: true, attributeFilter: ['class', 'hidden'] });
    const view = el.querySelector('.fc-view'); if (view) view.addEventListener('scroll', () => { scrollY = view.scrollTop; if (RM()) draw(performance.now()); }, { passive: true });
    sky = {
      shimmer(x, y) { if (RM()) return; const X = x ?? W / 2, Y = y ?? H * .45; for (let i = 0; i < 22 && fx.sparks.length < 44; i++) { const a = rnd(0, 6.283), v = rnd(.3, 1); fx.sparks.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(.8, 2), life: rnd(900, 1500), t: performance.now(), c: Math.random() < .3 ? '#bfe8ff' : '#ffffff' }); } },
      brighten() { glow = 1; if (RM()) draw(performance.now()); },
      calm(ms = 700) { calmUntil = performance.now() + ms; },
      chapter() { if (RM()) return; fx.saucer = { t: performance.now() + rnd(4000, 12000), y: rnd(H * .08, H * .22), dir: Math.random() < .5 ? 1 : -1 }; },
      wake
    };
    draw(performance.now()); wake();
  }
  function progress() {
    const n = Object.keys(fc().ch || {}).length, c = 2 * Math.PI * 13, f = Math.min(1, n / CH.length);
    el.querySelector('.fc-pr').innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="3"/><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 16 16)"/></svg><b>${n}/${CH.length}</b>`;
    const pc = el.querySelector('.fc-pts b'); if (pc) pc.textContent = pts().toLocaleString('en-US');
  }

  /* ------------------------------------------------------------ entrance: the briefing room */
  function entrance() {
    return new Promise(res => {
      const box = document.createElement('div'); box.className = 'fc-in'; box.setAttribute('aria-hidden', 'true');
      box.innerHTML = `<canvas></canvas><div class="fc-in-line"><small>${esc(D.entrance.who)}</small><b>${esc(D.entrance.line)}</b></div><button type="button" class="fc-skip">Skip</button>`;
      el.appendChild(box);
      let done = false, raf = 0; const fin = () => { if (done) return; done = true; cancelAnimationFrame(raf); box.classList.add('out'); setTimeout(() => box.remove(), 600); res(); };
      box.querySelector('.fc-skip').addEventListener('click', fin);
      if (RM()) { box.classList.add('rm', 'say'); setTimeout(fin, 1400); return; }
      const cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.scale(d, d);
      const T = 5000, t0 = performance.now(), cx = W / 2, floor = H * .74;
      const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
      let said = false;
      const frame = now => {
        const t = now - t0; ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, W, H);
        // ceiling light panels power on row by row (with a flicker)
        for (let r = 0; r < 4; r++) { const on = seg(t, 300 + r * 260, 420 + r * 260), fl = on > 0 && on < 1 ? (Math.random() > .5 ? 1 : .2) : on; const y = H * (.06 + r * .055), wR = W * (.22 + r * .14);
          for (let k = -1; k <= 1; k += 2) { ctx.fillStyle = `rgba(190,225,255,${.12 + .55 * fl})`; ctx.fillRect(cx + k * wR - 30, y, 60, 4); const g = ctx.createRadialGradient(cx + k * wR, y, 0, cx + k * wR, y, 90); g.addColorStop(0, `rgba(120,180,255,${.18 * fl})`); g.addColorStop(1, 'rgba(120,180,255,0)'); ctx.fillStyle = g; ctx.fillRect(cx + k * wR - 90, y - 90, 180, 180); } }
        // room: back wall panels + floor grid
        const room = seg(t, 900, 1600); ctx.strokeStyle = `rgba(90,150,230,${.18 * room})`; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(cx + i * W * .02, floor); ctx.lineTo(cx + i * W * .12, H); ctx.stroke(); } for (let j = 0; j < 6; j++) { const y = floor + (H - floor) * Math.pow(j / 6, 1.6); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        for (let i = -3; i <= 3; i++) { ctx.strokeStyle = `rgba(90,150,230,${.1 * room})`; ctx.strokeRect(cx + i * W * .14 - W * .06, H * .3, W * .12, floor - H * .3); }
        // the table and projector
        ctx.fillStyle = `rgba(14,26,52,${room})`; ctx.beginPath(); ctx.ellipse(cx, floor, W * .3, H * .04, 0, 0, 6.283); ctx.fill(); ctx.strokeStyle = `rgba(120,190,255,${.6 * room})`; ctx.stroke();
        const ign = seg(t, 1700, 2300); if (ign > 0) { const g = ctx.createRadialGradient(cx, floor, 0, cx, floor, 22); g.addColorStop(0, `rgba(220,245,255,${ign})`); g.addColorStop(1, 'rgba(120,190,255,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 22, floor - 22, 44, 44); }
        // light cone
        const cone = seg(t, 2100, 2700); if (cone > 0) { const top = H * .22; const g = ctx.createLinearGradient(0, floor, 0, top); g.addColorStop(0, `rgba(140,200,255,${.4 * cone})`); g.addColorStop(1, 'rgba(140,200,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - 6, floor); ctx.lineTo(cx - W * .2 * cone, top); ctx.lineTo(cx + W * .2 * cone, top); ctx.lineTo(cx + 6, floor); ctx.fill(); }
        // hologram: rings forming the cadet insignia
        const holo = seg(t, 2500, 3600), hy = H * .4, R = Math.min(W, H) * .16;
        if (holo > 0) { for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(cx, hy); ctx.rotate(t / (1400 + k * 700) * (k % 2 ? -1 : 1)); ctx.scale(1, .38 + k * .05); ctx.strokeStyle = `rgba(170,220,255,${(.5 - k * .12) * holo})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, R * (1 - k * .18) * (.6 + .4 * holo), 0, 6.283 * holo); ctx.stroke(); ctx.restore(); }
          ctx.save(); ctx.translate(cx, hy); ctx.globalAlpha = holo * (.8 + .2 * Math.sin(t / 90)); ctx.fillStyle = '#dff1ff'; ctx.shadowColor = '#7fc4ff'; ctx.shadowBlur = 24; const s = R * .32; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * .45 : s; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore();
          for (let y = hy - R; y < hy + R; y += 4) { ctx.fillStyle = `rgba(200,235,255,${.04 * holo})`; ctx.fillRect(cx - R, y, R * 2, 1); } }
        if (t > 3400 && !said) { said = true; box.classList.add('say'); tone(523, .25, .02); setTimeout(() => tone(784, .4, .018), 180); }
        if (t < T) raf = requestAnimationFrame(frame); else fin();
      };
      sfx('warp'); raf = requestAnimationFrame(frame);
    });
  }

  /* ------------------------------------------------------------ chapter map */
  function map() {
    cur = -1; el.querySelector('#fc-h').textContent = 'Your briefing'; progress();
    const f = fc(), done = f.ch || {}, next = CH.findIndex(c => !done[c.n]), nDone = Object.keys(done).length;
    const total = CH.reduce((s, c) => s + c.mins, 0);
    const line = f.briefed ? 'Welcome back, Agent. Replay any mission — the records keep growing.' : !nDone ? 'You don’t have to believe anything. You only have to look at what’s on the record. Eight short missions, about ' + total + ' minutes, and every claim comes with its receipt.' : 'Good to see you again, Cadet. Pick up where you left off.';
    view.innerHTML = `${bean(line)}
      ${nDone || pts() || (f.streak | 0) ? `<div class="fc-stats3"><div><b>${nDone}<i>/${CH.length}</i></b><span>MISSIONS</span></div><div><b>${pts().toLocaleString('en-US')}</b><span>INTEL POINTS</span></div><div><b>${f.streak | 0}</b><span>BEST STREAK</span></div></div>` : ''}
      <ol class="fc-missions">${CH.map((c, i) => `<li><button type="button" class="fc-mis fc-ch-${c.id}${done[c.n] ? ' is-done' : ''}${i === next ? ' is-next' : ''}" data-ch="${i}">
          <span class="fc-mis-img" aria-hidden="true">${c.hero ? `<img src="${esc(c.hero.img)}" alt="" loading="lazy" decoding="async" style="object-position:${esc(c.hero.pos || '50% 40%')}">` : `<img src="fc/flir1-poster.webp" alt="" loading="lazy" decoding="async">`}</span>
          <span class="fc-mis-n">${done[c.n] ? I('check') : String(c.n).padStart(2, '0')}</span>
          <span class="fc-mis-t"><small>${esc(c.verb || c.kicker)}</small><b>${esc(c.title)}</b><em>${esc(c.kicker)} · ${c.mins} min</em></span>
          <span class="fc-mis-go">${done[c.n] ? 'REPLAY' : i === next ? 'PLAY' : 'OPEN'}</span></button></li>`).join('')}</ol>
      <div class="fc-foot">${next >= 0 ? `<button type="button" class="fc-cta" data-ch="${next}">${nDone ? 'Resume' : 'Begin'} · Mission ${CH[next].n}${I('ext', 'psi-after')}</button>` : `<button type="button" class="fc-cta" data-ch="0">Start again from Mission 1</button>`}</div>`;
    view.scrollTop = 0; view.focus({ preventScroll: true }); sky.chapter();
  }

  /* ------------------------------------------------------------ chapter frame */
  function chapter(i) {
    cur = i; const c = CH[i]; el.querySelector('#fc-h').textContent = `Mission ${c.n} of ${CH.length}`; progress();
    view.innerHTML = `<article class="fc-chapter fc-ch-${c.id}">${heroHTML(c)}<header class="fc-ch-h"><small>${esc(c.verb || c.kicker)} · ${esc(c.kicker)}</small><h2>${esc(c.title)}</h2></header>${bean(esc(c.intro))}<div class="fc-body"></div></article>`;
    view.scrollTop = 0; view.focus({ preventScroll: true });
    const body = view.querySelector('.fc-body');
    ({ skeptic: chSkeptic, origins: chOrigins, hill: chHill, tictac: chTicTac, receipts: chReceipts, people: chPeople, fight: chFight, verdict: chVerdict })[c.id](body, c);
    hydrate(view);
    sfx('select');
  }
  function complete(c, body, extra = '') {
    const first = !(fc().ch || {})[c.n];
    save(f => { f.ch[c.n] = f.ch[c.n] || Date.now(); });
    const next = CH[CH.indexOf(c) + 1];
    const box = document.createElement('div'); box.className = 'fc-done';
    box.innerHTML = `${c.outro ? bean(esc(c.outro), 'is-outro') : ''}${extra}<div class="fc-done-badge${first && !RM() ? ' burst' : ''}"><span>${I('seal')}</span><b>MISSION ${c.n} COMPLETE${first ? ' · +250' : ''}</b></div>${c.learn && c.learn.length ? `<div class="fc-learn"><small>DEBRIEF · WHAT YOU CAN NOW SAY</small><ol>${c.learn.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
      <div class="fc-next">${next ? `<button type="button" class="fc-cta" data-ch="${CH.indexOf(next)}">Next · ${esc(next.title)}${I('ext', 'psi-after')}</button>` : ''}<button type="button" class="fc-ghost" data-fc-map>All missions</button></div>`;
    body.appendChild(box); if (first) award(250, 'mission'); progress();
    sky.brighten();
    if (first) { const S = window.SignalAudio; if (S && S.fcEvent && S._z && S._z.name === 'fc' && S._z.bed) S.fcEvent('swell'); else { tone(660, .12, .02, 'triangle'); setTimeout(() => tone(990, .2, .016, 'triangle'), 120); } try { window.dispatchEvent(new CustomEvent('fc:chapter-done', { detail: { n: c.n } })); } catch {} }
    setTimeout(() => box.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }), 120);
  }

  /* ------------------------------------------------------------ 1 · GUT CHECK (swipe or tap: true / false / no idea)
     Not a test: newcomers can't be expected to know these records. Every answer is a reveal, nothing is "wrong",
     and "No idea" is a first-class choice. A right instinct earns a small bonus; every card earns points. */
  function chSkeptic(body, c) {
    let k = 0, right = 0, streak = 0, bestRun = 0, surprised = 0;
    const deck = document.createElement('div'); deck.className = 'fc-swipe'; body.appendChild(deck);
    const show = () => {
      if (k >= c.cards.length) {
        save(f => { f.streak = Math.max(f.streak | 0, bestRun); });
        deck.innerHTML = `<div class="fc-score"><b>${c.cards.length} things</b><em>you now know about the real record</em><span>${surprised >= 3 ? `${surprised} of them went against your gut. That happens to almost everyone — it’s why this topic is so misunderstood.` : `Your instincts lined up with the record ${right} times out of ${c.cards.length}. Sharp, Cadet.`}</span></div>`;
        complete(c, body); return;
      }
      const q = c.cards[k];
      deck.innerHTML = `<div class="fc-count">${k + 1} / ${c.cards.length}</div><div class="fc-card" tabindex="0" aria-label="${esc(q.q)} Swipe right for true, left for false."><span class="fc-hint l">FALSE</span><span class="fc-hint r">TRUE</span><p>${esc(q.q)}</p></div><div class="fc-btns fc-btns3"><button type="button" class="fc-ans m" data-a="myth">Sounds false</button><button type="button" class="fc-ans u" data-a="unsure">No idea</button><button type="button" class="fc-ans f" data-a="fact">Sounds true</button></div><div class="fc-reveal" aria-live="polite"></div>`;
      const card = deck.querySelector('.fc-card'); let x0 = 0, dx = 0, drag = false;
      const answer = a => {
        if (deck.dataset.lock) return; deck.dataset.lock = 1;
        const unsure = a === 'unsure', ok = a === q.a;
        if (ok) { right++; streak++; bestRun = Math.max(bestRun, streak); } else { streak = 0; if (!unsure) surprised++; }
        award(100 + (ok ? 50 + Math.min(3, streak - 1) * 25 : 0), ok && streak > 1 ? '×' + streak + ' in a row' : '');
        const dir = unsure ? 0 : a === 'fact' ? 1 : -1;
        card.style.transition = 'transform .35s cubic-bezier(.2,.8,.2,1),opacity .35s'; card.style.transform = dir ? `translateX(${dir * 140}%) rotate(${dir * 12}deg)` : 'translateY(-30%) scale(.9)'; card.style.opacity = '0'; setTimeout(() => { card.style.display = 'none'; }, 360);
        tone(ok ? 880 : 520, .12, .016, 'sine');
        if (ok) { const cr = (deck.querySelector('.fc-card') || deck).getBoundingClientRect(); sky.shimmer(cr.left + cr.width / 2, cr.top + cr.height / 2); }
        const r = deck.querySelector('.fc-reveal'); r.className = 'fc-reveal on ' + (ok ? 'ok' : 'learn');
        const fv = firstVault(q.src), verdict = q.a === 'fact' ? 'TRUE' : 'FALSE';
        const note = ok ? 'your instinct was right' : unsure ? 'now you know' : 'most people guess the other way';
        r.innerHTML = `<b>${verdict} — ${note}${ok && streak > 1 ? ` <i class="fc-streak">${streak} in a row</i>` : ''}</b><p>${esc(q.why)}</p>${fv ? proofSlot(fv.vault, fv.hl) : ''}${srcHTML(q.src)}<button type="button" class="fc-cta" data-fc-nextcard>${k + 1 < c.cards.length ? 'Next card' : 'See what you learned'}</button>`;
        deck.querySelector('.fc-btns').remove(); hydrate(r);
        r.querySelector('[data-fc-nextcard]').addEventListener('click', () => { k++; delete deck.dataset.lock; show(); });
      };
      deck.querySelectorAll('.fc-ans').forEach(b => b.addEventListener('click', () => answer(b.dataset.a)));
      card.addEventListener('pointerdown', e => { if (e.target.closest('.fc-term')) return; sky.calm(900); drag = true; x0 = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
      card.addEventListener('pointermove', e => { if (!drag) return; sky.calm(600); dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; card.classList.toggle('to-r', dx > 40); card.classList.toggle('to-l', dx < -40); });
      const up = () => { if (!drag) return; drag = false; if (Math.abs(dx) > 90) answer(dx > 0 ? 'fact' : 'myth'); else { card.style.transition = 'transform .3s'; card.style.transform = ''; card.classList.remove('to-r', 'to-l'); } };
      card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
      card.addEventListener('keydown', e => { if (e.key === 'ArrowRight') answer('fact'); if (e.key === 'ArrowLeft') answer('myth'); if (e.key === 'ArrowDown' || e.key === '?') answer('unsure'); });
    };
    show();
  }

  /* ------------------------------------------------------------ 2 · HOW IT STARTED (swipeable story cards) */
  function chOrigins(body, c) {
    body.insertAdjacentHTML('beforeend', `<div class="fc-rail" tabindex="0" aria-label="Story cards — swipe">${c.cards.map((s, i) => `<section class="fc-story"><small>${esc(s.y)}</small><h3>${esc(s.t)}</h3><p>${esc(s.body)}</p>${proofSlot(s.vault, s.vault && (firstVault(s.src) || {}).vault === s.vault ? firstVault(s.src).hl : null)}${srcHTML(s.src)}<div class="fc-go">${s.vault ? `<button type="button" class="fc-ghost" data-vault="${esc(s.vault)}">${I('archive', 'psi-gap')}Read the document</button>` : ''}${s.go ? `<button type="button" class="fc-ghost" data-go="${s.go[0]}" data-id="${esc(s.go[1])}">${I('clock', 'psi-gap')}Watch Deck entry</button>` : ''}${s.atlas ? `<button type="button" class="fc-ghost" data-go="atlas" data-id="${esc(s.atlas)}">${I('map', 'psi-gap')}Atlas dossier</button>` : ''}</div><span class="fc-pg">${i + 1} / ${c.cards.length}</span></section>`).join('')}</div><div class="fc-dots">${c.cards.map(() => '<i></i>').join('')}</div>`);
    const rail = body.querySelector('.fc-rail'), dots = [...body.querySelectorAll('.fc-dots i')]; let seen = new Set([0]), fired = false;
    const onScroll = () => { const i = Math.round(rail.scrollLeft / rail.clientWidth); dots.forEach((d, k) => d.classList.toggle('on', k === i)); seen.add(i); if (!fired && seen.size >= c.cards.length) { fired = true; complete(c, body); } };
    rail.addEventListener('scroll', () => sky.calm(500), { passive: true });
    rail.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    body.insertAdjacentHTML('beforeend', `<p class="fc-tip">Swipe through all ${c.cards.length} cards to complete the mission.</p>`);
  }

  /* ------------------------------------------------------------ 3 · BETTY AND BARNEY HILL */
  function chHill(body, c) {
    const K = { documented: ['DOCUMENTED', 'doc'], claimed: ['CLAIMED', 'claim'], skeptic: ['SKEPTICS SAY', 'skep'] };
    body.insertAdjacentHTML('beforeend', `<div class="fc-route"><svg viewBox="0 0 320 120" class="fc-route-map" aria-hidden="true"><path d="M20 100 C 70 90, 90 40, 140 46 S 230 90, 300 18" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 5" opacity=".6"/>${c.stops.map((s, i) => { const t = i / (c.stops.length - 1), x = 20 + t * 280, y = 100 - 82 * t + 30 * Math.sin(t * 3.14); return `<g class="fc-rs" data-stop="${i}" tabindex="0" role="button" aria-label="${esc(s.t)}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="9"/><text x="${x.toFixed(0)}" y="${(y + 3.5).toFixed(0)}" text-anchor="middle">${i + 1}</text></g>`; }).join('')}</svg>
      <div class="fc-stop" aria-live="polite"><p class="fc-tip">Tap the six stops along Route 3.</p></div></div>
      <div class="fc-clock"><h4>The missing time</h4><input type="range" min="0" max="100" value="0" aria-label="Drag through the night"><div class="fc-clock-bar"><i class="exp" style="width:${c.clock.expect / c.clock.took * 100}%"></i><i class="took"></i></div><div class="fc-clock-t"><span>Expected: ${c.clock.expect} h</span><b class="fc-hrs">0.0 h</b><span>Took: ${c.clock.took} h</span></div><p class="fc-clock-n" hidden>${esc(c.clock.note)}</p></div>
      <div class="fc-star"><h4>The star map</h4><svg viewBox="0 0 300 160" class="fc-star-svg" aria-hidden="true"></svg><div class="fc-tabs"><button type="button" class="on" data-lines="1">With lines (Fish)</button><button type="button" data-lines="0">Without lines (Sagan)</button></div><p class="fc-star-t">${esc(c.starmap.fish)}</p></div>
      <div class="fc-verdict3"><div class="doc"><small>DOCUMENTED</small><p>${esc(c.verdict.doc)}</p></div><div class="open"><small>STILL OPEN</small><p>${esc(c.verdict.open)}</p></div><div class="skep"><small>SKEPTICS</small><p>${esc(c.verdict.skeptic)}</p></div></div>
      ${srcHTML(c.src)}<div class="fc-go"><button type="button" class="fc-cta" data-recon="${c.recon}">${I('play', 'psi-gap')}Watch the reconstruction</button><button type="button" class="fc-ghost" data-go="atlas" data-id="${c.atlas}">${I('map', 'psi-gap')}Open the Atlas dossier</button></div>`);
    const seen = new Set(); let clockDone = false, starDone = false, fired = false;
    const check = () => { if (!fired && seen.size >= c.stops.length && clockDone && starDone) { fired = true; complete(c, body); } };
    body.querySelectorAll('.fc-rs').forEach(g => { const go = () => { const i = +g.dataset.stop, s = c.stops[i]; body.querySelectorAll('.fc-rs').forEach(x => x.classList.toggle('on', x === g)); g.classList.add('seen'); seen.add(i); body.querySelector('.fc-stop').innerHTML = `<span class="fc-tag ${K[s.k][1]}">${K[s.k][0]}</span><h4>${i + 1}. ${esc(s.t)}</h4><p>${esc(s.body)}</p><p class="fc-tip">${seen.size < c.stops.length ? `${c.stops.length - seen.size} stops left` : 'All stops visited.'}</p>`; tone(500 + i * 60, .07, .015); check(); }; g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
    const rng = body.querySelector('.fc-clock input'), took = body.querySelector('.fc-clock .took'), hrs = body.querySelector('.fc-hrs');
    rng.addEventListener('input', () => { const v = rng.value / 100, h = v * c.clock.took; took.style.width = v * 100 + '%'; took.classList.toggle('over', h > c.clock.expect); hrs.textContent = h.toFixed(1) + ' h'; if (v > .98 && !clockDone) { clockDone = true; body.querySelector('.fc-clock-n').hidden = false; tone(300, .3, .02, 'triangle'); check(); } });
    // star map: 15 points from a fixed seed, with and without connecting lines
    const svg = body.querySelector('.fc-star-svg'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const P = Array.from({ length: 15 }, () => [20 + r() * 260, 16 + r() * 128]);
    const drawMap = lines => { svg.innerHTML = (lines ? `<path d="M${P.slice(0, 9).map(p => p.map(v => v.toFixed(0)).join(' ')).join(' L')}" fill="none" stroke="#8cc8ff" stroke-width="1.2" opacity=".75"/><path d="M${P[2].join(' ')} L${P[10].join(' ')} L${P[11].join(' ')}" fill="none" stroke="#8cc8ff" stroke-width="1.2" opacity=".55"/>` : '') + P.map((p, i) => `<circle cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}" r="${i < 2 ? 4.2 : 2.6}" fill="${i < 2 ? '#fff6c8' : '#dbeaff'}"/>`).join(''); };
    drawMap(true); const tried = new Set([1]);
    body.querySelectorAll('.fc-star .fc-tabs button').forEach(b => b.addEventListener('click', () => { const l = b.dataset.lines === '1'; body.querySelectorAll('.fc-star .fc-tabs button').forEach(x => x.classList.toggle('on', x === b)); drawMap(l); body.querySelector('.fc-star-t').textContent = l ? c.starmap.fish : c.starmap.sagan; tried.add(l ? 1 : 0); if (tried.size === 2 && !starDone) { starDone = true; check(); } }));
  }

  /* ------------------------------------------------------------ 4 · THE TIC TAC (cockpit) */
  function chTicTac(body, c) {
    body.insertAdjacentHTML('beforeend', `<figure class="fc-video"><div class="fc-hud" aria-hidden="true"><span>F/A-18F · ATFLIR</span><span class="fc-rec">REC</span></div><video src="${c.video.src}" poster="${c.video.poster}" playsinline muted controls preload="none" aria-label="FLIR1 Navy infrared video"></video><figcaption>${esc(c.video.label)} <a href="${esc(c.video.creditUrl)}" target="_blank" rel="noopener noreferrer">${esc(c.video.credit)}${I('ext', 'psi-after')}</a></figcaption></figure>
      <div class="fc-radar"><h4>The radar timeline</h4><canvas class="fc-man" aria-hidden="true"></canvas><input type="range" min="0" max="${c.timeline.length - 1}" step="1" value="0" aria-label="Step through the encounter"><div class="fc-tl-steps">${c.timeline.map((s, i) => `<i data-i="${i}"></i>`).join('')}</div><div class="fc-tl" aria-live="polite"></div><p class="fc-tip">Drag through all five moments. The diagram is an illustration of the reported manoeuvres, not data.</p></div>
      <blockquote class="fc-q"><q>${esc(c.quote.q)}</q><cite>— ${esc(c.quote.who)}</cite></blockquote>
      <div class="fc-hard"><h4>Why this one is hard to explain</h4><ul>${c.hard.map(h => `<li>${I('check', 'psi-gap')}${esc(h)}</li>`).join('')}</ul><div class="fc-skep"><small>SKEPTICS SAY</small><p>${esc(c.skeptic)}</p></div></div>
      ${srcHTML(c.src)}<div class="fc-go"><button type="button" class="fc-cta" data-recon="ps-018">${I('play', 'psi-gap')}Watch the Nimitz reconstruction</button><button type="button" class="fc-ghost" data-go="atlas" data-id="${c.atlas}">${I('map', 'psi-gap')}Atlas dossier</button><button type="button" class="fc-ghost" data-go="watch" data-id="nimitz">${I('clock', 'psi-gap')}Watch Deck entry</button></div>`);
    const rng = body.querySelector('.fc-radar input'), tl = body.querySelector('.fc-tl'), ticks = [...body.querySelectorAll('.fc-tl-steps i')], seen = new Set(); let fired = false, target = 0, shown = 0;
    const cv = body.querySelector('.fc-man'), ctx = cv.getContext('2d'); let W = 0, H = 0, raf = 0;
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const draw = now => {
      shown += (target - shown) * (RM() ? 1 : .08); const p = shown, t = now / 1000;
      ctx.clearRect(0, 0, W, H); const sea = H * .82;
      ctx.fillStyle = 'rgba(40,90,140,.25)'; ctx.fillRect(0, sea, W, H - sea); ctx.strokeStyle = 'rgba(140,200,255,.25)'; ctx.setLineDash([3, 5]); [0.12, .5].forEach((f, i) => { const y = sea - (sea - 14) * (i ? .25 : 1); ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(W, y); ctx.stroke(); ctx.fillStyle = 'rgba(180,220,255,.7)'; ctx.font = '600 9px ui-monospace,monospace'; ctx.fillText(i ? '20,000 FT' : '80,000 FT', 2, y + 3); }); ctx.setLineDash([]);
      // object: 0 → drops from 80k to 20k and hovers; 1–2 → low over the water, then mirrors Fravor's spiral; 3 → infrared track; 4 → radar contacts
      const ox = W * .62; let oy;
      if (p < 1) oy = sea - (sea - 14) * (1 - .75 * Math.min(1, p * 1.4)); else if (p < 2) oy = lerp(sea - (sea - 14) * .25, sea - 16, p - 1); else oy = sea - 16 - Math.min(1, p - 2) * (sea * .55);
      const fp = Math.max(0, Math.min(1, p - 1)); const fa = t * 2.2, fr = 40 * (1 - fp * .5), fx = ox + Math.cos(fa) * fr, fy = lerp(28, sea - 40, fp) + Math.sin(fa) * 10;
      if (p > .9 && p < 2.6) { ctx.fillStyle = '#c9d6e6'; ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.cos(fa) > 0 ? .3 : -.3); ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-7, -5); ctx.lineTo(-4, 0); ctx.lineTo(-7, 5); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(200,220,240,.8)'; ctx.font = '600 9px ui-monospace,monospace'; ctx.fillText('FRAVOR', fx + 10, fy - 6); }
      if (p > .9 && p < 2.2) { ctx.strokeStyle = 'rgba(180,220,255,.35)'; ctx.beginPath(); ctx.ellipse(ox, sea + 4, 28, 5, 0, 0, 6.283); ctx.stroke(); }
      const vis = p < 2.9 ? 1 : 1 - (p - 2.9) * 2; if (vis > 0) { ctx.save(); ctx.globalAlpha = Math.max(0, vis); ctx.fillStyle = '#f2f8ff'; ctx.shadowColor = '#9fd2ff'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.ellipse(ox, oy, 11, 4.5, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
      if (p > 2.6) { ctx.strokeStyle = `rgba(255,200,120,${Math.min(1, p - 2.6)})`; ctx.strokeRect(ox - 18, oy - 12, 36, 24); ctx.fillStyle = 'rgba(255,200,120,.9)'; ctx.font = '700 9px ui-monospace,monospace'; ctx.fillText('IR TRACK', ox + 22, oy + 3); }
      if (p > 3.5) { for (let i = 0; i < 5; i++) { const x = 30 + ((i * 97 + t * 30) % (W - 40)), y = 20 + (i * 53 % (sea - 40)); ctx.fillStyle = 'rgba(120,255,180,.8)'; ctx.fillRect(x, y, 3, 3); } ctx.fillStyle = 'rgba(160,255,200,.9)'; ctx.font = '700 9px ui-monospace,monospace'; ctx.fillText('SPY-1B / E-2 CONTACTS (ILLUSTRATIVE)', 30, 14); }
      if (Math.abs(target - shown) > .002 || (!RM() && el && el.isConnected && view.contains(cv))) raf = requestAnimationFrame(draw);
    };
    const lerp = (a, b, t) => a + (b - a) * t;
    const step = () => { const i = +rng.value; target = i; seen.add(i); ticks.forEach((tk, k) => tk.classList.toggle('on', k <= i)); const s = c.timeline[i]; tl.innerHTML = `<small>${esc(s.t)}</small><p>${esc(s.body)}</p>`; tone(400 + i * 90, .06, .014); if (!fired && seen.size >= c.timeline.length) { fired = true; complete(c, body); } };
    rng.addEventListener('input', step); ticks.forEach(tk => tk.addEventListener('click', () => { rng.value = tk.dataset.i; step(); }));
    requestAnimationFrame(() => { fit(); step(); raf = requestAnimationFrame(draw); });
    addEventListener('resize', fit);
    const v = body.querySelector('video'); v.addEventListener('play', () => body.querySelector('.fc-video').classList.add('is-playing'));
  }

  /* ------------------------------------------------------------ 5 · THE RECEIPTS (drag timeline) */
  function chReceipts(body, c) {
    const y0 = 2007, y1 = 2026;
    body.insertAdjacentHTML('beforeend', `<div class="fc-tline"><div class="fc-axis">${c.steps.map((s, i) => `<button type="button" class="fc-dot" style="left:${((s.y - y0) / (y1 - y0) * 100).toFixed(1)}%" data-i="${i}" aria-label="${esc(s.d)}: ${esc(s.t)}"></button>`).join('')}<i class="fc-fill"></i></div><input type="range" min="0" max="${c.steps.length - 1}" step="1" value="0" aria-label="Drag through the official record"><div class="fc-years"><span>${y0}</span><span>${y1}</span></div></div><div class="fc-receipt" aria-live="polite"></div><p class="fc-tip">Drag to ${c.steps[c.steps.length - 1].d} to complete the mission.</p>`);
    const rng = body.querySelector('input'), card = body.querySelector('.fc-receipt'), fill = body.querySelector('.fc-fill'), dots = [...body.querySelectorAll('.fc-dot')]; let fired = false;
    const show = () => { const i = +rng.value, s = c.steps[i]; dots.forEach((d, k) => d.classList.toggle('on', k <= i)); fill.style.width = ((s.y - y0) / (y1 - y0) * 100) + '%';
      card.innerHTML = `<div class="fc-stamp">${I('seal', 'psi-gap')}OFFICIAL RECORD</div><small>${esc(s.d)}</small><h3>${esc(s.t)}</h3><p>${esc(s.body)}</p>${proofSlot(s.vault)}${srcHTML(s.src)}${s.vault ? `<button type="button" class="fc-ghost" data-vault="${esc(s.vault)}">${I('archive', 'psi-gap')}Open the original in the Vault Deck</button>` : ''}`;
      hydrate(card); card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); tone(420 + i * 40, .06, .014);
      if (!fired && i === c.steps.length - 1) { fired = true; complete(c, body); } };
    rng.addEventListener('input', show); dots.forEach(d => d.addEventListener('click', () => { rng.value = d.dataset.i; show(); })); show();
  }

  /* ------------------------------------------------------------ 6 · WHO TAKES THIS SERIOUSLY (flip cards) */
  function chPeople(body, c) {
    body.insertAdjacentHTML('beforeend', `<div class="fc-people">${c.people.map((p, i) => `<button type="button" class="fc-person" data-p="${i}" aria-expanded="false"><span class="fc-mono" aria-hidden="true">${esc(p.n.split(/[ &]+/).filter(Boolean).map(w => w[0]).slice(0, 2).join(''))}</span><span class="fc-pn"><b>${esc(p.n)}</b><small>${esc(p.r)}</small></span><span class="fc-pd"><p>${esc(p.did)}</p></span></button>`).join('')}</div><div class="fc-psrc"></div><p class="fc-tip">Tap every card. Typographic cards only — no portraits.</p>`);
    const seen = new Set(); let fired = false;
    body.querySelectorAll('.fc-person').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.p, open = b.classList.toggle('open'); b.setAttribute('aria-expanded', String(open)); seen.add(i); tone(520 + i * 30, .05, .012); body.querySelector('.fc-psrc').innerHTML = open ? srcHTML(c.people[i].src) : ''; if (!fired && seen.size >= c.people.length) { fired = true; complete(c, body); } }));
  }

  /* ------------------------------------------------------------ 7 · THE FAIR FIGHT (swipe to weigh) */
  function chFight(body, c) {
    let k = 0; const votes = [];
    const box = document.createElement('div'); box.className = 'fc-fight'; body.appendChild(box);
    const show = () => {
      if (k >= c.rounds.length) { const closed = votes.filter(Boolean).length; box.innerHTML = `<div class="fc-scale"><div class="pan l"><b>${closed}</b><small>closed by the explanation</small></div><div class="beam" style="--tilt:${(closed - (c.rounds.length - closed)) * 3}deg"></div><div class="pan r"><b>${c.rounds.length - closed}</b><small>left something open</small></div></div>`; complete(c, body); return; }
      const r = c.rounds[k];
      box.innerHTML = `<div class="fc-count">ROUND ${k + 1} / ${c.rounds.length}</div><div class="fc-round"><small>SKEPTIC’S EXPLANATION</small><h3>${esc(r.s)}</h3><p>${esc(r.sx)}</p></div><div class="fc-btns"><button type="button" class="fc-ans m" data-v="1">Explains it</button><button type="button" class="fc-ans f" data-v="0">Doesn’t close the case</button></div><div class="fc-reveal"></div>`;
      box.querySelectorAll('.fc-ans').forEach(b => b.addEventListener('click', () => { votes.push(b.dataset.v === '1'); award(60, 'call'); box.querySelector('.fc-btns').remove(); const rv = box.querySelector('.fc-reveal'); rv.className = 'fc-reveal on'; rv.innerHTML = `<b>WHAT REMAINS</b><p>${esc(r.r)}</p>${srcHTML(r.src)}<button type="button" class="fc-cta">${k + 1 < c.rounds.length ? 'Next round' : 'Weigh it all'}</button>`; tone(b.dataset.v === '1' ? 330 : 660, .1, .016, 'triangle'); rv.querySelector('.fc-cta').addEventListener('click', () => { k++; show(); }); }));
    };
    show();
  }

  /* ------------------------------------------------------------ 8 · YOUR VERDICT + promotion */
  function chVerdict(body, c) {
    const prev = fc().vote;
    body.insertAdjacentHTML('beforeend', `<div class="fc-poll" role="radiogroup" aria-label="Your verdict">${c.options.map(o => `<button type="button" role="radio" aria-checked="${prev === o.id}" class="fc-opt${prev === o.id ? ' on' : ''}" data-v="${o.id}">${esc(o.t)}</button>`).join('')}</div><div class="fc-results" hidden></div>`);
    body.querySelectorAll('.fc-opt').forEach(b => b.addEventListener('click', () => {
      body.querySelectorAll('.fc-opt').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
      save(f => { f.vote = b.dataset.v; });
      const res = body.querySelector('.fc-results'); res.hidden = false;
      res.innerHTML = `<h4>Project Signal cadets</h4><div class="fc-live" aria-live="polite"><p class="fc-note">Counting the votes…</p></div><h4>How the public answered</h4><div class="fc-stats">${c.public.map(p => `<div><b>${esc(p.k)}</b><span>${esc(p.t)}</span><small>${esc(p.w)}</small></div>`).join('')}</div>${srcHTML(c.publicSrc)}<button type="button" class="fc-cta fc-vshare" style="background:none;border:1px solid currentColor">Share my verdict</button><button type="button" class="fc-cta fc-promote">${A() && A().rank === 'agent' && fc().briefed ? 'Renew your briefing' : 'Complete your training'}</button>`;
      tone(700, .1, .016); live(res.querySelector('.fc-live'), b.dataset.v, c);
      res.querySelector('.fc-promote').addEventListener('click', () => { save(f => { f.ch[c.n] = f.ch[c.n] || Date.now(); }); ceremony(); });
      res.querySelector('.fc-vshare').addEventListener('click', async ev => { const bt = ev.currentTarget, o = c.options.find(x => x.id === b.dataset.v); try { const r = await (await window.PSHooked.card()).share('verdict', { option: o.t }); if (r === 'copied') { bt.textContent = 'Copied'; setTimeout(() => { bt.textContent = 'Share my verdict'; }, 2000); } } catch {} });
      res.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
    }));
  }
  // live cadet tally (SENTINEL /v1/poll/fc): one anonymous vote per device; the device token is random, not the agent ID
  const SENT = /[?&]sentinel=staging\b/.test(location.search) ? 'https://project-signal-sentinel-staging.aminhersi10.workers.dev' : 'https://project-signal-sentinel.aminhersi10.workers.dev';
  function voter() { let v = ''; try { v = localStorage.getItem('ps-fc-voter') || ''; } catch {} if (!/^[a-f0-9]{32}$/.test(v)) { v = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('ps-fc-voter', v); } catch {} } return v; }
  async function live(box, vote, c) {
    const paint = d => { const t = Math.max(1, d.total); box.innerHTML = `<div class="fc-bars">${c.options.map(o => { const n = d.counts[o.id] || 0, p = Math.round(n / t * 100); return `<div class="fc-bar${o.id === vote ? ' me' : ''}"><span>${esc(o.t)}${o.id === vote ? ' · you' : ''}</span><b>${p}%</b><i style="--w:${p}%"></i></div>`; }).join('')}</div><p class="fc-note">${d.total} cadet${d.total === 1 ? '' : 's'} have voted. One anonymous vote per device — change it any time.</p>`; };
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 9000);
      const r = await fetch(SENT + '/v1/poll/fc', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ vote, voter: voter() }), signal: ctl.signal });
      const d = await r.json(); if (!d.counts) throw new Error(d.error || 'poll'); paint(d);
    } catch { box.innerHTML = '<p class="fc-note">The live tally is out of reach right now — your vote is saved on this device and will count next time.</p>'; save(f => { f.votePending = 1; }); }
  }
  function launches() {
    const f = fc(), ch = f.ch || {}, v = f.vote;
    const L = [['atlas', 'Start with the Atlas', 'Every case on a living map — 150+ encounters on every continent.', 'map'], ['vault', 'Open the Vault', 'The original government documents, highlighted and explained.', 'archive'], ['watch', 'Take the Long Watch', 'Ten thousand years of people looking up.', 'clock']];
    L.push(['oe', 'Voyage to Other Earths', 'Ten real worlds in their stars\u2019 habitable zones, in live 3D.', 'globe']);
    const w = { atlas: 0, vault: 0, watch: 0, oe: -1 };
    if (v === 'nothing' || v === 'mostly') w.vault += 2; if (v === 'unknown' || v === 'visited') w.atlas += 2; if (ch[2]) w.watch++; if (ch[5]) w.vault++; if (ch[4]) w.atlas++;
    return L.sort((a, b) => w[b[0]] - w[a[0]]);
  }
  function ceremony() {
    const wasCadet = !A() || A().rank === 'cadet';
    const id = A() ? A().state.id : '';
    if (A()) A().promote(); else save(f => { f.briefed = Date.now(); });
    try { window.SignalAudio && window.SignalAudio.fcEvent && window.SignalAudio.fcEvent('flourish'); } catch {} sky.brighten(); sky.shimmer(); 
    const box = document.createElement('div'); box.className = 'fc-cer' + (RM() ? ' rm' : ''); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Promotion');
    box.innerHTML = `<canvas aria-hidden="true"></canvas><div class="fc-cer-in"><div class="fc-cer-badge${window.PSInsignia ? ' is-ins' : ''}">${window.PSInsignia ? PSInsignia.rank('agent') : I('seal')}</div><small>${wasCadet ? 'PROMOTION' : 'BRIEFING RENEWED'}</small><div class="fc-cer-rank"><span class="from">CADET</span><span class="arrow">${I('ext')}</span><span class="to">AGENT ${esc(id)}</span></div>${window.PSInsignia ? `<div class="fc-briefed-seal" aria-hidden="true">${PSInsignia.briefed()}</div>` : ''}<b class="fc-briefed-tag">${I('seal', 'psi-gap')}BRIEFED</b><p class="fc-land">${esc(CH[CH.length - 1].landing)}</p><div class="fc-launch">${launches().map((l, i) => `<button type="button" class="${i ? 'fc-ghost' : 'fc-cta'}" data-launch="${l[0]}">${I(l[3], 'psi-gap')}<span><b>${esc(l[1])}</b><small>${esc(l[2])}</small></span></button>`).join('')}</div><button type="button" class="fc-ghost fc-cer-x" data-cer-close>Back to the briefing</button></div>`;
    el.appendChild(box);
    requestAnimationFrame(() => box.classList.add('in'));
    tone(523, .2, .02); setTimeout(() => tone(659, .2, .02), 160); setTimeout(() => tone(784, .2, .02), 320); setTimeout(() => tone(1046, .6, .018), 480);
    if (!RM()) confetti(box.querySelector('canvas'));
    box.addEventListener('click', e => {
      const l = e.target.closest('[data-launch]'); if (l) { const k = l.dataset.launch; close(); setTimeout(() => { if (k === 'atlas') document.getElementById('atlas-launch')?.click(); else if (k === 'vault') window.__vaultOpen && window.__vaultOpen(); else if (k === 'oe') window.__oeOpen && window.__oeOpen(); else document.getElementById('lw-launch')?.click(); }, 320); return; }
      if (e.target.closest('[data-cer-close]')) { box.classList.remove('in'); setTimeout(() => box.remove(), 400); map(); }
    });
    progress();
  }
  function confetti(cv) {
    const ctx = cv.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.scale(d, d);
    const P = Array.from({ length: 140 }, () => ({ x: W / 2, y: H * .38, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 3, r: Math.random() * 3 + 1.5, c: ['#bfe3ff', '#ffffff', '#7fc4ff', '#7dffc8', '#ffd98a'][Math.floor(Math.random() * 5)], a: Math.random() * 6 }));
    const t0 = performance.now(); const f = now => { const t = now - t0; ctx.clearRect(0, 0, W, H); for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += .18; p.vx *= .99; p.a += .1; ctx.globalAlpha = Math.max(0, 1 - t / 2600); ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); } if (t < 2600) requestAnimationFrame(f); else ctx.clearRect(0, 0, W, H); }; requestAnimationFrame(f);
  }

  /* ------------------------------------------------------------ routing */
  function leaveTo(fn) { close(); setTimeout(fn, 300); }
  function onClick(e) {
    const t = e.target;
    if (t.closest('[data-fc-close]')) return close();
    if (t.closest('[data-fc-map]')) return map();
    const ch = t.closest('[data-ch]'); if (ch && !t.closest('.fc-cer')) return chapter(+ch.dataset.ch);
    const vt = t.closest('[data-vault]'); if (vt) return leaveTo(() => window.__vaultOpen && window.__vaultOpen({ doc: vt.dataset.vault }));
    const go = t.closest('[data-go]'); if (go) return leaveTo(() => window.PSNav && window.PSNav.go(go.dataset.go, go.dataset.id));
    const rc = t.closest('[data-recon]'); if (rc && window.PSRecon) { window.PSRecon.open(rc.dataset.recon); return; }
  }
  function onKey(e) { if (e.key !== 'Escape' || !el || el.hidden) return; if (document.querySelector('.rc-ui, .rc-wrap')) return; e.preventDefault(); const cer = el.querySelector('.fc-cer'); if (cer) { cer.remove(); return map(); } if (cur >= 0) map(); else close(); }

  /* ------------------------------------------------------------ open / close */
  async function open(opts = {}) {
    if (!el) build();
    lastFocus = document.activeElement; el.hidden = false; document.documentElement.classList.add('fc-open');
    requestAnimationFrame(() => el.classList.add('on'));
    addEventListener('keydown', onKey, true);
    try { if (location.hash === '#first-contact') history.replaceState({ fc: 1 }, '', location.pathname + location.search + '#first-contact'); else history.pushState({ fc: 1 }, '', location.pathname + location.search + '#first-contact'); } catch {}
    addEventListener('popstate', onPop);
    let first = true; try { first = !sessionStorage.getItem('ps-fc-in'); sessionStorage.setItem('ps-fc-in', '1'); } catch {}
    map();
    if (first && !opts.ch && !opts.beamed) await entrance(); // a beam-up arrival already was the entrance
    if (opts.ch) chapter(opts.ch - 1);
    try { window.PSAnomalies && window.PSAnomalies.visit('fc'); } catch {}
  }
  function onPop() { if (el && !el.hidden) close(true); }
  function close(fromPop) {
    if (!el || el.hidden) return;
    el.classList.remove('on'); document.documentElement.classList.remove('fc-open'); removeEventListener('keydown', onKey, true); removeEventListener('popstate', onPop);
    view.querySelectorAll('video').forEach(v => { try { v.pause(); } catch {} });
    const clear = () => { if (!el.classList.contains('on')) view.innerHTML = ''; };
    if (fromPop) { el.hidden = true; (window.requestIdleCallback || setTimeout)(clear, { timeout: 600 }); } // iOS is already animating: hide now, tidy later
    else setTimeout(() => { if (!el.classList.contains('on')) { el.hidden = true; clear(); } }, 200);
    if (!fromPop) { try { if (location.hash === '#first-contact') history.back(); } catch {} }
    try { lastFocus && lastFocus.focus({ preventScroll: true }); } catch {}
  }
  window.PSFirstContact = { open, close, chapter: n => { open({ ch: n }); } };
})();
