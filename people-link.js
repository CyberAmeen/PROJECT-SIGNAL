/* PROJECT SIGNAL — PERSONS OF INTEREST: site-wide links, preview card, history layer and deck boot (eager, small).
   Reads window.PSPeopleReg (people-registry.js, generated). Every deck's text is watched; the FIRST mention of a
   registered person in each story, entry, file or dossier becomes a soft link. Matching uses full names and
   registered aliases only (never a bare surname), as whole words, case-sensitive. Tapping a link opens a small
   preview card; "Open dossier" opens the full profile over whatever deck is showing. Back closes the profile and
   returns the reader exactly where they were: this file's popstate listener is registered before every deck's,
   and it consumes the history entries the profile added so the deck underneath never sees them.
   Load order: people-registry.js, then this file, BEFORE deck-routes.js. */
(() => {
  'use strict';
  const REG = window.PSPeopleReg; if (!REG) return;
  const V = '20261204p2';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const BY = Object.fromEntries(REG.people.map(p => [p.s, p]));

  /* ------------------------------------------------------------ matcher (same rule as tools/people/build.mjs) */
  const pairs = []; for (const p of REG.people) for (const a of new Set([p.n, ...p.a])) pairs.push([a, p.s]);
  pairs.sort((a, b) => b[0].length - a[0].length);
  const slugOf = Object.fromEntries(pairs);
  let RX = null;
  try { RX = new RegExp('(?<![\\p{L}\\p{N}])(' + pairs.map(x => x[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\p{N}])', 'gu'); } catch { RX = null; }
  const FIRST = new RegExp('(' + [...new Set(pairs.map(x => x[0].split(' ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))].join('|') + ')');

  /* where links may appear, and what counts as one story / entry / file / dossier */
  const ROOTS = '.fc, #stream-shell, #atlas-shell, .rc, #lw-shell, #vault-shell, .poi-dossier, .ps-wo';
  const SCOPE = '.poi-dossier, .stream-slide, .ax-dossier, .rc, .lw-sheet, .lw-mm-card, .vv-body, .vv-sheet, .fc-card, .fc-in, .fc-done, .fc-chapter, .fc-stage, .atlas-case, .ix-echo-row, .wo-dossier';
  const SKIP = 'a, button, input, textarea, select, option, label, script, style, svg, code, pre, [contenteditable], [data-pl-skip], .pl-link, .pl-pop, .ps-portal, .vv-btn, .lw-card, .ix-vid';

  function linkIn(node) {
    if (!RX || !node || !node.isConnected) return;
    const root = node.nodeType === 1 ? node : node.parentElement; if (!root || !root.closest(ROOTS)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: t => (t.data.length < 6 || !FIRST.test(t.data) || (t.parentElement && t.parentElement.closest(SKIP))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const texts = []; let t; while ((t = w.nextNode())) texts.push(t);
    for (const tn of texts) {
      const par = tn.parentElement; if (!par) continue;
      const scope = par.closest(SCOPE) || par.closest(ROOTS); if (!scope) continue;
      const self = scope.getAttribute('data-pl-self');
      RX.lastIndex = 0; let m, cur = tn, offset = 0;
      const str = tn.data, hits = [];
      while ((m = RX.exec(str))) {
        const slug = slugOf[m[1]]; if (!slug || slug === self) continue;
        if (scope.querySelector('.pl-link[data-pl="' + slug + '"]') || hits.some(h => h.slug === slug)) continue;
        hits.push({ i: m.index, s: m[1], slug });
      }
      for (const h of hits) {
        if (scope.querySelector('.pl-link[data-pl="' + h.slug + '"]')) continue;
        const rest = cur.splitText(h.i - offset), after = rest.splitText(h.s.length);
        const a = document.createElement('a'); a.className = 'pl-link'; a.href = '#people/' + h.slug; a.dataset.pl = h.slug;
        a.setAttribute('aria-label', h.s + ': open the Persons of Interest profile');
        a.textContent = h.s; rest.replaceWith(a); cur = after; offset = h.i + h.s.length;
      }
    }
  }
  /* watch every deck; new text is linked when the browser is idle */
  const queue = new Set(); let qT = 0;
  const idle = window.requestIdleCallback || (f => setTimeout(f, 60));
  const flush = () => { qT = 0; const list = [...queue]; queue.clear(); for (const n of list) { try { linkIn(n); } catch {} } };
  const mo = new MutationObserver(recs => {
    for (const r of recs) {
      if (r.type === 'characterData') { if (r.target.parentElement && !r.target.parentElement.closest('.pl-link')) queue.add(r.target.parentElement); continue; }
      for (const n of r.addedNodes) { if (n.nodeType === 1 && !n.classList.contains('pl-link') && !n.classList.contains('pl-pop')) queue.add(n); else if (n.nodeType === 3 && n.parentElement && !n.parentElement.closest('.pl-link')) queue.add(n.parentElement); }
    }
    if (queue.size && !qT) qT = idle(flush, { timeout: 500 });
  });
  const start = () => mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);

  /* ------------------------------------------------------------ styles for links and the preview card (eager, small) */
  const css = document.createElement('style'); css.id = 'pl-css';
  css.textContent = `
.pl-link{position:relative;color:inherit!important;text-decoration:none!important;border-bottom:1px dotted color-mix(in srgb,currentColor 62%,transparent);cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.pl-link::before{content:'';position:absolute;left:-3px;right:-3px;top:50%;height:44px;transform:translateY(-50%)}
.pl-link:hover{border-bottom-style:solid}.pl-link:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:2px}
.pl-pop{position:fixed;z-index:3100;width:min(340px,calc(100vw - 24px));padding:16px 16px 14px;border-radius:16px;background:#0d1120;border:1px solid rgba(255,157,176,.42);box-shadow:0 24px 60px rgba(0,0,0,.55);color:#eef2fb;font:14px/1.45 Inter,system-ui,-apple-system,sans-serif;opacity:0;transform:translateY(6px);transition:opacity .18s ease,transform .18s ease}
.pl-pop.on{opacity:1;transform:none}
.pl-pop-k{display:flex;gap:12px;align-items:center;margin-bottom:8px}
.pl-pop-m{flex:0 0 44px;height:44px;display:grid;place-items:center;border:1.5px solid #ff9db0;color:#ff9db0;font:800 15px/1 Oxanium,ui-monospace,monospace;letter-spacing:.04em;clip-path:polygon(22% 0,78% 0,100% 22%,100% 78%,78% 100%,22% 100%,0 78%,0 22%);background:rgba(255,157,176,.08)}
.pl-pop b{display:block;font:700 16px/1.2 Oxanium,Inter,system-ui,sans-serif;letter-spacing:.02em}
.pl-pop small{display:block;color:#aab3c8;font-size:12px;margin-top:2px}
.pl-pop p{margin:0 0 12px;color:#d7ddea}
.pl-pop-row{display:flex;gap:8px}
.pl-pop-row button{min-height:44px;padding:0 14px;border-radius:12px;font:700 12px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
.pl-pop-go{flex:1;border:1px solid #ff9db0;background:rgba(255,157,176,.14);color:#ffe4ea}
.pl-pop-x{border:1px solid rgba(255,255,255,.18);background:transparent;color:#c9d1e3}
@media (max-width:600px){.pl-pop{left:12px!important;right:12px;top:auto!important;bottom:calc(12px + env(safe-area-inset-bottom));width:auto}}
@media (prefers-reduced-motion:reduce){.pl-pop{transition:none}}`;
  document.head.appendChild(css);

  /* ------------------------------------------------------------ preview card */
  let pop = null, popFor = null;
  function closePop(focusBack) { if (!pop) return; const p = pop, f = popFor; pop = null; popFor = null; p.classList.remove('on'); setTimeout(() => p.remove(), RM() ? 0 : 180); if (focusBack && f && f.isConnected) f.focus({ preventScroll: true }); }
  function openPop(a) {
    const p = BY[a.dataset.pl]; if (!p) return;
    closePop(); popFor = a;
    pop = document.createElement('div'); pop.className = 'pl-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', p.n + ', person of interest');
    pop.innerHTML = `<div class="pl-pop-k"><span class="pl-pop-m" aria-hidden="true">${esc(p.i)}</span><span><b>${esc(p.n)}</b><small>${esc(p.r)}</small></span></div><p>${esc(p.l)}</p><div class="pl-pop-row"><button type="button" class="pl-pop-go">Open dossier</button><button type="button" class="pl-pop-x" aria-label="Close">Close</button></div>`;
    document.body.appendChild(pop);
    const r = a.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = Math.max(12, Math.min(innerWidth - pw - 12, r.left)), y = r.bottom + 10; if (y + ph > innerHeight - 12) y = Math.max(12, r.top - ph - 10);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
    requestAnimationFrame(() => pop && pop.classList.add('on'));
    pop.querySelector('.pl-pop-go').addEventListener('click', () => { const s = p.s; closePop(); open(s, { from: 'link' }); });
    pop.querySelector('.pl-pop-x').addEventListener('click', () => closePop(true));
    pop.querySelector('.pl-pop-go').focus({ preventScroll: true });
    try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('select', {}); } catch {}
  }
  // capture phase: the decks underneath (case cards, slides) never see the tap
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('.pl-link');
    if (a) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); openPop(a); return; }
    if (pop && !e.target.closest('.pl-pop')) closePop();
  }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { e.stopPropagation(); closePop(true); } }, true);
  addEventListener('scroll', () => { if (pop && innerWidth > 600) closePop(); }, { passive: true, capture: true });

  /* ------------------------------------------------------------ history layer: Back closes the profile, nothing else */
  let depth = 0, onDepth = null;
  const base = () => location.pathname + location.search;
  const ownsUrl = () => !location.hash || /^#people(\/|$)/.test(location.hash);
  function push(view) {
    depth++;
    const url = ownsUrl() ? base() + '#people' + (view && view.slug ? '/' + view.slug : '') : location.href;
    try { history.pushState(Object.assign({}, history.state, { psPeople: depth, psView: view || null }), '', url); } catch {}
    return depth;
  }
  function replace(view) { try { const url = ownsUrl() ? base() + '#people' + (view && view.slug ? '/' + view.slug : '') : location.href; history.replaceState(Object.assign({}, history.state, { psPeople: depth, psView: view || null }), '', url); } catch {} }
  function unwind() { if (depth > 0) { const n = depth; try { history.go(-n); } catch {} } }
  addEventListener('popstate', e => {
    const to = (e.state && e.state.psPeople) || 0;
    if (depth === 0 && to === 0) return;
    e.stopImmediatePropagation();
    const was = depth; depth = Math.min(to, depth);
    if (onDepth) onDepth(depth, was, e.state && e.state.psView);
  }, true);

  /* ------------------------------------------------------------ deck boot (styles, data and engine load on first use) */
  let loading = null;
  const css2 = () => new Promise(res => { if (document.getElementById('poi-css')) return res(); const l = document.createElement('link'); l.id = 'poi-css'; l.rel = 'stylesheet'; l.href = 'people.css?v=' + V; l.onload = res; l.onerror = res; document.head.appendChild(l); });
  const js = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?v=' + V; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const load = () => loading || (loading = Promise.all([css2(), js('people-data.js').then(() => js('people.js'))]).catch(e => { loading = null; throw e; }));
  async function open(slug, opts = {}) {
    const btn = document.getElementById('poi-launch');
    btn && btn.classList.add('is-loading');
    try { await load(); window.PSPeopleDeck && window.PSPeopleDeck.open(slug, opts); }
    catch { if (btn) { const b = btn.querySelector('.ps-portal-text b'); if (b) { b.textContent = 'TRY AGAIN'; setTimeout(() => { b.textContent = 'PERSONS OF INTEREST'; }, 2400); } } }
    finally { btn && btn.classList.remove('is-loading'); }
  }
  window.PSPeople = {
    reg: REG, open, load, linkIn, closePop,
    layer: { push, replace, unwind, get depth() { return depth; }, set onDepth(f) { onDepth = f; } }
  };
  const wire = () => {
    const btn = document.getElementById('poi-launch'); if (!btn) return;
    btn.addEventListener('click', () => { try { window.SignalAudio && window.SignalAudio.unlock(); } catch {} open(); });
    const warm = () => idle(() => load().catch(() => {}), { timeout: 600 });
    btn.addEventListener('pointerenter', warm, { once: true, passive: true });
    btn.addEventListener('touchstart', warm, { once: true, passive: true });
    const m = location.hash.match(/^#people(?:\/([a-z0-9-]+))?$/);
    if (m) {
      try { history.replaceState(null, '', base()); } catch {}
      const go = () => open(m[1] && BY[m[1]] ? m[1] : undefined, { from: 'link-in' });
      if (document.getElementById('power-gate')) { addEventListener('pg:done', () => setTimeout(go, 450), { once: true }); setTimeout(() => dispatchEvent(new Event('ps:quickboot')), 60); }
      else setTimeout(go, 300);
    }
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', wire); else wire();
})();
