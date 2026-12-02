/* PROJECT SIGNAL — DECK ROUTES (audit pass 1, 2026-12-01).
   Gives the Intel Deck, the Encounter Atlas and Other Earths an address (#intel, #atlas, #other-earths), so
   the browser's Back button (and the iPhone back swipe) closes the deck instead of leaving the site, and a
   link to a deck opens it. First Contact, the Long Watch and the Vault already manage their own addresses.
   This file only watches: it never changes how a deck opens or closes. */
(() => {
  'use strict';
  const shell = () => document.getElementById('atlas-shell');
  const DECKS = {
    intel: { open: () => document.body.classList.contains('stream-active'), close: () => { const b = document.getElementById('stream-close'); b && b.click(); }, launch: () => { const b = document.getElementById('refresh'); b && b.click(); } },
    atlas: { open: () => { const e = shell(); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; }, close: () => { const b = document.getElementById('atlas-exit'); b && b.click(); }, launch: () => { const b = document.getElementById('atlas-launch'); b && b.click(); } },
    'other-earths': { open: () => document.documentElement.classList.contains('oe-open'), close: () => { try { window.PSOtherEarths.close(); } catch {} } }
  };
  const base = () => location.pathname + location.search;
  const mine = h => Object.keys(DECKS).find(k => h === '#' + k || h.startsWith('#' + k + '/'));
  let pushed = null, was = {};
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
