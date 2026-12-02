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
      stralsund: 'Back across the Atlantic. Over a church on the Baltic, ships hang in the air until evening.',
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
       Acts I, II and III are done; Acts IV and V still use the original wording until their rewrite ships. */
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
,
      joseon: { shape: 'deep', headline: 'On one day, officials in five Korean towns report the same thing: a washbasin in the sky.',
        story: 'Gangwon province, 22 September 1609. The sky is clear. In Ganseong, in Wonju, in Gangneung, in Chuncheon, in Yangyang, local officials see a bright object and reach for the same household word to describe it. It moves. It flashes. There is a noise like thunder. Each of them does what an official does, and files a report. The governor forwards them to the court.',
        detail: 'The reports are preserved in the court annals of King Gwanghaegun, entered at the time as state business.',
        hard: 'Five separate towns, one day, one description, written into an official record by people with no reason to coordinate. Astronomical records for the same day do describe a daylight fireball, which is the leading explanation.' },
      winthrop: { shape: 'deep', headline: 'Three men in a rowing boat watch a light for hours, then find themselves a mile upstream.',
        story: 'The Muddy River, near Boston, early 1639. James Everell and two companions are rowing when a great light appears. When it holds still it flares to about three yards square. When it moves it draws itself in, into a shape the governor’s journal compares to a pig, and darts back and forth toward Charlestown. This goes on for two or three hours. When it is over the men are a mile upstream, and none of them remembers rowing there.',
        detail: 'The account was written down by the colony’s governor, John Winthrop, in his journal entry of 1 March.' },
      stralsund: { shape: 'short', headline: 'Grey ships over a Baltic church. One is shaped like a plate, another domed like a hat.',
        story: 'Stralsund, 1665. Above St. Nicholas Church, by the sea, people see ships in the air: dark grey, some the colour of the rising Moon. They stay until evening. In some of the accounts the ships fight. The town reads it the way its century reads everything in the sky, as a message from God.',
        detail: 'The descriptions use two shapes that will return three hundred years later: a plate, and a dome like a hat.' },
      utsurobune: { shape: 'deep', headline: 'Fishermen find a round ship of wood, glass and iron. Inside is a woman who will not let go of a box.',
        story: 'The coast of Hitachi, 1803. Something round is drifting offshore, and fishermen bring it in. It is made of wood, glass and iron. Inside sits a young woman in clothes they have never seen, speaking a language none of them knows. She is holding a box, and she will not give it up. Nobody on the beach knows what the rules are for this. So they push the vessel back out to sea.',
        detail: 'The story appears in several Edo-period texts, which disagree with one another on the place and the details.' },
      bonilla: { shape: 'short', headline: 'An astronomer watching sunspots counts more than three hundred dark objects crossing the Sun, and photographs them.',
        story: 'Zacatecas Observatory, Mexico, 12 August 1883. José Bonilla is observing sunspots when things begin to cross the face of the Sun. Dark objects, one after another. He counts more than three hundred. He also does something no witness in this story has been able to do before: he takes photographs.',
        detail: 'For decades they were assumed to be high-flying geese. Astronomers have more recently suggested a comet breaking apart close to Earth.' },
      airship: { shape: 'deep', headline: 'A lighted craft crosses Sacramento. Within months, thousands of people from California to the Midwest say they have seen one.',
        story: 'Sacramento, November 1896. A crowd watches a lighted craft pass overhead. The newspapers print it, and then the reports do not stop. By spring they run from California to the Midwest, in the thousands. Some of the craft have searchlights. Some have propellers. Some land, and their crews stop to chat with farmers.',
        detail: 'Many of the stories were newspaper hoaxes, a common and accepted practice at the time. Sorting those from sincere reports is the whole difficulty.' },
      aurora: { shape: 'short', headline: 'A Texas newspaper reports that an airship hit a windmill, and that the town buried its pilot.',
        story: 'Aurora, Texas, April 1897, at the height of the airship craze. The Dallas Morning News runs an item from a local correspondent, S. E. Haydon. An airship has struck a windmill and exploded, he writes. Its small pilot, “not of this world”, has been given a burial in the town cemetery.',
        detail: 'Residents interviewed later said nothing had happened. The man who supposedly owned the windmill reportedly did not have one.' },
      minmin: { shape: 'short', headline: 'A light in the Australian outback that seems to follow people, known long before anyone gave it a name.',
        story: 'Outback Queensland. The light sits just above the horizon: fuzzy, disc-shaped, sometimes bright enough to throw shadows. It seems to come toward you. It seems to follow. Stories of it are part of Aboriginal cultures from before European colonisation. It got its English name in 1918, when a stockman reported it near the Min Min Hotel.',
        detail: 'A scientist, Jack Pettigrew, proposed an answer: a Fata Morgana mirage, bending distant light such as campfires over the horizon.' }
