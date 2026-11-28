# MISSION REPORT — THE VAULT + WORLD
Overnight mission, finished 2026-11-28. Every phase is merged, deployed to GitHub Pages and live-checked.

## Needs from you (nothing blocked the mission)
1. **Push alerts for Decrypt / transmissions need Worker authorization.** The standing rule says no Worker changes without your OK, so the Worker is untouched. Preferences are stored locally for now. Say the word and I'll wire it.
2. **Live checks in your real Chrome need you to approve site prompts.** Those prompts stalled overnight, so verification ran from the GitHub runner (curl of the live site) and a headless Chrome on phone and desktop sizes instead.
3. *(optional)* A quick look on your own iPhone. Headless rendering has no GPU, so on-device 60 fps is inferred from per-frame JS cost rather than measured.

## Phase 1 — THE VAULT (PR #30, c464b60)
A fourth hub portal, which makes the hub a 2×2 grid on desktop. It includes:
- a once-per-session vault-door entrance;
- the archive, with 9 drawers, search, filters, a legend, stats and thumbnails;
- a document viewer with pinch-zoom, pan, swipe, numbered highlights with plain-English notes, facts and summary;
- the Disclosure Arc: 11 chapters, 1947 → 2026.

All 93 Decrypt puzzle sources open their original file. Full detail is in HANDOFF-VAULT.md.

