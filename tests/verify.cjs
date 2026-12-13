const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=require('path').join(__dirname,'../dist/');
let sources=[],events=0,pending=[];
const param=()=>({value:0,setValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t));events++},linearRampToValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t))},exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t))},setTargetAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t))},cancelScheduledValues(t){assert(Number.isFinite(t))}});
class Node{constructor(){this.gain=param();this.frequency=param();this.Q=param();this.threshold=param();this.knee=param();this.ratio=param();this.stops=0}connect(){}disconnect(){}start(t){assert(Number.isFinite(t));sources.push(this)}stop(t){assert(Number.isFinite(t));this.stops++;this.stopTime=t}}
class Context{constructor(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={}}createGain(){return new Node()}createDynamicsCompressor(){return new Node()}createOscillator(){return new Node()}createBufferSource(){return new Node()}createBiquadFilter(){return new Node()}createConvolver(){return new Node()}createBuffer(c,n){return {getChannelData:()=>new Float32Array(n)}}resume(){return Promise.resolve()}}
const c={window:{AudioContext:Context},localStorage:{getItem:()=>null,setItem(){}},Math,Set,console,setTimeout:fn=>fn(),document:{getElementById(){}},performance:{now:()=>0},requestAnimationFrame(){},cancelAnimationFrame(){}};vm.createContext(c);c.window.PoggI18n={t:k=>k,word:k=>k}; /* text is tested in tests/i18n.cjs */ vm.runInContext(fs.readFileSync(root+'bundles.js','utf8'),c);vm.runInContext(fs.readFileSync(root+'sounds.js','utf8'),c);vm.runInContext(fs.readFileSync(root+'adventures.js','utf8'),c);vm.runInContext(fs.readFileSync(root+'more-adventures.js','utf8'),c);vm.runInContext(fs.readFileSync(root+'animals.js','utf8'),c);vm.runInContext(fs.readFileSync(root+'emotions.js','utf8'),c);vm.runInContext(fs.readFileSync(root+'baby.js','utf8'),c);vm.runInContext(fs.readFileSync(root+'bundle-adventures.js','utf8'),c);vm.runInContext(fs.readFileSync(root+'natural-motion.js','utf8'),c);vm.runInContext(fs.readFileSync(root+'premium.js','utf8'),c);
const audio=c.window.PoggAudio,scenes=c.window.PoggScenes;const keys=Object.keys(scenes.durations);const BUNDLED=3*(c.window.POGG_BUNDLES||[]).length,TOTAL=91+BUNDLED;assert.equal(keys.length,TOTAL);
for(const k of keys){const before=sources.length;audio.play(k,scenes.durations[k],scenes.cues[k]);if(audio.isQuiet(k))assert.equal(sources.length,before,k+' must stay silent');else assert(sources.length>before,k);for(const [at]of scenes.cues[k])assert(at>0&&at<1);audio.stop();assert(sources.slice(before).every(n=>n.stops===2&&n.stopTime===.065),k)}
const before=sources.length;audio.setMuted(true);audio.play('bell',4800,scenes.cues.bell);assert.equal(before,sources.length);audio.setMuted(false);audio.play('bell',4800,scenes.cues.bell);assert(sources.length>before);audio.stop();assert(events>0);
console.log('PASS: '+TOTAL+' sound schedules with ambience; finite node parameters; 65 ms fade-out cancellation; mute/unmute; exact scene coverage (90 free + '+BUNDLED+' bundle actions + hidden think).');

vm.runInContext(fs.readFileSync(root+'actions.js','utf8'),c);
assert.deepEqual(Object.keys(c.window.POGG_ACTIONS).sort(),Object.keys(scenes.durations).sort());
function finite(value){if(typeof value==='number')assert(Number.isFinite(value));else if(value&&typeof value==='object')Object.values(value).forEach(finite);else if(typeof value==='string')assert(!/NaN|Infinity|undefined/.test(value));}
for(const [key,def]of Object.entries(c.window.PoggAdventures)){
 assert(fs.existsSync(root+'backgrounds/'+key+'.svg'),key);
 for(let i=0;i<=100;i++){const q=i/100;finite(def.pose({a:Math.sin(q*Math.PI),q,p:q,s:Math.sin(q*Math.PI*8)}));}
}
for(const [key,def]of Object.entries(c.window.PoggAdventures)){
 const used=new Set();for(let i=0;i<=40;i++){const q=i/40;Object.keys(def.pose({a:Math.sin(q*Math.PI),q,p:q,s:Math.sin(q*Math.PI*8)}).fx||{}).forEach(k=>used.add(k));}
 for(const id of used)assert(def.stage.includes('id="'+id+'"'),key+': pose animates #'+id+' but the stage has no such element');
}
assert(c.window.POGG_ACTIONS.think.hidden,'think must be hidden from the picture cards');
assert.equal(Object.values(c.window.POGG_ACTIONS).filter(x=>!x.hidden).length,90+BUNDLED);
for(const [k,v]of Object.entries(c.window.POGG_ACTIONS))assert(v.icon&&v.scene,k+' needs icon and scene (its message lives in i18n: tests/i18n.cjs)');
console.log('PASS: every action has a scene; sampled choreography poses contain finite coordinates; all background assets exist.');

