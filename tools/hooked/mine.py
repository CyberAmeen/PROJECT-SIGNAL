import re,sys,json,subprocess,html,os
D='/home/claude/hk-src/docs'
EN=set(w.strip() for w in open(D+'/enable.txt'))
STOP=set('that this with from have were been their there which would about other into than then them these they what when where while your will shall said such some only also very most more over upon each just like many much made make does done being after before under between could should those whose because during within without'.split())
GOOD=set('''object objects light lights saucer saucers disc discs disk radar pilot pilots craft sighting sightings observer observers hovering glowing silver orange formation altitude speed meteor meteors balloon balloons aircraft flight unknown strange bright brilliant shiny metallic witness witnesses phenomena phenomenon sky night evening morning cigar oval sphere round circular moving motion vanished appeared disappeared descended climbed rapidly sudden silent noise sound exhaust trail tail glow flash flashes beam beams cloud clouds horizon venus planet stars star moon satellite rocket missile vapor smoke fireball comet astronomer telescope binoculars photograph photographs camera film photo intercept jets jet fighter scramble tower control base airfield airport runway weather balloon hoax report reports reported analysis evidence explanation unexplained unidentified identified classified secret security intelligence investigation investigator panel scientific science scientist scientists study studies data sensor sensors orbit space spacecraft vehicle object hovered blinking pulsating red green blue white yellow triangle triangular shape shaped size diameter distance miles feet heading course direction north south east west zigzag erratic stationary speed velocity knots mach visible visual observed observation sighted spotted tracked tracking radarscope scope screen echo echoes target targets mysterious anomalous anomaly ocean sea lake desert mountain mountains farm field highway police officer deputy sheriff airman sergeant captain major colonel commander crew radio signal signals transmission message coded cipher code'''.split())
def mine(doc,first=1,last=60):
  out=[]
  try: h=subprocess.run(['pdftotext','-bbox-layout','-f',str(first),'-l',str(last),f'{D}/{doc}.pdf','-'],capture_output=True,text=True,timeout=300).stdout
  except Exception as e: return out
  pages=re.split(r'<page ',h)[1:]
  for pi,pg in enumerate(pages):
    pw,ph=re.search(r'width="([\d.]+)" height="([\d.]+)"',pg).groups()
    for ln in re.findall(r'<line[^>]*>(.*?)</line>',pg,re.S):
      ws=[(float(a),float(b),float(c),float(d),html.unescape(t)) for a,b,c,d,t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>',ln)]
      if len(ws)<7: continue
      toks=[re.sub(r'^[^A-Za-z]+|[^A-Za-z]+$','',w[4]) for w in ws]
      al=[t for t in toks if t]
      if len(al)<7: continue
      ok=sum(1 for t in al if t.lower() in EN or t.isupper() and len(t)<=4 or t[0].isupper())
      if ok/len(al)<0.97: continue
      if sum(1 for t in al if t.lower() in EN)/len(al)<0.85: continue
      if any(re.search(r'[^A-Za-z0-9.,;:\'"()\-/?!&$%]',w[4]) for w in ws): continue
      for i,(w,t) in enumerate(zip(ws,toks)):
        lw=t.lower()
        if 4<=len(t)<=8 and t.isalpha() and lw in EN and lw in GOOD and lw not in STOP and (t.islower() or t.isupper() or (t[0].isupper() and t[1:].islower())):
          out.append(dict(doc=doc,page=first+pi,pw=float(pw),ph=float(ph),words=ws,i=i,ans=lw,text=' '.join(w[4] for w in ws)))
  return out
if __name__=='__main__':
  res=[]
  for d in sys.argv[1:]:
    r=mine(d); res+=r; print(d,len(r),file=sys.stderr)
  json.dump(res,open('/home/claude/hk-tools/cands.json','w'))
