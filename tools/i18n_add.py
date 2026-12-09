"""Append keys to dist/i18n/{en,fr,pt}.js, keeping the three files in step.
usage (from Python): from i18n_add import add; add({'en':{k:v},'fr':{...},'pt':{...}}, 'comment')
Refuses duplicate keys or a key missing from one language."""
import json,os,re
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist','i18n')
def add(blocks,comment=''):
    keys={l:set(b) for l,b in blocks.items()}
    assert keys['en']==keys['fr']==keys['pt'],'keys differ between languages: %s'%(keys['en']^keys['fr']^keys['pt'])
    for l in ('en','fr','pt'):
        p=os.path.join(ROOT,l+'.js');s=open(p).read()
        for k in blocks[l]:
            assert '"%s":'%k not in s and "'%s':"%k not in s,'duplicate key %s in %s'%(k,l)
        body=''.join(' %s: %s,\n'%(json.dumps(k),json.dumps(v,ensure_ascii=False)) for k,v in blocks[l].items())
        i=s.rindex('};')
        s=s[:i]+((' // %s\n'%comment) if comment else '')+body+s[i:]
        open(p,'w').write(s)
def setv(lang,key,val):
    p=os.path.join(ROOT,lang+'.js');s=open(p).read()
    pat=re.compile(r'( "?%s"?: )"(?:[^"\\]|\\.)*"'%re.escape(key))
    assert pat.search(s),key
    s=pat.sub(lambda m:m.group(1)+json.dumps(val,ensure_ascii=False),s,count=1);open(p,'w').write(s)
