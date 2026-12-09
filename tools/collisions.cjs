// List typed words (word.* and alias.*) that map to more than one action, in any language (the i18n test stops at the first).
const fs=require('fs'),vm=require('vm');
const c={navigator:{language:'en'},localStorage:{getItem(){return null},setItem(){}},document:{documentElement:{},querySelectorAll(){return[]}},location:{reload(){}}};c.window=c;vm.createContext(c);
for(const f of['core','en','fr','pt'])vm.runInContext(fs.readFileSync(__dirname+'/../dist/i18n/'+f+'.js','utf8'),c);
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const D=c.POGG_I18N,map={};
for(const l of['en','fr','pt'])for(const k of Object.keys(D[l]).filter(k=>k.startsWith('word.'))){const a=k.slice(5);for(const w of[D[l][k],...(D[l]['alias.'+a]||'').split(',')]){const n=norm(w);if(!n)continue;(map[n]=map[n]||new Set()).add(a)}}
const bad=Object.entries(map).filter(([,v])=>v.size>1);
for(const [w,v] of bad)console.log(w,'->',[...v].join(' / '));
console.log(bad.length?bad.length+' collisions':'no collisions');