#### Critic pass 1 (implemented)
1. Door interior now reveals lit archive shelving instead of a black void.
2. Stats strip (files · drawers · pages scanned · span).
3. Badge legend explains what each status means (and what it doesn't).
4. Page thumbnails (blur-up) clipped to each folder card.
5. Files sorted by date within drawers, not alphabetically.
6. Video stills and photo pages labelled by name in the pager.
7. Scan provenance link (public-domain copy) next to the licence.
8. Swipe left/right changes pages at fit scale; async image decoding.
9. Added the 1947 Twining memo (National Archives RG 18 copy) — the Arc cited it.
10. Intro file count computed from the data.
11. Removed the Blue Book Archive cover sheets (third-party, not government text) from three status reports.
12. Fixed a mis-attributed Australian note (the line is McDonald's statement quoted in the file).
#### Critic pass 2 (implemented)
1. Drawers slide in as they scroll into view (transform/opacity only; off in reduced motion).
2. Door pushes in as it opens; red ring pulses with the tumblers.
3. Clearance readout as a single "— CLEARANCE VERIFIED —" line.
4. DECRYPTED stamp moved clear of the page count.
5. Socorro photographs labelled.
6. Summaries re-checked against page text; three claims I could not verify in the documents were rewritten (FBI 1947 timeline, AARO FY2023 conclusion, Sign conclusion wording).
7. Socorro attribution corrected (Quintanilla, not "the CIA").
8. Tehran: removed an unverifiable "judged high-value" claim; uses the documented distribution list.
9. Halt memo: radiation readings correctly placed after the depressions were found.
10. Condon: "roughly a third" → "about 30 percent".
11. Misaligned highlight on the 1969 Air Force summary removed rather than shown wrong.

Critic pass 2 is in HANDOFF-VAULT.md.

### Vault documents, sources and licences
| Year | File | Agency | Status | Pages hosted | Official source | Licence |
|---|---|---|---|---|---|---|
| 1947 | The Twining memo — "AMC Opinion Concerning ‘Flying Discs’" | U.S. Army Air Forces — Air Materiel Command (Lt. Gen. Nathan F. Twining) | record | 3 | [National Archives (RG 18) — reprinted as Appendix R of the Condon Report (DTIC)](https://apps.dtic.mil/sti/pdfs/AD0680977.pdf) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1949 | Project Sign: Unidentified Aerial Objects | U.S. Air Force — Air Materiel Command | record | 3 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1951 | Status Report No. 1 (Grudge / Blue Book series) | U.S. Air Force — Air Technical Intelligence Center | record | 4 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1952 | Project Blue Book Status Report No. 8 | U.S. Air Force — Air Technical Intelligence Center | record | 5 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1953 | Project Blue Book Status Report No. 10 | U.S. Air Force — Air Technical Intelligence Center | record | 4 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1962 | AFR 200-2: Unidentified Flying Objects (UFO) | U.S. Air Force | record | 3 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1966 | Project Blue Book (Air Force fact sheet) | U.S. Air Force | explained | 4 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1969 | U.S. Air Force summary of the UFO program | U.S. Air Force — Office of Public Information | explained | 4 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1947 | FBI "Flying Discs" file, part 1 (1947) | Federal Bureau of Investigation | record | 3 | [FBI Vault — UFO](https://vault.fbi.gov/UFO) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1953 | Report of the Scientific Advisory Panel on UFOs (Robertson Panel) | Central Intelligence Agency — Office of Scientific Intelligence | explained | 5 | [CIA FOIA Reading Room — Report of meetings of the Scientific Advisory Panel](https://www.cia.gov/readingroom/node/2011053) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 2021 | Preliminary Assessment: Unidentified Aerial Phenomena | Office of the Director of National Intelligence | unresolved | 3 | [ODNI — Preliminary Assessment (PDF)](https://www.dni.gov/files/ODNI/documents/assessments/Prelimary-Assessment-UAP-20210625.pdf) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 2023 | 2022 Annual Report on Unidentified Aerial Phenomena | ODNI with AARO | unresolved | 3 | [ODNI — 2022 Annual Report (PDF)](https://www.dni.gov/files/ODNI/documents/assessments/Unclassified-2022-Annual-Report-UAP.pdf) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 2023 | FY2023 Consolidated Annual Report on UAP | Department of Defense — AARO | record | 3 | [Department of Defense — FY2023 Consolidated Annual Report (PDF)](https://media.defense.gov/2023/Oct/18/2003322402/-1/-1/0/FY2023-CONSOLIDATED-ANNUAL-REPORT-ON-UAP-508.PDF) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 2024 | Historical Record Report, Volume 1 | Department of Defense — AARO | explained | 3 | [Department of Defense — AARO Historical Record Report Vol. 1 (PDF)](https://media.defense.gov/2024/Mar/08/2003409233/-1/-1/0/DOPSR-CLEARED-508-COMPLIANT-HRRV1-08-MAR-2024-FINAL.PDF) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1968 | Statement on UFOs — James E. McDonald (House Symposium) | House Committee on Science and Astronautics (hearing record) | contested | 3 | [House Committee on Science and Astronautics — Symposium on UFOs, 29 July 1968 (hearing record)](https://commons.wikimedia.org/wiki/File:Statement_on_Unidentified_Flying_Objects_by_James_E._McDonald.pdf) | Hosted: Published congressional hearing record; marked public domain on Wikimedia Commons. |
| 2023 | UAP Disclosure Act of 2023 (Senate amendment text) | United States Senate | record | 2 | [Congress.gov — S.Amdt.797 (UAP Disclosure Act)](https://www.congress.gov/amendment/118th-congress/senate-amendment/797) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 2023 | UAP Independent Study Team — Final Report | NASA | record | 4 | [NASA — UAP Independent Study Team report (PDF)](https://smd-cms.nasa.gov/wp-content/uploads/2023/09/uap-independent-study-team-final-report.pdf) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1958 | Reports on Flying Saucers and other Aerial Objects in Australia (A703, 580/1/1, part 2) | Australian Government — Department of Air | record | 4 | [National Archives of Australia — RecordSearch (series A703, 580/1/1)](https://recordsearch.naa.gov.au/) | Hosted: Australian Government record; Crown copyright has expired (public domain). |
| 1966 | Investigations of flying saucers in Australia (A703, 569/5/451) | Australian Government — Department of Air | record | 4 | [National Archives of Australia — RecordSearch (series A703, 569/5/451)](https://recordsearch.naa.gov.au/) | Hosted: Australian Government record; Crown copyright has expired (public domain). |
| 1949 | Case file: Wilson, North Carolina | U.S. Air Force — Project Blue Book | record | 2 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1951 | Case file: filed under Orange, Virginia (incl. Lubbock lights) | U.S. Air Force — Project Blue Book | unresolved | 4 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1949 | Case file: New Orleans, Louisiana | U.S. Air Force — Project Blue Book | record | 2 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1959 | Case file: Pennsylvania (American Airlines flight, Feb 1959) | U.S. Air Force — Project Blue Book | contested | 3 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1966 | Case file: Southern Michigan ("swamp gas") | U.S. Air Force — Project Blue Book | contested | 4 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1949 | Case file: Mount Palomar, California | U.S. Air Force — Project Blue Book | record | 2 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1949 | Project Grudge: Unidentified Flying Objects (Technical Report 102-AC 49/15-100) | U.S. Air Force — Air Materiel Command | explained | 2 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1947 | FBI Dallas teletype on the Roswell "disc" (8 July 1947) | Federal Bureau of Investigation — Dallas field office | explained | 1 | [FBI Vault — Roswell UFO](https://vault.fbi.gov/Roswell%20UFO) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1950 | The "Hottel memo" — Flying Saucers, Information Concerning | Federal Bureau of Investigation — Washington Field Office | claim | 1 | [FBI — "UFOs and the Guy Hottel memo"](https://www.fbi.gov/news/stories/ufos-and-the-guy-hottel-memo) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1997 | CIA’s Role in the Study of UFOs, 1947–90 (Studies in Intelligence) | Central Intelligence Agency — Center for the Study of Intelligence | explained | 2 | [CIA Center for the Study of Intelligence (PDF)](https://www.cia.gov/resources/csi/static/cia-role-study-UFOs.pdf) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1964 | Socorro, New Mexico — Blue Book site photographs | U.S. Air Force — Project Blue Book | unresolved | 4 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1965 | Exeter, New Hampshire — Project 10073 record and base report | U.S. Air Force — Project Blue Book | unresolved | 2 | [National Archives — Project Blue Book records](https://www.archives.gov/research/military/air-force/ufos) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1966 | Unidentified Flying Objects — House Armed Services Committee hearing | U.S. House of Representatives — Committee on Armed Services | record | 4 | [House Armed Services Committee hearing, 5 April 1966 (record)](https://commons.wikimedia.org/wiki/File:Committee_on_Armed_Forces_of_the_House_of_Representatives_-_Unidentified_Flying_Objects_.pdf) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1976 | Tehran, 1976 — USAF MIJI Quarterly: "Now You See It, Now You Don’t!" | U.S. Air Force (article by Capt. Henry S. Shields, HQ USAFE) | unresolved | 3 | [NSA FOIA — DIA summary and Defense Attaché report](https://nsa.gov/Helpful-Links/NSA-FOIA/Declassification-Transparency-Initiatives/FOIA-Reports-and-Releases/FOIA-Reports-and-Releases-List/igphoto/2002761364) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1981 | Rendlesham Forest — the Halt memo, "Unexplained Lights" | U.S. Air Force (81st Combat Support Group, RAF Bentwaters) to the UK Ministry of Defence | contested | 1 | [The National Archives (UK) — UFO reports, DEFE 24/1948/1](https://www.nationalarchives.gov.uk/explore-the-collection/explore-by-time-period/postwar/ufo-reports/) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1997 | The Roswell Report: Case Closed | Headquarters, U.S. Air Force (Capt. James McAndrew) | explained | 3 | [The Roswell Report: Case Closed (HQ USAF, 1997)](https://commons.wikimedia.org/wiki/File:McAndrew_-_The_Roswell_report.pdf) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 2020 | FLIR1, GIMBAL and GOFAST — Navy videos officially released | U.S. Navy / Department of Defense | unresolved | 3 | [U.S. Department of Defense — statement on the release of historical Navy videos](https://www.defense.gov/News/Releases/Release/Article/2165713/statement-by-the-department-of-defense-on-the-release-of-historical-navy-videos/) | Hosted: U.S. federal government work — public domain (17 U.S.C. § 105). |
| 1969 | Scientific Study of Unidentified Flying Objects (the Condon Report) | University of Colorado, under U.S. Air Force contract F44620-67-C-0035 | contested | 0 | [Defense Technical Information Center — AD0680975](https://apps.dtic.mil/sti/pdfs/AD0680975.pdf) | Summary + link only |
| 1969 | The end of Project Blue Book (Air Force fact sheet) | U.S. Air Force | record | 0 | [U.S. Air Force fact sheet — UFOs and Project Blue Book](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104590/unidentified-flying-objects-and-air-force-project-blue-book/) | Summary + link only |
| 2026 | PURSUE releases on WAR.GOV/UFO | Department of War (Defense) with ODNI, FBI, NASA, DOE and State | unresolved | 0 | [WAR.GOV/UFO — the release collection](https://www.war.gov/UFO/) | Summary + link only |

## Phase 2 — GLOBAL ATLAS (PR #31, 4a32434)
◎ WORLD in the Atlas flies out from the U.S. map to an orthographic globe. The globe has:
- a real-time terminator;
- constellations, density and city-light layers;
- a time filter and region jumps;
- 29 international dossiers, cross-linked with the Long Watch and the Vault.

Full detail is in HANDOFF-WORLD.md.

#### Critic pass (implemented)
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

### International cases (29) and sources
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

## Phase 3 — RECONSTRUCTIONS batch 2 (PR #32 d55f8dd, PR #33 aee4ff6)
All seven priority cases are built and shipped:
- Rendlesham, Tehran and Belgium, which open from the globe;
- Exeter, Lubbock, Kecksburg and O'Hare, which open from the U.S. Atlas.

Each beat cites a pinned Wikipedia revision, and conflicting accounts get their own beats. Each case carries the label "RECONSTRUCTION — based on cited accounts; artistic interpretation". Critic list and sources are in HANDOFF-RECON2.md.

## Phase 4 — polish and verification
- **Regression suite:** phone and desktop runs cover the hub, Long Watch, Vault, globe, cross-links and reconstructions. No console errors.
- **Memory:** Vault, globe and three reconstructions were opened and closed 8 times. The heap after garbage collection went 9 → 11 → 11 MB, so it stays flat once the modules load.
- **Globe cost:** under 1 ms of JS per frame (projection about 0.3 ms, shading about 0.2 ms). Idle frames run at half rate, and a decimated coastline is used when zoomed out. Headless fps (18.5) reflects software rendering, not the device.
- **Live:** every new asset returns 200, and the deployed atlas-recon2.js registers 7 cases.
- **Reduced motion:** the Vault door takes 0.9 s, the globe runs without drift, and reconstructions switch to Prev/Next steps.

## Recordings
Recordings are the headless captures attached in chat:
- vault-entrance.gif
- vault-viewer.gif
- disclosure-arc.gif
- hub-2x2.png
- globe-flight.gif
- recon-*.gif (×7)

## Handoff and logs
Handoff files:
- HANDOFF-HOOKED.md
- HANDOFF-VAULT.md
- HANDOFF-WORLD.md
- HANDOFF-RECON2.md

PROGRESS.md holds the design docs and step log.

## How to revert
Revert newest first, with `git revert -m 1 <sha>`:
1. aee4ff6 (Kecksburg and O'Hare)
2. d55f8dd (reconstructions)
3. 4a32434 (Global Atlas)
4. c464b60 (Vault)

Each revert is self-contained.
