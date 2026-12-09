#!/usr/bin/env python3
"""Load a page in headless Chrome with a snippet of JS run after start-up; print what the snippet stores in data-r plus any script errors.
usage: python3 tools/pagecheck.py v4 'localStorage.setItem("pogg-lang","fr")' 'document.body.setAttribute("data-r", ...)'
 args: page name (index|v2|v3|v4), JS before the page scripts, JS run 600 ms after load (errors are appended automatically)."""
import os,subprocess,sys,tempfile
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));DIST=os.path.join(ROOT,'dist')
page,pre,post=sys.argv[1],sys.argv[2],sys.argv[3]
h=open(os.path.join(DIST,page+'.html')).read()
pre_js='<head><base href="file://%s/"><script>window.__e=[];window.onerror=function(m,s,l){window.__e.push(m+"@"+(s||"").split("/").pop()+":"+l)};localStorage.setItem("pogg-v3-welcomed","1");%s</script>'%(DIST,pre)
post_js='<script>setTimeout(function(){try{var c=document.getElementById("chooseCharacter");c&&c.click();var R=(function(){%s})();document.body.setAttribute("data-r",String(R)+" | errs:"+window.__e.join(";"))}catch(e){document.body.setAttribute("data-r","EXC "+e+" | errs:"+window.__e.join(";"))}},600);</script></body>'%post
with tempfile.NamedTemporaryFile('w',suffix='_'+page+'.html',delete=False) as f:f.write(h.replace('<head>',pre_js,1).replace('</body>',post_js));p=f.name
print(subprocess.run(['node',os.path.join(ROOT,'tools','cdp.cjs'),'file://'+p],capture_output=True,text=True).stdout.strip())
