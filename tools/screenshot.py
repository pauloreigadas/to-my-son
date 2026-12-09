#!/usr/bin/env python3
"""Screenshot a page after running a snippet. usage: python3 tools/screenshot.py v4 'pre js' 'js after load' out.png [width height] [wait_ms]"""
import os,subprocess,sys,tempfile
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));DIST=os.path.join(ROOT,'dist')
page,pre,post,out=sys.argv[1:5];w,h=(sys.argv[5],sys.argv[6]) if len(sys.argv)>6 else ('1400','860');wait=int(sys.argv[7]) if len(sys.argv)>7 else 1500
html=open(os.path.join(DIST,page+'.html')).read()
pre_js='<head><base href="file://%s/"><script>localStorage.setItem("pogg-v3-welcomed","1");%s</script>'%(DIST,pre)
post_js='<script>setTimeout(function(){var c=document.getElementById("chooseCharacter");c&&c.click();%s},500);</script></body>'%post
with tempfile.NamedTemporaryFile('w',suffix='_'+page+'.html',delete=False) as f:f.write(html.replace('<head>',pre_js,1).replace('</body>',post_js));p=f.name
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--disable-gpu','--window-size=%s,%s'%(w,h),'--virtual-time-budget=%d'%(wait+3000),'--screenshot='+out,'file://'+p],capture_output=True)
print(out)