const cueTypes=new Set([...fs.readFileSync(root+'sounds.js','utf8').matchAll(/case '([^']+)'/g)].map(m=>m[1]));
for(const [key,cues]of Object.entries(scenes.cues))for(const [,type]of cues)assert(cueTypes.has(type),key+': missing '+type);
console.log('PASS: all animation sound cues have an implemented effect.');
const M=c.window.PoggMotion;
assert.equal(M.ease(0),0);assert.equal(M.ease(1),1);
assert(M.ease(.001)<1e-7);assert(1-M.ease(.999)<1e-7);
for(let i=0;i<60;i++)assert.equal(M.stride(i/100,0,false).y,0,'Walking support foot should stay planted');
for(const time of [.27,.44,.57,.75]){
 const pose=c.window.PoggAdventures.jump.pose({p:time,q:time,a:1,s:0});
 assert(Math.abs(pose.y)<.01,'Jump must meet the floor at takeoff/landing');
}
for(const key of ['hide','slide','cycle','walk','run']){
 const a=c.window.PoggAdventures[key].pose({p:.5,q:.57-1e-6,a:1,s:0});
 const b=c.window.PoggAdventures[key].pose({p:.5,q:.57+1e-6,a:1,s:0});
 for(const axis of ['x','y','rot'])assert(Math.abs((a[axis]||0)-(b[axis]||0))<.01,key+' must not snap');
}
console.log('PASS: eased starts/stops, planted walking feet, jump contact timing, and continuous motion through former snap points.');
for(const key of keys)assert(audio.musicFor(key),key+' needs a soundtrack');
const html=fs.readFileSync(root+'index.html','utf8');
for(const id of ['actionWord','musicMood'])assert.equal(html.split('id="'+id+'"').length-1,1,id+' must exist once');
assert(html.indexOf('id="actionWord"')<html.indexOf('class="scene"'),'Action label must be outside the scene');
console.log('PASS: '+TOTAL+' soundtrack assignments and a separate action-label row.');

for(const who of ['pogg','milo','luna','pip','ziggy','log','nate','nat','zeca','otto','dessa','paul']){audio.setCharacter(who);for(const k of ['wave','laugh','dog','cat','shout','sing','yawn','sneeze','dino','karate','kite','think']){const b=sources.length;audio.play(k,scenes.durations[k],scenes.cues[k]);assert(sources.length>b,who+' '+k);audio.stop();}}
audio.setCharacter('pogg');
console.log('PASS: cute vocal synth plays for all five characters without invalid audio parameters.');

// Every browser script must at least compile (catches typos in the newest files without a browser).
for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync(root+f,'utf8'),{filename:f});
console.log('PASS: all dist scripts compile.');
// Profiles namespace every pogg-v2-* key per player, and Player 1 keeps the original keys.
{
 const store=new Map(),Storage=function(){};
 Storage.prototype.getItem=function(k){return store.has(k)?store.get(k):null};Storage.prototype.setItem=function(k,v){store.set(k,String(v))};Storage.prototype.removeItem=function(k){store.delete(k)};
 const ls=new Storage();
 const run=()=>{const w={};vm.runInContext(fs.readFileSync(root+'profiles.js','utf8'),vm.createContext({Storage,localStorage:ls,window:w,location:{reload(){}},Object,JSON,Date,Array}));return w.PoggProfiles};
 let P=run();ls.setItem('pogg-v2-coins',5);assert(store.has('pogg-v2-coins'),'Player 1 uses plain keys');
 const id=P.add('Sam','🦊');store.set('pogg-v3-active',id);P=run();assert.equal(P.active.name,'Sam');
 assert.equal(ls.getItem('pogg-v2-coins'),null,'a new player starts empty');ls.setItem('pogg-v2-coins',9);
 assert(store.has('@'+id+':pogg-v2-coins')&&store.get('pogg-v2-coins')==='5','second player is namespaced and does not touch Player 1');
}
console.log('PASS: player profiles keep progress separate.');

// Feelings: every feeling action names a face that PoggFace can draw, and crying is silent.
{
 const faces=Object.entries(c.window.PoggAdventures).filter(([,d])=>d.face);
 assert.equal(faces.length,23,'15 feelings + 8 baby actions have an expression');
 for(const [k,d] of faces)assert(c.window.PoggFace.names.includes(d.face),k+' needs a face');
 assert.deepEqual(c.window.PoggScenes.cues.cry,[],'cry has no sound cues');
}
console.log('PASS: 15 feeling actions have expressions; crying is silent.');

// Baby actions are silent on purpose.
for(const k of ['baby','stroller','babycry','babysleep','bottle','rattle','crawl','babylaugh'])assert(audio.isQuiet(k),k+' must be silent');
console.log('PASS: all eight baby actions are silent.');

{ // V4's "Classic" switch lists the original V1 actions: every key must still be a playable action
 const w={};vm.runInNewContext(fs.readFileSync(root+'actions.js','utf8'),{window:w});
 const list=[...w.POGG_CLASSIC],acts=w.POGG_ACTIONS;
 assert.equal(list.length,44);for(const k of list)assert(acts[k]&&!acts[k].hidden,k+' must be a playable action');
 console.log('PASS: classic set has 44 original playable actions.');
}

{ // every recorded effect named in sounds.js exists in sfx.js (the base64 bundle), and is a WAV
 const w={};vm.runInNewContext(fs.readFileSync(root+'sfx.js','utf8'),{window:w});
 const names=JSON.parse(fs.readFileSync(root+'sounds.js','utf8').match(/const SFX=(\{[^}]*\})/)[1]);
 for(const list of Object.values(names))for(const n of list){assert(w.POGG_SFX[n],n+' missing from sfx.js');assert.equal(Buffer.from(w.POGG_SFX[n],'base64').slice(0,4).toString(),'RIFF',n+' is not a WAV');}
 assert(fs.existsSync(root+'sfx/LICENSE.txt'),'sfx/LICENSE.txt (CC0 credits) must stay');
 console.log('PASS: all recorded effects are bundled in sfx.js with their CC0 credits.');
}
