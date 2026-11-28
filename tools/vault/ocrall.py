import sys,json,os; sys.path.insert(0,'.')
from vtools import *
pdf,out=sys.argv[1],sys.argv[2]; n=page_count(pdf); res={}
if os.path.exists(out): res=json.load(open(out))
for p in range(1,n+1):
  if str(p) in res: continue
  L=words_pdf(pdf,p)
  if not L or sum(len(l) for l in L)<15: L=words_ocr(render(pdf,p,170))
  res[str(p)]=L; json.dump(res,open(out,'w'))
print(out,n)
