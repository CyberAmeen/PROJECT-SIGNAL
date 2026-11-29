/* PROJECT SIGNAL — HOOKED: ANOMALIES. 47 playful, clearly fictional collectibles that drift across Mission Control, the Intel, Atlas,
 * Watch and Vault Decks, the globe, First Contact and Other Earths. One random number per visit decides a spawn; art and styles load only when one appears.
 * Never evidence, never on top of a control, never in the way: the layer ignores taps except on the anomaly itself. */
(() => {
  'use strict';
  const TIERS = { common: { odds: 12, label: 'COMMON' }, uncommon: { odds: 30, label: 'UNCOMMON' }, rare: { odds: 80, label: 'RARE' }, legendary: { odds: 200, label: 'LEGENDARY' }, mythic: { odds: 600, label: 'MYTHIC' } };
  const ORDER = ['mythic', 'legendary', 'rare', 'uncommon', 'common'];
  // [id, name, tier, where (hub|intel|atlas|world|lw|vault|fc|decrypt|any), condition, art, line]
  const L = [
    ['mote', 'Drift Mote', 'common', 'hub', '', 'mote', 'A speck of light that seems to be looking for something.'],
    ['moth', 'Static Moth', 'common', 'intel', '', 'moth', 'Feeds on the hiss between stations.'],
    ['pin', 'Grid Ghost', 'common', 'atlas', '', 'pin', 'A map pin that forgot where it belonged.'],
    ['wisp', 'Ink Wisp', 'common', 'lw', '', 'wisp', 'Escaped from a margin note, centuries ago.'],
    ['ping', 'Lost Ping', 'common', 'atlas', '', 'ping', 'A sonar ring still looking for its echo.'],
    ['dust', 'Dust Saucer', 'common', 'hub', '', 'saucer', 'Small enough to land on a fingertip.'],
    ['mite', 'Page Mite', 'common', 'lw', '', 'mite', 'Has read every record in the archive. Twice.'],
    ['blip', 'Stray Blip', 'common', 'intel', '', 'blip', 'One pixel that refused to stay in its row.'],
    ['fly', 'Signal Firefly', 'common', 'any', 'night', 'fly', 'Blinks in prime numbers. Only after dark.'],
    ['orb', 'Pocket Orbiter', 'uncommon', 'hub', '', 'orbiter', 'Keeps a very small, very serious orbit.'],
    ['cat', 'Glitch Cat', 'uncommon', 'intel', '', 'cat', 'Sits on the warmest transmission.'],
    ['comp', 'Wandering Compass', 'uncommon', 'atlas', '', 'compass', 'Points at whoever is watching.'],
    ['fish', 'Lantern Fish', 'uncommon', 'lw', '', 'fish', 'Swims through old skies with its own light.'],
    ['ring', 'Ring Ship', 'uncommon', 'hub', '', 'ringship', 'All hull, no middle.'],
    ['twin', 'Radar Twin', 'uncommon', 'atlas', '', 'twin', 'Two echoes that always arrive together.'],
    ['cand', 'Archive Candle', 'uncommon', 'lw', 'night', 'candle', 'Burns only when the reading room is dark.'],
    ['crane', 'Paper Crane', 'uncommon', 'decrypt', '', 'crane', 'Folded from a redacted page.'],
    ['eel', 'Aurora Eel', 'rare', 'atlas', 'night', 'eel', 'Rides the night-side of the map.'],
    ['bug', 'Chrono Beetle', 'rare', 'lw', '', 'beetle', 'Its shell ticks. It is always slightly late.'],
    ['squid', 'Prism Squid', 'rare', 'intel', '', 'squid', 'Splits every headline into seven colours.'],
    ['whale', 'Cloud Whale', 'rare', 'hub', '', 'whale', 'Sings below the range of the array.'],
    ['jack', "Jack-o'-Light", 'rare', 'any', 'date:10-31', 'jack', 'Appears one night a year.'],
    ['cup', 'Teacup Saucer', 'rare', 'hub', 'date:06-24,07-02', 'teacup', 'Only on World UFO Day. Mind the handle.'],
    ['stag', 'Star Stag', 'legendary', 'lw', 'night', 'stag', 'Its antlers are a constellation no one has named.'],
    ['stamp', 'Rogue Stamp', 'common', 'vault', '', 'stamp', 'An APPROVED stamp that approves of nothing in particular.'],
    ['clip', 'Paper-Clip Drone', 'common', 'vault', '', 'clip', 'Holds three secrets together. Loosely.'],
    ['redact', 'Redaction Bar', 'uncommon', 'vault', '', 'redact', 'Hides one word. Never says which.'],
    ['safe', 'Pocket Safe', 'rare', 'vault', '', 'safe', 'Contains a smaller safe.'],
    ['sat', 'Lost Satellite', 'common', 'world', '', 'sat', 'Still on its first lap of the globe.'],
    ['aurora', 'Aurora Ribbon', 'uncommon', 'world', 'night', 'aurora', 'Ties itself around the dark side of the planet.'],
    ['skater', 'Dusk Skater', 'rare', 'world', '', 'skater', 'Rides the line between day and night.'],
    ['cadet', 'Cadet Spark', 'common', 'fc', '', 'cadet', 'Fresh out of training. Very eager.'],
    ['gull', 'Holo Gull', 'uncommon', 'fc', '', 'gull', 'Flew out of the briefing projector and never went back.'],
    ['badge', 'Spare Insignia', 'rare', 'fc', '', 'badge', 'Commander Bean’s spare badge. Do not tell him.'],
    ['sun', 'Woodcut Sun', 'uncommon', 'lw', '', 'sun', 'Printed in 1561. Still shining.'],
    ['trace', 'Radar Trace', 'common', 'intel', '', 'trace', 'A curve that can’t decide where it’s going.'],
    ['keyhole', 'Keyhole Comet', 'uncommon', 'decrypt', '', 'keyhole', 'Fits exactly one missing letter.'],
    ['gate', 'Gate Ring', 'rare', 'hub', '', 'gate', 'Opens onto a very small elsewhere.'],
    ['frog', 'Phase Frog', 'uncommon', 'any', 'night', 'frog', 'Croaks once per orbit.'],
    ['buoy', 'Relay Buoy', 'legendary', 'any', 'date:12-21,06-21', 'buoy', 'Surfaces only on the solstices.'],
    ['moon', 'Moon Moth', 'legendary', 'any', 'fullmoon', 'moonmoth', 'Comes only when the moon is full.'],
    ['keep', 'The Keeper', 'legendary', 'intel', 'live', 'keeper', 'Stands watch while a Gold Signal is live.'],
    ['spark', 'Lantern Spark', 'mythic', 'any', 'story:10', 'spark', 'A light that knows your callsign.'],
    ['probe', 'Pocket Probe', 'common', 'oe', '', 'probe', 'Launched itself. Still checking its map.'],
    ['sail', 'Light-Sail Kite', 'uncommon', 'oe', '', 'sail', 'Rides starlight between systems. Never in a hurry.'],
    ['spore', 'Star Spore', 'rare', 'oe', '', 'spore', 'Drifts from world to world, waiting for the right light.'],
    ['eye', "The Watcher's Eye", 'mythic', 'any', 'night', 'eye', 'It has been watching for ten thousand years.']
  ].map(([id, name, tier, where, cond, art, line]) => ({ id, name, tier, where, cond, art, line }));
  const BY = Object.fromEntries(L.map(a => [a.id, a]));

  const now = () => (window.PSClock ? window.PSClock.now() : new Date());
  function moonFull(d) { const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14); const age = (((d - ref) / 864e5) % syn + syn) % syn; return age > 13.6 && age < 16.0; }
  let liveGold = false;
  function ok(a, where) {
    if (a.where !== 'any' && a.where !== where) return false;
    const c = a.cond, d = now(), h = d.getHours();
    if (!c) return true;
    if (c === 'night') return h >= 21 || h < 5;
    if (c === 'fullmoon') return moonFull(d);
    if (c === 'live') return liveGold;
    if (c.startsWith('date:')) { const md = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); return c.slice(5).split(',').includes(md); }
    if (c.startsWith('story:')) { const A = window.PSAgent; return !!(A && A.state.log[+c.slice(6)]); }
    return false;
  }
  const SKEY = 'ps-anom-session';
  const spawned = () => { try { return +sessionStorage.getItem(SKEY) || 0; } catch { return 0; } };
  let busy = false, lastVisit = 0;
  function visit(where) {
    if (busy || spawned() >= 2 || document.hidden) return null;
    const t = performance.now(); if (t - lastVisit < 4000) return null; lastVisit = t; // a visit, not a scroll tick
    for (const tier of ORDER) {
      if (Math.random() * TIERS[tier].odds >= 1) continue;
      const pool = L.filter(a => a.tier === tier && ok(a, where)); if (!pool.length) continue;
      const codex = (window.PSAgent && window.PSAgent.state.codex) || {}, fresh = pool.filter(a => !codex[a.id]);
      const src = fresh.length && Math.random() < 0.75 ? fresh : pool, a = src[Math.floor(Math.random() * src.length)];
      spawn(a.id, where); return a.id;
    }
    return null;
  }
  async function spawn(id, where = 'hub') {
    const a = BY[id]; if (!a || busy) return; busy = true;
    try { sessionStorage.setItem(SKEY, String(spawned() + 1)); } catch {}
    try { const H = window.PSHooked; H.css('anomalies.css'); await H.js('anomalies-fx.js'); window.PSAnomFX.run(a, where, TIERS[a.tier], () => { busy = false; }); }
    catch { busy = false; }
  }
  // visits from each section
  window.addEventListener('intel:slide', e => { const d = e.detail || {}; liveGold = !!d.sotd; if (!d.initial) visit('intel'); });
  window.addEventListener('lw:era', () => visit('lw'));
  const atlas = document.getElementById('atlas-shell');
  if (atlas) new MutationObserver(() => { if (!atlas.hidden) setTimeout(() => visit('atlas'), 2500); }).observe(atlas, { attributes: true, attributeFilter: ['hidden'] });
  // test hooks: ?anomaly=<id> forces one spawn after boot
  try { const q = new URLSearchParams(location.search).get('anomaly'); if (q && BY[q]) addEventListener('load', () => setTimeout(() => spawn(q, BY[q].where === 'any' ? 'hub' : BY[q].where), 2500)); } catch {}
  window.PSAnomalies = { list: L, tiers: TIERS, visit, spawn, ok, moonFull, _reset() { try { sessionStorage.removeItem(SKEY); } catch {} busy = false; } };
})();
