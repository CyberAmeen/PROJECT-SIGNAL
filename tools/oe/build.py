# OTHER EARTHS — builds other-earths-data.js from the NASA Exoplanet Archive (pscomppars, fetched 2026-11-29)
# and the PHL Habitable Worlds Catalog, plus hand-written, sourced narrative. Facts vs estimates are flagged.
# usage: python3 tools/oe/build.py   (run from the repo root)
import json, math
NEA = json.load(open('tools/oe/nea.json')); HWC = json.load(open('tools/oe/hwc.json'))
P = {p['pl_name']: p for p in NEA}
LY = 3.26156; NOW = 2026; VOY = 17.0  # km/s, Voyager 1 heliocentric speed (approx.)
NEA_URL = lambda n: 'https://exoplanetarchive.ipac.caltech.edu/overview/' + n.replace(' ', '%20').replace("'", '%27')
HWC_SRC = dict(label='PHL Habitable Worlds Catalog (University of Puerto Rico at Arecibo)', url='https://phl.upr.edu/hwc')
KIANG = dict(label='Kiang et al. 2007, "Spectral signatures of photosynthesis II" (Astrobiology)', url='https://arxiv.org/abs/astro-ph/0701391')
KIANG_N = dict(label='Nature news (2007): "Alien plants may come in all colours but blue"', url='https://www.nature.com/news/2007/070409/full/news070409-7.html')
NO_SETI = 'We could not verify a dedicated, published technosignature search of this system. It may have fallen inside broad surveys; none has reported a signal.'

