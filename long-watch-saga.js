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
    epilogue: { title: 'The Watch Continues', lines: ['Every generation has looked up.', 'They saw shields, ships, pearls, airships, saucers and lights in formation, and they wrote it down.', 'Some of it was Venus. Some of it was a hoax. Some of it still has no name.', 'What do you think they were looking at?'] }
  };
})();
