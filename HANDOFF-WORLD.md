# HANDOFF — GLOBAL ATLAS (Phase 2)
Stamp `20261128w1`: atlas-world-boot.js (eager, adds ◎ WORLD to the Atlas map tools, `window.__worldOpen({case})`, deep link `#world/<case-id>`); atlas-world.js/.css + world-data.js (lazy, precached by sw.js via the boot stamp).

## What it is
- ◎ WORLD in the Atlas: the U.S. map pulls back (scale, blur, fade) and the camera flies out from the U.S. to the whole planet; ◉ U.S. MAP (or Esc) flies back down and restores the map.
- Canvas 2D orthographic globe on the same Natural Earth 1:50m geometry as the Atlas opening: emerald coastlines (no borders), graticule, atmosphere rim, real-time terminator from the NOAA sun shared with atlas-sky, emerald city lights on the night side, drifting cloud haze.
- Drag to spin with inertia, pinch / wheel zoom, tap a hub to fly to it; region jump chips; time-range filter; layers: Density, Constellations (each case linked to its two nearest same-motif cases), City lights; marker legend; case list (desktop panel, ☰ CASES sheet on phones); labels when zoomed in.
- Dossiers: same fields and five status labels as U.S. records, motif tags, sources, Long Watch + Vault connections. Markers are regional; the note says so.
- Connections: 20 Long Watch entries get "◎ View on the Global Atlas"; Vault files for Rendlesham, Tehran and Cressy link to their hubs; hubs link back to the Long Watch and the Vault.

## Critic pass (implemented)
1. Constellations cut from all-pairs to nearest same-motif neighbours (readable, cheaper).
2. Footnote moved clear of the case list.
3. Coastlines decimated 4× when zoomed out; idle drift and pulses rendered at half rate; JS cost per frame < 1 ms (projection 0.3 ms, terminator 0.2 ms measured in Node).
4. Labels appear only when zoomed in (≥1.9×), with dark halo for legibility.
5. Marker colour legend.
6. ☰ CASES list on phones (screen-reader path to every case).
7. U.S. record count read from the Atlas data, not hard-coded.
8. Kongka La dropped: it lies on the India–China Line of Actual Control beside disputed Aksai Chin.
9. Cases without a solid reference (Chilean Navy 2014, Hangzhou 2010, Boianai 1959, Campeche 2004, Valensole 1965) left out rather than sourced weakly.
10. JAL 1628 stays on the U.S. map (it happened over Alaska; it already has dossier PS-059).
11. Explained cases marked explained (Petrozavodsk → Kosmos-955 launch); hoax admissions stated (Belgian photo, 2011).

