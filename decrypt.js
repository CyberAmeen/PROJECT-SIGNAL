/* PROJECT SIGNAL — DAILY DECRYPT (lazy). One real line from a public-domain government document, one word redacted.
 * Six guesses, real words only. Emerald = right letter, right spot · violet = in the word · dim = not in it.
 * Solving burns the redaction off the actual page scan. Resets at local midnight; DECRYPT #1 = 28 Nov 2026. */
(() => {
  'use strict';
  const DATA = window.PSDecryptData, A = window.PSAgent, C = window.PSClock, H = window.PSHooked;
  if (!DATA || !A || !C) return;
  const P = DATA.p, KEY = 'SIGNAL-47', MAXG = 6, URL_ = 'https://cyberameen.github.io/PROJECT-SIGNAL/s/decrypt/'; /* share page: carries the Daily Decrypt link preview */
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dec = (e, n) => { const b = atob(e); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b.charCodeAt(i) ^ KEY.charCodeAt((i + n) % KEY.length) ^ ((n * 31 + i * 7) & 255)); return s; };
  const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const SA = () => { const s = window.SignalAudio; return s && s.live && s.live() ? s : null; };
  const sfx = {
    key() { const s = SA(); s && s.tone({ f: 1900 + Math.random() * 500, dur: 0.03, gain: 0.012, type: 'square', lp: 4200, a: 0.001 }); s && s.noise({ f: 3800, q: 5, dur: 0.03, gain: 0.02, a: 0.001 }); },
    del() { const s = SA(); s && s.tone({ f: 900, dur: 0.05, gain: 0.012, type: 'square', lp: 2200, a: 0.001 }); },
    bad() { const s = SA(); s && s.tone({ f: 180, to: 120, dur: 0.22, gain: 0.05, type: 'sawtooth', lp: 700, a: 0.004 }); },
    flip(i, r) { const s = SA(); if (!s) return; const f = r === 'c' ? 1318.5 : r === 'p' ? 987.77 : 440; s.tone({ at: i * 0.22 + 0.1, f, dur: 0.18, gain: r === 'a' ? 0.008 : 0.02, type: r === 'a' ? 'triangle' : 'sine', a: 0.003, rev: 0.35 }); s.noise({ at: i * 0.22, f: 2600, q: 2, dur: 0.06, gain: 0.015, a: 0.002 }); },
    burn() { const s = SA(); if (!s) return; s.noise({ f: 400, to: 5200, q: 0.7, dur: 1.4, gain: 0.07, swell: true, rev: 0.4 }); for (let i = 0; i < 18; i++) s.noise({ at: 0.2 + Math.random() * 1.2, f: 3000 + Math.random() * 4000, q: 8, dur: 0.02, gain: 0.02, a: 0.001 }); [0, 4, 7, 11, 14].forEach((st, i) => s.tone({ at: 1.3 + i * 0.07, f: 587.33 * Math.pow(2, st / 12), dur: 2.2, gain: 0.02, a: 0.004, rev: 0.85, dly: 0.25 })); },
    lose() { const s = SA(); if (!s) return; s.tone({ f: 293.66, to: 146.83, dur: 1.6, gain: 0.04, type: 'triangle', a: 0.05, rev: 0.7 }); }
  };

  let words = null, el = null, st = null, busy = false, cdT = 0;
  const loadWords = () => words ? Promise.resolve(words) : fetch(`dc/words.txt?v=${H.V}`).then(r => r.text()).then(t => (words = new Set(t.split('\n')))).catch(() => (words = null));

  function today() {
    const n = Math.max(1, C.day()), p = P[(n - 1) % P.length], ans = dec(p.e, p.n);
    const rec = A.state.decrypt.days[n] || { g: [] };
    return { n, p, ans, rec };
  }
  function score(g, a) { // standard two-pass: exact first, then present-with-count
    const r = Array(a.length).fill('a'), left = {};
    for (let i = 0; i < a.length; i++) { if (g[i] === a[i]) r[i] = 'c'; else left[a[i]] = (left[a[i]] || 0) + 1; }
    for (let i = 0; i < a.length; i++) if (r[i] !== 'c' && left[g[i]]) { r[i] = 'p'; left[g[i]]--; }
    return r;
  }

  /* ---------------------------------------------------------------- UI */
  function build() {
    el = document.createElement('div'); el.className = 'hk-modal hk-dc-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'hk-dc-h');
    el.innerHTML = `<div class="hk-scrim" data-x></div><section class="hk-sheet hk-term">
      <header class="hk-head"><div><span class="hk-kick">◈ DAILY DECRYPT</span><h2 id="hk-dc-h"></h2></div><div class="hk-stats"></div><button class="hk-x" type="button" data-x aria-label="Close">${PSI('close','decrypt')}</button></header>
      <div class="hk-scroll">
        <figure class="hk-doc"><div class="hk-page"><img class="hk-img" alt=""><div class="hk-burns"></div></div><figcaption class="hk-line"></figcaption></figure>
        <p class="hk-brief">Recover the redacted word. <b class="t-c">EMERALD</b> right spot · <b class="t-p">VIOLET</b> in the word · <b class="t-a">DIM</b> not in it.</p>
        <div class="hk-grid" role="grid" aria-label="Guesses"></div>
        <div class="hk-msg" role="status" aria-live="polite"></div>
        <div class="hk-after" hidden></div>
      </div>
      <div class="hk-kb" aria-label="Keyboard"></div></section>`;
    document.body.appendChild(el);
    const kb = el.querySelector('.hk-kb');
    [['Q','W','E','R','T','Y','U','I','O','P'], ['A','S','D','F','G','H','J','K','L'], ['Enter','Z','X','C','V','B','N','M','Backspace']].forEach(r => { const row = document.createElement('div'); row.className = 'r'; r.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; if (k === 'Enter') b.textContent = 'ENTER'; else if (k === 'Backspace') b.innerHTML = PSI('backspace', 'decrypt', 'psi-lg'); else b.textContent = k; if (k.length > 1) b.className = 'w'; b.setAttribute('aria-label', k === 'Backspace' ? 'Delete' : k); row.appendChild(b); }); kb.appendChild(row); });
    kb.addEventListener('click', e => { const b = e.target.closest('button'); if (b) key(b.dataset.k); });
    el.addEventListener('click', e => { if (e.target.closest('[data-x]')) close(); const sh = e.target.closest('[data-share]'); if (sh) share();
      if (e.target.closest('[data-df]')) { close(); setTimeout(async () => (await H.deepfile()).open(), RM() ? 0 : 280); }
      if (e.target.closest('[data-vault]') && window.__vaultOpen) { const n = st.n; Promise.resolve(window.__vaultLoad && window.__vaultLoad()).then(() => { const doc = window.PSVaultData && window.PSVaultData.docs.find(x => (x.decrypt || []).includes(n)); close(); window.__vaultOpen(doc ? { doc: doc.id } : undefined); }); } });
    document.addEventListener('keydown', onKey);
  }
  function onKey(e) {
    if (!el || el.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.target.closest && e.target.closest('input,textarea,a')) return;
    if (e.key === 'Enter' || e.key === 'Backspace' || /^[a-z]$/i.test(e.key)) { e.preventDefault(); key(e.key.length === 1 ? e.key.toUpperCase() : e.key); }
  }
  function render() {
    const { n, p, rec } = st, L = p.l;
    el.querySelector('#hk-dc-h').textContent = `DECRYPT #${n}`;
    const d = A.state.decrypt; el.querySelector('.hk-stats').innerHTML = `<span><b>${d.cur}</b> STREAK</span><span><b>${d.best}</b> BEST</span>`;
    const img = el.querySelector('.hk-img'); img.src = `dc/${String(p.n).padStart(3, '0')}.webp?v=${H.V}`; img.alt = `Scan of the source page. Transcription: ${p.t.replace(/█+/g, 'redacted word')}`;
    el.querySelector('.hk-page').style.aspectRatio = p.a;
    el.querySelector('.hk-line').innerHTML = esc(p.t).replace(/█+/, m => `<span class="hk-red" data-len="${m.length}">${'█'.repeat(m.length)}</span>`).replace(/█{2,}/g, m => `<span class="hk-red">${m}</span>`);
    const grid = el.querySelector('.hk-grid'); grid.style.setProperty('--L', L); grid.innerHTML = '';
    for (let r = 0; r < MAXG; r++) { const row = document.createElement('div'); row.className = 'gr'; row.setAttribute('role', 'row'); for (let i = 0; i < L; i++) { const t = document.createElement('div'); t.className = 'tl'; t.setAttribute('role', 'gridcell'); t.innerHTML = '<i class="f"></i><i class="b"></i>'; row.appendChild(t); } grid.appendChild(row); }
    rec.g.forEach((g, r) => paintRow(r, g, score(g, st.ans), false));
    paintKeys(); st.cur = '';
    el.classList.remove('done');
    if (rec.ok || rec.done) finish(false); else { el.querySelector('.hk-after').hidden = true; el.querySelector('.hk-burns').innerHTML = ''; el.querySelector('.hk-page').classList.remove('lit'); msg(''); }
  }
  function paintRow(r, g, res, anim) {
    const row = el.querySelectorAll('.gr')[r]; if (!row) return;
    [...row.children].forEach((t, i) => {
      t.querySelector('.f').textContent = t.querySelector('.b').textContent = g[i] || '';
      if (!res) { t.className = 'tl' + (g[i] ? ' on' : ''); return; }
      t.setAttribute('aria-label', `${g[i]}, ${res[i] === 'c' ? 'correct position' : res[i] === 'p' ? 'in the word' : 'not in the word'}`);
      if (anim && !RM()) { t.style.setProperty('--d', i * 0.22 + 's'); t.className = `tl on s-${res[i]} flip`; sfx.flip(i, res[i]); }
      else t.className = `tl on s-${res[i]} set`;
    });
  }
  function paintKeys() {
    const best = {}; const rank = { c: 3, p: 2, a: 1 };
    st.rec.g.forEach(g => score(g, st.ans).forEach((r, i) => { if ((rank[r] || 0) > (rank[best[g[i]]] || 0)) best[g[i]] = r; }));
    el.querySelectorAll('.hk-kb button').forEach(b => { const r = best[b.dataset.k]; b.className = (b.className.includes('w') ? 'w ' : '') + (r ? 'k-' + r : ''); });
  }
  const msg = (t, cls = '') => { const m = el.querySelector('.hk-msg'); m.textContent = t; m.className = 'hk-msg ' + cls; };
  function shake() { const row = el.querySelectorAll('.gr')[st.rec.g.length]; if (!row || RM()) return; row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); }

  async function key(k) {
    if (!st || busy || st.rec.ok || st.rec.done) return;
    const L = st.p.l, r = st.rec.g.length;
    if (k === 'Backspace') { if (st.cur) { st.cur = st.cur.slice(0, -1); paintRow(r, st.cur); sfx.del(); } return; }
    if (k === 'Enter') {
      if (st.cur.length < L) { msg(`NEED ${L} LETTERS`, 'warn'); shake(); sfx.bad(); return; }
      const g = st.cur.toLowerCase();
      await loadWords();
      if (words && !words.has(g) && g !== st.ans) { msg('NOT IN THE CODEBOOK — REAL WORDS ONLY', 'warn'); shake(); sfx.bad(); return; }
      busy = true; const res = score(g, st.ans);
      A.update(s => { const d = s.decrypt.days[st.n] || (s.decrypt.days[st.n] = { g: [] }); d.g = st.rec.g.concat(g); d.t = Date.now(); });
      st.rec = A.state.decrypt.days[st.n]; st.cur = '';
      paintRow(r, g, res, true);
      const wait = RM() ? 50 : st.p.l * 220 + 420;
      setTimeout(() => {
        paintKeys(); busy = false;
        const won = g === st.ans, out = !won && st.rec.g.length >= MAXG;
        if (won || out) {
          try { const PN = window.PSNative; if (PN && PN.isNative) { PN.haptic(won ? 'success' : 'warning'); setTimeout(() => PN.syncWidgets(), 300); } } catch {}
          A.update(s => { const d = s.decrypt.days[st.n]; d.ok = won; d.done = true; s.decrypt.last = st.n;
            if (won) s.docs[st.n] = { n: st.n, w: st.ans, title: st.p.src.title, agency: st.p.src.agency, date: st.p.src.date, url: st.p.src.url, page: st.p.src.page }; });
          A.recount(); st.rec = A.state.decrypt.days[st.n]; finish(true);
        } else msg(`${MAXG - st.rec.g.length} ATTEMPT${MAXG - st.rec.g.length === 1 ? '' : 'S'} LEFT`);
      }, wait);
      return;
    }
    if (/^[A-Z]$/.test(k) && st.cur.length < L) { st.cur += k; paintRow(r, st.cur); sfx.key(); }
  }

  /* the redaction burns away on the actual page */
  function burn(anim) {
    const { p, ans } = st, page = el.querySelector('.hk-page'), host = el.querySelector('.hk-burns');
    const src = `dc/${String(p.n).padStart(3, '0')}-${fnv(ans + ':' + p.n)}.webp?v=${H.V}`;
    host.innerHTML = '';
    p.b.forEach((b, k) => {
      const d = document.createElement('div'); d.className = 'hk-burn' + (anim && !RM() ? ' go' : ' done');
      const [x0, y0, x1, y1] = b; Object.assign(d.style, { left: x0 * 100 + '%', top: y0 * 100 + '%', width: (x1 - x0) * 100 + '%', height: (y1 - y0) * 100 + '%' });
      [['--bg', `url("${src}")`], ['--bx', (-x0 / (x1 - x0)) * 100 + '%'], ['--by', (-y0 / (y1 - y0)) * 100 + '%'], ['--bw', (1 / (x1 - x0)) * 100 + '%'], ['--bh', (1 / (y1 - y0)) * 100 + '%'], ['--k', k * 0.25 + 's']].forEach(([k2, v]) => d.style.setProperty(k2, v));
      d.innerHTML = '<i class="sh"></i><i class="em"></i>';
      host.appendChild(d);
    });
    const pre = new Image(); pre.onload = () => { page.classList.add('lit'); if (anim) sfx.burn(); }; pre.src = src;
    const red = el.querySelector('.hk-line .hk-red'); if (red) { red.textContent = ans.toUpperCase(); red.classList.add('rev'); }
    el.querySelectorAll('.hk-line .hk-red').forEach(r => { r.textContent = ans.toUpperCase(); r.classList.add('rev'); });
  }
  function finish(anim) {
    const { n, p, rec, ans } = st, won = !!rec.ok, s = p.src;
    burn(anim); el.classList.add('done');
    const d = A.state.decrypt; el.querySelector('.hk-stats').innerHTML = `<span><b>${d.cur}</b> STREAK</span><span><b>${d.best}</b> BEST</span>`;
    if (!won && anim) sfx.lose();
    msg(won ? `DECRYPTED IN ${rec.g.length}/${MAXG}` : `THE ARCHIVE KEPT ITS SECRET — THE WORD WAS ${ans.toUpperCase()}`, won ? 'ok' : 'warn');
    const af = el.querySelector('.hk-after'); af.hidden = false;
    af.innerHTML = `<div class="hk-src"><span class="k">SOURCE DOCUMENT</span><b>${esc(s.title)}</b><span>${esc(s.agency)} · ${esc(s.date)} · PDF page ${s.page}</span><p>${esc(s.note)}</p>
        <span class="hk-srcl"><button type="button" class="hk-btn" data-vault>OPEN IN THE VAULT</button><a href="${esc(s.url)}" target="_blank" rel="noopener">Full document${PSI('ext','decrypt', 'psi-after')}</a></span><small>Public-domain record, reproduced as scanned. A line in an archive is a record of what was written — not proof of what it describes.</small></div>
      <div class="hk-row"><button type="button" class="hk-btn hk-primary" data-share>SHARE RESULT</button>${((A.state.deepfile || {}).days || {})[n] && A.state.deepfile.days[n].done ? '' : '<button type="button" class="hk-btn" data-df>PLAY TODAY\'S DEEP FILE</button>'}<span class="hk-next"></span></div>${won ? '<p class="hk-filed">◈ Filed to your Agent File · Declassified Files</p>' : ''}<div class="hk-otd"></div>`;
    // A4: one more door after the puzzle, tied to today's date
    try { window.PSNext && window.PSNext.today().then(o => { const h = el && el.querySelector('.hk-otd'); if (!o || !h) return; window.PSNext.step(h, { kicker: (o.exact ? 'ON THIS DAY · ' : 'THIS WEEK IN ') + o.year, title: o.title, sub: o.hook, go: () => { close(); setTimeout(() => window.PSNext.open(o.kind === 'lw' ? 'watch' : 'vault', o.id), 280); } }); }); } catch {}
    tickNext();
    if (window.PSAgent && window.PSAgent.render) window.PSAgent.render();
    try { window.PSHooked.at && window.PSHooked.at('decrypt'); } catch {}
  }
  function tickNext() { clearTimeout(cdT); if (!el || el.hidden) return; const ms = C.nextMidnight() - C.now(), h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60; const nx = el.querySelector('.hk-next'); if (nx) nx.textContent = `NEXT DECRYPT IN ${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; if (ms <= 1000) { setTimeout(() => { st = today(); render(); }, 1200); return; } cdT = setTimeout(tickNext, 1000); }
  // A3 / D2: the result is shared as an image card (tile colours only, never the letters) plus plain words. No emoji.
  const cardData = () => ({ n: st.n, rows: st.rec.g.map(g => score(g, st.ans).join('')), won: !!st.rec.ok, streak: A.state.decrypt.cur });
  const shareText = () => `PROJECT SIGNAL DECRYPT #${st.n} ${st.rec.ok ? st.rec.g.length : 'X'}/${MAXG}${A.state.decrypt.cur ? ` · ${A.state.decrypt.cur} day streak` : ''}\n${URL_}`;
  async function share() {
    let r = 'text'; try { r = await (await H.card()).share('decrypt', cardData()); } catch {}
    if (r === 'copied') msg('RESULT COPIED. PASTE IT ANYWHERE', 'ok');
    else if (r === 'text') { try { await navigator.clipboard.writeText(shareText()); msg('RESULT COPIED. PASTE IT ANYWHERE', 'ok'); } catch { msg('COPY FAILED. SELECT THE TEXT BELOW', 'warn'); const pre = document.createElement('pre'); pre.className = 'hk-sharetxt'; pre.textContent = shareText(); el.querySelector('.hk-after').appendChild(pre); } }
  }

  let lastFocus = null;
  function open() {
    if (!el) build();
    lastFocus = document.activeElement; st = today(); el.hidden = false; document.documentElement.classList.add('hk-lock');
    requestAnimationFrame(() => el.classList.add('in')); render(); loadWords();
    try { const s = window.SignalAudio; s && s.ui && s.ui('sheetOpen'); } catch {}
    try { window.PSAnomalies && window.PSAnomalies.visit('decrypt'); } catch {}
    setTimeout(() => el.querySelector('.hk-x').focus({ preventScroll: true }), 60);
  }
  function close() {
    if (!el || el.hidden) return; el.classList.remove('in'); clearTimeout(cdT); try { window.PSSignal && window.PSSignal.hideBeacon(); } catch {}
    try { const s = window.SignalAudio; s && s.ui && s.ui('sheetClose'); } catch {}
    setTimeout(() => { el.hidden = true; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }, RM() ? 0 : 260);
  }
  window.addEventListener('ps:day', () => { if (el && !el.hidden) { st = today(); render(); } });
  window.PSDecrypt = { open, close, _today: () => st && { n: st.n, len: st.p.l }, _score: score, _shareText: () => st && shareText() };
})();
