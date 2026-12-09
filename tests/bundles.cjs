// Action bundles: data shape, ownership helpers, and that every bundle action is a complete action.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=__dirname+'/../dist/';
const store={};
const ctx={navigator:{language:'en'},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)}}};
ctx.window=ctx;vm.createContext(ctx);
for(const f of['actions.js','bundles.js'])vm.runInContext(fs.readFileSync(root+f,'utf8'),ctx);
const A=ctx.POGG_ACTIONS,B=ctx.POGG_BUNDLES,PB=ctx.PoggBundles;
assert.equal(B.length,10,'the Store sells 10 bundles');
// 1. shape: unique ids, exactly three real actions each, flagged with their bundle, never shared, price is whole coins
const ids=new Set(),seen=new Set();
for(const b of B){
 assert(/^[a-z]+$/.test(b.id)&&!ids.has(b.id),'bundle id '+b.id);ids.add(b.id);
 assert(b.icon&&Number.isInteger(b.price)&&b.price>0,b.id+' needs an icon and a whole-coin price');
 assert.equal(b.actions.length,3,b.id+' has exactly 3 actions');
 for(const k of b.actions){assert(A[k],k+' must exist in actions.js');assert.equal(A[k].bundle,b.id,k+' must say it belongs to '+b.id);assert(A[k].isNew&&!A[k].hidden,k);assert(!seen.has(k),k+' is in two bundles');seen.add(k);}
}
for(const [k,v] of Object.entries(A))if(v.bundle)assert(seen.has(k),k+' claims a bundle that does not list it');
// 2. ownership helpers with a fake bundle list
ctx.POGG_BUNDLES=[{id:'space',icon:'x',price:45,actions:['astronaut','alien','ufo']},{id:'circus',icon:'y',price:45,actions:['juggle','clown','unicycle']}];
assert.deepEqual(PB.ownedIds(),[]);
assert.equal(PB.unlocked('wave'),true,'free actions are always unlocked');
assert.equal(PB.unlocked('astronaut'),false);assert.equal(PB.ofAction('ufo').id,'space');assert.equal(PB.ofAction('wave'),null);
PB.add('space');PB.add('space');
assert.deepEqual(PB.ownedIds(),['space'],'adding twice records it once');
assert(PB.has('space')&&!PB.has('circus'));assert(PB.unlocked('alien')&&!PB.unlocked('clown'));
assert.equal(store['pogg-v2-bundles'],'["space"]');
store['pogg-v2-bundles']='{not json';assert.deepEqual(PB.ownedIds(),[],'corrupt storage is treated as empty');
store['pogg-v2-bundles']='"space"';assert.deepEqual(PB.ownedIds(),[],'a non-array value is ignored');
store['pogg-v2-bundles']='["space",3,null,"nope"]';assert.deepEqual(PB.ownedIds(),['space'],'unknown ids and junk entries are ignored');
console.log('PASS: bundles have 3 complete actions each, and ownership helpers behave (including bad saved data).');
