/* THE SKY TONIGHT: the page-side half. Loads the orbital data file, keeps the last copy on the device, and runs the
   calculations in a worker (sky-engine.js) so the screen never stalls.

   PRIVACY, the rules this file keeps:
   1. The position never leaves the device. The only network request made here is for data/sky/elements.json, a file
      that is the same for everyone and is asked for with no parameters. tools/sky/test-privacy.mjs fails if a latitude
      or longitude ever appears in a request.
   2. The position is rounded to 0.1 degree (about 11 km) before it is used or stored.
   3. It is stored only in this browser's own storage under 'ps-sky-place', outside the agent record, so it is never
      part of an export, a backup code or a sync. PSSky.forget() removes it. */
(() => {
  'use strict';
  const ME = document.currentScript, VER = ME && ME.src && (ME.src.match(/[?&]v=([\w.-]+)/) || [])[1] || '';
  const BASE = ME && ME.src ? ME.src.replace(/sky-data\.js.*$/, '') : 'sky/';
  const K_EL = 'ps-sky-elements', K_PLACE = 'ps-sky-place', REFRESH = 2 * 3600e3; // the source updates every two hours at most
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, del(k) { try { localStorage.removeItem(k); } catch {} } };
  const round1 = x => Math.round(x * 10) / 10;

  // ---------- place ----------
  /* {lat, lon, name, source: 'device' | 'city' | 'manual'} with lat and lon already rounded */
  function place() { const p = ls.get(K_PLACE); return p && isFinite(p.lat) && isFinite(p.lon) ? p : null; }
  function setPlace(p) {
    const lat = round1(+p.lat), lon = round1(+p.lon);
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new Error('That is not a place on Earth.');
    const v = { lat, lon, name: p.name ? String(p.name).slice(0, 60) : '', source: p.source || 'manual', set: new Date().toISOString().slice(0, 10) };
    ls.set(K_PLACE, v); return v;
  }
  function forget() { ls.del(K_PLACE); }

  // ---------- orbital data: site first, then the copy kept on this device, then nothing (planets still work) ----------
  let elements = null, loading = null, asked = 0;
  const ok = d => d && Array.isArray(d.sats) && d.fetched;
  const newer = (a, b) => !ok(b) ? a : !ok(a) ? b : (Date.parse(a.fetched) >= Date.parse(b.fetched) ? a : b);
  function loadElements(force) {
    if (!elements) elements = ok(ls.get(K_EL)) ? ls.get(K_EL) : null;
    if (loading) return loading;
    if (!force && elements && Date.now() - asked < REFRESH) return Promise.resolve(elements);
    asked = Date.now();
    loading = fetch(BASE.replace(/sky\/$/, '') + 'data/sky/elements.json', { cache: 'no-cache', credentials: 'omit' })
      .then(r => r.ok ? r.json() : null).catch(() => null)
      .then(d => { loading = null; if (ok(d)) { const best = newer(d, elements); if (best !== elements) { elements = best; ls.set(K_EL, best); } } return elements; });
    return loading;
  }

  // ---------- worker ----------
  let worker = null, seq = 0; const waiting = new Map();
  function start() {
    if (worker) return worker;
    worker = new Worker(BASE + 'sky-engine.js' + (VER ? '?v=' + VER : ''));
    worker.onmessage = e => { const m = e.data || {}, w = waiting.get(m.id); if (!w) return; waiting.delete(m.id); m.ok ? w.res(m.result) : w.rej(new Error(m.error || 'The sky could not be worked out.')); };
    worker.onerror = e => { const err = new Error(e && e.message || 'The sky could not be worked out.'); for (const w of waiting.values()) w.rej(err); waiting.clear(); stop(); };
    return worker;
  }
  /* called when the screen closes: no worker, no timers and no memory are left behind */
  function stop() { if (worker) { try { worker.terminate(); } catch {} worker = null; } for (const w of waiting.values()) w.rej(new Error('closed')); waiting.clear(); }
  const ask = (cmd, args) => new Promise((res, rej) => { const id = ++seq; waiting.set(id, { res, rej }); try { start().postMessage({ id, cmd, args }); } catch (e) { waiting.delete(id); rej(e); } });

  /* tonight({lat, lon, date}) -> the engine's answer for the 24 hours after `date` (default now) */
  async function tonight(q) {
    q = q || {}; const p = isFinite(q.lat) && isFinite(q.lon) ? q : place();
    if (!p) throw new Error('No place has been chosen.');
    const el = await loadElements();
    return ask('tonight', { lat: round1(+p.lat), lon: round1(+p.lon), date: q.date ? new Date(q.date).toISOString() : null, elements: el });
  }
  /* skyAt({lat, lon, date}) -> where the Sun, Moon and planets stand at one moment (for the time scrubber) */
  function skyAt(q) { const p = isFinite(q.lat) && isFinite(q.lon) ? q : place(); if (!p) return Promise.reject(new Error('No place has been chosen.')); return ask('skyAt', { lat: round1(+p.lat), lon: round1(+p.lon), date: q.date ? new Date(q.date).toISOString() : null }); }

  const CREDITS = 'Orbital data: CelesTrak (celestrak.org), from U.S. Space Force catalogue data. Planet and Moon positions: Astronomy Engine (MIT). Satellite propagation: satellite.js (MIT). Meteor showers: International Meteor Organization.';
  window.PSSky = { tonight, skyAt, place, setPlace, forget, stop, loadElements, dataInfo: () => elements ? { fetched: elements.fetched, source: elements.source, count: elements.sats.length } : null, CREDITS, round1 };
})();
