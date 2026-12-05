// Batch 13: two Belize records asked for by the owner on 2026-12-05. Every URL below was opened and read that day.
import { writeBatch, report, ST, src, art, rec } from './lib.mjs';
const { CE } = ST, AMS = 'americas', RE = 'Reported event';

const recs = [
  rec('w-belize-atlantis-2001', 2001, '24 July 2001', 'The streak that jammed every phone line in Belize', 'Countrywide, seen from Belmopan to the coast', 'Belize', 'BZ', AMS, 17.25, -88.77, RE, CE, ['mass', 'official'],
    'Sometime after nine on a Tuesday night, something fast crossed the sky over Belize, dragging a plume of white smoke behind it. Then came what one newsroom called "a massive thunder clap". Within minutes the switchboards at police stations and media houses all over the country lit up, and the guesses on the lines ran from a meteor shower to an alien invasion. The answer came when the newsroom checked CNN: it was the space shuttle Atlantis, five astronauts aboard, coming home from the space station to only the eighteenth night landing in shuttle history.',
    'Atlantis touched down at the Kennedy Space Center at 11.38 that night, Florida time, and a shuttle re-entry fully accounts for the streak, the smoke trail and the boom.',
    [src('Channel 5 Belize (Great Belize Television), 25 July 2001: report on the object seen across the country', 'https://archive.channel5belize.com/?p=18762'),
     src('Spaceflight Now, 24 July 2001: Atlantis returns to a night landing at Kennedy Space Center', 'https://spaceflightnow.com/station/stage7a/010724land')],
    art('Night over a low Belizean town with palms and lamplit roofs, people in the street looking up at a bright white streak with a long pale smoke trail crossing the whole sky.', ['NASA photographs of the STS-104 night landing are public domain, but none shows the view from Belize, so a labelled rendering is used'])),

  rec('w-belize-endeavour-2010', 2010, '21 February 2010', 'The night Belize thought it was under attack', 'Belize City and the whole coast', 'Belize', 'BZ', AMS, 17.50, -88.20, RE, CE, ['mass', 'official'],
    'A few minutes after nine on a Sunday night a double boom rolled over Belize from Corozal to Punta Gorda. Windows rattled and houses shook on Ambergris Caye. In Belize City people took it for a grenade or a bomb, and one man said his son was sure Guatemala was invading. Those outdoors saw a trail of fire heading north; some thought a plane was burning, others that two had collided. "I just saw the sky lit up like a fluorescent," a witness told News 5. It was the shuttle Endeavour, about sixteen miles up, gliding home to Florida. By the time the sound arrived it was already over Cozumel.',
    'A civil aviation officer who tracked the flight said nothing fell from the shuttle, and that the glow was its heat shield and the noise a sonic boom.',
    [src('Channel 5 Belize, 22 February 2010: street interviews after the boom', 'https://archive.channel5belize.com/?p=28624'),
     src('Channel 5 Belize, 22 February 2010: Department of Civil Aviation explains the sonic boom', 'https://archive.channel5belize.com/?p=28619'),
     src('Channel 7 Belize report, 22 February 2010, as reproduced on the Ambergris Caye forum', 'https://ambergriscaye.com/forum/ubbthreads.php/topics/368325/2.html'),
     src('Ambergris Today, 22 February 2010: Sonic boom shakes Belize', 'https://ambergristoday.blogspot.com/2010/02/sonic-boom-shakes-belize.html'),
     src('NASA news release, 21 February 2010: Space shuttle Endeavour crew returns to Earth', 'https://www.nasa.gov/news-release/space-shuttle-endeavour-crew-returns-to-earth-after-delivering-the-last-major-u-s-portion-of-the-international-space-station')],
    art('A Caribbean waterfront at night with palms, moored boats and lamplit houses, small figures on the sea wall looking up at a trail of orange fire heading north over the sea.', ['NASA photographs of the STS-130 night landing are public domain, but none shows the view from Belize, so a labelled rendering is used'])),
];

const out = writeBatch(13, 'belize', 'Belize', 'Owner request, 2026-12-05. Every source URL was opened and read that day. Images are original renderings.', recs);
report(13, 'belize', 'Belize', out, 'Two documented nights when a returning space shuttle was taken for something else over Belize. Both are explained cases.');
