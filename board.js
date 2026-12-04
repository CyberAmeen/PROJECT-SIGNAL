/* PROJECT SIGNAL — EVIDENCE BOARD (lazy; plan H3). Everything you have opened, in four static views: a timeline, a map,
 * the Vault drawers and the People files. Pinned records (your own reading list) come first, then five unopened records
 * that connect to what you have read (through the Connected Files graph). The timeline and the map are one canvas each,
 * drawn once per open and on resize; a single click listener per canvas finds the nearest dot. Nothing animates.
 * Revert: remove this file, board-data.js, the YOUR BOARD rows (agent.js, agent-file.js) and the pin button (ps-next.js). */
(() => {
  'use strict';
  const G = window.PSGraph, B = window.PSBoardData, A = window.PSAgent;
  if (!G || !B || !A) return;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const KEYS = G.n.map(n => n[0] + ':' + n[1]), IDX = new Map(KEYS.map((k, i) => [k, i]));
  const WHERE = { atlas: 'Encounter Atlas', world: 'Encounter Atlas', vault: 'The Vault', watch: 'The Long Watch', people: 'Persons of Interest', fc: 'First Contact' };
  const yearText = y => y == null ? '' : y < 0 ? -y + ' BCE' : String(y);
  const seen = () => A.state.seen || {};
  const has = k => !!seen()['r:' + k] || !!(window.PSNext && window.PSNext.seen(k));
  const pins = () => Object.keys(seen()).filter(k => k.startsWith('pin:') && seen()[k]).sort((a, b) => seen()[b] - seen()[a]).map(k => k.slice(4)).filter(k => IDX.has(k));
  const REC = KEYS.map((k, i) => i).filter(i => G.n[i][0] !== 'fc'); // the board counts records, not First Contact chapters

  /* five unopened records that the opened ones point at most often */
  function suggestions() {
    const score = new Map();
    for (const i of REC) { if (!has(KEYS[i])) continue; const row = G.e[i]; for (let j = 0; j < row.length; j += 2) { const t = row[j]; if (G.n[t][0] === 'fc' || has(KEYS[t])) continue; const s = score.get(t) || { n: 0, r: row[j + 1], from: i }; s.n++; score.set(t, s); } }
    const out = [...score.entries()].sort((a, b) => b[1].n - a[1].n || a[0] - b[0]), picked = [], decks = {};
    for (const [t, s] of out) { const d = G.n[t][0]; if ((decks[d] || 0) >= 2) continue; decks[d] = (decks[d] || 0) + 1; picked.push([t, s]); if (picked.length === 5) break; }
    return picked;
  }

  /* timeline scale: antiquity is compressed, the modern era gets most of the strip */
  const NOW = new Date().getFullYear(), SEG = [[-8000, 0], [0, .1], [1500, .2], [1900, .34], [1947, .46], [1970, .7], [2000, .85], [NOW + 1, 1]];
  const tx = y => { for (let i = 1; i < SEG.length; i++) if (y <= SEG[i][0] || i === SEG.length - 1) { const [y0, p0] = SEG[i - 1], [y1, p1] = SEG[i]; return p0 + (p1 - p0) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))); } return 1; };
  const TW = 1500, TH = 168;

  let el = null, lastFocus = null, clT = 0, dots = { tl: [], map: [] };
  function build() {
    el = document.createElement('div'); el.className = 'hk-modal bd-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'bd-h'); el.hidden = true;
    el.innerHTML = `<div class="hk-scrim" data-x></div><section class="hk-sheet bd-sheet"><header class="hk-head"><div><span class="hk-kick">EVIDENCE BOARD</span><h2 id="bd-h">Your board</h2></div><button class="hk-x" type="button" data-x aria-label="Close">${window.PSI ? PSI('close', 'agent') : 'Close'}</button></header><div class="hk-scroll bd-body"></div></section>`;
    document.body.appendChild(el);
    el.addEventListener('click', onClick);
    document.addEventListener('keydown', e => { if (el && !el.hidden && e.key === 'Escape') { e.preventDefault(); close(); } });
    let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (el && !el.hidden) draw(); }, 200); });
  }
  const row = (i, sub) => `<button type="button" class="bd-row${has(KEYS[i]) ? ' is-open' : ''}" data-open="${i}"><span><small>${esc(WHERE[G.n[i][0]])}${G.n[i][3] != null ? ' · ' + yearText(G.n[i][3]) : ''}</small><b>${esc(G.n[i][2])}</b>${sub ? `<em>${esc(sub)}</em>` : ''}</span><i aria-hidden="true">›</i></button>`;
  function render() {
    const opened = REC.filter(i => has(KEYS[i])), pin = pins().map(k => IDX.get(k)), sug = suggestions();
    const files = REC.filter(i => G.n[i][0] === 'vault'), people = REC.filter(i => G.n[i][0] === 'people'), reg = (window.PSPeopleReg && window.PSPeopleReg.people) || [];
    const drawers = B.drawers.map(([id, label]) => { const l = files.filter(i => B.dr[KEYS[i]] === id); return { label, n: l.filter(i => has(KEYS[i])).length, of: l.length }; }).filter(d => d.of);
    const fRead = files.filter(i => has(KEYS[i])).length;
    el.querySelector('.bd-body').innerHTML = `
      <p class="bd-lead">You have opened <b>${opened.length}</b> of ${REC.length} files.</p>
      ${pin.length ? `<section id="bd-pins"><h3>Pinned <em>your reading list</em></h3><div class="bd-rows">${pin.map(i => row(i)).join('')}</div></section>` : ''}
      ${sug.length ? `<section id="bd-next"><h3>Unopened, and connected to what you have read</h3><div class="bd-rows">${sug.map(([t, s]) => row(t, G.r[s.r] + ' · from ' + G.n[s.from][2])).join('')}</div></section>` : `<section id="bd-next"><h3>Nothing opened yet</h3><p class="bd-fine">Open any case, file, entry or profile and it lights up here. Tap a faint dot below to start anywhere.</p></section>`}
      <section id="bd-timeline"><h3>Timeline <em>8000 BCE to today · swipe sideways</em></h3><div class="bd-strip" tabindex="0" aria-label="Timeline of every record. Opened records are lit."><canvas class="bd-tl" width="10" height="10"></canvas></div><div class="bd-pick" data-for="tl"></div></section>
      <section id="bd-map"><h3>Map <em>where the opened records are</em></h3><canvas class="bd-mp" width="10" height="10" role="img" aria-label="World map. Opened records are lit."></canvas><div class="bd-pick" data-for="map"></div></section>
      <section id="bd-files"><h3>Files <em>${fRead} of ${files.length} read</em></h3><div class="bd-bars">${drawers.map(d => `<div class="bd-bar"><span>${esc(d.label)}</span><b>${d.n} / ${d.of}</b><i><u style="width:${Math.round(d.n / d.of * 100)}%"></u></i></div>`).join('')}</div></section>
      <section id="bd-people"><h3>People <em>${people.filter(i => has(KEYS[i])).length} of ${people.length} opened</em></h3><div class="bd-people">${people.map(i => { const r = reg.find(p => p.s === G.n[i][1]); return `<button type="button" class="${has(KEYS[i]) ? 'is-open' : ''}" data-open="${i}" aria-label="${esc(G.n[i][2])}${has(KEYS[i]) ? ', opened' : ', not opened'}"><i aria-hidden="true">${esc(r ? r.i : G.n[i][2].slice(0, 2).toUpperCase())}</i><span>${esc(G.n[i][2])}</span></button>`; }).join('')}</div></section>
      <p class="bd-fine">This is your own reading record. It stays in your Agent File and moves with it.</p>`;
    draw();
    // the strip opens on the modern era, where most of the record is
    const strip = el.querySelector('.bd-strip'); strip.scrollLeft = TW * tx(1940) - 20;
  }
  const C = { on: '#7dffc8', off: 'rgba(214,236,244,.26)', pin: '#78e8ff', line: 'rgba(160,255,210,.22)', text: 'rgba(214,236,244,.7)' };
  function canvas(cv, w, h) { const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c; }
  function dot(c, x, y, on, pinned) { c.beginPath(); c.arc(x, y, on ? 4 : 3, 0, 6.2832); c.fillStyle = on ? C.on : C.off; c.fill(); if (pinned) { c.beginPath(); c.arc(x, y, 7, 0, 6.2832); c.strokeStyle = C.pin; c.lineWidth = 1.5; c.stroke(); } }
  function draw() {
    const pinned = new Set(pins());
    /* timeline */
    const tl = el.querySelector('.bd-tl'), c = canvas(tl, TW, TH), base = TH - 30; dots.tl = [];
    c.strokeStyle = C.line; c.lineWidth = 1; c.beginPath(); c.moveTo(0, base + .5); c.lineTo(TW, base + .5); c.stroke();
    c.font = '600 11px Oxanium, ui-monospace, monospace'; c.fillStyle = C.text; c.textBaseline = 'top';
    for (const y of [-8000, -1000, 0, 1000, 1500, 1800, 1900, 1947, 1960, 1970, 1980, 1990, 2000, 2010, 2020]) { const x = Math.round(TW * tx(y)) + .5; c.beginPath(); c.moveTo(x, base - 4); c.lineTo(x, base + 5); c.stroke(); c.textAlign = y === -8000 ? 'left' : 'center'; c.fillText(yearText(y), y === -8000 ? 2 : x, base + 10); }
    const col = new Map(); // stack dots that share a column
    const list = REC.filter(i => G.n[i][3] != null).sort((a, b) => G.n[a][3] - G.n[b][3] || a - b);
    for (const pass of [0, 1]) for (const i of list) { const on = has(KEYS[i]); if ((pass === 1) !== on) continue;
      const x0 = 8 + (TW - 16) * tx(G.n[i][3] + .5), cx = Math.round(x0 / 9), n = col.get(cx) || 0; col.set(cx, n + 1);
      const x = cx * 9, y = base - 12 - (n % 12) * 10; dot(c, x, y, on, pinned.has(KEYS[i])); dots.tl.push([x, y, i]); }
    /* map: equirectangular, land outline from Natural Earth (already in the app for the Atlas globe) */
    const mp = el.querySelector('.bd-mp'), w = Math.max(280, Math.round(mp.parentNode.clientWidth)), h = Math.round(w * .5), m = canvas(mp, w, h); dots.map = [];
    const px = (lon, lat) => [(lon + 180) / 360 * w, (84 - lat) / 144 * h]; // 84 N to 60 S
    try { m.strokeStyle = 'rgba(160,255,210,.3)'; m.lineWidth = .8; m.beginPath(); for (const ring of window.PSGeo.land()) { let prev = null; for (let j = 0; j < ring.length; j += 2) { const [x, y] = px(ring[j], ring[j + 1]); if (prev == null || Math.abs(ring[j] - prev) > 180) m.moveTo(x, y); else m.lineTo(x, y); prev = ring[j]; } } m.stroke(); } catch {}
    const placed = REC.filter(i => B.ll[KEYS[i]]);
    for (const pass of [0, 1]) for (const i of placed) { const on = has(KEYS[i]); if ((pass === 1) !== on) continue; const [x, y] = px(...B.ll[KEYS[i]]); dot(m, x, y, on, pinned.has(KEYS[i])); dots.map.push([x, y, i]); }
  }
  function nearest(list, x, y) { let best = null, bd = 22 * 22; for (const d of list) { const q = (d[0] - x) ** 2 + (d[1] - y) ** 2; if (q < bd || (q === bd && best && has(KEYS[d[2]]))) { bd = q; best = d; } } return best; }
  function onClick(e) {
    const t = e.target;
    if (t.closest('[data-x]')) return close();
    const cv = t.closest('canvas'); if (cv) { const r = cv.getBoundingClientRect(), which = cv.classList.contains('bd-tl') ? 'tl' : 'map', d = nearest(dots[which], e.clientX - r.left, e.clientY - r.top), box = el.querySelector(`.bd-pick[data-for="${which}"]`); box.innerHTML = d ? row(d[2], has(KEYS[d[2]]) ? 'Opened' : 'Not opened yet') : ''; return; }
    const o = t.closest('[data-open]'); if (o) { const [deck, id] = G.n[+o.dataset.open]; close(); setTimeout(() => { if (window.PSNext) window.PSNext.open(deck, id); }, RM() ? 0 : 280); }
  }
  function open(view) {
    if (!el) build(); clearTimeout(clT); lastFocus = document.activeElement; el.hidden = false; document.documentElement.classList.add('hk-lock');
    requestAnimationFrame(() => el.classList.add('in')); render();
    if (view) { const s = el.querySelector('#bd-' + view); s && s.scrollIntoView({ block: 'start' }); } else el.querySelector('.bd-body').scrollTop = 0;
    setTimeout(() => el.querySelector('.hk-x').focus({ preventScroll: true }), 60);
  }
  function close() { if (!el || el.hidden) return; el.classList.remove('in'); clT = setTimeout(() => { el.hidden = true; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }, RM() ? 0 : 260); }
  window.PSBoard = { open, close, _dots: () => dots, _suggest: () => suggestions().map(([t]) => KEYS[t]) };
})();
