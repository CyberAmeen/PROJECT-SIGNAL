/* PROJECT SIGNAL — FIRST CONTACT: content (lazy).
   Cadet training for people new to the topic. Rules: every claim is sourced; official records lead; skeptics are shown
   openly; nothing is overclaimed. Sources are Wikipedia articles (pinned revisions in FIRST-CONTACT-SOURCES.md) and the
   original government documents already held in the Vault Deck (opened in-app by id). */
(() => {
  const W = t => ({ label: 'Wikipedia — ' + t.replace(/_/g, ' '), url: 'https://en.wikipedia.org/wiki/' + t });
  const V = (id, label, hl) => ({ vault: id, label: 'Vault Deck — ' + label, hl: hl || 0 });
  window.PSFirstContactData = {
    v: 2,
    entrance: { line: 'Welcome aboard, Cadet.', who: 'COMMANDER BEAN' },
    /* Plain-language definitions. Words in this list get a dotted underline wherever they appear in First Contact;
       tapping one shows the definition. Longest names first, so "Project Blue Book" wins over "Blue Book". */
    glossary: [
      ['Project Blue Book', 'The U.S. Air Force’s official UFO investigation, 1952–1969. It collected 12,618 reports; 701 were never explained.'],
      ['Blue Book', 'Short for Project Blue Book: the U.S. Air Force’s official UFO investigation, 1952–1969.'],
      ['Project Sign', 'The Air Force’s first UFO study, started in 1948. It was followed by Project Grudge, then Project Blue Book.'],
      ['Project Grudge', 'The Air Force UFO study that followed Project Sign (1949–1951). Its aim was largely to reassure the public.'],
      ['Grudge', 'Project Grudge: the Air Force UFO study between Project Sign and Project Blue Book (1949–1951).'],
      ['Project Mogul', 'A secret 1947 U.S. programme that flew strings of balloons high in the sky to listen for Soviet nuclear tests. Its debris is what fell near Roswell.'],
      ['Air Materiel Command', 'The Army Air Forces’ research and supply headquarters in 1947, at Wright Field in Ohio.'],
      ['Robertson Panel', 'A group of scientists brought together by the CIA in 1953 to review UFO reports. It recommended playing the subject down.'],
      ['Condon', 'The Condon study (1966–1968): a University of Colorado review paid for by the Air Force. It said more UFO study wasn’t worthwhile, and Blue Book closed soon after.'],
      ['AARO', 'The All-domain Anomaly Resolution Office: the Pentagon’s UFO office, set up in 2022 to collect and investigate reports.'],
      ['ODNI', 'The Office of the Director of National Intelligence: the office that oversees all U.S. spy agencies. It wrote the 2021 and 2022 UFO reports.'],
      ['UAP', 'Unidentified anomalous phenomena — the U.S. government’s official name for UFOs today. Same thing, newer term.'],
      ['Pentagon', 'Headquarters of the U.S. Department of Defense, which runs the military.'],
      ['Roswell', 'A town in New Mexico. In July 1947 the Army said it had found a “flying disc” there, then said it was a weather balloon. It became the most famous UFO story of all.'],
      ['FLIR1', 'One of three Navy cockpit videos the Pentagon released in 2020. FLIR is short for forward-looking infrared, a heat camera on fighter jets.'],
      ['GIMBAL', 'A 2015 Navy cockpit video of an object that appears to rotate, released by the Pentagon in 2020.'],
      ['GOFAST', 'A 2015 Navy cockpit video of a small object that appears to race low over the ocean. NASA’s 2023 study team and the Pentagon’s UAP office later calculated it was about 13,000 ft up and moving far slower than it looks. What it was has not been identified.'],
      ['FLIR', 'Forward-looking infrared: a heat-seeing camera on military jets, used to film several famous UFO videos.'],
      ['Nimitz', 'The USS Nimitz, a U.S. Navy aircraft carrier. In 2004 its pilots chased the object nicknamed the “Tic Tac”.'],
      ['Tic Tac', 'Nickname for the white, pill-shaped object Navy pilots chased near the USS Nimitz in 2004, because it looked like the mint.'],
      ['Hynek', 'J. Allen Hynek, an astronomer who advised Project Blue Book. He started as a skeptic and later coined the phrase “close encounters”.'],
      ['Twining', 'Lieutenant General Nathan Twining, who in 1947 wrote that the flying discs were “something real” and should be studied.'],
      ['Grusch', 'David Grusch, a former U.S. intelligence officer who told Congress in 2023 that officials had informed him the government holds crashed craft. He said he had not seen them himself. The Pentagon denies it; no evidence has been made public.'],
      ['Schumer', 'Chuck Schumer, a U.S. senator who co-led a 2023 push to make the government release its UFO records.'],
      ['hypnosis', 'A guided, trance-like state sometimes used to try to recover memories. Psychologists warn it can also create false memories.']
    ],
    chapters: [
      { id: 'skeptic', n: 1, verb: 'TEST YOUR INSTINCTS', hero: { img: 'fc/flir1-poster.webp', real: true, cap: 'A frame from FLIR1, the Navy video the Pentagon released in 2020.', credit: 'U.S. Navy · public domain' }, learn: ['The Pentagon officially released three Navy videos in 2020 and still calls the objects unidentified. Its UAP office has since found that one of them, GOFAST, shows no unusual speed.', 'No U.S. government body has confirmed aliens. In 2024 the Pentagon’s UAP office found no evidence of alien technology.', 'Most reports get ordinary explanations — but not all of them.'], title: 'You’re right to be skeptical', kicker: 'GUT CHECK', mins: 2,
        intro: 'Good. Skepticism is the first tool of a good agent. This isn’t a test — nobody is expected to know these. Go with your gut: true, false, or no idea. The answers surprise almost everyone.',
        cards: [
          { q: 'The U.S. military has released videos of flying objects its own pilots could not identify.', a: 'fact', why: 'True. In April 2020 the Pentagon (the U.S. Department of Defense) officially released three Navy cockpit videos, nicknamed FLIR1, GIMBAL and GOFAST. It still calls what they show “unidentified”. In November 2024 its UAP office told the Senate that GOFAST shows no unusual speed; the object itself is still unidentified.', src: [V('navy-videos-2020', 'Navy videos officially released'), { label: 'AARO — UAP case resolution reports (GoFast)', url: 'https://www.aaro.mil/UAP-Cases/UAP-Case-Resolution-Reports' }, W('Pentagon_UFO_videos')] },
          { q: 'The U.S. government has confirmed that aliens have visited Earth.', a: 'myth', why: 'False. In 2024 the Pentagon’s own UFO office, AARO, reviewed decades of records and found no evidence of alien technology. “Unidentified” only means nobody could say what it was — not that it was alien.', src: [V('aaro-hrr-2024', 'AARO Historical Record Report, Vol. 1'), W('All-domain_Anomaly_Resolution_Office')] },
          { q: 'In 2004, U.S. Navy pilots off California chased an object they could not identify.', a: 'fact', why: 'True. Four aircrew from the aircraft carrier USS Nimitz watched a white, oval object for about five minutes, after a nearby Navy ship had tracked strange radar contacts for days. You’ll sit in that cockpit in Chapter 4.', src: [W('Pentagon_UFO_videos')] },
          { q: 'The U.S. Air Force once ran an official UFO investigation that lasted 17 years.', a: 'fact', why: 'True. It was called Project Blue Book (1952–1969). It collected 12,618 reports. Most turned out to be planes, stars, balloons and the like — but 701 were never explained. Chapter 2 tells the story.', src: [W('Project_Blue_Book'), V('bluebook-end-1969', 'The end of Blue Book')] },
          { q: 'Congress has held public hearings about UFOs.', a: 'fact', why: 'True. One of the best known was on 26 July 2023, when a former U.S. intelligence officer testified under oath about secret programmes that he said officials had told him about; he had not seen them himself. The Pentagon denies his claims, and no evidence has been made public.', src: [W('David_Grusch_UFO_whistleblower_claims')] },
          { q: 'In 2021, U.S. intelligence studied 144 military UFO sightings and explained nearly all of them.', a: 'myth', why: 'False — the opposite. It could confidently explain just one: a large balloon losing air. The rest stayed unexplained, mostly because there wasn’t enough data to tell.', src: [V('odni-2021', 'ODNI Preliminary Assessment, 2021', 1), W('UFO_Report_(U.S._Intelligence)')] },
          { q: 'Most UFO reports turn out to have ordinary explanations.', a: 'fact', why: 'True, and worth remembering. In a 2022 government update, 163 of 366 new reports looked like balloons, 26 like drones and 6 like birds or other clutter.', src: [V('odni-2022', 'ODNI 2022 Annual Report')] },
          { q: 'The “weather balloon” story the U.S. Army gave about the 1947 Roswell crash wasn’t the whole truth.', a: 'fact', why: 'True — but not in the way people expect. The debris in Roswell, New Mexico came from Project Mogul, a top-secret balloon used to listen for Soviet nuclear tests. “Weather balloon” was a cover for that, not for a spacecraft.', src: [W('Roswell_incident'), V('caseclosed-1997', 'Roswell Report: Case Closed')] },
          { q: 'A future U.S. president once reported seeing a UFO.', a: 'fact', why: 'True. Jimmy Carter filed a report in 1973 about a bright light that changed colour, which he and about a dozen others watched in Leary, Georgia, in 1969.', src: [W('Jimmy_Carter_UFO_incident')] }
        ],
        outro: 'So: the government really has released footage, held hearings and kept records — and it has never confirmed aliens. Both of those are true at once. That tension is the whole story.' },

      { id: 'origins', n: 2, verb: 'READ THE FIRST FILES', hero: { img: 'lw/img/roswell-640.webp', real: true, cap: 'The Roswell Daily Record, 8 July 1947.', credit: 'Roswell Daily Record · public domain' }, learn: ['“Flying saucer” entered the language in June 1947, after Kenneth Arnold’s sighting.', 'In September 1947 the head of Air Materiel Command wrote that the phenomenon was “something real”.', 'Project Blue Book logged 12,618 reports. 701 stayed unexplained.'], title: 'How it started', kicker: '1947 → 1969', mins: 3,
        intro: 'The modern story begins in a single summer. Swipe through the cards — each one opens a real document in the Vault.',
        cards: [
          { y: '24 Jun 1947', t: 'Kenneth Arnold sees nine', atlas: 'ps-013', body: 'A private pilot reports a string of nine shiny objects passing Mount Rainier at an estimated 1,200 mph or more. It is the first post-war sighting to make national news, and his description gives the press the phrase “flying saucer”.', src: [W('Kenneth_Arnold_UFO_sighting')], go: ['watch', 'arnold'] },
          { y: 'Jul 1947', t: 'Roswell', body: 'The Army announces it has recovered a “flying disc” in New Mexico, then says it was a weather balloon. Alien claims only took off after 1978; in the 1990s Air Force reports established the debris came from Project Mogul, a secret balloon programme.', src: [W('Roswell_incident'), V('roswell-teletype-1947', 'The 1947 FBI teletype')], vault: 'roswell-teletype-1947' },
          { y: '23 Sep 1947', t: 'The Twining memo', body: 'The head of the Army Air Forces’ Air Materiel Command writes that the phenomenon reported is real, not imaginary, and recommends a formal study. In 1948 the Air Force opens Project Sign.', src: [V('twining-1947', 'The Twining memo'), W('Project_Sign')], vault: 'twining-1947' },
          { y: '1948 – 1951', t: 'Sign and Grudge', body: 'Project Sign gives way to Project Grudge, set up to reassure the public that UFOs were nothing extraordinary. Astronomer J. Allen Hynek joins as a consultant — a skeptic at the start.', src: [V('grudge-1949', 'Project Grudge report'), W('J._Allen_Hynek')], vault: 'grudge-1949' },
          { y: 'Jul 1952', t: 'Saucers over the Capitol', body: 'Radar at Washington National Airport tracks unknown targets on two weekends, and jets are scrambled. On 29 July two Air Force generals face the press at a crowded Pentagon briefing.', src: [W('1952_Washington,_D.C.,_UFO_incident')], go: ['atlas', 'ps-056'] },
          { y: 'Jan 1953', t: 'The Robertson Panel', body: 'A CIA-convened panel of scientists reviews the evidence and recommends a public education campaign to reduce interest in the subject, so reports would not swamp air defence systems at critical moments.', src: [V('robertson-1953', 'Robertson Panel report'), W('Robertson_Panel')], vault: 'robertson-1953' },
          { y: '1969', t: 'Blue Book closes', body: 'After the University of Colorado’s Condon study, the Air Force ends Project Blue Book. 12,618 reports; 701 never explained. Official interest goes quiet for almost forty years.', src: [W('Project_Blue_Book'), V('condon-1969', 'The Condon Report')], vault: 'bluebook-end-1969' }
        ],
        outro: 'Notice the pattern: real reports, real investigations, and a government that wanted the topic to go away. That shapes everything that follows.' },

      { id: 'hill', n: 3, verb: 'WALK THE CASE', hero: { img: 'lw/img/r-hill-640.webp', real: false, cap: 'A light following a car through the White Mountains, September 1961.', credit: 'Original artwork for Project Signal' }, learn: ['The Hills’ 1961 account is the first widely publicised abduction claim.', 'The report and the lost hours are their own account; the abduction story came out under hypnosis.', 'Skeptics point to a mountain beacon, stress, and memories shaped under hypnosis.'], title: 'The Betty and Barney Hill case', kicker: 'NEW HAMPSHIRE · 1961', mins: 3,
        intro: 'The first widely publicised abduction claim. We’ll walk it step by step: what’s documented, what’s claimed, and what skeptics say.',
        stops: [
          { k: 'claimed', t: 'A light near the Moon', body: 'Driving home on Route 3 around 10:30 p.m. on 19 September 1961, Betty says she saw a bright light move up from below the Moon and Jupiter.' },
          { k: 'claimed', t: 'Through binoculars', body: 'Betty sees an odd-shaped craft with flashing lights cross the Moon. Barney thinks “airliner” — until it descends toward them.' },
          { k: 'claimed', t: 'Above the car', body: 'South of Indian Head the craft hovers 80–100 ft above them. Barney says he saw eight to eleven figures at its windows.' },
          { k: 'claimed', t: 'Missing time', body: 'They hear beeping, fall into a daze and come to near Concord. The trip took about seven hours — three more than it should have.' },
          { k: 'claimed', t: 'Under hypnosis', body: 'Sessions with psychiatrist Benjamin Simon produce accounts of being taken aboard and examined. Simon’s own conclusion: a singular psychological aberration.' },
          { k: 'skeptic', t: 'The skeptics', body: 'Jim Macdonald argues the “craft” matches the aircraft-warning beacon on Cannon Mountain, appearing and disappearing along their route; Martin Kottmeyer notes that a TV alien with similar eyes aired twelve days before the session in which Barney described them.' }
        ],
        clock: { expect: 4, took: 7, note: 'A 178-mile drive that should take about four hours took about seven.' },
        starmap: { fish: 'In 1968, amateur astronomer Marjorie Fish built a 3-D model and matched Betty’s sketch to the Zeta Reticuli system.', sagan: 'Carl Sagan and Steven Soter argued it was a random alignment of points — remove the lines and the match disappears. Later Hipparcos data moved some of Fish’s stars much farther away.' },
        verdict: { doc: 'Documented: a couple reported a sighting and a gap in time, and told investigators about it within weeks.', open: 'Still open: what they saw, and what happened in those hours.', skeptic: 'Skeptics: a beacon, stress, and memories shaped under hypnosis.' },
        src: [W('Barney_and_Betty_Hill_incident')], recon: 'ps-034', atlas: 'ps-034' },

      { id: 'tictac', n: 4, verb: 'TAKE THE BACK SEAT', learn: ['In 2004, four Navy aircrew watched a white, oval object for about five minutes.', 'Ship radar, an infrared video and trained eyewitnesses all describe the same event.', 'The full radar data has never been released, so the case stays open.'], title: 'The Tic Tac', kicker: 'USS NIMITZ · 2004', mins: 3,
        intro: 'This is the case that brought the U.S. government back into the conversation. Take the back seat.',
        video: { src: 'fc/flir1.mp4', poster: 'fc/flir1-poster.webp', label: 'FLIR1 — U.S. Navy infrared video, November 2004. Released by the Department of Defense, 27 April 2020. Public domain (U.S. Navy).', credit: 'Wikimedia Commons', creditUrl: 'https://commons.wikimedia.org/wiki/File:FLIR1_Official_UAP_Footage_from_the_USG_for_Public_Release.webm' },
        timeline: [
          { t: 'Two weeks before', k: 'radar', body: 'The cruiser USS Princeton tracks unusual contacts that appear at 80,000 ft, drop rapidly toward the sea, and stop to hover at about 20,000 ft.' },
          { t: '14 Nov 2004', k: 'intercept', body: 'Commander David Fravor’s F/A-18 is sent to investigate. Below, a white, oval object about 40 ft long hovers over a disturbance in the water.' },
          { t: 'About 5 minutes', k: 'witness', body: 'Four aircrew in two jets watch it. As Fravor spirals down toward it, the object rises, mirroring his path — then it is gone.' },
          { t: 'Second wave', k: 'sensor', body: 'Lt. Cdr. Chad Underwood’s jet carries an infrared targeting pod. He records the video above and nicknames the object the “Tic Tac”.' },
          { t: 'Later', k: 'radar', body: 'Radar and combat-systems technicians aboard Princeton and Nimitz say the AEGIS system had tracked similar contacts for about a week; a technician secured recordings from the E-2 Hawkeye.' }
        ],
        quote: { q: 'making sure that the videotape was on so that I could bring something back to the ship', who: 'Lt. Cdr. Chad Underwood, on why he watched the screen, not the sky' },
        hard: ['Several kinds of report exist for the same day: ship radar operators, four aircrew who saw it, and an infrared video filmed by a later flight. The radar data itself has never been released.', 'The witnesses were experienced naval aviators, not casual observers.', 'The Department of Defense still describes the object as “unidentified”.'],
        skeptic: 'Skeptics note that the full radar data has never been released, that infrared video alone can’t show size or distance, and that unusual motion can come from camera tracking. Mick West argues many such videos show ordinary aircraft distorted by infrared glare.',
        src: [{ label: 'New York magazine, Intelligencer — interview with Chad Underwood (December 2019)', url: 'https://nymag.com/intelligencer/2019/12/tic-tac-ufo-video-q-and-a-with-navy-pilot-chad-underwood.html' }, W('Pentagon_UFO_videos'), V('navy-videos-2020', 'Navy videos officially released')], atlas: 'ps-018' },

      { id: 'receipts', n: 5, verb: 'FOLLOW THE PAPER TRAIL', hero: { img: 'lw/img/odni-640.webp', real: true, cap: 'Cover of the 2021 U.S. intelligence assessment.', credit: 'ODNI · public domain', pos: '50% 12%' }, learn: ['A Pentagon UAP programme began in 2007 with about $22 million.', 'In 2021, U.S. intelligence could identify only 1 of 144 military reports.', 'In 2024 the Pentagon’s UAP office reported no evidence of alien technology.'], title: 'The receipts', kicker: 'OFFICIAL ACKNOWLEDGMENT', mins: 3,
        intro: 'Drag through the timeline. Every step is an official act — and every one opens the original record.',
        steps: [
          { y: 2007, d: '2007', t: 'A secret programme', body: 'At Senate Majority Leader Harry Reid’s initiative, the Defense Intelligence Agency starts a programme first called AAWSAP and best known as AATIP, the Advanced Aerospace Threat Identification Program — about $22 million over five years.', src: [W('Harry_Reid'), W('Advanced_Aerospace_Threat_Identification_Program')] },
          { y: 2017, d: '16 Dec 2017', t: 'The New York Times', body: 'The Times reveals the programme and publishes two Navy videos. The story restarts serious public interest — and draws criticism for thin sourcing.', src: [W('Pentagon_UFO_videos')] },
          { y: 2019, d: 'Sep 2019', t: 'The Navy confirms', body: 'A Pentagon spokeswoman confirms the videos were made by naval aviators and are part of “an increased number of training range incursions”.', src: [W('Pentagon_UFO_videos')] },
          { y: 2020, d: '27 Apr 2020', t: 'Videos released', body: 'The Department of Defense formally releases FLIR1, GIMBAL and GOFAST and characterises the objects as unidentified.', src: [W('Pentagon_UFO_videos')], vault: 'navy-videos-2020' },
          { y: 2021, d: '25 Jun 2021', t: 'Intelligence report', body: 'The Director of National Intelligence reports on 144 military sightings: one identified, 143 unexplained, 18 with unusual flight characteristics.', src: [W('UFO_Report_(U.S._Intelligence)')], vault: 'odni-2021' },
          { y: 2022, d: '2022', t: 'AARO is created', body: 'The Pentagon sets up the All-domain Anomaly Resolution Office to collect and investigate UAP reports across the government.', src: [W('All-domain_Anomaly_Resolution_Office')], vault: 'aaro-fy2023' },
          { y: 2023, d: '26 Jul 2023', t: 'Testimony under oath', body: 'At a House Oversight hearing, former intelligence officer David Grusch testifies about a crash-retrieval programme he says he was denied access to. The Defense Department and NASA deny it; no evidence has been presented.', src: [W('David_Grusch_UFO_whistleblower_claims')] },
          { y: 2023, d: 'Sep 2023', t: 'NASA weighs in', body: 'NASA’s independent study team says the biggest problem is poor data and calls for systematic, calibrated observation.', src: [{ label: 'NASA — UAP Independent Study Team final report (Sept 2023)', url: 'https://smd-cms.nasa.gov/wp-content/uploads/2023/09/uap-independent-study-team-final-report.pdf' }], vault: 'nasa-2023' },
          { y: 2023, d: 'Dec 2023', t: 'A law on UAP records', body: 'Congress passes provisions led by Senators Chuck Schumer and Mike Rounds directing the National Archives to collect government records on UAP.', src: [W('National_Defense_Authorization_Act_for_Fiscal_Year_2024')], vault: 'disclosure-act-2023' },
          { y: 2024, d: 'Mar 2024', t: 'The historical review', body: 'AARO’s Historical Record Report finds no empirical evidence of alien technology in any government programme.', src: [W('All-domain_Anomaly_Resolution_Office')], vault: 'aaro-hrr-2024' },
          { y: 2026, d: '8 May 2026', t: 'The files open', body: 'The Pentagon begins publishing UAP files on WAR.GOV/UFO — State Department cables, FBI documents, NASA transcripts and military imagery.', src: [{ label: 'Department of War — release announcement, 8 May 2026', url: 'https://www.war.gov/News/Releases/Release/Article/4480582/department-of-war-releases-unidentified-anomalous-phenomena-files-in-historic-t/' }, { label: 'PURSUE portal — war.gov/ufo', url: 'https://www.war.gov/ufo/' }], vault: 'pursue-2026' }
        ],
        outro: 'Read that again: hearings, laws, reports and released footage — and an official finding of no alien technology. The acknowledgment is of unidentified things, not of visitors.' },

      { id: 'people', n: 6, verb: 'MEET THE WITNESSES', hero: { img: 'lw/img/r-hearing-640.webp', real: false, cap: 'The House Oversight hearing room.', credit: 'Original artwork for Project Signal' }, learn: ['Pilots, senators, scientists and two presidents have gone on the record.', 'They disagree about what the objects are.', 'They agree the reports deserve study.'], title: 'Who takes this seriously', kicker: 'NAMES ON THE RECORD', mins: 2,
        intro: 'Not cranks — and not all believers. Tap each card to see what they actually said or did.',
        people: [
          { n: 'David Fravor', r: 'U.S. Navy Commander, F/A-18 pilot', did: 'Led the 2004 Nimitz intercept and described a white, oval object about 40 ft long that mirrored his descent.', src: [W('Pentagon_UFO_videos')] },
          { n: 'Ryan Graves', r: 'U.S. Navy fighter pilot', did: 'Flew with the USS Theodore Roosevelt group in 2014–15, when aircrew recorded the GIMBAL and GOFAST videos while reporting objects they could not identify.', src: [W('Pentagon_UFO_videos')] },
          { n: 'J. Allen Hynek', r: 'Astronomer, Air Force consultant 1948–1969', did: 'Joined Project Sign as a skeptic; after two decades of cases he created the “close encounter” classification still used today.', src: [W('J._Allen_Hynek')] },
          { n: 'Harry Reid', r: 'U.S. Senate Majority Leader', did: 'In 2007 initiated the Pentagon’s Advanced Aerospace Threat Identification Program, with support from senators Ted Stevens and Daniel Inouye.', src: [W('Harry_Reid')] },
          { n: 'Chuck Schumer & Mike Rounds', r: 'U.S. Senators', did: 'Led UAP records legislation in 2023, modelled on the JFK records law; provisions directing the National Archives to collect UAP records became law.', src: [W('National_Defense_Authorization_Act_for_Fiscal_Year_2024')] },
          { n: 'Barack Obama', r: '44th U.S. President', did: 'Said in 2021 that there is footage and there are records of objects in the skies that “we don’t know exactly what they are”.', src: [{ label: 'NBC News — Obama on The Late Late Show (May 2021)', url: 'https://www.nbcnews.com/news/amp/rcna963' }, W('UFO_Report_(U.S._Intelligence)')] },
          { n: 'Jimmy Carter', r: '39th U.S. President', did: 'Filed a formal report in 1973 about a self-luminous light that changed colour, watched by him and about a dozen others in 1969.', src: [W('Jimmy_Carter_UFO_incident')] },
          { n: 'Marco Rubio', r: 'Then U.S. Senator and acting Intelligence Committee chair (2020)', did: 'Said he feared the objects in the Navy videos might be Chinese or Russian technology — a security worry, not an alien one.', src: [{ label: 'The Debrief — Rubio on the CBS4 Miami interview (21 July 2020)', url: 'https://thedebrief.org/senator-marco-rubio-weighs-in-on-military-studies-of-unidentified-aerial-phenomena/' }, W('Pentagon_UFO_videos')] },
          { n: 'Sean Kirkpatrick', r: 'Physicist, first director of AARO', did: 'Led the office that investigates UAP — and later wrote that claims of a cover-up are largely circular reporting from a small group of people.', src: [W('David_Grusch_UFO_whistleblower_claims')] },
          { n: 'Mick West', r: 'Skeptical investigator', did: 'Analyses UAP footage frame by frame and argues many cases are planes, balloons or camera effects — while agreeing unknowns in restricted airspace are a real problem.', src: [W('Pentagon_UFO_videos'), W('Mick_West')] }
        ],
        outro: 'Serious people disagree about what these are. They agree the reports deserve study.' },

      { id: 'fight', n: 7, verb: 'JUDGE EACH EXPLANATION', hero: { img: 'lw/img/aatip-640.webp', real: true, cap: 'A frame from the Navy’s GIMBAL video (2015).', credit: 'U.S. Navy · public domain' }, learn: ['Balloons, drones, planets and camera effects explain most sightings.', 'A small residue resists every explanation offered so far.', 'Unverified testimony is not evidence.'], title: 'The fair fight', kicker: 'WEIGH THE EVIDENCE', mins: 3,
        intro: 'Here are the strongest explanations skeptics give — and what’s left over after each. For every card, decide: does this explanation close the case?',
        rounds: [
          { s: 'Balloons and drones', sx: 'In the 2022 intelligence update, 163 of 366 new reports were balloon-like and 26 drone-like.', r: 'The 2021 report flagged 18 incidents that appeared to hover in high winds, move against the wind or accelerate without visible propulsion.', src: [V('odni-2022', 'ODNI 2022 Annual Report'), V('odni-2021', 'ODNI 2021')] },
          { s: 'Camera artifacts', sx: 'NASA’s study team and AARO calculated that GOFAST’s apparent speed is a parallax effect; analysts argue GIMBAL’s “rotation” is the camera’s own gimbal and glare.', r: 'The Nimitz case was not only video — it involved ship radar and four aircrew who saw the object with their own eyes.', src: [V('nasa-2023', 'NASA UAP study team report'), { label: 'AARO — UAP case resolution reports (GoFast)', url: 'https://www.aaro.mil/UAP-Cases/UAP-Case-Resolution-Reports' }, V('navy-videos-2020', 'Navy videos'), W('Pentagon_UFO_videos')] },
          { s: 'Planets and stars', sx: 'Bright planets can fool even experienced pilots. Skeptic Philip Klass argued that Jupiter and Mars were where the JAL 1628 captain saw two of his lights.', r: 'Blue Book still listed 701 cases as unidentified when it closed.', src: [W('Japan_Air_Lines_Cargo_Flight_1628'), W('Project_Blue_Book')] },
          { s: 'Secret human aircraft', sx: 'A CIA historian wrote in 1997 that many 1950s and 60s reports were U-2 and A-12 spy-plane flights; UFO researchers dispute how many. Roswell was a secret balloon train.', r: 'Senator Marco Rubio said of recent objects: “we don’t know what it is and it isn’t ours.” A rival with that technology would itself be a serious concern.', src: [V('cia-haines-1997', 'CIA’s Role in the Study of UFOs, 1947–90'), W('Roswell_incident'), { label: 'The Debrief — Rubio on the CBS4 Miami interview (21 July 2020)', url: 'https://thedebrief.org/senator-marco-rubio-weighs-in-on-military-studies-of-unidentified-aerial-phenomena/' }, W('UFO_Report_(U.S._Intelligence)')] },
          { s: 'Hoaxes and bad memory', sx: 'The famous Belgian triangle photo was a confessed hoax; most Westall witness accounts were collected decades later.', r: 'Hoaxes explain some photographs, not radar tracks logged by the military.', src: [W('Belgian_UFO_wave'), W('Westall_UFO')] },
          { s: 'Whistleblower claims', sx: 'Claims of crash-retrieval programmes come with no public evidence; the Defense Department, NASA and AARO deny them.', r: 'Here, the skeptics win this round. Unverified testimony is not evidence — and an honest agent says so.', src: [W('David_Grusch_UFO_whistleblower_claims'), V('aaro-hrr-2024', 'AARO Historical Record')] }
        ],
        outro: 'Most sightings have ordinary causes. A small, stubborn residue does not — yet. That residue is what this whole site is about.' },

      { id: 'verdict', n: 8, verb: 'MAKE THE CALL', hero: { img: 'lw/img/pursue-640.webp', real: true, cap: 'A NASA record from the 2026 PURSUE releases.', credit: 'Department of War / NASA · public domain', pos: '50% 10%' }, title: 'Your verdict', kicker: 'BRIEFING COMPLETE', mins: 2,
        intro: 'You’ve seen the records, the cases and the counter-arguments. What do you think is going on?',
        options: [
          { id: 'nothing', t: 'Nothing unexplained — it’s all mundane' },
          { id: 'mostly', t: 'Mostly mundane, with a few real mysteries' },
          { id: 'unknown', t: 'Something unknown is genuinely out there' },
          { id: 'visited', t: 'We are being visited' }
        ],
        public: [
          { k: '41%', t: 'of Americans said some UFOs involve alien spacecraft', w: 'Gallup, July 2021' },
          { k: '51%', t: 'said UFOs are likely evidence of intelligent life outside Earth', w: 'Pew Research Center, June 2021' }
        ],
        publicSrc: [{ label: 'Gallup — Larger Minority in U.S. Says Some UFOs Are Alien Spacecraft (2021)', url: 'https://news.gallup.com/poll/353420/larger-minority-says-ufos-alien-spacecraft.aspx' }, { label: 'Pew Research Center — Most Americans believe in intelligent life beyond Earth (2021)', url: 'https://www.pewresearch.org/short-reads/2021/06/30/most-americans-believe-in-intelligent-life-beyond-earth-few-see-ufos-as-a-major-national-security-threat/' }],
        landing: 'The reports are real and documented. Most get explained. A few have not been, yet.' }
    ]
  };
})();
