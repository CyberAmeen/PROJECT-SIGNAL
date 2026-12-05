/* PROJECT SIGNAL — DECK ROUTES (audit pass 1, 2026-12-01).
   Gives the Intel Deck, the Encounter Atlas and Other Earths an address (#intel, #atlas, #other-earths), so
   the browser's Back button (and the iPhone back swipe) closes the deck instead of leaving the site, and a
   link to a deck opens it. First Contact, the Long Watch and the Vault already manage their own addresses.
   This file only watches: it never changes how a deck opens or closes.
   EXIT FIX (2026-12-03): the address is now set the moment a launch button is pressed, while Mission Control is still on
   screen. Safari snapshots the page for the history entry being left at the moment of pushState, and shows that snapshot
   during the iPhone back swipe; setting the address mid-entrance made that snapshot a frozen warp frame. On Back, every
   deck now leaves instantly (no exit animation, transitions suppressed for two frames) and heavy teardown waits for idle. */
(() => {
  'use strict';
  const shell = () => document.getElementById('atlas-shell');
  const DECKS = {
    intel: { open: () => document.body.classList.contains('stream-active'), close: () => { const b = document.getElementById('stream-close'); b && b.click(); }, launch: () => { const b = document.getElementById('refresh'); b && b.click(); } },
    atlas: { open: () => { const e = shell(); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; }, close: () => { const b = document.getElementById('atlas-exit'); b && b.click(); }, launch: () => { const b = document.getElementById('atlas-launch'); b && b.click(); } },
    'other-earths': { open: () => document.documentElement.classList.contains('oe-open'), close: () => { try { window.PSOtherEarths.close({ instant: true }); } catch {} } },
    sky: { open: () => document.documentElement.classList.contains('sky-open'), close: () => { try { window.PSSkyDeck.close({ instant: true }); } catch {} } }
  };
  let pushed = null;
  const base = () => location.pathname + location.search;
  try { history.scrollRestoration = 'manual'; } catch {}
  // decks that keep their own address still want it set early; they adopt it when they open
  const LAUNCH = { refresh: 'intel', 'open-stream': 'intel', 'nav-stream': 'intel', 'atlas-launch': 'atlas', 'oe-launch': 'other-earths', 'sky-launch': 'sky', 'fc-launch': 'first-contact', 'lw-launch': 'long-watch', 'vault-launch': 'vault' };
  const OWN = ['first-contact', 'long-watch', 'vault'];
  let early = null, earlyT = 0;
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest(Object.keys(LAUNCH).map(id => '#' + id).join(','));
    if (!b || location.hash) return;
    const k = LAUNCH[b.id];
    try { history.pushState({ psDeck: k }, '', base() + '#' + k); } catch { return; }
    if (DECKS[k]) pushed = k; early = k;
    clearTimeout(earlyT); earlyT = setTimeout(() => { // the deck never opened (load failed): drop the dangling address
      if (early === k && location.hash === '#' + k && !(DECKS[k] ? DECKS[k].open() : document.querySelector(k === 'vault' ? 'body.vault-open' : k === 'long-watch' ? 'body.lw-open' : 'html.fc-open'))) { try { history.replaceState(null, '', base()); } catch {} if (pushed === k) pushed = null; }
      early = null;
    }, 30000);
  }, true);
  // a quiet exit: no fades or exit animations for two frames while iOS finishes its own back animation
  const quiet = () => {
    const H = document.documentElement; H.classList.add('ps-instant');
    requestAnimationFrame(() => requestAnimationFrame(() => H.classList.remove('ps-instant')));
  };
  { const st = document.createElement('style'); st.textContent = 'html.ps-instant *,html.ps-instant *::before,html.ps-instant *::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important}'; document.head.appendChild(st); }
  window.PSRoutes = { quiet, get popping() { return popping; } };
  let popping = false;
  addEventListener('popstate', () => { popping = true; quiet(); setTimeout(() => { popping = false; }, 0); });
  // Forward swipe (iPhone app): history can land on a deck's address while that deck is closed. A deck address with
  // nothing behind it is cleared, so the address bar and Back never disagree with what is on screen.
  addEventListener('popstate', () => setTimeout(() => {
    const m = location.hash.match(/^#(intel|atlas|other-earths|sky|first-contact|long-watch|vault)(?:\/|$)/); if (!m) return;
    const k = m[1], H = document.documentElement, B = document.body;
    const open = DECKS[k] ? DECKS[k].open() : k === 'vault' ? B.classList.contains('vault-open') : k === 'long-watch' ? B.classList.contains('lw-open') : H.classList.contains('fc-open');
    if (!open && early !== k) { try { history.replaceState(null, '', base()); } catch {} }
  }, 350));
  const mine = h => Object.keys(DECKS).find(k => h === '#' + k || h.startsWith('#' + k + '/'));
  let was = {};
  function sync() {
    for (const k in DECKS) {
      const now = DECKS[k].open();
      if (now && !was[k]) {
        // opened: give it an address, unless another deck's address is already showing
        if (!location.hash || mine(location.hash)) { try { history[mine(location.hash) === k ? 'replaceState' : 'pushState']({ psDeck: k }, '', base() + '#' + k); pushed = k; } catch {} }
      } else if (!now && was[k] && pushed === k) {
        // closed from its own button: clear the address without navigating (no race with a deck opening next)
        pushed = null; try { if (mine(location.hash) === k) history.replaceState(null, '', base()); } catch {}
      }
      was[k] = now;
    }
  }
  addEventListener('popstate', () => {
    if (!pushed) return;
    if (mine(location.hash) === pushed) return;
    const k = pushed; pushed = null; was[k] = false;
    if (DECKS[k].open()) DECKS[k].close();
  });
  const mo = new MutationObserver(sync);
  const watch = () => {
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    const e = shell(); if (e) mo.observe(e, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    // a link straight to #intel or #atlas opens that deck once the power gate has finished
    // links from the share pages: #atlas/<case id> and #long-watch/<entry id> open that exact record
    const deep = location.hash.match(/^#(atlas|long-watch)\/([a-z0-9_-]+)$/i);
    if (deep) {
      try { history.replaceState(null, '', base()); } catch {}
      const go = () => { try { window.PSNav && window.PSNav.go(deep[1] === 'atlas' ? 'atlas' : 'watch', deep[2]); } catch {} };
      if (document.getElementById('power-gate')) addEventListener('pg:done', () => setTimeout(go, 500), { once: true }); else setTimeout(go, 450);
      sync(); return;
    }
    const k = mine(location.hash);
    if (k && DECKS[k].launch) {
      try { history.replaceState(null, '', base()); } catch {}
      const start = () => DECKS[k].launch();
      if (document.getElementById('power-gate')) addEventListener('pg:done', () => setTimeout(start, 450), { once: true }); else setTimeout(start, 400);
    }
    sync();
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', watch); else watch();
})();
