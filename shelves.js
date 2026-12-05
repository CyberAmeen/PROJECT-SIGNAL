/* PROJECT SIGNAL — SHELVES (lazy; plan P2). Complete sets on Mission Control, under Case Threads.
 * Every shelf is one rule over one field of the records (tools/index/build-shelves.mjs prints the rules); the card and
 * the sheet state the rule. "Read" is the agent record on this device. Static: no animation beyond the shared sheet.
 * Revert: remove the shelves line from ps-next.js (search "shelves"). */
(() => {
  'use strict';
  const D = window.PSShelvesData, A = window.PSAgent; if (!D || !A || !window.PSNext || window.PSShelves) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DECKN = { atlas: 'Atlas', world: 'Atlas', vault: 'Vault', watch: 'Long Watch' };
  const key = r => r[0] + ':' + r[1];
  const read = r => !!A.state.seen['r:' + key(r)] || window.PSNext.seen(key(r));
  const when = y => y == null ? '' : y < 0 ? `${-y} BCE` : String(y);
  const BY = Object.fromEntries(D.shelves.map(s => [s.id, s]));
  const tally = s => { let n = 0; for (const i of s.n) if (read(D.recs[i])) n++; return n; };

  /* ---- the row on Mission Control */
  let row = null;
  function paintRow() {
    const con = document.querySelector('.bridge-console'); if (!con) return;
    if (!row) {
      row = document.createElement('section'); row.className = 'pt-shelf sv-shelf'; row.setAttribute('aria-label', 'Shelves');
      const after = con.querySelector(':scope > .pt-shelf') || con.querySelector(':scope > .hk-today'); if (after) after.after(row); else con.insertBefore(row, document.getElementById('scan-console') || null);
      row.addEventListener('click', e => { const b = e.target.closest('[data-sv]'); if (b) open(b.dataset.sv); });
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) paintRow(); }).observe(row);
    }
    const T = D.shelves.map(s => ({ s, n: tally(s) })), done = T.filter(x => x.n === x.s.n.length).length;
    const rank = x => x.n === x.s.n.length ? 2 : x.n ? 0 : 1;   // started first, complete last; ties keep the generator's order
    const html = `<h3 class="pt-h">SHELVES<small>${done ? `${done} of ${T.length} complete` : 'complete sets, each built by one rule'}</small></h3><div class="pt-row">${T.slice().sort((a, b) => rank(a) - rank(b)).map(({ s, n }) =>
      `<button type="button" class="pt-card sv-card${n === s.n.length ? ' done' : n ? ' on' : ''}" data-sv="${s.id}"><b>${esc(s.t)}</b><span>${esc(s.sub)}</span><small>${n === s.n.length ? `Complete · ${n} read` : `${n} of ${s.n.length} read`}</small></button>`).join('')}</div>`;
    if (row.dataset.h !== html) { row.innerHTML = html; row.dataset.h = html; }
  }

  /* ---- one shelf, as a sheet */
  let el = null, cur = null, lastFocus = null, clT = 0;
  function build() {
    el = document.createElement('div'); el.className = 'hk-modal sv-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'sv-h');
    el.innerHTML = `<div class="hk-scrim" data-x></div><section class="hk-sheet pp-sheet"><header class="hk-head"><div><span class="hk-kick">SHELF</span><h2 id="sv-h"></h2></div><div class="hk-stats"></div><button class="hk-x" type="button" data-x aria-label="Close">${window.PSI ? PSI('close', 'decrypt') : 'Close'}</button></header><div class="hk-scroll"><div class="pp-body sv-body"></div></div></section>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-x]')) return close();
      const any = e.target.closest('[data-sv-any]'); if (any) { const s = BY[cur], pool = s.n.map(i => D.recs[i]).filter(r => !read(r)); if (!pool.length) return; return go(pool[Math.floor(Math.random() * pool.length)]); }
      const b = e.target.closest('[data-sv-i]'); if (b) go(D.recs[+b.dataset.svI]);
    });
    document.addEventListener('keydown', e => { if (el && !el.hidden && e.key === 'Escape') { e.preventDefault(); close(); } });
  }
  function go(r) { close(); setTimeout(() => window.PSNext.open(r[0], r[1]), RM() ? 0 : 280); }
  function render() {
    const s = BY[cur], items = s.n.map(i => ({ i, r: D.recs[i], on: read(D.recs[i]) })), n = items.filter(x => x.on).length;
    const li = x => `<li><button type="button" class="pp-row${x.on ? ' is-on' : ''}" data-sv-i="${x.i}"><span class="pp-ck" aria-hidden="true">${x.on && window.PSI ? PSI('check', 'atlas') : ''}</span><b>${esc(x.r[2])}</b><small>${esc(DECKN[x.r[0]] || '')}${x.r[3] != null ? ' · ' + when(x.r[3]) : ''}</small></button></li>`;
    const un = items.filter(x => !x.on), rd = items.filter(x => x.on);
    el.querySelector('#sv-h').textContent = s.t.toUpperCase();
    el.querySelector('.hk-stats').innerHTML = `<span><b>${n}</b> of <b>${items.length}</b> read</span>`;
    el.querySelector('.sv-body').innerHTML = `<p class="pp-brief">${esc(s.sub)} Oldest first.</p>
      ${un.length ? `<section class="pp-reg"><h3>Not yet read<small>${un.length}</small></h3><ul>${un.map(li).join('')}</ul></section>` : `<p class="pn-session pp-line">You have read every file on this shelf.</p>`}
      ${rd.length ? `<section class="pp-reg"><h3>Read<small>${rd.length}</small></h3><ul>${rd.map(li).join('')}</ul></section>` : ''}
      ${un.length ? `<button type="button" class="pn-surprise sv-any" data-sv-any>${window.PSI ? PSI('shuffle', 'hub') : ''}Surprise me<small>an unread file from this shelf</small></button>` : ''}
      <p class="pp-fine">Kept on this device. The shelf is rebuilt from the records whenever they change.</p>`;
  }
  function open(id) {
    if (!BY[id]) return; cur = id; if (!el) build(); clearTimeout(clT); lastFocus = document.activeElement; el.hidden = false; document.documentElement.classList.add('hk-lock');
    render(); el.querySelector('.hk-scroll').scrollTop = 0; requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => el.querySelector('.hk-x').focus({ preventScroll: true }), 60);
  }
  function close() { if (!el || el.hidden) return; el.classList.remove('in'); clT = setTimeout(() => { el.hidden = true; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); paintRow(); lastFocus && lastFocus.isConnected && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }, RM() ? 0 : 260); }

  const st = document.createElement('style');
  st.textContent = `.sv-card{min-height:118px}.sv-card span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.sv-any{display:flex;align-items:center;min-height:48px;margin-top:14px;color:#dfffee}.sv-any svg{width:18px;height:18px;margin-right:8px}`;
  document.head.appendChild(st);
  paintRow();
  window.PSShelves = { open, close, paint: paintRow, list: () => D.shelves.map(s => ({ id: s.id, title: s.t, total: s.n.length, read: tally(s) })) };
})();
