/* PROJECT SIGNAL — FIELD TEST (lazy; plan H5). An endless, untimed quiz built from the archive itself.
 * Every answer is a sourced field of a record in the app (tools/fieldtest/build.mjs writes fieldtest-data.js and
 * tools/fieldtest/check.mjs proves it). No timer, no lives, no leaderboard. After each answer: right or not, one line
 * from the record, and a door into the file. A question answered wrong comes back once, later.
 * Static: no animation beyond the shared sheet. Revert: remove the FIELD TEST row in agent.js. */
(() => {
  'use strict';
  const D = window.PSFieldTestData, A = window.PSAgent; if (!D || !A) return;
  const Q = D.q, AT = new Map(Q.map((q, i) => [q[0], i]));
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const haptic = t => { try { const N = window.PSNative; N && N.isNative && N.haptic(t); } catch {} };
  const KIND = { first: 'WHICH CAME FIRST', agency: 'WHO WROTE IT', status: 'EXPLAINED OR NOT', where: 'WHERE WAS IT', who: 'WHO SAID IT' };
  const WHERE = { atlas: 'the Atlas', world: 'the Atlas', vault: 'the Vault', watch: 'the Long Watch', people: 'Persons of Interest' };
  // what the status labels mean, shown after a status question
  const MEAN = { Explained: 'Explained: a conventional explanation is well documented.', Disputed: 'Disputed: explanations exist, and they are contested.', Unresolved: 'Unresolved: investigated, with no generally accepted explanation.', Hoax: 'Hoax: fabricated or unverifiable.', 'Hoax or unreliable': 'Hoax or unreliable: widely regarded as fabricated or untrustworthy.' };
  const store = () => A.state.fieldtest || { n: 0, ok: 0, recent: [], review: [] };
  let el = null, cur = null, sess = { n: 0, ok: 0 }, lastFocus = null, clT = 0, lastType = '';

  /* next question: a due review first, otherwise a type different from the last one and nothing from the last 150 asked */
  function pick() {
    const s = store(), due = (s.review || []).find(r => r[1] <= s.n && AT.has(r[0]));
    if (due) return { i: AT.get(due[0]), review: true };
    const recent = new Set(s.recent || []), waiting = new Set((s.review || []).map(r => r[0]));
    let pool = []; for (let i = 0; i < Q.length; i++) if (!recent.has(Q[i][0]) && !waiting.has(Q[i][0])) pool.push(i);
    if (!pool.length) pool = Q.map((_, i) => i);
    const types = [...new Set(pool.map(i => Q[i][1]))].filter(t => t !== lastType), type = types.length ? types[Math.floor(Math.random() * types.length)] : null;
    const of = type ? pool.filter(i => Q[i][1] === type) : pool;
    return { i: of[Math.floor(Math.random() * of.length)], review: false };
  }
  function next() {
    const p = pick(), q = Q[p.i]; lastType = q[1];
    let order = q[4].map((_, i) => i); if (!q[6]) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    cur = { q, order, review: p.review, picked: null }; render();
  }
  function answer(pos) {
    if (!cur || cur.picked != null) return;
    const q = cur.q, right = cur.order[pos] === q[5]; cur.picked = pos; sess.n++; if (right) sess.ok++;
    A.update(s => { const f = s.fieldtest || (s.fieldtest = { n: 0, ok: 0, recent: [], review: [] }); f.n++; if (right) f.ok++;
      f.recent = (f.recent || []).filter(x => x !== q[0]); f.recent.push(q[0]); if (f.recent.length > 150) f.recent = f.recent.slice(-150);
      f.review = (f.review || []).filter(r => r[0] !== q[0]); if (!right && !cur.review) f.review.push([q[0], f.n + 8]); if (f.review.length > 40) f.review = f.review.slice(-40); });
    haptic(right ? 'success' : 'light'); try { const s = window.SignalAudio; s && s.ui && s.ui(right ? 'select' : 'tap', {}); } catch {}
    render(); try { window.PSAgent.render && window.PSAgent.render(); } catch {}
  }
  function render() {
    if (!el || !cur) return; const q = cur.q, done = cur.picked != null, right = done && cur.order[cur.picked] === q[5], s = store();
    el.querySelector('.hk-stats').innerHTML = `<span><b>${sess.ok}</b> of <b>${sess.n}</b> right</span>`;
    const body = el.querySelector('.ft-body');
    body.innerHTML = `<p class="ft-kind">${KIND[q[1]] || 'QUESTION'}${cur.review ? ' · REVIEW' : ''}</p>
      <h3 class="ft-q" id="ft-q">${esc(q[2])}</h3>${q[3] ? `<p class="ft-sub">${esc(q[3])}</p>` : ''}
      <div class="ft-opts" role="group" aria-labelledby="ft-q">${cur.order.map((oi, pos) => { const isAns = oi === q[5], mine = cur.picked === pos;
        return `<button type="button" class="ft-opt${done ? (isAns ? ' is-right' : mine ? ' is-wrong' : ' is-off') : ''}" data-pos="${pos}"${done ? ' disabled' : ''}><span>${esc(q[4][oi])}</span>${done && isAns ? '<i>Correct answer</i>' : done && mine ? '<i>Your answer</i>' : ''}</button>`; }).join('')}</div>
      ${done ? `<div class="ft-after" role="status" aria-live="polite"><p class="ft-verdict ${right ? 'ok' : 'no'}">${right ? 'Correct.' : 'Not this time.'}${!right && !cur.review ? ' This one will come back once, later.' : ''}</p>
        <p class="ft-why">${esc(q[7])}</p>${q[1] === 'status' && MEAN[q[4][q[5]]] ? `<p class="ft-mean">${esc(MEAN[q[4][q[5]]])}</p>` : ''}
        <div class="hk-row ft-row"><button type="button" class="hk-btn hk-primary" data-next>NEXT QUESTION</button><button type="button" class="hk-btn" data-file>OPEN THE FILE</button></div>
        <p class="ft-src">From ${WHERE[q[8]] || 'the archive'}. The file carries its sources.</p></div>` : '<p class="ft-hint">No timer. Take as long as you like.</p>'}
      <p class="ft-all">${s.n ? `All time: ${s.ok} of ${s.n} correct` : 'Your first question'} · ${Q.length} questions in the bank</p>`;
    if (done) { const n = body.querySelector('[data-next]'); n && n.focus({ preventScroll: true }); body.querySelector('.ft-after').scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); }
    else el.querySelector('.hk-scroll').scrollTop = 0;
  }
  function build() {
    el = document.createElement('div'); el.className = 'hk-modal ft-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'ft-h');
    el.innerHTML = `<div class="hk-scrim" data-x></div><section class="hk-sheet ft-sheet"><header class="hk-head"><div><span class="hk-kick">UNTIMED · FROM THE ARCHIVE</span><h2 id="ft-h">FIELD TEST</h2></div><div class="hk-stats"></div><button class="hk-x" type="button" data-x aria-label="Close">${window.PSI ? PSI('close', 'decrypt') : 'Close'}</button></header><div class="hk-scroll"><div class="ft-body"></div></div></section>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => { const t = e.target;
      if (t.closest('[data-x]')) return close();
      const o = t.closest('.ft-opt'); if (o) return answer(+o.dataset.pos);
      if (t.closest('[data-next]')) return next();
      if (t.closest('[data-file]')) { const [deck, id] = [cur.q[8], cur.q[9]]; close(); setTimeout(() => { if (window.PSNext) window.PSNext.open(deck, id); else if (window.PSNav) window.PSNav.go(deck, id); }, RM() ? 0 : 280); } });
    document.addEventListener('keydown', e => { if (el && !el.hidden && e.key === 'Escape') { e.preventDefault(); close(); } });
  }
  function open() {
    if (!el) build();
    clearTimeout(clT); lastFocus = document.activeElement; el.hidden = false; document.documentElement.classList.add('hk-lock');
    requestAnimationFrame(() => el.classList.add('in'));
    if (!cur || cur.picked != null) next(); else render();   // reopening keeps an unanswered question
    try { const s = window.SignalAudio; s && s.ui && s.ui('sheetOpen'); } catch {}
    setTimeout(() => el.querySelector('.hk-x').focus({ preventScroll: true }), 60);
  }
  function close() {
    if (!el || el.hidden) return; el.classList.remove('in');
    try { const s = window.SignalAudio; s && s.ui && s.ui('sheetClose'); } catch {}
    clT = setTimeout(() => { el.hidden = true; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }, RM() ? 0 : 260);
  }
  window.PSFieldTest = { open, close, count: Q.length, _pick: pick, _answer: answer, _next: next, _cur: () => cur };
})();
