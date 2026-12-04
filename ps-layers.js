/* PROJECT SIGNAL — LAYERS (first ten minutes, pass 2).
   Sheets that open on top of a screen (Daily Decrypt, the Agent File, a Signal fragment, the Intel Deck's Saved and
   Archive panels) get a history entry of their own, so the iPhone back swipe closes the top sheet first instead of
   the deck underneath it. This file only watches: it never changes how a sheet opens or closes.
   Loaded early so its popstate listener runs before every deck's. Revert: remove the script tag from index.html. */
(() => {
  'use strict';
  const KINDS = [
    { sel: '.hk-modal', open: el => !el.hidden && el.classList.contains('in'), close: el => { const x = el.querySelector('[data-x]'); x && x.click(); } },
    { sel: '.ix-sheet', open: el => !el.hidden && el.classList.contains('open'), close: el => { const x = el.querySelector('[data-ix-sheet-close]'); x && x.click(); } }
  ];
  const kindOf = el => KINDS.find(k => el.matches && el.matches(k.sel));
  const stack = [];            // open sheets, oldest first: { el, id }
  let seq = 0, pushes = 0, skip = 0;
  const realPush = history.pushState.bind(history);
  history.pushState = function () { pushes++; return realPush.apply(history, arguments); };
  const topId = () => (history.state && history.state.psLayer) || 0;
  // a reload keeps history.state: drop a sheet marker that no longer has a sheet
  try { if (topId()) { const s = Object.assign({}, history.state); delete s.psLayer; history.replaceState(Object.keys(s).length ? s : null, '', location.href); } } catch {}

  function opened(el) {
    if (stack.some(s => s.el === el)) return;
    const id = ++seq; stack.push({ el, id });
    try { realPush(Object.assign({}, history.state, { psLayer: id }), '', location.href); } catch {}
  }
  function closed(el) {
    const i = stack.findIndex(s => s.el === el); if (i < 0) return;
    const { id } = stack[i]; stack.splice(i, 1);
    // closed by its own button: step back over its entry, unless something else has navigated in the meantime
    const mark = pushes;
    setTimeout(() => { if (pushes === mark && topId() === id) { skip++; history.back(); } }, 380);
  }
  function check(el) { const k = kindOf(el); if (!k) return; (k.open(el) ? opened : closed)(el); }

  addEventListener('popstate', e => {
    if (skip > 0) { skip--; e.stopImmediatePropagation(); return; }
    const id = topId();
    // Back (or the edge swipe) with a sheet open: close the newest sheet that history no longer holds
    const gone = stack.filter(s => s.id > id);
    if (gone.length) {
      e.stopImmediatePropagation();
      for (const s of gone.reverse()) { const i = stack.indexOf(s); if (i >= 0) stack.splice(i, 1); const k = kindOf(s.el); try { k && k.close(s.el); } catch {} }
      return;
    }
    // landed on the entry of a sheet that already closed itself: keep going back
    if (id && !stack.some(s => s.id === id)) { e.stopImmediatePropagation(); skip++; history.back(); }
  });

  const attr = new MutationObserver(ms => { for (const m of ms) check(m.target); });
  const adopt = el => { if (el.nodeType !== 1 || !kindOf(el) || el.__psLayer) return; el.__psLayer = 1; attr.observe(el, { attributes: true, attributeFilter: ['class', 'hidden'] }); check(el); };
  const kids = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) adopt(n); });
  const boot = () => {
    kids.observe(document.body, { childList: true });
    const st = document.getElementById('stream-shell'); if (st) kids.observe(st, { childList: true, subtree: true });
    document.querySelectorAll(KINDS.map(k => k.sel).join(',')).forEach(adopt);
  };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.PSLayers = { get depth() { return stack.length; } };
})();
