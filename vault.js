/* PROJECT SIGNAL — THE VAULT (lazy). Blast-door entrance → archive of drawers → document viewer → Disclosure Arc.
 * Every file is a real government document; scans are hosted only when public domain / openly licensed. */
(() => {
  'use strict';
  const D = window.PSVaultData; if (!D) return;
  const DOCS = D.docs, BY = Object.fromEntries(DOCS.map(d => [d.id, d]));
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const agentId = () => (window.PSAgent ? window.PSAgent.id : 'AGENT');
  const solvedDocs = () => { const A = window.PSAgent; if (!A) return {}; const out = {}; for (const v of Object.values(A.state.docs || {})) { const d = DOCS.find(x => x.decrypt && x.decrypt.includes(v.n)); if (d) out[d.id] = (out[d.id] || []).concat(v.n); } return out; };
  const STATUS = { record: 'OFFICIAL RECORD', explained: 'EXPLAINED', unresolved: 'UNRESOLVED', contested: 'CONTESTED', claim: 'UNVERIFIED CLAIM' };
  const MOTIF = Object.fromEntries(((window.__PSMotifData && window.__PSMotifData.taxonomy) || []).map(t => [t.id, t.label]));

  /* ---------------------------------------------------------------- audio (fails silent) */
  const SA = () => { const s = window.SignalAudio; return s && s.live && s.live() ? s : null; };
  const PN = () => window.PSNative && window.PSNative.isNative ? window.PSNative : null; // haptics in the iPhone app
  const sfx = {
    bolt(i) { { const p = PN(); p && p.haptic('rigid'); } const s = SA(); if (!s) return; s.tone({ f: 90 + i * 6, to: 55, dur: 0.18, gain: 0.08, type: 'square', lp: 900, a: 0.002, pan: Math.cos(i / 8 * 6.28) * 0.7 }); s.noise({ f: 2600, q: 3, dur: 0.05, gain: 0.05, a: 0.001, pan: Math.cos(i / 8 * 6.28) * 0.7 }); },
    tumbler() { const s = SA(); if (!s) return; for (let i = 0; i < 16; i++) s.noise({ at: i * 0.075, f: 3000 + (i % 3) * 600, q: 9, dur: 0.02, gain: 0.03, a: 0.001, pan: (i % 2 ? 0.3 : -0.3) }); s.tone({ f: 70, to: 110, dur: 1.3, gain: 0.05, type: 'sawtooth', lp: 400, a: 0.2 }); },
    scan() { { const p = PN(); p && p.haptic('selection'); } const s = SA(); if (!s) return; s.tone({ f: 1318.5, dur: 0.9, gain: 0.02, a: 0.01, rev: 0.6 }); s.tone({ at: 0.9, f: 1760, dur: 0.6, gain: 0.03, a: 0.004, rev: 0.7 }); s.tone({ at: 1.02, f: 2637, dur: 0.9, gain: 0.025, a: 0.004, rev: 0.8, dly: 0.25 }); },
    hiss() { { const p = PN(); p && p.haptic('soft'); } const s = SA(); if (!s) return; s.noise({ f: 5000, to: 1800, ft: 'highpass', dur: 1.6, gain: 0.09, a: 0.02, rev: 0.4 }); s.noise({ f: 200, to: 80, ft: 'lowpass', dur: 2.2, gain: 0.12, a: 0.05 }); },
    open() { { const p = PN(); p && p.haptic('heavy'); } const s = SA(); if (!s) return; s.tone({ f: 48, to: 38, dur: 3.2, gain: 0.14, type: 'sawtooth', lp: 180, a: 0.4, rev: 0.5 }); s.noise({ f: 900, to: 300, q: 1.2, dur: 2.6, gain: 0.05, a: 0.4, rev: 0.6 }); s.impact && s.impact({ at: 1.6, gain: 0.25 }); },
    drawer() { const s = SA(); if (!s) return; s.noise({ f: 1200, to: 500, q: 1.4, dur: 0.35, gain: 0.04, a: 0.03 }); s.tone({ at: 0.3, f: 140, to: 90, dur: 0.12, gain: 0.05, type: 'triangle', a: 0.002 }); },
    folder() { const s = SA(); if (!s) return; s.noise({ f: 500, to: 3200, q: 0.8, dur: 0.4, gain: 0.04, a: 0.03, rev: 0.3 }); s.tone({ at: 0.35, f: 1567.98, dur: 0.6, gain: 0.015, a: 0.004, rev: 0.6 }); },
    page() { const s = SA(); if (!s) return; s.noise({ f: 2200, to: 900, q: 0.8, dur: 0.22, gain: 0.035, a: 0.02 }); },
    note() { const s = SA(); s && s.tone({ f: 1975.5, dur: 0.25, gain: 0.015, a: 0.003, rev: 0.4 }); }
  };

  /* ---------------------------------------------------------------- shell */
  let dio = null;
  let shell = null, room = null, opened = false, pushed = false, lastFocus = null;
  const F = { q: '', agency: '', decade: '', motif: '', status: '' };
  function build() {
    shell = document.createElement('div'); shell.id = 'vault-shell'; shell.hidden = true; shell.setAttribute('role', 'dialog'); shell.setAttribute('aria-modal', 'true'); shell.setAttribute('aria-label', 'The Vault — declassified archive');
    shell.innerHTML = `<div class="vs-room"><header class="vs-top"><div class="vs-mark"><span>◈ VAULT DECK<i> · DECLASSIFIED ARCHIVE</i></span><b>THE VAULT</b></div><span class="vs-count"></span><button class="vs-x" type="button" data-x aria-label="Close the Vault">${PSI('close','vault')}</button></header>
      <div class="vs-scroll"><div class="vs-wrap">
        <section class="vs-hero"><h1>The government’s <em>UFO files.</em></h1><p>${esc(D.intro)}</p></section>
        <div class="vs-startslot"></div>
        <section class="vs-hero vs-hero--more"><div class="vs-stats">${(() => { const pages = DOCS.reduce((n, d) => n + (d.pages ? d.pages.length : 0), 0), ys = DOCS.map(d => d.year); return [[DOCS.length, 'FILES'], [D.drawers.length, 'DRAWERS'], [pages, 'PAGES SCANNED'], [Math.min(...ys) + '–' + Math.max(...ys), 'SPAN']].map(([v, k]) => `<span><b>${v}</b>${k}</span>`).join(''); })()}</div>
          <button type="button" class="vs-arcbtn" data-arc><i>${PSI('play','vault')}</i><div><b>THE DISCLOSURE ARC</b><span>${D.arc.length} chapters, 1947 → today: how the government handled UFOs, in the documents themselves.</span></div></button></section>
        <div class="vs-tools"><label class="vs-search"><span aria-hidden="true">${PSI('search','vault')}</span><input type="search" placeholder="Search files, places, years…" aria-label="Search the Vault" autocomplete="off"></label><div class="vs-chips" role="toolbar" aria-label="Filters"></div><details class="vs-legend"><summary>What the badges mean</summary><p><span class="vs-st record">OFFICIAL RECORD</span> a primary document. <span class="vs-st explained">EXPLAINED</span> the document itself attributes the reports to known causes. <span class="vs-st unresolved">UNRESOLVED</span> the case stayed unexplained. <span class="vs-st contested">CONTESTED</span> its conclusion is publicly disputed. <span class="vs-st claim">UNVERIFIED CLAIM</span> it relays an assertion nobody confirmed. Badges describe the record — not a verdict on what people saw.</p></details></div>
        <div class="vs-drawers"></div>
        <p class="vs-foot">${esc(D.footer)}</p>
      </div></div></div>
      <div class="vv" hidden></div><div class="va" hidden></div>`;
    document.body.appendChild(shell); room = shell.querySelector('.vs-room');
    shell.addEventListener('click', onClick);
    shell.querySelector('.vs-search input').addEventListener('input', e => { F.q = e.target.value.trim().toLowerCase(); renderList(); });
    chips();
  }
  function chips() {
    const ag = D.drawers.map(d => [d.id, d.short || d.label]), dec = [...new Set(DOCS.map(d => Math.floor(d.year / 10) * 10))].sort(), mot = [...new Set(DOCS.flatMap(d => d.tags || []))].filter(t => MOTIF[t]);
    const c = (k, v, l) => `<button type="button" class="vs-chip" data-f="${k}" data-v="${esc(v)}" aria-pressed="false">${esc(l)}</button>`;
    shell.querySelector('.vs-chips').innerHTML = c('all', '', 'ALL') + ag.map(([v, l]) => c('agency', v, l)).join('') + '<span class="vs-chip sep">·</span>' + dec.map(v => c('decade', v, v + 's')).join('') + '<span class="vs-chip sep">·</span>' + Object.keys(STATUS).filter(s => DOCS.some(d => d.status === s)).map(s => c('status', s, STATUS[s])).join('') + '<span class="vs-chip sep">·</span>' + mot.map(m => c('motif', m, MOTIF[m])).join('');
    paintChips();
  }
  function paintChips() { shell.querySelectorAll('.vs-chip[data-f]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === 'all' ? !F.agency && !F.decade && !F.motif && !F.status : F[b.dataset.f] === b.dataset.v))); }
  function match(d) {
    if (F.agency && d.drawer !== F.agency) return false;
    if (F.decade && Math.floor(d.year / 10) * 10 !== +F.decade) return false;
    if (F.status && d.status !== F.status) return false;
    if (F.motif && !(d.tags || []).includes(F.motif)) return false;
    if (F.q) { const hay = [d.t, d.agency, d.year, d.summary, d.place || '', (d.tags || []).join(' ')].join(' ').toLowerCase(); if (!F.q.split(/\s+/).every(w => hay.includes(w))) return false; }
    return true;
  }
  /* NEWCOMER GUIDANCE — reading time for what is in the Vault (the plain-English story plus the scanned pages), a
     START HERE shelf, and a Blue Book guide. Static markup only: nothing here animates (motion restraint). */
  function readMins(d) {
    const words = [].concat(d.summary || [], d.why || '', d.short || '').join(' ').split(/\s+/).length;
    return Math.max(1, Math.round(words / 200 + (d.pages ? d.pages.length : 0) * .75));
  }
  // Deep dives: long reports, hearings and multi-part files. The Vault holds the story and key pages; the full original is linked.
  const DEEP = new Set(['condon-1969', 'robertson-1953', 'sign-1949', 'grudge-1949', 'mcdonald-1968', 'hasc-1966', 'nasa-2023', 'aaro-hrr-2024', 'aaro-fy2023', 'odni-2022', 'caseclosed-1997', 'cia-haines-1997', 'disclosure-act-2023', 'pursue-2026', 'pbsr1-1951', 'pbsr8-1952', 'pbsr10-1953', 'au-580-1958', 'au-569-1966', 'usaf-summary-1969']);
  const readTag = d => { const m = readMins(d), deep = DEEP.has(d.id) || m >= 5; return `<span class="vs-rt ${deep ? 'deep' : 'quick'}">${deep ? `DEEP DIVE · ${m} MIN HERE, FULL REPORT LINKED` : `QUICK READ · ${m} MIN`}</span>`; };
  const START = [
    ['twining-1947', 'The Air Force general who told Washington the flying discs were “something real.” This memo started the official investigations.'],
    ['roswell-teletype-1947', 'One page, sent the evening the Roswell story broke. It is what the FBI was told that night.'],
    ['robertson-1953', 'The CIA’s panel of scientists. It recommended “training and debunking”, and policy turned from investigating to managing public interest.'],
    ['bluebook-end-1969', 'The Air Force closes its UFO project: 12,618 sightings, 701 left unidentified. Every later argument starts from that number.'],
    ['odni-2021', 'The modern restart. U.S. intelligence reports to Congress on 144 sightings and explains one.']
  ];
  const BB_PROGRAM = ['bluebook-1966', 'pbsr8-1952', 'afr200-2-1962', 'condon-1969', 'bluebook-end-1969'];
  const BB_CASES = ['bb-michigan-1966', 'socorro-1964', 'exeter-1965', 'bb-lubbock-1951', 'bb-boianai-1959', 'bb-phoenix-1947'];
  const isBB = d => d.drawer === 'cases' || /Blue Book/i.test(d.agency) || /Blue Book/i.test(d.t) || BB_PROGRAM.includes(d.id);
  const pick = id => DOCS.find(d => d.id === id);
  function guideHTML() {
    const li = (d, line, n) => d ? `<li><button type="button" class="vs-g-item${n && window.PSNext && window.PSNext.seen('vault:' + d.id) ? ' is-read' : ''}" data-doc="${d.id}">${n ? `<span class="n">${n}</span>` : ''}<span class="tx"><b>${esc(d.t)}</b><span>${esc(line)}</span><span class="row">${readTag(d)}<span class="vs-pp">${d.pages && d.pages.length ? `${d.pages.length} PAGE${d.pages.length > 1 ? 'S' : ''} SCANNED` : 'SUMMARY · LINK'}</span></span></span></button></li>` : '';
    const bb = DOCS.filter(isBB), bbPages = bb.reduce((s, d) => s + (d.pages ? d.pages.length : 0), 0);
    const rd = id => !!(window.PSNext && window.PSNext.seen('vault:' + id)), nRead = START.filter(x => rd(x[0])).length;
    return [`<section class="vs-guide" aria-label="Start here"><header><b>START HERE${nRead ? ` · ${nRead} OF ${START.length} READ` : ''}</b><span>${nRead === START.length ? 'All five read. The drawers below hold the rest.' : 'New to the files? Read these five, in this order.'}</span></header><ol>${START.map(([id, line], k) => li(pick(id), line, k + 1)).join('')}</ol></section>`, `<section class="vs-guide vs-guide--bb" aria-label="Project Blue Book guide"><header><b>PROJECT BLUE BOOK</b><span>The U.S. Air Force’s public UFO investigation, 1952 to 1969. The full archive is enormous, so it is split up here: ${bb.length} files, ${bbPages} scanned pages in the Vault.</span></header>
      <h5>What the project was</h5><ol>${BB_PROGRAM.map(id => { const d = pick(id); return li(d, d ? d.short : ''); }).join('')}</ol>
      <h5>The most notable case files</h5><ol>${BB_CASES.map(id => { const d = pick(id); return li(d, d ? d.short : ''); }).join('')}</ol></section>`];
  }
  function card(d, solved) {
    const st = solved[d.id];
    const th = d.pages && d.pages[0] ? `<span class="vs-thumb" aria-hidden="true" style="background-image:url(${d.pages[0].lq});aspect-ratio:${d.pages[0].w}/${d.pages[0].h}"><img src="${d.pages[0].f}-160.webp" alt="" loading="lazy" decoding="async" onerror="this.remove()"></span>` : '';
    return `<button type="button" class="vs-file${th ? ' has-th' : ''}" data-doc="${d.id}" data-year="${d.year}">${th}<span class="ag">${esc(d.agency)}</span><b>${esc(d.t)}</b><p><i class="vs-wis">What it says</i>${esc(d.short)}</p><span class="row">${readTag(d)}<span class="vs-st ${d.status}">${STATUS[d.status]}</span>${d.cls ? `<span class="vs-cls">${esc(d.cls)}</span>` : ''}<span class="vs-pp">${d.pages && d.pages.length ? `${d.pages.length} PAGE${d.pages.length > 1 ? 'S' : ''}` : 'SUMMARY · LINK'}</span></span>${st ? `<span class="vs-stamp">DECRYPTED BY<br>${esc(agentId())}</span>` : ''}</button>`;
  }
  function renderList() {
    paintChips(); const solved = solvedDocs(); let n = 0;
    const html = D.drawers.map(dr => { const list = DOCS.filter(d => d.drawer === dr.id && match(d)).sort((a, b) => (a.sort || a.year * 100) - (b.sort || b.year * 100) || a.t.localeCompare(b.t)); n += list.length; if (!list.length) return '';
      return `<section class="vs-drawer"><header class="vs-dh"><b>${esc(dr.label)}</b><span>${esc(dr.sub || '')}</span><em>${list.length} FILE${list.length > 1 ? 'S' : ''}</em></header><div class="vs-files">${list.map(d => card(d, solved)).join('')}</div></section>`; }).join('');
    const plain = !F.q && !F.agency && !F.decade && !F.motif && !F.status;
    const [gStart, gBB] = plain && html ? guideHTML() : ['', ''];
    shell.querySelector('.vs-startslot').innerHTML = gStart;
    shell.querySelector('.vs-drawers').innerHTML = html ? gBB + html : '<p class="vs-empty">No files match. Clear a filter to see more.</p>';
    const nRd = window.PSNext ? DOCS.filter(d => window.PSNext.seen('vault:' + d.id)).length : 0; // A6: a plain collection counter
    shell.querySelector('.vs-count').textContent = plain && nRd ? `${nRd} / ${DOCS.length} READ` : `${n} / ${DOCS.length} FILES`;
    if (!RM() && 'IntersectionObserver' in window) { if (!dio) dio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); dio.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' }); shell.querySelectorAll('.vs-drawer').forEach(d => dio.observe(d)); }
    else shell.querySelectorAll('.vs-drawer').forEach(d => d.classList.add('in'));
  }
  function onClick(e) {
    const t = e.target;
    if (t.closest('[data-x]')) { close(); return; }
    const f = t.closest('.vs-chip[data-f]'); if (f) { if (f.dataset.f === 'all') Object.assign(F, { agency: '', decade: '', motif: '', status: '' }); else F[f.dataset.f] = F[f.dataset.f] === f.dataset.v ? '' : f.dataset.v; renderList(); sfx.drawer(); return; }
    const d = t.closest('[data-doc]'); if (d) { openDoc(d.dataset.doc); return; }
    if (t.closest('[data-arc]')) { openArc(0); return; }
  }

  /* ---------------------------------------------------------------- entrance */
  function doorSVG() {
    let bolts = '', ribs = '', ticks = '';
    for (let i = 0; i < 8; i++) { const a = i * 45; bolts += `<g transform="rotate(${a} 300 300)"><rect class="vx-bolt" data-i="${i}" x="285" y="18" width="30" height="62" rx="6" fill="#59616b" stroke="#1a1d21" stroke-width="3"/></g>`; }
    for (let i = 0; i < 24; i++) ribs += `<rect x="296" y="96" width="8" height="22" rx="2" fill="#2a2f35" transform="rotate(${i * 15} 300 300)"/>`;
    for (let i = 0; i < 60; i++) ticks += `<rect x="299" y="150" width="2" height="${i % 5 ? 8 : 16}" fill="#9aa3ad" opacity=".7" transform="rotate(${i * 6} 300 300)"/>`;
    return `<svg viewBox="0 0 600 600" aria-hidden="true"><defs>
      <radialGradient id="vxg" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#7d868f"/><stop offset=".45" stop-color="#3e444b"/><stop offset="1" stop-color="#15181b"/></radialGradient>
      <radialGradient id="vxh" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#111316"/><stop offset=".8" stop-color="#262a2f"/><stop offset="1" stop-color="#41474e"/></radialGradient>
      <linearGradient id="vxr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a74"/><stop offset="1" stop-color="#8e1c30"/></linearGradient></defs>
      <circle cx="300" cy="300" r="292" fill="url(#vxg)" stroke="#0b0d0f" stroke-width="6"/>
      <circle cx="300" cy="300" r="250" fill="none" stroke="#1d2125" stroke-width="10"/><circle cx="300" cy="300" r="244" fill="none" stroke="#6a727b" stroke-width="2" opacity=".5"/>
      ${bolts}${ribs}
      <g class="vx-tum a"><circle cx="300" cy="300" r="170" fill="url(#vxh)" stroke="#0e1012" stroke-width="5"/>${ticks}</g>
      <g class="vx-tum b"><circle cx="300" cy="300" r="118" fill="#1a1d21" stroke="#4d545c" stroke-width="3"/>${[0, 60, 120, 180, 240, 300].map(a => `<rect x="292" y="190" width="16" height="44" rx="5" fill="#5a626b" transform="rotate(${a} 300 300)"/>`).join('')}</g>
      <circle cx="300" cy="300" r="58" fill="#0d0f11" stroke="#6b737c" stroke-width="3"/><circle cx="300" cy="300" r="40" fill="none" stroke="url(#vxr)" stroke-width="3" opacity=".9"/>
      <text x="300" y="306" text-anchor="middle" fill="#ff6b84" font-family="Oxanium,sans-serif" font-weight="700" font-size="15" letter-spacing="3">CLASSIFIED</text>
      <text x="300" y="470" text-anchor="middle" fill="#8d96a0" font-family="Oxanium,sans-serif" font-weight="700" font-size="12" letter-spacing="6">PROJECT SIGNAL · ARCHIVE 4</text></svg>`;
  }
  function entrance() {
    return new Promise(res => {
      const reduced = RM();
      const el = document.createElement('div'); el.className = 'vx-door'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<div class="vx-light"></div><div class="vx-frame"><div class="vx-rim"></div><div class="vx-leaf">${doorSVG()}<div class="vx-scan"></div></div><div class="vx-hiss"></div><div class="vx-id"><b>${esc(agentId())}</b><span>BIOMETRIC SCAN…</span></div></div><canvas class="vx-dust"></canvas><button type="button" class="vx-skip" aria-label="Skip the entrance">SKIP ›</button>`;
      shell.appendChild(el);
      let done = false; const timers = [], T = (ms, f) => timers.push(setTimeout(f, ms));
      const finish = () => { if (done) return; done = true; timers.forEach(clearTimeout); stopDust(); el.classList.add('open', 'done'); setTimeout(() => el.remove(), 800); res(); };
      el.querySelector('.vx-skip').addEventListener('click', finish);
      if (reduced) { el.classList.add('bio', 'ok'); el.querySelector('.vx-id span').textContent = '— CLEARANCE VERIFIED —'; T(900, finish); return; }
      const bolts = [...el.querySelectorAll('.vx-bolt')];
      bolts.forEach((b, i) => T(250 + i * 160, () => { b.style.transform = 'translate(0,-42px)'; b.classList.add('out'); sfx.bolt(i); }));
      T(1650, () => { el.classList.add('spin'); sfx.tumbler(); });
      T(2600, () => { el.classList.add('bio'); sfx.scan(); });
      T(3550, () => { el.classList.add('ok'); el.querySelector('.vx-id span').textContent = '— CLEARANCE VERIFIED —'; });
      T(4100, () => { el.classList.add('hiss'); sfx.hiss(); });
      T(4600, () => { el.classList.add('open'); sfx.open(); startDust(el.querySelector('.vx-dust')); });
      T(6400, finish);
    });
  }
  // VAULT DECK entrance, reborn: a raymarched WebGL scene (vault-door3d.js); false → the SVG door below
  function entrance3d() {
    const V = ((document.querySelector('script[src*="vault.js"]') || {}).src || '').split('v=')[1] || '';
    const load = () => window.PSVaultDoor3D ? Promise.resolve() : new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'vault-door3d.js' + (V ? '?v=' + V : ''); sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
    return load().then(() => window.PSVaultDoor3D.play({ id: agentId(), sfx, rm: RM(), host: shell })).catch(() => false);
  }
  let dustRaf = 0;
  function startDust(cv) {
    const ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    const P = Array.from({ length: 46 }, () => ({ x: innerWidth * (0.3 + Math.random() * 0.4), y: innerHeight * (0.25 + Math.random() * 0.5), vx: (Math.random() - 0.5) * 0.25, vy: -0.05 - Math.random() * 0.2, r: 0.6 + Math.random() * 1.8, a: 0.2 + Math.random() * 0.5 }));
    const tick = () => { ctx.clearRect(0, 0, innerWidth, innerHeight); for (const p of P) { p.x += p.vx; p.y += p.vy; ctx.globalAlpha = p.a; ctx.fillStyle = '#dfeee8'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); } dustRaf = requestAnimationFrame(tick); };
    dustRaf = requestAnimationFrame(tick);
  }
  function stopDust() { cancelAnimationFrame(dustRaf); dustRaf = 0; }

  /* ---------------------------------------------------------------- open / close */
  async function open(opts = {}) {
    if (!shell) build();
    if (opened) { if (opts.doc) openDoc(opts.doc); return; }
    opened = true; lastFocus = document.activeElement; renderList();
    shell.hidden = false; document.body.classList.add('vault-open');
    try { if (location.hash === '#vault') history.replaceState({ vault: 1 }, '', location.pathname + location.search + '#vault'); else history.pushState({ vault: 1 }, '', location.pathname + location.search + '#vault'); pushed = true; } catch {}
    let first = true; try { first = !sessionStorage.getItem('ps-vault-in'); sessionStorage.setItem('ps-vault-in', '1'); } catch {}
    if (first && !opts.doc) { if (!(await entrance3d())) await entrance(); } else sfx.drawer();
    shell.querySelector('.vs-x').focus({ preventScroll: true });
    if (opts.doc) openDoc(opts.doc);
    try { window.PSAnomalies && window.PSAnomalies.visit('vault'); } catch {}
  }
  function close(o = {}) {
    if (!opened) return; opened = false; closeDoc(true); closeArc(true); stopDust();
    shell.hidden = true; document.body.classList.remove('vault-open');
    if (pushed && !o.fromPop) { pushed = false; try { history.back(); } catch {} } pushed = false;
    try { const s = window.SignalAudio; s && s.ui && s.ui('close'); } catch {}
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  addEventListener('popstate', () => { if (!opened) return; if (vv && !vv.hidden) { closeDoc(); try { history.pushState({ vault: 1 }, '', location.pathname + location.search + '#vault'); } catch {} return; } pushed = false; close({ fromPop: true }); });
  document.addEventListener('keydown', e => {
    if (!opened) return;
    if (e.key === 'Escape') { e.preventDefault(); if (va && !va.hidden) closeArc(); else if (vv && !vv.hidden) closeDoc(); else close(); return; }
    if (va && !va.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { arcGo(arcI + (e.key === 'ArrowRight' ? 1 : -1)); return; }
    if (vv && !vv.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.target.closest('input')) { goPage(pg + (e.key === 'ArrowRight' ? 1 : -1)); }
  });

  /* ---------------------------------------------------------------- viewer */
  let vv = null, doc = null, pg = 0, note = -1;
  const Z = { s: 1, x: 0, y: 0, fit: 1, w: 0, h: 0 };
  function openDoc(id) {
    const d = BY[id]; if (!d) return;
    vv = shell.querySelector('.vv'); vv.dataset.doc = d.id; doc = d; pg = 0; note = -1; sfx.folder();
    const solved = solvedDocs()[d.id];
    const facts = [['AGENCY', d.agency], ['WRITTEN', d.written], ['CLASSIFICATION', d.cls || '—'], ['DECLASSIFIED', d.decl], ['RELEASED VIA', d.route], d.place && ['PLACE', d.place]].filter(Boolean);
    const links = (d.links || []).map(l => `<button type="button" data-link="${esc(l.k)}" data-id="${esc(l.id)}"><b>${esc(l.k === 'atlas' ? 'ATLAS' : l.k === 'lw' ? 'LONG WATCH' : l.k === 'doc' ? 'VAULT FILE' : l.k === 'world' ? 'GLOBAL ATLAS' : l.k.toUpperCase())}</b><span>${esc(l.label)}</span></button>`).join('');
    vv.innerHTML = `<header class="vv-head"><button class="vs-x" type="button" data-close aria-label="Back to the archive">‹</button><div class="t"><span>${esc(d.agency)} · ${esc(d.year)}</span><b>${esc(d.t)}</b></div></header>
      <div class="vv-body"><div class="vv-stagewrap">${d.pages && d.pages.length ? `<div class="vv-stage" aria-label="Page scan. Pinch or scroll to zoom, drag to pan."><div class="vv-pan"><div class="vv-sheet"><img class="vv-lq" alt=""><img class="vv-full" alt="" decoding="async"><div class="vv-hls"></div><i class="vv-scan"></i></div></div><span class="vv-hint">Pinch or double-tap to zoom</span></div>
        <div class="vv-bar"><button class="vv-btn" type="button" data-pp aria-label="Previous page">‹</button><span class="vv-pg"></span><button class="vv-btn" type="button" data-np aria-label="Next page">›</button><button class="vv-btn" type="button" data-zf aria-label="Fit page">FIT</button><button class="vv-btn" type="button" data-ps-share="vault/${esc(d.id)}" data-title="${esc(d.t)}" aria-label="Share this file">SHARE</button></div>`
        : `<div class="vv-nopage"><div><b>NO SCAN HOSTED HERE</b><p>${esc(d.noScan || 'This file is not public domain or openly licensed, so Project Signal shows a summary and links to the official copy.')}</p>${d.src ? `<p><a href="${esc(d.src.url)}" target="_blank" rel="noopener">Open it at ${esc(d.src.label)}${PSI('ext','vault', 'psi-after')}</a></p>` : ''}</div></div>`}</div>
        <aside class="vv-side">${solved ? `<span class="vv-dec">DECRYPTED BY ${esc(agentId())} · #${solved.join(', #')}</span>` : ''}<h2>${esc(d.t)}</h2>
          <div class="vv-badges"><span class="vs-st ${d.status}">${STATUS[d.status]}</span>${d.cls ? `<span class="vs-cls" style="color:#ff8aa0;border-color:rgba(255,120,140,.7)">${esc(d.cls)}</span>` : ''}</div>
          <dl class="vv-facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          <div class="vv-sec"><h3>IN PLAIN ENGLISH</h3>${(Array.isArray(d.summary) ? d.summary : [d.summary]).map(p => `<p>${esc(p)}</p>`).join('')}</div>
          <div class="vv-sec why"><h3>WHY IT MATTERS</h3><p>${esc(d.why)}</p></div>
          ${d.hl && d.hl.length ? `<div class="vv-sec"><h3>KEY LINES</h3><ol class="vv-notes">${d.hl.map((h, i) => `<li><button type="button" data-note="${i}"><i>${i + 1}</i><div>${h.q ? `<q>${esc(h.q)}</q>` : ''}<span>${esc(h.n)}</span></div></button></li>`).join('')}</ol></div>` : ''}
          ${d.red ? `<div class="vv-sec"><h3>REDACTIONS</h3><p class="vv-red">${esc(d.red)}</p></div>` : ''}
          <div class="vv-sec vv-src"><h3>OFFICIAL SOURCE</h3>${d.src ? `<a href="${esc(d.src.url)}" target="_blank" rel="noopener">${esc(d.src.label)}${PSI('ext','vault', 'psi-after')}</a>` : ''}${(d.also || []).map(a => `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.label)}${PSI('ext','vault', 'psi-after')}</a>`).join('')}<small>${esc(d.lic || '')}${d.viaUrl ? ` · Scan: <a href="${esc(d.viaUrl)}" target="_blank" rel="noopener">public-domain copy on ${esc(d.via)}</a>` : ''}</small></div>
          ${(d.tags || []).length ? `<div class="vv-sec"><h3>MOTIFS</h3><div class="vv-tags">${d.tags.map(t => `<span>${esc(MOTIF[t] || t)}</span>`).join('')}</div></div>` : ''}
          ${links ? `<div class="vv-sec"><h3>CONNECTIONS</h3><div class="vv-links">${links}</div></div>` : ''}
        </aside></div>`;
    try { const host = vv.querySelector('.vv-side') || vv.querySelector('.vv-body'); window.PSNav && window.PSNav.rail(host, 'vault', d.id); } catch {}
    try { // A4: inside the Start Here five, the next one is the obvious next step
      const k = START.findIndex(x => x[0] === d.id), nx = k >= 0 && START[k + 1] && pick(START[k + 1][0]), host = vv.querySelector('.vv-side');
      if (window.PSNext && host) window.PSNext.step(host, nx ? { kicker: `NEXT IN START HERE · ${k + 2} OF ${START.length}`, title: nx.t, sub: START[k + 1][1], go: () => openDoc(nx.id) }
        : k === START.length - 1 ? { kicker: 'START HERE COMPLETE · NEXT', title: 'The Disclosure Arc', sub: `${D.arc.length} chapters, 1947 to today: how the government handled UFOs, in the documents.`, go: () => { closeDoc(true); openArc(0); } } : null);
    } catch {}
    vv.hidden = false; vv.classList.remove('in'); void vv.offsetWidth; vv.classList.add('in');
    vv.onclick = onViewer; bindStage(); if (d.pages && d.pages.length) showPage(0);
    vv.querySelector('[data-close]').focus({ preventScroll: true });
  }
  function closeDoc(silent) { if (!vv || vv.hidden) return; vv.hidden = true; unbindStage(); vv.innerHTML = ''; doc = null; if (!silent) sfx.drawer();
    try { const slot = shell.querySelector('.vs-startslot'); if (slot && slot.firstChild) slot.innerHTML = guideHTML()[0]; } catch {} } // refresh the read ticks
  function onViewer(e) {
    const t = e.target;
    if (t.closest('[data-close]')) { closeDoc(); return; }
    if (t.closest('[data-pp]')) { goPage(pg - 1); return; }
    if (t.closest('[data-np]')) { goPage(pg + 1); return; }
    if (t.closest('[data-zf]')) { fit(true); return; }
    const n = t.closest('[data-note]'); if (n) { focusNote(+n.dataset.note); return; }
    const l = t.closest('[data-link]'); if (l) { follow(l.dataset.link, l.dataset.id); return; }
  }
  function goPage(i) { if (!doc || !doc.pages || i < 0 || i >= doc.pages.length || i === pg) return; showPage(i); sfx.page(); }
  function showPage(i) {
    pg = i; const p = doc.pages[i], sheet = vv.querySelector('.vv-sheet'), full = vv.querySelector('.vv-full'), lq = vv.querySelector('.vv-lq');
    vv.querySelector('.vv-pg').textContent = p.name ? `${p.name} · ${i + 1}/${doc.pages.length}` : `PAGE ${i + 1} / ${doc.pages.length}${p.n ? ' · p.' + p.n : ''}`;
    vv.querySelector('[data-pp]').disabled = i === 0; vv.querySelector('[data-np]').disabled = i === doc.pages.length - 1;
    Z.w = p.w; Z.h = p.h; sheet.style.width = p.w + 'px'; sheet.style.height = p.h + 'px';
    sheet.classList.remove('ok', 'scan'); lq.src = p.lq; full.removeAttribute('src');
    const big = (devicePixelRatio || 1) * Math.min(vv.querySelector('.vv-stage').clientWidth, 1100) > 950;
    full.alt = `${doc.t}, page ${i + 1}`; full.onload = () => { sheet.classList.add('ok'); if (!RM()) { void sheet.offsetWidth; sheet.classList.add('scan'); } }; full.src = `${p.f}-${big ? 1600 : 900}.webp`;
    vv.querySelector('.vv-hls').innerHTML = (doc.hl || []).map((h, k) => h.p === i ? `<div class="vv-hl${k === note ? ' on' : ''}" data-k="${k}" style="left:${h.b[0] * 100}%;top:${h.b[1] * 100}%;width:${(h.b[2] - h.b[0]) * 100}%;height:${(h.b[3] - h.b[1]) * 100}%"><i>${k + 1}</i></div>` : '').join('');
    fit(false);
  }
  function focusNote(k) {
    const h = doc.hl[k]; note = k; sfx.note();
    vv.querySelectorAll('[data-note]').forEach(b => b.setAttribute('aria-current', String(+b.dataset.note === k)));
    if (!doc.pages || h.p == null) return;
    if (h.p !== pg) showPage(h.p);
    vv.querySelectorAll('.vv-hl').forEach(el => el.classList.toggle('on', +el.dataset.k === k));
    // zoom so the line fills ~90% of the stage width
    const st = vv.querySelector('.vv-stage'), W = st.clientWidth, H = st.clientHeight, bw = (h.b[2] - h.b[0]) * Z.w, cx = (h.b[0] + h.b[2]) / 2 * Z.w, cy = (h.b[1] + h.b[3]) / 2 * Z.h;
    const s = Math.min(Z.fit * 4, Math.max(Z.fit, (W * 0.9) / bw)); animTo(s, W / 2 - cx * s, H / 2 - cy * s);
    if (matchMedia('(max-width: 980px)').matches) st.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
  }
  /* pinch / pan / wheel zoom — transform only */
  let pts = new Map(), start = null, raf = 0, lastTap = 0, stage = null;
  const apply = () => { raf = 0; const pan = vv && vv.querySelector('.vv-pan'); if (pan) pan.style.transform = `translate3d(${Z.x}px,${Z.y}px,0) scale(${Z.s})`; };
  const req = () => { raf || (raf = requestAnimationFrame(apply)); };
  function clamp() { const st = stage, W = st.clientWidth, H = st.clientHeight, w = Z.w * Z.s, h = Z.h * Z.s; Z.x = w < W ? (W - w) / 2 : Math.min(0, Math.max(W - w, Z.x)); Z.y = h < H ? (H - h) / 2 : Math.min(40, Math.max(H - h - 40, Z.y)); }
  function fit(anim) { if (!stage) return; const W = stage.clientWidth, H = stage.clientHeight; Z.fit = Math.min((W - 24) / Z.w, (H - 24) / Z.h); const tx = (W - Z.w * Z.fit) / 2, ty = (H - Z.h * Z.fit) / 2; if (anim) animTo(Z.fit, tx, ty); else { Z.s = Z.fit; Z.x = tx; Z.y = ty; req(); } }
  let animRaf = 0;
  function animTo(s, x, y) {
    cancelAnimationFrame(animRaf); const s0 = Z.s, x0 = Z.x, y0 = Z.y, t0 = performance.now(), d = RM() ? 1 : 420;
    const step = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); Z.s = s0 + (s - s0) * e; Z.x = x0 + (x - x0) * e; Z.y = y0 + (y - y0) * e; apply(); if (k < 1) animRaf = requestAnimationFrame(step); else { clamp(); apply(); } };
    animRaf = requestAnimationFrame(step);
  }
  function zoomAt(px, py, s) { s = Math.max(Z.fit * 0.9, Math.min(Z.fit * 6, s)); Z.x = px - (px - Z.x) * (s / Z.s); Z.y = py - (py - Z.y) * (s / Z.s); Z.s = s; clamp(); req(); }
  function bindStage() {
    stage = vv.querySelector('.vv-stage'); if (!stage) return;
    stage.addEventListener('pointerdown', pd); stage.addEventListener('pointermove', pm); stage.addEventListener('pointerup', pu); stage.addEventListener('pointercancel', pu);
    stage.addEventListener('wheel', wh, { passive: false }); addEventListener('resize', onResize);
  }
  function unbindStage() { if (!stage) return; removeEventListener('resize', onResize); cancelAnimationFrame(animRaf); pts.clear(); stage = null; }
  const onResize = () => { if (stage && doc) fit(false); };
  function pd(e) { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); start = { s: Z.s, x: Z.x, y: Z.y, pts: new Map(pts) }; stage.classList.add('drag'); const h = stage.querySelector('.vv-hint'); if (h) h.style.opacity = 0;
    if (pts.size === 1) { const n = performance.now(); if (n - lastTap < 300) { const r = stage.getBoundingClientRect(); if (Z.s > Z.fit * 1.2) fit(true); else { const s = Z.fit * 2.5, px = e.clientX - r.left, py = e.clientY - r.top; animTo(s, px - (px - Z.x) * (s / Z.s), py - (py - Z.y) * (s / Z.s)); } } lastTap = n; } }
  function pm(e) {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const r = stage.getBoundingClientRect();
    if (pts.size === 1) { const [p] = pts.values(), [q] = start.pts.values(); Z.x = start.x + (p.x - q.x); Z.y = start.y + (p.y - q.y); clamp(); req(); }
    else if (pts.size === 2) { const [a, b] = [...pts.values()], [a0, b0] = [...start.pts.values()]; if (!a0 || !b0) return; const d = Math.hypot(a.x - b.x, a.y - b.y), d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y) || 1;
      const s = Math.max(Z.fit * 0.9, Math.min(Z.fit * 6, start.s * d / d0)), mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top, mx0 = (a0.x + b0.x) / 2 - r.left, my0 = (a0.y + b0.y) / 2 - r.top;
      Z.s = s; Z.x = mx - (mx0 - start.x) * (s / start.s); Z.y = my - (my0 - start.y) * (s / start.s); clamp(); req(); }
  }
  function pu(e) { if (pts.size === 1 && start && start.pts.size === 1 && Z.s <= Z.fit * 1.05) { const [q] = start.pts.values(), dx = e.clientX - q.x, dy = e.clientY - q.y; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) { pts.delete(e.pointerId); stage.classList.remove('drag'); goPage(pg + (dx < 0 ? 1 : -1)); return; } }
    pts.delete(e.pointerId); start = { s: Z.s, x: Z.x, y: Z.y, pts: new Map(pts) }; if (!pts.size) stage.classList.remove('drag'); }
  function wh(e) { e.preventDefault(); const r = stage.getBoundingClientRect(); if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)) zoomAt(e.clientX - r.left, e.clientY - r.top, Z.s * Math.exp(-e.deltaY * 0.0022)); else { Z.x -= e.deltaX; clamp(); req(); } }

  /* ---------------------------------------------------------------- connections */
  function follow(k, id) {
    if (k === 'doc') { openDoc(id); return; }
    if (k === 'atlas') { close(); setTimeout(() => { const launch = document.getElementById('atlas-launch'), sh = document.getElementById('atlas-shell'); if (!launch || !sh) return; launch.click(); const t0 = performance.now(); const wait = () => { if (!sh.hidden || performance.now() - t0 > 3000) setTimeout(() => { try { window.__atlasAscension.skipBoot(); } catch {} setTimeout(() => { try { window.__atlasAscension.openDossier(id); } catch {} }, 420); }, 120); else requestAnimationFrame(wait); }; wait(); }, 250); return; }
    if (k === 'lw') { close(); setTimeout(async () => { try { if (window.__lwLoad) await window.__lwLoad(); window.LongWatch && window.LongWatch.openEntry(id); } catch {} }, 250); return; }
    if (k === 'decrypt') { window.PSHooked && window.PSHooked.decrypt().then(d => d.open()); return; }
    if (k === 'world' && window.__worldOpen) { close(); setTimeout(() => window.__worldOpen({ case: id }), 250); }
  }

  /* ---------------------------------------------------------------- the Disclosure Arc */
  let va = null, arcI = 0;
  function openArc(i) {
    va = shell.querySelector('.va'); sfx.drawer();
    va.innerHTML = `<div class="va-rail">${D.arc.map(() => '<i></i>').join('')}</div><header class="vv-head" style="border:none"><div class="t"><span>THE DISCLOSURE ARC</span><b>How the government handled UFOs, 1947 → today</b></div><button class="vs-x" type="button" data-ax aria-label="Close the Disclosure Arc">${PSI('close','vault')}</button></header>
      <div class="va-stage">${D.arc.map((c, k) => `<article class="va-card" aria-hidden="true"><div class="va-in"><span class="va-k">CHAPTER ${k + 1} / ${D.arc.length}</span><div class="va-y">${esc(c.y)}</div><h2 class="va-h">${esc(c.h)}</h2>${c.p.map(p => `<p class="va-p">${esc(p)}</p>`).join('')}<div class="va-docs">${(c.docs || []).filter(id => BY[id]).map(id => `<button type="button" data-doc="${id}"><small>${esc(BY[id].agency)} · ${BY[id].year}</small>${esc(BY[id].t)}</button>`).join('')}</div></div></article>`).join('')}</div>
      <nav class="va-nav"><button class="vv-btn" type="button" data-aprev>‹ PREV</button><span class="vv-pg"></span><button class="vv-btn" type="button" data-anext>NEXT ›</button></nav>`;
    va.hidden = false; va.onclick = e => { const t = e.target; if (t.closest('[data-ax]')) closeArc(); else if (t.closest('[data-aprev]')) arcGo(arcI - 1); else if (t.closest('[data-anext]')) { if (arcI === D.arc.length - 1) closeArc(); else arcGo(arcI + 1); } else { const d = t.closest('[data-doc]'); if (d) openDoc(d.dataset.doc); } };
    let sx = 0; va.querySelector('.va-stage').addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true }); va.querySelector('.va-stage').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 60) arcGo(arcI + (dx < 0 ? 1 : -1)); }, { passive: true });
    arcI = -1; arcGo(i); va.querySelector('[data-ax]').focus({ preventScroll: true });
  }
  function arcGo(i) {
    if (!va || i < 0 || i >= D.arc.length) return; const cards = va.querySelectorAll('.va-card');
    cards.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('out', k < i); c.setAttribute('aria-hidden', String(k !== i)); });
    va.querySelectorAll('.va-rail i').forEach((r, k) => r.classList.toggle('on', k <= i));
    va.querySelector('.vv-pg').textContent = `${i + 1} / ${D.arc.length}`; va.querySelector('[data-aprev]').disabled = i === 0; va.querySelector('[data-anext]').innerHTML = i === D.arc.length - 1 ? 'FINISH' + PSI('check', 'vault', 'psi-after') : 'NEXT ›';
    if (arcI !== -1) sfx.page(); arcI = i; cards[i].scrollTop = 0;
  }
  function closeArc(silent) { if (!va || va.hidden) return; va.hidden = true; va.innerHTML = ''; if (!silent) sfx.drawer(); }

  window.PSVault = { open, close, openDoc: id => open({ doc: id }), docs: DOCS, _state: () => ({ opened, doc: doc && doc.id, pg, Z: { ...Z } }) };
})();
