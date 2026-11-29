// Research only: NASA Exoplanet Archive (pscomppars) for OTHER EARTHS candidates + all sibling planets. Never deploys.
import fs from 'fs';
const hosts = ["Proxima Cen","TRAPPIST-1","Teegarden's Star","TOI-700","Kepler-442","Kepler-1649","Kepler-186","Kepler-62","LHS 1140","Ross 128","Wolf 1069","GJ 667 C","Kepler-452"];
const cols = 'pl_name,hostname,sy_dist,sy_pnum,pl_rade,pl_radeerr1,pl_radeerr2,pl_bmasse,pl_bmasseerr1,pl_bmasseerr2,pl_bmassprov,pl_orbper,pl_orbsmax,pl_orbeccen,pl_insol,pl_insolerr1,pl_insolerr2,pl_eqt,pl_eqterr1,pl_eqterr2,st_teff,st_rad,st_mass,st_lum,st_spectype,st_age,st_met,disc_year,disc_method,disc_facility,disc_telescope,disc_refname,pl_rade_reflink,pl_bmasse_reflink,ra,dec,glon,glat,sy_vmag,pl_trandep,pl_trandur,pl_imppar,pl_ratror';
const q = `select ${cols} from pscomppars where hostname in (${hosts.map(h => "'" + h.replace(/'/g, "''") + "'").join(',')})`;
const u = 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?format=json&query=' + encodeURIComponent(q);
fs.mkdirSync('raw', { recursive: true });
const r = await fetch(u); const t = await r.text(); fs.writeFileSync('raw/nea.json', t); console.log(r.status, t.length);
// PHL Habitable Worlds Catalog (best effort)
for (const h of ['https://www.hpcf.upr.edu/~abel/phl/hwc/data/hwc.csv']) { try { const x = await fetch(h); const s = await x.text(); fs.writeFileSync('raw/' + h.split('/').pop() + '.html', s); console.log(h, x.status, s.length); } catch (e) { console.log(h, String(e)); } }
