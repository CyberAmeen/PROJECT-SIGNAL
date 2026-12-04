#!/usr/bin/env python3
"""PROJECT SIGNAL share cards (ART DIRECTOR). Renders tools/art/share.html at 1200x630 with headless Chrome and
writes share/<name>.jpg plus the static share pages s/<name>/index.html (Open Graph tags + a redirect into the app).
Run from the repo root:  python3 tools/art/share.py     Needs: playwright (Python), Google Chrome, Pillow."""
import os, json, html, urllib.parse, io, sys
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = 'https://cyberameen.github.io/PROJECT-SIGNAL/'
DECKS = {  # name: (query, hash, title, description)
 'hub': ('deck=hub', '', 'Project Signal — the unknown awaits', 'UFO and UAP intelligence, an atlas of encounters, ten thousand years of sightings and the real declassified files.'),
 'first-contact': ('deck=fc', '#first-contact', 'First Contact — cadet training · Project Signal', 'New to all this? Eight short missions, and every claim comes with its receipt.'),
 'intel': ('deck=intel', '#intel', 'Intel Deck · Project Signal', 'Today’s UAP coverage, grouped by story and labelled by who published it.'),
 'atlas': ('deck=atlas', '#atlas', 'Encounter Atlas · Project Signal', 'Sourced cases on the map: the United States hub by hub, and the whole globe.'),
 'long-watch': ('deck=watch', '#long-watch', 'The Long Watch · Project Signal', 'What people said they saw in the sky, from carved rock to declassified files.'),
 'vault': ('deck=vault', '#vault', 'The Vault · Project Signal', 'Real government records, page by page, with the key passages marked.'),
 'people': ('deck=poi', '#people', 'Persons of Interest · Project Signal', 'The people at the centre of the UFO story: what they claim, what is verified, and what critics say.'),
 'other-earths': ('deck=oe', '#other-earths', 'Other Earths · Project Signal', 'Ten real rocky worlds in habitable zones, drawn from NASA’s exoplanet archive.'),
}
def planet_palette(w):
    """Per-planet colours from the data: the planet by its equilibrium temperature, the star's glow by its temperature.
    These are artistic choices keyed to real numbers; every card stays tagged ARTISTIC VISUALIZATION."""
    t = w.get('Teq') or 240; k = w.get('teff') or 3300
    p = ('#eef7ff', '#86b9ec', '#2a3f86') if t < 230 else ('#c9fff4', '#3fc9b8', '#3d2e8f') if t < 255 else ('#ffe9c4', '#d99a52', '#6e2c40')
    s = ('#ffb49a', '#ff5a3a') if k < 3000 else ('#ffd6c4', '#ff8f6a') if k < 3600 else ('#fff0cc', '#ffc070')
    return {'p1': p[0], 'p2': p[1], 'p3': p[2], 's1': s[0], 's2': s[1]}
