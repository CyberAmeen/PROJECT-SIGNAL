/* PROJECT SIGNAL — FIELD PASSPORT (lazy; plan P1). The countries the reader has opened a file from.
 * Data: data/world/passport.json (built by tools/world/build.mjs). The read set is the agent record on this device;
 * nothing is sent anywhere. Static: no animation beyond the shared sheet. */
(() => {
  'use strict';
  const A = window.PSAgent; if (!A) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let D = null, DP = null, el = null, lastFocus = null, clT = 0;
  const load = () => D ? Promise.resolve(D) : DP || (DP = fetch('data/world/passport.json?v=' + (window.__worldV || '')).then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => (D = j)).catch(e => { DP = null; throw e; }));
  const read = id => !!A.state.seen['r:world:' + id];
  const tally = () => D.countries.map(c => ({ name: c[0], iso: c[1], rg: c[2], lat: c[3], lon: c[4], ids: c[5], n: c[5].filter(read).length }));
  function summary() { if (!D) return null; const t = tally(); return { got: t.filter(c => c.n).length, total: t.length, files: t.reduce((s, c) => s + c.n, 0), all: t.reduce((s, c) => s + c.ids.length, 0) }; }
  function render() {
    const t = tally(), s = summary(), done = [];
    const body = D.regions.map((name, i) => { const cs = t.filter(c => c.rg === i); if (!cs.length) return ''; const got = cs.filter(c => c.n).length; if (got === cs.length) done.push([i, name]);
      return `<section class="pp-reg"><h3>${esc(name)}<small>${got} of ${cs.length} countries</small></h3><ul>${cs.map(c => `<li><button type="button" class="pp-row${c.n ? ' is-on' : ''}" data-iso="${c.iso}"><span class="pp-ck" aria-hidden="true">${c.n && window.PSI ? PSI('check', 'atlas') : ''}</span><b>${esc(c.name)}</b><small>${c.n} of ${c.ids.length} ${c.ids.length === 1 ? 'file' : 'files'}</small></button></li>`).join('')}</ul></section>`; }).join('');
    // a region finished since the last look gets one plain line, once
    const fresh = done.filter(([i]) => !A.state.seen['pp:' + i]); if (fresh.length) A.update(st => { for (const [i] of fresh) st.seen['pp:' + i] = Date.now(); });
    el.querySelector('.hk-stats').innerHTML = `<span><b>${s.got}</b> of <b>${s.total}</b> countries</span>`;
    el.querySelector('.pp-body').innerHTML = `${fresh.map(([, name]) => `<p class="pn-session pp-line">You have opened a file from every country in ${esc(name)}.</p>`).join('')}<p class="pp-brief">${s.files} of ${s.all} files in these countries opened. Tap a country to see only its cases on the globe.</p>${body}<p class="pp-fine">Kept on this device. Country names follow each record; no borders are drawn on the globe.</p>`;
  }
  function build() {
    el = document.createElement('div'); el.className = 'hk-modal pp-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'pp-h');
    el.innerHTML = `<div class="hk-scrim" data-x></div><section class="hk-sheet pp-sheet"><header class="hk-head"><div><span class="hk-kick">ATLAS · WORLD</span><h2 id="pp-h">FIELD PASSPORT</h2></div><div class="hk-stats"></div><button class="hk-x" type="button" data-x aria-label="Close">${window.PSI ? PSI('close', 'decrypt') : 'Close'}</button></header><div class="hk-scroll"><div class="pp-body"></div></div></section>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target.closest('[data-x]')) return close();
      const b = e.target.closest('[data-iso]'); if (!b) return; const c = D.countries.find(x => x[1] === b.dataset.iso); if (!c) return;
      close(); document.querySelectorAll('.hk-modal.in [data-x]').forEach(x => x.click());   // the Agent File sits underneath: close it too
      setTimeout(() => window.__worldOpen && window.__worldOpen({ focus: { name: c[0], lat: c[3], lon: c[4], ids: c[5] } }), RM() ? 0 : 300); });
    document.addEventListener('keydown', e => { if (el && !el.hidden && e.key === 'Escape') { e.preventDefault(); close(); } });
  }
  async function open() {
    try { await load(); } catch { return; }
    if (!el) build(); clearTimeout(clT); lastFocus = document.activeElement; el.hidden = false; document.documentElement.classList.add('hk-lock');
    requestAnimationFrame(() => el.classList.add('in')); render();
    setTimeout(() => el.querySelector('.hk-x').focus({ preventScroll: true }), 60);
  }
  function close() { if (!el || el.hidden) return; el.classList.remove('in'); clT = setTimeout(() => { el.hidden = true; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }, RM() ? 0 : 260); }
  window.PSPassport = { open, close, load, summary };
})();
