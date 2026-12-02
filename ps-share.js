/* PROJECT SIGNAL — one Share action for every record (ART DIRECTOR). Any element with data-ps-share="<deck>/<id>"
   shares that record's share page (s/<deck>/<id>/), which carries its own preview card and opens the record in the app.
   Uses the system share sheet where there is one; otherwise copies the link. */
(() => {
  'use strict';
  const BASE = 'https://cyberameen.github.io/PROJECT-SIGNAL/s/';
  let tip, tt = 0;
  const say = m => {
    if (!tip) { tip = document.createElement('div'); tip.className = 'ps-share-toast'; tip.setAttribute('role', 'status'); document.body.appendChild(tip); }
    tip.textContent = m; tip.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => tip.classList.remove('on'), 2200);
  };
  document.addEventListener('click', async ev => {
    const b = ev.target.closest && ev.target.closest('[data-ps-share]'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    const url = BASE + b.dataset.psShare.split('/').map(encodeURIComponent).join('/') + '/', title = b.dataset.title || 'Project Signal';
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title, text: title + ' — Project Signal', url }); return; } }
    catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); say('Link copied'); } catch { say(url); }
  }, true);
})();
