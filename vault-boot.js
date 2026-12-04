/* PROJECT SIGNAL — THE VAULT boot (eager, ~1 KB). The archive (styles, data, engine, page scans) loads on the first press. */
(() => {
  'use strict';
  const V = '20261204t1', btn = document.getElementById('vault-launch'); if (!btn) return;
  let loading = null;
  const css = () => new Promise(res => { if (document.getElementById('vault-css')) return res(); const l = document.createElement('link'); l.id = 'vault-css'; l.rel = 'stylesheet'; l.href = 'vault.css?v=' + V; l.onload = res; l.onerror = res; document.head.appendChild(l); });
  const js = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?v=' + V; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const load = () => loading || (loading = Promise.all([css(), js('vault-data.js').then(() => js('vault.js'))]).catch(e => { loading = null; throw e; }));
  window.__vaultLoad = load;
  const go = async opts => {
    btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true');
    try { await load(); window.PSVault && window.PSVault.open(opts); }
    catch { const b = btn.querySelector('.ps-portal-text b:last-child'); b.textContent = 'TRY AGAIN'; setTimeout(() => { b.textContent = 'THE VAULT'; }, 2400); }
    finally { btn.classList.remove('is-loading'); btn.removeAttribute('aria-busy'); }
  };
  window.__vaultOpen = go; // deep links from the Agent File, Decrypt, Long Watch, Atlas
  btn.addEventListener('click', () => { try { window.SignalAudio && window.SignalAudio.unlock(); } catch {} go(); });
  const warm = () => { (window.requestIdleCallback || setTimeout)(() => load().catch(() => {}), { timeout: 600 }); };
  btn.addEventListener('pointerenter', warm, { once: true, passive: true });
  btn.addEventListener('touchstart', warm, { once: true, passive: true });
  if (/^#vault(\/|$)/.test(location.hash)) {
    const doc = location.hash.split('/')[1]; try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    const start = () => go(doc ? { doc } : undefined);
    if (document.getElementById('power-gate')) { addEventListener('pg:done', () => setTimeout(start, 450), { once: true }); setTimeout(() => dispatchEvent(new Event('ps:quickboot')), 60); }
    else setTimeout(start, 300);
  }
})();
