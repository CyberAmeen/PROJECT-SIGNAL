/* PROJECT SIGNAL — native bridge. On the website this does nothing (window.PSNative.isNative === false).
   Inside the iPhone app (Capacitor) it connects the site to the native layer (native/ios-src/App/SignalNativePlugin.swift):
   share sheet, haptics, push registration (used by pocket.js), Home Screen widget data, "Save to device" PDFs for
   Vault files and Long Watch chapters, deep links from widgets and notifications, and network-first live data. */
(() => {
  'use strict';
  const C = window.Capacitor;
  const isNative = !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  const noop = () => Promise.resolve(null);
  const N = window.PSNative = { isNative, haptic: noop, share: null, push: null, save: null, showSaved: noop, syncWidgets: noop };
  if (!isNative) return;

  const html = document.documentElement; html.classList.add('ps-native');
  const SITE = 'https://cyberameen.github.io/PROJECT-SIGNAL/';
  const call = (method, options = {}) => C.nativePromise('SignalNative', method, options);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- haptics + share */
  N.haptic = (type = 'light') => call('haptic', { type }).catch(() => null);
  // an attached image (share cards) is sent as base64 and written to a temporary PNG by the plugin
  const b64 = f => new Promise(res => { try { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => res(''); r.readAsDataURL(f); } catch { res(''); } });
  N.share = async (d = {}) => { const f = d.files && d.files[0]; return call('share', { title: d.title || '', text: d.text || d.title || '', url: d.url && !String(d.text || '').includes(d.url) ? d.url : '', image: f ? await b64(f) : '' }); };
  try { Object.defineProperty(navigator, 'share', { configurable: true, value: d => N.share(d || {}).then(() => undefined) }); } catch {}
  try { Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true }); } catch {}

  /* ---------- touch feedback: one quiet tick per deliberate action (never on scroll, never repeated within 80 ms).
     Decks that already play their own haptics (Vault door, Decrypt result, Anomaly capture) are left alone. */
  {
    let last = 0;
    const tick = type => { const now = performance.now(); if (now - last < 80) return; last = now; N.haptic(type); };
    const OWN = '.v3-door, .v3-skip, [data-dc-key], .dc-key, .an-catch';
    document.addEventListener('click', e => {
      const t = e.target && e.target.closest ? e.target : null; if (!t || t.closest(OWN)) return;
      if (t.closest('.ps-portal, .hk-tile, .hk-trow, .pn-card, .pn-step-go, .vs-arcbtn, .lw-resume, .fc-mis, #random-signal')) return tick('medium'); // going somewhere
      if (t.closest('[role=tab], .vs-chip, .atlas-chip, .ix-tool, .pill, input[type=checkbox], [aria-pressed], summary, .poi-chip')) return tick('selection');
      if (t.closest('button, a[href], [role=button], [data-doc], [data-x]')) return tick('light');
    }, true);
    addEventListener('intel:slide', () => tick('selection'));
    addEventListener('lw:era', () => tick('soft'));
  }

  /* ---------- push (pocket.js uses these instead of Web Push inside the app) */
  N.push = {
    status: () => call('pushStatus').then(r => r.permission).catch(() => 'default'),
    register: () => call('pushRegister'), // → {granted, token, env}
    openSettings: () => call('openSettings')
  };
  /* The Sky Tonight: one approximate position, asked for only after the user taps "Use my location" → {state, lat, lon} */
  N.skyLocation = () => call('skyLocation');
  N.pushPerm = 'default'; N.push.status().then(p => { N.pushPerm = p; });

  /* ---------- live data: network first, bundled copy as the fallback */
  const LIVE = [/(^|\/)data\/intel-archive\.json/, /(^|\/)data\/sky\/elements\.json/]; // the same file for everyone; the request carries nothing about the user
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    try {
      const u = typeof input === 'string' ? input : input && input.url;
      const abs = new URL(u, location.href);
      if (abs.origin === location.origin && LIVE.some(re => re.test(abs.pathname))) {
        const remote = SITE + abs.pathname.replace(/^\/+/, '') + abs.search;
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 5000);
        return realFetch(remote, Object.assign({}, init, { signal: ctl.signal, cache: 'no-store' }))
          .then(r => { clearTimeout(t); if (!r.ok) throw new Error(r.status); return r; })
          .catch(() => realFetch(input, init));
      }
    } catch {}
    return realFetch(input, init);
  };

  /* ---------- deep links: widgets, notification taps, projectsignal:// */
  const after = ms => new Promise(r => setTimeout(r, ms));
  const gateGone = () => new Promise(res => { if (!document.getElementById('power-gate')) res(); else addEventListener('pg:done', () => setTimeout(res, 350), { once: true }); });
  async function route(url) {
    if (!url) return;
    let u; try { u = new URL(url); } catch { return; }
    await gateGone();
    if (u.protocol === 'projectsignal:') {
      const parts = (u.host + u.pathname).split('/').filter(Boolean); // open/decrypt · open/lw/<id> · open/vault/<id>
      const [, what, id] = parts[0] === 'open' ? parts : ['open', ...parts];
      if (what === 'decrypt') { const H = window.PSHooked; if (H && H.decrypt) (await H.decrypt()).open(); return; }
      if (what === 'board') { const H = window.PSHooked; if (H && H.board) (await H.board()).open(id || undefined); return; }
      if (what === 'deepfile') { const H = window.PSHooked; if (H && H.deepfile) (await H.deepfile()).open(); return; }
      if (what === 'lw' && id && window.PSNav) return window.PSNav.go('watch', id);
      if (what === 'vault' && id && window.PSNav) return window.PSNav.go('vault', id);
      if (what === 'people' && window.PSPeople) return window.PSPeople.open(id || undefined, { from: id ? 'link' : undefined });
      if (what === 'sky') { if (window.__skyOpen) window.__skyOpen(); return; }
      if (what === 'saved') return N.showSaved();
      if (what === 'vault' && window.PSNav) { const b = document.getElementById('vault-launch'); if (b) b.click(); return; }
      if (what === 'intel') { const b = document.getElementById('nav-stream'); if (b) b.click(); return; }
      if (what === 'onthisday') {
        try {
          const days = (await (await fetch('data/onthisday.json')).json()).days || {}, d = new Date();
          const r = days[String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')];
          if (r && window.PSNav) return window.PSNav.go(r.kind === 'vault' ? 'vault' : 'watch', r.id);
        } catch {}
        return;
      }
      if (what === 'story') { const target = u.searchParams.get('url'); if (target && /^https:\/\//.test(target)) return route(target); return; }
      return;
    }
    // a story link from a notification: same page, story parameters → let the site open it
    if (u.origin + u.pathname === SITE.replace(/\/$/, '') + '/' || u.href.startsWith(SITE)) {
      const target = location.pathname.replace(/[^/]*$/, '') + 'index.html' + u.search;
      if (window.PocketSignal && window.PocketSignal.openStory && u.searchParams.get('story')) { try { window.PocketSignal.openStory(u.searchParams.get('story'), u.searchParams.get('sid')); return; } catch {} }
      location.replace(target);
    }
  }
  const onNative = e => {
    const d = e && (e.detail || e); if (!d) return;
    if (d.type === 'openUrl' || d.type === 'pushOpened') route(d.url);
    else if (d.type === 'cloudChanged') cloudPull();
    else if (d.type === 'liveToken') liveToken(d.token);
  };
  addEventListener('psnative', e => onNative(e));
  call('ready').then(r => { console.info('[PSNative] bridge ready, pending events: ' + ((r && r.events || []).length)); (r && r.events || []).forEach(onNative); }).catch(e => console.error('[PSNative] bridge failed', e && e.message));
  addEventListener('error', e => console.error('[PSNative] page error: ' + (e.message || '') + ' @ ' + (e.filename || '').split('/').pop() + ':' + (e.lineno || 0)));
  addEventListener('unhandledrejection', e => console.error('[PSNative] unhandled: ' + ((e.reason && e.reason.message) || e.reason)));

  /* ---------- Home Screen widgets: today's Decrypt state and streak */
  N.syncWidgets = () => {
    try {
      const A = window.PSAgent, Ck = window.PSClock; if (!A || !A.state || !Ck) return Promise.resolve();
      const n = Ck.day(), d = (A.state.decrypt && A.state.decrypt.days && A.state.decrypt.days[n]) || {};
      const g = Array.isArray(d.g) ? d.g.length : (d.g || 0);
      return call('setWidgetData', { data: { decrypt: { n, done: !!d.done, ok: !!d.ok, g }, streak: (A.state.decrypt && A.state.decrypt.cur) || 0, at: Date.now() } }).catch(() => null);
    } catch { return Promise.resolve(); }
  };
  addEventListener('load', () => setTimeout(N.syncWidgets, 2500));
  document.addEventListener('visibilitychange', () => { if (document.hidden) N.syncWidgets(); });

  /* ---------- iCloud: the agent profile (streaks, codex, Vault progress, First Contact) follows the person between devices.
     Merge is a union (PSAgent.mergeIn), so syncing can only add progress, never lose it. */
  let cloudT = 0, lastPushed = '';
  async function cloudPull() {
    const A = window.PSAgent; if (!A || !A.mergeIn) return;
    try { const r = await call('cloudGet', { key: 'agent' }); if (r && r.value) { const v = JSON.parse(r.value); if (v && v.v === 1) { lastPushed = r.value; A.mergeIn(v); } } } catch {}
  }
  function cloudPush() {
    const A = window.PSAgent; if (!A || !A.state) return;
    try { const v = JSON.stringify(A.state); if (v === lastPushed) return; lastPushed = v; call('cloudSet', { key: 'agent', value: v }).catch(() => {}); } catch {}
  }
  function cloudStart() {
    const A = window.PSAgent; if (!A || !A.on) return setTimeout(cloudStart, 800);
    cloudPull().then(() => { A.on(() => { clearTimeout(cloudT); cloudT = setTimeout(cloudPush, 4000); }); cloudPush(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) cloudPush(); else cloudPull(); });
  }
  addEventListener('load', () => setTimeout(cloudStart, 1200));

  /* ---------- Game Center: best Daily Decrypt streak on the leaderboard. Signs in only when the person taps the trophy. */
  const best = () => { try { return (window.PSAgent.state.decrypt || {}).best || 0; } catch { return 0; } };
  let lastBest = -1;
  function gcWatch() {
    const A = window.PSAgent; if (!A || !A.on) return setTimeout(gcWatch, 900);
    lastBest = best();
    A.on(() => { const b = best(); if (b > lastBest) { lastBest = b; call('gcSubmit', { best: b }).catch(() => {}); } });
  }
  addEventListener('load', () => setTimeout(gcWatch, 1500));
  N.leaderboard = () => call('gcShow', { best: best() }).then(r => { if (r && !r.authenticated) toast('Game Center is off. Sign in under Settings › Game Center to see the leaderboard.'); else if (r && r.ready === false) toast('Your best streak is saved. The leaderboard opens with the App Store release.'); }).catch(() => {});
  const TROPHY = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6M10 17h4"/></svg>';

  /* ---------- Gold Signal Live Activity: the push-to-start token rides along with the alert subscription */
  function liveToken(t) {
    if (!t || !/^[0-9a-f]{32,400}$/i.test(t)) return;
    N.liveToken = t;
    try {
      const sub = JSON.parse(localStorage.getItem('ps-push') || 'null');
      if (sub && sub.native && sub.live !== t && window.PocketSignal && window.PocketSignal.subscribe) window.PocketSignal.subscribe(sub.prefs).catch(() => {});
    } catch {}
  }

  /* ---------- Save to device: Vault files and Long Watch chapters as PDFs (Files › On My iPhone › Project Signal) */
  function toast(text, action) {
    const t = document.createElement('div'); t.className = 'psn-toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span>${esc(text)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
    if (action) t.querySelector('button').addEventListener('click', () => { t.remove(); action.run(); });
    document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('on'));
    setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 400); }, 4200);
  }
  const srcLine = s => !s ? '' : (Array.isArray(s) ? s : [s]).map(x => typeof x === 'string' ? x : [x.label, x.url].filter(Boolean).join(' — ')).join('\n');
  function vaultPayload(id) {
    const D = window.PSVaultData, d = D && D.docs.find(x => x.id === id); if (!d) return null;
    const pages = d.pages || [];
    return {
      id: 'vault-' + d.id, kind: 'vault', kicker: 'Project Signal · The Vault', title: d.t, subtitle: d.short || '',
      meta: [['Agency', d.agency], ['Written', d.written], ['Classification', d.cls], ['Declassified', d.decl], ['Released via', d.route]].filter(x => x[1]).map(x => x[0] + ': ' + x[1]),
      sections: [{ heading: 'What it says', paragraphs: [].concat(d.summary || []) }, d.why && { heading: 'Why it matters', paragraphs: [].concat(d.why) }, { heading: 'Source', paragraphs: [srcLine(d.src), d.lic || ''].filter(Boolean) }].filter(Boolean),
      images: pages.map((p, i) => ({ src: p.f + '-1600.webp', caption: `Original page ${i + 1} of ${pages.length}` })),
      footer: 'Saved from Project Signal for offline reading.'
    };
  }
  function lwPayload(eraId) {
    const L = window.LW_DATA, era = L && L.eras.find(x => x.id === eraId); if (!era) return null;
    const evs = L.events.filter(e => e.era === eraId);
    const yr = y => y < 0 ? `${-y} BCE` : String(y);
    return {
      id: 'lw-' + era.id, kind: 'lw', kicker: 'Project Signal · The Long Watch', title: `${era.title}`, subtitle: `${era.name} · ${yr(era.from)}–${era.to >= 2026 ? 'today' : yr(era.to)}`,
      meta: [era.line || ''],
      sections: evs.map(e => ({ heading: `${e.date} — ${e.title}`, paragraphs: [e.place, e.hook, e.reported, e.reading, e.skeptics && 'What skeptics say: ' + e.skeptics, e.endures && 'Why it endures: ' + e.endures, e.sources && 'Sources: ' + srcLine(e.sources).replace(/\n/g, '; ')].filter(Boolean) })),
      images: evs.map(e => ({ src: `lw/img/${e.id}-640.webp`, caption: e.title })),
      footer: 'Saved from Project Signal for offline reading. Reports are given as they were reported.'
    };
  }
  N.save = async (payload, btn) => {
    if (!payload) return;
    if (btn) { btn.disabled = true; btn.dataset.label = btn.dataset.label || btn.textContent; btn.textContent = 'SAVING…'; }
    try { const r = await call('savePDF', payload); N.haptic('success'); if (btn) btn.textContent = 'SAVED'; toast('Saved to your iPhone — Files › Project Signal', { label: 'OPEN', run: () => call('openSaved', { id: r.id }) }); }
    catch (e) { N.haptic('error'); if (btn) btn.textContent = btn.dataset.label; toast('Could not save: ' + (e && e.message || 'error')); }
    finally { if (btn) setTimeout(() => { btn.disabled = false; btn.textContent = btn.dataset.label; }, 2500); }
  };
  N.showSaved = async () => {
    let items = []; try { items = (await call('listSaved')).items || []; } catch {}
    const veil = document.createElement('div'); veil.className = 'psn-veil';
    const sh = document.createElement('div'); sh.className = 'psn-sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', 'Saved on this iPhone');
    const row = it => `<li data-id="${esc(it.id)}"><button type="button" class="psn-open"><small>${it.kind === 'lw' ? 'LONG WATCH CHAPTER' : 'VAULT FILE'}</small><b>${esc(it.title)}</b></button><button type="button" class="psn-ic" data-act="share" aria-label="Share ${esc(it.title)}">SHARE</button><button type="button" class="psn-ic" data-act="del" aria-label="Delete ${esc(it.title)}">DELETE</button></li>`;
    sh.innerHTML = `<div class="psn-grab"></div><h2>Saved on this iPhone</h2><p class="psn-lede">Saved files open without a connection. They also live in the Files app under On My iPhone › Project Signal.</p>
      ${items.length ? `<ul class="psn-list">${items.map(row).join('')}</ul>` : '<p class="psn-empty">Nothing saved yet. Tap SAVE on any Vault file or Long Watch chapter.</p>'}
      <button type="button" class="psn-done">DONE</button>`;
    document.body.append(veil, sh); requestAnimationFrame(() => { veil.classList.add('on'); sh.classList.add('on'); });
    const close = () => { veil.classList.remove('on'); sh.classList.remove('on'); setTimeout(() => { veil.remove(); sh.remove(); }, 350); };
    veil.addEventListener('click', close); sh.querySelector('.psn-done').addEventListener('click', close);
    sh.addEventListener('click', async e => {
      const li = e.target.closest('li[data-id]'); if (!li) return; const id = li.dataset.id;
      if (e.target.closest('.psn-open')) call('openSaved', { id }).catch(() => {});
      else if (e.target.closest('[data-act=share]')) call('shareSaved', { id }).catch(() => {});
      else if (e.target.closest('[data-act=del]')) { await call('deleteSaved', { id }).catch(() => {}); N.haptic('light'); li.remove(); }
    });
  };
  // buttons: Vault document viewer, Vault top bar, Long Watch chapter cards
  const mk = (cls, label, aria) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'psn-btn ' + cls; b.textContent = label; if (aria) b.setAttribute('aria-label', aria); return b; };
  function decorate(root) {
    root.querySelectorAll('.vv-head').forEach(h => { if (h.querySelector('.psn-save')) return; const vv = h.closest('.vv'); const id = vv && vv.dataset.doc; if (!id) return; const b = mk('psn-save', 'SAVE', 'Save this file to your iPhone'); b.addEventListener('click', () => N.save(vaultPayload(id), b)); h.appendChild(b); });
    root.querySelectorAll('.vs-top').forEach(t => { if (t.querySelector('.psn-saved')) return; const b = mk('psn-saved', 'SAVED', 'Saved on this iPhone'); b.addEventListener('click', () => N.showSaved()); const x = t.querySelector('.vs-x'); t.insertBefore(b, x || null); });
    root.querySelectorAll('.hk-dc-modal .hk-head, .hk-head').forEach(h => { if (!h.querySelector('.hk-stats') || h.querySelector('.psn-gc')) return; const b = mk('psn-gc', '', 'Game Center leaderboard: best streaks'); b.innerHTML = TROPHY; b.addEventListener('click', () => N.leaderboard()); h.insertBefore(b, h.querySelector('.hk-x')); });
    root.querySelectorAll('section.lw-era[data-era] > .lw-era-card').forEach(c => { if (c.querySelector('.psn-save')) return; const id = c.parentElement.dataset.era; const b = mk('psn-save psn-lw', 'SAVE CHAPTER', 'Save this chapter to your iPhone'); b.addEventListener('click', e => { e.stopPropagation(); N.save(lwPayload(id), b); }); c.appendChild(b); });
  }
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) decorate(n.parentElement || n); }).observe(document.documentElement, { childList: true, subtree: true });

  const st = document.createElement('style');
  st.textContent = `
  .psn-btn{all:unset;box-sizing:border-box;cursor:pointer;font:700 11px/1 'Oxanium',ui-sans-serif,system-ui;letter-spacing:.14em;color:#dffbff;padding:9px 12px;border-radius:999px;border:1px solid rgba(120,232,255,.45);background:rgba(10,40,52,.75);-webkit-tap-highlight-color:transparent}
  .psn-btn:active{transform:scale(.96)} .psn-btn:disabled{opacity:.6}
  .vv-head .psn-save{margin-left:auto;flex:0 0 auto} .vs-top .psn-saved{margin-left:auto;margin-right:8px}
  .lw-era-card .psn-lw{position:relative;z-index:2;margin-top:14px}
  .psn-toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);transform:translate(-50%,20px);opacity:0;z-index:2147483600;display:flex;gap:12px;align-items:center;max-width:92vw;padding:12px 14px;border-radius:14px;background:rgba(6,18,26,.96);border:1px solid rgba(120,232,255,.35);color:#e9fbff;font:500 13.5px/1.35 ui-sans-serif,system-ui;box-shadow:0 10px 30px rgba(0,0,0,.5);transition:opacity .25s,transform .25s}
  .psn-toast.on{opacity:1;transform:translate(-50%,0)} .psn-toast button{all:unset;cursor:pointer;font:800 11px 'Oxanium',ui-sans-serif;letter-spacing:.14em;color:#78e8ff}
  .psn-veil{position:fixed;inset:0;z-index:2147483500;background:rgba(0,0,0,.55);opacity:0;transition:opacity .3s}.psn-veil.on{opacity:1}
  .psn-sheet{position:fixed;left:0;right:0;bottom:0;z-index:2147483501;max-height:82vh;overflow:auto;padding:10px 18px calc(env(safe-area-inset-bottom,0px) + 18px);border-radius:22px 22px 0 0;background:#06121a;border-top:1px solid rgba(120,232,255,.25);color:#e9fbff;transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1);font:400 14px/1.45 ui-sans-serif,system-ui}
  .psn-sheet.on{transform:none} .psn-grab{width:40px;height:4px;border-radius:4px;background:rgba(200,240,240,.25);margin:0 auto 12px}
  .psn-sheet h2{margin:0 0 4px;font:800 18px 'Oxanium',ui-sans-serif;letter-spacing:.06em} .psn-lede,.psn-empty{color:#9cc0c8;font-size:13px;margin:0 0 12px}
  .psn-list{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:8px} .psn-list li{display:flex;gap:6px;align-items:center;padding:10px;border-radius:14px;background:rgba(10,32,42,.8);border:1px solid rgba(120,232,255,.14)}
  .psn-open{all:unset;cursor:pointer;flex:1;min-width:0} .psn-open small{display:block;font:700 9.5px 'Oxanium',ui-sans-serif;letter-spacing:.16em;color:#78e8ff} .psn-open b{display:block;font-size:14px;line-height:1.3}
  .psn-ic{all:unset;cursor:pointer;font:700 10px 'Oxanium',ui-sans-serif;letter-spacing:.12em;color:#bfe8f0;padding:8px;border-radius:10px;border:1px solid rgba(120,232,255,.2)}
  .psn-done{all:unset;box-sizing:border-box;display:block;width:100%;text-align:center;cursor:pointer;padding:14px;border-radius:14px;background:linear-gradient(110deg,#0f6f74,#3d2e8f);font:800 12px 'Oxanium',ui-sans-serif;letter-spacing:.16em}
  .hk-head .psn-gc{display:inline-grid;place-items:center;width:40px;height:40px;padding:0;margin-right:8px;border-radius:50%;color:#ffd27a;border:1px solid rgba(255,210,122,.4)}
  html.ps-native .ps-hint{display:none!important}`;
  document.head.appendChild(st);
})();
