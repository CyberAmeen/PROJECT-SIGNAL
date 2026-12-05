/* PROJECT SIGNAL — CROSS-DECK NAVIGATION (eager, small).
   PSNav.go(deck, id): leave whatever deck is open and land on a case, file or entry anywhere.
     decks: 'atlas' (U.S. dossier ps-…), 'world' (international w-…), 'vault' (file id), 'watch' (Long Watch entry id)
   PSNav.random(): RANDOM SIGNAL — a hyperspace jump to a random item (Mission Control control).
   PSNav.rail(host, deck, id): "KEEP EXPLORING" — 3 related items from OTHER decks, by shared motif and era.
   Totals for Mission Control's status line come from the same generated index (signal-index.js, lazy). */
(() => {
  'use strict';
  const V = '20261204h4';
  let idx = null, idxP = null;
  const load = () => idx ? Promise.resolve(idx) : idxP || (idxP = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'signal-index.js?v=' + V; s.onload = () => { idx = window.PSIndex; res(idx); }; s.onerror = () => { idxP = null; rej(); }; document.head.appendChild(s);
  }));
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const DECK = { atlas: ['ATLAS DECK', 'atlas', 'map'], world: ['ATLAS DECK · WORLD', 'atlas', 'globe'], vault: ['VAULT DECK', 'vault', 'archive'], watch: ['WATCH DECK', 'watch', 'clock'] };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const shown = sel => { const e = document.querySelector(sel); return e && !e.hidden && getComputedStyle(e).display !== 'none'; };

  /* ------------------------------------------------------------ leave the current deck */
  async function leave(target) {
    try { window.PSRecon && window.PSRecon.close(true); } catch {}
    try { if (window.PSVault && document.body.classList.contains('vault-open') && target !== 'vault') { window.PSVault.close(); await sleep(260); } } catch {}
    try { if (window.LongWatch && window.LongWatch.isOpen && target !== 'watch') { window.LongWatch.close({ quick: true }); await sleep(260); } } catch {}
    try { if (window.PSWorld && window.PSWorld.isOpen && target !== 'world') { window.PSWorld.close(true); await sleep(200); } } catch {}
    try { if (shown('#stream-shell') || document.body.classList.contains('stream-open')) { const c = document.getElementById('stream-close'); c && c.click(); await sleep(260); } } catch {}
    if (target !== 'atlas' && target !== 'world' && shown('#atlas-shell')) { const x = document.getElementById('atlas-exit'); x && x.click(); await sleep(420); }
  }
  async function openAtlasCase(id) {
    const sh = document.getElementById('atlas-shell');
    if (!shown('#atlas-shell')) { const b = document.getElementById('atlas-launch'); b && b.click(); const t0 = performance.now(); while (!shown('#atlas-shell') && performance.now() - t0 < 3500) await sleep(60); await sleep(120); }
    try { window.__atlasAscension.skipBoot(); } catch {}
    await sleep(380);
    try { window.__atlasAscension.openDossier(id); } catch {}
    return sh;
  }
  async function go(deck, id) {
    await leave(deck);
    try {
      if (deck === 'atlas') await openAtlasCase(id);
      else if (deck === 'world') window.__worldOpen && window.__worldOpen({ case: id });
      else if (deck === 'vault') window.__vaultOpen && window.__vaultOpen({ doc: id });
      else if (deck === 'watch') { if (window.__lwLoad) await window.__lwLoad(); window.LongWatch && window.LongWatch.openEntry(id); }
    } catch {}
  }

  /* ------------------------------------------------------------ RANDOM SIGNAL */
  function jump(label) {
    return new Promise(res => {
      const el = document.createElement('div'); el.className = 'pn-jump'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<canvas></canvas><div class="pn-jump-t"><small>SURPRISE ME · LOCKING ON</small><b>${esc(label)}</b></div>`;
      document.body.appendChild(el);
      try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('warp', {}); } catch {}
      if (RM()) { requestAnimationFrame(() => el.classList.add('in')); setTimeout(() => { res(); setTimeout(() => el.classList.add('out'), 200); setTimeout(() => el.remove(), 700); }, 650); return; }
      const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
      const W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
      const S = Array.from({ length: 260 }, () => ({ a: Math.random() * 6.283, r: Math.random() * .9 + .02, z: Math.random(), c: Math.random() < .2 ? '125,255,200' : '225,240,255' }));
      const t0 = performance.now(), D = 1150; let raf = 0;
      const frame = now => {
        const t = Math.min(1, (now - t0) / D), sp = t < .7 ? Math.pow(t / .7, 2.4) : 1 - (t - .7) / .3 * .9;
        ctx.fillStyle = `rgba(2,6,8,${.35 - .2 * sp})`; ctx.fillRect(0, 0, W, H);
        const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2;
        for (const s of S) {
          const r0 = s.r * R * (.15 + s.z), r1 = r0 * (1 + sp * 1.6 + .02);
          ctx.strokeStyle = `rgba(${s.c},${.25 + .75 * sp * s.z})`; ctx.lineWidth = .6 + s.z * 1.6 * (.4 + sp);
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(s.a) * r0, cy + Math.sin(s.a) * r0); ctx.lineTo(cx + Math.cos(s.a) * r1, cy + Math.sin(s.a) * r1); ctx.stroke();
          s.r += .004 + sp * .05 * s.z; if (s.r > 1.1) { s.r = .02; s.a = Math.random() * 6.283; }
        }
        if (t > .72) { ctx.fillStyle = `rgba(220,255,240,${(t - .72) / .28 * .9})`; ctx.fillRect(0, 0, W, H); }
        if (t < 1) raf = requestAnimationFrame(frame); else { res(); el.classList.add('out'); setTimeout(() => el.remove(), 520); }
      };
      requestAnimationFrame(() => el.classList.add('in')); raf = requestAnimationFrame(frame);
    });
  }
  let lastRandom = '';
  async function random(given) {   // given: [deck, id, title] chosen by ps-next.js (SURPRISE ME); without it, any item
    let it = Array.isArray(given) ? given : null;
    if (!it) { const I = await load(); do { it = I.items[Math.floor(Math.random() * I.items.length)]; } while (I.items.length > 1 && it[1] === lastRandom); }
    lastRandom = it[1];
    const jp = jump(it[2]);
    await sleep(RM() ? 300 : 640); // navigate while the jump is at full speed
    go(it[0], it[1]);
    await jp;
  }

  /* ------------------------------------------------------------ KEEP EXPLORING rails */
  function related(deck, id, n = 3) {
    const I = idx; if (!I) return [];
    const me = I.items.find(x => x[0] === deck && x[1] === id); if (!me) return [];
    const myM = new Set(me[5]), y = me[3];
    const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
    const score = x => { let s = 0; for (const m of x[5]) if (myM.has(m)) s += 3; if (y != null && x[3] != null) s += Math.max(0, 2 - Math.abs(x[3] - y) / 40); return s + hash(id + x[1]) * .9; };
    const pool = I.items.filter(x => x[0] !== deck && !(deck === 'atlas' && x[0] === 'world' && false)).map(x => [score(x), x]).sort((a, b) => b[0] - a[0]);
    const out = [], used = new Set();
    for (const [, x] of pool) { if (out.length >= n) break; if (used.has(x[0]) && pool.length > 20 && out.length < 2) continue; out.push(x); used.add(x[0]); }
    return out;
  }
  async function rail(host, deck, id, before) {
    if (!host || host.querySelector(':scope > .pn-rail')) return;
    try { await load(); } catch { return; }
    if (host.querySelector(':scope > .pn-rail')) return;
    const r = related(deck, id); if (!r.length) return;
    const box = document.createElement('section'); box.className = 'pn-rail pn-' + (DECK[deck] || DECK.atlas)[1];
    box.innerHTML = `<h4>${window.PSI ? PSI('spark', 'hub', 'psi-gap') : ''}KEEP EXPLORING<small>three doors into other decks</small></h4><div class="pn-cards">${r.map(x => {
      const D = DECK[x[0]]; return `<button type="button" class="pn-card pn-${D[1]}" data-pn-deck="${x[0]}" data-pn-id="${esc(x[1])}"><span class="pn-k">${window.PSI ? PSI(D[2], D[1], 'psi-gap') : ''}${D[0]}</span><b>${esc(x[2])}</b><small>${x[3] != null ? (x[3] < 0 ? -x[3] + ' BCE' : x[3]) + ' · ' : ''}${esc(x[4] || '')}</small></button>`; }).join('')}</div>`;
    box.addEventListener('click', e => { const b = e.target.closest('[data-pn-deck]'); if (!b) return; e.stopPropagation(); try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('select', {}); } catch {} go(b.dataset.pnDeck, b.dataset.pnId); });
    if (before && before.parentNode === host) host.insertBefore(box, before); else host.appendChild(box);
  }
  // Atlas (U.S.) and Global Atlas dossiers rebuild on selection: watch and attach
  const hook = () => {
    const a = document.querySelector('.ax-dossier'); if (a && !a.hidden && !a.querySelector('.pn-rail')) { const id = (a.querySelector('.ax-caseid')?.textContent || '').trim().toLowerCase(); if (/^ps-\d+/.test(id)) window.PSNav.rail(a, 'atlas', id); }
    const w = document.querySelector('.wx-dossier'); if (w && !w.hidden && !w.querySelector('.pn-rail')) { const m = (w.querySelector('.wx-dh span')?.textContent || '').match(/INTL-([A-Z0-9-]+)/); if (m) window.PSNav.rail(w, 'world', 'w-' + m[1].toLowerCase()); }
  };
  new MutationObserver(() => { if (document.querySelector('.ax-dossier,.wx-dossier')) hook(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

  /* ------------------------------------------------------------ Mission Control: Random Signal + totals */
  function mount() {
    const grid = document.querySelector('.bridge-console'); if (!grid || document.getElementById('random-signal')) return;
    const bar = document.createElement('div'); bar.className = 'pn-bar';
    bar.innerHTML = `<button type="button" id="random-signal" class="pn-random" aria-label="Surprise me: jump to a case, file or entry you have not opened">${window.PSI ? PSI('shuffle', 'hub', 'psi-gap') : ''}<b>SURPRISE ME</b><small>a file you have not opened</small></button><p class="pn-totals" aria-live="polite"></p>`;
    grid.after(bar);
    bar.querySelector('#random-signal').addEventListener('click', () => { try { window.SignalAudio && window.SignalAudio.unlock && window.SignalAudio.unlock(); } catch {} window.PSNav.random(); });
    const paint = I => { const t = I.totals; bar.querySelector('.pn-totals').textContent = `${t.encounters} encounters · ${t.files} files · ${t.entries} entries across ${t.eras} eras of history`; };
    (window.requestIdleCallback || setTimeout)(() => load().then(paint).catch(() => {}), { timeout: 2500 });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

  const css = `.pn-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:12px 0 0}
.pn-random{display:inline-flex;align-items:center;gap:2px;padding:10px 16px;border-radius:999px;border:1px solid rgba(125,255,200,.4);background:linear-gradient(120deg,rgba(10,40,30,.75),rgba(8,24,30,.75));color:#d9fff0;font:700 12px/1 Oxanium,ui-sans-serif,system-ui;letter-spacing:.16em;cursor:pointer;box-shadow:0 0 0 1px rgba(125,255,200,.08) inset,0 6px 22px rgba(0,0,0,.35);transition:transform .2s,box-shadow .2s}
.pn-random small{font:600 10px/1 ui-monospace,monospace;letter-spacing:.12em;opacity:.6;margin-left:8px;text-transform:uppercase}
.pn-random:hover{transform:translateY(-2px);box-shadow:0 0 0 1px rgba(125,255,200,.25) inset,0 10px 30px rgba(40,255,170,.18)}
.pn-random .psi{color:#7dffc8}
.pn-totals{margin:0;font:600 11px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.1em;color:rgba(210,255,236,.62);text-transform:uppercase}
.pn-jump{position:fixed;inset:0;z-index:2147483000;background:#020608;opacity:0;transition:opacity .25s}
.pn-jump.in{opacity:1}.pn-jump.out{opacity:0;transition:opacity .5s}
.pn-jump canvas{position:absolute;inset:0;width:100%;height:100%}
.pn-jump-t{position:absolute;left:0;right:0;bottom:22%;text-align:center;color:#e9fff6;font:700 18px/1.3 Oxanium,ui-sans-serif,system-ui;letter-spacing:.06em;padding:0 24px;text-shadow:0 0 18px rgba(80,255,180,.5)}
.pn-jump-t small{display:block;font:600 11px/1 ui-monospace,monospace;letter-spacing:.3em;color:#7dffc8;margin-bottom:10px}
.pn-rail{margin:22px 0 6px;padding-top:14px;border-top:1px solid rgba(255,255,255,.1)}
.pn-rail h4{margin:0 0 10px;font:700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.24em;color:#9fe7c8;display:flex;align-items:center;gap:2px;flex-wrap:wrap}
.pn-rail h4 small{margin-left:auto;font-weight:500;letter-spacing:.08em;opacity:.55;text-transform:none;font-family:ui-sans-serif,system-ui}
.pn-cards{display:grid;gap:8px}
.pn-card{display:grid;gap:4px;text-align:left;padding:11px 13px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;cursor:pointer;transition:background .2s,border-color .2s,transform .2s}
.pn-card:hover,.pn-card:focus-visible{background:rgba(255,255,255,.08);transform:translateY(-1px)}
.pn-card .pn-k{font:700 9.5px/1 ui-monospace,monospace;letter-spacing:.2em;opacity:.8}
.pn-card b{font:600 14px/1.3 ui-sans-serif,system-ui}
.pn-card small{font-size:11.5px;opacity:.62}
.pn-card.pn-atlas{border-color:rgba(125,255,200,.25)}.pn-card.pn-atlas .pn-k{color:#7dffc8}
.pn-card.pn-vault{border-color:rgba(255,110,120,.28)}.pn-card.pn-vault .pn-k{color:#ff9aa4}
.pn-card.pn-watch{border-color:rgba(255,200,140,.3)}.pn-card.pn-watch .pn-k{color:#ffcf9d}
@media (min-width:760px){.pn-cards{grid-template-columns:repeat(3,1fr)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  window.PSNav = { go, random, rail, related, load };
})();
