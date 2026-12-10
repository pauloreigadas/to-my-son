// Action groups and the enabled-actions logic (pure helpers in dist/groups.js).
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=__dirname+'/../dist/';
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const f of['actions.js','bundles.js','groups.js'])vm.runInContext(fs.readFileSync(root+f,'utf8'),ctx);
const A=ctx.POGG_ACTIONS,G=ctx.POGG_GROUPS,PG=ctx.PoggGroups,B=ctx.POGG_BUNDLES;
const free=Object.keys(A).filter(k=>!A[k].hidden&&!A[k].bundle);
// 1. the free groups: unique ids, 3-5 actions each, real free actions, covering all of them exactly once
const ids=new Set(),seen={};
for(const g of G){assert(/^[a-z]+$/.test(g.id)&&!ids.has(g.id),'group id '+g.id);ids.add(g.id);assert(g.icon,g.id+' needs an icon');assert(g.actions.length>=3&&g.actions.length<=5,g.id+' has 3-5 actions');
 for(const k of g.actions){assert(free.includes(k),k+' in '+g.id+' must be a free action');assert(!seen[k],k+' is in both '+seen[k]+' and '+g.id);seen[k]=g.id;}}
assert.deepEqual(free.filter(k=>!seen[k]),[],'every free action belongs to a group');
// 2. all(): free groups first, then one group per bundle
const all=PG.all();assert.equal(all.length,G.length+B.length);
assert.deepEqual(all.slice(G.length).map(g=>g.bundleId),B.map(b=>b.id));assert(all.slice(G.length).every(g=>g.bundle));assert(all.slice(0,G.length).every(g=>!g.bundle));
assert.equal(PG.groupOf('eat').id,G.find(g=>g.actions.includes('eat')).id);assert.equal(PG.groupOf(B[0].actions[0]).bundleId,B[0].id);assert.equal(PG.groupOf('nope'),null);
// 3. state
const set=new Set(['eat','cook']);
assert.equal(PG.state(set,['eat','cook','drink']),'some');assert.equal(PG.state(set,['eat','cook']),'all');assert.equal(PG.state(set,['drink','wave']),'none');
// 4. toggle: add, remove, locked keys never enabled, never below MIN
assert.equal(PG.MIN,6);
const base=new Set(free.slice(0,10));
let r=PG.toggle(base,['skate','hoops'],true,{locked:new Set()});assert(!r.refused&&r.set.has('skate')&&r.set.has('hoops'));assert(!base.has('skate'),'the input set is not mutated');
r=PG.toggle(base,['astronaut','eat'],true,{locked:new Set(['astronaut'])});assert(!r.set.has('astronaut'),'a locked action can never be enabled');assert(r.set.has('eat'));
r=PG.toggle(base,free.slice(0,4),false,{locked:new Set()});assert(!r.refused);assert.equal(r.set.size,6);
r=PG.toggle(base,free.slice(0,5),false,{locked:new Set()});assert(r.refused,'going below the minimum is refused');assert.equal(r.set.size,10,'a refused toggle leaves the set unchanged');
const six=PG.onlyMin(new Set(free),free);assert.equal(six.size,6);assert(free.slice(0,6).every(k=>six.has(k)),'"everything off" keeps the first MIN actions in order');
// 5. initial: saved list wins; migration from the old Classic switch; owned bundle actions always included; never fewer than MIN
const owned=['astronaut','alien','ufo'];
const classic=new Set(ctx.POGG_CLASSIC);
let s=PG.initial({saved:['eat','cook','drink','wave','run','jump','nonsense'],legacyClassic:null,free,owned:[],classic});
assert.deepEqual([...s].sort(),['cook','drink','eat','jump','run','wave'],'a saved list is honoured (unknown keys dropped)');
s=PG.initial({saved:null,legacyClassic:null,free,owned:[],classic});assert.equal(s.size,44);assert([...s].every(k=>classic.has(k)));
s=PG.initial({saved:null,legacyClassic:'1',free,owned:[],classic});assert.equal(s.size,44);
s=PG.initial({saved:null,legacyClassic:'0',free,owned:[],classic});assert.equal(s.size,free.length);
s=PG.initial({saved:null,legacyClassic:null,free,owned,classic});assert.equal(s.size,47);assert(owned.every(k=>s.has(k)),'owned bundle actions are on the first time');
s=PG.initial({saved:['eat'],legacyClassic:null,free,owned:[],classic});assert.equal(s.size,44,'a saved list with fewer than MIN actions falls back to the default');
console.log('PASS: groups cover the 90 free actions once; toggling respects locks and the minimum; first-run and migration lists are right.');
