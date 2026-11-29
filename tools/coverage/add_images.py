# OPERATION BEEF UP — coverage log: add one licensed Commons image to Atlas cases that have none (never replaces an existing image).
# usage: python3 tools/coverage/add_images.py <commons search results json>
import json, re, sys
R = json.load(open(sys.argv[1]))
PICK = {  # case: (Commons file title, kind, caption) — captions describe the place or aircraft type only
 'ps-001': ('File:Phoenix Skyline from South Mountain at Night.2010.jpg', 'Location context', 'The Phoenix valley at night, seen from South Mountain.'),
 'ps-003': ('File:Kingman Arizona rockpile hill.jpg', 'Location context', 'Desert hills outside Kingman, Arizona.'),
 'ps-019': ('File:Tremonten 4156 (5-12-24) panorama.jpg', 'Location context', 'Tremonton, Utah, near where the 1952 film was shot.'),
 'ps-023': ("File:O'Hare International Airport Terminal 1 Gate C.jpg", 'Location context', "Concourse C of Terminal 1 at O'Hare International Airport."),
 'ps-024': ('File:Tinley Park, Ill..JPG', 'Location context', 'Tinley Park, Illinois.'),
 'ps-026': ('File:Plaza Fountain, Highland, Ill (85974).jpg', 'Location context', 'Highland, Illinois, on an old postcard: one of the towns along the route of the 2000 reports.'),
 'ps-028': ('File:San Luis Valley and lake, with the Sierra Blanca in the distance. Alamosa County, Colorado. - NARA - 517075.jpg', 'Location context', 'The San Luis Valley with the Sierra Blanca beyond, photographed by William Henry Jackson.'),
 'ps-029': ('File:2006-07-14-Denver Skyline Midnight.jpg', 'Location context', 'The Denver skyline at night.'),
 'ps-030': ('File:Leary City Hall.JPG', 'Location context', 'Leary, Georgia.'),
 'ps-038': ('File:Texas Tech University April 2022 09.jpg', 'Location context', 'The Texas Tech campus in Lubbock, where professors reported the 1951 lights.'),
 'ps-047': ('File:Moylan Town Hall, Marshall County, Minnesota-02.jpg', 'Location context', 'Rural Marshall County, Minnesota.'),
 'ps-048': ('File:C-27J Spartan lands at Hector International.jpg', 'Location context', 'Hector International Airport, Fargo, home of the North Dakota Air National Guard.'),
 'ps-052': ('File:Ravenna-Phoenix Block (OHPTC) - 9702203705.jpg', 'Location context', 'Ravenna, the seat of Portage County, Ohio.'),
 'ps-053': ('File:Bell UH-1H Iroquois at Fort Sam.JPG', 'Aircraft type', 'A Bell UH-1H Iroquois, the helicopter type the Army Reserve crew was flying.'),
 'ps-061': ('File:Lahaina, Maui 02.jpg', 'Location context', 'Lahaina, Maui.'),
 'ps-062': ('File:St. Rita Church - Nānākuli, Hawaii.jpg', 'Location context', 'Nānākuli, on the leeward coast of Oʻahu.'),
 'ps-071': ('File:Aerial view of Ellsworth Air Force Base.JPG', 'Location context', 'Ellsworth Air Force Base, South Dakota, whose radar tracked the 1953 light.'),
 'ps-073': ('File:West Palm Beach Aerial November 2014 photo Don Ramey Logan.jpg', 'Location context', 'West Palm Beach, Florida.'),
}
meta = {x['title']: x for v in R.values() for x in v if 'title' in x}
def clean(a): a = re.sub(r'<[^>]+>', '', a or '').strip(); a = re.sub(r'\s+', ' ', a); return (a.replace('Unknown authorUnknown author', 'Unknown author') or 'Unknown author')[:60]
html = open('index.html', encoding='utf-8').read()
i = html.index('const archive=') + 14; d = 0; j = i
while True:
    c = html[j]
    if c == '[': d += 1
    elif c == ']':
        d -= 1
        if not d: break
    j += 1
A = json.loads(html[i:j + 1]); n = 0
for r in A:
    if r['id'] not in PICK or 'image' in r: continue
    t, kind, cap = PICK[r['id']]; m = meta[t]
    assert re.match(r'^(Public domain|CC0|CC BY(-SA)? [0-9.]+)$', m['lic']), (t, m['lic'])
    full = m['thumb']; assert '/960px-' in full, full
    r['image'] = {'thumb': full.replace('/960px-', '/500px-'), 'full': full, 'page': m['page'], 'credit': clean(m['artist']) + ' · ' + m['lic'], 'kind': kind, 'caption': cap}
    n += 1
new = json.dumps(A, ensure_ascii=False, separators=(',', ':'))
html = html[:i] + new + html[j + 1:]
open('index.html', 'w', encoding='utf-8').write(html); print('images added', n)
