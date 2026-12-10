/* Scenes for the purchasable packs (see bundles.js). Same pose contract as more-adventures.js:
   add(key,label,ambience,cues,pose,stage,prop,front,duration,opts) with pose({a,q,p,s}) in the 240x350 character space. */
(() => {
 const defs=window.PoggAdventures;
 const add=(key,label,ambience,cues,pose,stage='',prop='',front=false,duration=5800,o={})=>{defs[key]={label,ambience,cues,pose,stage,prop,front,duration,...o};};
 const P=(d,fill='none',stroke='#657d72',w=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const C=(x,y,r,fill,stroke='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const E=(x,y,rx,ry,fill,stroke='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const R=(x,y,w,h,fill,rx=4,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
 const G=(id,art)=>`<g id="${id}">${art}</g>`;
 const T=(x,y,size,text,fill)=>`<text x="${x}" y="${y}" font-family="DM Sans,sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;
 const cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t;
 const star=(r,fill)=>P(`M0 ${-r}L${r*.3} ${-r*.3}L${r} 0L${r*.3} ${r*.3}L0 ${r}L${-r*.3} ${r*.3}L${-r} 0L${-r*.3} ${-r*.3}Z`,fill,'none',0);
 void [add,P,C,E,R,G,T,cl,sm,mx,star];
 // (bundle scenes are added below, one block per bundle)

 /* ===== SPACE ===== */
 // ASTRONAUT: floats weightlessly in a bubble helmet, a wrench drifting past.
 add('astronaut','','night',[[.2,'wonder'],[.45,'beep'],[.72,'sparkle']],({a,q})=>{
  const f=Math.sin(q*Math.PI*2),g=Math.sin(q*Math.PI*2+1.6);
  return {x:f*8*a,y:-14*a+g*7*a,rot:f*7*a,l:[50+g*8,178+f*10],r:[190-g*8,170-f*10],headRot:-f*5*a,legs:[f*16,-f*16],mouth:q>.42&&q<.62?'open':'',fx:{tool:`translate(${196-q*34} ${70+Math.sin(q*6)*16}) rotate(${q*320})`}};
 },G('helmet',E(118,84,80,84,'#cfe8ff33','#eaf5ff',5)+P('M64 44Q84 18 120 14','none','#ffffffd0',7)+P('M52 80Q53 68 58 58','none','#ffffff99',4)+R(62,146,112,20,'#dfe3ec',10,'#9aa3b5')+C(84,156,4,'#ff6b6b')+C(118,156,4,'#ffd35c')+C(152,156,4,'#5ec2a0'))+G('tool',P('M0 0L30 -12','none','#9aa3b5',7)+C(34,-14,10,'none','#9aa3b5',5)+C(-2,2,8,'none','#9aa3b5',5)),'',true);
 // ALIEN: antennae wiggle, a bouncy "boop" wave.
 add('alien','','night',[[.18,'peek'],[.36,'beep'],[.54,'peek'],[.72,'zap']],({a,q})=>{
  const w=Math.sin(q*Math.PI*6),beat=Math.abs(Math.sin(q*Math.PI*3));
  return {r:[180+w*9,96+Math.abs(w)*7],l:[70,214],rot:Math.sin(q*Math.PI*3)*3*a,headRot:Math.sin(q*Math.PI*3)*7*a,y:-beat*4*a,mouth:beat>.7?'open':'',fx:{ant1:`rotate(${w*14} 92 26)`,ant2:`rotate(${-Math.sin(q*Math.PI*6+1)*14} 144 24)`}};
 },G('ant1',P('M92 26Q84 -14 66 -30','none','#4fa35f',5)+C(64,-33,9,'#e9ff7a','#4fa35f',3))+G('ant2',P('M144 24Q154 -16 172 -32','none','#4fa35f',5)+C(174,-35,9,'#e9ff7a','#4fa35f',3)),'',true);
 // UFO: a tractor beam lifts Pogg up toward the saucer, then sets him down.
 add('ufo','','night',[[.12,'zap'],[.28,'wonder'],[.58,'whoosh'],[.8,'land']],({a,q})=>{
  const up=sm((q-.12)/.38)*(1-sm((q-.62)/.3)),w=Math.sin(q*Math.PI*8);
  return {y:-86*up,rot:Math.sin(q*Math.PI*4)*8*up,headRot:w*4*up,l:[mx(70,62,up)+w*4*up,mx(222,72,up)],r:[mx(176,178,up)-w*4*up,mx(222,66,up)],legs:[-18*up+w*6*up,16*up-w*6*up],mouth:up>.3?'open':'',fx:{beam:`translate(118 0) scale(${1+.05*Math.sin(q*40)} 1) translate(-118 0)`,ufo:`translate(0 ${Math.sin(q*Math.PI*6)*3})`,sparks:`translate(0 ${-up*60-q*20})`}};
 },G('beam',P('M92 -48L24 334H212L144 -48Z','#fff5a05a','none',0))+G('ufo',E(118,-62,88,20,'#aab6cf','#7a87a4',3)+E(118,-78,42,26,'#dff3ff99','#9fc6e6',3)+C(66,-60,5,'#ffd35c')+C(94,-52,5,'#ff9d4a')+C(142,-52,5,'#ff9d4a')+C(170,-60,5,'#ffd35c')+P('M56 -50Q118 -34 180 -50','none','#6f7c99',3))+G('sparks',C(70,300,3,'#fffbe0')+C(150,260,3,'#fffbe0')+C(100,230,2.5,'#fffbe0')+C(170,320,2.5,'#fffbe0')+C(60,200,2,'#fffbe0')),'',false,5800,{fixed:true});

 /* ===== CIRCUS ===== */
 const ball=(id,c)=>G(id,C(0,0,13,c,'#00000033',2)+C(-4,-5,4,'#ffffff88'));
 // JUGGLE: a three-ball cascade between his hands.
 add('juggle','','music',[[.15,'swish'],[.3,'swish'],[.45,'swish'],[.6,'swish'],[.85,'tada']],({a,q})=>{
  const rate=q*2.4,bob=Math.sin(rate*Math.PI*2)*6,fx={};
  [0,1,2].forEach(i=>{const ph=(rate+i/3)%1,dir=Math.floor(rate+i/3)%2,s=sm((ph-.3)/.4),x=dir?mx(44,192,s):mx(192,44,s);fx['b'+i]=`translate(${x} ${206-Math.sin(ph*Math.PI)*236})`;});
  return {l:[46,208+bob],r:[190,208-bob],headRot:Math.sin(rate*Math.PI*2)*5*a,y:-Math.abs(bob)*.3,mouth:'',fx};
 },ball('b0','#e5614f')+ball('b1','#ffd35c')+ball('b2','#4f86c6'),'',true);
 // CLOWN: red nose that honks, rainbow wig and floppy shoes.
 add('clown','','music',[[.2,'horn'],[.4,'horn'],[.6,'giggle'],[.8,'horn']],({a,p})=>{
  const bump=x=>Math.exp(-(x*x)/(2*.018*.018)),h=Math.max(bump(p-.22),bump(p-.42),bump(p-.82));
  return {r:[mx(180,128,h),mx(200,104,h)],l:[58,mx(214,196,h)+Math.sin(p*40)*3],headRot:Math.sin(p*Math.PI*6)*5*a,y:-h*5,sy:1-h*.03,mouth:h>.3?'open':'',fx:{nose:`translate(116 96) scale(${1+h*.5}) translate(-116 -96)`}};
 },G('nose',C(116,96,11,'#e5333f','#a01f2a',2)+C(112,92,3.5,'#ffffffaa'))+C(54,44,26,'#ff8a3d')+C(36,70,20,'#ffd35c')+C(186,44,26,'#5ec2a0')+C(204,70,20,'#5f9bff')+E(88,336,44,16,'#ff7a3d','#b34e1a',3)+E(150,336,44,16,'#ff7a3d','#b34e1a',3)+C(88,332,9,'#ffd35c')+C(150,332,9,'#ffd35c'),'',true);
 // UNICYCLE: pedals around a wheel, wobbling and waving his arms to stay up.
 add('unicycle','','music',[[.2,'squeak'],[.4,'roll'],[.6,'squeak'],[.82,'cheer']],({a,q})=>{
  const turn=q*Math.PI*6,w=Math.sin(q*Math.PI*5);
  return {x:w*12*a,y:-34*a,rot:w*9*a,l:[46+w*10,160+Math.cos(turn)*14],r:[190+w*10,160-Math.cos(turn)*14],feet:[[94,330+16*Math.sin(turn),0],[142,330-16*Math.sin(turn),0]],headRot:-w*6*a,mouth:Math.abs(w)>.8?'open':'',fx:{spokes:`rotate(${q*540} 118 296)`}};
 },G('tire',C(118,296,52,'none','#3a4650',10))+G('spokes',P('M66 296H170M118 244V348M81 259L155 333M155 259L81 333','none','#9aa8b0',3))+P('M118 296V240','none','#6b7780',7)+E(118,240,28,8,'#e5614f','#a8402f',3),'',false,5800,{back:true});

 /* ===== PIRATES ===== */
 // SWORD: slashing cutlass, eye patch and bandana, sparks when blades clash.
 add('sword','','sea',[[.2,'swish'],[.34,'clash'],[.5,'swish'],[.62,'clash'],[.8,'hiyah']],({a,q})=>{
  const w=Math.sin(q*Math.PI*4),hit=Math.max(0,Math.sin(q*Math.PI*4+1.2));
  return {r:[204+w*12,150-Math.cos(q*Math.PI*4)*20],l:[64,206],propPoint:[204+w*12,150-Math.cos(q*Math.PI*4)*20],propAngle:-15+w*50,rot:w*4*a,x:w*6*a,headRot:-w*5*a,mouth:hit>.8?'open':'',fx:{spark:`translate(222 ${56-hit*8}) scale(${hit>.85?1:.01})`}};
 },G('spark',star(14,'#ffe27a'))+E(91,63,19,16,'#2a2420')+P('M60 34Q118 62 178 58','none','#2a2420',4)+P('M64 30Q116 4 172 28Q168 40 118 24Q86 24 64 30Z','#d94a3f','#8f2e2e',2),P('M0 0V-84M-15 -2H15','none','#cfd8dc',7)+P('M0 -84Q12 -78 10 -52','none','#cfd8dc',5)+R(-4,-2,8,24,'#8a5a2a',3),true);
 // PLANK: tiptoes along a plank over the sea, wobbles, splashes and bobs back up.
 add('plank','','sea',[[.2,'creak'],[.4,'gasp'],[.58,'whoosh'],[.7,'splash'],[.9,'giggle']],({a,q})=>{
  const w=Math.sin(q*Math.PI*7),fall=sm((q-.55)/.18)*(1-sm((q-.78)/.2));
  return {rot:w*(8+fall*8),y:fall*42,l:[44+w*14,150-Math.abs(w)*16],r:[192+w*14,150-Math.abs(w)*16],headRot:-w*6,mouth:q>.35?'open':'',eyes:'',fx:{splash:`translate(118 336) scale(${.4+fall*1.1})`,water:`translate(0 ${Math.sin(q*9)*2})`}};
 },G('water',R(-30,338,320,60,'#3f8fb0',0)+P('M-30 340q25 -10 50 0t50 0t50 0t50 0t50 0t50 0','none','#d7f1f8',4))+R(-20,330,200,12,'#a8783f',3)+P('M-20 336H180','none','#7a5528',2)+G('splash',P('M-30 0q-6 -30 -16 -34M-10 0q-2 -40 -8 -50M10 0q2 -40 8 -50M30 0q6 -30 16 -34','none','#e8fbff',5)+C(-40,-30,5,'#e8fbff')+C(0,-52,6,'#e8fbff')+C(44,-30,5,'#e8fbff')),'',false,5800,{back:true});
 // CANNON: light the fuse, cover your ears, BOOM, smoke and a flying cannonball.
 add('cannon','','sea',[[.2,'crackle'],[.5,'boom'],[.6,'whoosh'],[.85,'cheer']],({a,q})=>{
  const fire=sm((q-.48)/.04),after=cl((q-.5)/.3),ears=sm((q-.2)/.15)*(1-sm((q-.56)/.1));
  return {l:[mx(70,60,ears),mx(214,100,ears)],r:[mx(166,176,ears),mx(226,100,ears)],headRot:-fire*4*a+(1-ears)*0,y:fire*(1-after)*-4,mouth:fire>.5&&after<.4?'open':'',fx:{cannon:`translate(${-fire*(1-sm(after*3))*12} 0)`,ball:`translate(${fire*after*260} ${-fire*after*90+after*after*70})`,smoke:`translate(${after*40} ${-after*30}) scale(${.2+after*1.6})`,fuse:`scale(${1-fire})`}};
 },G('cannon',E(196,300,22,22,'#3a4650')+E(196,300,10,10,'#8a97a0')+R(160,246,70,34,'#46525a',16)+R(222,250,12,26,'#2f383e',4)+C(170,262,5,'#2a3238'))+G('ball',C(238,262,12,'#2a2f35'))+G('smoke',C(244,262,18,'#d9dde0')+C(262,244,14,'#e7eaec')+C(250,230,10,'#f2f4f5'))+G('fuse',P('M176 246Q170 232 176 222','none','#c9a97a',4)+star(8,'#ffb84a').replace('<path','<path transform="translate(176 220)"')),'',false,5800,{});

 /* ===== SUPER HEROES ===== */
 // CAPE: hands on hips, chest out, a red cape flapping in the wind.
 add('cape','','wind',[[.2,'whoosh'],[.4,'whoosh'],[.7,'tada']],({a,q})=>{
  const f=Math.sin(q*Math.PI*6);
  return {l:[70,222],r:[166,222],headRot:-4*a,sy:1+.02*a,y:Math.abs(f)*-2,fx:{cape:`translate(118 140) scale(${1+f*.1} ${1+Math.abs(f)*.04}) rotate(${f*3}) translate(-118 -140)`}};
 },G('cape',P('M70 150Q30 230 56 330Q118 350 180 330Q206 230 166 150Z','#d94a3f','#9a2f2a',3)+P('M80 160Q62 240 76 320','none','#ef7a6c',4)),star(15,'#ffd35c').replace('<path','<path transform="translate(118 206)"')+C(118,206,22,'none','#ffd35c',3),false,5800,{back:true});
 // LASER: eye beams knock over a stack of cans.
 add('laser','','wind',[[.2,'zap'],[.32,'zap'],[.5,'crack'],[.68,'tada']],({a,q})=>{
  const on=sm((q-.18)/.06)*(1-sm((q-.5)/.06)),hit=sm((q-.45)/.1),fall=sm((q-.5)/.25);
  const ang1=Math.atan2(120-63,232-91)*180/Math.PI,len1=Math.hypot(232-91,120-63),ang2=Math.atan2(120-64,232-140)*180/Math.PI,len2=Math.hypot(232-140,120-64);
  return {l:[70,222],r:[166,222],headRot:-3*a,mouth:on>.5?'open':'',fx:{beam1:`translate(91 63) rotate(${ang1}) scale(${on*len1/100} 1)`,beam2:`translate(140 64) rotate(${ang2}) scale(${on*len2/100} 1)`,cans:`translate(${fall*40} ${fall*Math.max(0,1-fall)*-30}) rotate(${fall*80} 232 330)`,flash:`translate(232 120) scale(${hit*(1-fall)*1.4+.01})`}};
 },G('beam1',R(0,-3,100,6,'#ff3d57',3))+G('beam2',R(0,-3,100,6,'#ff3d57',3))+G('cans',R(218,300,28,30,'#6aa0d8',4)+R(218,270,28,30,'#e5614f',4)+R(218,240,28,30,'#ffd35c',4))+G('flash',star(26,'#fff3a0')),'',true);
 // FLEX: double-biceps pose, shaking, with sparkles and a sweat drop.
 add('flex','','wind',[[.2,'grr'],[.4,'whack'],[.55,'grr'],[.8,'cheer']],({a,q})=>{
  const sh=Math.sin(q*Math.PI*18)*2.5,pump=.5+.5*Math.sin(q*Math.PI*4);
  return {l:[48+sh,mx(150,128,pump)],r:[188-sh,mx(150,128,pump)],sx:1+pump*.02*a,sy:1+pump*.015*a,headRot:sh*.6,mouth:pump>.6?'open':'',fx:{sp1:`translate(40 40) rotate(${q*360})`,sp2:`translate(200 60) rotate(${-q*360})`,sweat:`translate(0 ${q*30%30})`}};
 },G('sp1',star(12,'#ffd35c'))+G('sp2',star(10,'#fff3a0'))+G('sweat',P('M176 40q-6 12 0 16q6 -4 0 -16Z','#8fd3f4','#5fa9d0',2)),'',true);
 /* ===== JUNGLE ===== */
 // VINE: swings across on a vine hanging from a fixed branch.
 add('vine','','park',[[.15,'whoosh'],[.35,'hey'],[.55,'whoosh'],[.8,'cheer']],({a,q})=>{
  const th=Math.sin(q*Math.PI*2)*.5*a,L=190;
  return {x:L*Math.sin(th)*.683,y:L*(Math.cos(th)-1)*.683*1,rot:th*57.3*.9,l:[104,74],r:[134,74],legs:[-th*40,-th*40],headRot:th*10,mouth:q>.3&&q<.5?'open':'',fx:{rope:`rotate(${th*57.3} 118 -120)`}};
 },G('rope',P('M118 -120L118 70','none','#5a8a3a',7)+P('M118 -120L118 70','none','#7fb256',3)+C(118,-124,9,'#5a8a3a')+P('M108 -104q-10 12 0 24M128 -92q10 12 0 24','none','#3e7a2e',4)),'',false,5800,{fixed:true});
 // ROAR: a lion mane behind his head, a huge roar with sound waves.
 add('roar','','park',[[.25,'roar'],[.5,'roar'],[.78,'cheer']],({a,q})=>{
  const r=Math.max(0,Math.sin(q*Math.PI*2.2)),sh=Math.sin(q*Math.PI*30);
  return {l:[48,152-r*10],r:[190,152-r*10],headRot:-r*6+sh*1.2*r,sy:1+r*.03,y:-r*3,mouth:r>.25?'open':'',fx:{waves:`translate(118 120) scale(${.5+r*1.1}) translate(-118 -120)`,mane:`translate(118 84) scale(${1+r*.05}) translate(-118 -84)`}};
 },G('mane',C(118,84,102,'#e8963d','#b86a24',4)+Array.from({length:12},(_,i)=>C(118+Math.cos(i*Math.PI/6)*96,84+Math.sin(i*Math.PI/6)*96,20,'#e8963d','#b86a24',3)).join('')+C(48,10,22,'#e8963d','#b86a24',3)+C(188,10,22,'#e8963d','#b86a24',3))+G('waves',P('M222 90q22 30 0 60M244 70q34 50 0 100','none','#ffb45e',5)+P('M14 90q-22 30 0 60M-8 70q-34 50 0 100','none','#ffb45e',5)),'',false,5800,{back:true});
 // GORILLA: alternating chest pounding with brow ridge and dust puffs.
 add('gorilla','','park',[[.2,'thud'],[.3,'thud'],[.4,'thud'],[.5,'thud'],[.62,'thud'],[.78,'roar']],({a,q})=>{
  const hit=q*Math.PI*4,h1=Math.max(0,Math.sin(hit)),h2=Math.max(0,-Math.sin(hit));
  return {l:[mx(56,106,h1),mx(196,204,h1)],r:[mx(180,132,h2),mx(196,204,h2)],y:-(h1+h2)*-3,sy:1-(h1+h2)*.02,headRot:(h2-h1)*4*a,rot:(h2-h1)*2,mouth:'open',fx:{puff1:`translate(0 ${-h1*8}) scale(${h1})`,puff2:`translate(0 ${-h2*8}) scale(${h2})`}};
 },P('M60 52Q118 20 176 52Q150 40 118 42Q86 40 60 52Z','#4a3b32','#2b2220',4)+E(118,204,36,26,'#6b584c','#4a3b32',3)+G('puff1',C(70,196,8,'#e8e0d0')+C(56,208,6,'#e8e0d0'))+G('puff2',C(166,196,8,'#e8e0d0')+C(180,208,6,'#e8e0d0')),'',true);

 /* ===== WINTER ===== */
 // SNOWBALL: pack it, wind up, throw it at a snowy pine.
 const handAt=q=>{const wind=sm(q/.4),thr=sm((q-.42)/.1),back=sm((q-.55)/.2);return [mx(mx(176,206,wind),mx(150,176,back),thr),mx(mx(206,96,wind),mx(150,206,back),thr)];};
 add('snowball','','wind',[[.2,'crunch'],[.5,'whoosh'],[.62,'splat'],[.85,'cheer']],({a,q})=>{
  const h=handAt(q),rel=cl((q-.5)/.16),flying=q>.5&&q<.66?1:0,bx=q<=.5?h[0]:mx(150,215,rel),by=q<=.5?h[1]:mx(150,138,rel)-Math.sin(rel*Math.PI)*26,hit=q>.64?sm((q-.64)/.05)*(1-sm((q-.8)/.1)):0;
  return {r:h,l:[70,214],rot:-sm(q/.4)*4*a,headRot:-3*a,mouth:q>.45&&q<.6?'open':'',fx:{ball:`translate(${q>.64?-99:bx} ${q>.64?-99:by})`,splat:`translate(218 138) scale(${hit*1.2+.01})`}};
 },G('ball',C(0,0,10,'#fff','#b9d2e8',3))+G('splat',star(18,'#ffffff').replace('<path','<path stroke="#b9d2e8" stroke-width="2"'))+P('M222 330V120','none','#6b4a2c',7)+P('M222 120l-42 76h84zM222 160l-52 84h104zM222 200l-60 90h120z','#2f6a54')+P('M190 190q32 -10 64 0M184 232q38 -12 76 0','none','#ffffff',6)+P('M84 150q34 12 68 0q4 16 -34 18t-34 -18Z','#d94a3f','#8f2e2e',3)+P('M72 30Q118 -6 164 30Q164 44 118 40T72 44Z','#4f86c6','#2f5f96',3)+C(118,-6,10,'#ffffff'),true);
 // SKI: slalom down the slope, skis on his feet and a pole in each hand.
 add('ski','','wind',[[.15,'whoosh'],[.35,'swish'],[.55,'whoosh'],[.75,'swish'],[.9,'cheer']],({a,q})=>{
  const sw=Math.sin(q*Math.PI*4),l=[64,206+Math.abs(sw)*4],r=[172,206+Math.abs(sw)*4];
  return {x:sw*34*a,rot:sw*10*a,sy:1-.05*a,y:Math.abs(sw)*-2,l,r,headRot:-sw*6,legs:[sw*6,sw*6],mouth:Math.abs(sw)>.9?'open':'',fx:{pole1:`translate(${l[0]} ${l[1]}) rotate(${sw*6})`,pole2:`translate(${r[0]} ${r[1]}) rotate(${sw*6})`,flakes:`translate(${-q*80%80} ${q*60%60})`}};
 },G('pole1',P('M0 0L-8 128','none','#8a97a0',5)+C(-8,128,9,'none','#8a97a0',3))+G('pole2',P('M0 0L8 128','none','#8a97a0',5)+C(8,128,9,'none','#8a97a0',3))+R(56,336,70,8,'#d94a3f',4)+R(112,336,70,8,'#d94a3f',4)+G('flakes',C(30,60,3,'#fff')+C(200,90,3,'#fff')+C(110,30,2.5,'#fff')+C(160,200,3,'#fff')+C(50,160,2.5,'#fff')),'',true);
 // SNOWMAN: roll up three snowballs, add a carrot nose and a top hat.
 add('snowman','','wind',[[.15,'crunch'],[.35,'crunch'],[.55,'crunch'],[.75,'pop'],[.9,'cheer']],({a,q})=>{
  const s1=sm((q-.05)/.18),s2=sm((q-.28)/.18),s3=sm((q-.5)/.16),s4=sm((q-.7)/.12),push=Math.max(0,Math.sin(q*Math.PI*10))*(q<.62?1:0),reach=sm((q-.66)/.1)*(1-sm((q-.86)/.1));
  return {r:[mx(mx(176,196,push),178,reach),mx(mx(220,214,push),112,reach)],l:[70,214],rot:push*2*a,headRot:-3*a+reach*-4,mouth:q>.84?'open':'',fx:{b1:`translate(204 308) scale(${s1}) translate(-204 -308)`,b2:`translate(204 264) scale(${s2}) translate(-204 -264)`,b3:`translate(204 230) scale(${s3}) translate(-204 -230)`,face:`translate(204 230) scale(${s4}) translate(-204 -230)`}};
 },G('b1',C(204,308,30,'#fff','#b9d2e8',3))+G('b2',C(204,264,22,'#fff','#b9d2e8',3))+G('b3',C(204,230,16,'#fff','#b9d2e8',3))+G('face',C(198,226,2.5,'#2a2420')+C(210,226,2.5,'#2a2420')+P('M204 232L228 236L204 239Z','#ff9d4a','none',0)+R(192,206,24,5,'#2a2420',2)+R(197,192,14,16,'#2a2420',2)),'',false);

 /* ===== WIZARD ===== */
 // POTION: stir a bubbling cauldron with a big spoon, wizard hat on.
 add('potion','','night',[[.2,'fizz'],[.4,'bubble'],[.6,'fizz'],[.8,'pop']],({a,q})=>{
  const c=q*Math.PI*6,sx=Math.cos(c)*18,sy=Math.sin(c)*5,fx={};
  [0,1,2,3].forEach(i=>{const ph=(q*2.5+i/4)%1;fx['bub'+i]=`translate(${96+i*22+Math.sin(ph*9)*5} ${250-ph*70}) scale(${.5+ph*.7})`;});
  fx.puff=`translate(118 230) scale(${.6+Math.abs(Math.sin(q*Math.PI*3))*.5})`;
  return {r:[132+sx,232+sy],l:[100,238],propPoint:[132+sx,232+sy],propAngle:Math.sin(c)*12,headRot:Math.sin(c)*4*a,mouth:'',fx};
 },G('puff',C(0,-14,18,'#9be58a',.0)+C(-12,-4,14,'#9be58a88')+C(12,-8,16,'#9be58a88'))+G('bub0',C(0,0,7,'#c8ffb8','#6fcf5f',2))+G('bub1',C(0,0,6,'#c8ffb8','#6fcf5f',2))+G('bub2',C(0,0,8,'#c8ffb8','#6fcf5f',2))+G('bub3',C(0,0,5,'#c8ffb8','#6fcf5f',2))+P('M62 258Q62 336 118 338T174 258Z','#2f3a40','#1c2428',4)+E(118,258,56,10,'#4fbf5a','#1c2428',3)+R(54,252,128,10,'#3b474d',5)+P('M64 24Q118 8 172 26L150 -26Q118 -48 86 -26Z','#6a4fc4','#43329a',3)+R(58,22,120,12,'#5a40b0',6)+star(9,'#ffe27a').replace('<path','<path transform="translate(118 8)"'),P('M0 0V-62','none','#8a5a2a',7)+C(0,-66,8,'#8a5a2a'),true);
 // BROOM: flies on a broom, trailing sparkles.
 add('broom','','night',[[.2,'whoosh'],[.4,'wonder'],[.6,'whoosh'],[.8,'sparkle']],({a,q})=>{
  const b=Math.sin(q*Math.PI*3);
  return {x:Math.sin(q*Math.PI*2)*18*a,y:(-46+b*6)*a,rot:-8*a+b*3,l:[66,268],r:[170,262],legs:[16+b*8,-10-b*8],headRot:-b*4,mouth:'',fx:{trail:`translate(${-q*50%50} 0)`,bristles:`rotate(${b*5} 214 266)`}};
 },R(26,262,176,9,'#a8783f',4)+G('bristles',P('M200 258Q244 244 252 266Q244 288 200 276Z','#d9b25a','#a07a2a',3)+P('M214 262H246M214 270H246','none','#a07a2a',2))+G('trail',star(9,'#ffe27a').replace('<path','<path transform="translate(8 290)"')+star(7,'#fff3a0').replace('<path','<path transform="translate(-26 276)"')+star(6,'#ffe27a').replace('<path','<path transform="translate(-58 300)"')),P('M62 24Q118 8 174 26L152 -26Q118 -48 84 -26Z','#6a4fc4','#43329a',3)+R(56,22,124,12,'#5a40b0',6),false);
 // DRAGON: horns, head spikes, then a puff of friendly fire and smoke.
 add('dragon','','night',[[.2,'inhale'],[.38,'roar'],[.5,'crackle'],[.82,'cheer']],({a,q})=>{
  const br=sm((q-.3)/.12)*(1-sm((q-.62)/.16)),pre=sm(q/.3)*(1-sm((q-.32)/.06));
  return {l:[56,160],r:[182,160],headRot:-pre*10+br*6,sy:1+pre*.04-br*.02,y:-br*2,mouth:br>.1||pre>.3?'open':'',fx:{flame:`translate(120 130) rotate(-6) scale(${br*1.3+.01} ${.7+br*.5})`,smoke:`translate(${br*30} ${-br*34}) scale(${br+.01})`}};
 },P('M70 36L58 -4L88 22Z','#d94a3f','#8f2e2e',3)+P('M166 36L178 -4L148 22Z','#d94a3f','#8f2e2e',3)+P('M96 16L104 -4L112 12L120 -8L128 12L136 -4L140 16','none','#4fa35f',5)+G('flame',P('M0 0C30 -30 70 -26 100 0C70 26 30 30 0 0Z','#ff9d3a','#e0561f',3)+P('M10 0C34 -14 56 -12 74 0C56 12 34 14 10 0Z','#ffe27a'))+G('smoke',C(150,110,12,'#9aa3a8')+C(168,92,10,'#b9c1c5')+C(184,76,8,'#d3d9dc')),'',true);
 /* ===== DANCE FLOOR ===== */
 // ROBOT: stiff, step-by-step moves with a chest panel of blinking lights.
 const rpose=[[[48,150],[190,206]],[[48,206],[190,150]],[[62,118],[176,118]],[[44,176],[194,176]]];
 add('robodance','','music',[[.15,'gears'],[.3,'beep'],[.45,'gears'],[.6,'beep'],[.8,'tada']],({a,q})=>{
  const step=q*8,i=Math.floor(step)%4,f=sm((step%1)*5),A0=rpose[i],B0=rpose[(i+3)%4],lt=Math.floor(step*2)%3;
  return {l:[mx(B0[0][0],A0[0][0],f),mx(B0[0][1],A0[0][1],f)],r:[mx(B0[1][0],A0[1][0],f),mx(B0[1][1],A0[1][1],f)],headRot:(i%2?1:-1)*8*sm((step%1)*5)*a,rot:(i%2?1:-1)*2*a,y:-(step%1<.15?3:0),mouth:'',fx:{l0:`scale(${lt===0?1:.01})`,l1:`scale(${lt===1?1:.01})`,l2:`scale(${lt===2?1:.01})`}};
 },R(84,186,68,48,'#aab6c0',6,'#6f7c88')+G('l0',C(100,200,6,'#ff5a5a'))+G('l1',C(118,200,6,'#ffd35c'))+G('l2',C(136,200,6,'#5ec2a0'))+R(96,214,44,8,'#6f7c88',3)+P('M118 22V-14','none','#8a97a0',5)+C(118,-18,8,'#ff5a5a'),'',true);
 // DISCO: finger-pointing poses under a spinning mirror ball.
 add('disco','','music',[[.2,'beat'],[.35,'sparkle'],[.5,'beat'],[.65,'sparkle'],[.82,'cheer']],({a,q})=>{
  const w=Math.sin(q*Math.PI*4),up=sm(w*3+.5),dn=1-up;
  return {l:[mx(60,52,dn),mx(220,72,dn)],r:[mx(176,196,up),mx(220,70,up)],rot:w*6*a,x:w*10*a,y:-Math.abs(w)*3,headRot:-w*6,legs:[w*8,w*8],mouth:'',fx:{ball:`rotate(${q*480} 118 -66)`,spots:`translate(${Math.sin(q*Math.PI*4)*60} 0)`}};
 },G('ball',P('M118 -120V-92','none','#9aa6c4',3)+C(118,-66,28,'#dfe6f5','#9aa6c4',2)+P('M92 -76H144M90 -64H146M94 -52H142M118 -94V-38M104 -92Q96 -66 104 -40M132 -92Q140 -66 132 -40','none','#9aa6c4',1.5)+star(10,'#fff').replace('<path','<path transform="translate(150 -90)"'))+G('spots',E(60,336,24,7,'#ff5fa8aa')+E(180,336,24,7,'#5fd0ffaa')+E(118,338,22,6,'#ffd35caa')),'',false,5800,{fixed:true});
 // BREAKDANCE: toprock sway, then a wheel-like spin with legs wide.
 add('breakdance','','music',[[.2,'beat'],[.38,'whoosh'],[.52,'whoosh'],[.66,'whoosh'],[.9,'cheer']],({a,q})=>{
  const top=1-sm((q-.3)/.1),spin=sm((q-.35)/.45)*(1-sm((q-.82)/.14)),w=Math.sin(q*Math.PI*8);
  return {x:w*8*top*a,rot:w*6*top+sm((q-.35)/.45)*1080,y:-spin*20,l:[mx(52,50,spin)+w*4*top,mx(196,150,spin)],r:[mx(184,186,spin)-w*4*top,mx(196,150,spin)],legs:[spin*40+w*6*top,-spin*40-w*6*top],headRot:-w*5*top,mouth:spin>.3?'open':''};
 },'','',false,5800,{});

 /* ===== CHEF ===== */
 // PIZZA: tosses a spinning dough, chef hat and apron on.
 add('pizza','','room',[[.15,'swish'],[.3,'whoosh'],[.45,'swish'],[.6,'whoosh'],[.8,'tada']],({a,q})=>{
  const rate=q*2.6,ph=rate%1,up=Math.sin(ph*Math.PI),toss=q<.8?1:0;
  return {l:[96,mx(206,176,up*toss)],r:[140,mx(206,176,up*toss)],headRot:Math.sin(rate*Math.PI*2)*4*a,mouth:'',fx:{dough:`translate(118 ${q<.8?208-up*236:208}) scale(1 ${q<.8?Math.abs(Math.cos(ph*Math.PI*4))*.8+.2:1}) rotate(${q<.8?ph*180:0})`}};
 },G('dough',E(0,0,36,14,'#f1d19a','#cfa561',3)+E(0,0,28,10,'#e8584a')+C(-10,-2,4,'#ffe27a')+C(8,2,4,'#7bbf5a')+C(14,-4,3,'#ffe27a'))+R(86,196,64,66,'#ffffff',8,'#dcdcdc')+P('M64 22Q70 -14 94 -10Q104 -36 132 -28Q160 -34 168 -4Q184 8 178 28Q118 38 64 22Z','#ffffff','#d9d4c8',3)+R(66,24,108,12,'#f1ede3',6),'',true);
 // ICECREAM: licks a three-scoop cone, then gets brain freeze.
 add('icecream','','room',[[.2,'sip'],[.33,'sip'],[.46,'sip'],[.62,'brr'],[.85,'sigh']],({a,q})=>{
  const lick=Math.max(0,Math.sin(q*Math.PI*6))*(q<.5?1:0),frz=sm((q-.52)/.08)*(1-sm((q-.86)/.1)),sh=Math.sin(q*Math.PI*30)*frz;
  const r=[mx(mx(168,134,lick),178,frz),mx(mx(206,118,lick),94,frz)];
  return {r,l:[mx(70,60,frz),mx(214,92,frz)],propPoint:[mx(r[0],-999,frz>.5?1:0),r[1]],propAngle:-8-lick*10,headRot:-lick*6+sh*3,sy:1-frz*.03,mouth:lick>.4||frz>.4?'open':'',eyes:frz>.4?'closed':'',fx:{cold:`translate(0 ${-frz*6}) scale(${frz+.01})`}};
 },G('cold',star(9,'#bfe8ff').replace('<path','<path transform="translate(60 40)"')+star(7,'#e8f7ff').replace('<path','<path transform="translate(176 36)"')+star(8,'#bfe8ff').replace('<path','<path transform="translate(118 -4)"')),P('M-13 0L0 52L13 0Z','#d9a05b','#a8742e',2)+P('M-9 12H9M-6 26H6','none','#a8742e',2)+C(0,-6,15,'#ff9ac4')+C(0,-26,13,'#fff2c8')+C(0,-44,11,'#8b5a3c')+C(2,-58,4.5,'#e5333f'),true);
 // PIE: a pie flies in, SPLAT, then a wipe and a laugh.
 add('pie','','room',[[.2,'whoosh'],[.45,'splat'],[.6,'giggle'],[.8,'cheer']],({a,q})=>{
  const fly=sm((q-.15)/.3),hit=sm((q-.44)/.03),wipe=sm((q-.62)/.12)*(1-sm((q-.84)/.1)),cream=hit*(1-sm((q-.7)/.2));
  return {l:[mx(66,60,hit),mx(214,170,hit)-hit*0],r:[mx(176,mx(186,120,wipe),hit),mx(214,mx(170,92,wipe),hit)],headRot:-hit*10*(1-wipe)+wipe*4,rot:-hit*(1-sm((q-.6)/.1))*5,sy:1-hit*.02,mouth:q>.62?'open':'',fx:{pie:`translate(${q<.45?mx(340,120,fly):-999} ${q<.45?mx(70,88,fly):-999}) rotate(${fly*540})`,cream:`translate(118 86) scale(${cream*1.05+.01}) translate(-118 -86)`}};
 },G('pie',E(0,0,34,12,'#c9d2d8','#8a97a0',3)+E(0,-3,28,9,'#fff7e8','#e8d9bf',2)+C(-8,-5,5,'#e5333f')+C(8,-3,4,'#e5333f'))+G('cream',P('M58 40Q62 14 96 16Q118 4 146 16Q184 18 180 52Q190 86 170 112Q150 134 118 130Q84 136 66 112Q46 90 58 40Z','#fffaf0','#e8dcc4',3)+C(92,62,6,'#e8dcc4')+C(140,70,5,'#e8dcc4')+P('M80 126V150M160 118V140','none','#fffaf0',9)),'',true);

 /* ===== SILLY ===== */
 // BANANA: walks in, steps on a peel, slips, sees stars, then sits up.
 add('banana','','music',[[.2,'step'],[.3,'whoosh'],[.4,'thud'],[.55,'sparkle'],[.8,'giggle']],({a,q})=>{
  const walk=sm(q/.3),slip=sm((q-.3)/.1),lay=slip*(1-sm((q-.7)/.2)),air=Math.sin(sm((q-.3)/.1)*Math.PI),w=Math.sin(q*Math.PI*14)*(1-slip);
  return {x:mx(-30,0,walk)+lay*38,y:-air*34,rot:-lay*66+w*3,l:[mx(70,40,slip),mx(214,120,slip)],r:[mx(166,196,slip),mx(214,120,slip)],legs:[w*10+slip*30,-w*10-slip*20],headRot:lay*8,mouth:slip>.3?'open':'',fx:{peel:`translate(${slip*70} ${-air*80}) rotate(${slip*520} 118 336)`,stars:`translate(0 0) rotate(${q*540} 118 20)`,starsOn:`scale(${q>.45&&q<.78?1:.01})`}};
 },G('peel',P('M96 340q22 -14 44 0q-22 6 -44 0Z','#ffd84a','#c9a21a',3)+P('M102 340q-16 -2 -22 8M134 340q16 -2 24 8','none','#e8bd2a',5))+G('starsOn',G('stars',star(9,'#ffe27a').replace('<path','<path transform="translate(70 24)"')+star(8,'#ffb84a').replace('<path','<path transform="translate(118 -6)"')+star(9,'#ffe27a').replace('<path','<path transform="translate(166 24)"'))),'',true);
 // FACES: a new silly face on every beat: tongue, puffed cheeks, wide eyes.
 add('faces','','music',[[.15,'squeak'],[.3,'pop'],[.45,'giggle'],[.7,'squeak'],[.85,'giggle']],({a,q})=>{
  const ph=Math.floor(q*6)%6,f=sm((q*6)%1*4);
  const tongue=ph===0||ph===4?f:0,cheeks=ph===1?f:0,brows=ph===3?f:0;
  return {l:[mx(70,96,cheeks),mx(214,134,cheeks)],r:[mx(166,140,cheeks),mx(214,134,cheeks)],headRot:Math.sin(q*Math.PI*12)*6*a*(ph%2?1:-1),sy:1+cheeks*.02,mouth:ph===2||ph===3?'open':ph===5?'chew':'',eyes:ph===0?'closed':ph===2?'happy':'',fx:{tongue:`translate(116 134) scale(${tongue+.01}) translate(-116 -134)`,cl:`translate(66 112) scale(${cheeks*1.3+.01}) translate(-66 -112)`,cr:`translate(170 112) scale(${cheeks*1.3+.01}) translate(-170 -112)`,brows:`translate(118 40) scale(${brows+.01}) translate(-118 -40)`}};
 },G('tongue',P('M104 130Q116 168 128 130Z','#ff7a9a','#d94a6a',3))+G('cl',C(66,112,24,'#c9e84a','#4a5a14',4))+G('cr',C(170,112,24,'#c9e84a','#4a5a14',4))+G('brows',P('M66 36Q92 20 112 38M126 38Q146 20 172 36','none','#4a5a14',6)),'',true);
 // BALLOON: blow it up, float away with it, POP and confetti.
 add('balloon','','music',[[.15,'inhale'],[.3,'squeak'],[.45,'squeak'],[.75,'pop'],[.85,'giggle']],({a,q})=>{
  const inflate=sm(q/.42),carry=sm((q-.42)/.1)*(1-sm((q-.72)/.04)),float=sm((q-.45)/.2)*(1-sm((q-.76)/.18)),pop=sm((q-.74)/.04)*(1-sm((q-.9)/.08)),gone=q>.745?1:0;
  const bx=mx(150,118,carry),by=mx(112,-58,carry),sc=mx(.25,1.9,inflate);
  return {y:-float*52,x:0,rot:Math.sin(q*Math.PI*5)*3*float,l:[mx(70,64,carry),mx(214,200,carry)],r:[mx(132,mx(150,124,float),carry),mx(112,mx(120,100,float),carry)],legs:[float*14,-float*10],headRot:inflate*(1-carry)*-6,sy:1+inflate*(1-carry)*.03,mouth:q<.42?'open':q>.86?'open':'',fx:{balloon:`translate(${bx} ${by}) scale(${gone?.01:sc})`,confetti:`translate(118 -40) scale(${pop*1.6+.01})`}};
 },G('balloon',E(0,0,26,32,'#ff5fa8','#c9306e',3)+P('M-5 31h10l-5 8z','#c9306e')+P('M-8 -12q6 -10 16 -8','none','#ffffff99',4))+G('confetti',star(10,'#ffd35c')+C(-30,-14,4,'#5fd0ff')+C(26,-22,4,'#8fdc6a')+C(-20,22,4,'#ff5fa8')+C(30,16,4,'#9d6bff')+C(0,-34,4,'#ffd35c')),'',true);
})();
