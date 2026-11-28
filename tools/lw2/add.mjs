// Appends tools/lw2/entries.mjs into long-watch-data.js (sorted by year within the existing journey order). Idempotent.
import fs from 'fs'; import { ENTRIES } from './entries.mjs';
let s = fs.readFileSync('long-watch-data.js', 'utf8');
const have = new Set([...s.matchAll(/\bid: '([a-z0-9_]+)'/g)].map(m => m[1]));
const add = ENTRIES.filter(e => !have.has(e.id));
const js = add.map(e => ' ' + JSON.stringify(e)).join(',\n');
const i = s.indexOf('const EVENTS = ['), j = s.indexOf('\n];', i);
s = s.slice(0, j) + (add.length ? ',\n // ---- OPERATION BEEF UP: 20 entries balancing eras and continents (2026-11-28)\n' + js : '') + s.slice(j);
if (!s.includes('EVENTS.sort(')) s = s.replace('\nwindow.LW_DATA = {', '\nEVENTS.sort((a, b) => a.year - b.year); // the journey runs in time order\nwindow.LW_DATA = {');
fs.writeFileSync('long-watch-data.js', s); console.log('added', add.length);
