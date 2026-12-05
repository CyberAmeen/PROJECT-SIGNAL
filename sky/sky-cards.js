/* THE SKY TONIGHT: object cards.
   Every "why" sentence comes from coord/SKY-SOURCES.md, where the strategist opened and read each link on 5 Dec 2026.
   A sentence says no more than its source says. Where no source could be opened, the card makes no UFO claim
   (the Moon, Tiangong) rather than borrowing one. `files` are records already in the app whose own sourced text
   names this explanation. */
(() => {
  'use strict';
  const SHEAFFER = 'http://www.debunker.com/texts/carter_ufo.html', SCIAM = 'https://www.scientificamerican.com/article/what-makes-stars-twinkle/';
  const NASA_ISS = 'https://www.nasa.gov/spot-the-station/', PLANETARY = 'https://www.planetary.org/articles/how-to-spot-the-iss';
  const DEBRIEF = 'https://thedebrief.org/recent-pilot-uap-sightings-point-to-aviation-safety-challenges-experts-say/';
  const AMS = 'https://www.amsmeteors.org/fireballs/faq/';
  const F = {
    carter: { deck: 'atlas', id: 'ps-030', title: 'Jimmy Carter sighting, 1969', why: 'Robert Sheaffer identified the light as Venus; the reading is disputed.' },
    jal: { deck: 'watch', id: 'jal1628', title: 'Japan Air Lines flight 1628, 1986', why: 'Philip Klass argued the crew were looking toward a very bright Jupiter.' },
    tehran: { deck: 'watch', id: 'tehran', title: 'Tehran, 1976', why: 'Klass proposed that the pilots first saw an astronomical body, probably Jupiter.' },
    tehranVault: { deck: 'vault', id: 'tehran-1976', title: 'The Tehran report in the Vault', why: 'The original U.S. report on the same night.' },
    condon: { deck: 'vault', id: 'condon-1969', title: 'The Condon Report, 1969', why: 'The U.S. Air Force funded study of UFO reports.' },
    bluebook: { deck: 'vault', id: 'bluebook-end-1969', title: 'The end of Project Blue Book, 1969', why: 'The Air Force closes its UFO investigation.' },
    procession: { deck: 'world', id: 'w-procession', title: 'The great meteor procession, 1913', why: 'A slow parade of fireballs seen from Canada to the South Atlantic.' },
    processionLW: { deck: 'watch', id: 'procession', title: 'The 1913 procession in The Long Watch', why: 'The same night, told from the newspapers of the time.' }
  };
  const planet = (name, what, why, files) => ({ kind: 'PLANET', name, what, why, files });
  window.PSSkyCards = {
    venus: planet('Venus', 'The second planet from the Sun and the brightest point of light in the sky. It never strays far from the Sun, so it is seen in the west after sunset or in the east before dawn.', [
      { t: 'Venus can be nearly a hundred times brighter than a first-magnitude star, and it sits low in the west after sunset or in the east before dawn, where a steady bright light is easy to take for something close.', src: 'Robert Sheaffer, The Humanist, 1977', url: SHEAFFER },
      { t: 'The best-known example is Jimmy Carter\'s sighting at Leary, Georgia. The investigator Robert Sheaffer dated it to the evening of 6 January 1969 and found Venus in the west-southwest, 25 degrees up, close to where Carter said he looked.', src: 'Sheaffer, same article', url: SHEAFFER },
      { t: 'Not everyone accepts Venus. Sheaffer\'s own page now notes a later proposal, a barium cloud released by a research rocket, as a better fit.', src: 'Sheaffer, introduction to the reprint', url: SHEAFFER },
      { t: 'A 1953 scientific panel convened for the CIA judged that about 90 percent of sightings could be put down to astronomical and weather phenomena such as bright planets, stars and meteors.', src: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/topic/unidentified-flying-object' }
    ], [F.carter, F.condon, F.bluebook]),
    jupiter: planet('Jupiter', 'The largest planet. After Venus it is the brightest steady light in the night sky, and it can be up all night.', [
      { t: 'Planets typically do not twinkle the way stars do, so they look like solid, steady lights.', src: 'Scientific American', url: SCIAM },
      { t: 'In the 1986 Japan Air Lines flight 1628 case over Alaska, the aviation journalist Philip Klass argued that a very bright Jupiter lay in the direction the captain reported. He first included Mars, about 20 degrees to its right, then dropped it and kept Jupiter.', src: 'Brian Dunning, Skeptoid 753', url: 'https://skeptoid.com/episodes/753' },
      { t: 'For the 1976 Tehran case Klass proposed that the pilots first saw an astronomical body, probably Jupiter. That reading is his and is disputed.', src: 'Klass, UFOs: The Public Deceived (1983), as summarised in the app\'s Tehran records' }
    ], [F.jal, F.tehran, F.tehranVault]),
    mars: planet('Mars', 'The fourth planet, recognisable by its steady orange tint. Its brightness changes a great deal over two years as Earth catches up with it and pulls away.', [
      { t: 'Planets typically do not twinkle the way stars do, so they look like solid, steady lights.', src: 'Scientific American', url: SCIAM },
      { t: 'In the Japan Air Lines flight 1628 case, Philip Klass at first suggested Mars, about 20 degrees to the right of Jupiter, as one of the lights. He later dropped Mars from his analysis.', src: 'Robert Sheaffer, Bad UFOs, 2014, reproducing Klass\'s press release', url: 'https://badufos.blogspot.com/2014/07/jal-1628-capt-terauchis-marvellous.html' }
    ], [F.jal]),
    saturn: planet('Saturn', 'The ringed planet. To the eye it is a steady, pale yellow point about as bright as the brighter stars; the rings need a telescope.', [
      { t: 'Planets typically do not twinkle the way stars do, so they look like solid, steady lights.', src: 'Scientific American', url: SCIAM }
    ], []),
    mercury: planet('Mercury', 'The planet closest to the Sun. It is only ever seen low in the twilight, for a short time after sunset or before sunrise.', [
      { t: 'The flickering caused by moving air is usually more obvious near the horizon than overhead, and Mercury is only ever seen near the horizon.', src: 'Scientific American', url: SCIAM }
    ], []),
    moon: { kind: 'THE MOON', name: 'The Moon', what: 'Earth\'s natural satellite. It rises about 50 minutes later each day, and its phase shows how much of the sunlit half is turned toward us.', why: [], files: [] },
    stars: { kind: 'BRIGHT STARS', name: 'Bright stars near the horizon', what: 'The brightest stars, seen low in the sky through the thickest part of the atmosphere.', why: [
      { t: 'Stars do not really flicker. Moving air bends their light, so brightness and colour change many times a second, and the effect is strongest near the horizon.', src: 'Scientific American', url: SCIAM },
      { t: 'Sirius, the brightest star, can flash vividly and change colour quickly when it is low, which is probably why it is often reported as a UFO. Other bright stars low in the sky do the same.', src: 'Scientific American', url: SCIAM },
      { t: 'A star closer to the horizon will generally show more of this scintillation.', src: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/science/Why-Do-Stars-Twinkle' }
    ], files: [] },
    iss: { kind: 'SPACE STATION', name: 'International Space Station', what: 'A crewed laboratory about 400 km up that circles the Earth roughly every 90 minutes. It is the brightest satellite in the sky.', why: [
      { t: 'The station looks like an aeroplane or a very bright star moving across the sky, but it has no flashing lights and does not change direction, and it moves faster than a typical aeroplane.', src: 'NASA, Spot the Station', url: NASA_ISS },
      { t: 'It is only seen within a few hours of sunrise or sunset, when the ground is dark and the station is still in sunlight. It usually crosses the sky in minutes.', src: 'The Planetary Society', url: PLANETARY },
      { t: 'If it passes into Earth\'s shadow it stops reflecting sunlight and goes dark part-way across the sky.', src: 'The Planetary Society', url: PLANETARY },
      { t: 'An aviation safety analyst told The Debrief that without knowing it was the station he would have taken several sightings for an aircraft.', src: 'Micah Hanks, The Debrief, 2022', url: DEBRIEF }
    ], files: [] },
    tiangong: { kind: 'SPACE STATION', name: 'Tiangong space station', what: 'China\'s crewed space station. It behaves the same way as the International Space Station and is fainter.', why: [
      { t: 'A station is only seen within a few hours of sunrise or sunset, when the ground is dark and the station is still in sunlight, and it usually crosses the sky in minutes.', src: 'The Planetary Society, writing about the International Space Station', url: PLANETARY }
    ], files: [] },
    starlink: { kind: 'SATELLITES', name: 'Starlink train', what: 'A batch of internet satellites from one launch, still flying close together in a line before they spread out and climb to their working orbit.', why: [
      { t: 'For a day or two after a launch, a batch of Starlink satellites can cross the sky as a line of lights like a train. As they climb to their working orbit they become too faint to see without optical aid.', src: 'Lia De La Cruz, EarthSky, 2022', url: 'https://earthsky.org/space/spacex-starlink-satellites-explained/' },
      { t: 'After one launch, callers swamped television stations from Texas to Wisconsin reporting the lights and wondering about UFOs. Richard Fienberg of the American Astronomical Society described them as "like a string of pearls".', src: 'Associated Press, via NBC News', url: 'https://www.nbcnews.com/science/science-news/string-satellites-baffles-residents-bugs-astronomers-rcna876' },
      { t: 'In 2022 airline pilots filmed lights that seemed to circle near the horizon in "racetrack" patterns. Analysts showed that most matched Starlink satellites catching the sun, though The Debrief noted that several sightings remained unexplained.', src: 'Micah Hanks, The Debrief, 2022', url: DEBRIEF },
      { t: 'A 2024 case study examined five pilots on two flights over the Pacific on 10 August 2022 who took a recently launched Starlink train for an unidentified phenomenon.', src: 'arXiv:2403.08155', url: 'https://arxiv.org/abs/2403.08155' }
    ], files: [] },
    satellite: { kind: 'SATELLITES', name: 'Bright satellites and rocket stages', what: 'Large satellites and the spent upper stages of rockets, in low orbits. On a good pass they show as a point of light moving steadily among the stars.', why: [
      { t: 'Satellites are visible only when they are lit by the sun while the observer on the ground is already in darkness.', src: 'Heavens-Above', url: 'https://www.heavens-above.com/faq.aspx' },
      { t: 'A satellite\'s light is steady or slowly changing, unlike an aeroplane\'s quickly flashing anti-collision lights.', src: 'Scientific American', url: 'https://www.scientificamerican.com/article/can-you-spot-a-satellite/' },
      { t: 'Some satellites and spent rocket stages tumble, giving off flashes at fairly regular intervals. A single bright flash is most often a flat panel glinting sunlight toward you.', src: 'Pete Lawrence, BBC Sky at Night Magazine, 2026', url: 'https://www.skyatnightmagazine.com/advice/strange-flash-in-the-night-sky-explanation' }
    ], files: [] },
    meteor: { kind: 'METEORS', name: 'Meteors and fireballs', what: 'Bits of rock and dust burning up high in the atmosphere. A shower happens when Earth crosses the trail of a comet; a fireball is an unusually bright single meteor.', why: [
      { t: 'A fireball is a very bright meteor, generally brighter than magnitude -4, about as bright as Venus. Reported colours run from red to bright blue.', src: 'American Meteor Society', url: AMS },
      { t: 'The glowing train a fireball leaves behind usually lasts only a few seconds, though on rare occasions it may linger for several minutes.', src: 'American Meteor Society', url: AMS },
      { t: 'Part of the job at NASA\'s Meteoroid Environment Office is working out when a reported sighting is not a fireball at all.', src: 'NASA, 2017', url: 'https://sma.nasa.gov/news/articles/newsitem/2017/07/11/it-s-a-bird-it-s-a-plane-it-s-a-fireball' }
    ], files: [F.procession, F.processionLW] },
    aircraft: { kind: 'NOT CALCULATED', name: 'Aircraft', what: 'Aeroplanes and helicopters are not shown on this chart. An aircraft flying straight toward you shows a bright light that barely moves against the sky until it is close.', why: [
      { t: 'In the dark, a stationary light appears to move about when you stare at it for many seconds. Pilots are taught this as the autokinetic illusion.', src: 'FAA, Airplane Flying Handbook, chapter 11', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/12_afh_ch11.pdf' },
      { t: 'At night, aircraft lights can blend in with the stars or with city lights.', src: 'FAA, Airplane Flying Handbook, chapter 11', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/12_afh_ch11.pdf' }
    ], files: [] }
  };
})();
