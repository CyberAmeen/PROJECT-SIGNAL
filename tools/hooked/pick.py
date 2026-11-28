import json,re,collections
c=json.load(open('cands.json'))
T1=set('saucer saucers disc discs glowing silver orange hovering hovered meteor balloon radar exhaust fireball cigar oval sphere vanished lights light beam bright brilliant metallic strange zigzag pulsating blinking triangle descended climbed silent sound noise trail glow flash venus planet comet telescope camera photo intercept scramble fighter pilot pilots craft horizon stars moon rocket missile smoke vapor sighting witness witnesses mysterious unknown sky night evening astronomer binoculars echo echoes target tower runway formation sergeant captain colonel deputy sheriff police farm desert ocean lake mountain highway weather clouds circular round shaped hoax secret classified intercept jets jet signal signals radio orbit spacecraft satellite vehicle observer observers airman crew'.split())
LOW=set('data report reports reported analysis panel objects object study studies security science course base size'.split())
PRI={'d43':3,'d73':3,'d150':2,'d151':2,'d42':2,'d76':2,'d220':2,'d08':2,'d10':2,'d14':2,'d18':1,'d148':1,'d117':2,'d121':2,'d119':2,'d12':2,'d13':2,'d204':2,'d153':1,'d11':1,'d139':2,'d223':1}
def sc(x):
  t=x['text'];n=len(x['words'])
  s=(4 if x['ans'] in T1 else 0)-(5 if x['ans'] in LOW else 0)+PRI.get(x['doc'],1)
  s+= 2 if 8<=n<=14 else (0 if n<=17 else -3)
  s-= 3 if t.rstrip().endswith('-') else 0
  s-= 2 if re.search(r' [,.;:] |\s[,.]',t) else 0
  s-= 3 if re.search(r'[A-Z]{3,}[a-z]|[a-z][A-Z]',t) else 0
  s-= 2 if t.isupper() else 0
  s-= 4 if x['i'] in (0,n-1) else 0
  # answer repeated in same line => trivial
  s-= 10 if sum(1 for w in x['words'] if re.sub(r'[^a-z]','',w[4].lower())==x['ans'])>1 else 0
  return s
for x in c: x['s']=sc(x)
by=collections.defaultdict(list)
for x in c: by[x['ans']].append(x)
rows=[]
for a,L in by.items():
  L.sort(key=lambda x:-x['s'])
  seen=set();k=0
  for x in L:
    if x['text'] in seen: continue
    seen.add(x['text']); rows.append(x); k+=1
    if k==3: break
rows.sort(key=lambda x:-x['s'])
json.dump(rows,open('top.json','w'))
for j,x in enumerate(rows[:260]): print(j,x['s'],x['doc'],x['page'],x['ans'].upper(),'|',x['text'][:140])
