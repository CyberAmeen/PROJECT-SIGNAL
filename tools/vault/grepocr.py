import sys,json,re
J=json.load(open(sys.argv[1])); pats=[re.compile(p,re.I) for p in sys.argv[2:]]
for p,L in sorted(J.items(),key=lambda kv:int(kv[0])):
  for i,l in enumerate(L):
    t=' '.join(w[4] for w in l)
    if any(r.search(t) for r in pats): print(p,i,t[:170])