W = [
 dict(id='proxima-b', name='Proxima Centauri b', pl='Proxima Cen b', star='Proxima Centauri', starKind='red dwarf (M5.5 V)',
   hook='The nearest planet to the Sun beyond our own system — a world you could, in principle, send a probe to.',
   found=dict(how='rv', tel='ESO 3.6 m (HARPS) and VLT (UVES), "Pale Red Dot" campaign', what='The star wobbles toward and away from us every 11.2 days as the planet tugs on it.'),
   tidal=dict(v='very likely', n='An 11-day orbit this close to a red dwarf almost certainly locks one face toward the star.'),
   flare=dict(v=0.9, label='High', n='In May 2019 Proxima flared to about 14,000 times its normal ultraviolet brightness in seconds. Flares like this could strip an atmosphere.', src=dict(label='MacGregor et al. 2021 (ApJL) — extreme flare from Proxima Cen', url='https://arxiv.org/abs/2104.09519')),
   atmo=dict(v=0, label='Unknown', n='It does not transit its star, so its atmosphere cannot yet be measured.'),
   scen=[dict(id='eyeball', name='Ocean eyeball', d='If it kept its air and water, models give a liquid ocean under the star and ice toward the night side.'),
         dict(id='dry', name='Stripped and dry', d='If flares removed its atmosphere, a bare, rocky, dry world.')],
   life='Under a dim red star, photosynthesis would be tuned to red and near-infrared light. Some models suggest plants could look dark, even black, to our eyes.',
   seti=[dict(t='2019 · Breakthrough Listen, Parkes "Murriyang"', d='A narrowband signal, "BLC1", appeared to come from Proxima. After months of analysis it was attributed to human radio interference; 39 hours of re-observation found no repeat.', src=dict(label='Berkeley SETI Research Center — BLC1', url='https://seti.berkeley.edu/blc1/'))],
   sky=dict(extra='The double star Alpha Centauri A and B shines in Proxima b’s sky as a dazzling pair, far brighter than any star we see.', alpha=True)),
 dict(id='teegarden-b', name="Teegarden's Star b", pl="Teegarden's Star b", star="Teegarden's Star", starKind='ultracool red dwarf (M7 V)',
   hook='Of all known planets, the closest match to Earth by the PHL Earth Similarity Index.',
   found=dict(how='rv', tel='CARMENES spectrograph, Calar Alto Observatory', what='A 4.9-day wobble in the star’s light revealed it.'),
   tidal=dict(v='very likely', n='A 4.9-day orbit around a tiny star.'),
   flare=dict(v=0.25, label='Low (estimate)', n='Teegarden’s Star is an old, quiet red dwarf compared with Proxima or TRAPPIST-1.'),
   atmo=dict(v=0, label='Unknown', n='It does not transit, so its atmosphere cannot yet be measured.'),
   scen=[dict(id='ocean', name='Warm ocean world', d='It receives about as much starlight as Earth; with air and water it could be temperate or warm.'),
         dict(id='dry', name='Dry rock', d='If it lost its water near the inner edge of the zone, a bare rocky world.')],
   life='The star gives off mostly infrared light; any photosynthesis would need to harvest wavelengths our eyes barely see.',
   seti=[], sky=dict()),
 dict(id='wolf-1069-b', name='Wolf 1069 b', pl='Wolf 1069 b', star='Wolf 1069', starKind='red dwarf (M5 V)',
   hook='A lone Earth-mass world, the only known planet of its star, found in 2023.',
   found=dict(how='rv', tel='CARMENES spectrograph, Calar Alto Observatory', what='A 15.6-day wobble in the star revealed a planet of at least 1.26 Earth masses.'),
   tidal=dict(v='very likely', n='A 15.6-day orbit around a red dwarf.'),
   flare=dict(v=0.3, label='Low (estimate)', n='The star shows little activity in the discovery data.'),
   atmo=dict(v=0, label='Unknown', n='It does not transit; its atmosphere cannot yet be measured.'),
   scen=[dict(id='eyeball', name='Cold eyeball', d='With an atmosphere, a patch of liquid water could persist under the star.'),
         dict(id='frozen', name='Frozen world', d='Without enough greenhouse warming, mostly ice.')],
   life='A cold world under a red star: any life would most likely live in the warm patch facing the star.', seti=[], sky=dict()),
 dict(id='trappist-1e', name='TRAPPIST-1 e', pl='TRAPPIST-1 e', star='TRAPPIST-1', starKind='ultracool red dwarf (M8 V)',
   hook='The best bet for an atmosphere among seven Earth-sized worlds — and JWST is looking right now.',
   found=dict(how='transit', tel='Spitzer Space Telescope and ground telescopes (TRAPPIST)', what='Each 6.1-day orbit, it crosses the star and blocks about 0.5% of its light.'),
   tidal=dict(v='very likely', n='All seven TRAPPIST-1 planets orbit within 0.07 AU; one face of each should always face the star.'),
   flare=dict(v=0.8, label='High', n='TRAPPIST-1 is a very active star with frequent flares.', src=dict(label='NASA — Webb looks at TRAPPIST-1 e (2025)', url='https://www.stsci.edu/contents/news-releases/2025/news-2025-109')),
   atmo=dict(v=0.35, label='Hints only', n='JWST (2025): an original hydrogen atmosphere is unlikely and a CO₂-rich one like Venus or Mars is disfavoured; a nitrogen-rich secondary atmosphere remains possible, but so does no atmosphere. Around twenty more observations are planned.', src=dict(label='STScI news release 2025-109', url='https://www.stsci.edu/contents/news-releases/2025/news-2025-109')),
   scen=[dict(id='ocean', name='Ocean under nitrogen', d='If it has a secondary nitrogen atmosphere, it is the TRAPPIST-1 planet most likely to keep surface water.'),
         dict(id='airless', name='Airless rock', d='If the star stripped its air, a bare world like the inner TRAPPIST-1 planets appear to be.')],
   life='Under an M8 star’s deep-red light, a biosphere would be tuned far into the infrared.',
   seti=[dict(t='2022 · SETI Institute & Penn State, Allen Telescope Array', d='28 hours scanning TRAPPIST-1 during predicted planet–planet alignments, when radio spillover between worlds might reach us. No signals of technology were found.', src=dict(label='Tusay et al. 2024 (AJ) — ATA search of TRAPPIST-1', url='https://arxiv.org/abs/2409.08313'))],
   sky=dict()),
 dict(id='trappist-1f', name='TRAPPIST-1 f', pl='TRAPPIST-1 f', star='TRAPPIST-1', starKind='ultracool red dwarf (M8 V)',
   hook='Earth-sized and probably icy — with sibling worlds hanging larger than our Moon in its sky.',
   found=dict(how='transit', tel='Spitzer Space Telescope and ground telescopes (TRAPPIST)', what='It transits every 9.2 days, blocking about 0.6% of the star’s light.'),
   tidal=dict(v='very likely', n='Locked like its siblings.'),
   flare=dict(v=0.8, label='High', n='TRAPPIST-1 is a very active star with frequent flares.'),
   atmo=dict(v=0, label='Not yet measured', n='No published JWST result for planet f yet.'),
   scen=[dict(id='eyeball', name='Ice with a sunward sea', d='Most models give an icy world; with enough greenhouse gas, a liquid sea could open under the star.'),
         dict(id='snowball', name='Snowball', d='Fully frozen if its atmosphere is thin.')],
   life='Life, if any, might shelter in an ocean under ice, as scientists imagine for Europa or Enceladus.',
   seti=[dict(t='2022 · Allen Telescope Array', d='The 28-hour TRAPPIST-1 search covered the whole system, including planet f. No signals of technology.', src=dict(label='Tusay et al. 2024 (AJ)', url='https://arxiv.org/abs/2409.08313'))],
   sky=dict()),
 dict(id='lhs-1140-b', name='LHS 1140 b', pl='LHS 1140 b', star='LHS 1140', starKind='red dwarf (M4.5 V)',
   hook='A super-Earth that may be an ocean world — and may have a nitrogen sky like ours.',
   found=dict(how='transit', tel='MEarth-South telescope array, Chile', what='It crosses its star every 24.7 days, blocking about 0.5% of its light.'),
   tidal=dict(v='very likely', n='A 25-day orbit around a red dwarf.'),
   flare=dict(v=0.2, label='Low', n='LHS 1140 is a slowly rotating, quiet red dwarf.'),
   atmo=dict(v=0.5, label='Tentative', n='JWST (2024): a hydrogen-rich mini-Neptune is strongly excluded, with tentative (~2σ) evidence of a nitrogen-rich atmosphere. Its density suggests water could be 9–19% of its mass.', src=dict(label='Cadieux et al. 2024 (ApJL), JWST/NIRISS', url='https://ora.ox.ac.uk/objects/uuid:7758f959-6657-4a16-af5c-9b3b520ee76f/files/rs4655h71b')),
   scen=[dict(id='eyeball', name='Ice eyeball with an ocean', d='Mostly ice, with a liquid ocean open on the side facing the star.'),
         dict(id='snowball', name='Global ice shell', d='A global ocean sealed under ice, like Europa.')],
   life='An ocean world under a red star: life would most likely be marine, near the warm substellar sea.',
   seti=[], sky=dict()),
 dict(id='toi-700-d', name='TOI-700 d', pl='TOI-700 d', star='TOI-700', starKind='red dwarf (M2 V)',
   hook='TESS’s first Earth-size planet in a habitable zone — around a calm star.',
   found=dict(how='transit', tel='NASA TESS (confirmed with Spitzer)', what='A 37-day transit, blocking about 0.07% of the star’s light.'),
   tidal=dict(v='likely', n='A 37-day orbit around a red dwarf; locking is probable.'),
   flare=dict(v=0.15, label='Low', n='The star showed no flares in about a year of TESS observations at discovery.'),
   atmo=dict(v=0, label='Not yet measured', n='Too faint and too small a signal for a JWST atmosphere measurement so far.'),
   scen=[dict(id='ocean', name='Modern-Earth ocean', d='Climate models of an Earth-like atmosphere keep liquid water on the day side.'),
         dict(id='dry', name='Dry, thin air', d='A Mars-like case: cold and dry with a thin CO₂ atmosphere.')],
   life='A calmer red dwarf is kinder to life; any surface life would still harvest mostly red and infrared light.',
   seti=[], sky=dict()),
 dict(id='kepler-1649c', name='Kepler-1649 c', pl='Kepler-1649 c', star='Kepler-1649', starKind='red dwarf (M5 V)',
   hook='Found in 2020 hiding in old Kepler data, missed the first time by a computer algorithm.',
   found=dict(how='transit', tel='NASA Kepler (re-analysis of archival data)', what='A 19.5-day transit that an automated search had wrongly rejected.'),
   tidal=dict(v='very likely', n='A 19.5-day orbit around a small red dwarf.'),
   flare=dict(v=0.5, label='Moderate (estimate)', n='A small, active-class red dwarf; flare rates are not well measured.'),
   atmo=dict(v=0, label='Not yet measured', n='Too distant for atmosphere measurements with current telescopes.'),
   scen=[dict(id='ocean', name='Temperate seas', d='It gets roughly three-quarters of Earth’s sunlight; with air, seas are possible.'),
         dict(id='dry', name='Dry rock', d='Without an atmosphere, bare rock.')],
   life='Like all red-dwarf worlds, a biosphere would be tuned to red light.', seti=[], sky=dict()),
 dict(id='kepler-186f', name='Kepler-186 f', pl='Kepler-186 f', star='Kepler-186', starKind='red dwarf (M1 V)',
   hook='The first Earth-size planet found in a habitable zone (2014).',
   found=dict(how='transit', tel='NASA Kepler', what='A 130-day transit, found in three years of data.'),
   tidal=dict(v='possible', n='Farther out (0.43 AU) — it may or may not be locked.'),
   flare=dict(v=0.35, label='Unknown (estimate)', n='An early M dwarf; activity not well constrained.'),
   atmo=dict(v=0, label='Not yet measured', n='Too far (about 580 light-years) for atmosphere studies.'),
   scen=[dict(id='greenhouse', name='Thick CO₂ greenhouse', d='It gets a third of Earth’s light; models need a thick CO₂ atmosphere to keep water liquid.'),
         dict(id='frozen', name='Frozen world', d='Without it, a world of ice.')],
   life='Cold and dim: life would need a strong greenhouse, and would harvest red light.',
   seti=[dict(t='2014 · SETI Institute, Allen Telescope Array', d='The array had listened to the Kepler-186 system for about a month by the time the planet was announced. No signals were found.', src=dict(label='Wikipedia — Kepler-186f (SETI section)', url='https://en.wikipedia.org/wiki/Kepler-186f'))],
   sky=dict()),
 dict(id='kepler-442b', name='Kepler-442 b', pl='Kepler-442 b', star='Kepler-442', starKind='orange dwarf (K5)',
   hook='A super-Earth under an orange sun — the farthest stop, light that left during the early Middle Ages.',
   found=dict(how='transit', tel='NASA Kepler', what='A 112-day transit across an orange dwarf star.'),
   tidal=dict(v='uncertain', n='A 112-day orbit around an orange dwarf; it may still spin and have days and nights.'),
   flare=dict(v=0.2, label='Low (estimate)', n='Orange K dwarfs are generally calmer than red dwarfs.'),
   atmo=dict(v=0, label='Not yet measured', n='Far too distant (about 1,200 light-years) for current telescopes.'),
   scen=[dict(id='rotating', name='Spinning, temperate', d='If it rotates, a world of days and nights with clouds and seas.'),
         dict(id='ice', name='Icy', d='Colder outcomes freeze its oceans.')],
   life='Under an orange star, plants might be tuned to orange and red light.', seti=[], sky=dict()),
]

