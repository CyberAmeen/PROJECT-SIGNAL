/* PROJECT SIGNAL — THE LONG WATCH: THE SAGA (structure and narration; loaded after long-watch-data.js).
   This file adds the narrator and the five-act frame around the chronology. It holds no new claims about any case:
   every line here is either pacing ("keep falling"), a count taken from the entries themselves (years between two
   events, a place name), or a fact already stated and sourced inside the entry it points at.

   THE DESCENT. The saga opens on the 2021 U.S. intelligence report, then the year counter runs backward.
   Act I starts with a Roman chronicle and keeps falling through older and thinner records until the record
   runs out, so the weakest early material (a forgery, an astronomical artefact, rock carvings) is met last and
   labelled for what it is, never first. Then the reader turns around and walks forward to today.

   NARRATOR STYLE GUIDE
   - Short sentences. Concrete nouns: a shield, a journal, a tape recorder. One idea per line.
   - Present tense for scenes. Numbers written out when they open a line.
   - Never claim more than the entry does. A bridge may count years, name a place, or call back a motif.
   - No exclamation points, no "shrouded in mystery", no "to this day", no rhetorical "could it be".
   - Wonder comes from the specific detail, tension from who was watching and what they risked by reporting it. */
(() => {
  'use strict';
  const D = window.LW_DATA; if (!D || D.saga) return;

  /* journey order (the descent, then forward) */
  const ERA_ORDER = ['ancient', 'deep', 'medieval', 'woodblock', 'press', 'bluebook', 'broadcast', 'sensor'];
  const FIRST = ['obsequens', 'livy', 'ezekiel', 'tulli', 'nebra', 'valcamonica'];
  D.eras.sort((a, b) => ERA_ORDER.indexOf(a.id) - ERA_ORDER.indexOf(b.id));
  const rank = e => { const k = FIRST.indexOf(e.id); return k >= 0 ? k : 100 + D.events.indexOf(e); };
  D.events = D.events.slice().sort((a, b) => rank(a) - rank(b));
  // the 1940–1970 era was named after a project that began in 1952; it holds 1942 and 1944 entries too
  const bb = D.eras.find(e => e.id === 'bluebook'); if (bb) { bb.name = 'The Atomic Age'; }
  const anc = D.eras.find(e => e.id === 'ancient'); if (anc) anc.line = 'Scribes and historians wrote down what the heavens seemed to say. We meet them on the way down.';
  const deep = D.eras.find(e => e.id === 'deep'); if (deep) deep.line = 'Below writing, there is only what was cast in bronze and cut into rock.';

  D.saga = {
    cold: [
      { k: 'Washington · 25 June 2021', t: 'The Director of National Intelligence reports to Congress on 144 objects that military pilots met in the air.' },
      { t: 'Analysts could name one of them.' },
      { big: '143', t: 'unexplained.' },
      { t: 'But this did not start in 2021.' },
      { t: 'Go back. Keep going.', hint: true }
    ],
    acts: [
      { id: 'I', title: 'The Sky Remembers', span: 'The oldest records → 1600', eras: ['ancient', 'deep', 'medieval'],
        open: ['Before anyone had a word for aircraft, people still had to describe what crossed the sky.', 'They used what they knew. Shields. Ships. Pearls.', 'We begin in Rome and keep falling, to the bottom of the record. Then we turn around.'],
        turn: 'The printing press. From 1561, a strange sky can reach a whole city by morning.',
        cliff: 'For two thousand years of writing, the sky has held shields, ships and spheres. Next, the ships get crews.' },
      { id: 'II', title: 'Signs and Wonders', span: '1600 → 1940', eras: ['woodblock', 'press'],
        open: ['The monks and chroniclers hand over to governors, fishermen and newspaper editors.', 'The reports gain hulls, crews and searchlights.', 'Each age describes the sky in the machines it knows.'],
        turn: 'The telegraph. In 1896 a sighting in California is in newspapers across the country within days.',
        cliff: 'Then the world goes to war, and the people watching the sky are carrying radar.' },
      { id: 'III', title: 'Contact', span: '1940 → 1970', eras: ['bluebook'],
        open: ['Now the watchers are soldiers.', 'They have radar, gun cameras and security clearances.', 'For the first time, governments open files on the subject, and stamp them.'],
        turn: 'June 1947. One pilot, nine objects, and a headline that names them.',
        cliff: 'In December 1969 the United States Air Force closes its public UFO project. The reports do not stop.' },
      { id: 'IV', title: 'Close Encounters', span: '1970 → 2000', eras: ['broadcast'],
        open: ['The official project is shut.', 'The reports keep arriving anyway: from cockpits, from air bases, from school playgrounds.', 'More and more of them are on tape.'],
        turn: 'Witnesses stop being alone. A stadium, a school, a city.',
        cliff: 'Thousands of witnesses, and almost no instrument data anyone will release. That is about to change.' },
      { id: 'V', title: 'Disclosure', span: '2000 → today', eras: ['sensor'],
        open: ['The sensors get better than the eyewitnesses.', 'Then, slowly, the secrecy starts to give.'],
        turn: 'December 2017. A front page reveals a secret Pentagon programme, with Navy video attached.',
        cliff: 'The files are opening. The question is the same one a Roman scribe had.' }
    ],
    /* shown before the entry it names */
    bridges: {
      obsequens: 'The counter stops at 100 BCE. A Roman scribe is listing the year’s omens.',
      livy: 'Go back another hundred and eighteen years. Rome is at war with Hannibal, and the priests are counting signs.',
      ezekiel: 'Three hundred and seventy-five years earlier, in Babylon, an exiled priest writes down what he saw beside a river.',
      tulli: 'Further down, the record gets thin. People start forging it.',
      nebra: 'A hundred and twenty years below the forgery lies something real. Bronze, gold, and the sky.',
      valcamonica: 'Keep falling. Past writing. Past bronze. More than six thousand years.',
      clonmacnoise: 'You passed Babylon and Rome on the way down. Pick up the thread in Ireland, in the year 744.',
      sigiburg: 'Thirty-two years later, in Saxony, the shields return.',
      shenkuo: 'Now cross a continent. In Song China, a careful scholar hears about a light over a lake.',
      azuma: 'A hundred and seventy-five years on, Japan. The shogun’s court wants to know what the lights were.',
      nuremberg: 'Then comes the printing press. For the first time, a strange sky gets a front page.',
      basel: 'Five years later, in Basel on the Rhine, another printed sheet. This time the spheres are black.',
      joseon: 'Korea, 1609. Officials in one province file reports with the court.',
      winthrop: 'Thirty years later, the governor of a new colony in Massachusetts opens his journal.',
      stralsund: 'Back across the Atlantic. Fishermen on the Baltic watch ships fight in the air.',
      utsurobune: 'A hundred and thirty-eight years later, on a beach in Japan, the ship comes down to the water.',
      bonilla: 'Then the camera arrives. In Mexico, an astronomer points one at the Sun.',
      airship: 'Thirteen years later, the newspapers have a new word for it. Airship.',
      aurora: 'Where there is a craze, there is a hoax.',
      minmin: 'On the other side of the world, in the Australian outback, drovers keep meeting a light that follows them.',
      battlela: 'February 1942. Eleven weeks after Pearl Harbor, Los Angeles opens fire on its own sky.',
      foo: 'Two years later, the pilots have a name for what follows them.',
      ghostrockets: 'The war ends. The lights do not. In 1946 they are over Sweden.',
      arnold: 'One year later, a private pilot counts nine objects near Mount Rainier. A headline writer does the rest.',
      roswell: 'Two weeks after that, a ranch in New Mexico.',
      dc1952: 'Five years on, they are over the Capitol.',
      florence: 'Italy, 1954. A stadium full of people is watching a football match.',
      levelland: 'Texas, 1957. One night, one town, and engines that stop.',
      hill: 'Then the stories change. People begin to say they were taken.',
      socorro: 'Three years later, a police officer breaks off a chase to look at something else.',
      deception: 'The next year, the reports reach the last continent.',
      exeter: 'Two months later, New Hampshire again.',
      westall: 'April 1966. A school in Melbourne empties onto its sports field.',
      leadmasks: 'That August, on a hill above Niterói, two men are found dead beside a note nobody can explain.',
      tully: 'The same year, in Queensland, a farmer finds a circle in a lagoon.',
      malmstrom: 'March 1967. The reports reach the missile fields.',
      shag: 'October. Something goes into the water off Nova Scotia, and the navy sends divers.',
      cussac: 'Five weeks earlier, in France, two children had run home.',
      pokhara: 'The next year, the report comes from Nepal.',
      pori: 'A year after that, a Finnish air force pilot is sent up after seven of them.',
      fortbeaufort: 'On a farm in South Africa, police open fire on one.',
      berwyn: 'Wales, 1974. A mountain shakes and a light crosses the sky. This one has an answer.',
      tehran: 'Two years later, an air force scrambles jets over its own capital.',
      canary: 'Three months before Tehran, a light over the Canary Islands had grown until three islands could see it.',
      colares: 'In 1977 it is Brazil’s turn, and the air force gives its investigation a name.',
      valentich: 'October 1978. A young pilot over Bass Strait keys his microphone.',
      emilcin: 'Five months before that, a farmer in Poland.',
      manises: 'November 1979. A Spanish airliner changes course.',
      taylor: 'Two days earlier, a forester in Scotland had walked into a clearing.',
      rendlesham: 'A year later, outside an air base in Suffolk, an officer takes a tape recorder into the woods.',
      hessdalen: 'In a valley in Norway the lights simply keep coming, so scientists bring instruments.',
      jal1628: '1986. A cargo 747 over Alaska.',
      brazil1986: 'Six months before that flight, Brazil had scrambled fighters in the middle of the night.',
      belgium: 'Then Belgium, where an air force general faces the press.',
      ariel: 'Zimbabwe, 1994. A school at morning break.',
      varginha: 'Brazil, 1996. Three young women take a shortcut home.',
      phoenix: 'A year later, a city of more than a million people looks up.',
      naga: 'A new century opens with an old kind of mystery, on the Mekong.',
      nimitz: 'Two years later, off San Diego, the United States Navy films one.',
      ohare: 'Chicago, 2006. Airline staff at Gate C17.',
      hangzhou: 'China, 2010. An airport stops.',
      aatip: 'December 2017. A front page says the Pentagon has been studying this in secret.',
      odni: 'You have seen this number before.',
      hearing: 'Two years later, three witnesses raise their right hands.',
      yukon: 'Five months before that hearing, a fighter jet had fired on one.',
      aaro: 'In 2024 the Pentagon publishes its own history of the subject.',
      pursue: 'And in 2026, the files start to open.'
    },
    /* full-screen pause beats, shown after the entry they name */
    beats: {
      valcamonica: 'This is as far down as the record goes. Now turn around.',
      airship: 'Remember: there were no airplanes yet.',
      dc1952: 'This time the radar saw it too.',
      phoenix: 'Every one of those people had to decide whether to say so.'
    },
    /* THE REWRITES. Each entry keeps its record (title, date, badge, quote, sources, the skeptics' view) and gains a
       new telling built only from facts already in that record:
         headline  the hook        story  the scene        detail  one documented detail, stamped ON THE RECORD
         hard      why it is hard to dismiss (strong cases only)        shape  'short' | 'deep' | 'quote'
       Act I is done; the other acts still use the original wording until their rewrite ships. */
    rewrites: {
      obsequens: { shape: 'quote', headline: 'At sunset, a burning shield crosses the sky. Two Roman writers note it.',
        story: 'Tarquinii, 100 BCE. The year’s list of omens is a strange one already: a blazing torch, seen far and wide, drops out of the sky. Then, toward sunset, something round. The scribe reaches for the nearest round thing a Roman knows, and writes that an orb like a shield was carried across the sky from west to east.',
        detail: 'Pliny the Elder, writing separately, records a burning shield crossing the sky in the same consulship.' },
      livy: { shape: 'quote', headline: 'Rome is losing a war. In the sky, people see ships.',
        story: 'It is the winter after Hannibal crossed the Alps, and Rome is frightened. Reports of omens pour in from every direction. The Senate has them written down and orders rites to answer each one. On the list for that season, among the rest: ships, shining in the sky.',
        detail: 'Livy’s Latin is five words long: navium speciem de caelo adfulsisse. The appearance of ships had shone from the sky.' },
      ezekiel: { shape: 'deep', headline: 'A priest in exile sees wheels inside wheels. Twenty-five centuries later, a NASA engineer reads it as a machine.',
        story: 'Babylonia, around 593 BCE. Ezekiel is among the exiles by the river Chebar when a storm wind comes out of the north: a great cloud, and fire. Inside it he sees four living creatures, and beside them gleaming wheels, and above them a throne. He does not leave the meaning open. The text names what he saw: the appearance of the glory of God.',
        detail: 'The spacecraft reading is dated. It belongs to 1974, not to the prophet, and critics showed its author had adjusted the wording to fit his engineering.' },
      tulli: { shape: 'short', headline: 'Circles of fire over a pharaoh’s army, in a papyrus nobody has ever seen.',
        story: 'In 1953 a magazine prints what it calls a translation of an Egyptian papyrus. Circles of fire fill the sky in the reign of Thutmose III while the king and his army look on. The man who supplied it says he found a transcription among the papers of a dead Vatican Egyptologist, Alberto Tulli. That is the whole chain of evidence.',
        detail: 'No original has ever been produced, photographed or examined. Tulli’s own successor at the Vatican Museums suspected a fake.' },
      nebra: { shape: 'short', headline: 'Thirty centimetres of bronze and gold: the oldest known concrete picture of the sky.',
        story: 'Someone in central Europe, about thirty-six centuries ago, takes a bronze disc and sets the sky into it in gold. A Sun or a full Moon. A crescent. A scatter of stars, with one tight cluster usually read as the Pleiades. Later hands add arcs to the rim, probably to mark the solstices. Nothing on it is strange. That is the point: these people knew the ordinary sky well enough to cast it in metal.',
        detail: 'UNESCO entered the disc in its Memory of the World register in 2013.' },
      valcamonica: { shape: 'short', headline: 'Before writing: two hundred thousand figures cut into rock, some with rays around their heads.',
        story: 'An Alpine valley, the rock polished smooth by glaciers. For thousands of years people come here and carve: deer, hunters, ploughs, warriors, discs like suns. Some of the human figures have rayed or rounded heads. Archaeologists read them as people, gods and rituals from the carvers’ own world. The “astronaut” reading is ours, not theirs.',
        detail: 'Between 200,000 and 300,000 carvings. In 1979 the valley became Italy’s first UNESCO World Heritage Site.' },
      clonmacnoise: { shape: 'deep', headline: 'An Irish monk writes one line: ships, with their crews, were seen in the air.',
        story: 'Ireland, the 740s. Several sets of annals carry the same short entry, and nothing more: ships with their crews were seen in the air. Then the story starts to travel. Over the next centuries it gains a ship above the assembly at Teltown, a crewman’s spear, an anchor that snags on the church at Clonmacnoise, and a sailor who comes down the rope and nearly drowns in our air.',
        detail: 'The original record is a single line. Every detail people remember was added later.' },
      sigiburg: { shape: 'short', headline: 'An army abandons a siege because of two shields in the sky.',
        story: 'Saxony, 776. Saxon forces have a Frankish fortress surrounded at Sigiburg. Then, the Royal Frankish Annals say, they see two shields, red with flame, moving over the church. They take it as a sign against them. They run.',
        detail: 'Researchers studying the strong solar storm of about 774–775 have examined this report as a possible aurora.' },
      shenkuo: { shape: 'deep', headline: 'A huge glowing pearl opens over a Chinese lake, and trees cast shadows for miles.',
        story: 'Around the lakes near Yangzhou, around 1060, residents and travellers keep seeing the same thing at night: a huge luminous “pearl”. One man sees it close. Its shell opens. Golden light pours out, then silver-white, bright enough that trees miles away throw shadows. Then it speeds off across the water. The man who writes it down, decades later, is Shen Kuo, and the witness was his friend.',
        detail: 'It is recorded in the Dream Pool Essays, written around 1088, as something other people saw. Shen Kuo did not claim to have seen it himself.' },
      azuma: { shape: 'short', headline: 'Lights loop through the night sky. The shogun’s astrologers are asked what they are.',
        story: 'Japan, a clear night in 1235. In the south-west, lights are swinging and circling in loops, and they keep at it until early morning. A diviner reports it. He is questioned. The matter goes to the shogun’s astrologers, who return a verdict: it was only the wind, making the stars sway.',
        detail: 'The chronicle that reports the lights also records the official explanation. An investigation with a mundane conclusion, in the thirteenth century.' },
      nuremberg: { shape: 'deep', headline: 'At sunrise a whole city watches globes, crosses and tubes fight in the sky for an hour.',
        story: 'Nuremberg, dawn, 14 April 1561. Around the rising Sun the sky fills with shapes: globes, crosses, long tube-like forms. To the people watching, they seem to be fighting each other. It goes on for about an hour. Then the shapes fall away in smoke. A printer named Hans Glaser puts it on a broadsheet, with a woodcut, and tells his readers it is a warning from God.',
        detail: 'The broadsheet survives. This is a printed account made at the time, for people who had been there.',
        hard: 'It is a contemporary printed source, not a later legend, and it describes an event seen by a city at once. What it cannot settle is what they were seeing: many researchers match the shapes to a sun-halo display.' },
      basel: { shape: 'short', headline: 'Five years after Nuremberg, black spheres race across the dawn over Basel.',
        story: 'Basel, the summer of 1566. The sunrises and sunsets have been strange all season. Then one dawn the sky is crossed by dark spheres, many of them, moving fast. Some turn red and fiery before they vanish. Samuel Coccius writes it up and prints it.',
        detail: 'Like Nuremberg’s, the account comes from a broadsheet, a trade that sold on wonders.' }
    },
    epilogue: { title: 'The Watch Continues', lines: ['Every generation has looked up.', 'They saw shields, ships, pearls, airships, saucers and lights in formation, and they wrote it down.', 'Some of it was Venus. Some of it was a hoax. Some of it still has no name.', 'What do you think they were looking at?'] }
  };
  for (const e of D.events) { const r = D.saga.rewrites[e.id]; if (r) e.saga = r; }
})();
