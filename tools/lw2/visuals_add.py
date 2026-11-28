# OPERATION BEEF UP — adds the 20 new Long Watch entries' visuals (real Commons images, licence as stated) without
# rebuilding the existing ones. Same encoder as tools/lw-art/visuals.py. Usage: python3 tools/lw2/visuals_add.py <raw dir>
import sys, os, json, io, base64, re
from PIL import Image
RAW = sys.argv[1]; SITE = '.'; OUT = 'lw/img'
meta = json.load(open(f'{RAW}/meta.json'))
def R(x, y, t): return {'x': x, 'y': y, 'text': t}
REAL = {
 'clonmacnoise': ('Location context', "St Ciarán's Cathedral at Clonmacnoise, where later tellings set the snagged anchor.", [R(.5, .5, 'The monastery where the legend came to rest')]),
 'stralsund': ('Period illustration', 'A period illustration of the flying ships reported over Stralsund in 1665.', [R(.5, .35, 'Ships in the sky, as the century pictured them')]),
 'bonilla': ('Location context', 'Cerro de la Bufa over Zacatecas, the city of the observatory where Bonilla worked.', [R(.5, .45, 'Zacatecas, home of the observatory')]),
 'bonilla_photo': ('The photograph', "One of José Bonilla's 1883 photographs of an object crossing the Sun.", [R(.5, .5, 'A dark shape against the solar disc')]),
 'minmin': ('Location context', 'The Min Min light sign at Boulia, outback Queensland.', [R(.5, .45, 'Boulia, in the heart of Min Min country')]),
 'fortbeaufort': ('Location context', 'The Martello tower at Fort Beaufort, Eastern Cape.', [R(.5, .5, 'Fort Beaufort, near the farm where shots were fired')]),
 'florence': ('Location context', 'The pitch of the Stadio Artemio Franchi, Florence.', [R(.5, .4, 'The stadium where 10,000 people looked up')]),
 'leadmasks': ('Location context', 'Niterói, across the bay from Rio de Janeiro.', [R(.5, .5, 'Niterói, where the two men were found')]),
 'tully': ('Location context', 'Tully, Queensland, with Mount Tyson behind the town.', [R(.5, .4, 'Tully and the country of the "saucer nest"')]),
 'pori': ('Location context', 'Pori Airport, Finland.', [R(.5, .5, 'The airfield over which the seven "balloons" hung')]),
 'cussac': ('Location context', 'The church at Cussac, Cantal.', [R(.5, .5, 'Cussac, where two children tended cattle in 1967')]),
 'pokhara': ('Location context', 'The Pokhara valley, Nepal.', [R(.5, .55, 'The valley where the object came down')]),
 'berwyn': ('Location context', 'The south side of the Berwyn ridge, Wales.', [R(.5, .4, 'The mountains of the 1974 "crash"')]),
 'canary': ('Location context', 'The coast near Cofete, Fuerteventura, Canary Islands.', [R(.5, .4, 'The islands where hundreds watched for forty minutes')]),
 'emilcin': ('The memorial', 'The UFO memorial at Emilcin, erected in 2005.', [R(.5, .4, 'Poland\'s monument to the 1978 encounter')]),
 'manises': ('Location context', 'The terminal of Valencia (Manises) Airport.', [R(.5, .5, 'The airport where the airliner diverted')]),
 'taylor': ('Location context', 'Dechmont and the M8 near Livingston, West Lothian.', [R(.5, .5, 'Dechmont, near the woods of the encounter')]),
 'brazil1986': ('Location context', 'São José dos Campos airport, Brazil.', [R(.5, .5, 'The airport where the controller first saw the lights')]),
 'hangzhou': ('Location context', 'Hangzhou Xiaoshan International Airport.', [R(.5, .5, 'The airport closed by the sighting')]),
 'naga': ('The phenomenon', 'A Naga fireball rising over the Mekong, photographed at the festival.', [R(.5, .4, 'One of the glowing balls said to rise from the river')]),
 'yukon': ('Location context', 'The Yukon River near Whitehorse — Yukon country.', [R(.5, .5, 'The territory over which the object was shot down')]),
}
PLAN = {k: [k] for k in REAL if k != 'bonilla_photo'}; PLAN['bonilla'] = ['bonilla_photo', 'bonilla']
def enc(img, base):
    w0, h0 = img.size; out = {}
    for w in (640, 1280):
        if w > w0 and w != 640: continue
        ww = min(w, w0); im = img.resize((ww, round(h0 * ww / w0)), Image.LANCZOS) if ww != w0 else img
        im.save(f'{OUT}/{base}-{w}.avif', 'AVIF', quality=58, speed=6, subsampling='4:2:0'); im.save(f'{OUT}/{base}-{w}.webp', 'WEBP', quality=80, method=5)
        out[w] = ww
    t = img.resize((24, max(1, round(h0 * 24 / w0))), Image.LANCZOS); b = io.BytesIO(); t.save(b, 'WEBP', quality=40)
    return {'w': w0, 'h': h0, 'sizes': sorted(out), 'lqip': 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()}
def load(path):
    im = Image.open(path).convert('RGB'); im.info.pop('icc_profile', None)
    if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    return im
raws = {os.path.splitext(f)[0]: f for f in os.listdir(RAW) if f != 'meta.json'}
src = open(f'{SITE}/long-watch-visuals.js', encoding='utf-8').read()
m = re.search(r'window\.LW_VISUALS=(\{.*\});?\s*$', src, re.S); V = json.loads(m.group(1).rstrip(';'))
for ev, items in PLAN.items():
    out = []
    for it in items:
        mm = meta[it]; kind, cap, hs = REAL[it]; info = enc(load(f'{RAW}/{raws[it]}'), it)
        artist = (mm['artist'] or 'Unknown author').replace('Unknown authorUnknown author', 'Unknown author')
        artist = re.sub(r'This file was uploaded.*', '', artist).strip() or 'Unknown author'
        out.append({'key': it, 'real': True, 'kind': kind, 'caption': cap, 'credit': artist[:80], 'license': mm['license'] or 'Public domain', 'licenseUrl': mm.get('licenseUrl') or None, 'page': mm['page'], 'hotspots': hs, **info})
    V[ev] = out
js = src[:m.start()] + 'window.LW_VISUALS=' + json.dumps(V, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(f'{SITE}/long-watch-visuals.js', 'w', encoding='utf-8').write(js)
print(len(V), 'entries with visuals')
