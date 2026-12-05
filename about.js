/* PROJECT SIGNAL — ABOUT (lazy; plan R2). One static sheet that says what is real, what is fiction, who made the
 * pictures, and where the privacy policy and support page are. The policy and support pages open inside the app in a
 * second sheet (the bundled privacy.html / support.html), so the back gesture returns here instead of leaving for Safari.
 * Nothing on this screen animates. Revert: remove this file and the two ABOUT rows (agent.js hub row, agent-file.js). */
(() => {
  'use strict';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const X = () => (window.PSI ? PSI('close', 'agent') : 'Close');
  let el = null, doc = null, lastFocus = null, clT = 0, dcT = 0;
  const sheet = (cls, id, kick, title) => {
    const m = document.createElement('div'); m.className = 'hk-modal ' + cls; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', id); m.hidden = true;
    m.innerHTML = `<div class="hk-scrim" data-x></div><section class="hk-sheet ab-sheet"><header class="hk-head"><div><span class="hk-kick">${kick}</span><h2 id="${id}">${title}</h2></div><button class="hk-x" type="button" data-x aria-label="Close">${X()}</button></header><div class="hk-scroll ab-body"></div></section>`;
    document.body.appendChild(m); return m;
  };
  const show = m => { m.hidden = false; document.documentElement.classList.add('hk-lock'); requestAnimationFrame(() => m.classList.add('in')); setTimeout(() => m.querySelector('.hk-x').focus({ preventScroll: true }), 60); };
  const hide = (m, after) => { if (!m || m.hidden) return 0; m.classList.remove('in'); return setTimeout(() => { m.hidden = true; if (!document.querySelector('.hk-modal.in')) document.documentElement.classList.remove('hk-lock'); after && after(); }, RM() ? 0 : 260); };

  function build() {
    el = sheet('ab-modal', 'ab-h', 'ABOUT', 'Project Signal');
    el.querySelector('.ab-body').innerHTML = `
      <section><h3>What this is</h3><p>Project Signal is an independent guide to the public UFO and UAP record. It is not affiliated with any government agency.</p></section>
      <section><h3>How to read it</h3><dl class="ab-dl">
        <dt>Real records</dt><dd>Public-domain government documents, each linked to the original.</dd>
        <dt>Reporting</dt><dd>News linked to its publisher. Labels describe the publisher, not the truth of a claim.</dd>
        <dt>Renderings</dt><dd>Original artwork, always labelled as a rendering.</dd>
        <dt>Fiction</dt><dd>THE SIGNAL is an original story and is always labelled fiction.</dd>
        <dt>Collectibles</dt><dd>Anomalies are a game, not evidence of anything.</dd></dl></section>
      <section><h3>Corrections</h3><p>Found an error? <button type="button" class="ab-link" data-doc="support.html">Tell us</button>. Every factual line in the app is meant to carry its source.</p></section>
      <section><h3>Privacy and support</h3><div class="ab-rows">
        <button type="button" class="ab-row" data-doc="privacy.html"><b>Privacy Policy</b><span>No accounts, no ads, no analytics, no tracking.</span></button>
        <button type="button" class="ab-row" data-doc="support.html"><b>Support</b><span>Help, questions and corrections.</span></button></div></section>
      <section><h3>Credits and licences</h3><ul class="ab-ul">
        <li>Typefaces: Oxanium and Space Grotesk, SIL Open Font License 1.1.</li>
        <li>Decrypt word list: ENABLE, public domain.</li>
        <li>Map and globe outlines, and the city list in The Sky Tonight: Natural Earth, public domain.</li>
        <li>The Sky Tonight. Orbital data: CelesTrak (celestrak.org), from U.S. Space Force catalogue data. Planet and Moon positions: Astronomy Engine (MIT). Satellite propagation: satellite.js (MIT). Meteor showers: International Meteor Organization. Background stars: Yale Bright Star Catalogue, public domain.</li>
        <li>FLIR1 video in First Contact: U.S. Navy, public domain.</li>
        <li>Document scans: public-domain government records, credited on each file.</li>
        <li>Wikimedia Commons images: each credited on its own record.</li>
        <li>All sound is synthesised in the app. All other artwork is original.</li></ul></section>
      <section><h3>Version</h3><p class="ab-ver">Project Signal</p></section>`;
    el.addEventListener('click', e => { if (e.target.closest('[data-x]')) return close(); const d = e.target.closest('[data-doc]'); if (d) openDoc(d.dataset.doc); });
    document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (doc && !doc.hidden) { e.preventDefault(); closeDoc(); } else if (el && !el.hidden) { e.preventDefault(); close(); } });
    // the iPhone app carries a build stamp; the website does not
    fetch('native-build.json').then(r => r.ok ? r.json() : null).then(j => { const v = el.querySelector('.ab-ver'); if (j && j.commit) v.textContent = `Project Signal for iPhone · build ${String(j.commit).slice(0, 7)} · ${new Date(j.builtAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`; else v.textContent = 'Project Signal · web version'; }).catch(() => { el.querySelector('.ab-ver').textContent = 'Project Signal · web version'; });
  }
  /* the bundled policy or support page, shown in a sheet of its own (its own history entry, so Back returns to About) */
  const DOCS = { 'privacy.html': 'Privacy Policy', 'support.html': 'Support' };
  async function openDoc(file) {
    if (!DOCS[file]) return;
    if (!doc) { doc = sheet('ab-doc-modal', 'ab-doc-h', 'PROJECT SIGNAL', ''); doc.addEventListener('click', e => { if (e.target.closest('[data-x]')) return closeDoc(); const a = e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href'); if (DOCS[h]) { e.preventDefault(); load(h); } }); }
    clearTimeout(dcT); doc.querySelector('.ab-body').innerHTML = '<p class="ab-wait">Loading.</p>'; doc.querySelector('#ab-doc-h').textContent = DOCS[file]; show(doc); load(file);
  }
  async function load(file) {
    const body = doc.querySelector('.ab-body'); doc.querySelector('#ab-doc-h').textContent = DOCS[file];
    try {
      const html = await (await fetch(file)).text(), d = new DOMParser().parseFromString(html, 'text/html'), main = d.querySelector('main') || d.body;
      main.querySelectorAll('script,style,link,.back,h1,.k').forEach(n => n.remove());
      main.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href'); if (!DOCS[h]) { a.target = '_blank'; a.rel = 'noopener'; } });
      body.innerHTML = '<div class="ab-doc">' + main.innerHTML + '</div>'; body.scrollTop = 0;
    } catch { body.innerHTML = `<p class="ab-wait">This page could not be loaded. It is also at cyberameen.github.io/PROJECT-SIGNAL/${file}</p>`; }
  }
  function closeDoc() { dcT = hide(doc); }
  function open() { if (!el) build(); clearTimeout(clT); lastFocus = document.activeElement; show(el); }
  function close() { if (doc && !doc.hidden) closeDoc(); clT = hide(el, () => lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true })); }
  window.PSAbout = { open, close, doc: openDoc };
})();
