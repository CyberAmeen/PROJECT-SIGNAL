// Shared loader for the Atlas World build and validator. Run from the repo root.
import fs from 'fs'; import vm from 'vm';
export const DIR = 'data/atlas-world';
export const STATUS = ['Official record / proceeding', 'Reported event · explanation disputed', 'Conventional explanation documented', 'Allegation · not independently verified', 'Widely regarded as hoax or unreliable'];
export const CATS = ['Reported event', 'Close encounter', 'Government investigation', 'UFO/UAP archive', 'Alleged entity encounter', 'Historical testimony'];
export const REGIONS = ['americas', 'europe', 'africa-me', 'asia-pacific', 'polar'];
export const FREE = /^(public domain|cc0|cc by(-sa)?( \d(\.\d)?)?( [a-z-]+)?|original artwork)\b/i;
export function win(files) { const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx); for (const f of files) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx); return ctx.window; }
export const regionOf = (lat, lon) => Math.abs(lat) > 66 || lat < -60 ? 'polar' : lon < -25 ? 'americas' : (lat > 34 && lon < 45) || (lat > 50 && lon < 60) ? 'europe' : lon < 63 && lat < 43 ? 'africa-me' : 'asia-pacific';
export function base() { const iso = JSON.parse(fs.readFileSync('tools/world/base-iso.json', 'utf8')), names = JSON.parse(fs.readFileSync('tools/world/names.json', 'utf8')); return win(['world-data.js']).PSWorldData.cases.map(c => ({ ...c, iso: iso[c.id] || null, country: names[iso[c.id]] || null, region: /^(DZ|TN|MA|ES-CN)$/.test(iso[c.id]) || c.id === 'w-canary' ? 'africa-me' : regionOf(c.lat, c.lon), hist: c.hist || c.y < 1850 || undefined, batch: -1 })); }
export function batches() { return fs.readdirSync(DIR).filter(f => /^batch-\d+.*\.json$/.test(f)).sort().map(f => ({ file: DIR + '/' + f, ...JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8')) })); }
export const ship = () => JSON.parse(fs.readFileSync('tools/world/ship.json', 'utf8'));
export const motifs = () => new Set(win(['signal-motifs.js']).__PSMotifData.taxonomy.map(t => t.id));
