/* PROJECT SIGNAL — CONNECTED FILES (plan H1).
   At the end of every record (Atlas case, Vault file, Long Watch entry, person) three doors lead sideways, each with
   the reason the two records belong together. The graph is built ahead of time (tools/index/build-graph.mjs writes
   ps-graph.js); this file only draws the cards, remembers the trail and brings Back home along it.
   Static by design: no animation. Takes over PSNav.rail, so every deck that already asks for a rail gets this one.
   Revert: remove the ps-next.js script tag from index.html (the older KEEP EXPLORING rail returns). */
(() => {
  'use strict';
  const V = '20261205p2';
  const N = window.PSNav; if (!N) return;
  let G = null, GP = null, KEY = null;
  const load = () => G ? Promise.resolve(G) : GP || (GP = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'ps-graph.js?v=' + V;
    s.onload = () => { G = window.PSGraph; KEY = new Map(G.n.map((n, i) => [n[0] + ':' + n[1], i])); res(G); };
    s.onerror = () => { GP = null; rej(); }; document.head.appendChild(s);
  }));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const I = (n, d) => window.PSI ? window.PSI(n, d, 'psi-gap') : '';
  const DECK = { atlas: ['ATLAS', 'atlas', 'map'], world: ['ATLAS · WORLD', 'atlas', 'globe'], vault: ['VAULT', 'vault', 'archive'], watch: ['LONG WATCH', 'watch', 'clock'], people: ['PEOPLE', 'people', 'eye'], fc: ['FIRST CONTACT', 'fc', 'fc'] };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---- what the reader has opened (kept on the device) and the trail of this session */
  const jget = (st, k, d) => { try { return JSON.parse(st.getItem(k)) || d; } catch { return d; } };
  const jset = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch {} };
  let seen = new Set(jget(localStorage, 'ps-seen', []));
  // opened records also go into the agent record (as r:<deck>:<id>), so clearance survives export, restore and iCloud
  const toAgent = ks => { try { const A = window.PSAgent; if (!A) return; const add = ks.filter(k => !A.state.seen['r:' + k]); if (add.length) A.update(s => { for (const k of add) s.seen['r:' + k] = 1; }); } catch {} };
  setTimeout(() => toAgent([...seen]), 1200);
  const markSeen = k => { toAgent([k]); if (seen.has(k)) return; seen.add(k); const a = [...seen]; jset(localStorage, 'ps-seen', a.length > 700 ? a.slice(-700) : a); };
  // the trail lives in sessionStorage; a copy in localStorage brings it back after the app is killed (plan H4d), for 12 hours
  const kept = jget(localStorage, 'ps-trail-keep', null);
  let trail = jget(sessionStorage, 'ps-trail', null) || (kept && Date.now() - kept.ts < 432e5 && Array.isArray(kept.trail) ? kept.trail : []);   // [{ k: 'deck:id', t: title, s: scrollTop }]
  const saveTrail = () => { if (trail.length > 60) trail = trail.slice(-60); jset(sessionStorage, 'ps-trail', trail); jset(localStorage, 'ps-trail-keep', { ts: Date.now(), trail }); };
  // H4: the last record opened (for CONTINUE), the records opened this session, and the last 30 SURPRISE ME picks
  let session = new Set(jget(sessionStorage, 'ps-session', []));
  const noteOpen = (k, t) => { jset(localStorage, 'ps-last', { k, t, ts: Date.now() }); if (session.has(k)) return false; session.add(k); jset(sessionStorage, 'ps-session', [...session]); return true; };
  let pending = null;   // { k, s, mode: 'hop' | 'return' } while a jump is in flight
  let busyUntil = 0;

  /* ---- is a record sheet showing right now? */
  const OPEN = {
    vault: () => { const v = document.querySelector('.vv-sheet'); return !!(v && v.closest('[hidden]') == null && v.isConnected); },
    watch: () => !!document.querySelector('.lw-sheet.on'),
    atlas: () => { const a = document.querySelector('.ax-dossier'); return !!(a && !a.hidden); },
    world: () => { const w = document.querySelector('.wx-dossier'); return !!(w && !w.hidden); },
    people: () => { const p = document.querySelector('.poi-dossier'); return !!(p && !p.hidden && window.PSPeopleDeck && window.PSPeopleDeck.isOpen); },
    fc: () => false
  };
  const isOpen = k => { const f = OPEN[k.split(':')[0]]; try { return !!(f && f()); } catch { return false; } };
  const scroller = el => { for (let n = el; n && n !== document.body; n = n.parentElement) { const o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 4) return n; } return null; };

  /* ---- jump to any record, including people and First Contact chapters */
  async function open(deck, id) {
    busyUntil = performance.now() + 2600;
    try { if (window.PSPeopleDeck && window.PSPeopleDeck.isOpen && deck !== 'people') { window.PSPeopleDeck.close(); await sleep(320); } } catch {}
    try { if (deck !== 'fc' && window.PSFirstContact && document.documentElement.classList.contains('fc-open')) { window.PSFirstContact.close(); await sleep(320); } } catch {}
    if (deck === 'people') { await N.go('people', id); try { await window.PSPeople.open(id, { from: 'link' }); } catch {} }
    else if (deck === 'fc') {
      await N.go('fc', id);
      const go = () => { const i = ((window.PSFirstContactData && window.PSFirstContactData.chapters) || []).findIndex(c => c.id === id); window.__fcOpen && window.__fcOpen(i >= 0 ? { ch: i + 1 } : undefined); };
      try { window.__fcLoad ? await window.__fcLoad().then(go, go) : go(); } catch {}
    }
    else await N.go(deck, id);
    busyUntil = performance.now() + 900;
  }
  function hop(from, k, mode, s) {
    if (from) { const sc = scroller(from); const tail = trail[trail.length - 1]; if (tail && sc) { tail.s = sc.scrollTop; saveTrail(); } }
    pending = { k, mode, s: s || 0 };
    const [d, ...r] = k.split(':'); const id = r.join(':');
    if (d === 'fc') { const n = G && G.n[KEY.get(k)]; if (mode === 'hop' && n) { trail.push({ k, t: n[2], s: 0 }); saveTrail(); } pending = null; }
    try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('select', {}); } catch {}
    open(d, id);
  }

  /* ---- choose what to show: best first, one reason each, nothing from the last six hops */
  function pick(i, k) {
    const e = G.e[i], recent = new Set(trail.slice(-7).map(t => t.k)); recent.add(k);
    const out = [], later = [], used = new Set();
    for (let j = 0; j < e.length; j += 2) {
      const n = G.n[e[j]], nk = n[0] + ':' + n[1]; if (recent.has(nk)) continue;
      const c = { k: nk, n, r: G.r[e[j + 1]] };
      if (used.has(c.r)) later.push(c); else { used.add(c.r); out.push(c); }
    }
    return out.concat(later).slice(0, 6);
  }
  const card = c => { const D = DECK[c.n[0]] || DECK.atlas, y = c.n[3];
    return `<button type="button" class="pn-card pn-${D[1]}" data-pn-k="${esc(c.k)}"><span class="pn-k">${I(D[2], D[1])}${D[0]}${y != null ? ' · ' + (y < 0 ? -y + ' BCE' : y) : ''}${seen.has(c.k) ? `<i class="pn-seen">${I('check', D[1])}Opened</i>` : ''}</span><b>${esc(c.n[2])}</b><small class="pn-why">${esc(c.r)}</small></button>`; };

  const pinned = k => { try { return !!window.PSAgent.state.seen['pin:' + k]; } catch { return false; } };
  async function rail(host, deck, id, before) {
    if (!host) return;
    try { await load(); } catch { return; }
    const k = deck + ':' + id, i = KEY.get(k); if (i == null) return;
    const old = host.querySelector(':scope > .pn-rail'); if (old) { if (old.dataset.k === k) return; old.remove(); }
    const top = host.closest('.vv-body') || host;   // the Vault's notes sit under the scan on a phone: the trail goes above both
    top.querySelectorAll(':scope > .pn-trail').forEach(n => n.remove());
    markSeen(k); if (deck === 'atlas' || deck === 'world') atlasCount();
    const fresh = noteOpen(k, G.n[i][2]), milestone = fresh && session.size >= 8 && session.size % 8 === 0;
    // trail: arrived by a card (push), by Back or the trail chip (cut back to it), or opened fresh (start over)
    const p = pending && pending.k === k ? pending : null; pending = null;
    const at = trail.map(t => t.k).lastIndexOf(k);
    if (p && p.mode === 'return' && at >= 0) trail = trail.slice(0, at + 1);
    else if (p && p.mode === 'hop') trail.push({ k, t: G.n[i][2], s: 0 });
    else if (at !== trail.length - 1 || at < 0) trail = [{ k, t: G.n[i][2], s: 0 }];
    saveTrail();

    const c = pick(i, k); if (!c.length) return;
    const box = document.createElement('section'); box.className = 'pn-rail pn-next'; box.dataset.k = k;
    box.innerHTML = `<h4>${I('layers', 'hub')}CONNECTED FILES<small>and why they belong together</small></h4><div class="pn-cards">${c.slice(0, 3).map(card).join('')}</div>${c.length > 3 ? `<div class="pn-cards pn-more-cards" hidden>${c.slice(3).map(card).join('')}</div><button type="button" class="pn-more" aria-expanded="false">More connections</button>` : ''}<button type="button" class="pn-pin" aria-pressed="${pinned(k)}">${pinned(k) ? 'Pinned to your board' : 'Pin to your board'}</button><button type="button" class="pn-surprise">${I('shuffle', 'hub')}Surprise me<small>a file you have not opened</small></button>${milestone ? `<p class="pn-session">You have read ${session.size} files this session. Your trail is saved on your board.</p>` : ''}`;
    box.addEventListener('click', e => {
      const pb = e.target.closest('.pn-pin'); if (pb) { e.stopPropagation(); const on = !pinned(k); try { window.PSAgent.update(s => { if (on) s.seen['pin:' + k] = Date.now(); else delete s.seen['pin:' + k]; }); } catch {} pb.setAttribute('aria-pressed', on); pb.textContent = on ? 'Pinned to your board' : 'Pin to your board'; return; }
      if (e.target.closest('.pn-surprise')) { e.stopPropagation(); surprise().then(x => { if (x) hop(box, x.k, 'hop'); }); return; }
      const m = e.target.closest('.pn-more'); if (m) { e.stopPropagation(); box.querySelector('.pn-more-cards').hidden = false; m.remove(); return; }
      const b = e.target.closest('[data-pn-k]'); if (!b) return; e.stopPropagation(); hop(box, b.dataset.pnK, 'hop');
    });
    if (before && before.parentNode === host) host.insertBefore(box, before); else host.appendChild(box);
    if (trail.length > 1) {
      const t = trail.slice(-3), chip = document.createElement('nav'); chip.className = 'pn-trail'; chip.setAttribute('aria-label', 'How you got here');
      chip.innerHTML = (trail.length > 3 ? '<span class="pn-tr-more" aria-hidden="true">…</span>' : '') + t.map((x, j) => j === t.length - 1 ? `<span class="pn-tr-now" aria-current="page">${esc(x.t)}</span>` : `<button type="button" data-pn-back="${trail.length - t.length + j}">${esc(x.t)}</button><i aria-hidden="true">›</i>`).join('');
      chip.addEventListener('click', e => { const b = e.target.closest('[data-pn-back]'); if (!b) return; e.stopPropagation(); const x = trail[+b.dataset.pnBack]; if (x) hop(null, x.k, 'return', x.s); });
      top.insertBefore(chip, top.firstChild);
    }
    if (p && p.mode === 'return' && p.s) { const put = () => { const sc = scroller(box) || scroller(host); if (sc && box.isConnected) sc.scrollTop = p.s; }; requestAnimationFrame(put); setTimeout(put, 120); setTimeout(put, 420); }
  }

  /* ---- SURPRISE ME (plan H4b): an unopened record, three times likelier when it connects to something already read; never one of the last 30 picks */
  async function surprise() {
    try { await load(); } catch { return null; }
    const last = jget(localStorage, 'ps-surprise', []), no = new Set(last); for (const t of trail.slice(-3)) no.add(t.k);
    const rec = n => n[0] === 'atlas' || n[0] === 'world' || n[0] === 'vault' || n[0] === 'watch';
    const near = new Set();
    G.n.forEach((n, i) => { if (!seen.has(n[0] + ':' + n[1])) return; const e = G.e[i]; for (let j = 0; j < e.length; j += 2) near.add(e[j]); });
    let pool = [], total = 0;
    const fill = unopenedOnly => { pool = []; total = 0; G.n.forEach((n, i) => { const k = n[0] + ':' + n[1]; if (!rec(n) || no.has(k) || (unopenedOnly && seen.has(k))) return; const w = near.has(i) ? 3 : 1; pool.push([i, w]); total += w; }); };
    fill(true); if (!pool.length) fill(false); if (!pool.length) return null;
    let r = Math.random() * total, at = pool[pool.length - 1][0]; for (const [i, w] of pool) { r -= w; if (r <= 0) { at = i; break; } }
    const n = G.n[at], k = n[0] + ':' + n[1]; last.push(k); jset(localStorage, 'ps-surprise', last.slice(-30));
    return { k, deck: n[0], id: n[1], title: n[2] };
  }
  // the hub button keeps its jump; only the choice changes
  const jumpRandom = N.random;
  N.random = async () => { const x = await surprise(); return x ? jumpRandom([x.deck, x.id, x.title]) : jumpRandom(); };

  /* ---- CONTINUE (plan H4a): one row at the top of Mission Control for someone who has been here before */
  function cont() {
    try {
      const con = document.querySelector('.bridge-console'); if (!con) return;
      const last = jget(localStorage, 'ps-last', null), TP = jget(localStorage, 'ps-threads', {});
      let th = null; if (window.PSThreads) for (const t of window.PSThreads.list()) { const p = TP[t.id] || {}; if (!t.done && t.at > 0 && t.at < t.stops && (!th || (p.t || 0) > th.ts)) th = { id: t.id, title: t.title, at: t.at, stops: t.stops, ts: p.t || 0 }; }
      let o = null;
      if (th && (!last || th.ts >= last.ts - 4000)) o = { key: 'th:' + th.id + ':' + th.at, kicker: 'CONTINUE · CASE THREAD', title: th.title, sub: `Stop ${th.at + 1} of ${th.stops}`, go: () => window.PSThreads.play(th.id) };
      else if (last && last.k) { const [d, ...r] = last.k.split(':'), D = DECK[d] || DECK.atlas; o = { key: last.k, kicker: 'CONTINUE · ' + D[0], title: last.t, sub: 'Where you left off', go: () => open(d, r.join(':')) }; }
      let el = con.querySelector(':scope > .pn-continue');
      if (!o) { if (el) el.remove(); return; }
      if (el && el.dataset.k === o.key) return;
      if (!el) { el = document.createElement('button'); el.type = 'button'; el.className = 'pn-continue'; const today = con.querySelector(':scope > .hk-today'); con.insertBefore(el, today || con.firstChild); }
      el.dataset.k = o.key; el.innerHTML = `<span><small>${esc(o.kicker)}</small><b>${esc(o.title)}</b><em>${esc(o.sub)}</em></span><i aria-hidden="true">›</i>`;
      el.onclick = () => { try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('select', {}); } catch {} o.go(); };
    } catch {}
  }

  /* ---- Back (button or edge swipe) that closes a record reached through a card returns to the one before it */
  addEventListener('popstate', () => {
    if (performance.now() < busyUntil || trail.length < 2) return;
    const tail = trail[trail.length - 1]; if (!isOpen(tail.k)) return;
    unwindSoon(tail, 460);
  }, true);   // capture: runs before the decks' own Back handlers close the record
  function unwindSoon(tail, ms) {
    setTimeout(() => {
      if (performance.now() < busyUntil || trail.length < 2 || trail[trail.length - 1] !== tail || isOpen(tail.k)) return;
      const prev = trail[trail.length - 2]; trail = trail.slice(0, -1); saveTrail();
      hop(null, prev.k, 'return', prev.s);
    }, ms);
  }

  // People dossiers: attach when one opens (people.js does not ask for a rail itself)
  const poi = () => { const d = document.querySelector('.poi-dossier'); if (!d || d.hidden) return; const slug = d.getAttribute('data-pl-self'); const have = d.querySelector(':scope > .pn-rail');
    if (!slug || (have && have.dataset.k === 'people:' + slug)) return;
    const note = d.querySelector('.poi-note');
    try { const P = window.PSPeopleData, L = P.people, me = L.find(x => x.slug === slug), same = L.filter(x => x.cat === me.cat), nx = same[(same.indexOf(me) + 1) % same.length];
      if (nx && nx !== me && !d.querySelector(':scope > .pn-step[data-for="' + slug + '"]')) { const b = step(d, { kicker: 'NEXT FILE · ' + String(P.cats[me.cat] || '').toUpperCase(), title: nx.name, sub: nx.line, go: () => window.PSPeopleDeck.open(nx.slug) }, note); if (b) b.dataset.for = slug; } } catch {}
    rail(d, 'people', slug, note); };
  // People keeps its own Back layer and swallows the event, so watch the profile itself close instead
  let poiWas = null;
  const poiGone = () => { const o = OPEN.people(), was = poiWas; poiWas = o ? document.querySelector('.poi-dossier').getAttribute('data-pl-self') : null;
    if (was && !o && performance.now() >= busyUntil && trail.length > 1) { const tail = trail[trail.length - 1]; if (tail.k === 'people:' + was) unwindSoon(tail, 380); } };
  new MutationObserver(() => { if (document.documentElement.classList.contains('poi-open')) poi(); poiGone(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'data-pl-self'] });

  const css = `.pn-next h4 small{margin-left:auto}
.pn-next .pn-card{min-height:44px}
.pn-next .pn-k{display:flex;align-items:center;gap:2px;flex-wrap:wrap}
.pn-seen{margin-left:auto;font-style:normal;letter-spacing:.12em;opacity:.7;display:inline-flex;align-items:center}
.pn-why{display:block;font-size:12.5px!important;line-height:1.35;opacity:.86!important;font-style:italic}
.pn-card.pn-people{border-color:rgba(190,170,255,.3)}.pn-card.pn-people .pn-k{color:#cdbfff}
.pn-card.pn-fc{border-color:rgba(120,200,255,.3)}.pn-card.pn-fc .pn-k{color:#a6dcff}
.pn-pin{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;min-height:44px;margin-top:6px;padding:0 4px;font:700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;opacity:.75;text-decoration:underline;text-underline-offset:4px}
.pn-pin[aria-pressed="true"]{opacity:1;text-decoration:none}
.pn-pin:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.pn-surprise{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:2px;width:100%;min-height:44px;margin-top:4px;padding:0 4px;font:700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;opacity:.85}
.pn-surprise small{margin-left:10px;font:400 12px/1.2 ui-sans-serif,system-ui;letter-spacing:0;text-transform:none;opacity:.7}
.pn-surprise:focus-visible,.pn-continue:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.pn-session{margin:10px 0 0;padding:10px 12px;border-left:2px solid rgba(255,255,255,.35);font:400 13px/1.4 ui-sans-serif,system-ui;opacity:.85}
.pn-continue{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;margin:0 0 12px;text-align:left;padding:12px 16px;border-radius:16px;border:1px solid rgba(125,255,200,.38);background:linear-gradient(120deg,rgba(10,40,30,.7),rgba(8,24,30,.7));color:#eafff6;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pn-continue span{display:grid;gap:4px;flex:1;min-width:0}
.pn-continue small{font:700 10px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.2em;color:#7dffc8}
.pn-continue b{font:700 16px/1.25 ui-sans-serif,system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pn-continue em{font:400 12.5px/1.3 ui-sans-serif,system-ui;font-style:normal;opacity:.7}
.pn-continue i{font:400 22px/1 ui-sans-serif,system-ui;font-style:normal;opacity:.6}
.pn-continue:active{background:rgba(125,255,200,.14)}
.pn-step{margin:22px 0 6px}
.pn-step-go{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;text-align:left;padding:13px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.07);color:inherit;cursor:pointer}
.pn-step-go span{display:grid;gap:5px;flex:1;min-width:0}
.pn-step-go small{font:700 10px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.2em;opacity:.75}
.pn-step-go b{font:700 16px/1.25 ui-sans-serif,system-ui}
.pn-step-go em{font:400 12.5px/1.35 ui-sans-serif,system-ui;font-style:normal;opacity:.7;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pn-step-go i{font:400 22px/1 ui-sans-serif,system-ui;font-style:normal;opacity:.6}
.pn-step+.pn-rail{margin-top:14px}
.pn-more-cards{margin-top:8px}.pn-more-cards[hidden]{display:none}
.vv-side:has(.pn-next) .vv-sec:has(.vv-links){display:none}
.vv-body>.pn-trail{grid-column:1/-1;margin:0;padding:0 14px}
.pn-more{display:block;width:100%;min-height:44px;margin-top:8px;border-radius:12px;border:1px dashed rgba(255,255,255,.22);background:none;color:inherit;font:700 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.2em;text-transform:uppercase;opacity:.85;cursor:pointer}
.pn-trail{display:flex;align-items:center;gap:6px;min-height:44px;margin:0 0 10px;padding:0 2px;overflow-x:auto;white-space:nowrap;scrollbar-width:none;font:600 12px/1 ui-sans-serif,system-ui;-webkit-overflow-scrolling:touch}
.pn-trail::-webkit-scrollbar{display:none}
.pn-trail button{flex:none;min-height:44px;max-width:38vw;overflow:hidden;text-overflow:ellipsis;padding:0 4px;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;text-decoration-color:rgba(255,255,255,.35);text-underline-offset:3px;opacity:.82;cursor:pointer}
.pn-trail i{font-style:normal;opacity:.45}.pn-tr-more{opacity:.45}
.pn-tr-now{flex:none;max-width:46vw;overflow:hidden;text-overflow:ellipsis;font-weight:700}
@media (min-width:760px){.pn-next .pn-more-cards{grid-template-columns:repeat(3,1fr)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---- one clear next step at the end of a record (plan A4): same look everywhere */
  function step(host, o, before) {
    if (!host) return; host.querySelectorAll(':scope > .pn-step').forEach(n => n.remove()); if (!o) return;
    const box = document.createElement('section'); box.className = 'pn-step';
    box.innerHTML = `<button type="button" class="pn-step-go"><span><small>${esc(o.kicker)}</small><b>${esc(o.title)}</b>${o.sub ? `<em>${esc(o.sub)}</em>` : ''}</span><i aria-hidden="true">›</i></button>`;
    box.firstChild.addEventListener('click', e => { e.stopPropagation(); try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('select', {}); } catch {} o.go(); });
    const ref = before && before.parentNode === host ? before : host.querySelector(':scope > .pn-rail');
    if (ref) host.insertBefore(box, ref); else host.appendChild(box);
    return box;
  }
  /* ---- On This Day: the record tied to today's date (data/onthisday.json, built ahead of time) */
  let OTD = null;
  const today = () => OTD || (OTD = fetch('data/onthisday.json').then(r => r.json()).then(j => { const d = new Date(); return j.days[String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')] || null; }).catch(() => { OTD = null; return null; }));

  /* ---- resume lines on the Mission Control tiles (plan A5): say where the reader stopped, land on that exact spot */
  const START5 = ['twining-1947', 'roswell-teletype-1947', 'robertson-1953', 'bluebook-end-1969', 'odni-2021'];
  let lwAt = null;
  function tiles() {
    try {
      const v = document.querySelector('#vault-launch .ps-sub'); if (v) { v.dataset.base = v.dataset.base || v.textContent; const n = START5.filter(id => seen.has('vault:' + id)).length; v.textContent = n && n < 5 ? `Start Here: ${n} of 5 read. Next up is number ${n + 1}.` : n === 5 ? 'Start Here: 5 of 5 read. 64 more files inside.' : v.dataset.base; }
      const w = document.querySelector('#lw-launch .ps-sub'); let pos = null; try { pos = localStorage.getItem('ps-lw-pos'); } catch {}
      cont();
      if (w && pos) N.load().then(ix => { const it = ix.items.find(x => x[0] === 'watch' && x[1] === pos); if (!it) return; lwAt = pos; w.textContent = `Continue: ${it[3] < 0 ? -it[3] + ' BCE' : it[3]} · ${it[2]}`; }).catch(() => {});
    } catch {}
  }
  document.addEventListener('click', e => { // the Long Watch tile lands on the record the reader stopped at
    const b = e.target.closest && e.target.closest('#lw-launch'); if (!b || !lwAt || !e.isTrusted) return;   // only a real tap: other decks open the Long Watch by script and expect the river
    e.preventDefault(); e.stopImmediatePropagation(); open('watch', lwAt);
  }, true);
  const tilesSoon = () => setTimeout(tiles, 500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tilesSoon); else tilesSoon();
  for (const ev of ['popstate', 'pageshow', 'lw:closed', 'ps:day']) addEventListener(ev, tilesSoon);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tilesSoon(); });

  // CASE THREADS (plan H2) load after Mission Control has settled: the data, then the shelf and dock
  const lazy = src => new Promise((res, rej) => { const el = document.createElement('script'); el.src = src + '?v=' + V; el.onload = res; el.onerror = rej; document.head.appendChild(el); });
  let threadsAsked = false; // both timers below can fire before the files arrive: ask once
  const threads = () => { if (threadsAsked || window.PSThreads || !document.querySelector('.bridge-console')) return; threadsAsked = true; (window.requestIdleCallback || setTimeout)(() => lazy('threads-data.js').then(() => lazy('threads.js')).then(() => { setTimeout(cont, 60); setTimeout(() => { try { window.PSHooked && window.PSHooked.shelves().catch(() => {}); } catch {} }, 400); /* shelves: P2 */ }).catch(() => { threadsAsked = false; }), { timeout: 2500 }); };
  if (document.getElementById('power-gate')) addEventListener('pg:done', () => setTimeout(threads, 700), { once: true }); else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(threads, 700)); else setTimeout(threads, 700);
  setTimeout(threads, 4500);   // returning visitors skip the gate before this file runs

  // A6: a plain "cases opened" counter in the Atlas header
  function atlasCount() {
    const sm = document.querySelector('#atlas-shell .atlas-brand small'); if (!sm || !G) return;
    const all = G.n.filter(n => n[0] === 'atlas' || n[0] === 'world'), got = all.filter(n => seen.has(n[0] + ':' + n[1])).length;
    let c = sm.querySelector('.pn-count'); if (!c) { c = document.createElement('span'); c.className = 'pn-count'; sm.appendChild(c); }
    c.textContent = got ? ` // ${got} OF ${all.length} OPENED` : '';
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#atlas-launch')) setTimeout(() => load().then(atlasCount).catch(() => {}), 900); });

  N.rail = rail;
  window.PSNext = { rail, open, load, step, today, tiles, surprise, cont, seen: k => seen.has(k), get trail() { return trail.map(t => t.k); }, neighbours: async (deck, id) => { await load(); const k = deck + ':' + id, i = KEY.get(k); return i == null ? [] : pick(i, k).map(c => ({ deck: c.n[0], id: c.n[1], title: c.n[2], reason: c.r })); } };
})();
