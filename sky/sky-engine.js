/* PROJECT SIGNAL — THE SKY TONIGHT engine. Runs in a Web Worker (and in Node for the accuracy tests).
   Everything is computed on the device: the Sun, Moon and planets with Astronomy Engine (MIT), satellite passes
   with satellite.js SGP4 (MIT) from public orbital elements, meteor showers from a bundled table.
   The observer's position never leaves this file: there is no network call here at all. */
'use strict';
(function (root) {
  const inWorker = typeof importScripts === 'function';
  let A = root.Astronomy, S = root.satellite;
  if (inWorker && !A) { importScripts('vendor/astronomy.min.js', 'vendor/satellite.min.js'); A = root.Astronomy; S = root.satellite; }
  const setLibs = (a, s) => { A = a; S = s; };

  const D2R = Math.PI / 180, R2D = 180 / Math.PI, MIN = 60000, HOUR = 3600000, DAY = 86400000, RE = 6378.137, AU = 149597870.7;
  const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
  const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const compass = az => COMPASS[Math.round((((az % 360) + 360) % 360) / 45) % 8];
  const heightWord = alt => alt >= 75 ? 'almost overhead' : alt >= 50 ? 'high' : alt >= 25 ? 'about halfway up' : 'low';
  const r1 = n => Math.round(n * 10) / 10;

  /* Major annual showers. Dates, radiants and rates follow the International Meteor Organization working list
     (https://www.imo.net/resources/calendar/). Month-day values; a shower is listed only inside its active dates. */
  /* Checked row by row against the IMO calendar page on 5 Dec 2026. IMO gives each peak as a night (for example
     "22 to 23 April"); `peak` is the second date of that pair, the morning when the radiant stands highest. */
  const SHOWERS = [
    { id: 'quadrantids', name: 'Quadrantids', from: '12-28', to: '01-12', peak: '01-03', ra: 229.5, dec: 49.5, zhr: 80 },
    { id: 'lyrids', name: 'Lyrids', from: '04-14', to: '04-30', peak: '04-23', ra: 271, dec: 34, zhr: 18 },
    { id: 'eta-aquariids', name: 'Eta Aquariids', from: '04-19', to: '05-28', peak: '05-06', ra: 338, dec: -1, zhr: 50 },
    { id: 'southern-delta-aquariids', name: 'Southern Delta Aquariids', from: '07-12', to: '08-23', peak: '07-30', ra: 340, dec: -16.4, zhr: 25 },
    { id: 'perseids', name: 'Perseids', from: '07-17', to: '08-24', peak: '08-12', ra: 48, dec: 57.6, zhr: 100 },
    { id: 'orionids', name: 'Orionids', from: '10-02', to: '11-07', peak: '10-21', ra: 95, dec: 15.5, zhr: 20 },
    { id: 'leonids', name: 'Leonids', from: '11-06', to: '11-30', peak: '11-17', ra: 152, dec: 21.6, zhr: 10 },
    { id: 'geminids', name: 'Geminids', from: '12-01', to: '12-20', peak: '12-14', ra: 112, dec: 32.2, zhr: 150 },
    { id: 'ursids', name: 'Ursids', from: '12-17', to: '12-26', peak: '12-22', ra: 217, dec: 74.8, zhr: 10 }
  ].map(s => Object.assign(s, { source: 'https://www.imo.net/resources/calendar/' }));

  // ---------- Sun, Moon, planets ----------
  function hor(body, t, obs) { const e = A.Equator(body, t, obs, true, true), h = A.Horizon(t, obs, e.ra, e.dec, 'normal'); return { alt: h.altitude, az: h.azimuth, dist: e.dist }; }
  const sunAlt = (ms, obs) => { const e = A.Equator('Sun', new Date(ms), obs, true, true); return A.Horizon(new Date(ms), obs, e.ra, e.dec).altitude; };
  const tISO = at => at ? at.date.toISOString() : null;
  function riseSet(body, obs, start) {
    let rise = null, set = null;
    try { rise = A.SearchRiseSet(body, obs, +1, start, 1); } catch (e) {}
    try { set = A.SearchRiseSet(body, obs, -1, start, 1); } catch (e) {}
    return { rise: tISO(rise), set: tISO(set) };
  }
  function sunInfo(obs, start) {
    const rs = riseSet('Sun', obs, start), alt = d => { try { return tISO(A.SearchAltitude('Sun', obs, d, start, 1, -6)) } catch (e) { return null; } };
    const altN = d => { try { return tISO(A.SearchAltitude('Sun', obs, d, start, 1, -18)) } catch (e) { return null; } };
    return { sunrise: rs.rise, sunset: rs.set, civilDusk: alt(-1), civilDawn: alt(+1), nightStart: altN(-1), nightEnd: altN(+1), altNow: r1(hor('Sun', start, obs).alt) };
  }
  /* Intervals in [t0, t1] when the observer's sky is dark enough to see a satellite or planet: Sun at least 6 degrees down. */
  function darkIntervals(obs, t0, t1, step) {
    const out = []; let open = null;
    for (let t = t0; t <= t1; t += step) { const dark = sunAlt(t, obs) <= -6; if (dark && open == null) open = t; if (!dark && open != null) { out.push([open, t]); open = null; } }
    if (open != null) out.push([open, t1]);
    return out;
  }
  const phaseName = a => a < 22.5 || a >= 337.5 ? 'New Moon' : a < 67.5 ? 'Waxing crescent' : a < 112.5 ? 'First quarter' : a < 157.5 ? 'Waxing gibbous' : a < 202.5 ? 'Full Moon' : a < 247.5 ? 'Waning gibbous' : a < 292.5 ? 'Last quarter' : 'Waning crescent';
  function moonInfo(obs, start, dark) {
    const h = hor('Moon', start, obs), ang = A.MoonPhase(start), ill = A.Illumination('Moon', start), rs = riseSet('Moon', obs, start);
    return Object.assign({ kind: 'moon', id: 'moon', name: 'The Moon', alt: r1(h.alt), az: r1(h.az), dir: compass(h.az), phaseAngle: r1(ang), phase: phaseName(ang), illuminated: Math.round(ill.phase_fraction * 100), mag: r1(ill.mag), up: h.alt > 0 }, rs, visibleWindow(b => hor('Moon', b, obs), dark, 0));
  }
  /* When, inside the dark intervals, the body stands above `minAlt`. Sampled every 5 minutes: enough for "from about 18:40". */
  function visibleWindow(at, dark, minAlt) {
    let from = null, to = null, best = -90, bestT = null, bestAz = 0;
    /* the first unbroken stretch only: a planet that sets before dawn is not "visible until tomorrow evening" */
    scan: for (const [a, b] of dark) { for (let t = a; t <= b; t += 5 * MIN) { const h = at(new Date(t)); if (h.alt > minAlt) { if (from == null) from = t; to = t; if (h.alt > best) { best = h.alt; bestT = t; bestAz = h.az; } } else if (from != null) break scan; } if (from != null) break; }
    return from == null ? { visible: false } : { visible: true, visibleFrom: new Date(from).toISOString(), visibleTo: new Date(to).toISOString(), bestAt: new Date(bestT).toISOString(), bestAlt: r1(best), bestDir: compass(bestAz) };
  }
  function planetInfo(name, obs, start, dark) {
    const h = hor(name, start, obs), ill = A.Illumination(name, start), rs = riseSet(name, obs, start);
    // Mercury and anything faint near the horizon is not worth sending people outside for: ask for 5 degrees of altitude.
    const win = visibleWindow(b => hor(name, b, obs), dark, 5);
    return Object.assign({ kind: 'planet', id: name.toLowerCase(), name, alt: r1(h.alt), az: r1(h.az), dir: compass(h.az), mag: r1(ill.mag), up: h.alt > 0 }, rs, win);
  }

  // ---------- satellites ----------
  function satrecOf(row) {
    return S.json2satrec({ OBJECT_NAME: row[0], NORAD_CAT_ID: row[1], OBJECT_ID: row[2], EPOCH: row[3], MEAN_MOTION: row[4], ECCENTRICITY: row[5], INCLINATION: row[6], RA_OF_ASC_NODE: row[7], ARG_OF_PERICENTER: row[8], MEAN_ANOMALY: row[9], BSTAR: row[10], MEAN_MOTION_DOT: row[11], MEAN_MOTION_DDOT: 0, EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', ELEMENT_SET_NO: 999, REV_AT_EPOCH: 0 });
  }
  /* Sun direction (unit vector, Earth-centred inertial of date) good to a fraction of a degree: enough for a shadow test. */
  function sunVec(ms) {
    const n = (ms - 946728000000) / DAY, L = (280.46 + 0.9856474 * n) * D2R, g = (357.528 + 0.9856003 * n) * D2R;
    const lam = L + (1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D2R, eps = (23.439 - 4e-7 * n) * D2R;
    return [Math.cos(lam), Math.cos(eps) * Math.sin(lam), Math.sin(eps) * Math.sin(lam)];
  }
  /* Cylindrical shadow: the satellite is lit unless it is behind the Earth as seen from the Sun. */
  function sunlit(p, sv) { const d = p.x * sv[0] + p.y * sv[1] + p.z * sv[2]; if (d > 0) return true; const perp2 = p.x * p.x + p.y * p.y + p.z * p.z - d * d; return perp2 > RE * RE; }
  function look(rec, ms, gd) {
    const d = new Date(ms), pv = S.propagate(rec, d); if (!pv || !pv.position) return null;
    const la = S.ecfToLookAngles(gd, S.eciToEcf(pv.position, S.gstime(d)));
    return { alt: la.elevation * R2D, az: la.azimuth * R2D, range: la.rangeSat, p: pv.position };
  }
  /* All visible passes of one object inside the dark intervals. Coarse 30 s scan, then 2 s refinement of the visible part. */
  function passesOf(rec, gd, dark, minPeak) {
    const out = [];
    for (const [a, b] of dark) {
      let seg = null;
      const close = () => { if (seg) { const p = refine(rec, gd, seg.t0 - 30000, seg.t1 + 30000, minPeak); if (p) out.push(p); seg = null; } };
      for (let t = a; t <= b; t += 30000) {
        const l = look(rec, t, gd); if (!l) { close(); continue; }
        if (l.alt > 0 && sunlit(l.p, sunVec(t))) { if (!seg) seg = { t0: t, t1: t }; seg.t1 = t; } else close();
      }
      close();
    }
    return out;
  }
  function refine(rec, gd, t0, t1, minPeak) {
    let first = null, last = null, peak = null, entersShadow = false, leavesShadow = false, prev = null, k = 0; const path = [];
    for (let t = t0; t <= t1; t += 2000) {
      const l = look(rec, t, gd); if (!l) continue;
      const lit = sunlit(l.p, sunVec(t)), vis = l.alt > 0 && lit;
      if (vis) { if (!first) { first = { t, alt: l.alt, az: l.az }; if (prev && prev.alt > 0 && !prev.lit) leavesShadow = true; } last = { t, alt: l.alt, az: l.az }; if (k++ % 5 === 0) path.push(t, r1(l.alt), r1(l.az)); if (!peak || l.alt > peak.alt) peak = { t, alt: l.alt, az: l.az, range: l.range }; }
      else if (first && l.alt > 2 && !lit && prev && prev.vis) entersShadow = true;
      prev = { alt: l.alt, lit, vis };
    }
    if (!peak || peak.alt < minPeak) return null;
    // the stretch above 10 degrees is what a person can actually watch
    path.push(last.t, r1(last.alt), r1(last.az)); for (let i = path.length - 3; i >= 0; i -= 3) path[i] = Math.round((path[i] - first.t) / 1000); /* seconds from the start, altitude, azimuth: the arc drawn on the chart */
    return { path, start: first.t, end: last.t, startAz: first.az, endAz: last.az, startAlt: first.alt, endAlt: last.alt, peakT: peak.t, peakAlt: peak.alt, peakAz: peak.az, peakRange: peak.range, entersShadow, leavesShadow };
  }
  /* Estimated peak magnitude for the two stations: standard magnitude at 1000 km and half phase, scaled by range and by
     how much of the lit side faces the observer. Good to about one magnitude; shown rounded to the nearest half. */
  const STD_MAG = { 25544: -1.8, 48274: -0.6 };
  function stationMag(id, pass, gd, rec) {
    const l = look(rec, pass.peakT, gd), sv = sunVec(pass.peakT); if (!l) return null;
    const obsV = (() => { const g = S.gstime(new Date(pass.peakT)), lon = gd.longitude + g, c = Math.cos(gd.latitude) * RE; return { x: c * Math.cos(lon), y: c * Math.sin(lon), z: Math.sin(gd.latitude) * RE }; })();
    const toObs = [obsV.x - l.p.x, obsV.y - l.p.y, obsV.z - l.p.z], n = Math.hypot(toObs[0], toObs[1], toObs[2]);
    const cosPh = (toObs[0] * sv[0] + toObs[1] * sv[1] + toObs[2] * sv[2]) / n, ph = Math.acos(Math.max(-1, Math.min(1, cosPh)));
    const frac = Math.max(.05, (Math.sin(ph) + (Math.PI - ph) * Math.cos(ph)) / Math.PI);
    return Math.round((STD_MAG[id] + 5 * Math.log10(l.range / 1000) - 2.5 * Math.log10(frac / .318)) * 2) / 2;
  }
  const magWords = m => m <= -2.5 ? 'very bright, brighter than any star' : m <= -1 ? 'very bright' : m <= 1 ? 'bright' : 'easy to see';
  function describePass(p) {
    const mins = Math.max(1, Math.round((p.end - p.start) / MIN));
    const dur = `visible for about ${mins} minute${mins === 1 ? '' : 's'}`, hi = `${heightWord(p.peakAlt)} in the ${compass(p.peakAz)}`;
    let s;
    if (p.peakT - p.start < 20000) s = `${p.leavesShadow ? 'Comes out of the Earth\'s shadow' : 'First seen'} ${heightWord(p.startAlt)} in the ${compass(p.startAz)} and sinks toward the ${compass(p.endAz)}; ${dur}`;
    else if (p.end - p.peakT < 20000) s = `Appears ${heightWord(p.startAlt)} in the ${compass(p.startAz)} and climbs to ${hi}${p.entersShadow ? ', where it fades into the Earth\'s shadow' : ''}; ${dur}`;
    else {
      s = `Appears ${heightWord(p.startAlt)} in the ${compass(p.startAz)}, climbs to ${hi}, moving toward the ${compass(p.endAz)}; ${dur}`;
      if (p.entersShadow) s += ', then fades out as it enters the Earth\'s shadow'; else if (p.leavesShadow) s += ' after it comes out of the Earth\'s shadow';
    }
    return s + '.';
  }
  function passObj(base, p, extra) {
    return Object.assign({ start: new Date(p.start).toISOString(), peak: new Date(p.peakT).toISOString(), end: new Date(p.end).toISOString(), peakAlt: Math.round(p.peakAlt), peakDir: compass(p.peakAz), from: compass(p.startAz), toward: compass(p.endAz), startAz: r1(p.startAz), endAz: r1(p.endAz), peakAz: r1(p.peakAz), startAlt: r1(p.startAlt), endAlt: r1(p.endAlt), entersShadow: p.entersShadow, minutes: Math.max(1, Math.round((p.end - p.start) / MIN)), where: describePass(p), path: p.path }, base, extra);
  }
  /* Starlink trains: satellites of one recent launch that still fly together. From the data only: same launch, same
     orbital plane (node within 1.5 degrees), nearly the same height (mean motion within 0.03 rev/day, a few km) and
     strung along the orbit within 40 degrees of each other. Five or more make a train; it is treated as one object. */
  function trains(rows, nowMs) {
    const by = new Map();
    for (const r of rows) if (r[12] === 'starlink' && r[13]) { if (!by.has(r[13])) by.set(r[13], []); by.get(r[13]).push(r); }
    const out = [], ad = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
    for (const [launch, list] of by) {
      if (list.length < 5) continue;
      const med = k => { const v = list.map(r => r[k]).sort((a, b) => a - b); return v[v.length >> 1]; };
      const mN = med(4), mRaan = med(7);
      const phase = r => { const days = (nowMs - Date.parse(r[3] + 'Z')) / DAY; return ((r[8] + r[9] + 360 * r[4] * days) % 360 + 360) % 360; };
      const near = list.filter(r => Math.abs(r[4] - mN) <= .03 && ad(r[7], mRaan) <= 1.5);
      if (near.length < 5) continue;
      const ph = near.map(phase).sort((a, b) => a - b), mPh = ph[ph.length >> 1], group = near.filter(r => ad(phase(r), mPh) <= 20);
      if (group.length < 5) continue;
      group.sort((a, b) => ad(phase(a), mPh) - ad(phase(b), mPh));
      const age = group[0][14], low = mN >= 15.5; /* below about 410 km: still climbing, and at its brightest */
      out.push({ launch, count: group.length, lead: group[0], ageDays: age, low, launchedAbout: age == null ? null : new Date(Date.parse(group[0][3] + 'Z') - age * DAY).toISOString().slice(0, 10) });
    }
    return out;
  }

  // ---------- meteor showers ----------
  function showers(date, obs, dark) {
    const y = date.getUTCFullYear(), out = [], md = (s, yr) => Date.UTC(yr, +s.slice(0, 2) - 1, +s.slice(3));
    for (const s of SHOWERS) for (const yr of [y - 1, y]) {
      const a = md(s.from, yr), wraps = s.to < s.from, b = md(s.to, wraps ? yr + 1 : yr) + DAY, pk = md(s.peak, s.peak < s.from ? yr + 1 : yr);
      if (+date < a || +date > b) continue;
      const time = d => A.MakeTime(d), at = d => { const h = A.Horizon(d, obs, s.ra / 15, s.dec, 'normal'); return { alt: h.altitude, az: h.azimuth }; };
      const win = visibleWindow(at, dark, 10), daysToPeak = Math.round((pk - Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())) / DAY);
      out.push(Object.assign({ kind: 'shower', id: s.id, name: s.name, peakDate: new Date(pk).toISOString().slice(0, 10), daysToPeak, activeFrom: new Date(a).toISOString().slice(0, 10), activeTo: new Date(b - DAY).toISOString().slice(0, 10), zhr: s.zhr, rateNote: `Up to about ${s.zhr} meteors an hour at the peak, under a dark sky with the radiant overhead; fewer otherwise.`, source: s.source }, win));
    }
    return out;
  }

  // ---------- the night ----------
  /* tonight({lat, lon, date, elements}) -> { place, sun, moon, planets, passes, trains, showers, events, data }.
     `date` is the moment asked about (default now); everything covers the 24 hours that follow. */
  function tonight(q) {
    const lat = Math.round(q.lat * 10) / 10, lon = Math.round(q.lon * 10) / 10; // never work with more than 0.1 degree
    const start = q.date ? new Date(q.date) : new Date(), t0 = +start, t1 = t0 + DAY;
    const obs = new A.Observer(lat, lon, 0), gd = { latitude: lat * D2R, longitude: lon * D2R, height: 0 };
    const dark = darkIntervals(obs, t0, t1, 2 * MIN);
    const sun = sunInfo(obs, start), moon = moonInfo(obs, start, dark);
    const planets = PLANETS.map(p => planetInfo(p, obs, start, dark));
    const res = { place: { lat, lon }, from: start.toISOString(), to: new Date(t1).toISOString(), sun, moon, planets, passes: [], trains: [], showers: showers(start, obs, dark), dark: dark.map(d => d.map(x => new Date(x).toISOString())), polar: !sun.sunrise && !sun.sunset ? (sun.altNow > 0 ? 'day' : 'night') : (dark.length === 0 ? 'twilight' : null) };
    const byStart = (a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0;
    // satellites
    const el = q.elements, data = { available: false };
    if (el && Array.isArray(el.sats) && el.fetched) {
      const epochs = el.sats.filter(r => r[12] === 'station').map(r => Date.parse(r[3] + 'Z')).filter(Boolean);
      const newest = epochs.length ? Math.max.apply(null, epochs) : Date.parse(el.fetched), ageDays = (t0 - newest) / DAY;
      Object.assign(data, { fetched: el.fetched, ageDays: r1(Math.max(0, ageDays)), approximate: ageDays > 3, hidden: ageDays > 7 || ageDays < -7, available: !(ageDays > 7 || ageDays < -7), source: el.source });
      if (data.available && dark.length) {
        for (const row of el.sats) {
          if (row[12] === 'starlink') continue;
          let rec; try { rec = satrecOf(row); } catch (e) { continue; }
          const station = row[12] === 'station';
          for (const p of passesOf(rec, gd, dark, 10)) {
            if (station) { const m = stationMag(row[1], p, gd, rec); res.passes.push(passObj({ kind: 'pass', id: row[1] === 25544 ? 'iss' : 'tiangong', norad: row[1], name: row[0] }, p, { mag: m, brightness: m == null ? 'bright' : magWords(m), approximate: data.approximate })); }
            /* other catalogued bright satellites: low orbits and high passes only, and never called bright; their brightness is not predicted here */
            else if (row[4] >= 13 && p.peakAlt >= 40) res.passes.push(passObj({ kind: 'pass', id: 'sat-' + row[1], norad: row[1], name: row[0] }, p, { brightness: 'modest', approximate: data.approximate }));
          }
        }
        for (const tr of trains(el.sats, t0)) {
          let rec; try { rec = satrecOf(tr.lead); } catch (e) { continue; }
          for (const p of passesOf(rec, gd, dark, 15)) res.trains.push(passObj({ kind: 'train', id: 'starlink-' + tr.launch, name: 'Starlink train', count: tr.count, countWords: `about ${Math.round(tr.count / 5) * 5 || tr.count} satellites`, launchedAbout: tr.launchedAbout, ageDays: tr.ageDays }, p, { brightness: tr.low || (tr.ageDays != null && tr.ageDays <= 7) ? 'bright' : 'faint', approximate: data.approximate }));
        }
      }
    }
    /* Where the Sun, Moon and planets stand every 5 minutes of the 24 hours, so the screen can scrub through the night
       by redrawing a canvas and nothing else. Flat arrays: [alt, az, alt, az, ...]; the Sun carries altitude only. */
    { const step = 5 * MIN, n = Math.round(DAY / step) + 1, tr = { t0, step, n, sun: [], sunAz: [], bodies: {} }, names = ['Moon'].concat(PLANETS);
      for (const b of names) tr.bodies[b.toLowerCase()] = [];
      for (let i = 0; i < n; i++) { const d = new Date(t0 + i * step); { const h = hor('Sun', d, obs); tr.sun.push(r1(h.alt)); tr.sunAz.push(r1(h.az)); } for (const b of names) { const h = hor(b, d, obs); tr.bodies[b.toLowerCase()].push(r1(h.alt), r1(h.az)); } }
      res.track = tr; }
    res.passes.sort(byStart); res.trains.sort(byStart);
    res.data = data;
    // one time-ordered list of what can be seen
    const ev = [];
    for (const p of res.passes) ev.push({ t: p.start, kind: p.kind, id: p.id, name: p.name, ref: p });
    for (const p of res.trains) ev.push({ t: p.start, kind: 'train', id: p.id, name: p.name, ref: p });
    for (const p of planets) if (p.visible) ev.push({ t: p.visibleFrom, kind: 'planet', id: p.id, name: p.name, ref: p });
    if (moon.visible) ev.push({ t: moon.visibleFrom, kind: 'moon', id: 'moon', name: moon.name, ref: moon });
    for (const s of res.showers) if (s.visible) ev.push({ t: s.visibleFrom, kind: 'shower', id: s.id, name: s.name, ref: s });
    ev.sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : 0);
    res.events = ev.map(e => ({ t: e.t, kind: e.kind, id: e.id, name: e.name }));
    /* EXTENSION POINT (not in v1): rocket launches and re-entries need a live launch feed. Add them here as
       { kind: 'launch' | 'reentry', ... } events once a sourced feed exists; nothing else has to change. */
    return res;
  }

  /* Positions for one historical or future moment: Sun, Moon and planets only (these can be computed for any date). */
  function skyAt(q) {
    const lat = Math.round(q.lat * 10) / 10, lon = Math.round(q.lon * 10) / 10, d = q.date ? new Date(q.date) : new Date(), obs = new A.Observer(lat, lon, 0);
    const one = (b, id) => { const h = hor(b, d, obs); return { id, name: b === 'Moon' ? 'The Moon' : b, alt: r1(h.alt), az: r1(h.az), dir: compass(h.az), up: h.alt > 0, mag: r1(A.Illumination(b, d).mag) }; };
    const ang = A.MoonPhase(d);
    return { place: { lat, lon }, date: d.toISOString(), sunAlt: r1(hor('Sun', d, obs).alt), moon: Object.assign(one('Moon', 'moon'), { phase: phaseName(ang), illuminated: Math.round(A.Illumination('Moon', d).phase_fraction * 100) }), planets: PLANETS.map(p => one(p, p.toLowerCase())) };
  }

  const api = { tonight, skyAt, SHOWERS, trains, compass, _setLibs: setLibs };
  if (inWorker) {
    root.onmessage = e => { const m = e.data || {}; try { root.postMessage({ id: m.id, ok: true, result: api[m.cmd](m.args) }); } catch (err) { root.postMessage({ id: m.id, ok: false, error: String(err && err.message || err) }); } };
  } else if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PSSkyEngine = api;
})(typeof self !== 'undefined' ? self : globalThis);
