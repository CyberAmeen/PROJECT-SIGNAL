import json,random,base64,os,re
from PIL import Image
P='/home/claude/project-signal'; os.makedirs(P+'/dc',exist_ok=True)
r={x['n']:x for x in json.load(open('crops.json'))}
I={x['id']:x for x in json.load(open('/home/claude/hk-src/docs/index.json'))}
rej={23,24,30,41,42,49,55,94,95,91,63}
FIX={15:('F-9k','F-94'),29:(' vas',' was'),40:('0200 8','0200 Z'),44:('1300 8','1300 Z'),65:('Hr .','Mr.'),69:('1vas','was'),93:('would. drop','would drop'),99:(' wae',' was')}
SRC={
'd08':('Office of the Director of National Intelligence','Preliminary Assessment: Unidentified Aerial Phenomena','25 June 2021','The unclassified preliminary assessment the ODNI delivered to Congress in June 2021.'),
'd10':('Office of the Director of National Intelligence','2022 Annual Report on Unidentified Aerial Phenomena','January 2023','The unclassified annual UAP report released in January 2023.'),
'd14':('NASA','UAP Independent Study Team — Final Report','14 September 2023',"NASA's independent study team report on how to study UAP with better data."),
'd42':('U.S. Air Force','Project Blue Book Status Report No. 8','31 December 1952','A periodic status report from Project Blue Book, the Air Force UFO investigation programme (1952–1969).'),
'd76':('U.S. Air Force','Project Blue Book Status Report No. 10','27 February 1953','A periodic status report from Project Blue Book, the Air Force UFO investigation programme (1952–1969).'),
'd220':('U.S. Air Force','Status Report No. 1 (Project Grudge / Blue Book series)','30 November 1951','The first status report in the series later continued under Project Blue Book.'),
'd43':('Central Intelligence Agency (Scientific Advisory Panel)','Report of the Scientific Advisory Panel on Unidentified Flying Objects — the Robertson Panel','January 1953','The CIA-convened panel of scientists that reviewed UFO reports in January 1953.'),
'd73':('U.S. Air Force','Project Blue Book fact sheet','February 1966','A public Air Force summary describing how Project Blue Book handled reports.'),
'd151':('U.S. Air Force','Air Force regulation on reporting UFOs','20 July 1962','An Air Force regulation setting out what to include in a UFO report.'),
'd98':('U.S. Air Force — Project Blue Book','Case file: Wilson, North Carolina','October 1949','A Project Blue Book case file. Case files record what was reported and how the Air Force assessed it.'),
'd100':('U.S. Air Force — Project Blue Book','Case file filed under Orange, Virginia','September 1951','A Project Blue Book case file. Case files record what was reported and how the Air Force assessed it.'),
'd127':('U.S. Air Force — Project Blue Book','Case file: New Orleans, Louisiana','May 1949','A Project Blue Book case file. Case files record what was reported and how the Air Force assessed it.'),
'd134':('U.S. Air Force — Project Blue Book','Case file: Pennsylvania','February 1959','A Project Blue Book case file. Case files record what was reported and how the Air Force assessed it.'),
'd139':('U.S. Air Force — Project Blue Book','Case file: Southern Michigan','March 1966','A Project Blue Book case file. Case files record what was reported and how the Air Force assessed it.'),
'd226':('U.S. Air Force — Project Blue Book','Case file: Mount Palomar, California','November 1949','A Project Blue Book case file. Case files record what was reported and how the Air Force assessed it.'),
'd148':('U.S. House Committee on Science and Astronautics (hearing record)','Statement on Unidentified Flying Objects — James E. McDonald','29 July 1968','Written statement by atmospheric physicist James E. McDonald for the House symposium on UFOs, July 1968.'),
'd153':('Australian Government (Department of Air)','Reports on Flying Saucers and other Aerial Objects in Australia — file A703, 580/1/1, part 2','c. 1958–1960','An Australian Government file of UFO reports, now held by the National Archives of Australia.'),
'd204':('Australian Government (Department of Air)','Investigations of flying saucers in Australia — file A703, 569/5/451','1966–1974','An Australian Government file on UFO investigations, now held by the National Archives of Australia.'),
}
FIRST=[48,17,25,34,62,52,69]
rest=[n for n in sorted(r) if n not in rej and n not in FIRST]
random.seed(1947); random.shuffle(rest)
order=FIRST[:]
while rest:  # avoid the same document on consecutive days
  for i,n in enumerate(rest):
    if r[n]['doc']!=r[order[-1]]['doc'] or i==len(rest)-1: order.append(rest.pop(i)); break
KEY=b'SIGNAL-47'
def enc(s,n): b=bytes(c^KEY[(i+n)%len(KEY)]^((n*31+i*7)&255) for i,c in enumerate(s.encode())); return base64.b64encode(b).decode()
def fnv(s):
  h=2166136261
  for ch in s: h^=ord(ch); h=(h*16777619)&0xffffffff
  return format(h,'08x')
out=[];tot=0
for k,n in enumerate(order,1):
  x=r[n]; t=x['text']
  if n in FIX: t=t.replace(*FIX[n])
  for a,b in (('k','c'),('r','r')):
    im=Image.open(f'out/{n:03d}-{a}.png').convert('RGB')
    if im.width>900: im=im.resize((900,round(im.height*900/im.width)),Image.LANCZOS)
    name=f'dc/{k:03d}.webp' if b=='r' else f'dc/{k:03d}-{fnv(x["ans"]+":"+str(k))}.webp'
    im.save(f'{P}/{name}','WEBP',quality=70,method=6); tot+=os.path.getsize(f'{P}/{name}')
  W=x['wi']; words=t.split(' ')
  shown=' '.join(('█'*len(x['ans'])) if re.sub(r'[^a-z]','',w.lower())==x['ans'] else w for w in words)
  ag,title,date,note=SRC[x['doc']]
  out.append(dict(n=k,l=len(x['ans']),e=enc(x['ans'],k),b=x['boxes'],a=round(x['w']/x['h'],4),t=shown,src=dict(agency=ag,title=title,date=date,page=x['page'],url=I[x['doc']]['page'],note=note)))
js='/* PROJECT SIGNAL — DAILY DECRYPT puzzles. Each line is verbatim from a public-domain government document (source + page given).\n * Answers are encoded so the solution is not readable in the page source. Generated by tools/hooked/build_dc.py */\nwindow.PSDecryptData=' + json.dumps(dict(v=1,p=out),ensure_ascii=False,separators=(',',':')) + ';\n'
open(P+'/decrypt-data.js','w').write(js)
w=sorted(x.strip() for x in open('/home/claude/hk-src/docs/enable.txt') if 4<=len(x.strip())<=8 and x.strip().isalpha())
missing=[r[n]['ans'] for n in order if r[n]['ans'] not in set(w)]
open(P+'/dc/words.txt','w').write('\n'.join(w))
print(len(out),'puzzles',tot//1024,'KB imgs',len(js)//1024,'KB js','missing',missing)
for o in out[:7]: print(o['n'],o['t'],'|',o['src']['title'],o['src']['page'])