def k_rv(msini_e, P_d, Ms):  # radial-velocity semi-amplitude (m/s), circular orbit
    G = 6.674e-11; Me = 5.972e24; Msun = 1.989e30
    return (2 * math.pi * G / (P_d * 86400)) ** (1 / 3) * msini_e * Me / (Ms * Msun + msini_e * Me) ** (2 / 3)

out = []
for w in W:
    p = P[w['pl']]; h = HWC[w['pl']]
    host = p['hostname']; sib = sorted([x for x in NEA if x['hostname'] == host], key=lambda x: x['pl_orbsmax'] or 0)
    est_R = w['found']['how'] == 'rv'; mprov = p['pl_bmassprov']
    ly = p['sy_dist'] * LY
    sun_ang = 0.5332; star_ang = 2 * math.degrees(math.atan(p['st_rad'] * 696340 / (p['pl_orbsmax'] * 1.496e8)))
    d = dict(
        id=w['id'], name=w['name'], star=w['star'], starKind=w['starKind'], hook=w['hook'],
        ly=round(ly, 2), pc=p['sy_dist'], lightLeft=round(NOW - ly), voyagerYears=round(ly * 9.4607e12 / VOY / 3.15576e7),
        ra=p['ra'], dec=p['dec'], constellation=h['S_CONSTELLATION'], vmag=p['sy_vmag'],
        R=p['pl_rade'], Rerr=[p['pl_radeerr2'], p['pl_radeerr1']], Rkind='estimated from mass (not measured)' if est_R else 'measured (transit)',
        M=p['pl_bmasse'], Merr=[p['pl_bmasseerr2'], p['pl_bmasseerr1']], Mkind={'Msini': 'minimum mass (true mass unknown)', 'Mass': 'measured', 'M-R relationship': 'estimated from size (not measured)'}.get(mprov, mprov),
        P=p['pl_orbper'], a=p['pl_orbsmax'], e=p['pl_orbeccen'], S=p['pl_insol'], Serr=[p['pl_insolerr2'], p['pl_insolerr1']], Teq=p['pl_eqt'], Teqerr=[p['pl_eqterr2'], p['pl_eqterr1']],
        teff=p['st_teff'], srad=p['st_rad'], smass=p['st_mass'], spec=p['st_spectype'] or h['S_TYPE'],
        starAngle=round(star_ang, 3), starVsSun=round(star_ang / sun_ang, 2),
        esi=round(float(h['P_ESI']), 2), hz='conservative' if h['P_HABZONE_CON'] == '1' else 'optimistic', type=h['P_TYPE'],
        disc=dict(year=p['disc_year'], method={'Radial Velocity': 'Radial velocity (wobble)', 'Transit': 'Transit'}.get(p['disc_method'], p['disc_method']), facility=p['disc_facility'], tel=w['found']['tel'], what=w['found']['what'], how=w['found']['how']),
        depthPct=round((p['pl_rade'] * 6371 / (p['st_rad'] * 696340)) ** 2 * 100, 3),
        rvK=round(k_rv(p['pl_bmasse'], p['pl_orbper'], p['st_mass']), 2) if est_R else None,
        g=round(p['pl_bmasse'] / p['pl_rade'] ** 2, 2), gKind='at least (minimum mass)' if mprov == 'Msini' else ('estimated' if mprov == 'M-R relationship' else 'from measured mass and radius'),
        tidal=w['tidal'], flare=w['flare'], atmo=w['atmo'], scen=w['scen'], life=w['life'], lifeSrc=[KIANG, KIANG_N],
        seti=w['seti'], setiNone=NO_SETI if not w['seti'] else None, sky=w['sky'],
        sibs=[dict(n=x['pl_name'].replace(host, '').strip(), a=x['pl_orbsmax'], R=x['pl_rade'], P=x['pl_orbper'], self=x['pl_name'] == w['pl']) for x in sib],
        src=[dict(label='NASA Exoplanet Archive — ' + w['pl'], url=NEA_URL(w['pl'])), HWC_SRC] + ([w['flare']['src']] if w['flare'].get('src') else []) + ([w['atmo']['src']] if w['atmo'].get('src') else []),
    )
    out.append(d)
