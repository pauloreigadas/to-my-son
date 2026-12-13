/* Sixty-two articulated mini-scenes (61 playable actions plus the hidden "think" scene). All geometry and sound cues are local. */
window.PoggScenes = (() => {
 const NS='http://www.w3.org/2000/svg';
 const extra=window.PoggAdventures,M=window.PoggMotion;
 const keys=['wave','hat','eat','draw','bell','stand','cook','drive','clap','swim',...Object.keys(extra)];
 const durations={wave:4600,hat:5000,eat:5400,draw:5600,bell:4800,stand:4200,cook:5600,drive:5500,clap:4600,swim:5600};
 const cueMap={wave:[[.32,'hello'],[.62,'hello'],[.86,'tweet']],hat:[[.32,'swish'],[.72,'pop']],eat:[[.2967,'crunch'],[.49,'crunch'],[.6833,'crunch']],draw:[[.28,'scribble'],[.43,'scribble'],[.58,'scribble'],[.76,'sparkle']],bell:[[.23625,'bell'],[.38125,'bell'],[.52625,'bell'],[.67125,'bell']],stand:[[.43,'rise'],[.72,'step']],cook:[[.22,'sizzle'],[.48,'sizzle'],[.64,'swish'],[.76,'pop']],drive:[[.22,'engine'],[.41,'horn'],[.65,'engine']],clap:[[.2725,'clap'],[.4175,'clap'],[.5625,'clap'],[.7075,'clap']],swim:[[.28,'splash'],[.42,'splash'],[.56,'splash'],[.7,'splash']]};
 for(const [key,value] of Object.entries(extra)){durations[key]=value.duration;cueMap[key]=value.cues;}
 const fixedStage=new Set(["ball","piano","dog","cat","camp","cycle","grow","sit","hide","sleep","holiday","bath","light","slide","climb",...Object.keys(extra).filter(k=>extra[k].fixed)]);
 let world,legRig,legLeft,legRight;
 let frame=0, running=false, rig, left, right, prop, scenery, back, head, svg, actor, shadow, word;
 const $=id=>document.getElementById(id);
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return M.ease(x)};
 const mix=(a,b,t)=>a+(b-a)*t;
 const point=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
 function node(name,attrs={},parent){const n=document.createElementNS(NS,name);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(parent)parent.append(n);return n;}
 const LB=()=>window.PoggCharacters?.current?.limb||{},SH=()=>LB().sh||[[97,174],[140,174]],HP=()=>LB().hip||[[103,268],[139,268]];
 function arm(){const g=node('g',{},rig);node('path',{class:'arm-edge',fill:'none',stroke:'#637b13','stroke-width':(LB().arm||[13,9])[0],'stroke-linecap':'round'},g);node('path',{class:'arm-fill',fill:'none',stroke:'#a8c51d','stroke-width':(LB().arm||[13,9])[1],'stroke-linecap':'round'},g);if(LB().sleeve){g.querySelector('.arm-fill').style.stroke=LB().sleeve;g.querySelector('.arm-edge').style.stroke=LB().sleeveEdge||LB().sleeve;}const hand=node('g',{class:'hand'},g);node('ellipse',{cx:0,cy:0,rx:LB().nub?8:LB().paw?11:9,ry:LB().nub?8:LB().paw?11:12,fill:'url(#skin)',stroke:'#637b13','stroke-width':2},hand);node('path',{d:'M-6 -5L-10 -18M-1 -8L-3 -23M4 -7L6 -21M8 -2L14 -12',fill:'none',stroke:'#637b13','stroke-width':6,'stroke-linecap':'round'},hand);node('path',{d:'M-6 -5L-10 -18M-1 -8L-3 -23M4 -7L6 -21M8 -2L14 -12',fill:'none',stroke:'#afc925','stroke-width':3.5,'stroke-linecap':'round'},hand);return g;}
 function setArm(g,shoulder,wrist,side,handAngle=0,grip=false){const dx=wrist[0]-shoulder[0],dy=wrist[1]-shoulder[1],len=Math.max(1,Math.hypot(dx,dy));const reach=Math.max(45,len/2+.5),c1=M.joint(shoulder,wrist,reach,1),c2=M.joint(shoulder,wrist,reach,-1);
 // Elbows bend down and outward, like a real arm: pick the lower, more outward of the two solutions (with hysteresis to avoid flipping).
 const score=c=>c[1]+.6*Math.abs(c[0]-118),s1=score(c1),s2=score(c2);let pick=g.__pick||(s1>=s2?1:-1);if(pick===1&&s2>s1+10)pick=-1;else if(pick===-1&&s1>s2+10)pick=1;g.__pick=pick;const elbow=pick===1?c1:c2;const d=`M${shoulder} Q${elbow} ${wrist}`;g.querySelectorAll('path.arm-edge,path.arm-fill').forEach(p=>p.setAttribute('d',d));g.querySelector('.hand').setAttribute('transform',`translate(${wrist}) rotate(${handAngle})`);g.querySelectorAll('.hand path').forEach(n=>n.setAttribute('d',grip?'M-7 -3Q-11 -13 -4 -13L5 -11Q11 -9 8 -2M-5 -7L5 -6':(LB().nub?'M0 -3L0 -3':LB().paw?'M-6 -8L-7 -14M0 -10L0 -16M6 -8L7 -14':'M-6 -5L-10 -18M-1 -8L-3 -23M4 -7L6 -21M8 -2L14 -12'))); }
 function makeLeg(source,ankle){const g=node('g',{},legRig);node('path',{class:'leg-edge',fill:'none',stroke:'var(--outline,#637b13)','stroke-width':(LB().leg||[18,14])[0],'stroke-linecap':'round','stroke-linejoin':'round'},g);node('path',{class:'leg-fill',fill:'none',stroke:'url(#skin)','stroke-width':(LB().leg||[18,14])[1],'stroke-linecap':'round','stroke-linejoin':'round'},g);const shoe=node('g',{class:'shoe'},g);Array.from(source.children).slice(1).forEach(n=>shoe.append(n.cloneNode(true)));return {g,ankle};}
 function setLeg(leg,hip,foot,side){const ankle=foot.slice(0,2),knee=M.joint(hip,ankle,Math.max(26,Math.hypot(ankle[0]-hip[0],ankle[1]-hip[1])/2+.05),side);const d=`M${hip} Q${knee} ${ankle}`;leg.g.querySelectorAll('path.leg-edge,path.leg-fill').forEach(n=>n.setAttribute('d',d));leg.g.querySelector('.shoe').setAttribute('transform',`translate(${ankle[0]-leg.ankle[0]} ${ankle[1]-leg.ankle[1]}) rotate(${foot[2]||0} ${leg.ankle})`);}
 const shapes={
 drive:'<g id="carFront"><rect x="12" y="326" width="26" height="30" rx="8" fill="#36464a"/><rect x="202" y="326" width="26" height="30" rx="8" fill="#36464a"/><path d="M2 254Q60 242 118 245Q176 242 238 254V338Q238 347 230 347H10Q2 347 2 338Z" fill="#d76f54" stroke="#944e3c" stroke-width="3" stroke-linejoin="round"/><path d="M4 256Q60 244 118 247Q176 244 236 256V266Q176 256 118 258Q60 256 4 266Z" fill="#b85a43"/><path d="M118 258V288" stroke="#ec9179" stroke-width="4" stroke-linecap="round" opacity=".7"/><circle cx="40" cy="294" r="17" fill="#fff1b6" stroke="#c9a64a" stroke-width="3"/><circle cx="40" cy="294" r="8" fill="#fff"/><circle cx="200" cy="294" r="17" fill="#fff1b6" stroke="#c9a64a" stroke-width="3"/><circle cx="200" cy="294" r="8" fill="#fff"/><rect x="82" y="284" width="76" height="34" rx="10" fill="#3b474b" stroke="#26383e" stroke-width="3"/><path d="M92 296H148M92 306H148" stroke="#6d868a" stroke-width="3" stroke-linecap="round"/><rect x="8" y="330" width="224" height="14" rx="7" fill="#c4cfca" stroke="#8a9a95" stroke-width="2"/><path d="M8 254 22 200H36L30 254ZM232 254 218 200H204L210 254Z" fill="#b85a43" stroke="#944e3c" stroke-width="2.5" stroke-linejoin="round"/></g>',
 hat:'<path d="M-44 5Q0 18 44 5L35 -2H-35Z" fill="#31364c"/><path d="M-29 0 -26 -42Q0 -53 26 -42L29 0Z" fill="#42485f"/><path d="M-27 -8H27V-17H-27Z" fill="#dfaa4d"/>',
 eat:'<path d="M0 -17C-35 -35 -31 24 -8 27Q0 20 8 27C31 24 35 -35 0 -17Z" fill="#e46f51" stroke="#ae473e" stroke-width="2"/><path d="M0 -16Q-5 -29 4 -34" fill="none" stroke="#785437" stroke-width="4"/><path d="M3 -24Q21 -38 23 -21Q13 -16 3 -24" fill="#61994d"/><path d="M-16 -9Q-23 2 -18 10" fill="none" stroke="#ffc8a4" stroke-width="4" stroke-linecap="round"/>',
 bell:'<path d="M-3 -2V-28Q0 -34 4 -28V-2" fill="#704d31" stroke="#543a2a" stroke-width="3"/><path d="M-22 30Q-14 15 -15 4Q0 -10 15 4Q14 15 22 30Z" fill="#e6b850" stroke="#9a742e" stroke-width="2"/><ellipse cx="0" cy="30" rx="23" ry="6" fill="#b38734"/><circle id="bellClapper" cy="32" r="5" fill="#6d5636"/><path d="M-8 3 -12 19" stroke="#ffeb9e" stroke-width="4" stroke-linecap="round"/>',
 draw:'<path d="M-4 -24H4V20H-4Z" fill="#c36d83" stroke="#94536a"/><path d="M-4 20 0 30 4 20" fill="#ead4a6"/><path d="M-1 27 0 30 1 27" fill="#425943"/>',
 cook:'<path d="M-5 0H-42" stroke="#735946" stroke-width="9" stroke-linecap="round"/><ellipse cx="21" cy="5" rx="31" ry="12" fill="#384950" stroke="#26383e" stroke-width="3"/><ellipse cx="21" cy="2" rx="24" ry="8" fill="#56686c"/><ellipse id="pancake" cx="21" cy="0" rx="20" ry="6" fill="#eebd67" stroke="#be883a" stroke-width="2"/>',
 };
 function invalidate(){stop();rig?.remove();legRig?.remove();legRig=legLeft=legRight=undefined;prop?.remove();scenery?.remove();back?.remove();world?.remove();world=undefined;rig=left=right=prop=scenery=back=head=svg=actor=shadow=word=undefined;}
 function init(){if(rig)return;svg=$('pogg');actor=$('actor');head=$('headRig');shadow=document.querySelector('.shadow');rig=node('g',{id:'articulatedArms'});$('leftArm').parentNode.insertBefore(rig,$('leftArm'));left=arm();right=arm();legRig=node('g',{id:'articulatedLegs'});$('leftLeg').parentNode.insertBefore(legRig,$('leftLeg'));legLeft=makeLeg($('leftLeg'),[98,317]);legRight=makeLeg($('rightLeg'),[143,317]);const trousers=window.PoggCharacters?.current.legs||window.PoggCharacters?.current.suit;legRig.querySelectorAll('.leg-fill').forEach(n=>n.setAttribute('stroke',trousers||'url(#skin)'));prop=node('g',{id:'heldObject'},svg);scenery=node('g',{id:'sceneObjects'},svg);back=node('g',{id:'sceneBack'});svg.insertBefore(back,[...svg.children].find(n=>n.tagName!=='defs'));rig.parentNode.insertBefore(scenery,rig);if(head&&window.PoggCharacters?.current&&window.PoggCharacters.current.id!=='pogg')head.after(rig);word=$('actionWord');world=node('svg',{id:'worldStage',viewBox:'0 0 240 350','aria-hidden':'true'},document.querySelector('.scene'));}
 function stage(key){scenery.removeAttribute('transform');let html='';
 if(key==='draw')html='<g transform="translate(179 154)"><path d="M0 151 20 0 50 151M-5 87H52" fill="none" stroke="#a07a50" stroke-width="6"/><rect x="-12" y="-14" width="76" height="92" rx="3" fill="#fffdf0" stroke="#c1b38b" stroke-width="2"/><path id="drawing" d="M0 45Q25 -16 52 45M8 45Q25 2 44 45M15 45Q25 19 36 45" fill="none" stroke="#d88f83" stroke-width="5" stroke-linecap="round" stroke-dasharray="230" stroke-dashoffset="230"/></g>';
 if(key==='drive'){back.innerHTML='<g id="carBack"><path d="M2 214Q2 200 16 198L56 194V262H2Z" fill="#d76f54" stroke="#944e3c" stroke-width="3" stroke-linejoin="round"/><path d="M238 214Q238 200 224 198L184 194V262H238Z" fill="#d76f54" stroke="#944e3c" stroke-width="3" stroke-linejoin="round"/><path d="M2 212H56M238 212H184" stroke="#b85a43" stroke-width="6"/><rect x="68" y="108" width="104" height="170" rx="34" fill="#8d4a3c" stroke="#6e3a2f" stroke-width="3"/><rect x="92" y="92" width="56" height="34" rx="15" fill="#a15a49" stroke="#6e3a2f" stroke-width="3"/></g>';html='<g transform="translate(118 236) scale(1 .42)"><g id="wheelTurn"><circle r="40" fill="none" stroke="#2f3b3f" stroke-width="13"/><circle r="40" fill="none" stroke="#6d868a" stroke-width="4"/><path d="M-40 0H40M0 0V40" stroke="#2f3b3f" stroke-width="9" stroke-linecap="round"/><circle r="14" fill="#e2b64b" stroke="#9a742e" stroke-width="3"/><path d="M-5 -2H5M0 -7V3" stroke="#9a742e" stroke-width="3" stroke-linecap="round"/></g></g>';}
 if(false)html='<g id="car" transform="translate(1 225)"><path d="M-20 35 0 0H127L155 35 177 40V91H-31V47Z" fill="#d76f54" stroke="#944e3c" stroke-width="3"/><path d="M10 7H117L137 35H-7Z" fill="#c2e3e0" opacity=".85"/><circle cx="7" cy="88" r="21" fill="#36464a"/><circle cx="139" cy="88" r="21" fill="#36464a"/><g id="wheels" fill="none" stroke="#c4cfca" stroke-width="5"><path d="M-7 88H21M7 74V102M125 88H153M139 74V102"/></g><rect x="147" y="49" width="19" height="13" rx="5" fill="#fff1b6"/><path d="M76 37v44" stroke="#ad503d" stroke-width="2"/><path d="M84 49h15" stroke="#f0b295" stroke-width="4"/></g>';
 if(extra[key]?.back){back.innerHTML=extra[key].stage;html='';}
 if(key==='cook')html='<g id="stove"><rect x="166" y="244" width="84" height="76" rx="7" fill="#b9c3c6" stroke="#8f9ca0" stroke-width="3"/><rect x="160" y="230" width="96" height="14" rx="5" fill="#6f7d82" stroke="#56646a" stroke-width="2"/><ellipse id="burner" cx="211" cy="231" rx="30" ry="4" fill="#ff9d4a"/><circle cx="184" cy="262" r="5" fill="#56646a"/><circle cx="208" cy="262" r="5" fill="#56646a"/><circle cx="232" cy="262" r="5" fill="#56646a"/><rect x="178" y="276" width="64" height="34" rx="5" fill="#d7dfe1" stroke="#8f9ca0" stroke-width="2"/><g id="steam" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"><path d="M200 198Q192 187 201 177Q209 167 201 157"/><path d="M222 196Q230 185 221 175"/></g></g>';
 if(key==='swim')html='<g id="splashes" fill="none" stroke="#f6ffff" stroke-width="4" stroke-linecap="round"><path d="M-30 280Q0 264 30 280T90 280T150 280T210 280T270 280"/><path d="M-15 296Q15 280 45 296T105 296T165 296T225 296"/></g>';
 scenery.innerHTML=extra[key]?.back?html:(extra[key]?.stage||html);
 if(fixedStage.has(key)){world.append(scenery);world.style.zIndex=extra[key]?.front?'3':'1';}
 else if(extra[key]?.front)svg.append(scenery);
 else rig.parentNode.insertBefore(scenery,rig);
 prop.innerHTML=extra[key]?.prop||shapes[key]||'';if(key==='read')prop.append(scenery);
 }
 function stop(){running=false;cancelAnimationFrame(frame);window.PoggFace?.clear();if(!rig)return;actor.removeAttribute('data-premium');actor.style.transform='';actor.style.opacity='';actor.style.transformOrigin='';for(const id of ['leftArm','rightArm','leftLeg','rightLeg']){const limb=$(id);limb.style.opacity='';limb.style.visibility='';}legRig.style.display='none';head?.removeAttribute('transform');rig.style.display='none';prop.innerHTML='';scenery.innerHTML='';if(back)back.innerHTML='';word.hidden=true;shadow.style.transform='';shadow.style.opacity='';$('leftLeg').style.transform='';$('rightLeg').style.transform='';}
 function play(key,reduced=false){init();stop();if(!keys.includes(key))return 0;const duration=durations[key];running=true;actor.dataset.premium=key;rig.style.display='';legRig.style.display='';stage(key);window.PoggFace?.set(extra[key]?.face||null);word.textContent=window.PoggI18n.word(key).toUpperCase();word.hidden=false;window.PoggAudio?.play(key,duration,cueMap[key]);let started=performance.now(),lastFrame=started,headLag=0;
 let lS=null,rS=null,lastLife=started,prevX=0,prevY=0,prevVy=0,squash=0,earA=0,earV=0,tailA=0,tailV=0;
 function render(now){if(!running)return;const elapsed=clamp((now-started)/duration);const p=reduced?.55:elapsed;const a=ease(p/.22)*(1-ease((p-.82)/.18));const q=clamp((p-.2)/.58);const rhythm=Math.sin(q*Math.PI*8);let l=[68,260],r=[185,153],rot=0,x=0,y=0,sx=1,sy=1,headRot=0,handAngle=0;let propPoint=null,propAngle=0,feet=null,legAngles=[0,0],pivot=null;
 word.hidden=false;const factor=reduced?0:1;const kz=parseFloat(getComputedStyle(document.querySelector('.scene')).getPropertyValue('--k'))||1;
 if(key==='wave'){r=point(r,[177+rhythm*10,102+Math.abs(rhythm)*5],a);handAngle=rhythm*18;rot=1.5*rhythm*a;headRot=-4*a;}
 if(key==='hat'){const lift=Math.sin(clamp((p-.24)/.53)*Math.PI)*38;propPoint=[114+lift*.6,17-lift];r=point(r,[146+lift*.6,25-lift],a);propAngle=-lift*.35;headRot=5*a;}
 if(key==='eat'){const bite=(1-Math.cos(q*Math.PI*6))/2;propPoint=[mix(182,124,bite),mix(205,127,bite)];r=point(r,propPoint,a);propPoint=r;headRot=4*bite;sy=1-.015*bite;propAngle=-15*bite;actor.dataset.mouth= q>.1&&q<.94?'chew':'';const scale=1-Math.floor(q*3)*.13;prop.setAttribute('data-scale',String(scale));}
 if(key==='draw'){r=point(r,[196+q*42,190-Math.sin(q*Math.PI)*24+rhythm*5],a);l=point(l,[89,205],a);propPoint=r;propAngle=20;headRot=-7*a;const drawing=$('drawing');drawing?.setAttribute('stroke-dashoffset',String(230*(1-q)));}
 if(key==='bell'){const swing=Math.sin(q*Math.PI*8);r=point(r,[174+16*swing,218-10*Math.abs(swing)],a);handAngle=swing*12;propPoint=r;propAngle=swing*28;headRot=-3*swing*a;$('bellClapper')?.setAttribute('cx',String(-swing*8));}
 if(key==='stand'){const rise=ease((p-.18)/.27);const crouch=ease(p/.14)*(1-rise);sy=1-crouch*.10+.018*Math.sin(rise*Math.PI)*a;y=crouch*6;l=point(l,[65,248],rise);r=point(r,[171,248],rise);headRot=-3*Math.sin(p*Math.PI);}
 if(key==='cook'){const toss=clamp((p-.57)/.22),flip=4*toss*(1-toss);r=point(r,[167,210-flip*15],a);propPoint=[r[0]+23,r[1]];propAngle=-flip*18;l=point(l,[90,225],a);headRot=4*a;$('pancake')?.setAttribute('transform',`translate(0 ${-flip*70}) rotate(${toss*360} 21 0)`);$('burner')?.setAttribute('opacity',String(.65+.3*Math.sin(q*45)));$('steam')?.setAttribute('transform',`translate(${Math.sin(q*18)*2} ${-Math.abs(Math.sin(q*9))*5})`);}
 if(key==='drive'){const st=Math.sin(q*Math.PI*4)*.5*a,rim=th=>[118+40*Math.cos(th),236+17*Math.sin(th)],bump=Math.abs(rhythm)*a;l=point(l,rim(Math.PI+st),a);r=point(r,rim(st),a);y=bump*1.4;rot=1.2*Math.sin(q*Math.PI*2)*a;headRot=-st*9;$('wheelTurn')?.setAttribute('transform',`rotate(${st*180/Math.PI})`);prop.querySelector('#carFront')?.setAttribute('transform',`translate(0 ${-bump*1.6})`);back.setAttribute('transform',`translate(0 ${-bump*.6})`);}
 if(key==='clap'){const beat=(1-Math.cos(q*Math.PI*8))/2;l=point(l,[mix(67,111,beat),181],a);r=point(r,[mix(175,126,beat),181],a);handAngle=-65*beat;headRot=-2*beat;y=-3*beat*a;}
 if(key==='swim'){const stroke=q*Math.PI*8;l=point(l,[83+Math.sin(stroke)*37,195+Math.cos(stroke)*52],a);r=point(r,[153-Math.sin(stroke)*37,195-Math.cos(stroke)*52],a);rot=7*Math.sin(stroke)*a;y=10*a+Math.sin(stroke*2)*3*a;legAngles=[Math.sin(stroke)*15*a,-Math.sin(stroke)*15*a];headRot=-rot*.6;}
 if(extra[key]){
 const pose=extra[key].pose({a,q,p,s:rhythm});
 l=point(l,pose.l||l,a);r=point(r,pose.r||r,a);
 x=pose.x||0;y=pose.y||0;rot=pose.rot||0;sx=pose.sx||1;sy=pose.sy||1;headRot=pose.headRot||0;
 propPoint=pose.propPoint||null;propAngle=pose.propAngle||0;
 if(propPoint){if(key==='read'){const center=[(l[0]+r[0])/2,(l[1]+r[1])/2];propPoint=[center[0],center[1]];}else if(pose.r){propPoint=[r[0]+pose.propPoint[0]-pose.r[0],r[1]+pose.propPoint[1]-pose.r[1]];}}
 if(pose.feet)feet=pose.feet.map((f,i)=>[mix(i?143:98,f[0],a),mix(317,f[1],a),f[2]*a]);
 pivot=pose.pivot||null;
 actor.dataset.eyes=a>.4?(pose.eyes||''):'';actor.dataset.mouth=a>.4?(pose.mouth||''):'';
 if(pose.legs)legAngles=pose.legs.map(angle=>angle*a);
 for(const [id,transform]of Object.entries(pose.fx||{})){(scenery.querySelector('#'+id)||back.querySelector('#'+id))?.setAttribute('transform',transform);}
 }
 // Settle unweighted rotations and scales as well as wrist targets before returning to idle.
 const settle=ease(p/.12)*(1-ease((p-.86)/.14));
 x*=settle;y*=settle;rot*=settle;sx=mix(1,sx,settle);sy=mix(1,sy,settle);headRot*=settle;propAngle*=settle;
 if(reduced){rot=x=y=0;sx=sy=1;headRot=0;handAngle=0;}
 else{
 // Life layer: weight, anticipation, squash and stretch, hand follow-through and springy ears and tails. Runs for every action.
 const ldt=Math.min(.05,Math.max(.001,(now-lastLife)/1000));lastLife=now;
 const vx=(x-prevX)/ldt,vy=(y-prevY)/ldt;prevX=x;prevY=y;
 const crouch=Math.sin(clamp(p/.15)*Math.PI);sy*=1-.045*crouch;sx*=1+.02*crouch;
 if(prevVy>260&&vy<prevVy*.35)squash=Math.min(.14,prevVy/3600);prevVy=vy;squash*=Math.exp(-ldt*9);
 const stretch=clamp((-vy+260)/1160,0,1)*.06-clamp((vy-260)/1160,0,1)*.0;sy*=1+stretch-squash;sx*=1/Math.sqrt(Math.max(.8,1+stretch-squash));
 if(key!=='clap'){const k=1-Math.exp(-ldt*26);if(!lS){lS=l.slice();rS=r.slice();}else{lS=[lS[0]+(l[0]-lS[0])*k,lS[1]+(l[1]-lS[1])*k];rS=[rS[0]+(r[0]-rS[0])*k,rS[1]+(r[1]-rS[1])*k];}
 if(propPoint)propPoint=[propPoint[0]+rS[0]-r[0],propPoint[1]+rS[1]-r[1]];l=lS;r=rS;}
 headRot-=rot*.3;
 const drive=-vy*.012-vx*.01-rot*.6;
 earV+=((drive-earA)*150-earV*9)*ldt;earA=clamp(earA+earV*ldt,-24,24);
 tailV+=((drive*1.6-tailA)*90-tailV*6)*ldt;tailA=clamp(tailA+tailV*ldt,-34,34);
 $('earsRig')?.setAttribute('transform',`rotate(${earA} 117 60)`);$('tailRig')?.setAttribute('transform',`rotate(${tailA} 150 258)`);
 }
 const held=Boolean(prop.innerHTML),grip=held&&!['hat'].includes(key);
 const naturalAngle=(w,shoulder)=>Math.atan2(w[1]-shoulder[1],w[0]-shoulder[0])*180/Math.PI+90;
 const leftAngle=key==='clap'?65:mix(165,naturalAngle(l,[97,174]),a*.8);
 const rightAngle=key==='clap'?handAngle:mix(0,naturalAngle(r,[140,174]),a*.65)+handAngle;
 setArm(left,SH()[0],l,-1,leftAngle,key==='read'||key==='cycle'||key==='climb'||extra[key]?.both);
 setArm(right,SH()[1],r,1,rightAngle,grip||key==='cycle'||key==='climb'||extra[key]?.both);
 if(!feet)feet=legAngles.map((angle,i)=>{const rad=angle*Math.PI/180;return [(i?143:98)-Math.sin(rad)*48,269+Math.cos(rad)*48,-angle*.35];});
 setLeg(legLeft,HP()[0],feet[0],-1);setLeg(legRight,HP()[1],feet[1],1);
 const limbFade=reduced?1:ease(p/.075)*(1-ease((p-.925)/.075));
 rig.style.opacity=String(limbFade);legRig.style.opacity=String(limbFade);
 for(const id of ['leftArm','rightArm','leftLeg','rightLeg']){$(id).style.visibility=key==='bath'&&id.includes('Leg')?'hidden':'visible';$(id).style.opacity=String(1-limbFade);}
 prop.style.opacity=String(ease(p/.12)*(1-ease((p-.9)/.1)));scenery.style.opacity=String(ease(p/.10)*(1-ease((p-.91)/.09)));back.style.opacity=scenery.style.opacity;
 actor.style.transformOrigin=pivot||'50% 96%';
 actor.style.transform=`translate(${x*factor*kz}px,${y*factor*kz}px) rotate(${rot*factor}deg) scale(${sx},${sy})`;
 const dt=Math.min(.05,Math.max(0,(now-lastFrame)/1000));lastFrame=now;headLag+=(headRot-headLag)*(1-Math.exp(-dt*20));head?.setAttribute('transform',`rotate(${headLag*factor} 115 140)`);
 if(propPoint){const sc=key==='eat'?prop.getAttribute('data-scale')||1:1;prop.setAttribute('transform',`translate(${propPoint}) rotate(${propAngle*factor}) scale(${sc})`);}else prop.removeAttribute('transform');
 shadow.style.transform=`translateX(${x*.35}px) scale(${Math.max(.35,1-Math.max(0,-y)/140)})`;shadow.style.opacity=String(Math.max(.22,.85-Math.max(0,-y)/100));
 if(elapsed<1)frame=requestAnimationFrame(render);
 }
 frame=requestAnimationFrame(render);return duration;
 }
 return {has:key=>keys.includes(key),play,stop,invalidate,durations,cues:cueMap};
})();
