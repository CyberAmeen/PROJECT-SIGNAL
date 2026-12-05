/* PROJECT SIGNAL — DEEP FILE (lazy). Three prompts a day, the same for everyone. Each asks for any one record from a
 * set drawn from the archive itself. The less often the archive points at your answer, the higher its clearance tier.
 * Tiers are worked out at build time from the app's own data (tools/deepfile/build.mjs), never from what players chose.
 * No timer. One answer per prompt, locked on submit. Resets at local midnight; DEEP FILE #1 = 28 Nov 2026. */
(() => {
  'use strict';
  const D = window.PSDeepFileData, G = window.PSGraph, A = window.PSAgent, C = window.PSClock;
  if (!D || !G || !A || !C) return;
  const URL_ = 'https://cyberameen.github.io/PROJECT-SIGNAL/';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const keyOf = k => G.n[k][0] + ':' + G.n[k][1];
  const KEY = new Map(G.n.map((n, k) => [n[0] + ':' + n[1], k]));
  // the data file names records by key, so a newer or older Connected Files graph in the cache can never mislabel an answer
  if (D.keys && !D._fit) { const at = D.keys.map(k => KEY.get(k)), r = {}; for (const [i, v] of Object.entries(D.r)) if (at[i] != null) r[at[i]] = v; D.r = r; D.p.forEach(p => { p[2] = p[2].map(i => at[i]).filter(k => k != null && r[k]); }); D._fit = true; }
  const store = () => A.state.deepfile || (A.state.deepfile = { days: {}, cur: 0, best: 0 });
  const haptic = t => { try { const N = window.PSNative; N && N.isNative && N.haptic(t); } catch {} };
  const WHERE = { atlas: 'Encounter Atlas', world: 'Encounter Atlas', vault: 'The Vault', watch: 'The Long Watch', people: 'Persons of Interest' };

  /* the type-ahead list for a prompt: every record of that kind, so the list never gives the set away */
  const pools = {};
  function pool(g) {
    if (pools[g]) return pools[g];
    const decks = D.groups[g], out = [];
    G.n.forEach((n, k) => { if (!decks.includes(n[0]) || !D.r[k]) return; const al = D.r[k][4] || []; out.push({ k, t: n[2], y: n[3], sub: n[4] || '', nt: norm(n[2]), na: al.map(norm), ns: norm((n[3] != null ? n[3] + ' ' : '') + (n[4] || '')) }); });
    return (pools[g] = out.sort((a, b) => a.t.localeCompare(b.t)));
  }
  function search(g, q) {
    const n = norm(q); if (!n) return [];
    const hit = [];
    for (const r of pool(g)) {
      let s = -1;
      if (r.nt === n || r.na.includes(n)) s = 0; else if (r.nt.startsWith(n)) s = 1; else if ((' ' + r.nt).includes(' ' + n)) s = 2; else if (r.na.some(a => (' ' + a).includes(' ' + n))) s = 3; else if (r.nt.includes(n)) s = 4; else if (n.length >= 3 && (' ' + r.ns).includes(' ' + n)) s = 5;
      if (s >= 0) hit.push([s, r]);
    }
    return hit.sort((a, b) => a[0] - b[0] || a[1].t.localeCompare(b[1].t)).map(h => h[1]);
  }
  const exact = (g, q) => { const n = norm(q); return n ? pool(g).filter(r => r.nt === n || r.na.includes(n)) : []; };

  let el = null, st = null, sel = null, cdT = 0, clT = 0, lastFocus = null;
  function today() {
    const n = Math.max(1, C.day()), ids = D.days[(n - 1) % D.days.length], rec = store().days[n] || { a: [], pts: [] };
    return { n, prompts: ids.map(i => ({ g: D.p[i][0], q: D.p[i][1], set: new Set(D.p[i][2]) })), rec };
  }
  const tierOf = (p, k) => p.set.has(k) ? D.r[k][0] : -1;
  const deepest = p => { let best = null; for (const k of p.set) if (best == null || D.r[k][0] > D.r[best][0]) best = k; return best; };

  function build() {
    el = document.createElement('div'); el.className = 'hk-modal df-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'df-h');
    el.innerHTML = `<div class="hk-scrim" data-x></div><section class="hk-sheet df-sheet">
      <header class="hk-head"><div><span class="hk-kick">DAILY · THREE PROMPTS</span><h2 id="df-h"></h2></div><div class="hk-stats"></div><button class="hk-x" type="button" data-x aria-label="Close">${window.PSI ? PSI('close', 'decrypt') : 'Close'}</button></header>
      <div class="hk-scroll"><p class="df-brief">Three prompts. Any correct record scores. The less often this archive points at your answer, the higher its clearance.</p><div class="df-list"></div><div class="df-end" hidden></div></div></section>`;
    document.body.appendChild(el);
    el.addEventListener('click', onClick);
    el.addEventListener('input', e => { if (e.target.matches('.df-in')) { sel = null; suggest(e.target.value); } });
    el.addEventListener('submit', e => { e.preventDefault(); lock(); });
    document.addEventListener('keydown', e => { if (el && !el.hidden && e.key === 'Escape') { e.preventDefault(); close(); } });
  }
  function onClick(e) {
    const t = e.target;
    if (t.closest('[data-x]')) return close();
    const s = t.closest('.df-sug button'); if (s) return pick(+s.dataset.k);
    const o = t.closest('[data-open]'); if (o) { const [deck, id] = G.n[+o.dataset.open]; close(); setTimeout(() => { if (window.PSNext) window.PSNext.open(deck, id); else if (window.PSNav) window.PSNav.go(deck, id); }, RM() ? 0 : 280); return; }
    if (t.closest('[data-share]')) return share();
    if (t.closest('[data-ft]')) { close(); setTimeout(async () => (await window.PSHooked.fieldtest()).open(), RM() ? 0 : 280); return; }
    if (t.closest('[data-dc]')) { close(); setTimeout(async () => (await window.PSHooked.decrypt()).open(), RM() ? 0 : 280); }
  }
  const stamp = (tier, anim) => tier < 0 ? `<span class="df-stamp t-x${anim ? ' in' : ''}"><b>NOT IN THIS SET</b><i>0</i></span>` : `<span class="df-stamp t-${tier}${anim ? ' in' : ''}"><b>${D.tiers[tier][0]}</b><i>+${D.tiers[tier][1]}</i></span>`;
  function card(i, fresh) {
    const p = st.prompts[i], key = st.rec.a[i], head = `<span class="df-n">PROMPT ${i + 1} OF 3</span><h3>${esc(p.q)}</h3>`;
    if (key === undefined) {
      if (i !== st.rec.a.length) return `<article class="df-card is-wait">${head}</article>`;
      return `<article class="df-card is-live">${head}<form class="df-form" autocomplete="off"><label class="df-lab" for="df-in">Your answer</label>
        <input id="df-in" class="df-in" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="Start typing a name, place or year" aria-describedby="df-msg">
        <div class="df-sug" role="listbox" aria-label="Matching records"></div><p id="df-msg" class="df-msg" role="status" aria-live="polite"></p>
        <button type="submit" class="hk-btn hk-primary df-lock" disabled>LOCK IN ANSWER</button></form></article>`;
    }
    const k = KEY.get(key), n = G.n[k], r = D.r[k], tier = tierOf(p, k);
    return `<article class="df-card is-done">${head}<div class="df-res">${stamp(tier, fresh && !RM())}<b class="df-t">${esc(n[2])}</b>
      <span class="df-w">${esc(WHERE[n[0]])}${n[3] != null ? ' · ' + (n[3] < 0 ? -n[3] + ' BCE' : n[3]) : ''}</span>
      ${tier < 0 ? '<p class="df-miss">A real record, but not one that fits this prompt.</p>' : ''}<p>${esc(r[1])}</p>
      <span class="df-links"><button type="button" class="hk-btn" data-open="${k}">OPEN FILE</button><a href="${esc(r[3])}" target="_blank" rel="noopener">Source: ${esc(r[2])}</a></span></div></article>`;
  }
  function render(fresh) {
    const d = store();
    el.querySelector('#df-h').textContent = `DEEP FILE #${st.n}`;
    el.querySelector('.hk-stats').innerHTML = `<span><b>${d.cur || 0}</b> STREAK</span><span><b>${d.best || 0}</b> BEST</span>`;
    el.querySelector('.df-list').innerHTML = st.prompts.map((_, i) => card(i, fresh === i)).join('');
    el.querySelector('.df-brief').hidden = st.rec.a.length > 0;
    sel = null;
    if (st.rec.a.length >= 3) finish(); else { el.querySelector('.df-end').hidden = true; clearTimeout(cdT); }
  }
  function suggest(q) {
    const p = st.prompts[st.rec.a.length], box = el.querySelector('.df-sug'), list = search(p.g, q).slice(0, 5);
    box.innerHTML = list.map(r => `<button type="button" role="option" data-k="${r.k}"><b>${esc(r.t)}</b><span>${esc([r.y != null ? (r.y < 0 ? -r.y + ' BCE' : r.y) : '', r.sub].filter(Boolean).join(' · '))}</span></button>`).join('');
    msg(norm(q).length >= 2 && !list.length ? 'Nothing in the archive matches that. Try a place, a year or a surname.' : '');
    el.querySelector('.df-lock').disabled = !norm(q);
  }
  function pick(k) {
    sel = k; const inp = el.querySelector('.df-in'); inp.value = G.n[k][2]; inp.blur();
    el.querySelectorAll('.df-sug button').forEach(b => { const on = +b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.hidden = !on; });
    el.querySelector('.df-lock').disabled = false; msg('Selected. Lock it in, or type again to change it.');
    haptic('selection');
  }
  const msg = t => { const m = el.querySelector('.df-msg'); if (m) m.textContent = t; };
  function lock() {
    if (!st || st.rec.a.length >= 3) return;
    const i = st.rec.a.length, p = st.prompts[i], inp = el.querySelector('.df-in'); if (!inp) return;
    if (sel == null) { // typed, not picked: accept an exact title or alias, or the only match; anything else is not an answer yet
      const ex = exact(p.g, inp.value), all = search(p.g, inp.value);
      if (ex.length === 1) sel = ex[0].k; else if (all.length === 1) sel = all[0].k;
      else { msg(all.length ? 'Pick one record from the list.' : 'Nothing in the archive matches that. Try a place, a year or a surname.'); return; }
    }
    const k = sel, tier = tierOf(p, k), pts = tier < 0 ? 0 : D.tiers[tier][1];
    A.update(s => { const df = s.deepfile || (s.deepfile = { days: {}, cur: 0, best: 0 }); const d = df.days[st.n] || (df.days[st.n] = { a: [], pts: [] }); d.a[i] = keyOf(k); d.pts[i] = pts; d.t = Date.now(); if (d.a.length >= 3) { d.done = true; d.sum = d.pts.reduce((x, y) => x + y, 0); } });
    A.recount(); st.rec = store().days[st.n];
    haptic(pts >= 80 ? 'success' : 'light');
    render(i);
    const next = el.querySelector('.df-card.is-done:nth-of-type(' + (i + 1) + ')'); if (next) next.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' });
    if (window.PSAgent.render) window.PSAgent.render();
  }
  function finish() {
    const sum = st.rec.pts.reduce((x, y) => x + (y || 0), 0), end = el.querySelector('.df-end'), d = store();
    const deep = st.prompts.map(p => deepest(p)), top = deep[0];
    const dc = (A.state.decrypt.days[st.n] || {}).done;
    end.hidden = false;
    end.innerHTML = `<div class="df-total"><span>TODAY</span><b>${sum}</b><i>of 300</i></div>
      <p class="df-honest">Scored by how rarely a file is referenced in this archive, not by what other players chose.</p>
      <div class="df-deep"><span class="k">THE DEEPEST FILES TODAY</span>${deep.map((k, i) => `<button type="button" data-open="${k}"><small>PROMPT ${i + 1} · ${D.tiers[D.r[k][0]][0]}</small><b>${esc(G.n[k][2])}</b></button>`).join('')}</div>
      <div class="hk-row"><button type="button" class="hk-btn hk-primary" data-open="${top}">OPEN THE DEEPEST FILE</button>${dc ? '' : '<button type="button" class="hk-btn" data-dc>TODAY\'S DECRYPT</button>'}<button type="button" class="hk-btn" data-share>SHARE RESULT</button><button type="button" class="hk-btn" data-ft>FIELD TEST</button></div>
      <p class="df-msg df-smsg" role="status" aria-live="polite"></p><p class="hk-next df-next"></p>`;
    tick();
  }
  function tick() { clearTimeout(cdT); if (!el || el.hidden) return; const ms = C.nextMidnight() - C.now(), h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60, nx = el.querySelector('.df-next'); if (nx) nx.textContent = `NEXT DEEP FILE IN ${h}H ${String(m).padStart(2, '0')}M`; cdT = setTimeout(tick, Math.min(ms + 800, 30000)); }
  function shareText() {
    const sum = st.rec.pts.reduce((x, y) => x + (y || 0), 0);
    const tiers = st.rec.a.map((key, i) => { const t = tierOf(st.prompts[i], KEY.get(key)); return t < 0 ? 'MISS' : D.tiers[t][0]; });
    return `PROJECT SIGNAL DEEP FILE #${st.n} ${sum}/300\n${tiers.join(' / ')}\n${URL_}`;
  }
  async function share() {
    const m = el.querySelector('.df-smsg'), tiers = st.rec.a.map((key, i) => tierOf(st.prompts[i], KEY.get(key)));
    let r = 'text'; try { r = await (await window.PSHooked.card()).share('deepfile', { n: st.n, sum: st.rec.pts.reduce((x, y) => x + (y || 0), 0), tiers }); } catch {}
    if (r === 'copied') m.textContent = 'Result copied. It lists tiers only, never your answers.';
    else if (r === 'text') { const t = shareText(); try { await navigator.clipboard.writeText(t); m.textContent = 'Result copied. It lists tiers only, never your answers.'; } catch { m.textContent = t; } }
  }

  function open() {
    if (!el) build();
    clearTimeout(clT); lastFocus = document.activeElement; st = today(); el.hidden = false; document.documentElement.classList.add('hk-lock');
    requestAnimationFrame(() => el.classList.add('in')); render();
    try { const s = window.SignalAudio; s && s.ui && s.ui('sheetOpen'); } catch {}
    setTimeout(() => el.querySelector('.hk-x').focus({ preventScroll: true }), 60);
  }
  function close() {
    if (!el || el.hidden) return; el.classList.remove('in'); clearTimeout(cdT);
    try { const s = window.SignalAudio; s && s.ui && s.ui('sheetClose'); } catch {}
    clT = setTimeout(() => { el.hidden = true; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }, RM() ? 0 : 260);
  }
  window.addEventListener('ps:day', () => { if (el && !el.hidden) { st = today(); render(); } });
  window.PSDeepFile = { open, close, _today: () => today(), _search: search, _share: () => st && shareText() };
})();
