# OPERATION BEEF UP — appends puzzles to the Daily Decrypt queue WITHOUT touching existing days (day numbers map to dates).
# Input: crops.json + out/NNN-{k,r}.png from crop.py run on a new picks.txt (every box OCR-validated against its answer).
# usage: python3 extend_dc.py <crops dir>
import json, re, os, sys, random, base64
from PIL import Image
P = '/home/claude/project-signal'; CD = sys.argv[1]
src_bd = open(os.path.join(os.path.dirname(__file__), 'build_dc.py')).read()
exec(src_bd[src_bd.index('SRC={'):src_bd.index('FIRST=')])          # SRC for the original documents
exec(src_bd[src_bd.index('KEY='):src_bd.index('out=[]')])           # enc() and fnv(), identical encoding
I = {x['id']: x for x in json.load(open('/home/claude/hk-src/docs/index.json'))}
V = {d.get('viaUrl'): d for d in json.load(open(P + '/tools/vault/vault-built.json'))}
def src_of(doc):
    if doc in SRC: return SRC[doc]
    v = V[I[doc]['page']]
    return (v['agency'], v['t'], v['written'], v['short'])
FIX = {6: (' RE ', ' NE '), 58: ('shape or the', 'shape of the'), 77: ('you sow', 'you saw'), 84: ('unknown .', 'unknown.'), 86: (', between', 'between'), 78: ('all, their', 'all their')}
js0 = open(P + '/decrypt-data.js').read()
D = json.loads(re.search(r'window.PSDecryptData=(\{.*\});', js0).group(1))
start = len(D['p']); have = {p['src']['url'] + '|' + p['t'] for p in D['p']}
C = json.load(open(os.path.join(CD, 'crops.json')))
rest = C[:]; random.seed(2026); random.shuffle(rest)
last_doc = None; order = []
while rest:  # never the same document on consecutive days
    for i, x in enumerate(rest):
        if x['doc'] != last_doc or i == len(rest) - 1: order.append(rest.pop(i)); last_doc = order[-1]['doc']; break
added = []
for j, x in enumerate(order):
    k = start + 1 + j; t = x['text']
    if x['n'] in FIX: t = t.replace(*FIX[x['n']])
    for a, b in (('k', 'c'), ('r', 'r')):
        im = Image.open(f"{CD}/out/{x['n']:03d}-{a}.png").convert('RGB')
        if im.width > 900: im = im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS)
        name = f'dc/{k:03d}.webp' if b == 'r' else f"dc/{k:03d}-{fnv(x['ans'] + ':' + str(k))}.webp"
        im.save(f'{P}/{name}', 'WEBP', quality=70, method=6)
    shown = ' '.join(('█' * len(x['ans'])) if re.sub(r'[^a-z]', '', w.lower()) == x['ans'] else w for w in t.split(' '))
    ag, title, date, note = src_of(x['doc'])
    e = dict(n=k, l=len(x['ans']), e=enc(x['ans'], k), b=x['boxes'], a=round(x['w'] / x['h'], 4), t=shown, src=dict(agency=ag, title=title, date=date, page=x['page'], url=I[x['doc']]['page'], note=note))
    assert e['src']['url'] + '|' + e['t'] not in have
    added.append(e)
D['p'] += added
head = js0[:js0.index('window.PSDecryptData=')]
open(P + '/decrypt-data.js', 'w').write(head + 'window.PSDecryptData=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')
w = set(open(P + '/dc/words.txt').read().split())
print('total', len(D['p']), 'added', len(added), 'answers not in word list:', [x['ans'] for x in order if x['ans'] not in w])
