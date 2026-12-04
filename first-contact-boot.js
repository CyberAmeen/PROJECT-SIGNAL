/* PROJECT SIGNAL — FIRST CONTACT boot (eager, small). The featured Mission Control tile for Cadets,
   its state (new → in progress → BRIEFED), and the lazy loader for the deck itself. Deep link: #first-contact. */
(() => {
  'use strict';
  const V = '20261204i1';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loading = null;
  const css = () => new Promise(res => { if (document.getElementById('fc-css')) return res(); const l = document.createElement('link'); l.id = 'fc-css'; l.rel = 'stylesheet'; l.href = 'first-contact.css?v=' + V; l.onload = res; l.onerror = res; document.head.appendChild(l); });
  const js = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?v=' + V; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const load = () => loading || (loading = Promise.all([css(), js('first-contact-data.js').then(() => js('first-contact.js'))]).catch(e => { loading = null; throw e; }));
  const st = () => { const A = window.PSAgent; const fc = A ? A.fc : { ch: {} }; const MINS = [2, 3, 3, 3, 3, 2, 3, 2], ch = fc.ch || {}; let next = 1; while (next <= 8 && ch[next]) next++; return { rank: A ? A.rank : 'cadet', done: Object.keys(ch).length, briefed: !!fc.briefed, next, left: MINS.reduce((t, m, k) => t + (ch[k + 1] ? 0 : m), 0) }; };
  const ring = n => { const c = 2 * Math.PI * 15, f = Math.min(1, n / 8); return `<svg class="fc-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 18 18)"/><text x="18" y="21.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="currentColor" font-family="Oxanium,ui-sans-serif">${n}/8</text></svg>`; };
  const insignia = `<svg class="fc-insignia" viewBox="0 0 40 40" aria-hidden="true"><g class="fc-orbit"><ellipse cx="20" cy="20" rx="17.5" ry="7" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".75"/><circle cx="37.5" cy="20" r="1.9" fill="currentColor"/></g><g class="fc-orbit fc-orbit2"><ellipse cx="20" cy="20" rx="17.5" ry="7" fill="none" stroke="currentColor" stroke-width="1" opacity=".45" transform="rotate(60 20 20)"/></g><path d="M20 8.5l3 6.6 7.1.8-5.3 4.8 1.5 7-6.3-3.6-6.3 3.6 1.5-7-5.3-4.8 7.1-.8z" fill="currentColor"/><path d="M13 29.5l7 3.6 7-3.6M13 33l7 3.4 7-3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function paint(b) {
    const s = st(); b.classList.toggle('is-new', !s.briefed && s.done === 0 && s.rank === 'cadet'); b.classList.toggle('is-briefed', s.briefed);
    const right = b.querySelector('.fc-launch-right');
    right.innerHTML = s.briefed ? `<span class="fc-briefed">${window.PSI ? PSI('seal', 'fc') : ''}<b>BRIEFED</b></span>` : s.done ? ring(s.done) : `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M6 22L22 6M10 6h12v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    b.querySelector('.fc-sub').textContent = s.briefed ? 'Briefing complete — revisit any chapter.' : s.done ? `Chapter ${Math.min(8, s.next)} of 8 · ${s.left} min left` : 'New to all this? Start here, Cadet.';
    const tag = b.querySelector('.ps-deck-tag'); if (tag) { tag.textContent = s.briefed ? 'FIRST CONTACT · CADET TRAINING' : 'START HERE · CADET TRAINING'; tag.classList.toggle('fc-start', !s.briefed); }
    b.setAttribute('aria-label', `First Contact, cadet training. ${s.briefed ? 'Briefed.' : s.done ? s.done + ' of 8 chapters complete.' : 'New to all this? Start here.'}`);
  }
  function mount() {
    const grid = document.querySelector('.bridge-console'); if (!grid) return;
    const existing = document.getElementById('fc-launch'); if (existing) { if (existing.dataset.fcBound) return; existing.dataset.fcBound = '1'; bind(existing); return; }
    const b = document.createElement('button'); b.type = 'button'; b.id = 'fc-launch'; b.className = 'fc-launch ps-portal ps-portal--fc';
    b.innerHTML = `<span>${insignia}<span class="ps-portal-text"><small class="ps-deck-tag">FIRST CONTACT · CADET TRAINING</small><b>FIRST CONTACT</b><em class="fc-sub"></em></span></span><i class="fc-holo" aria-hidden="true"></i><span class="fc-launch-right"></span>`;
    const first = grid.querySelector('.ps-portal'); first ? grid.insertBefore(b, first) : grid.appendChild(b);
    b.dataset.fcBound = '1'; bind(b);
  }
  function bind(b) {
    paint(b);
    if (window.PSAgent) window.PSAgent.on(() => paint(b));
    b.addEventListener('click', () => { try { window.SignalAudio && window.SignalAudio.unlock(); } catch {} const s = st(); go(!s.briefed && s.done && s.next <= 8 ? { ch: s.next } : undefined); });
    const warm = () => (window.requestIdleCallback || setTimeout)(() => { load().catch(() => {}); beamJs().catch(() => {}); }, { timeout: 800 });
    b.addEventListener('pointerenter', warm, { once: true, passive: true }); b.addEventListener('touchstart', warm, { once: true, passive: true });
  }
  const beamJs = () => window.PSBeam ? Promise.resolve() : js('fc-beam.js');
  async function go(opts) {
    const b = document.getElementById('fc-launch'); b && b.classList.add('is-loading');
    // CLEAN SIGNAL part 2: the first visit of a session from Mission Control is a beam-up into the ship
    let first = false; try { first = !sessionStorage.getItem('ps-fc-in'); } catch {}
    if (first && !(opts && opts.ch) && !document.querySelector('.fcb')) {
      try {
        const ready = load();
        await beamJs(); b && b.classList.remove('is-loading');
        let opened = null;
        await window.PSBeam.play({ onArrive: () => { opened = ready.then(() => window.PSFirstContact && window.PSFirstContact.open(Object.assign({}, opts, { beamed: true }))); } });
        if (opened) await opened; return;
      } catch {}
    }
    try { await load(); window.PSFirstContact && window.PSFirstContact.open(opts); }
    catch { const s = b && b.querySelector('.fc-sub'); if (s) s.textContent = 'Connection lost — tap to try again.'; }
    finally { b && b.classList.remove('is-loading'); }
  }
  window.__fcOpen = go; window.__fcLoad = load;
  // tile styles now live in hub-spectacle.css (static) so the tile has its final size at first paint
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  if (/^#first-contact/.test(location.hash)) { const start = () => go(); if (document.getElementById('power-gate')) addEventListener('pg:done', () => setTimeout(start, 450), { once: true }); else setTimeout(start, 400); }
})();
