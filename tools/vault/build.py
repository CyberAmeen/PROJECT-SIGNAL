import sys, json, os, re; sys.path.insert(0, '.')
from vtools import *; import vtools, spec; _cache = vtools._cache
from PIL import Image
P = '/home/claude/project-signal'; OUT = P + '/vault'
IDX = {x['id']: x for x in json.load(open('/home/claude/hk-src/docs/index.json'))}
C2 = {}
for f in ['/home/claude/vsrc2/commons.json', '/home/claude/vsrc3/commons.json']:
  for c in json.load(open(f)):
    if c.get('url'): C2[c['url'].split('?')[0]] = c
def commons_page(d):
  if d.get('src_pdf', '').startswith('/home/claude/hk-src/'):
    k = os.path.basename(d['src_pdf'])[:-4]; return IDX[k]['page'] if k in IDX else None
  for path in ([d.get('src_pdf')] if d.get('src_pdf') else []) + d.get('imgs', []):
    key = os.path.basename(path).split('-p-')[0].split('-f')[0].replace('.pdf', '').replace('.img', '')
    for man in ['/home/claude/vsrc2/manifest.txt', '/home/claude/vsrc3/manifest.txt']:
      for l in open(man):
        if l.startswith(key + ' '):
          u = l.split()[-1].split('?')[0]; c = C2.get(u)
          if c: return c['page']
          m = re.search(r'/commons/[0-9a-f]/[0-9a-f]{2}/(.+)$', u)
          if m: return 'https://commons.wikimedia.org/wiki/File:' + m.group(1)
  return None
DEC = json.loads(re.search(r'window.PSDecryptData=(\{.*\});', open(P + '/decrypt-data.js').read()).group(1))
only = sys.argv[1:]
OLD = {x['id']: x for x in json.load(open('vault-built.json'))} if os.path.exists('vault-built.json') else {}
data = []
for d in spec.DOCS:
  if only and d['id'] not in only and d['id'] in OLD: data.append(OLD[d['id']]); continue
  o = {k: d[k] for k in ['id', 'drawer', 't', 'year', 'written', 'agency', 'cls', 'decl', 'route', 'short', 'summary', 'why', 'status', 'tags', 'also'] if k in d}
  for k in ['links', 'red', 'noScan', 'place']:
    if d.get(k): o[k] = d[k]
  o['src'] = d.get('src') or spec.SRC.get(d['id'])
  via = commons_page(d)
  if via: o['via'] = 'Wikimedia Commons'; o['viaUrl'] = via
  o['lic'] = spec.PD_AU if d['drawer'] == 'intl' and d['id'].startswith('au-') else spec.PD_US
  if d['id'] in ('mcdonald-1968',): o['lic'] = 'Published congressional hearing record; marked public domain on Wikimedia Commons.'
  if d.get('decrypt') and via:
    o['decrypt'] = [p['n'] for p in DEC['p'] if p['src']['url'] == via]
  hl_spec = d.get('hl') or spec.HL.get(d['id'], [])
  srcs = [('pdf', p) for p in d.get('pages', [])] if d.get('src_pdf') else [('img', p) for p in d.get('imgs', [])]
  if srcs:
    pages = []; skip = only and d['id'] not in only and os.path.exists(f"{OUT}/{d['id']}/p0-900.webp")
    for k, (kind, p) in enumerate(srcs):
      img = render(d['src_pdf'], p, 150) if kind == 'pdf' else Image.open(p).convert('RGB')
      meta = json.load(open(f"{OUT}/{d['id']}/meta.json"))[k] if skip else save_page(img, f"{OUT}/{d['id']}/p{k}")
      ent = {'f': f"vault/{d['id']}/p{k}", 'w': meta['w'], 'h': meta['h'], 'lq': meta['lq']}
      if kind == 'pdf': ent['n'] = p
      if d.get('pageNames'): ent['name'] = d['pageNames'][k]
      pages.append(ent)
    if not skip: json.dump([{'w': x['w'], 'h': x['h'], 'lq': x['lq']} for x in pages], open(f"{OUT}/{d['id']}/meta.json", 'w'))
    o['pages'] = pages
    hls = []
    for h in hl_spec:
      kind, p = srcs[h['p']]
      if kind == 'pdf': L = lines_for(d['src_pdf'], p, d.get('ocr', False))
      else:
        key = ('img', p)
        if key not in _cache: _cache[key] = words_ocr(Image.open(p).convert('RGB'))
        L = _cache[key]
      a = find(L, h['s']); b = find(L, h['e']) if h.get('e') else a
      if not a: print('  !! MISS', d['id'], h['s']); continue
      if not b: b = a
      ws = [w for i in range(min(a), max(b) + 1) for w in L[i]]
      box = [round(min(w[0] for w in ws) - .008, 4), round(min(w[1] for w in ws) - .005, 4), round(max(w[2] for w in ws) + .008, 4), round(max(w[3] for w in ws) + .005, 4)]
      hls.append({'p': h['p'], 'b': box, 'n': h['n'], 'raw': ' '.join(w[4] for w in ws)})
    o['hl'] = hls
  print(d['id'], len(o.get('pages', [])), 'pages', len(o.get('hl', [])), 'hl', 'dec', o.get('decrypt'))
  data.append(o)
json.dump(data, open('vault-built.json', 'w'), indent=0)
