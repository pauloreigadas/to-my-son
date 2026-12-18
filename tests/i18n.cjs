// Tests for the translation system. Run: node tests/i18n.cjs
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const dist=path.join(__dirname,'../dist/');
function load(files,{storage={},language='en-US'}={}){
 const store=new Map(Object.entries(storage)),ctx={window:{},localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},navigator:{language},location:{reload(){ctx.reloaded=true}},document:{documentElement:{},querySelectorAll:()=>[]},console};
 ctx.window=ctx;vm.createContext(ctx);
 for(const f of files)vm.runInContext(fs.readFileSync(dist+f,'utf8'),ctx,{filename:f});
 ctx.store=store;return ctx;
}
const CORE=['i18n/core.js'];
// --- Task 1: core --------------------------------------------------------
{
 const c=load([...CORE.slice(0,0),'i18n/en.js','i18n/core.js']);
 const I=c.PoggI18n;
 assert.deepEqual(I.languages.map(l=>l[0]),['en','fr','pt']);
 assert.equal(I.t('test.hello'),'Hello');
 assert.equal(I.t('test.named',{name:'Pogg'}),'Hi, Pogg!');
 assert.equal(I.t('missing.key'),'missing.key');
 assert.equal(I.normalize('  Sauté! '),'saute');
 assert.equal(I.resolveWord('SKATE '),'skate');
 assert.equal(I.resolveWord('nonsense'),null);
 assert.equal(I.word('skate'),'skate');
 assert.equal(load(['i18n/en.js','i18n/core.js'],{language:'fr-CA'}).PoggI18n.lang,'fr');
 assert.equal(load(['i18n/en.js','i18n/core.js'],{language:'pt-BR'}).PoggI18n.lang,'pt');
 assert.equal(load(['i18n/en.js','i18n/core.js'],{language:'de-DE'}).PoggI18n.lang,'en');
 assert.equal(load(['i18n/en.js','i18n/core.js'],{storage:{'pogg-lang':'xx'},language:'fr'}).PoggI18n.lang,'fr','corrupt value falls back to the default');
 const s=load(['i18n/en.js','i18n/core.js']);s.PoggI18n.setLang('pt');
 assert.equal(s.store.get('pogg-lang'),'pt');assert(s.reloaded,'setLang reloads');
 console.log('PASS: i18n core (t, normalize, resolveWord, language choice, setLang).');
}
// --- Task 2: every page loads the core and the three language files before the app scripts ---
{
 for(const page of ['index.html','v2.html','v3.html','v4.html','v5.html']){
  const h=fs.readFileSync(dist+page,'utf8');
  const at=s=>h.indexOf('src="'+s);
  assert(at('i18n/core.js')>0,page+' must load i18n/core.js');
  for(const f of ['en','fr','pt'])assert(at('i18n/'+f+'.js')>0,page+' must load i18n/'+f+'.js');
  assert(at('i18n/core.js')<at('actions.js'),page+': core.js must load before actions.js');
  assert(at('i18n/pt.js')<at('actions.js'),page+': language files must load before actions.js');
  assert(h.includes('PoggI18n.applyStatic()'),page+' must apply static translations');
  assert(h.includes('src="i18n/picker.js'),page+' must load the language picker');
 }
 for(const f of ['fr.js','pt.js'])assert(fs.existsSync(dist+'i18n/'+f),f+' must exist');
 console.log('PASS: all four pages load the i18n core, language files and picker in order.');
}
// --- Task 3: the safety net (runs against the real language files) ---------
{
 const all=load(['i18n/en.js','i18n/fr.js','i18n/pt.js','i18n/core.js']);
 const D=all.POGG_I18N,langs=['en','fr','pt'];
 const keys=l=>Object.keys(D[l]).sort(),ph=s=>(String(s).match(/\{\w+\}/g)||[]).sort().join(',');
 const ENFORCE_WORDS=true; // flipped on in Task 4 once the words exist
 for(const l of ['fr','pt']){
  assert.deepEqual(keys(l),keys('en'),l+' must have exactly the same keys as en');
  for(const k of keys('en')){
   if(!k.startsWith('alias.'))assert(String(D[l][k]).trim().length>0,l+':'+k+' must not be empty'); // an action may have no extra alias
   assert.equal(ph(D[l][k]),ph(D.en[k]),l+':'+k+' must use the same {placeholders} as en');
  }
 }
 const wordKeys=Object.keys(D.en).filter(k=>k.startsWith('word.'));
 for(const l of langs){
  const seen=new Map();
  for(const k of wordKeys){
   const w=D[l][k];assert(/^[A-Za-zÀ-ÿ]+$/.test(w),l+':'+k+' must be one word with letters only, got "'+w+'"');
   const n=all.PoggI18n.normalize(w);assert(!seen.has(n),l+': "'+w+'" is used by both '+seen.get(n)+' and '+k);seen.set(n,k);
  }
 }
 // no typed word or alias may mean two different actions, in any language
 const owner=new Map();
 for(const l of langs)for(const [k,v] of Object.entries(D[l])){
  const act=k.startsWith('word.')?k.slice(5):k.startsWith('alias.')?k.slice(6):null;if(!act)continue;
  for(const w of (k.startsWith('word.')?[v]:String(v).split(','))){
   const n=all.PoggI18n.normalize(w);if(!n)continue;
   assert(!owner.has(n)||owner.get(n)===act,'"'+w+'" ('+l+') means both '+owner.get(n)+' and '+act);owner.set(n,act);
  }
 }
 if(ENFORCE_WORDS){
  const ctx=load(['actions.js']);const playable=Object.keys(ctx.POGG_ACTIONS);
  for(const a of playable)for(const l of langs)assert(D[l]['word.'+a],l+' needs word.'+a);
  const level=w=>{const n=w.length;return[n>=3&&n<=5,n>=4&&n<=7,n>=6]};
  for(const l of langs){const counts=[0,0,0];for(const a of playable.filter(a=>!ctx.POGG_ACTIONS[a].hidden)){level(all.PoggI18n.normalize(D[l]['word.'+a])).forEach((ok,i)=>counts[i]+=ok)}
   counts.forEach((c,i)=>assert(c>=10,l+': Spell It level '+['easy','normal','hard'][i]+' has only '+c+' words'))}
 }
 // leftover English: no English sentence (6+ chars) may still be hard-coded in a script outside dist/i18n/
 const scripts=fs.readdirSync(dist).filter(f=>f.endsWith('.js')).map(f=>[f,fs.readFileSync(dist+f,'utf8')]);
 const allowed=new Set(['Hello','Language','playing','Player']);
 for(const [k,v] of Object.entries(D.en)){
  if(k.startsWith('word.')||k.startsWith('alias.')||k.startsWith('test.')||v.length<6||allowed.has(v))continue;
  // A single word is only a leftover when it stands alone in a quoted string (it also appears in identifiers and comments); longer text is matched anywhere.
  const lone=!/\s/.test(v);
  for(const [f,src] of scripts){const hit=lone?['\'','"','`'].some(q=>src.includes(q+v+q)):src.includes(v);assert(!hit,'English text for '+k+' is still hard-coded in '+f+': "'+v+'"');}
 }
 console.log('PASS: language files match (keys, placeholders, words, collisions) and no English text is left in scripts.');
}
// --- Task 4: typed words resolve in every language, display words follow the language ---
{
 const files=['i18n/en.js','i18n/fr.js','i18n/pt.js','i18n/core.js'];
 const fr=load(files,{language:'fr-CA'}).PoggI18n,pt=load(files,{language:'pt-BR'}).PoggI18n,en=load(files,{language:'en-US'}).PoggI18n;
 assert.equal(fr.word('cry'),'pleurer');assert.equal(pt.word('cry'),'chorar');assert.equal(en.word('cry'),'cry');
 for(const [I,inputs,act] of [[fr,['sauter','SAUTER ','Sauter!','jumping','jump'],'jump'],[pt,['pular','Pular!','saltar','jump'],'jump'],[fr,['PLEURER','pleurer!','crying'],'cry'],[pt,['chorando','CHORAR ','a chorar'],'cry'],[en,['pular','sauter','saltar'],'jump']])
  for(const w of inputs)assert.equal(I.resolveWord(w),act,JSON.stringify(w)+' should resolve to '+act+' in '+I.lang);
 assert.equal(fr.resolveWord('SAUTÉ '),'jump','the imperative/participle form a child may type');assert.equal(fr.resolveWord('éternuer'),'sneeze');assert.equal(fr.resolveWord('ETERNUER'),'sneeze','accents are optional when typing');
 assert.equal(pt.resolveWord('violão'),'guitar');assert.equal(pt.resolveWord('VIOLAO'),'guitar');
 console.log('PASS: typed words resolve across languages (accents, capitals, spaces, English always works).');
}
// --- Task 5: every action has a message and a scene label, and they are really translated ---
{
 const files=['i18n/en.js','i18n/fr.js','i18n/pt.js','i18n/core.js'];
 const D=load(files).POGG_I18N,acts=Object.keys(load(['actions.js']).POGG_ACTIONS);
 for(const a of acts)for(const l of ['en','fr','pt']){assert(D[l]['msg.'+a],l+' needs msg.'+a);assert(D[l]['label.'+a],l+' needs label.'+a);}
 let same=0;for(const a of acts)if(D.fr['msg.'+a]===D.en['msg.'+a])same++;
 assert(same<8,'French messages look untranslated ('+same+' identical to English)');
 const act=load(['actions.js']).POGG_ACTIONS;
 for(const a of acts)assert(!('message' in act[a]),'actions.js must not carry English text; use msg.'+a);
 console.log('PASS: all actions have translated messages and scene labels (no English left in actions.js).');
}
// --- Task 8: the static HTML is translated through data-i18n keys that exist in every language, with no English text left in it ---
{
 const fs=require('fs');
 const D=load(['i18n/en.js','i18n/fr.js','i18n/pt.js','i18n/core.js']).POGG_I18N;
 for(const f of ['index','v2','v3','v4','v5']){
  const html=fs.readFileSync('dist/'+f+'.html','utf8');
  const keys=new Set();
  for(const m of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g))keys.add(m[1]);
  for(const m of html.matchAll(/data-i18n-attr="([^"]+)"/g))for(const p of m[1].split(','))keys.add(p.split(':')[1].trim());
  assert(keys.size>=25,f+'.html should use data-i18n keys ('+keys.size+')');
  for(const k of keys)for(const l of ['en','fr','pt'])assert(D[l][k]!==undefined,f+'.html uses '+k+' which '+l+' lacks');
  // visible text nodes must be empty (filled by the language files) or symbols
  const body=html.slice(html.indexOf('<body'));
  const text=body.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]*>/g,'\n').split('\n').map(x=>x.trim()).filter(x=>/[A-Za-z]{3,}/.test(x));
  assert.deepEqual(text,['pogg'].filter(x=>text.includes(x)),f+'.html still has English text outside data-i18n: '+JSON.stringify(text));
 }
 console.log('PASS: static HTML text comes from the language files (all pages, all keys exist).');
}
