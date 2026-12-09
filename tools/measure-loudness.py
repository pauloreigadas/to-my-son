#!/usr/bin/env python3
"""Render every scene's soundtrack offline in headless Chrome and report its loudness (target about -38.2 dB RMS before the master gain).
usage: python3 tools/measure-loudness.py [--apply] [--only a,b,c]
  --apply  rescales the `levels` table in dist/sounds.js for scenes more than 0.5 dB off target (then run again to confirm)
Needs Google Chrome on macOS and Node 22+."""
import base64,glob,json,os,re,subprocess,sys,tempfile
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));DIST=os.path.join(ROOT,'dist');TARGET=-38.2
def main():
    args=sys.argv[1:];only=set(args[args.index('--only')+1].split(',')) if '--only' in args else None
    page=open(os.path.join(DIST,'v4.html')).read()
    sounds=open(os.path.join(DIST,'sounds.js')).read()
    sfx=re.search(r'window\.POGG_SFX=(\{.*\});',open(os.path.join(DIST,'sfx.js')).read(),re.S).group(1)
    js='''<script>(async()=>{try{const src=%s,D=%s,out=[];const BUFS={};{const dec=new OfflineAudioContext(1,1,24000);for(const n in D){const bin=atob(D[n]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);BUFS[n]=await dec.decodeAudioData(u.buffer)}}
for(const key of Object.keys(PoggScenes.durations)){let ctx;const sr=22050,secs=PoggScenes.durations[key]/1000+.8;
 class C extends OfflineAudioContext{constructor(){super(1,Math.ceil(sr*secs),sr);ctx=this}resume(){return Promise.resolve()}}
 const w={AudioContext:C,PoggAdventures:PoggAdventures};
 new Function("window","localStorage","setTimeout",src)(w,{getItem:()=>null,setItem(){}},()=>{});for(const n in BUFS)w.PoggAudio.setSfx(n,BUFS[n]);
 w.PoggAudio.play(key,PoggScenes.durations[key],PoggScenes.cues[key]);await new Promise(r=>setTimeout(r,5));
 if(!ctx){out.push(key+":pk=0.00 rms=-100.0dB clip=0");continue}
 const buf=await ctx.startRendering(),d=buf.getChannelData(0);let pk=0,sq=0,clip=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a;if(a>.98)clip++;sq+=d[i]*d[i]}
 out.push(key+":pk="+pk.toFixed(2)+" rms="+(10*Math.log10(sq/d.length+1e-12)).toFixed(1)+"dB clip="+clip)}
document.body.setAttribute("data-r",out.join(" ## "))}catch(e){document.body.setAttribute("data-r","ERR "+e.message)}})();</script></body>'''%(json.dumps(sounds),sfx)
    html=page.replace('<head>','<head><base href="file://%s/">'%DIST,1).replace('</body>',js)
    with tempfile.NamedTemporaryFile('w',suffix='.html',delete=False) as f: f.write(html);path=f.name
    out=subprocess.run(['node',os.path.join(ROOT,'tools','cdp.cjs'),'file://'+path],capture_output=True,text=True).stdout.strip()
    if out.startswith('ERR') or not out:print(out or 'no output');sys.exit(1)
    rows={p.split(':')[0]:p for p in out.split(' ## ')}
    r=lambda p:float(re.search(r'rms=(-?[\d.]+)dB',p).group(1))
    s=open(os.path.join(DIST,'sounds.js')).read();m=re.search(r'const levels=(\{[^}]*\});',s);lv=json.loads(m.group(1));changed=[]
    for k,p in rows.items():
        if only and k not in only:continue
        v=r(p)
        if v>-90 and abs(v-TARGET)>.5:
            changed.append((k,v))
            if '--apply' in args:lv[k]=round(lv.get(k,1)*10**((TARGET-v)/20),2)
    if '--apply' in args:open(os.path.join(DIST,'sounds.js'),'w').write(s.replace(m.group(0),'const levels='+json.dumps(lv,separators=(',',':'))+';'))
    print('scenes',len(rows),'| clipping:',[k for k,p in rows.items() if 'clip=0' not in p],'| off target (>0.5 dB):',[(k,round(v,1)) for k,v in changed],'| applied' if '--apply' in args else '')
main()
