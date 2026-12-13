#!/usr/bin/env python3
"""Render scenes at chosen moments (manual animation clock) in headless Chrome and tile them into one PNG for review.
usage: [POGG_CHAR=milo] python3 tools/contact_sheet.py out.png astronaut,alien,ufo .25,.5,.75
Every Store bundle is treated as owned, V4 is used (Pogg on the left). Needs Google Chrome on macOS."""
import os,subprocess,sys,tempfile,json
from concurrent.futures import ThreadPoolExecutor
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));DIST=os.path.join(ROOT,'dist')
CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
out,keys,fracs=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(',')
tmp=tempfile.mkdtemp(prefix='pogg-sheet-')
page=open(os.path.join(DIST,'v4.html')).read()
bundles=json.dumps([b for b in __import__('re').findall(r"id: '([a-z]+)'",open(os.path.join(DIST,'bundles.js')).read())])
def shot(job):
    k,f=job;name='%s_%s'%(k,f.replace('.',''))
    pre='<head><base href="file://%s/"><script>window.__e=[];window.onerror=function(m,s,l){window.__e.push(m+"@"+(s||"").split("/").pop()+":"+l)};localStorage.setItem("pogg-v3-welcomed","1");localStorage.setItem("pogg-character","@@CHAR@@");localStorage.setItem("pogg-v2-sound",JSON.stringify({vol:0,music:false}));localStorage.setItem("pogg-v2-bundles",%s);localStorage.setItem("pogg-v4-classic","1");localStorage.setItem("pogg-character",%s);window.__q=[];window.__t=0;window.requestAnimationFrame=function(f){__q.push(f);return __q.length};window.cancelAnimationFrame=function(){};performance.now=function(){return window.__t};</script>'%(DIST,json.dumps(bundles),json.dumps(os.environ.get("POGG_CHAR","pogg")))
    pre=pre.replace("@@CHAR@@",os.environ.get("POGG_CHAR","pogg"))
    js='<script>setTimeout(function(){var c=document.getElementById("chooseCharacter");c&&c.click();window.__t=0;play("%s");var end=PoggScenes.durations["%s"]*%s;while(window.__t<end){window.__t+=33;var q=window.__q.splice(0);q.forEach(function(f){f(window.__t)})}},500);</script></body>'%(k,k,f)
    html=os.path.join(tmp,name+'.html');open(html,'w').write(page.replace('<head>',pre,1).replace('</body>',js))
    png=os.path.join(tmp,name+'.png')
    subprocess.run([CHROME,'--headless=new','--disable-gpu','--window-size=1400,860','--virtual-time-budget=3000','--screenshot='+png,'file://'+html],capture_output=True)
    return name,png
jobs=[(k,f) for k in keys for f in fracs]
with ThreadPoolExecutor(5) as ex:res=list(ex.map(shot,jobs))
cols=len(fracs);tiles=''.join('<div class=t><div class=c style="background-image:url(file://%s)"></div><b>%s</b></div>'%(p,n) for n,p in res)
sheet=os.path.join(tmp,'sheet.html')
open(sheet,'w').write('<style>body{margin:0;background:#222;display:flex;flex-wrap:wrap;width:%dpx}.t{width:322px}.c{width:322px;height:420px;background-size:700px 430px;background-position:-50px -8px}b{color:#fff;font:14px sans-serif;display:block;text-align:center;background:#000}</style>'%(322*cols)+tiles)
rows=(len(res)+cols-1)//cols
subprocess.run([CHROME,'--headless=new','--disable-gpu','--window-size=%d,%d'%(322*cols,rows*440+20),'--screenshot='+out,'file://'+sheet],capture_output=True)
print(out)