def items():
    """Per-item cards. Planets now; cases, Vault files and Long Watch entries use the same template (see PROGRESS.md)."""
    out = {}
    src = open(os.path.join(ROOT, 'other-earths-data.js'), encoding='utf-8').read()
    data = json.loads(src[src.index('window.OEData=') + len('window.OEData='):].rstrip().rstrip(';'))
    for i, w in enumerate(data['worlds']):
        q = urllib.parse.urlencode({'deck': 'oe', 'label': f'Other Earths · {i + 1:02d} / {len(data["worlds"])}', 'title': w['name'], 'line': w['hook'],
                                    'badge': f'{w["ly"]:.1f} light-years · found {w["disc"]["year"]}', 'tag': 'ARTISTIC VISUALIZATION', 'seed': 100 + i, **planet_palette(w)})
        out['other-earths/' + w['id']] = (q, '#other-earths/' + w['id'], f'{w["name"]} · Other Earths · Project Signal', w['hook'])
    # Vault files, Long Watch entries (via node, since the data files are browser scripts) and Atlas cases
    import subprocess, re
    js = "global.window={};require('./vault-data.js');require('./long-watch-data.js');require('./long-watch-visuals.js');require('./long-watch-more.js');require('./long-watch-visuals-2.js');console.log(JSON.stringify({v:window.PSVaultData.docs.map(d=>({id:d.id,t:d.t,year:d.year,agency:d.agency,status:d.status,short:d.short})),w:window.LW_DATA.events.map(e=>({id:e.id,title:e.title,date:e.date,hook:e.hook,badge:e.badge,place:e.place,img:((window.LW_VISUALS[e.id]||[])[0]||{}).key||'',real:!!((window.LW_VISUALS[e.id]||[])[0]||{}).real})),b:Object.fromEntries(Object.entries(window.LW_DATA.badges).map(([k,v])=>[k,v.label]))}))"
    d = json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    VS = {'record': 'Official record', 'explained': 'Explained', 'unresolved': 'Unresolved', 'contested': 'Contested', 'claim': 'Unverified claim'}
    clip = lambda s, n: s if len(s) <= n else s[:n - 1].rsplit(' ', 1)[0] + '…'
    for i, v in enumerate(d['v']):
        agency = re.split(r' — | \(| with ', v['agency'])[0]
        q = urllib.parse.urlencode({'deck': 'vault', 'label': f'Vault Deck · {clip(agency, 22)} · {v["year"]}', 'title': clip(v['t'], 58), 'line': clip(v['short'], 150), 'badge': VS.get(v['status'], 'Official record'), 'seed': 300 + i})
        out['vault/' + v['id']] = (q, '#vault/' + v['id'], f'{clip(v["t"], 70)} · The Vault · Project Signal', v['short'])
    for i, e in enumerate(d['w']):
        q = urllib.parse.urlencode({'deck': 'watch', 'label': f'Watch Deck · {clip(e["date"], 26)}', 'title': clip(e['title'], 52), 'line': clip(e['hook'], 150), 'badge': d['b'].get(e['badge'], ''), 'seed': 500 + i, **({'img': '../../lw/img/' + e['img'] + '-640.webp', 'tag': 'PERIOD IMAGE OR PHOTOGRAPH' if e.get('real') else "ARTIST'S RENDERING"} if e.get('img') else {})})
        out['long-watch/' + e['id']] = (q, '#long-watch/' + e['id'], f'{e["title"]} · The Long Watch · Project Signal', e['hook'])
    h = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read(); a0 = h.index('const archive=['); a1 = h.index('];', a0)
    for i, c in enumerate(json.loads(h[a0 + len('const archive='):a1 + 1])):
        q = urllib.parse.urlencode({'deck': 'atlas', 'label': f'Atlas Deck · {c["date"]} · {clip(c["place"], 22)}', 'title': clip(c['title'], 52), 'line': clip(c['summary'], 150), 'badge': clip(c['status'].split(' · ')[-1], 34), 'seed': 700 + i})
        out['atlas/' + c['id']] = (q, '#atlas/' + c['id'], f'{c["title"]} · Encounter Atlas · Project Signal', clip(c['summary'], 200))
    # Persons of Interest: a dossier card per person (an insignia with initials; never a portrait)
    pjs = "global.window={};require('./people-data.js');require('./people-registry.js');console.log(JSON.stringify({p:window.PSPeopleData,r:window.PSPeopleReg}))"
    pd = json.loads(subprocess.run(['node', '-e', pjs], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    ini = {x['s']: x['i'] for x in pd['r']['people']}
    for i, pp in enumerate(pd['p']['people']):
        q = urllib.parse.urlencode({'deck': 'poi', 'label': f'Persons of Interest · {pd["p"]["cats"][pp["cat"]]}', 'title': clip(pp['name'], 40), 'line': clip(pp['line'], 150),
                                    'badge': pd['p']['badges'][pp['badge']][0], 'mono': ini[pp['slug']], 'seed': 900 + i})
        out['people/' + pp['slug']] = (q, '#people/' + pp['slug'], f'{pp["name"]} · Persons of Interest · Project Signal', pp['line'])
    q = urllib.parse.urlencode({'deck': 'vault', 'label': 'Daily Decrypt', 'title': 'Recover the redacted word', 'line': 'One real document a day, one blacked-out word, six guesses.', 'badge': 'A new file every day', 'seed': 42})
    out['decrypt'] = (q, '', 'Daily Decrypt · Project Signal', 'One real document a day, one blacked-out word, six guesses.')
    return out
PAGE = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t}</title><meta name="description" content="{d}"><link rel="canonical" href="{u}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Project Signal"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}">
<meta property="og:url" content="{u}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{t}"><meta name="twitter:description" content="{d}"><meta name="twitter:image" content="{img}">
<meta http-equiv="refresh" content="0;url={go}"><script>location.replace({gojs})</script>
<style>body{{margin:0;background:#02060f;color:#eef5ff;font:16px system-ui;display:grid;place-items:center;min-height:100vh}}a{{color:#78e8ff}}</style></head>
<body><p>Opening <a href="{go}">Project Signal</a>…</p></body></html>
'''
def main():
    cards = dict(DECKS); cards.update(items())
    only = set(sys.argv[1:])
    os.makedirs(os.path.join(ROOT, 'share'), exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
        pg = b.new_page(viewport={'width': 1200, 'height': 630})
        for name, (q, hsh, title, desc) in cards.items():
            if only and name not in only: continue
            pg.goto('file://' + os.path.join(ROOT, 'tools', 'art', 'share.html') + '?' + q); pg.wait_for_timeout(350)
            img = os.path.join(ROOT, 'share', name.replace('/', '--') + '.jpg')
            Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(img, quality=86, optimize=True, progressive=True)
            if name != 'hub':
                d = os.path.join(ROOT, 's', name); os.makedirs(d, exist_ok=True)
                up = '../' * (name.count('/') + 2)
                e = html.escape
                open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(PAGE.format(t=e(title), d=e(desc), u=SITE + 's/' + name + '/', img=SITE + 'share/' + name.replace('/', '--') + '.jpg', go=e(up + hsh), gojs=json.dumps(up + hsh)))
            print(name, os.path.getsize(img) // 1024, 'KB')
        b.close()
if __name__ == '__main__': main()
