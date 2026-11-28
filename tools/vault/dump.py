import sys; sys.path.insert(0,'.')
from vtools import *; from spec import DOCS
want=sys.argv[1:]
for d in DOCS:
  if want and d['id'] not in want: continue
  for p in d['pages']:
    L=lines_for(d['src_pdf'],p,d.get('ocr',False))
    print(f"##### {d['id']} p{p}")
    for l in L: print('   '+' '.join(w[4] for w in l)[:150])