## International records (29)
| Date | Case | Place | Status | Sources |
|---|---|---|---|---|
| 29 Nov 1989 – Apr 1990 | Belgian UFO wave | Eupen, then across Belgium | Reported event · explanation disputed | [Wikipedia — Belgian UFO wave](https://en.wikipedia.org/wiki/Belgian_UFO_wave) |
| 26–28 Dec 1980 | Rendlesham Forest incident | Rendlesham Forest, Suffolk, England | Reported event · explanation disputed | [The National Archives (UK) — UFO reports](https://www.nationalarchives.gov.uk/explore-the-collection/explore-by-time-period/postwar/ufo-reports/)<br>[Wikipedia — Rendlesham Forest incident](https://en.wikipedia.org/wiki/Rendlesham_Forest_incident) |
| 13–14 Aug 1956 | Lakenheath–Bentwaters radar-visual incident | RAF Lakenheath and RAF Bentwaters, England | Reported event · explanation disputed | [Wikipedia — Lakenheath-Bentwaters incident](https://en.wikipedia.org/wiki/Lakenheath-Bentwaters_incident) |
| August 1990 | The Calvine photograph | Near Calvine, Perthshire, Scotland | Reported event · explanation disputed | [Wikipedia — Calvine UFO photograph](https://en.wikipedia.org/wiki/Calvine_UFO_photograph) |
| 23 Apr 2007 | Alderney airline-pilot sighting | Over the Channel Islands | Reported event · explanation disputed | [Wikipedia — 2007 Alderney UFO sighting](https://en.wikipedia.org/wiki/2007_Alderney_UFO_sighting) |
| 1930s – today (peak 1981–84) | Hessdalen lights | Hessdalen valley, central Norway | Reported event · explanation disputed | [Wikipedia — Hessdalen lights](https://en.wikipedia.org/wiki/Hessdalen_lights) |
| May – Dec 1946 | Ghost rockets | Sweden and Scandinavia | Reported event · explanation disputed | [Wikipedia — Ghost rockets](https://en.wikipedia.org/wiki/Ghost_rockets) |
| 8 Jan 1981 | Trans-en-Provence case | Trans-en-Provence, Var, France | Reported event · explanation disputed | [GEIPAN (CNES) — French official UAP studies](https://www.cnes-geipan.fr/)<br>[Wikipedia — Trans-en-Provence case](https://en.wikipedia.org/wiki/Trans-en-Provence_case) |
| 20 Sep 1977 | Petrozavodsk phenomenon | Petrozavodsk, Karelia (USSR) | Conventional explanation documented | [Wikipedia — Petrozavodsk phenomenon](https://en.wikipedia.org/wiki/Petrozavodsk_phenomenon) |
| 27 Sep 1989 | Voronezh sighting | Voronezh, Russia (USSR) | Allegation · not independently verified | [Wikipedia — Voronezh UFO incident](https://en.wikipedia.org/wiki/Voronezh_UFO_incident) |
| 19 Sep 1976 | Tehran F-4 intercepts | Over Tehran, Iran | Reported event · explanation disputed | [NSA FOIA — DIA summary and Defense Attaché report](https://nsa.gov/Helpful-Links/NSA-FOIA/Declassification-Transparency-Initiatives/FOIA-Reports-and-Releases/FOIA-Reports-and-Releases-List/igphoto/2002761364)<br>[Wikipedia — 1976 Tehran UFO incident](https://en.wikipedia.org/wiki/1976_Tehran_UFO_incident) |
| 16 Sep 1994 | Ariel School sighting | Ruwa, Zimbabwe | Allegation · not independently verified | [Wikipedia — Ariel School UFO incident](https://en.wikipedia.org/wiki/Ariel_School_UFO_incident) |
| 6 Apr 1966 | Westall school sighting | Westall, Melbourne, Australia | Reported event · explanation disputed | [Wikipedia — Westall UFO](https://en.wikipedia.org/wiki/Westall_UFO) |
| 21 Oct 1978 | Disappearance of Frederick Valentich | Over Bass Strait, Australia | Reported event · explanation disputed | [Wikipedia — Disappearance of Frederick Valentich](https://en.wikipedia.org/wiki/Disappearance_of_Frederick_Valentich) |
| 4 Oct 1960 | Cressy cigar-shaped object | Cressy, Tasmania, Australia | Official record / proceeding | [National Archives of Australia — RecordSearch (A703, 580/1/1)](https://recordsearch.naa.gov.au/) |
| December 1978 | Kaikōura lights | Kaikōura coast, New Zealand | Reported event · explanation disputed | [Wikipedia — Kaikōura lights](https://en.wikipedia.org/wiki/Kaik%C5%8Dura_lights) |
| 1977–1978 | Colares flap and Operação Prato | Colares, Pará, Brazil | Official record / proceeding | [Wikipedia — Colares, Pará (Colares UFO flap)](https://en.wikipedia.org/wiki/Colares,_Par%C3%A1) |
| 20 Jan 1996 | Varginha incident | Varginha, Minas Gerais, Brazil | Allegation · not independently verified | [Wikipedia — Varginha UFO incident](https://en.wikipedia.org/wiki/Varginha_UFO_incident) |
| 4 Oct 1967 | Shag Harbour incident | Shag Harbour, Nova Scotia, Canada | Official record / proceeding | [Wikipedia — Shag Harbour UFO incident](https://en.wikipedia.org/wiki/Shag_Harbour_UFO_incident) |
| 20 May 1967 | Falcon Lake incident | Falcon Lake, Manitoba, Canada | Allegation · not independently verified | [Wikipedia — Falcon Lake incident](https://en.wikipedia.org/wiki/Falcon_Lake_Incident) |
| Dawn, 14 April 1561 | The sky battle over Nuremberg | Nuremberg | Reported event · explanation disputed | [Wikipedia — 1561 celestial phenomenon over Nuremberg](https://en.wikipedia.org/wiki/1561_celestial_phenomenon_over_Nuremberg) |
| Summer 1566 | Black spheres over Basel | Basel | Reported event · explanation disputed | [Wikipedia — 1566 celestial phenomenon over Basel](https://en.wikipedia.org/wiki/1566_celestial_phenomenon_over_Basel) |
| 1803 | Utsuro-bune — the hollow ship | Coast of Hitachi province, Japan | Allegation · not independently verified | [Wikipedia — Utsuro-bune](https://en.wikipedia.org/wiki/Utsuro-bune) |
| 2 October 1235 (as given) | Lights that swung and circled | Kamakura, Japan | Reported event · explanation disputed | [Project Signal — The Long Watch (cited sources)](https://cyberameen.github.io/PROJECT-SIGNAL/#long-watch) |
| c. 1056–1063 (written c. 1088) | Shen Kuo’s luminous pearl | Lakes near Yangzhou, China | Reported event · explanation disputed | [Project Signal — The Long Watch (cited sources)](https://cyberameen.github.io/PROJECT-SIGNAL/#long-watch) |
| 22 September 1609 (lunar calendar) | The washbasin in the sky | Gangwon province, Korea | Reported event · explanation disputed | [Project Signal — The Long Watch (cited sources)](https://cyberameen.github.io/PROJECT-SIGNAL/#long-watch) |
| Winter of 218 BCE | Phantom ships in the sky | Roman Italy | Reported event · explanation disputed | [Project Signal — The Long Watch (cited sources)](https://cyberameen.github.io/PROJECT-SIGNAL/#long-watch) |
| 776 CE | The flaming shields of Sigiburg | Sigiburg (Syburg), Westphalia | Reported event · explanation disputed | [Project Signal — The Long Watch (cited sources)](https://cyberameen.github.io/PROJECT-SIGNAL/#long-watch) |
| c. 8000 BCE onward | The carvers of Val Camonica | Val Camonica, Lombardy, Italy | Reported event · explanation disputed | [Wikipedia — Rock Drawings in Valcamonica](https://en.wikipedia.org/wiki/Rock_Drawings_in_Valcamonica) |

## Revert
`git revert -m 1 <merge sha>`, or remove `atlas-world-boot.js` from index.html (the WORLD button disappears; nothing else depends on it).
