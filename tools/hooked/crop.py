import re,html,subprocess,json,os,sys
from PIL import Image,ImageDraw
D='/home/claude/hk-src/docs'; O='/home/claude/hk-tools/out'; os.makedirs(O,exist_ok=True)
DPI=200; S=DPI/72
res=[];bad=[]
for n,l in enumerate(open('picks.txt')):
  doc,page,sub,ans=l.strip().split('|'); page=int(page)
  h=subprocess.run(['pdftotext','-bbox-layout','-f',str(page),'-l',str(page),f'{D}/{doc}.pdf','-'],capture_output=True,text=True).stdout
  lines=[]
  for ln in re.findall(r'<line[^>]*>(.*?)</line>',h,re.S):
    ws=[(float(a),float(b),float(c),float(d),html.unescape(t)) for a,b,c,d,t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>',ln)]
    if ws: lines.append(ws)
  norm=lambda s:re.sub(r'\s+',' ',s).strip()
  tl=[x for x in lines if norm(sub) in norm(' '.join(w[4] for w in x))]
  if not tl: bad.append((n,doc,page,sub,'line not found')); continue
  L=tl[0]
  wi=[i for i,w in enumerate(L) if re.sub(r'[^a-z]','',w[4].lower())==ans]
  if not wi: bad.append((n,doc,page,sub,'word not found')); continue
  # prefer the occurrence nearest the substring
  W=L[wi[0]]
  lx0=min(w[0] for w in L); lx1=max(w[2] for w in L); ly0=min(w[1] for w in L); ly1=max(w[3] for w in L); lh=ly1-ly0
  x0=lx0-16; x1=lx1+16; y0=ly0-2.3*lh; y1=ly1+1.4*lh
  ctx=[x for x in lines if x is not L and min(w[3] for w in x)>y0 and min(w[1] for w in x)<y1 and min(w[0] for w in x)<x1 and max(w[2] for w in x)>x0]
  dupw=[w for x in ctx for w in x if re.sub(r'[^a-z]','',w[4].lower())==ans]; dup=[w[4] for w in dupw]
  near=[x for x in ctx if abs(min(w[1] for w in x)-ly0)<3.2*lh]
  if near: x0=min([x0]+[min(w[0] for w in x)-16 for x in near]); x1=max([x1]+[max(w[2] for w in x)+16 for x in near])
  png=f'/tmp/pg_{doc}_{page}'
  if not os.path.exists(png+'.png'): subprocess.run(['pdftoppm','-r',str(DPI),'-f',str(page),'-l',str(page),'-singlefile','-png',f'{D}/{doc}.pdf',png])
  im=Image.open(png+'.png').convert('RGB')
  box=(max(0,int(x0*S)),max(0,int(y0*S)),min(im.width,int(x1*S)),min(im.height,int(y1*S)))
  cr=im.crop(box)
  bx=lambda W:[(W[0]-1.6)*S-box[0],(W[1]-1.2)*S-box[1],(W[2]+1.6)*S-box[0],(W[3]+1.2)*S-box[1]]
  k=min(1.0,1000/cr.width)
  if k<1: cr=cr.resize((round(cr.width*k),round(cr.height*k)),Image.LANCZOS)
  allb=[[v*k for v in bx(w)] for w in [W]+dupw]; wb=allb[0]
  rd=cr.copy(); dr=ImageDraw.Draw(rd)
  for b in allb: dr.rectangle(b,fill=(10,10,10))
  cr.save(f'{O}/{n:03d}-k.png'); rd.save(f'{O}/{n:03d}-r.png')
  res.append(dict(n=n,doc=doc,page=page,ans=ans,text=' '.join(w[4] for w in L),wi=L.index(W),boxes=[[round(v/cr.width,4) if i%2==0 else round(v/cr.height,4) for i,v in enumerate(b)] for b in allb],w=cr.width,h=cr.height,dup=dup))
json.dump(res,open('crops.json','w'),indent=0)
print(len(res),'ok'); [print(b) for b in bad]
for r in res:
  if r['dup']: print('DUP',r['n'],r['ans'],r['dup'])
