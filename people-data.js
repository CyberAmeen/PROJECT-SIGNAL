/* PROJECT SIGNAL — PERSONS OF INTEREST: data.
   One entry per person. Public role only. Every claim is kept apart from what is verified and what critics say.
   Quotes are short, on-record, and carry their source. Sources marked p:1 are primary (official records, testimony,
   the person's own published words); they are listed first in the dossier.
   tools/people/build.mjs turns this file into people-registry.js (names + aliases for site-wide links),
   data/people-mentions.json ("Mentioned in") and assets/people/CREDITS.json (photo credits, filled in by hand). */
window.PSPeopleData = {
v: 1,
cats: {
 military: 'Military witnesses',
 insider: 'Insiders & officials',
 science: 'Scientists & reporters',
 politics: 'Politicians',
 witness: 'Famous witnesses',
 disputed: 'Disputed figures'
},
badges: {
 record: ['Official record', 'Their public role is documented in official records.'],
 corroborated: ['Corroborated witness', 'Another named witness or an official record backs the core of their account.'],
 testimony: ['Sworn testimony', 'They told Congress under oath. What they described has not been independently verified.'],
 contested: ['Contested account', 'Parts of their story are documented; key claims are disputed by records or investigators.'],
 claim: ['Unverified account', 'A sincere, widely reported account that no independent evidence confirms.'],
 witness: ['Documented witness', 'A credible report on file; investigators favour an ordinary explanation.'],
 science: ['Scientist', 'A trained scientist or researcher. Their views on the phenomenon are their own.'],
 sciclaims: ['Scientist · claims contested', 'A credentialed scientist whose UAP-related claims most peers reject.'],
 press: ['Journalist', 'A reporter whose stories broke major developments.'],
 disputed: ['Disputed', 'Central claims are unsupported by records, and investigators — including UFO researchers — have challenged them.']
},
people: [
/* ---------------------------------------------------------------- MILITARY WITNESSES */
{ slug: 'david-fravor', name: 'David Fravor', cat: 'military', badge: 'corroborated',
  aliases: ['David Fravor', 'Dave Fravor', 'Commander David Fravor', 'Cmdr. David Fravor', 'Commander Fravor', 'Cmdr. Fravor', 'Cmdr Fravor'],
  role: 'Retired U.S. Navy commander, F/A-18F squadron commander', era: '2004 · USS Nimitz',
  line: 'The fighter pilot who dived toward the “Tic Tac,” then told Congress about it under oath.',
  story: [
   'On 14 November 2004, Commander David Fravor — commanding officer of the Navy’s VFA-41 “Black Aces” — was on a training flight with the Nimitz Carrier Strike Group about 100 miles southwest of San Diego when controllers sent his two jets toward something the strike group had been tracking. Looking down, he says, he saw a smooth white object with no wings, no rotors and no exhaust, shaped like a Tic Tac, moving erratically above a patch of churning whitewater.',
   'He descended toward it. By his account it rose to meet him, then shot away faster than anything he had seen. A third jet later filmed an object with its infrared pod — the clip now called FLIR1, which the Navy designates an unidentified aerial phenomenon. Fravor’s story reached the public through The New York Times in December 2017 and 60 Minutes in 2021, and on 26 July 2023 he repeated it under oath to a House Oversight subcommittee.'
  ],
  timeline: [
   ['2004-11-14', 'Encounter off San Diego with wingman Alex Dietrich'],
   ['2017-12-16', 'Account published as the Pentagon’s UAP program is revealed'],
   ['2020-04-27', 'Pentagon formally releases FLIR1 and two other Navy videos'],
   ['2021-05-16', 'Interviewed with Dietrich on CBS’s 60 Minutes'],
   ['2023-07-26', 'Sworn testimony to the House Oversight subcommittee']
  ],
  claims: ['The object had no wings, rotors or visible exhaust.', 'It mirrored his descent and then accelerated away beyond any known aircraft.'],
  verified: ['He commanded VFA-41 and flew that day; his sworn statement is in the House record.', 'His wingman, Alex Dietrich, describes the same object.', 'The Navy calls the objects in its three released videos unidentified aerial phenomena.'],
  critics: ['The pilots’ remembered durations differ, and no footage exists of their own close encounter.', 'Skeptical analysts argue FLIR1 is consistent with a distant aircraft seen through an infrared camera.'],
  quote: { q: 'this little white Tic-Tac-looking object', when: '60 Minutes, 2021', src: 'https://www.cbsnews.com/news/navy-ufo-sighting-60-minutes-2021-05-16' },
  sources: [
   { p: 1, label: 'House Oversight hearing record, 26 July 2023 (govinfo)', url: 'https://www.govinfo.gov/content/pkg/CHRG-118hhrg53022/html/CHRG-118hhrg53022.htm' },
   { p: 1, label: 'House Oversight Committee: hearing page and witness statements', url: 'https://oversight.house.gov/hearing/unidentified-anomalous-phenomena-implications-on-national-security-public-safety-and-government-transparency' },
   { label: 'CBS News, 60 Minutes: Navy pilots recall 2004 sighting', url: 'https://www.cbsnews.com/news/navy-ufo-sighting-60-minutes-2021-05-16' },
   { label: 'American Legion Magazine: the Navy designates the video objects as UAP', url: 'https://www.legion.org/information-center/news/magazine/2020/february/a-threat-unmet' },
   { label: 'The Daily Grail: the pilots’ accounts compared', url: 'https://www.dailygrail.com/?p=25870' }
  ],
  links: { atlas: ['ps-018', 'ps-057'], watch: ['nimitz', 'hearing'], vault: ['navy-videos-2020'] } },

{ slug: 'alex-dietrich', name: 'Alex Dietrich', cat: 'military', badge: 'corroborated',
  aliases: ['Alex Dietrich', 'Lt. Cmdr. Alex Dietrich', 'Lieutenant Commander Alex Dietrich', 'Alex Anne Dietrich'],
  role: 'Retired U.S. Navy lieutenant commander, Fravor’s wingman', era: '2004 · USS Nimitz',
  line: 'The second pilot over the Tic Tac — who spoke up years later and asked not to be defined by it.',
  story: [
   'Lieutenant Commander Alex Dietrich flew the second F/A-18F in David Fravor’s formation on 14 November 2004, about 100 miles southwest of San Diego. From above, she watched the encounter unfold below: a small white object moving over the water with, as she put it, no predictable movement and no predictable trajectory.',
   'For years she stayed out of the story, appearing only in silhouette in a television series. In May 2021 she spoke openly on 60 Minutes, explaining that she felt a duty to describe what she saw from a taxpayer-funded aircraft. She has been careful about what she claims: she does not call herself a whistleblower, does not say the object was alien, and has said she hopes not to be “the UFO, Tic Tac person” for the rest of her life.'
  ],
  timeline: [
   ['2004-11-14', 'Flies as wingman in the Tic Tac encounter'],
   ['2021-05-16', 'First on-camera interview, on 60 Minutes'],
   ['2021-06-25', 'Tells Reuters she hopes UFO interest will “normalize”']
  ],
  claims: ['The object was a real, physical thing she watched with her own eyes.', 'It moved with no predictable trajectory.'],
  verified: ['She flew in Fravor’s formation that day.', 'Her description of the object matches Fravor’s.', 'She has spoken on the record under her own name.'],
  critics: ['Her recollection of how long the encounter lasted differs from Fravor’s.', 'The only video (FLIR1) was filmed later by a different crew, not during her encounter.'],
  quote: { q: 'No predictable movement, no predictable trajectory', when: '60 Minutes, 2021', src: 'https://www.cbsnews.com/news/navy-ufo-sighting-60-minutes-2021-05-16' },
  sources: [
   { label: 'CBS News, 60 Minutes: Navy pilots recall 2004 sighting', url: 'https://www.cbsnews.com/news/navy-ufo-sighting-60-minutes-2021-05-16' },
   { label: 'Reuters via Yahoo News: a retired Navy pilot recalls the encounter', url: 'https://news.yahoo.com/normalizing-ufos-retired-u-navy-035430385.html' },
   { label: 'Washington Post via HeraldNet: “I do feel a duty and obligation”', url: 'https://www.heraldnet.com/2021/05/26/comment-how-a-ufo-changed-life-of-working-mom-fighter-pilot/' },
   { label: 'The Daily Grail: the pilots’ accounts compared', url: 'https://www.dailygrail.com/?p=25870' }
  ],
  links: { atlas: ['ps-018'], watch: ['nimitz'], vault: ['navy-videos-2020'] } },

{ slug: 'ryan-graves', name: 'Ryan Graves', cat: 'military', badge: 'testimony',
  aliases: ['Ryan Graves', 'Lt. Ryan Graves', 'Lieutenant Ryan Graves'],
  role: 'Former U.S. Navy F/A-18F pilot; founder of Americans for Safe Aerospace', era: '2014–15 · Atlantic ranges',
  line: 'A Navy pilot who says unknown objects shared his training airspace almost every day.',
  story: [
   'In 2014 and 2015, Lieutenant Ryan Graves was flying F/A-18F Super Hornets in training airspace off the U.S. East Coast. He says aircrew in his squadron began seeing unknown objects — first on their upgraded radars, then with their own eyes — and that they appeared in the restricted airspace off Virginia Beach “every day for at least a couple of years.”',
   'Graves became one of the first active-duty-era pilots to go public. He founded Americans for Safe Aerospace to collect reports from military and airline crews, and on 26 July 2023 testified under oath that stigma keeps pilots quiet; he estimated only about five percent of sightings are ever reported. What his squadron saw has never been officially identified.'
  ],
  timeline: [
   ['2014', 'Unknown radar tracks and sightings begin in East Coast training airspace'],
   ['2021-05-16', 'Describes daily sightings on 60 Minutes'],
   ['2023-07-26', 'Sworn testimony to the House Oversight subcommittee']
  ],
  claims: ['Unknown objects appeared almost daily in his training airspace for at least two years.', 'Most pilot sightings go unreported because of stigma.'],
  verified: ['He flew F/A-18Fs for the Navy and testified under oath in July 2023.', 'The Navy’s GIMBAL and GOFAST videos come from East Coast training flights of that period.'],
  critics: ['The objects have never been identified, and no official finding supports an exotic origin.', 'AARO’s director told the Senate in 2023 that the office had found no credible evidence of off-world technology in its cases.'],
  sources: [
   { p: 1, label: 'House Oversight hearing record, 26 July 2023 (govinfo)', url: 'https://www.govinfo.gov/content/pkg/CHRG-118hhrg53022/html/CHRG-118hhrg53022.htm' },
   { label: 'Global News: pilots open up on 60 Minutes', url: 'https://globalnews.ca/news/7863024/ufo-navy-pilot-uap-nimitz-virginia-beach' },
   { label: 'Stars and Stripes via American Legion: “UAP are in our airspace”', url: 'https://www.legion.org/information-center/news/newsletters/2023/july/uap-are-in-our-airspace-former-military-personnel-warn-congress-of-alien-objects-threatening-nationa' },
   { label: 'NBC News: five memorable moments from the hearing', url: 'https://www.nbcnews.com/politics/congress/are-5-memorable-moments-congress-ufo-hearing-rcna96476' },
   { label: 'Military Times: “no credible evidence,” AARO director tells senators', url: 'https://www.militarytimes.com/news/your-military/2023/04/21/no-credible-evidence-of-alien-ufo-activity-pentagon-official-says/' }
  ],
  links: { atlas: ['ps-057'], watch: ['hearing'], vault: ['navy-videos-2020'] } },

{ slug: 'robert-salas', name: 'Robert Salas', cat: 'military', badge: 'contested',
  aliases: ['Robert Salas', 'Robert L. Salas'],
  role: 'Former U.S. Air Force missile launch officer, Malmstrom AFB', era: '1967 · Montana',
  line: 'A launch officer who says a glowing object hovered over his missile site as the missiles went dead.',
  story: [
   'In March 1967, First Lieutenant Robert Salas was on duty underground in a Minuteman launch capsule at Malmstrom Air Force Base, Montana. In accounts he began giving publicly in the 1990s, he says a security guard topside phoned in a panic about a glowing red object hovering over the front gate — and that minutes later the nuclear missiles under his crew’s control dropped off alert, one after another.',
   'Air Force records do confirm that on 16 March 1967 all ten missiles of Malmstrom’s Echo Flight went off alert nearly simultaneously and were investigated. But those records describe a technical fault and mention no UFO, and Salas places his own experience at a different flight, Oscar. He signed an affidavit and spoke at a 2010 press conference on sightings at nuclear sites; critics say his story has shifted between flights and dates over the years.'
  ],
  timeline: [
   ['1967-03-16', 'Echo Flight’s ten missiles go off alert (Air Force record)'],
   ['1995', 'Salas first goes public with his account'],
   ['2010-09-27', 'National Press Club event and signed affidavit']
  ],
  claims: ['A red, pulsating, oval object hovered over the site.', 'UFOs disabled the missiles under his crew’s control.'],
  verified: ['He served as a missile officer at Malmstrom in 1967.', 'Echo Flight’s missiles did shut down on 16 March 1967; the unit history records it.'],
  critics: ['The official history attributes the Echo Flight shutdown to a technical cause and records no UFO.', 'James Carlson, whose father commanded Echo Flight, argues the accounts have been merged and changed over time.'],
  quote: { q: 'The missiles shut down, 10 Minuteman missiles.', when: 'Press conference, 2010', src: 'https://www.foxnews.com/tech/2010/09/23/aliens-monitoring-nukes-worry-ex-air-force-officers.html' },
  sources: [
   { p: 1, label: 'Affidavit of Robert L. Salas, 2010 (DocumentCloud)', url: 'https://s3.documentcloud.org/documents/9329/malmstrom-ufo-testimonials.pdf' },
   { label: 'Fox News: ex–Air Force officers on nuclear-site sightings (2010)', url: 'https://www.foxnews.com/tech/2010/09/23/aliens-monitoring-nukes-worry-ex-air-force-officers.html' },
   { label: 'Wikipedia: Malmstrom UFO incident (quotes the unit history)', url: 'https://en.wikipedia.org/wiki/Malmstrom_UFO_incident' },
   { label: 'Skeptoid #842: The Day the UFO Deactivated the Nukes', url: 'https://skeptoid.com/episodes/842' },
   { label: 'James Carlson: Echo Flights of Fantasy (critique)', url: 'https://metabunk.org/attachments/42303580-echo-flights-of-fantasy-anatomy-of-a-ufo-hoax-by-james-carlson-pdf.41390' }
  ],
  links: { atlas: ['ps-044', 'ps-045'], watch: ['malmstrom'], vault: [] } },

{ slug: 'jesse-marcel', name: 'Jesse Marcel', cat: 'military', badge: 'contested',
  aliases: ['Jesse Marcel', 'Jesse A. Marcel', 'Major Jesse Marcel', 'Maj. Jesse Marcel', 'Major Jesse A. Marcel'],
  role: 'Intelligence officer, 509th Bomb Group, Roswell', era: '1947 · 1978',
  line: 'The officer who picked up the Roswell debris — and three decades later said it was not from Earth.',
  story: [
   'In early July 1947, Major Jesse Marcel, intelligence officer of the 509th Bomb Group at Roswell Army Air Field, drove out with a counterintelligence officer to rancher Mac Brazel’s land and gathered strange debris. The base announced it had recovered a “flying disc.” Within a day, in General Roger Ramey’s office at Fort Worth, Marcel was photographed holding foil-covered wreckage, and Ramey announced it was a weather balloon.',
   'The story sat quiet for thirty years. In 1978, retired, Marcel told researcher Stanton Friedman that the balloon explanation was a cover and that the material had not come from this world — the interview that launched the Roswell legend. The Air Force’s reports of 1994 and 1997 concluded the debris came from Project Mogul, a classified balloon train built to detect Soviet nuclear tests.'
  ],
  timeline: [
   ['1947-07-08', 'Roswell base announces a “flying disc”; Marcel photographed at Fort Worth'],
   ['1978-02', 'Tells Stanton Friedman the debris was not of this Earth'],
   ['1994', 'Air Force report links the debris to Project Mogul'],
   ['1997', 'Air Force publishes “The Roswell Report: Case Closed”']
  ],
  claims: ['The weather-balloon story was a cover.', 'The debris was unlike any earthly material.'],
  verified: ['He was the 509th’s intelligence officer and handled the debris in 1947.', 'Contemporary records and photos show him with the material at Fort Worth.'],
  critics: ['In 1947 he himself described the wreckage as parts of a weather device.', 'The Air Force identified the debris as Project Mogul balloon equipment.'],
  quote: { q: 'parts of the weather device', when: 'Fort Worth, July 1947', src: 'https://en.wikipedia.org/wiki/Roswell_incident' },
  sources: [
   { p: 1, label: 'U.S. Air Force Roswell report (via NSA declassified files)', url: 'https://www.nsa.gov/news-features/declassified-documents/ufo/assets/files/report_af_roswell.pdf' },
   { p: 1, label: 'Fort Worth Star-Telegram photograph, 8 July 1947 (UT Arlington Libraries)', url: 'https://mavmatrix.uta.edu/specialcollections_startelegram1940s/35499' },
   { label: 'Wikipedia: Roswell incident', url: 'https://en.wikipedia.org/wiki/Roswell_incident' },
   { label: 'DVIDS: intelligence agents investigate UFOs in Roswell', url: 'https://www.dvidshub.net/news/printable/475677' }
  ],
  links: { atlas: ['ps-020'], watch: ['roswell'], vault: ['roswell-teletype-1947', 'caseclosed-1997'] } },

/* ---------------------------------------------------------------- INSIDERS & OFFICIALS */
{ slug: 'luis-elizondo', name: 'Luis Elizondo', cat: 'insider', badge: 'contested',
  aliases: ['Luis Elizondo', 'Lue Elizondo', 'Luis D. Elizondo'],
  role: 'Former Pentagon counterintelligence official', era: '2017 · AATIP',
  line: 'He says he ran the Pentagon’s secret UFO program. The Pentagon has said he didn’t.',
  story: [
   'Luis Elizondo, a career counterintelligence officer who worked in the Office of the Under Secretary of Defense for Intelligence, resigned in October 2017 and became the public face of the government’s UFO question two months later, when The New York Times revealed the Advanced Aerospace Threat Identification Program. Before leaving, he says, he arranged for three Navy videos to be released and wrote to Defense Secretary Jim Mattis that a potential threat was being ignored.',
   'His role is the sharpest dispute in the modern story. Pentagon spokespeople said in 2019 that he had “no assigned responsibilities” for AATIP, while FOIA releases show emails and a memo he drafted about the program, and former Senator Harry Reid stated on record that Elizondo led it. His 2024 book, Imminent, describes crash retrievals; the Pentagon’s 2024 historical report found no evidence of such programs, and he called that report dishonest.'
  ],
  timeline: [
   ['2017-10', 'Resigns, citing official neglect of the UAP issue'],
   ['2017-12-16', 'Named in The New York Times’ AATIP story'],
   ['2019', 'Pentagon says he had no assigned AATIP responsibilities'],
   ['2024-03-08', 'Denounces AARO’s Historical Record Report'],
   ['2024-08', 'Publishes Imminent']
  ],
  claims: ['He directed AATIP.', 'The government has recovered craft of non-human origin.'],
  verified: ['He worked in the Pentagon’s intelligence office and was involved with AATIP; his own emails and a memo he drafted are in FOIA releases.', 'He helped bring the three Navy videos to the public.'],
  critics: ['The Pentagon has repeatedly said he had no assigned responsibilities for AATIP.', 'AARO’s 2024 report found no evidence of hidden crash-retrieval programs.'],
  quote: { q: 'intentionally dishonest, inaccurate and dangerously misleading', when: 'On AARO’s report, 2024', src: 'https://www.universetoday.com/articles/pentagon-rules-out-uap-ufo-coverup' },
  sources: [
   { p: 1, label: 'Department of Defense FOIA reading room: Elizondo emails (21-F-0938)', url: 'https://www.esd.whs.mil/Portals/54/Documents/FOID/Reading%20Room/Public_Affairs/21-F-0938-PA-Elizondo-Emails.pdf' },
   { label: 'Washington Post via The Gazette: head of the Pentagon’s UFO office sought to make evidence public', url: 'https://gazette.com/?p=1076440' },
   { label: 'The Black Vault: the Pentagon corrects the record on AATIP (2019)', url: 'https://www.theblackvault.com/documentarchive/the-pentagon-corrects-record-on-secret-ufo-program-2019/amp' },
   { label: 'The Black Vault: the AATIP memo after a FOIA battle', url: 'https://www.theblackvault.com/documentarchive/aatip-memo-unveiled-after-foia-battle-dod-inconsistencies-exposed/amp' },
   { label: 'Universe Today: Pentagon report rules out a UFO cover-up', url: 'https://www.universetoday.com/articles/pentagon-rules-out-uap-ufo-coverup' },
   { label: 'Scientific American: what really happened at the Pentagon’s UFO office', url: 'https://www.scientificamerican.com/article/what-really-happened-at-the-pentagons-once-hidden-ufo-office/' }
  ],
  links: { atlas: ['ps-058', 'ps-055'], watch: ['aatip', 'aaro'], vault: ['aaro-hrr-2024', 'navy-videos-2020'] } },

{ slug: 'david-grusch', name: 'David Grusch', cat: 'insider', badge: 'testimony',
  aliases: ['David Grusch', 'David Charles Grusch', 'Maj. David Grusch', 'Major David Grusch'],
  role: 'Former Air Force and NGA intelligence officer', era: '2023 · whistleblower',
  line: 'Told Congress under oath that the U.S. holds craft of non-human origin. No evidence has been made public.',
  story: [
   'David Grusch served 14 years as an intelligence officer with the Air Force and the National Geospatial-Intelligence Agency, and was the National Reconnaissance Office’s representative to the Pentagon’s UAP Task Force. On 5 June 2023, a story by journalists Leslie Kean and Ralph Blumenthal in The Debrief reported his allegation: that the United States had recovered intact and partial craft of non-human origin, and hidden the programs from Congress.',
   'Seven weeks later he repeated those claims under oath to a House Oversight subcommittee, saying specifics were classified and could be shared only in a secure setting. The Intelligence Community Inspector General had found his complaint — that information was being kept from Congress — “urgent and credible”: a finding about the complaint, not about the craft. AARO says he declined repeated invitations to be interviewed, and its 2024 report found no evidence any such program exists.'
  ],
  timeline: [
   ['2022-05', 'Files a complaint with the Intelligence Community Inspector General'],
   ['2022-07', 'Inspector General finds the complaint urgent and credible'],
   ['2023-06-05', 'His allegations published by The Debrief'],
   ['2023-07-26', 'Sworn testimony to the House Oversight subcommittee'],
   ['2024-03-08', 'AARO report finds no evidence of retrieval programs']
  ],
  claims: ['The U.S. has recovered craft and biological remains of non-human origin.', 'Reverse-engineering programs have been hidden from Congress.'],
  verified: ['His career and task-force role were confirmed by his lawyers and in sworn testimony.', 'The Inspector General found his concealment complaint urgent and credible.'],
  critics: ['AARO says he refused repeated invitations to share his evidence with it.', 'AARO’s first director wrote that the office had found no credible evidence for any reverse-engineering program.'],
  sources: [
   { p: 1, label: 'House Oversight hearing record, 26 July 2023 (govinfo)', url: 'https://www.govinfo.gov/content/pkg/CHRG-118hhrg53022/html/CHRG-118hhrg53022.htm' },
   { p: 1, label: 'AARO memorandum: invitations to interview Mr. Grusch (DoD FOIA)', url: 'https://www.esd.whs.mil/Portals/54/Documents/FOID/Reading%20Room/UFOsandUAPs/24-F-0250_Final_Product.pdf' },
   { label: 'The Debrief: intelligence officials say the U.S. has retrieved non-human craft', url: 'https://thedebrief.org/uap/intelligence-officials-say-u-s-has-retrieved-non-human-craft' },
   { label: 'The Debrief: his former attorneys on the Inspector General finding', url: 'https://thedebrief.org/defense/compass-rose-attorneys-formally-end-association-with-uap-whistleblower-david-grusch' },
   { label: 'Fortune: AARO’s director responds to the hearing', url: 'https://fortune.com/2023/07/29/congress-ufos-hearing-uaps-aliens-insulting-pentagon-official-linkedin-page/' },
   { label: 'CBS News: the House hearing', url: 'https://www.cbsnews.com/news/ufo-hearing-uap-house-oversight-committee-testimony-live-stream' }
  ],
  links: { atlas: ['ps-057', 'ps-058'], watch: ['hearing', 'aaro'], vault: ['aaro-hrr-2024'] } },

{ slug: 'christopher-mellon', name: 'Christopher Mellon', cat: 'insider', badge: 'record',
  aliases: ['Christopher Mellon', 'Chris Mellon', 'Christopher K. Mellon'],
  role: 'Former Deputy Assistant Secretary of Defense for Intelligence', era: '2017 · today',
  line: 'A former Pentagon intelligence official who helped put the Navy videos in front of the public.',
  story: [
   'Christopher Mellon served as Deputy Assistant Secretary of Defense for Intelligence under Presidents Clinton and George W. Bush, and as minority staff director of the Senate Intelligence Committee. After learning of the Pentagon’s quiet UAP work, he obtained three Navy infrared videos and helped get them published — two alongside The New York Times story in December 2017, and a third with his own Washington Post op-ed in March 2018.',
   'Since then he has argued in op-eds, interviews and letters to Congress that the government has failed to investigate repeated military encounters, calling it an intelligence failure. He does not claim to know what the objects are; his case is that nobody has seriously looked.'
  ],
  timeline: [
   ['Clinton & Bush years', 'Deputy Assistant Secretary of Defense for Intelligence'],
   ['2017-12', 'Navy videos published with The New York Times story'],
   ['2018-03-09', 'Washington Post op-ed: “The Military Keeps Encountering UFOs”'],
   ['2024-11-13', 'Statement submitted to a House Oversight UAP hearing']
  ],
  claims: ['Military encounters with UAP are frequent and have been ignored.', 'A serious effort would draw on satellite, radar and intelligence data.'],
  verified: ['His Pentagon and Senate posts are a matter of record.', 'He provided the videos the Navy later officially released.'],
  critics: ['AARO’s first director said the office had found no objects that defy the known laws of physics.', 'Skeptics argue the videos show ordinary objects distorted by infrared cameras.'],
  quote: { q: 'analysts able to review infrared satellite data, NORAD radar databases', when: 'Washington Post, 2018', src: 'https://www.space.com/39961-pentagon-aliens-investigation.html' },
  sources: [
   { p: 1, label: 'Mellon statement to the House Oversight subcommittee, 13 Nov 2024 (congress.gov)', url: 'https://www.congress.gov/118/meeting/house/117721/documents/HHRG-118-GO12-20241113-SD005.pdf' },
   { label: 'Space.com: declassified military video shows “UFO” off East Coast', url: 'https://www.space.com/39961-pentagon-aliens-investigation.html' },
   { label: 'The Debrief: Mellon on releasing unclassified UAP videos', url: 'https://thedebrief.org/uap/will-the-declassification-task-force-or-president-trump-compel-dod-to-release-its-trove-of-unclassified-uap-videos' },
   { label: 'History.com: Chris Mellon and UFO investigations', url: 'https://www.history.com/articles/chris-mellon-ufo-investigations' }
  ],
  links: { atlas: ['ps-018'], watch: ['aatip'], vault: ['navy-videos-2020'] } },

{ slug: 'sean-kirkpatrick', name: 'Sean Kirkpatrick', cat: 'insider', badge: 'record',
  aliases: ['Sean Kirkpatrick', 'Sean M. Kirkpatrick', 'Dr. Sean Kirkpatrick'],
  role: 'Physicist; first director of AARO, 2022–2023', era: '2022–23 · AARO',
  line: 'The Pentagon’s first UAP chief, who told the Senate he had seen no credible evidence of anything alien.',
  story: [
   'A physicist who had worked in missile and space intelligence, Sean Kirkpatrick became the first director of the Pentagon’s All-domain Anomaly Resolution Office (AARO) on 20 July 2022. Testifying to a Senate Armed Services subcommittee on 19 April 2023, he said the office had found no credible evidence of extraterrestrial activity among the hundreds of cases it was reviewing — and showed two videos, one of them still unresolved.',
   'After the July 2023 House hearing, he wrote publicly that the testimony was insulting to Defense Department staff, and that the central source of the crash-retrieval allegations had refused to speak with AARO. He stepped down in December 2023; the office’s 2024 Historical Record Report, begun under him, found no evidence of hidden alien-technology programs.'
  ],
  timeline: [
   ['2022-07-20', 'Named first director of AARO'],
   ['2023-04-19', 'Testifies to the Senate Armed Services subcommittee'],
   ['2023-07', 'Publicly rebuts claims made at the House hearing'],
   ['2023-12', 'Steps down as AARO director']
  ],
  claims: ['UAP cases resolve into ordinary objects when data are good enough.', 'Claims of alien-technology programs come from circular reporting.'],
  verified: ['He led AARO from July 2022 to December 2023.', 'His Senate testimony and statement are in the official record.'],
  critics: ['Disclosure advocates accuse AARO of continuing a cover-up.', 'Grusch says he raised concerns with Kirkpatrick in 2022 that were not followed up.'],
  quote: { q: 'no credible evidence thus far of extraterrestrial activity', when: 'Senate testimony, 2023', src: 'https://www.militarytimes.com/news/your-military/2023/04/21/no-credible-evidence-of-alien-ufo-activity-pentagon-official-says/' },
  sources: [
   { p: 1, label: 'Senate Armed Services: Kirkpatrick statement for the record, 19 April 2023', url: 'https://www.armed-services.senate.gov/download/kirkpatrick-statement' },
   { p: 1, label: 'Senate Armed Services: hearing transcript, 19 April 2023', url: 'https://www.armed-services.senate.gov/download/transcript-4-19-2023' },
   { label: 'Military Times: no credible evidence of alien activity', url: 'https://www.militarytimes.com/news/your-military/2023/04/21/no-credible-evidence-of-alien-ufo-activity-pentagon-official-says/' },
   { label: 'The Debrief: AARO director challenges claims made at the hearing', url: 'https://thedebrief.org/uap/director-of-pentagons-uap-investigations-challenges-claims-made-in-recent-uap-hearing' }
  ],
  links: { atlas: ['ps-058', 'ps-060'], watch: ['aaro', 'yukon'], vault: ['aaro-fy2023', 'aaro-trends-2023', 'aaro-hrr-2024'] } },

{ slug: 'edward-ruppelt', name: 'Edward Ruppelt', cat: 'insider', badge: 'record',
  aliases: ['Edward Ruppelt', 'Edward J. Ruppelt', 'Captain Edward Ruppelt', 'Capt. Edward Ruppelt', 'Captain Ruppelt', 'Capt. Ruppelt'],
  role: 'First head of Project Blue Book', era: '1951–1953',
  line: 'The young Air Force captain who ran Blue Book in its busiest years and gave us the word “UFO.”',
  story: [
   'In late 1951, Captain Edward J. Ruppelt took over the Air Force’s demoralized Project Grudge and in March 1952 relaunched it as Project Blue Book. Finding “flying saucer” misleading, he introduced a neutral official term: unidentified flying object. His tenure spanned the great 1952 wave, including the radar-visual sightings over Washington, D.C.',
   'After leaving the service he wrote The Report on Unidentified Flying Objects (1956), the first insider’s account. It disclosed the 1947 Twining memo and described Project Sign’s rejected 1948 “Estimate of the Situation,” which he said had concluded the saucers were interplanetary. He died in 1960, aged 37; his book is now in the public domain.'
  ],
  timeline: [
   ['1951', 'Takes over Project Grudge'],
   ['1952-03', 'Grudge becomes Project Blue Book under his direction'],
   ['1952-07', 'Washington, D.C. radar-visual sightings'],
   ['1956', 'Publishes The Report on Unidentified Flying Objects']
  ],
  claims: ['Project Sign’s 1948 estimate concluded the saucers were interplanetary before the Air Force rejected it.'],
  verified: ['He directed Blue Book from 1952 to 1953.', 'He coined the term UFO, as he wrote in his own book.'],
  critics: ['No copy of the 1948 Estimate of the Situation has ever been found in official archives; it is known mainly from his account.'],
  quote: { q: 'UFO is the official term that I created to replace the words “flying saucers.”', when: 'The Report on UFOs, 1956', src: 'https://www.gutenberg.org/ebooks/17346' },
  sources: [
   { p: 1, label: 'Ruppelt, The Report on Unidentified Flying Objects (1956), Project Gutenberg', url: 'https://www.gutenberg.org/ebooks/17346' },
   { label: 'Wikipedia: Project Blue Book', url: 'https://en.wikipedia.org/wiki/Project_Blue_Book' },
   { label: 'Wikipedia: Edward J. Ruppelt', url: 'https://en.wikipedia.org/wiki/Edward_J._Ruppelt' }
  ],
  links: { atlas: ['ps-056', 'ps-038', 'ps-019'], watch: ['dc1952'], vault: ['pbsr8-1952', 'pbsr10-1953', 'twining-1947'] } },

/* ---------------------------------------------------------------- SCIENTISTS & REPORTERS */
{ slug: 'j-allen-hynek', name: 'J. Allen Hynek', cat: 'science', badge: 'science',
  aliases: ['J. Allen Hynek', 'Dr. J. Allen Hynek', 'Allen Hynek', 'Josef Allen Hynek', 'Dr. Hynek'],
  role: 'Astronomer; Air Force UFO consultant, 1948–1969', era: '1948–1986',
  line: 'Hired to explain UFOs away, he spent twenty years at it — and came out arguing they deserved real science.',
  story: [
   'When the Air Force began studying flying saucers in 1948, it brought in Ohio State astronomer J. Allen Hynek as its scientific consultant. He expected, like his employers, that sightings would dissolve into planets, balloons and meteors, and he stayed through Project Sign, Project Grudge and the whole of Project Blue Book. Blue Book’s first chief, Edward Ruppelt, called him one of the most impressive scientists he met on the project.',
   'In March 1966, pressed by reporters during a Michigan sighting wave, Hynek suggested some reports might be “swamp gas” — an explanation that was widely ridiculed and became a turning point for him. After Blue Book closed in 1969 he argued that a hard core of well-reported cases had never been explained, introduced the “close encounters” classification in his 1972 book The UFO Experience, and founded the Center for UFO Studies. He died in 1986.'
  ],
  timeline: [
   ['1948', 'Becomes scientific consultant to Project Sign'],
   ['1952', 'Continues as consultant when Project Blue Book begins'],
   ['1966-03', 'The “swamp gas” statement during the Michigan wave'],
   ['1969-12-17', 'Project Blue Book terminated'],
   ['1972', 'Publishes The UFO Experience, defining close encounters']
  ],
  claims: ['A residue of credible, well-documented reports remains unexplained and deserves scientific study.'],
  verified: ['He was the Air Force’s scientific consultant from 1948 to 1969.', 'He coined the close-encounter categories and founded the Center for UFO Studies.'],
  critics: ['His “swamp gas” remark was criticised by witnesses and the press as dismissive.', 'The Condon Report concluded further study of UFOs was unlikely to yield major discoveries.'],
  quote: { q: 'one of the most impressive scientists I met while working on the UFO project', when: 'Edward Ruppelt, 1956', src: 'https://www.gutenberg.org/ebooks/17346' },
  sources: [
   { p: 1, label: 'Ruppelt, The Report on Unidentified Flying Objects (1956), Project Gutenberg', url: 'https://www.gutenberg.org/ebooks/17346' },
   { label: 'StratoCat: J. Allen Hynek (1910–1986)', url: 'https://stratocat.com.ar/stratopedia/206.htm' },
   { label: 'Biography.com: J. Allen Hynek', url: 'https://www.biography.com/scientist/j-allen-hynek' },
   { label: 'History.com: the astronomer who classified close encounters', url: 'https://www.history.com/articles/j-allen-hynek-ufos-project-blue-book' }
  ],
  links: { atlas: ['ps-040', 'ps-021', 'ps-027', 'ps-048'], watch: ['socorro'], vault: ['bb-michigan-1966', 'hasc-1966', 'sign-1949', 'condon-1969'] } },

{ slug: 'jacques-vallee', name: 'Jacques Vallée', cat: 'science', badge: 'science',
  aliases: ['Jacques Vallée', 'Jacques Vallee', 'Jacques F. Vallée', 'Jacques F. Vallee'],
  role: 'Astronomer, computer scientist and UFO researcher', era: '1960s · today',
  line: 'Hynek’s closest collaborator, who came to think the phenomenon is stranger than visiting aliens.',
  story: [
   'Born in Pontoise, France, in 1939, Jacques Vallée began his career as an astronomer at the Paris Observatory and in 1963 helped produce a computerized map of Mars for NASA. In Chicago he earned a doctorate in computer science at Northwestern University and became J. Allen Hynek’s closest collaborator; he later worked on early computer networking and became a Silicon Valley venture capitalist.',
   'In books such as Passport to Magonia (1969) he argued that modern encounter stories echo much older folklore of fairies, airships and visitations — leading him away from the idea of simple alien visitors toward a broader, stranger hypothesis. Many ufologists disliked the turn; skeptics consider it untestable. François Truffaut’s French scientist in Close Encounters of the Third Kind was modelled on him.'
  ],
  timeline: [
   ['1963', 'Helps produce NASA’s first computerized map of Mars'],
   ['1967', 'Doctorate in computer science, Northwestern University'],
   ['1969', 'Publishes Passport to Magonia'],
   ['1977', 'Inspiration for the scientist Lacombe in Close Encounters']
  ],
  claims: ['UFO encounters share patterns with folklore going back centuries.', 'The phenomenon may not be explained by visiting extraterrestrials alone.'],
  verified: ['His astronomy and computer-science career is documented.', 'He worked closely with Hynek during the Blue Book years.'],
  critics: ['Supporters of the extraterrestrial hypothesis reject his alternative view.', 'Skeptics argue his hypotheses cannot be tested.'],
  sources: [
   { label: 'Wikipedia: Jacques Vallée', url: 'https://en.wikipedia.org/wiki/Jacques_Vall%C3%A9e' },
   { label: 'NOUFORS: Dr. Jacques Vallée', url: 'https://noufors.com/Dr_Jacques_Vall%E9e.htm' },
   { label: 'LibraryThing: works of Jacques Vallée', url: 'https://www.librarything.com/a/13519' }
  ],
  links: { atlas: [], watch: [], vault: [] } },

{ slug: 'avi-loeb', name: 'Avi Loeb', cat: 'science', badge: 'sciclaims',
  aliases: ['Avi Loeb', 'Abraham Loeb', 'Abraham “Avi” Loeb', 'Abraham "Avi" Loeb'],
  role: 'Harvard astrophysicist; founder of the Galileo Project', era: '2017 · today',
  line: 'A Harvard astrophysicist who keeps asking whether interstellar visitors are technology — and keeps his colleagues arguing.',
  story: [
   'After ʻOumuamua, the first known interstellar object, swept through the solar system in 2017, Harvard astrophysicist Avi Loeb argued it might be a piece of alien technology: it was oddly elongated, showed no comet tail and sped up as it left the Sun. In 2021 he launched the Galileo Project to look for technological artefacts with its own telescopes.',
   'In June 2023 his team towed magnetic sleds across the Pacific seafloor along the path of a 2014 fireball he calls IM1, recovering some 700 tiny spherules that he says may be interstellar. In 2025 he raised the possibility that interstellar comet 3I/ATLAS could be technology. Most planetary scientists reject these interpretations, and several have published detailed rebuttals.'
  ],
  timeline: [
   ['2017-10', 'ʻOumuamua discovered; Loeb later proposes an artificial origin'],
   ['2021', 'Launches the Galileo Project'],
   ['2023-06', 'Pacific expedition recovers spherules near the IM1 site'],
   ['2025', 'Suggests 3I/ATLAS could be technological']
  ],
  claims: ['ʻOumuamua may have been alien technology.', 'Spherules from the Pacific may come from an interstellar meteor.'],
  verified: ['ʻOumuamua’s unusual acceleration and shape were measured.', 'His team did recover spherules from the seafloor.'],
  critics: ['Planetary scientists Steve Desch and Alan Jackson published a critique of his spherule paper.', 'Monica Grady wrote that none of the evidence ties the spherules to IM1 or to alien technology.'],
  quote: { q: 'curious farm boy', when: 'CBS News Boston, 2025', src: 'https://www.cbsnews.com/amp/boston/news/interstellar-objects-alien-technology-avi-loeb' },
  sources: [
   { p: 1, label: 'Desch & Jackson: critique of the IM1 spherule paper (arXiv)', url: 'https://pdf.arxiv.org/pdf/2311.07699' },
   { label: 'Lamont–Doherty Earth Observatory: alien spacecraft or delivery truck?', url: 'https://lamont.columbia.edu/news/was-it-alien-spacecraft-or-delivery-truck' },
   { label: 'Space.com: interstellar meteor fragments found?', url: 'https://space.com/interstellar-meteor-avi-loeb-expedition' },
   { label: 'CBS News Boston: Loeb on ʻOumuamua and 3I/ATLAS', url: 'https://www.cbsnews.com/amp/boston/news/interstellar-objects-alien-technology-avi-loeb' },
   { label: 'Jason Wright (Penn State): setting the record straight', url: 'https://sites.psu.edu/astrowright/2023/07/18/5202' }
  ],
  links: { atlas: [], watch: [], vault: [] } },

{ slug: 'leslie-kean', name: 'Leslie Kean', cat: 'science', badge: 'press',
  aliases: ['Leslie Kean'],
  role: 'Investigative journalist', era: '2017 · today',
  line: 'The reporter behind two of the biggest UFO stories of the modern era.',
  story: [
   'Leslie Kean co-wrote, with Helene Cooper and Ralph Blumenthal, the New York Times story of 16 December 2017 that revealed the Pentagon’s Advanced Aerospace Threat Identification Program and published Navy videos of unknown objects — the article that restarted official interest in the subject.',
   'In June 2023, with Blumenthal, she broke David Grusch’s whistleblower allegations in The Debrief. Her work relies on officials who speak on the record and on sources who do not; critics say the most sensational claims have been reported without physical evidence, while supporters credit her with forcing the issue onto the congressional agenda.'
  ],
  timeline: [
   ['2017-12-16', 'Co-writes the New York Times AATIP story'],
   ['2023-06-05', 'Co-writes The Debrief’s Grusch story']
  ],
  claims: ['Officials have kept significant UAP information from the public and Congress.'],
  verified: ['Her bylines on the 2017 Times story and the 2023 Debrief story are public record.'],
  critics: ['AARO’s 2024 report found no evidence of the hidden programs her sources describe.'],
  sources: [
   { label: 'New York Times story (syndicated by WRAL): Are UFOs real? A Pentagon program tried to find out', url: 'https://www.wral.com/are-ufos-real-a-pentagon-program-tried-to-find-out/17194859/' },
   { label: 'The Debrief: intelligence officials say the U.S. has retrieved non-human craft', url: 'https://thedebrief.org/uap/intelligence-officials-say-u-s-has-retrieved-non-human-craft' },
   { label: 'Universe Today: Pentagon report rules out a UFO cover-up', url: 'https://www.universetoday.com/articles/pentagon-rules-out-uap-ufo-coverup' }
  ],
  links: { atlas: ['ps-018', 'ps-057'], watch: ['aatip'], vault: [] } },

/* ---------------------------------------------------------------- POLITICIANS */
{ slug: 'harry-reid', name: 'Harry Reid', cat: 'politics', badge: 'record',
  aliases: ['Harry Reid', 'Senator Harry Reid', 'Sen. Harry Reid', 'Senator Reid', 'Sen. Reid'],
  role: 'U.S. Senate Majority Leader (Democrat, Nevada)', era: '2007–2021',
  line: 'The Senate leader who quietly funded the Pentagon’s UFO study.',
  story: [
   'In 2007, Senate Majority Leader Harry Reid of Nevada — encouraged by his friend, aerospace billionaire Robert Bigelow — secured money for a secret Defense Intelligence Agency program to study unexplained aerial threats, with support from Senators Ted Stevens and Daniel Inouye. Just under $22 million was appropriated from late 2008 through 2011, most of it going to Bigelow’s company.',
   'The program stayed hidden until The New York Times revealed it in December 2017; Reid said he was proud of it and called the money “black money.” He spent his last years urging Congress to take the subject seriously, and stated on record that Luis Elizondo led AATIP. He died in December 2021. Critics, including the Pentagon’s 2024 historical report, say much of the funded work drifted into paranormal research.'
  ],
  timeline: [
   ['2007', 'Program begins in the Defense Intelligence Agency at his request'],
   ['2008–2011', 'About $22 million appropriated'],
   ['2017-12-16', 'Program revealed by The New York Times'],
   ['2021-12', 'Dies at 82']
  ],
  claims: ['The government had information about unexplained craft that deserved study.'],
  verified: ['He secured the funding with Senators Stevens and Inouye.', 'Most of the money went to Bigelow Aerospace Advanced Space Studies.'],
  critics: ['AARO’s 2024 report described the funded program as a de facto paranormal investigation.', 'Critics questioned steering funds to a donor’s company.'],
  quote: { q: 'This was so-called ‘black money.’', when: 'The New York Times, 2017', src: 'https://www.yahoo.com/news/report-pentagon-continued-ufo-investigation-185823606.html' },
  sources: [
   { label: 'New York Times story (syndicated by Boston.com): Are UFOs real?', url: 'https://www.boston.com/news/national-news/2017/12/16/are-ufos-real-a-pentagon-program-tried-to-find-out' },
   { label: 'NPR: secret Pentagon program spent millions to research UFOs', url: 'https://www.npr.org/sections/thetwo-way/2017/12/17/571446881/secret-pentagon-program-spent-millions-to-research-ufos' },
   { label: 'The Black Vault: Reid on Elizondo’s role', url: 'https://www.google.ca/amp/s/www.theblackvault.com/documentarchive/pentagon-destroyed-e-mails-of-former-intelligence-official-tied-to-ufo-investigation-claims/amp/' },
   { label: 'Scientific American: what really happened at the Pentagon’s UFO office', url: 'https://www.scientificamerican.com/article/what-really-happened-at-the-pentagons-once-hidden-ufo-office/' }
  ],
  links: { atlas: ['ps-055', 'ps-058'], watch: ['aatip'], vault: ['aaro-hrr-2024'] } },

{ slug: 'jimmy-carter', name: 'Jimmy Carter', cat: 'politics', badge: 'witness',
  aliases: ['Jimmy Carter', 'President Jimmy Carter', 'President Carter', 'Governor Jimmy Carter'],
  role: '39th President of the United States', era: '1969 · Leary, Georgia',
  line: 'The only U.S. president known to have filed a UFO sighting report.',
  story: [
   'One evening in 1969, waiting outside a Lions Club meeting in Leary, Georgia, Jimmy Carter and about ten others watched a bright light in the western sky that he said changed colour and seemed to come closer before moving away. In September 1973, as governor, he filled out sighting reports for two UFO groups, writing that ten other members of the Leary Lions Club saw it too.',
   'He spoke about it openly during his 1976 presidential campaign but never claimed it was an alien craft. Researchers have shown the evening fits January 1969, when Venus was near its brightest in the direction he described — the most widely accepted explanation. He died in December 2024 at the age of 100.'
  ],
  timeline: [
   ['1969', 'Sighting outside the Leary Lions Club'],
   ['1973-09-18', 'Signs a sighting report as governor of Georgia'],
   ['1976', 'Discusses it on the presidential campaign trail']
  ],
  claims: ['A bright, colour-changing light approached and then receded.'],
  verified: ['His signed 1973 report is held by the Jimmy Carter Presidential Library.', 'Other Lions Club members were present.'],
  critics: ['The timing and direction match Venus at its brightest in January 1969.'],
  quote: { q: 'the darndest thing I’ve ever seen', when: 'On his sighting', src: 'https://www.aol.com/news/did-jimmy-carter-spot-ufo-130000678.html' },
  sources: [
   { label: 'FOX 5 Atlanta: the report on file at the Carter Library', url: 'https://www.fox5atlanta.com/news/jimmy-carter-ufo-sighting' },
   { label: 'Wikipedia: Jimmy Carter UFO incident (dating and the Venus explanation)', url: 'https://en.wikipedia.org/wiki/Jimmy_Carter_UFO_incident' },
   { label: 'History.com: Carter files report on UFO sighting', url: 'https://www.history.com/this-day-in-history/september-18/carter-files-report-on-ufo-sighting' },
   { label: 'Columbus Ledger-Enquirer via AOL: did Jimmy Carter spot a UFO?', url: 'https://www.aol.com/news/did-jimmy-carter-spot-ufo-130000678.html' }
  ],
  links: { atlas: ['ps-030'], watch: [], vault: [] } },

/* ---------------------------------------------------------------- FAMOUS WITNESSES */
{ slug: 'betty-and-barney-hill', name: 'Betty and Barney Hill', cat: 'witness', badge: 'claim',
  aliases: ['Betty and Barney Hill', 'Barney and Betty Hill', 'Betty Hill', 'Barney Hill'],
  role: 'New Hampshire couple; social worker and postal worker', era: '1961 · White Mountains',
  line: 'The couple whose lost hours on a mountain road became America’s first famous abduction story.',
  story: [
   'Late on 19 September 1961, Betty and Barney Hill — a social worker and a postal worker from Portsmouth, New Hampshire, both active in the NAACP — were driving home from Canada on Route 3 through the White Mountains when a light in the sky seemed to follow their car. Barney stopped and looked through binoculars; they reached home hours later than they expected.',
   'Troubled by dreams and anxiety, they saw Boston psychiatrist Benjamin Simon, who hypnotized them separately in 1963 and 1964. Under hypnosis both described being taken aboard a craft and examined. Simon himself concluded the abduction memories were probably fantasies shaped by Betty’s dreams. The story became the 1966 bestseller The Interrupted Journey, and in 2011 New Hampshire put up a historical marker near the spot.'
  ],
  timeline: [
   ['1961-09-19', 'The drive through the White Mountains'],
   ['1963-12-14', 'Hypnosis sessions with Dr. Benjamin Simon begin'],
   ['1966', 'The Interrupted Journey published'],
   ['2011', 'New Hampshire erects historical marker no. 224']
  ],
  claims: ['They were taken aboard a craft and examined by non-human beings.', 'Two hours of their journey were missing from memory.'],
  verified: ['Their hypnosis sessions with Dr. Simon were tape-recorded.', 'Their book and New Hampshire’s historical marker document the account and its impact.'],
  critics: ['Their own psychiatrist concluded the abduction was likely a fantasy drawn from Betty’s dreams.', 'Memories recovered under hypnosis are not considered reliable evidence.'],
  quote: { q: 'the first widely-reported UFO abduction report in the United States', when: 'New Hampshire historical marker, 2011', src: 'https://www.hmdb.org/m.asp?m=74571' },
  sources: [
   { p: 1, label: 'Historical Marker Database: Betty and Barney Hill Incident (NH marker 224)', url: 'https://www.hmdb.org/m.asp?m=74571' },
   { label: 'Boston Public Library: the abduction of Betty and Barney Hill', url: 'https://www.bpl.org/blogs/post/the-abduction-of-betty-and-barney-hill/' },
   { label: 'Yankee Magazine: Still No Answer (interview with Betty Hill)', url: 'https://newengland.com/yankee/magazine/flying-saucers-2/' },
   { label: 'Mental Floss: Betty and Barney Hill', url: 'https://www.mentalfloss.com/article/649683/betty-and-barney-hill-alien-abduction' },
   { label: 'McGill Office for Science and Society: an abduction hardly convincing', url: 'https://www.mcgill.ca/oss/article/critical-thinking-pseudoscience/alien-abduction-hardly-convincing-one' }
  ],
  links: { atlas: ['ps-034'], watch: ['hill'], vault: [] } },

{ slug: 'travis-walton', name: 'Travis Walton', cat: 'witness', badge: 'contested',
  aliases: ['Travis Walton'],
  role: 'Arizona forestry worker', era: '1975 · Apache–Sitgreaves',
  line: 'Missing for five days after his crew saw a light — the case behind “Fire in the Sky.”',
  story: [
   'On 5 November 1975, a seven-man forest-thinning crew was driving out of the Apache–Sitgreaves National Forests near Heber, Arizona, when, they said, they saw a glowing object hovering above a clearing. Travis Walton got out and walked toward it; his co-workers said a beam struck him and they fled in panic. He was missing for five days, setting off a manhunt and suspicion that the crew had harmed him.',
   'When he reappeared, Walton described waking aboard a craft among non-human beings. His crewmates took polygraph tests on the sighting; Walton passed one test arranged by a UFO group but had failed an earlier, unpublished one, which skeptic Philip Klass made public as evidence of a hoax. His 1978 book became the heavily fictionalized 1993 film Fire in the Sky. He has never recanted.'
  ],
  timeline: [
   ['1975-11-05', 'Crew reports the object; Walton disappears'],
   ['1975-11-10', 'Walton reappears after five days'],
   ['1978', 'Publishes The Walton Experience'],
   ['1993', 'Fire in the Sky released']
  ],
  claims: ['He was taken aboard a craft by non-human beings.'],
  verified: ['He was missing for five days and the search is documented.', 'Multiple crew members reported seeing the object.'],
  critics: ['Philip Klass found an earlier polygraph that examiner Jack McCarthy judged “gross deception.”', 'Skeptics suggest the crew had a motive: a behind-schedule logging contract.'],
  sources: [
   { label: 'Wikipedia: Travis Walton incident', url: 'https://en.wikipedia.org/wiki/Travis_Walton_incident' },
   { label: 'Skeptoid: Fire in the Sky — a real UFO abduction?', url: 'https://skeptoid.com/episodes/4094' },
   { label: 'Michael Shermer: the lie-detection test', url: 'https://www.goodreads.com/author_blog_posts/2852474-travis-walton-s-alien-abduction-lie-detection-test' },
   { label: 'KJZZ: after 50 years, Walton responds to his critics', url: 'https://www.kjzz.org/text/the-show/2025-07-03/his-arizona-ufo-abduction-story-became-legend-after-50-years-hes-sick-of-attempts-to-debunk-it' }
  ],
  links: { atlas: ['ps-002'], watch: [], vault: [] } },

{ slug: 'kenneth-arnold', name: 'Kenneth Arnold', cat: 'witness', badge: 'witness',
  aliases: ['Kenneth Arnold', 'Ken Arnold'],
  role: 'Private pilot and businessman', era: '1947 · Mount Rainier',
  line: 'The pilot whose description launched the phrase “flying saucer.”',
  story: [
   'On the afternoon of 24 June 1947, Idaho businessman Kenneth Arnold was flying his CallAir from Chehalis toward Yakima, Washington, detouring to search for a missing Marine transport plane, when flashes of light drew his eye to a chain of nine bright objects near Mount Rainier. He timed them between Rainier and Mount Adams — one minute and forty-two seconds — and worked out a speed far beyond any aircraft of the day.',
   'The next day in Pendleton, Oregon, he told East Oregonian reporters Bill Bequette and Nolan Skiff that the objects moved like a saucer skipped across water. The press turned that into “flying saucers,” and within weeks hundreds of reports followed. Air Force investigators judged him a credible witness but concluded he had probably seen a mirage.'
  ],
  timeline: [
   ['1947-06-24', 'Sighting near Mount Rainier'],
   ['1947-06-25', 'Interviewed by the East Oregonian in Pendleton'],
   ['1950-04-07', 'Interviewed by Edward R. Murrow']
  ],
  claims: ['Nine objects flew in formation at more than 1,200 miles per hour.'],
  verified: ['His flight and interviews are documented in the press of the time.', 'Air Force investigators found him credible.'],
  critics: ['The Air Force concluded he probably saw a mirage; others proposed birds or meteor fragments.'],
  quote: { q: 'like a saucer if you skip it across the water', when: 'To reporters, June 1947', src: 'https://www.livescience.com/33351-flying-saucers-turn-64-look-back-origins-ufos.html' },
  sources: [
   { label: 'Smithsonian National Air and Space Museum: 1947, the year of the flying saucer', url: 'https://airandspace.si.edu/stories/editorial/1947-year-flying-saucer' },
   { label: 'Live Science: what was the first UFO sighting?', url: 'https://www.livescience.com/33351-flying-saucers-turn-64-look-back-origins-ufos.html' },
   { label: 'Military Times / East Oregonian: 70 years after the pilot’s report', url: 'https://www.militarytimes.com/news/pentagon-congress/2017/06/25/flying-saucers-still-evasive-70-years-after-pilot-s-report/' },
   { label: 'History.com: Kenneth Arnold', url: 'https://www.history.com/topics/folklore/kenneth-arnold' }
  ],
  links: { atlas: ['ps-013', 'ps-014'], watch: ['arnold'], vault: [] } },

/* ---------------------------------------------------------------- DISPUTED FIGURES */
{ slug: 'bob-lazar', name: 'Bob Lazar', cat: 'disputed', badge: 'disputed',
  aliases: ['Bob Lazar', 'Robert Lazar', 'Robert Scott Lazar'],
  role: 'Claims he worked on alien craft near Area 51', era: '1989 · S-4',
  line: 'His story of flying saucers at “S-4” made Area 51 famous. His credentials have never checked out.',
  story: [
   'In 1989, in interviews with Las Vegas reporter George Knapp, Bob Lazar said he had worked briefly from late 1988 at “S-4,” a site near Area 51, helping to reverse-engineer flying saucers powered by an antigravity fuel he called element 115. The story made Area 51 a household name.',
   'Element 115 was first made in 2003 and later named moscovium — but it decays in a fraction of a second, unlike the stable fuel he described. Lazar says he holds master’s degrees from MIT and Caltech; neither has any record of him, and researcher Stanton Friedman found he attended Pierce Junior College instead. His name does appear in a Los Alamos laboratory phone directory, suggesting a minor role there. No documentation of work at S-4 has ever surfaced.'
  ],
  timeline: [
   ['1988-12', 'Says he began work at S-4'],
   ['1989', 'Goes public with George Knapp on Las Vegas television'],
   ['2003', 'Element 115 first synthesized (later named moscovium)']
  ],
  claims: ['He worked at S-4 on recovered alien craft.', 'The craft ran on a stable form of element 115.'],
  verified: ['His name appears in a Los Alamos laboratory phone directory.'],
  critics: ['MIT and Caltech have no record of him; Stanton Friedman and Donald Prothero call his education claims false.', 'The element 115 that exists is too unstable to be the fuel he described.'],
  sources: [
   { label: 'Stanton T. Friedman: The Bob Lazar Fraud (The Black Vault)', url: 'https://www.theblackvault.com/casefiles/the-bob-lazar-fraud-2/' },
   { label: 'Skeptic: The Strange Case of Bob Lazar', url: 'https://www.skeptic.com/article/the-strange-case-of-bob-lazar/' },
   { label: 'Wikipedia: Bob Lazar', url: 'https://en.wikipedia.org/wiki/Bob_Lazar' }
  ],
  links: { atlas: ['ps-010', 'ps-009'], watch: [], vault: [] } },

{ slug: 'steven-greer', name: 'Steven Greer', cat: 'disputed', badge: 'disputed',
  aliases: ['Steven Greer', 'Steven M. Greer', 'Dr. Steven Greer'],
  role: 'Retired physician; founder of CSETI and the Disclosure Project', era: '1990s · today',
  line: 'A disclosure campaigner whose biggest claims have not held up.',
  story: [
   'Steven Greer, a retired emergency physician, founded the Center for the Study of Extraterrestrial Intelligence (CSETI), which teaches groups to attempt contact with extraterrestrials through meditation — what he calls close encounters of the fifth kind. In 1993 he launched the Disclosure Project to press governments to release what he says they know.',
   'On 9 May 2001 he held a National Press Club event with about twenty retired military, aviation and intelligence witnesses calling for congressional hearings. His 2013 film Sirius presented the six-inch Atacama skeleton as possible evidence of non-human life; genetic analysis showed it was human. His sweeping claims of hidden alien technology have never been backed by documents, and fellow researchers as well as skeptics have challenged them.'
  ],
  timeline: [
   ['1993', 'Founds the Disclosure Project'],
   ['2001-05-09', 'National Press Club event with about twenty witnesses'],
   ['2013-04-22', 'Premiere of the film Sirius'],
   ['2018', 'DNA study shows the Atacama skeleton was human']
  ],
  claims: ['Governments have concealed contact with extraterrestrials and advanced energy technology.', 'People can initiate contact through meditation.'],
  verified: ['The 2001 event and its witness list took place as described.'],
  critics: ['The Atacama skeleton he presented as possibly non-human was shown to be human.', 'No documentary evidence supports his claims of hidden alien technology.'],
  quote: { q: 'These testimonies establish once and for all that we are not alone', when: 'National Press Club, 2001', src: 'https://abcnews.go.com/Technology/story?id=98572' },
  sources: [
   { p: 1, label: 'Disclosure Project briefing document, April 2001 (Internet Archive)', url: 'https://archive.org/download/DisclosureProjectBriefingDocument/DisclosureProjectBriefingDocument.pdf' },
   { label: 'ABC News: group calls for disclosure of UFO information (2001)', url: 'https://abcnews.go.com/Technology/story?id=98572' },
   { label: 'Wikipedia: Steven M. Greer', url: 'https://en.wikipedia.org/wiki/Steven_M._Greer' },
   { label: 'History News Network: how the Pentagon started taking UFOs seriously', url: 'https://historynewsnetwork.org/article/180120' }
  ],
  links: { atlas: [], watch: [], vault: [] } }
]
};
