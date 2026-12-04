/* PROJECT SIGNAL — PERSONS OF INTEREST deck (lazy; loaded by people-link.js on first use).
   A wall of intelligence files: filter by category, search by name, open a dossier. One hero moment: the file you
   tap grows into the dossier. Everything else is calm. Photos appear only when a file exists in assets/people/ AND
   its credit (author, licence, source) is filled in assets/people/CREDITS.json; otherwise a dossier insignia is shown. */
(() => {
  'use strict';
  const D = window.PSPeopleData, PL = window.PSPeople; if (!D || !PL) return;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const BY = Object.fromEntries(D.people.map(p => [p.slug, p]));
  const REGP = Object.fromEntries(PL.reg.people.map(p => [p.s, p]));
  const NUM = Object.fromEntries(D.people.map((p, i) => [p.slug, 'POI-' + String(i + 1).padStart(2, '0')]));
  const CAT_K = { military: '#7fd6ff', insider: '#e9eef2', science: '#7dffc8', politics: '#c4b5ff', witness: '#ffb38a', disputed: '#ff8f8f' };
  const TAB = { military: 'Military', insider: 'Insider', science: 'Science', politics: 'Politics', witness: 'Witness', disputed: 'Disputed' };
  const DECK = { atlas: 'Atlas', watch: 'Long Watch', vault: 'Vault', fc: 'First Contact', intel: 'Intel' };
  let el, wall, dossier, search, chips, cat = 'all', q = '', credits = {}, mentions = null, liveIntel = null, cur = null, lastFocus = null, opened = false;

  /* ------------------------------------------------------------ data that arrives after first paint */
  const fetchJSON = (u, ms = 5000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, { signal: c.signal, cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null).finally(() => clearTimeout(t)); };
  const credP = fetchJSON('assets/people/CREDITS.json').then(arr => { for (const c of Array.isArray(arr) ? arr : []) if (c && c.slug && c.author && c.license && /^https?:\/\//.test(c.source || '')) credits[c.slug] = c; return credits; });
  const mentP = fetchJSON('data/people-mentions.json').then(j => (mentions = (j && j.m) || {}));
  const SENTINEL = /[?&]sentinel=staging\b/.test(location.search) ? 'https://project-signal-sentinel-staging.aminhersi10.workers.dev' : 'https://project-signal-sentinel.aminhersi10.workers.dev';
  let intelP = null;
  const intelToday = () => intelP || (intelP = fetchJSON(SENTINEL + '/intel', 6000).then(s => (liveIntel = (s && Array.isArray(s.stories)) ? s.stories.filter(x => x && x.title && /^https:\/\//.test(x.url || '')) : [])));
  const aliasRx = p => { const list = [...new Set([p.name, ...p.aliases])].sort((a, b) => b.length - a.length).map(a => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); try { return new RegExp('(?<![\\p{L}\\p{N}])(' + list.join('|') + ')(?![\\p{L}\\p{N}])', 'u'); } catch { return null; } };

  /* ------------------------------------------------------------ the insignia (no portraits are ever drawn) */
  function insignia(p, big) {
    const k = CAT_K[p.cat] || '#ff9db0', ini = esc(REGP[p.slug] ? REGP[p.slug].i : p.name[0]);
    return `<svg class="poi-ins${big ? ' big' : ''}" viewBox="0 0 120 120" aria-hidden="true" style="--ck:${k}">
      <path class="o" d="M36 6h48l30 30v48l-30 30H36L6 84V36z"/><path class="i" d="M40 16h40l24 24v40l-24 24H40L16 80V40z"/>
      <circle class="r" cx="60" cy="60" r="34"/><path class="t" d="M60 18v8M60 94v8M18 60h8M94 60h8"/>
      <text x="60" y="61" text-anchor="middle" dominant-baseline="middle">${ini}</text></svg>`;
  }
  function photo(p, big) {
    const c = credits[p.slug];
    const ins = insignia(p, big);
    if (!c) return ins;
    // webp first, then jpg; if neither exists the insignia stays
    return `${ins}<img class="poi-img" alt="" decoding="async" loading="lazy" src="assets/people/${esc(p.slug)}.webp" data-alt-src="assets/people/${esc(p.slug)}.jpg">`;
  }
  const fixImg = root => root.querySelectorAll('img.poi-img').forEach(img => {
    img.addEventListener('load', () => img.classList.add('on'), { once: true });
    img.addEventListener('error', function f() { if (img.dataset.altSrc) { const s = img.dataset.altSrc; delete img.dataset.altSrc; img.src = s; } else { img.removeEventListener('error', f); img.remove(); } });
  });

  /* ------------------------------------------------------------ gallery */
  function card(p) {
    const b = D.badges[p.badge] || ['', ''];
    return `<button type="button" class="poi-card poi-c-${esc(p.cat)}" data-slug="${esc(p.slug)}" style="--ck:${CAT_K[p.cat]}" aria-label="${esc(p.name)}, ${esc(p.role)}. ${esc(b[0])}. Open dossier">
      <span class="poi-tab">${esc(TAB[p.cat] || D.cats[p.cat])}</span>
      <span class="poi-file">${esc(NUM[p.slug])}</span>
      <span class="poi-face">${photo(p)}</span>
      <span class="poi-name">${esc(p.name)}</span>
      <span class="poi-role">${esc(p.role)}</span>
      <span class="poi-foot"><span class="poi-era">${esc(p.era)}</span><span class="poi-badge poi-b-${esc(p.badge)}">${esc(b[0])}</span></span>
    </button>`;
  }
  function renderWall() {
    const qq = q.trim().toLowerCase();
    const list = D.people.filter(p => (cat === 'all' || p.cat === cat) && (!qq || [p.name, ...p.aliases].some(s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(qq.normalize("NFD").replace(/[\u0300-\u036f]/g, "")))));
    wall.innerHTML = list.length ? list.map(card).join('') : `<p class="poi-empty">No one on file matches “${esc(q)}”.</p>`;
    fixImg(wall);
    el.querySelector('.poi-count').textContent = list.length + ' of ' + D.people.length + ' on file';
  }

  function build() {
    el = document.createElement('div'); el.className = 'poi'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'poi-h');
    const cats = Object.entries(D.cats);
    el.innerHTML = `<div class="poi-bg" aria-hidden="true"></div>
      <div class="poi-scroll">
        <div class="poi-head">
          <button type="button" class="poi-x" aria-label="Close Persons of Interest"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
          <div class="poi-kick">PEOPLE DECK · <span class="poi-count"></span></div>
          <h2 id="poi-h">Persons of Interest</h2>
          <p class="poi-lede">The people at the centre of the UFO story. Each file separates what they <b>claim</b>, what is <b>verified</b>, and what <b>critics</b> say.</p>
        </div>
        <div class="poi-tools">
          <label class="poi-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg><input type="search" placeholder="Search by name" aria-label="Search persons of interest by name" autocomplete="off" spellcheck="false"></label>
          <div class="poi-chips" role="group" aria-label="Filter by category">
            <button type="button" class="on" data-cat="all" aria-pressed="true">All</button>${cats.map(([k, v]) => `<button type="button" data-cat="${k}" aria-pressed="false" style="--ck:${CAT_K[k]}">${esc(v)}</button>`).join('')}
          </div>
        </div>
        <div class="poi-wall" role="list"></div>
        <p class="poi-note">Public roles only. Photos appear only when a licensed, credited image is on file. Statuses describe the evidence for each person’s claims, not their character.</p>
      </div>
      <article class="poi-dossier" hidden tabindex="-1" aria-labelledby="poi-d-name"></article>`;
    document.body.appendChild(el);
    wall = el.querySelector('.poi-wall'); dossier = el.querySelector('.poi-dossier'); search = el.querySelector('input'); chips = el.querySelector('.poi-chips');
    el.querySelector('.poi-x').addEventListener('click', () => close());
    chips.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; chips.querySelectorAll('button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); renderWall(); });
    search.addEventListener('input', () => { q = search.value; renderWall(); });
    wall.addEventListener('click', e => { const c = e.target.closest('.poi-card'); if (c) openDossier(c.dataset.slug, { fromCard: c, push: true }); });
    dossier.addEventListener('click', onDossierClick);
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); history.back(); } });
    renderWall();
    credP.then(() => { renderWall(); if (cur) paintPhoto(); });
  }

  /* ------------------------------------------------------------ dossier */
  const fmtDate = s => { const m = String(s).match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/); if (!m) return esc(s); const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return (m[3] ? +m[3] + ' ' : '') + (m[2] ? M[+m[2] - 1] + ' ' : '') + m[1]; };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  function relatedHTML(p) {
    const L = p.links || {}, items = [];
    const idx = window.PSIndex;
    const title = (deck, id) => { if (deck === 'atlas') { const a = (window.__atlas && window.__atlas.archive || []).find(x => x.id === id); return a ? a.title : id.toUpperCase(); } if (idx && idx.items) { const it = idx.items.find(x => x.d === deck && x.id === id); if (it) return it.t; } return null; };
    for (const id of L.atlas || []) items.push(['atlas', id, title('atlas', id)]);
    for (const id of L.watch || []) items.push(['watch', id, title('watch', id)]);
    for (const id of L.vault || []) items.push(['vault', id, title('vault', id)]);
    if (!items.length) return '';
    return `<section class="poi-sec"><h3>Related files</h3><div class="poi-rel">${items.map(([d, id, t]) => `<button type="button" class="poi-go poi-go-${d}" data-go="${d}" data-id="${esc(id)}"><small>${esc(DECK[d])}</small><span>${esc(t || id.replace(/-/g, ' '))}</span></button>`).join('')}</div></section>`;
  }
  function mentionsHTML(p) {
    if (!mentions) return '<div class="poi-ment" data-wait="1">Checking the archive…</div>';
    const seen = new Set(), list = (mentions[p.slug] || []).filter(m => { const k = m.d + '|' + (m.d === 'intel' ? m.t.toLowerCase() : m.id); if (seen.has(k)) return false; seen.add(k); return true; });
    const rx = aliasRx(p), live = (liveIntel || []).filter(s => rx && rx.test(s.title + ' ' + (s.description || ''))).slice(0, 4);
    if (!list.length && !live.length) return '<div class="poi-ment"><p class="poi-dim">Not yet named elsewhere on the site.</p></div>';
    const row = m => m.d === 'intel'
      ? `<li><a href="${esc(m.id)}" target="_blank" rel="noopener noreferrer"><small>Intel${m.o ? ' · ' + esc(m.o.split(' · ')[0]) : ''}</small><span>${esc(m.t)}</span></a></li>`
      : `<li><button type="button" class="poi-go" data-go="${esc(m.d)}" data-id="${esc(m.id)}"><small>${esc(DECK[m.d] || m.d)}</small><span>${esc(m.t)}</span></button></li>`;
    return `<div class="poi-ment">${live.length ? `<h4>In today’s Intel</h4><ul>${live.map(s => row({ d: 'intel', id: s.url, t: s.title, o: s.source })).join('')}</ul>` : ''}${list.length ? `<h4>Across the site</h4><ul>${list.slice(0, 14).map(row).join('')}</ul>${list.length > 14 ? `<p class="poi-dim">and ${list.length - 14} more</p>` : ''}` : ''}</div>`;
  }
  function paintPhoto() {
    if (!cur) return; const f = dossier.querySelector('.poi-d-face'), c = credits[cur.slug]; if (!f) return;
    f.innerHTML = photo(cur, true); fixImg(f);
    const cr = dossier.querySelector('.poi-credit');
    if (cr) cr.innerHTML = c ? `Photo: ${esc(c.author)} · ${esc(c.license)} · <a href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">source</a>` : '';
  }
  function dossierHTML(p) {
    const b = D.badges[p.badge] || ['', ''];
    const src = (p.sources || []).slice().sort((a, b) => (b.p || 0) - (a.p || 0));
    const list = (arr, cls) => `<ul class="${cls}">${(arr || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `<div class="poi-d-bar">
        <button type="button" class="poi-back" aria-label="Back to all files"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>All files</span></button>
        <button type="button" class="ps-share-btn poi-share" data-ps-share="people/${esc(p.slug)}" data-title="${esc(p.name)} · Persons of Interest"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"/></svg>Share</button>
      </div>
      <div class="poi-d-head" style="--ck:${CAT_K[p.cat]}">
        <div class="poi-d-face">${photo(p, true)}</div>
        <div class="poi-d-id">
          <div class="poi-d-k">${esc(NUM[p.slug])} · ${esc(D.cats[p.cat])}</div>
          <h2 id="poi-d-name">${esc(p.name)}</h2>
          <div class="poi-d-role">${esc(p.role)}</div>
          <div class="poi-d-era">${esc(p.era)}</div>
          <div class="poi-d-badge poi-b-${esc(p.badge)}" title="${esc(b[1])}"><b>${esc(b[0])}</b><span>${esc(b[1])}</span></div>
        </div>
        <div class="poi-credit"></div>
      </div>
      <p class="poi-d-line">${esc(p.line)}</p>
      <section class="poi-sec"><h3>The story</h3>${p.story.map(t => `<p>${esc(t)}</p>`).join('')}</section>
      <section class="poi-sec"><h3>Key moments</h3><ol class="poi-tl">${p.timeline.map(([d, t]) => `<li><time>${fmtDate(d)}</time><span>${esc(t)}</span></li>`).join('')}</ol></section>
      <section class="poi-sec poi-cvc"><h3>Claim · Verified · Critics</h3>
        <div class="poi-cols">
          <div class="poi-col poi-claim"><h4>What they claim</h4>${list(p.claims, '')}</div>
          <div class="poi-col poi-ver"><h4>What is verified</h4>${list(p.verified, '')}</div>
          <div class="poi-col poi-crit"><h4>What critics say</h4>${list(p.critics, '')}</div>
        </div>
      </section>
      ${p.quote ? `<figure class="poi-q"><blockquote>“${esc(p.quote.q.replace(/^[“"]|[”"]$/g, ''))}”</blockquote><figcaption>${esc(p.name === 'J. Allen Hynek' ? 'Edward Ruppelt on Hynek' : p.name)} · ${esc(p.quote.when)} · <a href="${esc(p.quote.src)}" target="_blank" rel="noopener noreferrer">${esc(host(p.quote.src))}</a></figcaption></figure>` : ''}
      ${relatedHTML(p)}
      <section class="poi-sec"><h3>Mentioned in</h3><div class="poi-ment-host">${mentionsHTML(p)}</div></section>
      <section class="poi-sec"><h3>Sources</h3><ol class="poi-src">${src.map(s => `<li${s.p ? ' class="pri"' : ''}><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>${s.p ? '<small>Primary</small>' : ''}</li>`).join('')}</ol></section>
      <p class="poi-note">Public role only. This file reports what is on the record; inclusion does not endorse any claim.</p>`;
  }
  function openDossier(slug, o = {}) {
    const p = BY[slug]; if (!p) return;
    cur = p; lastFocus = o.fromCard || document.activeElement;
    dossier.setAttribute('data-pl-self', p.slug);
    dossier.innerHTML = dossierHTML(p); fixImg(dossier); paintPhoto();
    dossier.hidden = false; el.classList.add('d-open'); dossier.scrollTop = 0;
    if (o.push) PL.layer.push({ slug: p.slug }); else PL.layer.replace({ slug: p.slug });
    // the hero moment: the file grows into the dossier
    const from = o.fromCard && o.fromCard.getBoundingClientRect();
    if (from && !RM() && dossier.animate) {
      const to = dossier.getBoundingClientRect(), sx = from.width / to.width, sy = from.height / to.height;
      dossier.animate([{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${sx},${sy})`, opacity: .35, borderRadius: '18px' }, { transformOrigin: '0 0', transform: 'none', opacity: 1, borderRadius: '0px' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      dossier.querySelectorAll('.poi-d-id > *, .poi-sec, .poi-d-line, .poi-q').forEach((n, i) => n.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 220 + Math.min(i, 8) * 40, easing: 'ease-out', fill: 'backwards' }));
    } else if (!RM() && dossier.animate) dossier.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    dossier.focus({ preventScroll: true });
    if (!mentions) mentP.then(() => { if (cur === p) dossier.querySelector('.poi-ment-host').innerHTML = mentionsHTML(p); });
    intelToday().then(() => { if (cur === p) dossier.querySelector('.poi-ment-host').innerHTML = mentionsHTML(p); });
    try { window.SignalAudio && window.SignalAudio.ui && window.SignalAudio.ui('open', {}); } catch {}
  }
  function closeDossier() {
    if (!dossier || dossier.hidden) return;
    dossier.hidden = true; el.classList.remove('d-open'); const s = cur && cur.slug; cur = null;
    const c = s && wall.querySelector(`.poi-card[data-slug="${s}"]`); (c || el.querySelector('.poi-x')).focus({ preventScroll: true });
  }
  function onDossierClick(e) {
    if (e.target.closest('.poi-back')) { history.back(); return; }
    const g = e.target.closest('[data-go]'); if (!g) return;
    const deck = g.dataset.go, id = g.dataset.id;
    leaveTo(deck, id);
  }
  // jump to a record in another deck: close the profile first (quietly), then let PSNav land on it
  function leaveTo(deck, id) {
    const n = PL.layer.depth; hide(); if (n > 0) { PL.layer.onDepth = null; try { history.go(-n); } catch {} }
    setTimeout(() => {
      PL.layer.onDepth = onDepth;
      try {
        if (deck === 'fc') {
          const go = () => { const i = ((window.PSFirstContactData && window.PSFirstContactData.chapters) || []).findIndex(c => c.id === id); window.__fcOpen && window.__fcOpen(i >= 0 ? { ch: i + 1 } : undefined); };
          window.__fcLoad ? window.__fcLoad().then(go, go) : go();
        }
        else window.PSNav && window.PSNav.go(deck, id);
      } catch {}
    }, 360);
  }

  /* ------------------------------------------------------------ open / close */
  function show() {
    if (!el) build();
    if (opened) return; opened = true;
    lastFocus = lastFocus || document.activeElement;
    el.hidden = false; document.documentElement.classList.add('poi-open');
    requestAnimationFrame(() => el.classList.add('on'));
    try { window.PSAnomalies && window.PSAnomalies.visit && window.PSAnomalies.visit('poi'); } catch {}
  }
  function hide() {
    if (!el || !opened) return; opened = false;
    el.classList.remove('on', 'd-open'); dossier.hidden = true; cur = null;
    document.documentElement.classList.remove('poi-open');
    setTimeout(() => { if (!opened) el.hidden = true; }, RM() ? 0 : 260);
    const f = lastFocus; lastFocus = null; if (f && f.isConnected) f.focus({ preventScroll: true });
  }
  function onDepth(depth, was, view) {
    if (depth <= 0) { hide(); return; }
    // one level down: back to the previous dossier, or from a dossier back to the wall
    if (view && view.slug) { if (!cur || cur.slug !== view.slug) openDossier(view.slug, {}); }
    else if (cur) closeDossier();
  }
  function open(slug, opts = {}) {
    PL.layer.onDepth = onDepth;
    const already = opened;
    show();
    if (!already) PL.layer.push(slug && opts.from === 'link' ? { slug } : null);
    if (slug) openDossier(slug, { push: already, fromCard: null });
    else { closeDossier(); setTimeout(() => search && innerWidth > 900 && search.focus({ preventScroll: true }), 300); }
  }
  function close() { const n = PL.layer.depth; if (n > 0) { try { history.go(-n); } catch { hide(); } } else hide(); }
  window.PSPeopleDeck = { open, close, get isOpen() { return opened; } };
})();
