# HANDOFF — THE VAULT (Phase 1)
Stamp `20261128v1`: vault-boot.js, vault-portal.css (eager); vault.css, vault-data.js, vault.js (lazy, precached by sw.js via the vault-boot stamp); scans `vault/<id>/p<k>-{900,1600}.webp` load on demand with inline blur-up LQIP.

## What it is
- Hub: 4th portal `#vault-launch` "OPEN THE VAULT" (gunmetal + crimson, rotating dial, crimson glint); the hub grid is now 2×2 on desktop and one column on phones.
- Entrance (once per session, skippable, reduced-motion 0.9 s): 8 emerald bolts retract, tumblers spin, biometric sweep reads the agent ID — CLEARANCE VERIFIED, pressure hiss, door swings open onto the lit archive with dust motes. Audio: bolt/tumbler/scan/hiss/open cues + a `vault` room-tone zone in sound-barrier.js.
- Archive: 9 drawers, search, filters (agency · decade · status · motif), badge legend, stats strip, folder cards with page thumbnails, DECRYPTED BY AGENT stamps.
- Viewer: folder slide-in, blur-up → crisp, scanner sweep, pinch/wheel/double-tap zoom, drag pan, swipe pages, numbered emerald highlights with plain-English notes (tap a note to fly to the line), facts, summary, why it matters, redaction notes, official source, licence + scan provenance, motifs, connections (Atlas dossiers, Long Watch entries, other Vault files).
- Disclosure Arc: 11 chapters 1947 → 2026, each opening its documents.
- Decrypt: all 93 puzzle sources live in the Vault; the Decrypt result and the Agent File open the source file directly (`window.__vaultOpen({doc})`, deep link `#vault/<id>`).

## Critic pass 1 (implemented)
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
## Critic pass 2 (implemented)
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

## Documents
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

## Integrity notes
- Hosted scans: U.S. federal works (17 U.S.C. § 105) and an expired-copyright Australian Government record; newspaper clippings inside Blue Book files are never shown.
- Not hosted (summary + official link): Condon Report (contractor report), Blue Book closure (af.mil web page), WAR.GOV/UFO 2026 releases.
- Highlight boxes were located by text layer or Tesseract OCR and every one was checked visually against the scan.
- Build: `tools/vault/build.py` (renders pages, locates highlights) → `tools/vault/compose.py` (writes vault-data.js). Sources come from research branches `hooked-research-results`, `vault-research-results{,2,3}`.

## Revert
`git revert -m 1 <merge sha>`; or soft-disable by removing the `#vault-launch` button, `vault-boot.js` and `vault-portal.css` from index.html.