,
      battlela: { shape: 'deep', headline: 'Los Angeles fires more than 1,400 shells into its own sky. Nothing comes down.',
        story: 'Los Angeles, the night of 24 February 1942. Pearl Harbor was three months ago and the city is waiting for its turn. The sirens go. Searchlights swing up and lock onto something, and the anti-aircraft batteries open fire. They keep firing for about an hour. More than fourteen hundred shells. In the morning there are no bomb craters and no wreckage. No aircraft were shot down.',
        detail: 'Officials soon called it a false alarm brought on by war nerves, possibly set off by a weather balloon. The famous photograph was heavily retouched before it was published.' },
      foo: { shape: 'short', headline: 'Night-fighter crews report glowing balls of light that follow them and match every turn.',
        story: 'Over the Rhine, late 1944. The crews of the US 415th Night Fighter Squadron start coming back with the same report. Balls of light: orange, red, sometimes white. They take up position on an aircraft and stay there. The pilot turns, they turn. Then they are gone. The men need a name for them and borrow one from a cartoon. Foo fighters.',
        detail: 'These were trained aircrew flying combat missions. No explanation has ever been generally accepted.' },
      ghostrockets: { shape: 'deep', headline: 'Sweden counts about two thousand rocket-like objects in one summer. The air force drags a lake for one of them.',
        story: 'Sweden, 1946. The war has been over for a year. From May the reports come in, and they keep coming until December: rocket-shaped objects, fast lights, about two thousand in all. On 19 July, witnesses watch one fall into Lake Kölmjärv. The air force arrives and searches the lake for weeks.',
        detail: 'Nothing was found in the lake. Swedish authorities judged most of the reports to be meteors or misperceptions, and the feared Soviet rocket tests were never confirmed.' },
      arnold: { shape: 'deep', headline: 'A pilot describes how nine objects moved. A newspaper turns his comparison into a name.',
        story: 'Near Mount Rainier, 24 June 1947. Kenneth Arnold, a private pilot, sees nine bright objects flying in a chain, at what he estimates is a tremendous speed. Back on the ground he tries to explain the way they moved. Like a saucer, he says, if you skipped it across water. He is describing motion. The press hears a shape. Within days the whole country has a new phrase.',
        detail: 'Arnold was describing how the objects moved. The press turned it into what they were.',
        hard: 'An experienced pilot, a clear day, a count, and a report made at once. Project Blue Book later listed it as a mirage; others have suggested pelicans or meteor fragments.' },
      roswell: { shape: 'deep', headline: 'An Army air base announces it has recovered a “flying disc”. The next day it takes it back.',
        story: 'New Mexico, July 1947, two weeks after Arnold. A ranch foreman named Mac Brazel finds debris scattered on the land: foil, rubber, tape, sticks. He reports it. Roswell Army Air Field then puts out a statement that it has recovered a flying disc. One day later the Army corrects itself. It was a weather balloon. The stories about bodies do not appear for another thirty years.',
        detail: 'In 1994 and 1997 the Air Force identified the debris as Project Mogul, a classified balloon train built to listen for Soviet nuclear tests. The first explanation had been a cover story for a real secret.' },
      dc1952: { shape: 'deep', headline: 'Unknown targets cross the capital on radar, two weekends running. Jets go up. The targets vanish when they arrive.',
        story: 'Washington, D.C., July 1952. On the night of the 19th, radar operators at National Airport pick up targets where nothing should be. Andrews Air Force Base has them too. Pilots and people on the ground report lights. Fighters are scrambled, and when they get there the targets are gone. The next weekend it happens again.',
        detail: 'The Air Force called its largest press conference since the war to explain it: temperature inversions bending the radar beams.',
        hard: 'Two separate radar sites, airline pilots and ground witnesses, on two different weekends, over the most watched airspace in the country. Some radar experts accepted the inversion explanation. Others still dispute it.' },
      florence: { shape: 'deep', headline: 'A football match stops because ten thousand people are looking up.',
        story: 'Florence, 27 October 1954. Fiorentina’s reserves are playing when a group of fast-moving objects arrives over the stadium and, by the witnesses’ accounts, stops. The crowd, about ten thousand people, goes quiet. They describe the objects as cigar-shaped. A few minutes later something starts to fall on the stands: a silvery glitter.',
        detail: 'The likeliest explanation offered is spider silk. Mass-migrating spiders drift on shining strands that fall as what is known as “angel hair”.' },
      levelland: { shape: 'deep', headline: 'One town, one night: drivers say their engines died while a glowing egg sat near the road.',
        story: 'Levelland, Texas, the night of 2 November 1957. The police switchboard starts taking calls from motorists. A glowing, egg-shaped object, close to the road. Several of the callers add the same detail: the engine cut out and the headlights went dark, and both came back when the thing left. The sheriff goes out to look. So does the fire marshal. They see lights too.',
        detail: 'Project Blue Book put it down to ball lightning or an electrical storm.',
        hard: 'Separate drivers, calling in over a few hours, describing the same object and the same engine failure, with two officials as additional witnesses.' },
      hill: { shape: 'deep', headline: 'A couple gets home two hours late and cannot say why.',
        story: 'The White Mountains of New Hampshire, the night of 19 September 1961. Betty and Barney Hill are driving home when a light begins to follow the car. That much they remember. They also know what time they arrived, and it is about two hours later than it should be. Three years on, under hypnosis, each of them describes the missing part: being taken aboard a craft and examined.',
        detail: 'The abduction account came out under hypnosis in 1964, a method that can create false memories. What they reported at the time was a light, and the lost hours.' },
      socorro: { shape: 'deep', headline: 'A policeman breaks off a chase, finds an egg-shaped craft in a gully, and investigators find the burn marks.',
        story: 'Socorro, New Mexico, 24 April 1964. Patrolman Lonnie Zamora is chasing a speeder when he sees a flame and turns off toward it. In a gully he finds a white, egg-shaped object standing on legs, and beside it two small figures in white. Then it lifts off with a roar and is gone. When the investigators arrive there is something for them to look at: burn marks, and impressions pressed into the ground.',
        detail: 'Project Blue Book, the Air Force’s own investigation, listed the case as unidentified.',
        hard: 'A police officer on duty, and physical traces at the spot he named. A student hoax and a test vehicle have both been suggested. Neither has been confirmed.' }