meta = dict(v=1, built='2026-11-29', label='ARTISTIC VISUALIZATION — inspired by scientific models; no exoplanet has been photographed in this detail.',
  criteria=['Confirmed planet (NASA Exoplanet Archive).', 'Rocky or likely rocky: PHL type Terran/Subterran, or a measured density consistent with rock and water.', 'Inside the habitable zone — conservative zone preferred; optimistic zone only with a top Earth Similarity Index.', 'Ranked by Earth Similarity Index, quality of measurements and relevance to JWST.'],
  data='Planet and star parameters: NASA Exoplanet Archive, Planetary Systems Composite table (retrieved 29 Nov 2026). Habitable-zone class and Earth Similarity Index: PHL Habitable Worlds Catalog.',
  earth=dict(R=1, M=1, P=365.256, S=1, Teq=255), voyagerKms=VOY)
js = '/* PROJECT SIGNAL — OTHER EARTHS data. Generated by tools/oe/build.py from the NASA Exoplanet Archive + PHL HWC. Do not hand-edit. */\nwindow.OEData=' + json.dumps(dict(meta=meta, worlds=out), ensure_ascii=False, separators=(',', ':')) + ';\n'
open('other-earths-data.js', 'w', encoding='utf-8').write(js)
for d in out: print(f"{d['name']:20} {d['ly']:8.1f} ly left {d['lightLeft']:5} R={d['R']} M={d['M']} g={d['g']} S={d['S']} Teq={d['Teq']} star {d['starAngle']}° ({d['starVsSun']}× Sun) depth {d['depthPct']}% K={d['rvK']} voy {d['voyagerYears']:,} y sibs {len(d['sibs'])}")
print(len(js)//1024, 'KB')
