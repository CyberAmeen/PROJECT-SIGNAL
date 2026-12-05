/* PROJECT SIGNAL — CASE THREADS: data (plan H2).
   Eleven finite paths through records that already exist. The only new copy is one linking sentence per stop and three
   closing points per thread. Every sentence restates what the record it sits on already says, and every unresolved case
   carries its skeptical reading at the same stop. Stops are 'deck:id' (decks: atlas, world, vault, watch, people).
   If a record changes, re-read its line here. */
window.PSThreadsData = {
  v: 1,
  threads: [
    { id: 'summer47', t: 'The summer of 1947', sub: 'Ten weeks that started everything.',
      stops: [
        ['watch:arnold', 'A private pilot reports nine bright objects near Mount Rainier. He says they moved like a saucer skipped across water, and the press turns that into “flying saucers”. Blue Book later listed it as a mirage.'],
        ['vault:roswell-teletype-1947', 'In July the story reaches Roswell. This FBI teletype, sent the evening the news broke, already says the object resembles a high-altitude weather balloon with a radar reflector.'],
        ['vault:fbi-1947', 'That summer the Army Air Forces ask the FBI to help interview witnesses. The file shows how much of what came in was hoaxes.'],
        ['vault:twining-1947', 'On 23 September the head of Air Materiel Command gives his opinion: the phenomenon is “something real”. The same memo notes there are no crash-recovered exhibits.'],
        ['vault:sign-1949', 'Next comes Project Sign, the Air Force’s first formal study. It explains most reports and admits a residue it cannot identify.']
      ],
      end: [['The words “flying saucer” came from the press, not from what Arnold said he saw.', 'watch:arnold'], ['The FBI’s same-day record of Roswell describes a balloon with a radar reflector.', 'vault:roswell-teletype-1947'], ['By 1949 the pattern was set: collect reports, explain most, admit a residue.', 'vault:sign-1949']] },

    { id: 'closebook', t: 'How the Air Force tried to close the book', sub: 'Sign, Grudge, Blue Book, Condon.',
      stops: [
        ['vault:sign-1949', 'It starts cautiously. Project Sign says there is not yet enough evidence to prove or disprove that the objects are real aircraft of unknown design.'],
        ['vault:grudge-1949', 'Its replacement takes a harder line: misidentified ordinary objects, “war nerves” and hoaxes. It recommends cutting the investigation back.'],
        ['vault:pbsr8-1952', 'Then 1952 brings the largest wave of reports Blue Book ever handled, including radar and visual sightings over Washington.'],
        ['vault:robertson-1953', 'In January 1953 a CIA panel of five scientists finds no direct threat and recommends “training and debunking”.'],
        ['vault:condon-1969', 'A university study paid for by the Air Force concludes that more study is probably not justified. About 30 percent of the cases it examined in detail stayed unexplained.'],
        ['vault:bluebook-end-1969', 'On 17 December 1969 the Air Force ends Project Blue Book: 12,618 sightings reported, 701 still unidentified.']
      ],
      end: [['The official tone hardened early, between Sign and Grudge in 1949.', 'vault:grudge-1949'], ['The Robertson Panel worried about floods of reports clogging military channels, not about the objects.', 'vault:robertson-1953'], ['The book closed with 701 sightings still listed as unidentified.', 'vault:bluebook-end-1969']] },

    { id: 'radar', t: 'Radar and eyes', sub: 'Five cases with both, and the doubts about each.',
      stops: [
        ['watch:dc1952', 'Radar at two airfields tracks targets over Washington while pilots and people on the ground report lights. The Air Force blamed temperature inversions; some radar experts still dispute that.'],
        ['world:w-lakenheath', 'Four years later, British and American crews track targets on ground and airborne radar in a single night. The Condon study listed the case among those it could not explain.'],
        ['watch:tehran', 'Two Iranian F-4 crews report a brilliant object, and instruments that fail as they close in. Investigator Philip Klass argued the light was Jupiter and the failures were ordinary equipment faults.'],
        ['watch:jal1628', 'The crew of a cargo 747 reports lights following them for about 45 minutes over Alaska. The radar returns were ambiguous, and other aircraft sent to look saw nothing.'],
        ['watch:nimitz', 'A Navy cruiser tracks unusual targets for days before pilots intercept one. Analysts note the video does not show extraordinary motion; no conventional explanation has been confirmed publicly.']
      ],
      end: [['Washington, 1952: the official answer was temperature inversions, and radar experts split on it.', 'watch:dc1952'], ['Tehran and JAL 1628: skeptics proposed bright planets in both.', 'watch:tehran'], ['Nimitz, 2004: no conventional explanation has been confirmed publicly.', 'watch:nimitz']] },

    { id: 'solved', t: 'Solved', sub: 'Cases that got an answer.',
      stops: [
        ['watch:procession', 'In 1913 people from Canada to Bermuda watched fireballs cross the sky one after another. Astronomers explained it as a body skimming the upper atmosphere and breaking up.'],
        ['watch:aurora', 'An 1897 newspaper item said an airship hit a windmill and its pilot was buried in town. Residents interviewed later said nothing happened.'],
        ['watch:tulli', 'An “Egyptian papyrus” describing circles of fire has never been produced or photographed. Even UFO historians call it a hoax.'],
        ['vault:caseclosed-1997', 'The Air Force traced the Roswell debris to Project Mogul, a classified balloon programme, and said the “bodies” were test dummies. Critics noted the dummy drops began years after 1947.'],
        ['watch:belgium', 'The best-known photograph of the Belgian triangles was admitted to be a hoax in 2011. The radar contacts have been put down to atmospheric effects.'],
        ['vault:navy-videos-2020', 'The Pentagon’s own UAP office found that GOFAST shows no unusual speed. What the object was is still not identified, so call this one half solved.']
      ],
      end: [['Roswell has an official answer on file: Project Mogul.', 'vault:caseclosed-1997'], ['The Petit-Rechain photograph was admitted to be a hoax in 2011.', 'watch:belgium'], ['Aurora and the Tulli papyrus came apart when someone went back to the original source.', 'watch:tulli']] },

    { id: 'nuclear', t: 'The nuclear connection', sub: 'Lights reported near the missiles, and what the records say.',
      stops: [
        ['atlas:ps-044', 'On 16 March 1967 all ten missiles of Echo Flight drop off alert almost at once. The shutdown is documented. The glowing object in the story is not.'],
        ['people:robert-salas', 'The UFO account comes from this former missile officer, decades later. The official history gives a technical cause and records no UFO.'],
        ['atlas:ps-045', 'In 1975 security teams at four nuclear bases report unidentified objects, some described as helicopters. NORAD logged the reports; the intruders were never publicly identified.'],
        ['atlas:ps-022', 'At Kirtland a civilian watched lights over the base and its weapons storage area, and guards reported lights too. A former Air Force special investigator later said he passed the man false information about what he was seeing.'],
        ['vault:aaro-hrr-2024', 'The Pentagon’s 2024 historical review found no evidence that any sighting was confirmed as extraterrestrial technology. Critics dispute its scope.']
      ],
      end: [['Echo Flight’s shutdown is on the record; contemporary records point to an electrical fault.', 'atlas:ps-044'], ['The 1975 base reports were logged by NORAD and remain publicly unidentified.', 'atlas:ps-045'], ['At Kirtland, a former Air Force investigator said he passed the witness false information.', 'atlas:ps-022']] },

    { id: 'taken', t: 'Taken', sub: 'The abduction stories, and what holds them up.',
      stops: [
        ['world:w-vilasboas', 'A young Brazilian farmer said he was taken aboard an egg-shaped craft, one of the first abduction stories to draw wide attention. Skeptics suggest a hoax; he kept to his account for life.'],
        ['watch:hill', 'A New Hampshire couple take about seven hours over a drive that should take four. The abduction story came out under hypnosis in 1964, more than two years later, after Betty had described vivid dreams; hypnosis can create false memories.'],
        ['people:betty-and-barney-hill', 'Their sessions were tape-recorded. Their own psychiatrist concluded the abduction was likely a fantasy drawn from Betty’s dreams.'],
        ['atlas:ps-033', 'Two shipyard workers go to the sheriff the same night. Left alone with a hidden recorder running, they still sound terrified. Skeptics questioned the polygraph examiner’s experience.'],
        ['atlas:ps-002', 'A logging crew says a beam struck Travis Walton, who was gone for five days. The crew passed a polygraph; his own early test was failed and kept quiet.']
      ],
      end: [['The Hill story came out under hypnosis, and recovered memories are not considered reliable evidence.', 'people:betty-and-barney-hill'], ['At Pascagoula the strongest detail is a hidden tape of two frightened men.', 'atlas:ps-033'], ['In the Walton case the crew’s polygraph passed and his own early one did not.', 'atlas:ps-002']] },

    { id: 'pentagon', t: 'The Pentagon comes back', sub: 'From a 2017 news story to open files.',
      stops: [
        ['watch:aatip', 'In 2017 newspapers report a Pentagon programme that studied UFO reports from 2007 to 2012. AARO’s 2024 report said it was never an official UAP programme.'],
        ['people:luis-elizondo', 'This is the man who says he ran it. The Pentagon has repeatedly said he had no assigned responsibilities for the programme.'],
        ['vault:navy-videos-2020', 'In 2020 the Pentagon formally releases three Navy videos and says what they show remains “unidentified”.'],
        ['vault:odni-2021', 'A year later U.S. intelligence reports on 144 military sightings and explains one. It puts that down to limited data.'],
        ['watch:hearing', 'In 2023 a former intelligence officer tells Congress, based on what others told him, that a covert programme recovers craft. He offered no first-hand evidence in public.'],
        ['vault:aaro-hrr-2024', 'The Pentagon’s UAP office answers in 2024: it found no evidence of recovered alien technology. Some members of Congress disputed the report’s scope.'],
        ['watch:pursue', 'In May 2026 declassified UAP files begin to be published on a public website. So far the releases have not confirmed any extraterrestrial craft.']
      ],
      end: [['In 2021 the government said 143 of 144 reports were unexplained, and blamed limited data.', 'vault:odni-2021'], ['The crash-retrieval claims rest on second-hand testimony; AARO found no evidence for them.', 'watch:hearing'], ['The files are now being published, and have confirmed nothing exotic so far.', 'watch:pursue']] },

    { id: 'before', t: 'Before aircraft', sub: 'Strange skies when nothing human could fly.',
      stops: [
        ['watch:obsequens', 'A Roman list of omens records a round object “like a shield” crossing the sky at sunset. It was compiled more than four centuries after the event, and meteor researchers catalogue it as a fireball.'],
        ['watch:nuremberg', 'A 1561 broadsheet describes globes, crosses and tube-like shapes that seemed to fight around the rising Sun. Many researchers read it as a sun-halo display seen through religious fear.'],
        ['watch:basel', 'Five years later a Basel broadsheet describes dark spheres racing across the dawn sky. It is usually read the same way, as an atmospheric display at a low Sun.'],
        ['watch:cavallo', 'In 1783 a natural philosopher watches a fireball from Windsor Castle and writes it up for the Royal Society. It was recognised as a natural body at the time.'],
        ['watch:airship', 'In 1896 crowds in Sacramento report a lighted craft, and newspapers print thousands of airship stories. Many were newspaper hoaxes; others were planets, balloons and kites.'],
        ['watch:aurora', 'The wave ends with a crash that never happened: residents later said the Aurora story was not true.']
      ],
      end: [['The oldest accounts reach us second-hand, sometimes centuries late.', 'watch:obsequens'], ['The Nuremberg and Basel broadsheets are usually read as sun halos.', 'watch:nuremberg'], ['Many 1896 airship stories were newspaper hoaxes.', 'watch:airship']] },

    { id: 'witnesses', t: 'The witnesses who testified', sub: 'Three men under oath, and the office that answered.',
      stops: [
        ['people:david-fravor', 'The pilot who dived toward the “Tic Tac”. His wingman describes the same object; no footage exists of their own close encounter.'],
        ['people:ryan-graves', 'A Navy pilot who says unknown objects shared his training airspace. They have never been identified, and no official finding supports an exotic origin.'],
        ['people:david-grusch', 'He told Congress under oath that the U.S. holds craft of non-human origin. No evidence has been made public, and AARO says he declined to share his with it.'],
        ['watch:hearing', 'All three testified together in July 2023. The Pentagon denied the recovery claims.'],
        ['people:sean-kirkpatrick', 'The Pentagon’s first UAP chief told the Senate he had seen no credible evidence of anything alien. Disclosure advocates accuse his office of continuing a cover-up.'],
        ['vault:aaro-hrr-2024', 'His office’s written answer is this report: no evidence of recovered alien technology, and most sightings were ordinary things misidentified.']
      ],
      end: [['Fravor’s account is backed by his wingman, not by footage of the encounter.', 'people:david-fravor'], ['Grusch’s claims are sworn but second-hand, with no public evidence.', 'people:david-grusch'], ['AARO’s 2024 report found no evidence of recovered alien technology.', 'vault:aaro-hrr-2024']] },

    { id: 'scientists', t: 'The scientists', sub: 'The people who tried to make it a science question.',
      stops: [
        ['people:j-allen-hynek', 'The Air Force’s own scientific consultant from 1948 to 1969. He was brought in to check reports against astronomical explanations, and came to argue they deserved real science.'],
        ['vault:hasc-1966', 'His “swamp gas” explanation was ridiculed, and Congress held its first UFO hearing. It backed an independent university study.'],
        ['people:jacques-vallee', 'Hynek’s closest collaborator came to think the phenomenon is stranger than visiting aliens. Skeptics argue his hypotheses cannot be tested.'],
        ['vault:mcdonald-1968', 'An atmospheric physicist gives Congress a 60-page case for serious study. It is advocacy by one scientist, not a government finding.'],
        ['vault:condon-1969', 'The university study recommends the opposite: further study is probably not justified. A National Academy of Sciences panel endorsed its methods; critics have argued about it ever since.'],
        ['vault:nasa-2023', 'In 2023 NASA’s panel calls it a data problem. It found no conclusive evidence of an extraterrestrial origin and asked for better measurements and less stigma.']
      ],
      end: [['Hynek spent twenty years as the Air Force’s consultant and ended up asking for real science.', 'people:j-allen-hynek'], ['McDonald and Condon gave Congress opposite advice within months of each other.', 'vault:mcdonald-1968'], ['NASA’s 2023 panel said the main problem is poor data.', 'vault:nasa-2023']] },

    { id: 'fooled', t: 'Things in the sky that fool people', sub: 'A planet, a meteor train, an aurora and two rockets.', sky: true,
      stops: [
        ['atlas:ps-030', 'Jimmy Carter and about a dozen others watch a bright light in the western sky in January 1969. Investigators later suggested it was Venus, which was bright in that part of the sky; others have proposed a barium cloud released by a research rocket. Carter only ever called it unidentified.'],
        ['watch:tehran', 'Two F-4 crews report a brilliant flashing object and failing instruments over Tehran in 1976. Philip Klass argued the light was Jupiter and the failures were ordinary equipment faults. The case is still listed as unresolved.'],
        ['watch:procession', 'On 9 February 1913 groups of fireballs cross the sky slowly, one after another on the same level track, seen from Canada to ships off Brazil. Astronomers regard it as a rare natural event: fragments skimming the upper atmosphere.'],
        ['watch:maunder', 'In 1882 an astronomer on the roof of the Royal Observatory watches a green spindle cross the sky in about two minutes. The spectroscope showed the same green line as the aurora, and astronomers concluded it was a rare kind of auroral beam.'],
        ['world:w-cosford-1993', 'In 1993 some seventy people across Britain see fast white lights that many take for one huge triangular craft. Researchers then matched the lights to the re-entry of the rocket that had launched Cosmos 2238.'],
        ['world:w-petrozavodsk', 'A glowing “jellyfish” is reported before dawn in 1977 from Scandinavia to the Soviet Far East. It is widely attributed to the launch of the Kosmos-955 satellite from the Plesetsk cosmodrome.']
      ],
      end: [['A bright planet has been offered for two of the best-known cases, and neither reading is settled.', 'atlas:ps-030'], ['Lights in formation and craft-like shapes have come from meteors and from rockets breaking up.', 'world:w-cosford-1993'], ['A trained astronomer at Greenwich needed a spectroscope to settle what he had seen.', 'watch:maunder']] }
  ]
};
