/* Seventeen extra adventures (sports, games, gadgets, heroes) plus the "think" scene.
   Same pose contract as adventures.js: pose({a,q,p,s}) returns hand targets and body motion in the 240x350 character space. */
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

 // 1. SKATE: roll along, pop an ollie with a spinning board.
 add('skate','','park',[[.22,'roll'],[.36,'roll'],[.5,'boing'],[.62,'land'],[.8,'cheer']],({a,q,s})=>{
  const roll=Math.sin(q*Math.PI*2),air=Math.sin(cl((q-.42)/.22)*Math.PI),spin=sm((q-.42)/.22)*360;
  return {x:roll*26*a,y:-air*36,rot:roll*5,headRot:roll*4,l:[46,208+s*4],r:[194,208-s*4],feet:[[84,316,0],[154,316,0]],mouth:air>.3?'open':'',fx:{board:`rotate(${spin} 120 342)`}};
 },G('board',R(44,338,152,9,'#e0805f',4)+R(44,338,152,3,'#f3b39a',2)+C(76,351,6,'#33454a')+C(164,351,6,'#33454a')+P('M62 342H178','none','#fff3dd',2)),'',true);

 // 2. HOOPS: dribble, then shoot and score.
 add('hoops','','park',[[.15,'dribble'],[.24,'dribble'],[.33,'dribble'],[.52,'swish'],[.66,'swish'],[.82,'cheer']],({a,q})=>{
  let b,hand,l=[78,226];
  const back=sm((q-.7)/.15),air=Math.sin(cl((q-.42)/.2)*Math.PI);
  if(q<.4){b=[165,300-66*Math.abs(Math.sin(q/.4*Math.PI*3))];hand=[165,b[1]-26];}
  else if(q<.52){const u=sm((q-.4)/.12);b=[mx(165,150,u),mx(300,82,u)];hand=[b[0]+6,Math.min(274,b[1]+24)];l=[mx(78,118,u),mx(226,140,u)];}
  else if(q<.68){const t=(q-.52)/.16;b=[mx(150,190,t),mx(82,106,t)-Math.sin(t*Math.PI)*32];hand=[mx(156,152,t),88];l=[118,140];}
  else{const t=cl((q-.68)/.14),after=Math.max(0,q-.82);b=[190,t<1?mx(106,300,t*t):300-Math.abs(Math.sin(after*Math.PI*5))*34*Math.max(0,1-after*5)];hand=[mx(152,165,back),mx(88,200,back)];l=[mx(118,78,back),mx(140,226,back)];}
  return {y:-air*20,sy:1+air*.03,l,r:hand,headRot:air*-6,legs:[air*-10,air*10],fx:{ball:`translate(${b[0]} ${b[1]})`}};
 },P('M226 335V62','none','#7b8a90',6)+R(212,40,10,66,'#fffdf2',3,'#c9d3d6')+R(214,70,6,20,'#e0744f',2)+G('ball',C(0,0,18,'#e58a4c','#8a4a2a',2)+P('M-18 0H18M0 -18V18M-13 -12Q0 0 -13 12M13 -12Q0 0 13 12','none','#8a4a2a',2))+P('M172 108Q190 120 208 108','none','#e0744f',4)+P('M172 110 181 140M190 114V142M208 110 199 140M178 140H202','none','#f4f1e6',2)+E(190,108,19,5,'none','#e0744f',4),'',true,5800,{fixed:true});

 // 3. GAME: two thumbs on a controller while a runner runs across a TV.
 add('game','','room',[[.22,'beep'],[.34,'zap'],[.46,'beep'],[.58,'zap'],[.7,'beep'],[.82,'tada']],({q,s})=>{
  const hop=Math.abs(Math.sin(q*Math.PI*5)),r=[152,222+s*2];
  return {y:-Math.abs(s)*2,rot:s*1.5,headRot:s*3,l:[100,222-s*2],r,propPoint:[125,221],mouth:hop>.7?'open':'',fx:{sprite:`translate(${262+((q*3)%1)*66} ${208-hop*30})`}};
 },R(244,146,104,74,'#34444a',8)+R(250,152,92,60,'#243c48',4)+R(250,190,92,22,'#6aa56e',2)+R(272,170,22,6,'#f0c36a',2)+R(310,160,22,6,'#f0c36a',2)+G('sprite',R(-7,-18,14,18,'#e5614f',4)+C(0,-24,6,'#f4d6b0'))+P('M296 220V250M270 250H322','none','#34444a',8),'<g>'+R(-33,-12,66,24,'#4b5a73',12)+R(-33,-12,66,10,'#657590',8)+C(-18,0,6,'#2c394a')+P('M-18 -5V5M-23 0H-13','none','#8fa5c0',2)+C(18,-3,3.5,'#e5614f')+C(26,3,3.5,'#6aa56e')+C(18,7,3.5,'#e8c35a')+'</g>',false,5800,{both:true,fixed:true});

 // 4. BUILD: stack colourful bricks into a little robot, which waves hello.
 const bk=(q,t0)=>sm((q-t0)/.1);
 add('build','','room',[[.27,'snap'],[.375,'snap'],[.48,'snap'],[.585,'snap'],[.69,'beep'],[.8,'tada']],({q,s})=>{
  const k=[bk(q,.12),bk(q,.28),bk(q,.44),bk(q,.6)],wave=sm((q-.72)/.1)*Math.sin(q*Math.PI*14)*25;
  const ry=214-78*sm((q-.1)/.55)+Math.sin(q*40)*3;
  return {y:-Math.abs(s)*2,headRot:-5+s*3,l:[122,236],r:[172,ry],mouth:q>.7?'open':'',fx:{b1:`translate(190 ${238-(1-k[0])*60}) scale(${k[0]})`,b2:`translate(190 ${214-(1-k[1])*60}) scale(${k[1]})`,b3:`translate(190 ${188-(1-k[2])*60}) scale(${k[2]})`,b4:`translate(190 ${164-(1-k[3])*50}) scale(${k[3]})`,rarm:`rotate(${wave} 17 -2)`}};
 },G('b1',R(-19,-9,38,18,'#4f86c6',3)+C(-9,-9,3,'#8bb7e6')+C(9,-9,3,'#8bb7e6'))+G('b2',R(-17,-13,34,26,'#e5a14a',3)+C(0,0,5,'#8d5c1b')+G('rarm',R(17,-6,18,8,'#e5a14a',3)))+G('b3',R(-14,-11,28,22,'#6aa56e',4)+C(-6,-1,3.5,'#fff')+C(6,-1,3.5,'#fff')+C(-6,-1,1.5,'#243')+C(6,-1,1.5,'#243'))+G('b4',P('M0 -8V-22','none','#8a9aa5',3)+C(0,-25,5,'#e5614f'))+R(20,252,200,12,'#b98a5b',3)+P('M34 264V338M206 264V338','none','#9a6f45',8),'',true,5800,{fixed:true});

 // 5. DINO: stomp, then ROAR with a spiky tail.
 add('dino','','wind',[[.24,'step'],[.33,'step'],[.42,'step'],[.5,'roar'],[.68,'roar'],[.8,'step']],({a,q,s})=>{
  const stomp=Math.sin(q*Math.PI*2*2),roar=sm((q-.38)/.08)*(1-sm((q-.78)/.1));
  return {x:Math.sin(q*Math.PI*2)*14*a,y:-Math.abs(stomp)*7*(1-roar)+roar*3,rot:6*a-roar*4,sy:1+roar*.04,headRot:-18*roar+stomp*3*(1-roar),l:[112,208],r:[128,208],legs:[stomp*28*(1-roar),-stomp*28*(1-roar)],mouth:roar>.3?'open':'',fx:{tail:`rotate(${s*9} 150 280)`,rawr:`translate(198 176) scale(${roar})`}};
 },G('tail',P('M146 282Q196 300 224 258Q236 236 222 222','none','#5c9561',18)+P('M146 282Q196 300 224 258Q236 236 222 222','none','#7ab87c',12)+P('M170 286 176 268 184 290M196 280 204 262 210 284M218 262 230 250 228 272','#4f8456','none',0))+P('M84 34 92 6 106 30M110 24 118 -6 130 22M134 26 144 2 152 32','#4f8456','#3f6c46',2)+G('rawr',T(0,0,26,'RAWR!','#c9573a')),'',false,5800);

 // 6. HERO: hands on hips, then fist-up flight with a billowing cape.
 add('hero','','wind',[[.22,'swish'],[.4,'whoosh'],[.64,'sparkle'],[.8,'cheer']],({a,q,s})=>{
  const u=sm((q-.32)/.18)*(1-sm((q-.78)/.16)),flap=Math.sin(q*Math.PI*14)*6;
  const l0=[84,236],r0=[152,236],l1=[100,186],r1=[168,52];
  return {x:u*14,y:-u*42,rot:-16*u,sy:1+.02*(1-u)*a,headRot:-6-u*4,l:[mx(l0[0],l1[0],u),mx(l0[1],l1[1],u)],r:[mx(r0[0],r1[0],u),mx(r0[1],r1[1],u)],legs:[-14*u,-6*u],fx:{capeL:`rotate(${12+u*26+flap} 98 176)`,capeR:`rotate(${-12-u*26-flap} 138 176)`,pow:`translate(176 36) scale(${sm((q-.62)/.08)*(1-sm((q-.82)/.08))})`}};
 },G('capeL',P('M98 174Q50 192 30 276Q70 250 104 214Z','#d9534f','#a63a3a',3))+G('capeR',P('M138 174Q186 192 206 276Q166 250 132 214Z','#d9534f','#a63a3a',3))+G('pow',star(18,'#f4c542')+T(0,6,13,'POW','#a63a3a')),'',true);

 // 7. KARATE: wide stance, raise the hand, chop through a wooden board.
 add('karate','','room',[[.3,'hiyah'],[.5,'crack'],[.54,'thud'],[.72,'cheer']],({q,s})=>{
  const up=sm((q-.12)/.22),down=sm((q-.38)/.1),rec=sm((q-.62)/.2);
  const r=[mx(mx(150,170,up),mx(170,188,down),down),mx(mx(205,50,up),mx(50,292,down),down)];
  const hit=sm((q-.52)/.18);
  return {x:down*8*(1-rec),rot:12*down*(1-rec),sy:1-.03*down,headRot:-4+down*6,l:[mx(80,92,up),mx(205,188,up)],r:[mx(r[0],152,rec),mx(r[1],205,rec)],feet:[[72,317,0],[162,317,0]],mouth:q>.28&&q<.55?'open':'',fx:{h1:`translate(${-hit*8} ${hit*34}) rotate(${-hit*48} 150 300)`,h2:`translate(${hit*8} ${hit*34}) rotate(${hit*48} 226 300)`}};
 },R(148,308,22,34,'#b28a60',3)+R(206,308,22,34,'#b28a60',3)+G('h1',R(146,298,43,10,'#e0b87c',2))+G('h2',R(189,298,43,10,'#e0b87c',2))+P('M150 303H186M193 303H228','none','#b98f58',1.5),'',false,5800);

 // 8. FISH: cast the line, wait, then a fish leaps out of the pond.
 add('fish','','water',[[.2,'swish'],[.34,'splash'],[.64,'reel'],[.73,'splash'],[.84,'cheer']],({q,s})=>{
  const cast=sm(q/.28),tug=Math.sin(sm((q-.56)/.06)*Math.PI),reel=sm((q-.6)/.2),jump=cl((q-.68)/.2);
  const r=[168,mx(168,190,cast)+Math.sin(q*Math.PI*28)*reel*6-tug*10];
  const angle=mx(-52,12,cast)-tug*20-reel*12;
  const fy=Math.sin(jump*Math.PI)*120,fx=258-Math.sin(jump*Math.PI)*26;
  return {headRot:-3+tug*5,rot:-reel*3,l:[116,238],r,propPoint:r,propAngle:angle,mouth:jump>0&&jump<.9?'open':'',fx:{fish:`translate(${fx} ${300-fy}) rotate(${-50+jump*100})`}};
 },E(266,300,86,22,'#8fc7d8','#6fa7bb',2)+P('M200 304Q240 312 330 304','none','#c7e7ee',2)+G('fish',E(0,0,16,8,'#f0a05a','#c97c3a',2)+P('M14 0 28 -9V9Z','#f0a05a','#c97c3a',2)+C(-8,-2,2,'#243')),P('M-10 14 78 -78','none','#8a5f3a',5)+C(6,6,6,'#788a92')+P('M78 -78Q112 0 92 106','none','#dfe7e4',1.6)+C(92,108,5,'#e25d4f','#fff',1.5),false,5800,{fixed:true});

 // 9. ROCKET: count down 3-2-1, then blast off and watch it fly.
 add('rocket','','wind',[[.22,'beep'],[.31,'beep'],[.4,'beep'],[.52,'whoosh'],[.8,'cheer']],({q,s})=>{
  const go=sm((q-.46)/.4),lift=Math.pow(go,1.7)*620,shake=q>.3&&q<.5?Math.sin(q*400)*1.6:0;
  const win=(a,b)=>`translate(52 122) scale(${sm((q-a)/.015)*(1-sm((q-b)/.015))})`;
  const cheer=sm((q-.44)/.1);
  return {y:-cheer*Math.abs(Math.sin(q*Math.PI*6))*6,headRot:-10*cheer,rot:s*.5,l:[mx(98,68,cheer),mx(205,56-s*6,cheer)],r:[mx(165,168,cheer),mx(130,50+s*6,cheer)],mouth:cheer>.5?'open':'',fx:{rocket:`translate(${200+shake} ${334-lift})`,flame:`translate(0 0) scale(${go>0?1+s*.12:.01} ${go>0?1.1+s*.2:.01})`,n3:win(.02,.15),n2:win(.16,.29),n1:win(.30,.43)}};
 },G('rocket',G('flame',P('M-11 0Q0 52 11 0Z','#f4a64a')+P('M-6 0Q0 30 6 0Z','#ffe48a'))+P('M-16 0V-58Q0 -108 16 -58V0Z','#eef2f3','#a8b6ba',2)+P('M-16 -58Q0 -108 16 -58Z','#e5614f','#a63a3a',2)+C(0,-44,8,'#7fc4e8','#5c8ea8',2)+P('M-16 -10 -30 8V0L-16 -22ZM16 -10 30 8V0L16 -22Z','#e5614f','#a63a3a',2))+G('n3',T(0,0,46,'3','#e5614f'))+G('n2',T(0,0,46,'2','#e5a14a'))+G('n1',T(0,0,46,'1','#6aa56e'))+R(168,332,70,9,'#8a9aa0',3),'',false,5800,{fixed:true});

 // 10. MAGIC: wave a wand, tap the top hat and a rabbit pops out.
 add('magic','','night',[[.26,'swish'],[.38,'sparkle'],[.52,'pop'],[.66,'tada'],[.8,'cheer']],({q,s})=>{
  const wave=sm(q/.3),tap=sm((q-.32)/.1)*(1-sm((q-.56)/.1)),bow=sm((q-.7)/.1);
  const r=[mx(mx(170,176,wave),188,tap)+Math.sin(q*Math.PI*10)*8*(1-tap)*wave,mx(mx(160,120,wave),196,tap)+Math.cos(q*Math.PI*10)*6*(1-tap)*wave];
  const rise=sm((q-.5)/.18),sp=sm((q-.46)/.05)*(1-sm((q-.62)/.1));
  return {rot:bow*5,y:bow*2,headRot:bow*8,l:[mx(80,60,bow),mx(215,190,bow)],r:[mx(r[0],196,bow),mx(r[1],186,bow)],propPoint:r,propAngle:mx(10,45,tap)-bow*20,fx:{bunny:`translate(185 ${392-rise*72})`,sparks:`translate(185 288) scale(${sp})`}};
 },`<clipPath id="hatClip"><rect x="120" y="0" width="140" height="300"/></clipPath><g clip-path="url(#hatClip)">`+G('bunny',E(0,-20,17,22,'#fffefb','#d7d2c8',2)+C(0,-50,13,'#fffefb','#d7d2c8',2)+E(-6,-74,5,15,'#fffefb','#d7d2c8',2)+E(7,-74,5,15,'#fffefb','#d7d2c8',2)+E(-6,-74,2.5,10,'#f2b4bd')+E(7,-74,2.5,10,'#f2b4bd')+C(-5,-52,2,'#243')+C(5,-52,2,'#243')+C(0,-46,2.5,'#f2b4bd'))+'</g>'+R(163,296,44,34,'#2e3340',3)+E(185,330,32,7,'#2e3340')+R(163,312,44,8,'#c9573a',1)+G('sparks',star(14,'#ffe27a')+`<g transform="translate(-30 -20)">${star(9,'#fff3b5')}</g><g transform="translate(30 -26)">${star(10,'#ffe27a')}</g>`),P('M0 0 36 -26','none','#2f3640',5)+P('M0 0 10 -7','none','#fff',5)+`<g transform="translate(40 -29)">${star(8,'#ffe27a')}</g>`,false,5800,{fixed:true});

 // 11. TREASURE: dig three scoops and uncover a chest full of gold.
 add('treasure','','sea',[[.25,'dig'],[.35,'dig'],[.45,'dig'],[.54,'creak'],[.64,'coin'],[.78,'cheer']],({q,s})=>{
  const dig=q<.5?-Math.cos((q-.086)/.172*Math.PI*2):-1,up=sm((q-.52)/.1),k=sm((q-.54)/.14);
  const r=[168,mx(205-dig*24,96-s*8,up)];
  return {rot:mx(6,0,up),y:-up*Math.abs(Math.sin(q*Math.PI*6))*8,headRot:mx(8,-6,up),l:[mx(128,112,up),mx(222-dig*12,130,up)],r,propPoint:r,propAngle:mx(0,-14,up),mouth:up>.5?'open':'',fx:{chest:`translate(190 328) scale(${k})`,gold:`translate(190 ${300-k*10}) scale(${k})`}};
 },E(190,328,44,9,'#6e4f35')+E(246,326,28,10,'#c9a66f')+G('chest',R(-26,-24,52,26,'#a8693f',4,'#6e4326')+P('M-26 -24Q0 -50 26 -24Z','#b9784a','#6e4326',2)+R(-26,-12,52,5,'#e8b84a',1)+R(-5,-14,10,10,'#f2d27a',2))+G('gold',C(-10,0,6,'#f2c84b','#c49a22',1.5)+C(4,-5,6,'#f2c84b','#c49a22',1.5)+C(14,2,5,'#f2c84b','#c49a22',1.5)+`<g transform="translate(-8 -30)">${star(8,'#fff3b5')}</g>`),P('M0 -62V50','none','#8a5f3a',6)+R(-12,-66,24,8,'#6e4326',3)+P('M-13 50H13L11 80Q0 90 -11 80Z','#a9b6ba','#6f7f84',2),false,5800,{fixed:true});

 // 12. GUITAR: rock out with big strums and head-banging.
 add('guitar','','music',[[.22,'strum'],[.36,'strum'],[.5,'strum'],[.64,'strum'],[.78,'strum']],({q,s})=>{
  const hit=Math.sin(q*Math.PI*10)*9,r=[150,238+hit];
  return {y:-Math.abs(s)*3,rot:s*2.4,headRot:s*9,l:[r[0]-104,r[1]-18],r,propPoint:r,propAngle:-4+s*2,mouth:'open',feet:[[80,317,0],[156,317,0]],fx:{notes:`translate(${190+q*8} ${120-q*40})`}};
 },G('notes',P('M0 0V-22L15 -26V-4','none','#8a71ae',4)+E(-5,0,7,5,'#8a71ae')+E(10,-4,7,5,'#8a71ae')),`<g transform="rotate(-6)">${P('M-48 8L-136 -30','none','#6b4a30',10)+R(-148,-42,18,14,'#4b3425',3)+E(-22,22,36,30,'#d28a4c','#8a5528',2)+E(-22,22,36,30,'none','#f0b574',2)+C(-22,20,9,'#3b2a1d')+R(-34,40,24,6,'#8a5528',2)+P('M-48 6L20 20M-48 10L20 24','none','#e9e7df',1)}</g>`,false,5800,{both:true});

 // 13. DRUMS: full kit with alternating sticks and a cymbal crash.
 add('drums','','music',[[.2,'snare'],[.28,'drumkick'],[.36,'snare'],[.44,'drumkick'],[.52,'snare'],[.6,'drumkick'],[.68,'cymbal'],[.8,'cheer']],({q,s})=>{
  const ph=q/.138*Math.PI,hl=Math.pow((1+Math.cos(ph))/2,3),hr=Math.pow((1-Math.cos(ph))/2,3);
  const l=[80,196+hl*22],r=[156,196+hr*22];
  const crash=sm((q-.8)/.05);
  return {y:12,sy:.97,headRot:s*6,rot:s*1.2,l,r,mouth:'open',fx:{stickL:`translate(${l[0]} ${l[1]}) rotate(14)`,stickR:`translate(${r[0]} ${r[1]}) rotate(-14)`,cymL:`rotate(${hl*4} 28 190)`}};
 },P('M28 190V300M214 200V300','none','#8a979d',4)+G('cymL',E(28,190,30,5,'#e8c35a','#b8932f',2))+E(214,200,28,5,'#e8c35a','#b8932f',2)+E(117,306,52,50,'#d9534f','#9c3633',3)+E(117,306,36,36,'#f4efe4','#d6cfc0',2)+R(45,252,60,24,'#5b8fc9',3)+E(75,252,30,9,'#f4efe4','#9fb4cc',2)+R(128,252,64,24,'#5b8fc9',3)+E(160,252,32,9,'#f4efe4','#9fb4cc',2)+G('stickL',P('M0 0 0 40','none','#e0b87c',4))+G('stickR',P('M0 0 0 40','none','#e0b87c',4)),'',true,5800,{fixed:true});

 // 14. KITE: tug on the string while the kite dances high above.
 add('kite','','wind',[[.25,'swish'],[.4,'rustle'],[.58,'tweet'],[.76,'cheer']],({q,s})=>{
  const kx=206+Math.sin(q*Math.PI*3)*12,ky=58+Math.sin(q*Math.PI*2.2)*10,hand=[164,176+Math.sin(q*Math.PI*6)*7];
  const ex=kx,ey=ky+36,dx=ex-hand[0],dy=ey-hand[1];
  return {rot:-3,headRot:-12,l:[100,214],r:hand,legs:[s*14,-s*14],mouth:'open',fx:{kite:`translate(${kx} ${ky}) rotate(${Math.sin(q*Math.PI*3)*10})`,string:`translate(${hand[0]} ${hand[1]}) rotate(${Math.atan2(dy,dx)*180/Math.PI}) scale(${Math.hypot(dx,dy)} 1)`}};
 },G('kite',P('M0 -34 24 -4 0 38-24 -4Z','#e5614f','#a53f33',2)+P('M0 -34V38M-24 -4H24','none','#f7c9bf',1.5)+P('M0 38Q-10 56 4 70T-2 96','none','#f1c24a',3)+C(-3,60,4,'#6aa56e')+C(3,82,4,'#4f86c6'))+`<g id="string"><path d="M0 0H1" stroke="#ffffff" stroke-width="1.6" vector-effect="non-scaling-stroke"/></g>`,'',false,5800);

 // 15. BAT: wait for the pitch, swing, and send the ball sailing away.
 add('bat','','park',[[.3,'swish'],[.455,'whack'],[.62,'cheer']],({q})=>{
  const wind=sm(q/.3),swing=Math.pow(sm((q-.3)/.14),1.4),follow=sm((q-.45)/.15);
  const angle=mx(10,30,wind)+(-120*swing)-(50*follow);
  const r=[mx(mx(185,178,wind),mx(178,172,swing),swing)-follow*22,mx(mx(150,148,wind),mx(148,192,swing),swing)-follow*20];
  let b;if(q<.44){const t=q/.44;b=[mx(330,112,t),mx(150,192,t)-Math.sin(t*Math.PI)*14];}else{const t=(q-.44)/.4;b=[112-330*t,192-260*t+120*t*t];}
  return {rot:mx(-4,6,swing)-follow*4,sy:1-swing*.02,headRot:-4+follow*6,l:[r[0]-6,r[1]+14],r,propPoint:r,propAngle:angle,feet:[[78,317,0],[152,317,0]],fx:{pball:`translate(${b[0]} ${b[1]})`}};
 },G('pball',C(0,0,9,'#fffdf0','#c9c2a8',1.5)+P('M-5 -6Q-1 0 -5 6M5 -6Q1 0 5 6','none','#d9534f',1.2)),P('M0 -34V0','none','#c79a62',8)+P('M0 -36Q11 -46 11 -76Q11 -94 0 -96Q-11 -94 -11 -76Q-11 -46 0 -36Z','#c79a62','#8c673c',2)+R(-5,-4,10,22,'#4a4f55',3),true,5800,{both:true,fixed:true});

 // 16. CHESS: ponder with a hand on the chin, then play a clever move.
 add('chess','','room',[[.28,'hmm'],[.4,'hmm'],[.62,'tick'],[.68,'tick'],[.82,'tada']],({q,s})=>{
  const think=1-sm((q-.46)/.06),move=sm((q-.5)/.12)*(1-sm((q-.62)/.06)),after=sm((q-.7)/.1);
  const r=[mx(mx(150,112,Math.min(1,move*1.2+after)),126,think),mx(mx(246,246,move),138,think)];
  const px=mx(150,110,sm((q-.55)/.1));
  return {rot:think*-1+after*2,headRot:think*(7+s*2)-after*4,l:[mx(100,140,think),mx(238,216,think)],r,mouth:after>.4?'open':'',eyes:after>.4?'happy':'',fx:{pawn:`translate(${px} ${248-move*22})`}};
 },P('M30 262H210L228 296H12Z','#d9c29a','#a98d62',3)+Array.from({length:12},(_,i)=>R(26+(i%6)*30+(i<6?0:-4),266+(i<6?0:15),14,12,'#7a6446',0)).join('')+G('pawn',P('M-10 4Q-8 -12-4 -18A7 7 0 1 1 4 -18Q8 -12 10 4Z','#f4efe4','#a89f8a',2)+E(0,5,13,4,'#f4efe4','#a89f8a',2))+P('M70 258Q72 238 76 232A6 6 0 1 1 84 232Q88 238 90 258Z','#3a4148','#222',2)+P('M178 258Q180 244 183 238A6 6 0 1 1 191 238Q194 244 196 258Z','#3a4148','#222',2)+P('M36 296V338M204 296V338','none','#9a6f45',8),'',true,5800,{fixed:true});

 // 17. TELESCOPE: peer at the night sky; a shooting star streaks past.
 add('telescope','','night',[[.28,'wonder'],[.52,'sparkle'],[.62,'swish'],[.74,'cheer']],({q,s})=>{
  const look=sm(q/.35),wow=sm((q-.55)/.08),sh=cl((q-.5)/.3);
  return {rot:look*4,headRot:look*(12+s)-wow*4,l:[mx(90,70,wow),mx(220,60,wow)],r:[mx(190,170,wow),mx(236,50,wow)],mouth:wow>.4?'open':'',propPoint:null,fx:{shoot:`translate(${20+sh*200} ${20+sh*70})`,twinkle:`scale(${1+Math.sin(q*Math.PI*12)*.15})`}};
 },G('shoot',P('M0 0-40 -14','none','#fff6c7',3)+star(7,'#ffe27a'))+G('twinkle',`<g transform="translate(40 30)">${star(6,'#fff3b5')}</g><g transform="translate(210 20)">${star(5,'#fff3b5')}</g><g transform="translate(120 12)">${star(4,'#fff3b5')}</g>`)+P('M205 335 188 262M205 335 224 262M205 335V250','none','#6b5a48',5)+P('M176 252 244 168','none','#4f6d8a',24)+P('M176 252 244 168','none','#7da3c4',16)+P('M170 258 180 246','none','#2f4256',20),'',false,5800,{fixed:true});

 // THINK: shown whenever a word is not in the game yet.
 add('think','','room',[[.25,'hmm'],[.42,'gears'],[.58,'hmm'],[.75,'wonder']],({q,s})=>{
  const bob=Math.sin(q*Math.PI*4);
  return {rot:1.5*bob,headRot:9+bob*3,y:-Math.abs(s)*1.5,l:[138,220],r:[126,144],eyes:'',fx:{cog:`translate(196 72) rotate(${q*720})`,q:`translate(224 82) scale(${.8+.2*Math.sin(q*Math.PI*6)})`}};
 },`<g transform="translate(208 80) scale(1.35) translate(-208 -80)">`+C(181,118,4,'#fff','#b9c3d0',2)+C(190,102,6,'#fff','#b9c3d0',2)+E(208,72,33,24,'#fff','#b9c3d0',2)+G('cog',C(0,0,11,'none','#7d8f86',5)+`<circle r="11" fill="none" stroke="#7d8f86" stroke-width="5" stroke-dasharray="4 4.6"/>`+C(0,0,4,'#7d8f86'))+G('q',T(0,10,30,'?','#e5a14a'))+'</g>','',false,5400);
})();
