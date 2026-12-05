/* PROJECT SIGNAL — HOOKED: agent identity, local progress store, the AGENT pill and the hub's DAILY strip (eager, small).
 * No accounts: one generated callsign per device, kept in IndexedDB with a localStorage mirror (whichever is newer
 * wins), exportable as a short transfer code or a file. The Agent File, Decrypt and the Signal load on demand. */
(() => {
  'use strict';
  /* ---------------------------------------------------------------- clock + day numbering (local midnight) */
  const LAUNCH = [2026, 10, 28]; // 28 Nov 2026 (month is 0-based) = DECRYPT #1 = Fragment 1
  let over = null;
  try { const q = new URLSearchParams(location.search).get('now'); if (q) { const d = new Date(q); if (!isNaN(d)) over = d.getTime() - Date.now(); } } catch {}
  const PSClock = {
    now: () => new Date(Date.now() + (over || 0)),
    set(d) { over = d ? new Date(d).getTime() - Date.now() : null; window.dispatchEvent(new CustomEvent('ps:day')); },
    day(d = PSClock.now()) { return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(...LAUNCH)) / 864e5) + 1; },
    nextMidnight(d = PSClock.now()) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); },
    launch: LAUNCH,
  };
  window.PSClock = PSClock;

  /* ---------------------------------------------------------------- store: IndexedDB + localStorage mirror */
  const LS = 'ps-agent-v1';
  const ALPHA = 'ACDEFHJKLMNPQRTUVWXY3479'; // no lookalikes
  const newId = () => { const r = crypto.getRandomValues(new Uint8Array(4)); return ALPHA[r[0] % ALPHA.length] + ALPHA[r[1] % ALPHA.length] + '-' + String(r[2] % 10) + String(r[3] % 10); };
  const blank = () => ({ v: 1, id: newId(), created: Date.now(), t: Date.now(), decrypt: { days: {}, cur: 0, best: 0, last: 0 }, deepfile: { days: {}, cur: 0, best: 0 }, codex: {}, log: {}, docs: {}, seen: {}, prefs: {} });
  const readLS = () => { try { const v = JSON.parse(localStorage.getItem(LS) || 'null'); return v && v.v === 1 ? v : null; } catch { return null; } };
  const existed = !!readLS();
  window.PSFirstRun = !existed; if (!existed) document.documentElement.classList.add('ps-first-run');
  const fit = a => { if (!a.deepfile) a.deepfile = { days: {}, cur: 0, best: 0 }; return a; }; // files made before DEEP FILE existed
  let A = fit(readLS() || blank()), db = null;
  // FIRST CONTACT ranks: visitors who already had an agent file before First Contact launched keep AGENT; new visitors start as CADET
  const FC_T = Date.parse('2026-11-28T21:30:00Z');
  const rankOf = a => a.rank || ((a.created || Date.now()) < FC_T ? 'agent' : 'cadet');
  if (!A.rank) { A.rank = existed ? rankOf(A) : 'cadet'; }
  const idb = () => new Promise(res => { try { const r = indexedDB.open('ps-agent', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } });
  const idbGet = () => new Promise(res => { if (!db) return res(null); try { const q = db.transaction('kv').objectStore('kv').get('agent'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch { res(null); } });
  const idbPut = v => { if (!db) return; try { db.transaction('kv', 'readwrite').objectStore('kv').put(v, 'agent'); } catch {} };
  const subs = new Set();
  function save() { A.t = Date.now(); try { localStorage.setItem(LS, JSON.stringify(A)); } catch {} idbPut(A); for (const f of subs) { try { f(A); } catch {} } }
  idb().then(async d => { db = d; const v = await idbGet(); if (v && v.v === 1 && (v.t || 0) > (A.t || 0)) { A = fit(v); try { localStorage.setItem(LS, JSON.stringify(A)); } catch {} for (const f of subs) f(A); } else save(); });

  /* merge for restore: union of everything, never lose progress */
  function merge(a, b) {
    const m = JSON.parse(JSON.stringify(a));
    m.id = b.id || a.id; m.created = Math.min(a.created || Date.now(), b.created || Date.now());
    for (const k of ['codex', 'log', 'docs', 'seen']) m[k] = { ...(b[k] || {}), ...(a[k] || {}) };
    m.decrypt.days = { ...(b.decrypt?.days || {}), ...(a.decrypt?.days || {}) };
    for (const [d, v] of Object.entries(b.decrypt?.days || {})) if (v.ok && !(m.decrypt.days[d] || {}).ok) m.decrypt.days[d] = v;
    m.decrypt.best = Math.max(a.decrypt?.best || 0, b.decrypt?.best || 0);
    // DEEP FILE: keep whichever copy of a day has more locked answers (answers cannot be changed once locked)
    m.deepfile = { days: { ...(a.deepfile?.days || {}) }, cur: 0, best: Math.max(a.deepfile?.best || 0, b.deepfile?.best || 0) };
    for (const [d, v] of Object.entries(b.deepfile?.days || {})) if (((m.deepfile.days[d] || {}).a || []).length < (v.a || []).length) m.deepfile.days[d] = v;
    { const x = a.fieldtest || {}, y = b.fieldtest || {}, big = (x.n || 0) >= (y.n || 0) ? x : y; if (big.n) m.fieldtest = JSON.parse(JSON.stringify(big)); }   // FIELD TEST: keep the fuller tally
    m.prefs = { ...(b.prefs || {}), ...(a.prefs || {}) };
    m.rank = (rankOf(a) === 'agent' || rankOf(b) === 'agent') ? 'agent' : 'cadet';
    m.fc = { ...(b.fc || {}), ...(a.fc || {}), ch: { ...((b.fc || {}).ch || {}), ...((a.fc || {}).ch || {}) } }; if ((a.fc || {}).briefed || (b.fc || {}).briefed) m.fc.briefed = (a.fc || {}).briefed || (b.fc || {}).briefed;
    recount(m); return m;
  }
  function recount(m) { // streak from the solved days, ending today or yesterday
    const today = PSClock.day(), ok = d => (m.decrypt.days[d] || {}).ok; let d = ok(today) ? today : today - 1, n = 0;
    // LEAVE PASS (plan A6): one missed day inside a streak is forgiven, at most once in any 7 days, worked out from the
    // record itself so it is the same on every device. Never applied to today or yesterday while they can still be played.
    const pass = []; let lastPass = Infinity;
    while (d >= 1) { if (ok(d)) { n++; d--; } else if (n > 0 && d >= 2 && ok(d - 1) && lastPass - d >= 7) { pass.push(d); lastPass = d; d--; } else break; }
    m.decrypt.cur = n; m.decrypt.best = Math.max(m.decrypt.best || 0, n); m.decrypt.pass = pass;
    const f = fit(m).deepfile, fok = x => (f.days[x] || {}).done; d = fok(today) ? today : today - 1; n = 0;
    while (d >= 1 && fok(d)) { n++; d--; } f.cur = n; f.best = Math.max(f.best || 0, n);
  }

  /* ---------------------------------------------------------------- CLEARANCE (plan A6)
     One number built from things done once each. No part depends on notifications, and nothing ever counts down. */
  const START5 = ['twining-1947', 'roswell-teletype-1947', 'robertson-1953', 'bluebook-end-1969', 'odni-2021']; // the Vault's Start Here shelf (vault.js START)
  const GRADES = [['cadet', 'CADET', 0], ['agent', 'AGENT', 0], ['field', 'FIELD AGENT', 25], ['commander', 'COMMANDER', 60]];
  function clearance(a = A) {
    const seen = a.seen || {}, keys = Object.keys(seen), rec = d => keys.filter(k => k.startsWith('r:' + d + ':')).length;
    const parts = [
      ['fc', 'First Contact chapters finished', Object.values((a.fc || {}).ch || {}).filter(Boolean).length, 8],
      ['start', 'Start Here files read', START5.filter(id => seen['r:vault:' + id]).length, 5],
      ['vault', 'Vault files opened', rec('vault'), 20],
      ['atlas', 'Atlas cases opened', rec('atlas') + rec('world'), 20],
      ['watch', 'Long Watch entries opened', rec('watch'), 20],
      ['people', 'People files opened', rec('people'), 10],
      ['threads', 'Case Threads finished', keys.filter(k => k.startsWith('thread:')).length, 10],
      ['decrypt', 'Decrypts solved', Object.values((a.decrypt || {}).days || {}).filter(d => d.ok).length, 30],
      ['deepfile', 'Deep File days played', Object.values((a.deepfile || {}).days || {}).filter(d => d.done).length, 30],
      ['codex', 'Anomalies captured', Object.keys(a.codex || {}).length, 20],
      ['signal', 'Signal fragments received', Object.keys(a.log || {}).length, 30],
    ].map(([id, label, n, cap]) => ({ id, label, n: Math.min(n, cap), cap }));
    const total = parts.reduce((s, p) => s + p.n, 0);
    const g = total >= 60 ? 3 : total >= 25 ? 2 : rankOf(a) === 'agent' ? 1 : 0, nx = g < 2 ? GRADES[2] : g < 3 ? GRADES[3] : null;
    return { total, parts, grade: GRADES[g][0], name: GRADES[g][1], next: nx ? { name: nx[1], at: nx[2], need: nx[2] - total } : null };
  }

  /* transfer code: PSA1-<base64url(deflate(json))>-<checksum> (falls back to plain JSON when CompressionStream is absent) */
  const b64u = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const ub64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const sum = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).slice(0, 4).toUpperCase(); };
  async function pipe(bytes, Stream, fmt) { const s = new Blob([bytes]).stream().pipeThrough(new Stream(fmt)); return new Uint8Array(await new Response(s).arrayBuffer()); }
  async function exportCode() {
    const json = new TextEncoder().encode(JSON.stringify(A));
    let body, tag;
    try { body = b64u(await pipe(json, CompressionStream, 'deflate-raw')); tag = 'Z'; } catch { body = b64u(json); tag = 'J'; }
    return `PSA1${tag}-${body}-${sum(body)}`;
  }
  async function importCode(code) {
    const m = String(code || '').trim().replace(/\s+/g, '').match(/^PSA1([ZJ])-([A-Za-z0-9_-]+)-([A-Z0-9]{1,4})$/);
    if (!m || sum(m[2]) !== m[3]) throw new Error('That code is incomplete or mistyped.');
    let bytes = ub64u(m[2]); if (m[1] === 'Z') bytes = await pipe(bytes, DecompressionStream, 'deflate-raw');
    const v = JSON.parse(new TextDecoder().decode(bytes)); if (!v || v.v !== 1) throw new Error('That code is not an agent file.');
    A = merge(fit(A), v); save(); return A;
  }

  /* ---------------------------------------------------------------- public API */
  const PSAgent = {
    get state() { return A; },
    get id() { return clearance(A).name + ' ' + A.id; },
    get rank() { return rankOf(A); },
    clearance: () => clearance(A),
    get fc() { return A.fc || (A.fc = { ch: {} }); },
    promote() { A.rank = 'agent'; A.fc = A.fc || { ch: {} }; A.fc.briefed = A.fc.briefed || Date.now(); save(); },
    update(fn) { fn(A); save(); },
    on(f) { subs.add(f); return () => subs.delete(f); },
    recount() { recount(A); save(); },
    exportCode, importCode,
    mergeIn(v) { if (!v || v.v !== 1) return A; A = merge(fit(A), v); save(); return A; }, // iCloud sync (iPhone app): union, never loses progress
    exportFile() { const b = new Blob([JSON.stringify(A, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `project-signal-agent-${A.id}.psagent`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); },
    async importFile(file) { const v = JSON.parse(await file.text()); if (!v || v.v !== 1) throw new Error('Not an agent file.'); A = merge(fit(A), v); save(); return A; },
  };
  window.PSAgent = PSAgent;

  /* ---------------------------------------------------------------- lazy loader for the HOOKED modules */
  const V = '20261205p2', loaded = {};
  const js = src => loaded[src] || (loaded[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = `${src}?v=${V}`; s.onload = res; s.onerror = () => { delete loaded[src]; rej(); }; document.head.appendChild(s); }));
  const css = href => { if (document.querySelector(`link[data-h="${href}"]`)) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `${href}?v=${V}`; l.dataset.h = href; document.head.appendChild(l); };
  window.PSHooked = {
    V, js, css,
    async decrypt() { css('hooked.css'); await js('decrypt-data.js'); await js('decrypt.js'); return window.PSDecrypt; },
    async shelves() { css('hooked.css'); await js('shelves-data.js'); await js('shelves.js'); return window.PSShelves; },
    async passport() { css('hooked.css'); await js('passport.js'); return window.PSPassport; },
    async fieldtest() { css('hooked.css'); await js('fieldtest-data.js'); await js('fieldtest.js'); return window.PSFieldTest; },
    async deepfile() { css('hooked.css'); await Promise.all([js('deepfile-data.js'), window.PSNext ? window.PSNext.load() : js('ps-graph.js')]); await js('deepfile.js'); return window.PSDeepFile; },
    async promo() { css('hooked.css'); await js('agent-file.js'); return window.PSAgentFile; },
    async board() { css('hooked.css'); await Promise.all([js('board-data.js'), window.PSNext ? window.PSNext.load() : js('ps-graph.js')]); await js('board.js'); return window.PSBoard; },
    async card() { await js('ps-sharecard.js'); return window.PSShareCard; },
    async about() { css('hooked.css'); await js('about.js'); return window.PSAbout; },
    async signal() { css('hooked.css'); await js('signal-data.js'); await js('signal.js'); return window.PSSignal; },
    async file() { css('hooked.css'); await js('agent-file.js'); return window.PSAgentFile; },
    // a fragment of THE SIGNAL may be waiting at this location: load the story engine only when that's possible
    async at(k, id) { if (PSClock.day() < 1) return; const S = await window.PSHooked.signal(); S && S.beacon(k, id); },
    leave() { try { window.PSSignal && window.PSSignal.hideBeacon(); } catch {} },
  };
  /* location watchers (cheap: events that already fire, plus a 1 s poll only while the Atlas is open) */
  addEventListener('intel:slide', e => { const d = e.detail || {}; if (d.end) PSHooked.at('intel'); else PSHooked.leave(); });
  addEventListener('lw:era', e => { const era = e.detail && e.detail.era; if (era) PSHooked.at('lw', era); });
  addEventListener('lw:closed', () => PSHooked.leave());
  (() => {
    const sh = () => document.getElementById('atlas-shell'), ss = () => document.getElementById('stream-shell');
    let t = 0, last = null;
    const poll = () => { const a = sh(); if (!a || a.hidden) { clearInterval(t); t = 0; last = null; PSHooked.leave(); return; } const act = (window.__atlas && window.__atlas.active) || ''; if (act !== last) { last = act; PSHooked.at('atlas', act); } };
    const watch = () => { const a = sh(); if (a && !a.hidden && !t) { t = setInterval(poll, 1000); poll(); } };
    const boot = () => { const a = sh(); if (a) new MutationObserver(watch).observe(a, { attributes: true, attributeFilter: ['hidden'] }); const s = ss(); if (s) new MutationObserver(() => { if (s.hidden) PSHooked.leave(); }).observe(s, { attributes: true, attributeFilter: ['hidden'] }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  })();

  /* ---------------------------------------------------------------- hub: AGENT pill + DAILY strip */
  const SIGNAL_TOTAL = 30;
  function signalAvailable() { return Math.max(0, Math.min(SIGNAL_TOTAL, PSClock.day())); }
  function pill() {
    const head = document.querySelector('.sb-head') || document.querySelector('header .status')?.parentNode; if (!head || head.querySelector('.ag-pill')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ag-pill'; b.setAttribute('aria-label', 'Open your Agent File');
    let shown = ''; const INS = { cadet: 'cadet', agent: 'agent', field: 'investigator', commander: 'director' };
    const paint = () => { const c = clearance(); if (c.grade === shown) return; shown = c.grade; b.innerHTML = `${window.PSInsignia ? `<span class="ag-ins" aria-hidden="true">${PSInsignia.rank(INS[c.grade])}</span>` : '<i aria-hidden="true"></i>'}<span>${c.grade === 'field' ? 'FIELD' : c.name}</span>`; b.classList.toggle('is-cadet', c.grade === 'cadet'); };
    paint(); subs.add(paint);
    b.addEventListener('click', async () => { b.classList.add('is-loading'); try { (await PSHooked.file()).open(); } finally { b.classList.remove('is-loading'); } });
    head.insertBefore(b, head.firstChild);
  }
  /* TODAY (plan A1): one block that says what today offers and what is left. Three rows, fixed order, static. */
  let strip = null, cdT = 0, otd = null, otdAsked = false;
  const otdKind = o => (o.kind === 'lw' ? 'watch' : 'vault');
  function askOtd() {
    if (otdAsked) return; otdAsked = true;
    const get = () => fetch('data/onthisday.json').then(r => r.json()).then(j => { const d = new Date(); otd = j.days[String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')] || null; renderStrip(); }).catch(() => { otdAsked = false; });
    (window.requestIdleCallback || setTimeout)(get, { timeout: 1500 });
  }
  function renderStrip() {
    const con = document.querySelector('.bridge-console'); if (!con) return;
    if (!strip) {
      strip = document.createElement('section'); strip.className = 'hk-daily hk-today'; strip.setAttribute('aria-label', 'Today');
      const row = (c, k) => `<button type="button" class="hk-trow ${c}"><span class="k">${k}</span><b class="t"></b><span class="s"></span></button>`;
      strip.innerHTML = `<h3 class="hk-thead" aria-live="polite"></h3>${row('hk-dc', 'DAILY DECRYPT')}${row('hk-df', 'DEEP FILE')}${row('hk-otd', 'ON THIS DAY')}${row('hk-tx', 'THE SIGNAL <em>FICTION</em>')}${row('hk-ft', 'FIELD TEST')}`;
      // someone who has been here before sees TODAY first; a first visit sees First Contact and the decks first
      const first = document.getElementById('fc-launch'), anchor = document.getElementById('scan-console');
      if (existed && first && first.parentNode === con) con.insertBefore(strip, first); else con.insertBefore(strip, anchor || null);
      strip.querySelector('.hk-dc').addEventListener('click', async () => (await PSHooked.decrypt()).open());
      strip.querySelector('.hk-df').addEventListener('click', async () => (await PSHooked.deepfile()).open());
      strip.querySelector('.hk-tx').addEventListener('click', async () => (await PSHooked.signal()).openLatest());
      strip.querySelector('.hk-ft').addEventListener('click', async () => (await PSHooked.fieldtest()).open());
      strip.querySelector('.hk-otd').addEventListener('click', () => { if (!otd) return; A.seen['otd' + PSClock.day()] = Date.now(); save(); renderStrip(); if (window.PSNext) window.PSNext.open(otdKind(otd), otd.id); else if (window.PSNav) window.PSNav.go(otdKind(otd), otd.id); });
      askOtd();
    }
    const n = PSClock.day(), d = A.decrypt.days[n] || {}, cur = A.decrypt.cur;
    const dc = strip.querySelector('.hk-dc'), tx = strip.querySelector('.hk-tx'), od = strip.querySelector('.hk-otd');
    const set = (el, t, st, done) => { el.querySelector('.t').textContent = t; el.querySelector('.s').textContent = st; el.classList.toggle('done', !!done); };
    const dcDone = !!(d.ok || d.done);
    set(dc, n >= 1 ? `Decrypt #${n}` : 'Decrypt', (d.ok ? `Solved in ${(d.g || []).length}/6` : d.done ? 'Missed today' : 'Unsolved') + (cur ? ` · ${cur} day streak` : ''), dcDone);
    const f = (A.deepfile.days[n] || {}), fa = (f.a || []).length, fsum = (f.pts || []).reduce((x, y) => x + (y || 0), 0), dfDone = !!f.done;
    set(strip.querySelector('.hk-df'), n >= 1 ? `Deep File #${n}` : 'Deep File', dfDone ? `${fsum} of 300` : fa ? `${fa} of 3 answered` : 'Not played', dfDone);
    const odDone = !!A.seen['otd' + n];
    od.querySelector('.k').textContent = otd && !otd.exact ? `THIS WEEK IN ${otd.year}` : otd ? `ON THIS DAY · ${otd.year}` : 'ON THIS DAY';
    set(od, otd ? otd.title : 'Finding today’s record', otd ? (odDone ? 'Opened' : 'Open') : '', odDone); od.disabled = !otd;
    const avail = signalAvailable(), got = Object.keys(A.log).filter(k => +k <= avail).length, fresh = avail > 0 && !A.log[avail] && !A.seen['tx' + avail];
    set(tx, avail ? `Fragment ${avail} of ${SIGNAL_TOTAL}` : 'No signal yet', avail ? (fresh ? 'Waiting' : 'Received') : 'Starts tomorrow', avail > 0 && !fresh);
    tx.classList.toggle('new', fresh);
    { const f = A.fieldtest || {}; set(strip.querySelector('.hk-ft'), 'Quiz the archive', f.n ? `${f.ok} of ${f.n} correct` : 'No timer', false); }   // not a daily: never counted in the TODAY total
    strip.dataset.done = [dcDone, dfDone, odDone, avail > 0 && !fresh].filter(Boolean).length;
    tickCountdown();
  }
  function tickCountdown() {
    clearTimeout(cdT); if (!strip) return;
    const ms = PSClock.nextMidnight() - PSClock.now(), h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60, done = +strip.dataset.done || 0;
    strip.querySelector('.hk-thead').textContent = done >= 4 ? `All caught up. Next drop in ${h}h ${String(m).padStart(2, '0')}m` : `TODAY · ${done} of 4 done`;
    if (ms < 61000) { cdT = setTimeout(() => { recount(A); save(); otdAsked = false; otd = null; askOtd(); renderStrip(); window.dispatchEvent(new CustomEvent('ps:day')); }, ms + 500); }
    else cdT = setTimeout(tickCountdown, 60000);
  }
  // the hub plays a signal-interrupt glitch the first time a new fragment is seen today
  function interrupt() {
    const avail = signalAvailable(); if (!existed) return; /* first visit: let Mission Control land before anything interrupts it */ if (!avail || A.seen['glitch' + avail] || document.documentElement.classList.contains('pg-lock')) return;
    A.seen['glitch' + avail] = Date.now(); save();
    const g = document.createElement('div'); g.className = 'hk-interrupt'; g.setAttribute('aria-hidden', 'true');
    g.innerHTML = '<i></i><i></i><i></i><b>◈ INCOMING TRANSMISSION</b><small>THE SIGNAL — AN ORIGINAL STORY (FICTION)</small>';
    document.body.appendChild(g); try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('decode'); } catch {}
    g.addEventListener('click', () => g.remove()); setTimeout(() => g.remove(), 1500);
  }
  PSAgent.on(() => strip && renderStrip());
  window.addEventListener('ps:day', () => { recount(A); renderStrip(); });
  // ABOUT (plan R2): a quiet text row at the foot of Mission Control. Privacy policy in two taps, no alerts needed.
  function aboutRow() {
    const con = document.querySelector('.bridge-console'); if (!con || document.querySelector('.hk-about')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hk-about'; b.textContent = 'About · Privacy · Sources';
    b.addEventListener('click', async () => (await PSHooked.about()).open());
    con.parentNode.insertBefore(b, con.nextSibling);
    // YOUR BOARD (plan H3): shown once something has been opened; no counts or percentages on the hub
    if (Object.keys(A.seen).some(k => k.startsWith('r:'))) { const y = document.createElement('button'); y.type = 'button'; y.className = 'hk-about hk-board'; y.textContent = 'Your board · everything you have opened'; y.addEventListener('click', async () => (await PSHooked.board()).open()); con.parentNode.insertBefore(y, b); }
  }
  // PROMOTION (plan A6): one card, once per grade, shown on Mission Control when nothing else is open
  let promoT = 0;
  function promoCheck() {
    clearTimeout(promoT); promoT = setTimeout(async () => {
      const c = clearance(); if (c.grade !== 'field' && c.grade !== 'commander') return; if (A.seen['promo:' + c.grade]) return;
      const H = document.documentElement, B = document.body;
      if (H.classList.contains('pg-lock') || H.classList.contains('hk-lock') || H.classList.contains('fc-open') || H.classList.contains('oe-open') || H.classList.contains('sky-open') || H.classList.contains('poi-open') || B.classList.contains('vault-open') || B.classList.contains('lw-open') || B.classList.contains('stream-active') || location.hash) return;
      const at = document.getElementById('atlas-shell'); if (at && !at.hidden) return;
      try { const F = await PSHooked.promo(); A.seen['promo:field'] = A.seen['promo:field'] || Date.now(); if (c.grade === 'commander') A.seen['promo:commander'] = Date.now(); save(); F.promote(c); } catch {}
    }, 1400);
  }
  for (const ev of ['popstate', 'pageshow', 'lw:closed']) addEventListener(ev, promoCheck);
  function boot() { recount(A); pill(); renderStrip(); aboutRow(); promoCheck(); setTimeout(interrupt, 900); try { window.PSAnomalies && window.PSAnomalies.visit('hub'); } catch {} }
  if (document.getElementById('power-gate')) window.addEventListener('pg:done', boot, { once: true }); else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  PSAgent.render = renderStrip;
})();
