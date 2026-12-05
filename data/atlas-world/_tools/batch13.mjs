// Batch 13: Belize records asked for by the owner on 2026-12-05 (unexplained cases and one tagged legend).
// Every URL below was opened and read that day. The two shuttle re-entry records first drafted are kept, unused, in _tools/shelved/.
import { writeBatch, report, ST, src, art, rec } from './lib.mjs';
const { A, ED } = ST, AMS = 'americas', RE = 'Reported event', HT = 'Historical testimony', CL = 'Close encounter';

const recs = [
  rec('w-xunantunich-stone-woman', 1892, 'Told since 1892', 'The Stone Woman of Xunantunich', 'Xunantunich, Cayo District', 'Belize', 'BZ', AMS, 17.089, -89.141, HT, A, ['beings'],
    'A Maya ruin in western Belize is named after a ghost. Xunantunich means "Stone Woman" or "Maiden of the Rock", a modern name for a Maya city whose own name is lost. The story has been told since 1892. A woman dressed entirely in white, with fire-red glowing eyes, appears before El Castillo, the 130-foot pyramid on its ridge above the Mopan River. She climbs the stone stairs and vanishes into a wall. In another telling she beckoned hunters toward a cave and was gone before they reached it, and the crowd one man fetched from the village found only the cave mouth.',
    'This is a legend: no witness is named, the versions disagree, and the 1892 date circulates without a traceable first source.',
    [src('History Hit: Xunantunich, history and facts', 'https://www.historyhit.com/locations/xunantunich/'),
     src('Ancient Origins: The ancient Maya apparition who showed the way to Xunantunich', 'https://www.ancient-origins.net/ancient-places-americas/xunantunich-0012218'),
     src('Wikipedia: Xunantunich (the legend passage is marked as needing a citation)', 'https://en.wikipedia.org/wiki/Xunantunich')],
    art('A stepped Maya pyramid on a jungle ridge at night under a thin moon, and near the top of its stairway a small pale figure in white with two faint red points for eyes.', ['Photographs of El Castillo exist on Wikimedia Commons; licence to confirm in the image pass. The figure is legend, so the rendering is used'])),

  rec('w-british-honduras-1962', 1962, '8 July 1962', 'The letter that reached Strategic Air Command', 'British Honduras, now Belize', 'Belize', 'BZ', AMS, 17.58, -87.94, RE, ED, ['orb', 'official', 'military'],
    'At dusk on 8 July 1962, about half past seven, someone in British Honduras stood watching the sky with their mother, father and brother. A brilliant object was moving in the south-west. The witness stepped away, came back, and found it still in about the same place. Then it reversed, crossed directly overhead, sank toward the north-east, hovered low in the sky and slowly faded out. The witness wrote to the United States Air Force to ask what it was. The letter reached the headquarters of Strategic Air Command, which passed it up to Washington with the note: "Correspondent has not been advised of this referral."',
    'Air Force analysts weighed a satellite, could not confirm one, and closed the card as "insufficient data for evaluation"; this record rests on a single scanned file whose handwriting is only partly legible.',
    [src('Project 10073 record card and Strategic Air Command covering letter, British Honduras, 8 July 1962 (scan)', 'https://www.ufoscans.com/raw/1962/1962-07-8678995-BritishHonduras-CentralAmerica.pdf'),
     src('UFOscans index page for the same file, with transcribed card entries and a machine-written summary', 'https://www.ufoscans.com/1962-07-8678995-britishhonduras-centralamerica/')],
    art('Dusk on a Caribbean shore in 1962, four figures in silhouette beside a wooden house and palms, and one brilliant point of light hanging low over the sea to the north-east.', ['The record card scan is a U.S. government document and may be usable as a real image once legibility and source are checked'])),

  rec('w-orange-walk-2014', 2014, '11 March 2014', 'The green light that waited over the street lamp', 'Orange Walk Town', 'Belize', 'BZ', AMS, 18.081, -88.563, CL, A, ['orb'],
    'Close to midnight two brothers sat outside their home on the edge of Orange Walk Town, leaning against a wooden shed. There was no wind, no traffic, nobody about. The younger one pointed. About 150 feet away, just above a street lamp, a solid thing the size of a basketball carried a bright green light no bigger than a golf ball. It was flat on top and cone-shaped beneath, and it made no sound. For fifteen minutes it drifted over the treetops, trembling and zigzagging, and hung for minutes at rooftop height before sliding west over the bush. "It moved slowly as patiently waiting for something," the older brother wrote.',
    'The only evidence is the brothers\' own report to a volunteer UFO network, with no photograph, and a small drone carrying a green light is one possibility nobody could rule out.',
    [src('Open Minds, Roger Marsh, 16 April 2015: Brothers wonder why UFO is interested in Belize farming town (MUFON case 64587)', 'https://openminds.tv/belize-brothers-wonder-why-ufo-are-interested-in-thieir-farming-town/'),
     src('UFO Hunters database entry: Orange Walk, 11 March 2014', 'https://www.ufo-hunters.com/sightings/search/552acde4ee28c4778c9df014/UFO%20Sighting%20in%20Orange%20Walk,%20Orange%20Walk%20(Belize)%20on%20Tuesday%2011%20March%202014')],
    art('A quiet unpaved street at the edge of a small Belizean town at midnight, one street lamp, and just above it a small dark cone-bottomed object with a vivid green point of light, two seated figures in silhouette by a shed.', null)),
];

const out = writeBatch(13, 'belize', 'Belize', 'Owner request, 2026-12-05. Every source URL was opened and read that day. Images are original renderings.', recs);
report(13, 'belize', 'Belize', out, 'One legend (tagged myth), one 1962 Air Force file closed as insufficient data, and one 2014 witness report. Held for owner review before merging.');
