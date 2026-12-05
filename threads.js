/* PROJECT SIGNAL — CASE THREADS (plan H2).
   A shelf on Mission Control and a dock that walks a reader through one thread, stop by stop. Each stop is an existing
   record opened by the usual cross-deck navigation (PSNext.open); the dock carries the stop count, the linking sentence
   and the Next button. Finite on purpose: the last stop ends on a short summary and offers the next thread.
   Progress is kept on the device (localStorage 'ps-threads'). Static: no animation.
   Revert: remove the threads loader line from ps-next.js (search "threads.js"). */
(() => {
  'use strict';
  const D = window.PSThreadsData; if (!D || !window.PSNext || window.PSThreads) return;
  const T = D.threads, BY = Object.fromEntries(T.map(t => [t.id, t]));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  let P = jget('ps-threads', {});   // { id: { i: next stop index, done: time } }
  const save = () => { try { localStorage.setItem('ps-threads', JSON.stringify(P)); } catch {} };
  const mins = t => t.stops.length * 2;
  const DECKN = { atlas: 'Atlas', world: 'Atlas', vault: 'Vault', watch: 'Long Watch', people: 'People' };
  let titles = null; const title = k => (titles && titles.get(k)) || '';
  const ready = window.PSNext.load().then(G => { titles = new Map(G.n.map(n => [n[0] + ':' + n[1], n[2]])); });
  const hubShowing = () => { const H = document.documentElement, B = document.body, a = document.getElementById('atlas-shell'), s = document.getElementById('stream-shell');
    return !(B.classList.contains('vault-open') || B.classList.contains('lw-open') || H.classList.contains('poi-open') || H.classList.contains('fc-open') || H.classList.contains('oe-open') || H.classList.contains('sky-open') || (a && !a.hidden) || (s && !s.hidden) || (window.PSWorld && window.PSWorld.isOpen)); };

  /* ---- the shelf on Mission Control */
  let shelf = null;
  function paintShelf() {
    const con = document.querySelector('.bridge-console'); if (!con) return;
    if (!shelf) {
      shelf = document.createElement('section'); shelf.className = 'pt-shelf'; shelf.setAttribute('aria-label', 'Case threads');
      const today = con.querySelector(':scope > .hk-today'); if (today) today.after(shelf); else con.insertBefore(shelf, document.getElementById('scan-console') || null);
      shelf.addEventListener('click', e => { const b = e.target.closest('[data-pt]'); if (b) play(b.dataset.pt); });
    }
    const done = T.filter(t => P[t.id] && P[t.id].done).length;
    const order = T.slice().sort((a, b) => rank(a) - rank(b));
    shelf.innerHTML = `<h3 class="pt-h">CASE THREADS<small>${done ? `${done} of ${T.length} finished` : 'short guided paths through the files'}</small></h3><div class="pt-row">${order.map(t => {
      const p = P[t.id] || {}, i = p.done ? t.stops.length : (p.i || 0);
      return `<button type="button" class="pt-card${p.done ? ' done' : i ? ' on' : ''}" data-pt="${t.id}"><b>${esc(t.t)}</b><span>${esc(t.sub)}</span><i class="pt-dots" aria-hidden="true">${t.stops.map((_, k) => `<u${k < i ? ' class="f"' : ''}></u>`).join('')}</i><small>${p.done ? 'Finished · read again' : i ? `Continue: stop ${i + 1} of ${t.stops.length}` : `${t.stops.length} stops · ${mins(t)} min`}</small></button>`; }).join('')}</div>`;
  }
  const rank = t => { const p = P[t.id] || {}; return p.done ? 2 : p.i ? 0 : 1; };   // in progress first, finished last

  /* ---- the dock while a thread is playing */
  let cur = null, dock = null, watchT = 0, hubSeen = 0, moving = 0;
  function ensureDock() {
    if (dock) return dock;
    dock = document.createElement('aside'); dock.className = 'pt-dock'; dock.setAttribute('aria-label', 'Case thread'); dock.hidden = true;
    dock.addEventListener('click', e => {
      if (e.target.closest('[data-pt-x]')) return leave();
      if (e.target.closest('[data-pt-next]')) return next();
      if (e.target.closest('[data-pt-here]')) return go(cur.i);
      const o = e.target.closest('[data-pt-open]'); if (o) { const [d, ...r] = o.dataset.ptOpen.split(':'); endCard(false); moving = performance.now(); window.PSNext.open(d, r.join(':')); return; }
      const n = e.target.closest('[data-pt-start]'); if (n) { endCard(false); play(n.dataset.ptStart); return; }
      if (e.target.closest('[data-pt-sky]')) { endCard(false); stop(); try { window.__skyOpen && window.__skyOpen(); } catch {} return; }
      if (e.target.closest('[data-pt-done]')) { endCard(false); stop(); }
    });
    document.documentElement.appendChild(dock); return dock;   // outside body: decks hide body's other children while open
  }
  function paintDock() {
    const t = BY[cur.id], s = t.stops[cur.i], last = cur.i === t.stops.length - 1, nx = !last && t.stops[cur.i + 1];
    ensureDock().classList.remove('is-end'); dock.hidden = false; document.documentElement.classList.add('pt-on');
    dock.innerHTML = `<div class="pt-top"><span class="pt-k">${esc(t.t)} · STOP ${cur.i + 1} OF ${t.stops.length}</span><button type="button" class="pt-x" data-pt-x aria-label="Leave this thread. Your place is saved.">Leave</button></div>
      <p class="pt-line">${esc(s[1])}</p>
      <button type="button" class="pt-next" data-pt-next>${last ? 'Finish the thread' : `Next stop: ${esc(title(nx[0]) || 'continue')}`}</button>`;
  }
  async function go(i) {
    const t = BY[cur.id]; cur.i = i; const [d, ...r] = t.stops[i][0].split(':');
    P[t.id] = Object.assign({}, P[t.id], { i, t: Date.now() }); save(); try { window.PSNext.cont(); } catch {}
    try { sessionStorage.setItem('ps-thread-on', JSON.stringify(cur)); } catch {}
    await ready.catch(() => {}); paintDock(); moving = performance.now(); hubSeen = 0;
    window.PSNext.open(d, r.join(':'));
    clearInterval(watchT); watchT = setInterval(watch, 1200);
  }
  function play(id) { const t = BY[id]; if (!t) return; const p = P[id] || {}; cur = { id, i: 0 }; go(p.done ? 0 : Math.min(p.i || 0, t.stops.length - 1)); }
  function next() { const t = BY[cur.id]; if (cur.i < t.stops.length - 1) return go(cur.i + 1); finish(); }
  // back on Mission Control with the dock still up: the reader left, so put it away (the place is already saved)
  function watch() { if (!cur || performance.now() - moving < 5000) return; if (hubShowing()) { if (++hubSeen >= 2) stop(); } else hubSeen = 0; }
  function stop() { clearInterval(watchT); cur = null; if (dock) { dock.hidden = true; dock.classList.remove('is-end'); } document.documentElement.classList.remove('pt-on'); try { sessionStorage.removeItem('ps-thread-on'); } catch {} paintShelf(); }
  function leave() { stop(); }

  /* ---- the last card: what the thread showed, and the next one */
  function finish() {
    const t = BY[cur.id]; P[t.id] = { i: 0, done: (P[t.id] && P[t.id].done) || Date.now() }; save();
    try { window.PSAgent && window.PSAgent.update(a => { a.seen = a.seen || {}; a.seen['thread:' + t.id] = a.seen['thread:' + t.id] || Date.now(); }); } catch {}
    clearInterval(watchT);
    const nx = T.find(x => x.id !== t.id && !(P[x.id] && P[x.id].done)), n = T.filter(x => P[x.id] && P[x.id].done).length;
    dock.classList.add('is-end');
    dock.innerHTML = `<div class="pt-top"><span class="pt-k">THREAD FINISHED · ${n} OF ${T.length}</span><button type="button" class="pt-x" data-pt-done>Close</button></div>
      <h3 class="pt-end-t">${esc(t.t)}</h3><p class="pt-end-k">WHAT THIS THREAD SHOWED</p>
      <ul class="pt-end">${t.end.map(e => `<li><span>${esc(e[0])}</span><button type="button" data-pt-open="${esc(e[1])}">${esc(DECKN[e[1].split(':')[0]] || 'Record')}: ${esc(title(e[1]))}</button></li>`).join('')}</ul>
      <p class="pt-end-s">Filed to your Agent File.</p>
      ${t.sky ? `<button type="button" class="pt-next pt-sky" data-pt-sky>See what is overhead tonight</button>` : ''}
      ${nx ? `<button type="button" class="pt-next" data-pt-start="${nx.id}">Start the next thread: ${esc(nx.t)}</button>` : `<button type="button" class="pt-next" data-pt-done>All ${T.length} threads finished</button>`}`;
    cur.ended = true;
  }
  function endCard(keep) { if (!keep && dock) dock.classList.remove('is-end'); if (cur && cur.ended) { cur = null; dock.hidden = true; document.documentElement.classList.remove('pt-on'); try { sessionStorage.removeItem('ps-thread-on'); } catch {} paintShelf(); } }

  const css = `.pt-shelf{grid-column:1/-1;margin:14px 0 4px}
.pt-h{margin:0 0 8px;font:700 11px/1.3 'Oxanium',sans-serif;letter-spacing:.16em;color:#9fe7c8;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
.pt-h small{font:500 11px/1.3 ui-sans-serif,system-ui;letter-spacing:.02em;color:rgba(220,255,238,.6);text-transform:none}
.pt-row{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 -12px;padding:2px 12px 6px}
.pt-row::-webkit-scrollbar{display:none}
.pt-card{all:unset;box-sizing:border-box;flex:none;width:min(72vw,270px);min-height:132px;scroll-snap-align:start;display:grid;align-content:start;gap:7px;padding:13px 14px;border-radius:14px;border:1px solid rgba(140,255,205,.26);background:rgba(8,26,24,.55);cursor:pointer}
.pt-card:focus-visible{outline:2px solid #c9ffe4;outline-offset:2px}
.pt-card b{font:700 16px/1.2 'Space Grotesk',ui-sans-serif,system-ui,sans-serif;color:#fff}
.pt-card span{font:400 12.5px/1.35 ui-sans-serif,system-ui;color:rgba(225,245,236,.72)}
.pt-card small{align-self:end;font:700 10.5px/1.3 'Oxanium',sans-serif;letter-spacing:.1em;color:#7dffc8;text-transform:uppercase}
.pt-dots{display:flex;gap:5px;font-style:normal}.pt-dots u{width:14px;height:4px;border-radius:2px;background:rgba(255,255,255,.18);text-decoration:none}.pt-dots u.f{background:#7dffc8}
.pt-card.on{border-color:rgba(140,255,205,.6)}
.pt-card.done{border-color:rgba(255,255,255,.14);background:rgba(255,255,255,.03)}.pt-card.done small{color:rgba(220,255,238,.6)}
.pt-dock{position:fixed;left:0;right:0;bottom:0;z-index:2147482000;box-sizing:border-box;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:#07110f;border-top:1px solid rgba(140,255,205,.4);color:#eafff5;box-shadow:0 -14px 30px rgba(0,0,0,.5)}
.pt-dock[hidden]{display:none}
.pt-top{display:flex;align-items:center;gap:10px;min-height:32px}
.pt-k{flex:1;min-width:0;font:700 10.5px/1.3 'Oxanium',sans-serif;letter-spacing:.13em;color:#7dffc8;text-transform:uppercase}
.pt-x{all:unset;box-sizing:border-box;min-height:44px;min-width:44px;margin:-6px -6px -6px 0;padding:0 8px;display:grid;place-items:center;font:600 12px/1 ui-sans-serif,system-ui;color:rgba(234,255,245,.75);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.pt-line{margin:4px 0 10px;font:400 14px/1.42 ui-sans-serif,system-ui;color:#eafff5;max-height:5.7em;overflow:auto}
.pt-sky.pt-sky{margin-bottom:8px;background:#93a5ff;color:#060a1c}.pt-next{all:unset;box-sizing:border-box;display:block;width:100%;min-height:46px;padding:12px 14px;border-radius:12px;background:#7dffc8;color:#032016;font:700 14px/1.25 ui-sans-serif,system-ui;text-align:center;cursor:pointer;overflow:hidden;text-overflow:ellipsis}
.pt-next:focus-visible,.pt-x:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pt-dock.is-end{top:0;overflow:auto;padding-top:calc(18px + env(safe-area-inset-top,0px));background:#061210;border-top:0}
.pt-end-t{margin:18px 0 4px;font:700 26px/1.15 'Space Grotesk',ui-sans-serif,system-ui,sans-serif}
.pt-end-k{margin:18px 0 8px;font:700 11px/1 'Oxanium',sans-serif;letter-spacing:.18em;color:#7dffc8}
.pt-end{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:10px}
.pt-end li{padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);display:grid;gap:6px}
.pt-end li span{font:400 15px/1.4 ui-sans-serif,system-ui}
.pt-end li button{all:unset;min-height:32px;display:flex;align-items:center;font:600 12.5px/1.3 ui-sans-serif,system-ui;color:#9fe7c8;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.pt-end-s{margin:0 0 16px;font:500 12.5px/1.4 ui-sans-serif,system-ui;color:rgba(234,255,245,.65)}
html.pt-on .vv-side,html.pt-on .lw-sheet-body,html.pt-on .ax-dossier,html.pt-on .wx-dossier,html.pt-on .poi-dossier{padding-bottom:calc(230px + env(safe-area-inset-bottom,0px))!important}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  paintShelf();
  // a reload in the middle of a thread keeps the dock
  try { const on = JSON.parse(sessionStorage.getItem('ps-thread-on')); if (on && BY[on.id] && !hubShowing()) { cur = { id: on.id, i: on.i }; ready.then(() => { paintDock(); watchT = setInterval(watch, 1200); }); } } catch {}
  window.PSThreads = { play, list: () => T.map(t => ({ id: t.id, title: t.t, stops: t.stops.length, at: (P[t.id] || {}).i || 0, done: !!(P[t.id] && P[t.id].done) })), paint: paintShelf };
})();
