/* PROJECT SIGNAL — GOLD SIGNAL (eager, small). Gold Signal is now "the most recent one": it stays until a new one is
   issued, always labelled with its honest age, with NEW for the first 48 hours. Every past Gold Signal is kept and can be
   opened from "Past Gold Signals". Data: SENTINEL /v1/gold (latest + archive + criteria). Gold colour is reserved for this.
   Used by Mission Control (the strip above the daily tiles), the Intel Deck (a pinned slide) and the Atlas panel. */
(() => {
  'use strict';
  const SENTINEL = /[?&]sentinel=staging\b/.test(location.search) ? 'https://project-signal-sentinel-staging.aminhersi10.workers.dev' : 'https://project-signal-sentinel.aminhersi10.workers.dev';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DAY = 86400e3;
  let state = { gold: null, archive: [], criteria: '' }, at = 0, pending = null;
  const subs = new Set();

  const age = g => {
    const ms = Math.max(0, Date.now() - Date.parse(g.issuedAt)), d = Math.floor(ms / DAY);
    if (ms < 3600e3) return 'issued in the last hour';
    if (ms < DAY) return 'issued ' + Math.floor(ms / 3600e3) + ' h ago';
    return d === 1 ? 'issued yesterday' : 'issued ' + d + ' days ago';
  };
  const isNew = g => !!g && !g.seeded && Date.now() - Date.parse(g.issuedAt) < 48 * 3600e3;
  const when = g => new Date(g.issuedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  const KIND = { official: 'Official action', major: 'Major story', local: 'Regional report' };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  const okUrl = u => /^https:\/\//.test(u || '');

  function set(j) {
    if (!j) return;
    const arch = Array.isArray(j.goldArchive) ? j.goldArchive.filter(g => g && g.title && g.issuedAt) : [];
    state = { gold: j.gold && j.gold.title ? j.gold : arch[0] || null, archive: arch, criteria: j.criteria || state.criteria };
    at = Date.now(); subs.forEach(f => { try { f(state); } catch {} });
  }
  function load(force) {
    if (!force && at && Date.now() - at < 10 * 60e3) return Promise.resolve(state);
    if (pending) return pending;
    const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
    pending = fetch(SENTINEL + '/v1/gold', { signal: c.signal, cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(set).catch(() => {}).finally(() => { clearTimeout(t); pending = null; }).then(() => state);
    return pending;
  }

  /* ------------------------------------------------------------ styles (gold lives only here) */
  const st = document.createElement('style'); st.id = 'gs-css';
  st.textContent = `
.gs-strip{all:unset;box-sizing:border-box;grid-column:1/-1;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;width:100%;min-height:64px;padding:12px 14px;border-radius:14px;cursor:pointer;
  border:1px solid rgba(255,209,92,.42);background:linear-gradient(110deg,rgba(255,209,92,.10),rgba(10,16,28,.55) 60%);color:#f6efd8;-webkit-tap-highlight-color:transparent}
.gs-strip:focus-visible{outline:2px solid #ffd15c;outline-offset:3px}
.gs-strip:hover{border-color:rgba(255,209,92,.7)}
.gs-dia{width:26px;height:26px;color:#ffd15c}
.gs-k{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font:700 10.5px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:#ffd15c;text-transform:uppercase}
.gs-k i{font-style:normal;color:#c9bf9f;letter-spacing:.06em}
.gs-new{padding:3px 6px;border-radius:5px;background:#ffd15c;color:#1a1405;letter-spacing:.1em}
.gs-t{display:block;margin-top:5px;font:600 14px/1.35 Inter,system-ui,sans-serif;color:#fbf6e6;text-transform:none;letter-spacing:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.gs-go{font:700 11px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;color:#e8d9a8;white-space:nowrap}
.gs-sheet{position:fixed;inset:0;z-index:3050;display:grid;align-items:end;justify-items:center;background:rgba(3,5,10,.62);opacity:0;transition:opacity .2s ease}
.gs-sheet.on{opacity:1}
.gs-panel{width:min(720px,100%);max-height:min(88vh,900px);overflow-y:auto;overscroll-behavior:contain;padding:18px clamp(16px,4vw,28px) calc(22px + env(safe-area-inset-bottom));border-radius:22px 22px 0 0;background:#0d0f17;border:1px solid rgba(255,209,92,.3);color:#eef0f6;font:15px/1.55 Inter,system-ui,sans-serif;transform:translateY(16px);transition:transform .24s cubic-bezier(.2,.8,.2,1)}
.gs-sheet.on .gs-panel{transform:none}
@media (min-width:760px){.gs-sheet{align-items:center}.gs-panel{border-radius:22px}}
.gs-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}
.gs-x{width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#eef0f6;font-size:20px;cursor:pointer}
.gs-h{font:700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.18em;color:#ffd15c;text-transform:uppercase}
.gs-big{margin:10px 0 6px;font:800 clamp(20px,4.2vw,26px)/1.2 Oxanium,Inter,system-ui,sans-serif;color:#fff8e4}
.gs-meta{color:#b9b29c;font-size:13px}
.gs-sum{margin:12px 0;color:#dfe2ea}
.gs-why{display:inline-block;margin:2px 0 10px;padding:5px 9px;border-radius:8px;border:1px solid rgba(255,209,92,.35);color:#e9d79c;font:600 12px/1.2 Inter,system-ui,sans-serif}
.gs-src{margin:8px 0 0;padding-left:18px;font-size:13.5px}.gs-src a{color:#f0e2b0}
.gs-src small{color:#8f8a78;margin-left:6px}
.gs-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;margin-top:14px;border-radius:12px;border:1px solid #ffd15c;background:rgba(255,209,92,.12);color:#fff3cf;font:700 12px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;cursor:pointer}
.gs-past{margin-top:22px;border-top:1px solid rgba(255,255,255,.08);padding-top:14px}
.gs-past h3{margin:0 0 10px;font:700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.18em;color:#c9bf9f;text-transform:uppercase}
.gs-past ol{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.gs-past button{all:unset;box-sizing:border-box;display:grid;gap:3px;width:100%;min-height:52px;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.1);cursor:pointer}
.gs-past button:hover,.gs-past button:focus-visible{border-color:rgba(255,209,92,.6)}
.gs-past small{font:600 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#b9b29c;letter-spacing:.04em}
.gs-past span{color:#eef0f6;font-size:14px}
.gs-crit{margin-top:18px;color:#8e93a3;font-size:12px}
@media (prefers-reduced-motion:reduce){.gs-sheet,.gs-panel{transition:none}}`;
  document.head.appendChild(st);

  const DIA = '<svg class="gs-dia" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.2 6.8L22 12l-6.8 3.2L12 22l-3.2-6.8L2 12l6.8-3.2z" fill="currentColor"/></svg>';

  /* ------------------------------------------------------------ the detail + archive sheet */
  let sheet = null, lastFocus = null;
  function detailHTML(g) {
    const src = (g.sources || []).filter(s => okUrl(s.url));
    return `<div class="gs-h">${isNew(g) ? '<span class="gs-new">NEW</span> ' : ''}${g === state.gold ? 'Latest Gold Signal' : 'Gold Signal'} · ${esc(age(g))}</div>
      <h2 class="gs-big" id="gs-title">${esc(g.title)}</h2>
      <div class="gs-meta">${esc(when(g))} · ${esc(KIND[g.kind] || 'Gold Signal')}${g.outlet ? ' · ' + esc(g.outlet) : ''}</div>
      ${g.summary ? `<p class="gs-sum">${esc(g.summary)}</p>` : ''}
      ${g.why ? `<span class="gs-why">${esc(g.why)}</span>` : ''}
      ${g.note ? `<p class="gs-crit">Correction (${esc(g.corrected || '')}): ${esc(g.note)}</p>` : ''}
      ${src.length ? `<ol class="gs-src">${src.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name || host(s.url))}</a><small>${esc(s.tier === 'official' ? 'official source' : host(s.url))}</small></li>`).join('')}</ol>` : ''}
      ${okUrl(g.url) ? `<a class="gs-btn" href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">Read the primary source</a>` : ''}`;
  }
  function open(focusId) {
    const g = (focusId && state.archive.find(x => x.id === focusId)) || state.gold; if (!g) return;
    close(true);
    lastFocus = document.activeElement;
    sheet = document.createElement('div'); sheet.className = 'gs-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'gs-title');
    const past = state.archive.filter(x => x.id !== g.id);
    sheet.innerHTML = `<div class="gs-panel"><div class="gs-top"><span class="gs-h">◆ Gold Signal</span><button type="button" class="gs-x" aria-label="Close">×</button></div>
      <div class="gs-detail">${detailHTML(g)}</div>
      ${past.length ? `<section class="gs-past"><h3>Past Gold Signals</h3><ol>${past.map(x => `<li><button type="button" data-gs="${esc(x.id)}"><small>${esc(when(x))} · ${esc(KIND[x.kind] || '')}</small><span>${esc(x.title)}</span></button></li>`).join('')}</ol></section>` : ''}
      ${state.criteria ? `<p class="gs-crit">${esc(state.criteria)}</p>` : ''}</div>`;
    document.body.appendChild(sheet);
    requestAnimationFrame(() => sheet && sheet.classList.add('on'));
    sheet.addEventListener('click', e => {
      if (e.target === sheet || e.target.closest('.gs-x')) return close();
      const b = e.target.closest('[data-gs]'); if (b) { open(b.dataset.gs); }
    });
    sheet.querySelector('.gs-x').focus({ preventScroll: true });
    try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('open', {}); } catch {}
  }
  function close(silent) {
    if (!sheet) return; const s = sheet; sheet = null; s.classList.remove('on'); setTimeout(() => s.remove(), RM() || silent ? 0 : 200);
    if (!silent && lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) { e.stopPropagation(); close(); } }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-gs-open]'); if (!b) return; e.preventDefault(); e.stopPropagation(); load().then(() => open(b.dataset.gsOpen || undefined)); }, true);

  /* ------------------------------------------------------------ Mission Control strip */
  function stripHTML(g) {
    return `${DIA}<span><span class="gs-k">${isNew(g) ? '<span class="gs-new">NEW</span>' : ''}Latest Gold Signal <i>· ${esc(age(g))}</i></span><span class="gs-t">${esc(g.title)}</span></span><span class="gs-go">Open ›</span>`;
  }
  function paintStrip() {
    const con = document.querySelector('.bridge-console'); if (!con) return;
    let b = document.getElementById('gs-strip');
    if (!state.gold) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'gs-strip'; b.className = 'gs-strip';
      b.addEventListener('click', () => open());
    }
    const anchor = con.querySelector(':scope > .pn-continue') || con.querySelector(':scope > .hk-daily') || con.querySelector(':scope > .scan-console') || con.querySelector(':scope > .bridge-console-bottom');
    if (anchor && b.nextElementSibling !== anchor) con.insertBefore(b, anchor); else if (!anchor && !b.parentNode) con.appendChild(b);
    b.innerHTML = stripHTML(state.gold);
    b.setAttribute('aria-label', 'Latest Gold Signal, ' + age(state.gold) + (isNew(state.gold) ? ', new' : '') + ': ' + state.gold.title + '. Open, including past Gold Signals');
  }
  subs.add(paintStrip);
  const boot = () => { (window.requestIdleCallback || setTimeout)(() => load(), { timeout: 2500 }); setTimeout(paintStrip, 4000); setTimeout(paintStrip, 9000); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot();
  setInterval(() => { if (!document.hidden) load(true); }, 15 * 60e3);

  window.PSGold = {
    get state() { return state; }, load, set, open, close, age, isNew, when, KIND,
    onChange(f) { subs.add(f); return () => subs.delete(f); }
  };
})();
