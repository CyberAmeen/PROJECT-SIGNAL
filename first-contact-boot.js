/* PROJECT SIGNAL — FIRST CONTACT boot (eager, small). The featured Mission Control tile for Cadets,
   its state (new → in progress → BRIEFED), and the lazy loader for the deck itself. Deep link: #first-contact. */
(() => {
  'use strict';
  const V = '20261128f1';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loading = null;
  const css = () => new Promise(res => { if (document.getElementById('fc-css')) return res(); const l = document.createElement('link'); l.id = 'fc-css'; l.rel = 'stylesheet'; l.href = 'first-contact.css?v=' + V; l.onload = res; l.onerror = res; document.head.appendChild(l); });
  const js = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?v=' + V; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const load = () => loading || (loading = Promise.all([css(), js('first-contact-data.js').then(() => js('first-contact.js'))]).catch(e => { loading = null; throw e; }));
  const st = () => { const A = window.PSAgent; const fc = A ? A.fc : { ch: {} }; return { rank: A ? A.rank : 'cadet', done: Object.keys(fc.ch || {}).length, briefed: !!fc.briefed }; };
  const ring = n => { const c = 2 * Math.PI * 15, f = Math.min(1, n / 8); return `<svg class="fc-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 18 18)"/><text x="18" y="21.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="currentColor" font-family="Oxanium,ui-sans-serif">${n}/8</text></svg>`; };
  const insignia = `<svg class="fc-insignia" viewBox="0 0 40 40" aria-hidden="true"><g class="fc-orbit"><ellipse cx="20" cy="20" rx="17.5" ry="7" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".75"/><circle cx="37.5" cy="20" r="1.9" fill="currentColor"/></g><g class="fc-orbit fc-orbit2"><ellipse cx="20" cy="20" rx="17.5" ry="7" fill="none" stroke="currentColor" stroke-width="1" opacity=".45" transform="rotate(60 20 20)"/></g><path d="M20 8.5l3 6.6 7.1.8-5.3 4.8 1.5 7-6.3-3.6-6.3 3.6 1.5-7-5.3-4.8 7.1-.8z" fill="currentColor"/><path d="M13 29.5l7 3.6 7-3.6M13 33l7 3.4 7-3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function paint(b) {
    const s = st(); b.classList.toggle('is-new', !s.briefed && s.done === 0 && s.rank === 'cadet'); b.classList.toggle('is-briefed', s.briefed);
    const right = b.querySelector('.fc-launch-right');
    right.innerHTML = s.briefed ? `<span class="fc-briefed">${window.PSI ? PSI('seal', 'fc') : ''}<b>BRIEFED</b></span>` : s.done ? ring(s.done) : `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M6 22L22 6M10 6h12v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    b.querySelector('.fc-sub').textContent = s.briefed ? 'Briefing complete — revisit any chapter.' : s.done ? `Resume your briefing · chapter ${Math.min(8, s.done + 1)} of 8` : 'New to all this? Start here, Cadet.';
    b.setAttribute('aria-label', `First Contact, cadet training. ${s.briefed ? 'Briefed.' : s.done ? s.done + ' of 8 chapters complete.' : 'New to all this? Start here.'}`);
  }
  function mount() {
    const grid = document.querySelector('.bridge-console'); if (!grid || document.getElementById('fc-launch')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'fc-launch'; b.className = 'fc-launch ps-portal ps-portal--fc';
    b.innerHTML = `<span>${insignia}<span class="ps-portal-text"><small class="ps-deck-tag">FIRST CONTACT · CADET TRAINING</small><b>FIRST CONTACT</b><em class="fc-sub"></em></span></span><i class="fc-holo" aria-hidden="true"></i><span class="fc-launch-right"></span>`;
    const first = grid.querySelector('.ps-portal'); first ? grid.insertBefore(b, first) : grid.appendChild(b);
    paint(b);
    if (window.PSAgent) window.PSAgent.on(() => paint(b));
    b.addEventListener('click', () => { try { window.SignalAudio && window.SignalAudio.unlock(); } catch {} go(); });
    const warm = () => (window.requestIdleCallback || setTimeout)(() => load().catch(() => {}), { timeout: 800 });
    b.addEventListener('pointerenter', warm, { once: true, passive: true }); b.addEventListener('touchstart', warm, { once: true, passive: true });
  }
  async function go(opts) {
    const b = document.getElementById('fc-launch'); b && b.classList.add('is-loading');
    try { await load(); window.PSFirstContact && window.PSFirstContact.open(opts); }
    catch { const s = b && b.querySelector('.fc-sub'); if (s) s.textContent = 'Connection lost — tap to try again.'; }
    finally { b && b.classList.remove('is-loading'); }
  }
  window.__fcOpen = go; window.__fcLoad = load;
  const css0 = `.bridge-console .ps-portal.ps-portal--fc{grid-column:1/-1;--pp-h:104px;--pp-grad:linear-gradient(112deg,#071338 0%,#0c2a7a 30%,#1d5be0 58%,#59b7ff 82%,#d9f1ff 100%);--pp-ink:#f2f8ff;--pp-edge:#bfe3ff;--pp-glow:90,170,255;--pp-glow2:200,235,255;--pp-chip:rgba(255,255,255,.16);--pp-delay:5.4s;position:relative;overflow:hidden}
.bridge-console .ps-portal--fc .ps-portal-text{font-size:clamp(12px,4.6cqi,18px)!important}
.bridge-console .ps-portal--fc .ps-portal-text b{font-size:1.18em;letter-spacing:.14em}
.bridge-console .ps-portal--fc .ps-deck-tag{color:#bfe3ff;opacity:.95!important}
.bridge-console .ps-portal--fc .fc-sub{font:600 max(10.5px,.62em)/1.3 ui-sans-serif,system-ui,-apple-system,sans-serif;font-style:normal;letter-spacing:.01em;color:#e6f4ff;opacity:.92;white-space:normal;text-transform:none}
.bridge-console .ps-portal--fc>span:first-child>svg.fc-insignia{width:52px!important;height:52px!important;flex:0 0 52px;color:#fff;filter:drop-shadow(0 0 8px rgba(120,190,255,.7))}
.fc-insignia .fc-orbit{transform-origin:20px 20px;animation:fc-orbit 9s linear infinite}.fc-insignia .fc-orbit2{animation-duration:14s;animation-direction:reverse}
@keyframes fc-orbit{to{transform:rotate(360deg)}}
.fc-holo{position:absolute;inset:0;pointer-events:none;z-index:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 4px);mask:linear-gradient(90deg,transparent,#000 40%,#000 60%,transparent);-webkit-mask:linear-gradient(90deg,transparent,#000 40%,#000 60%,transparent);opacity:.55}
.fc-holo::after{content:'';position:absolute;left:0;right:0;height:38%;top:-40%;background:linear-gradient(180deg,transparent,rgba(190,230,255,.28),transparent);animation:fc-scan 4.2s cubic-bezier(.5,0,.5,1) infinite}
@keyframes fc-scan{to{top:105%}}
.bridge-console .ps-portal--fc .fc-launch-right{width:auto!important;min-width:38px;height:auto!important;padding:4px;border-radius:12px!important;display:grid!important;place-items:center;color:#fff;position:relative;z-index:1}
.fc-launch-right>svg{width:22px;height:22px}
.fc-ring{width:40px!important;height:40px!important}
.fc-briefed{display:grid;place-items:center;gap:2px;font:800 9px/1 Oxanium,ui-sans-serif;letter-spacing:.18em}.fc-briefed .psi{width:22px;height:22px}
.ps-portal--fc.is-new{animation:fc-glow 2.8s ease-in-out infinite}
@keyframes fc-glow{0%,100%{box-shadow:0 0 0 1px rgba(160,215,255,.35),0 10px 30px rgba(40,110,255,.25)}50%{box-shadow:0 0 0 1px rgba(200,235,255,.7),0 0 38px rgba(90,170,255,.55),0 10px 30px rgba(40,110,255,.35)}}
.ps-portal--fc.is-loading{filter:saturate(.7) brightness(.9)}
.ag-pill.is-cadet{border-color:rgba(140,200,255,.55);background:linear-gradient(135deg,rgba(20,50,120,.6),rgba(10,26,70,.55));color:#e6f3ff}
@media (prefers-reduced-motion:reduce){.fc-insignia .fc-orbit,.fc-holo::after,.ps-portal--fc.is-new{animation:none!important}}`;
  const st0 = document.createElement('style'); st0.id = 'fc-boot-css'; st0.textContent = css0; document.head.appendChild(st0);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  if (/^#first-contact/.test(location.hash)) { const start = () => go(); if (document.getElementById('power-gate')) addEventListener('pg:done', () => setTimeout(start, 450), { once: true }); else setTimeout(start, 400); }
})();