,
      deception: { shape: 'deep', headline: 'In the Antarctic winter, three nations’ bases watch the same object. One navy says its instruments reacted.',
        story: 'Deception Island, 3 July 1965. It is the middle of the polar winter. At the Argentine base, the Chilean base and the British base, people are looking at the same thing: a lens-shaped object that shifts from yellowish red to green to orange. They watch it for about twenty minutes. Afterwards the Argentine Navy says the object disturbed the magnetic instruments at its station.',
        detail: 'Two governments, Argentina and Chile, issued official statements about it.',
        hard: 'Witnesses from three countries at separate bases, plus a reported instrument effect. Against that: no photograph or instrument record has ever been published in a form that settles it, and auroras are common there.' },
      exeter: { shape: 'deep', headline: 'A teenager runs into a police station. Two officers go back with him, and it comes over the trees.',
        story: 'Exeter, New Hampshire, 3 September 1965. Norman Muscarello, eighteen, comes running into the police station. Something silent, with pulsing red lights, has just swooped over him on the road. Two officers go back with him. Then the lights rise over the trees and pass over all three of them.',
        detail: 'The officers rejected the official explanations offered at the time.' },
      westall: { shape: 'deep', headline: 'A school empties to watch a grey disc come down in a paddock and leave again.',
        story: 'Westall, Melbourne, 6 April 1966. Students and teachers at the Westall schools see a grey, saucer-shaped object in the sky. It descends into a paddock nearby. Then it rises and goes. Several of the witnesses add that light aircraft seemed to be circling it. It is one of the largest mass sightings Australia has recorded.',
        detail: 'A leading explanation is a stray research balloon from a radiation-monitoring programme then flying out of Mildura. Nothing has been proven either way.' },
      leadmasks: { shape: 'deep', headline: 'Two men are found dead on a hill in suits, raincoats and masks made of lead.',
        story: 'Morro do Vintém, above Niterói, August 1966. Two electronics technicians are found lying on the hillside. Each is wearing a suit, a waterproof coat, and an eye mask cut from lead. Beside them is a notebook. It holds a set of instructions: take the capsules, then wait for the signal.',
        detail: 'The cause of death was never determined.' },
      tully: { shape: 'short', headline: 'A farmer sees a saucer lift off a swamp. Where it was, the reeds are pressed flat in a circle.',
        story: 'Tully, Queensland, 19 January 1966. A farmer reports a large saucer-shaped object over the swamp. When he goes to where he saw it, there is a patch of reeds flattened down. The newspapers call it a nest.',
        detail: 'The flattened reeds were the only trace, and no investigation on record linked them to a craft.' },
      malmstrom: { shape: 'deep', headline: 'Ten nuclear missiles drop off alert at once. Decades later, an officer says the guards had seen something overhead.',
        story: 'Malmstrom Air Force Base, Montana, the morning of 16 March 1967. All ten Minuteman missiles of Echo Flight go off alert, almost at the same moment. That part is on paper. In the 1990s a former officer, Robert Salas, adds another: guards had reported a red glowing object over a site when the missiles failed.',
        detail: 'An Air Force record confirms the shutdown of all ten missiles. The shutdown is documented. The object is not.' },
      shag: { shape: 'deep', headline: 'A row of lights goes into the sea. Police and fishermen reach the spot and find yellow foam.',
        story: 'Shag Harbour, Nova Scotia, the night of 4 October 1967. Residents watch a row of lights come down toward the water. So do the police. Fishermen and RCMP officers go out to the spot. There is no wreckage. There is a patch of strange yellowish foam. The Royal Canadian Navy searches the seabed.',
        detail: 'No aircraft was missing, and the navy found nothing on the bottom.',
        hard: 'Civilians, police and fishermen all responded to the same event as a real crash, and a navy search followed. A meteor, flares and a misidentified ship have each been suggested. None fits every account.' },
      cussac: { shape: 'short', headline: 'Two children minding cattle see four small dark figures beside a sphere.',
        story: 'Cussac, France, 29 August 1967. A boy of thirteen and his sister, nine, are out with the family’s cattle. Beyond a hedge they see four small dark figures standing near a spherical object. The figures go to the sphere. It rises, glows intensely, and leaves with a whistling sound. The children run home.',
        detail: 'Later researchers noted details that changed between tellings. The case was never settled.' },
      pokhara: { shape: 'short', headline: 'Something breaks up over Nepal with a noise like thunder, and a metal disc is reported in a crater.',
        story: 'The Kaski region of Nepal, 25 March 1968. Residents see a blazing, flashing object come apart in the sky, and hear it. Afterwards a metallic, disc-shaped object is reported found in a crater near Pokhara. Part of a similar object is reported somewhere else.',
        detail: 'The descriptions fit falling space debris.' },
      pori: { shape: 'short', headline: 'A controller sends a pilot to look at seven “balloons”. They accelerate away from him.',
        story: 'Pori Airport, Finland, 12 April 1969. A training flight is in progress when the flight controller notices seven objects floating above the field. Balloons, he assumes, and he sends a pilot over to check. The pilot gets close enough to describe them: ball-shaped, or disc-shaped. Then they leave, at great speed.',
        detail: 'The Finnish Air Force itself suggested foreign reconnaissance aircraft. Nothing was identified.' }
    },
    epilogue: { title: 'The Watch Continues', lines: ['Every generation has looked up.', 'They saw shields, ships, pearls, airships, saucers and lights in formation, and they wrote it down.', 'Some of it was Venus. Some of it was a hoax. Some of it still has no name.', 'What do you think they were looking at?'] }
  };
  for (const e of D.events) { const r = D.saga.rewrites[e.id]; if (r) e.saga = r; }
})();
