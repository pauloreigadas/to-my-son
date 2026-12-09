"""Register a Store bundle's data in one go (bundles.js, actions.js, language files, music theme, V2 category, backgrounds).
The scenes themselves (poses and art) are written by hand in dist/bundle-adventures.js.
usage: from bundle_add import register; register(dict(...)) -- see the calls in docs/superpowers/plans/2026-12-09-action-bundles.md tasks."""
import json,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from i18n_add import add
from make_backgrounds import write
DIST=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist')
def _edit(name,fn):
    p=os.path.join(DIST,name);s=open(p).read();s=fn(s);open(p,'w').write(s)
def register(b):
    """b: id, icon, price, theme (music), bg (background theme), scene, actions {key: dict(icon, words{en,fr,pt}, alias{en,fr,pt}, label{..}, msg{..})}, name{..}, desc{..}"""
    keys=list(b['actions'])
    assert len(keys)==3
    entry="{id: '%s', icon: '%s', price: %d, actions: [%s]}"%(b['id'],b['icon'],b['price'],', '.join("'%s'"%k for k in keys))
    def bundles(s):
        assert "'%s'"%b['id'] not in s and '"%s"'%b['id'] not in s,'bundle already registered'
        return s.replace('window.POGG_BUNDLES = [','window.POGG_BUNDLES = [\n '+entry+',',1)
    _edit('bundles.js',bundles)
    lines=''.join("  %s: { icon: '%s', isNew: true, bundle: '%s', motion: 'stand', prop: '', placement: 'floor', effect: '', scene: '%s' },\n"%(k,v['icon'],b['id'],b['scene']) for k,v in b['actions'].items())
    _edit('actions.js',lambda s:s.replace("  think:",lines+"  think:",1))
    blocks={'en':{},'fr':{},'pt':{}}
    for k,v in b['actions'].items():
        for l in blocks:
            blocks[l]['word.'+k]=v['words'][l];blocks[l]['alias.'+k]=v['alias'][l];blocks[l]['label.'+k]=v['label'][l];blocks[l]['msg.'+k]=v['msg'][l]
    for l in blocks:
        blocks[l]['bundle.%s.name'%b['id']]=b['name'][l];blocks[l]['bundle.%s.desc'%b['id']]=b['desc'][l]
    add(blocks,'bundle '+b['id'])
    _edit('sounds.js',lambda s:s.replace("assign('dream','magic telescope');","assign('dream','magic telescope');\n assign('%s','%s');"%(b['theme'],' '.join(keys)),1) if "assign('dream','magic telescope');" in s else (_ for _ in ()).throw(AssertionError('assign anchor')))
    _edit('v2.js',lambda s:re.sub(r"(    bundles: ')([^']*)(')",lambda m:m.group(1)+(m.group(2)+' '+' '.join(keys)).strip()+m.group(3),s,count=1))
    write(b['bg'],keys)
