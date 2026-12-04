/* Smooth trajectories in normalized scene time, shared by all character rigs. */
window.PoggMotion = (() => {
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
 const mix=(a,b,t)=>a+(b-a)*t;
 function track(t,frames){if(t<=frames[0][0])return frames[0][1];for(let i=1;i<frames.length;i++)if(t<=frames[i][0])return mix(frames[i-1][1],frames[i][1],ease((t-frames[i-1][0])/(frames[i][0]-frames[i-1][0])));return frames.at(-1)[1];}
 function joint(origin,target,length,side){const dx=target[0]-origin[0],dy=target[1]-origin[1],distance=Math.hypot(dx,dy)||.001;const reach=Math.min(distance,length*2-.01),bend=Math.sqrt(Math.max(0,length*length-reach*reach/4));return [(origin[0]+target[0])/2-side*dy/distance*bend,(origin[1]+target[1])/2+side*dx/distance*bend];}
 function stride(t,phase,run=false){const cycle=((t+phase)%1+1)%1;const stance=run?.42:.62;const reach=run?25:17;const height=run?24:11;
 if(cycle<stance)return {x:mix(reach,-reach,ease(cycle/stance)),y:0,angle:mix(-7,9,cycle/stance)};
 const swing=(cycle-stance)/(1-stance);return {x:mix(-reach,reach,ease(swing)),y:-Math.sin(swing*Math.PI)*height,angle:-Math.sin(swing*Math.PI)*14};}
 return {clamp,ease,mix,track,joint,stride};
})();
(() => {
 const D=window.PoggAdventures,M=window.PoggMotion,{ease,track,clamp}=M;
 const revise=(key,fn)=>{const previous=D[key].pose;D[key].pose=args=>({...previous(args),...fn(args)});};
 for(const key of ['walk','run']){
 const run=key==='run',cycles=run?3.5:2.5;
 revise(key,({a,q})=>{const phase=q*cycles,theta=phase*Math.PI*2;const lf=M.stride(phase,0,run),rf=M.stride(phase,.5,run);return {x:Math.sin(theta)*1.6*a,y:run?-Math.pow(Math.sin(theta),2)*4*a:-Math.pow(Math.sin(theta),2)*1.5*a,rot:((run?7:1.5)+Math.sin(theta)*(run?1.6:.6))*a,headRot:-Math.sin(theta)*1.2*a,l:[72-Math.max(0,Math.sin(theta))*(run?14:6),(run?240:248)-Math.sin(theta)*(run?30:12)],r:[164+Math.max(0,-Math.sin(theta))*(run?14:6),(run?240:248)+Math.sin(theta)*(run?30:12)],legs:[0,0],feet:[[98+lf.x,317+lf.y,lf.angle],[143+rf.x,317+rf.y,rf.angle]]};});
 D[key].cues=Array.from({length:run?7:5},(_,i)=>[.2+i*.58/(cycles*2),'step']);
 }
 revise('jump',({p,a})=>{
 let height=0,crouch=0,stretch=0;
 for(const [launch,land]of [[.27,.44],[.57,.75]]){
 const t=(p-launch)/(land-launch);
 if(t>=0&&t<=1){height=4*t*(1-t);stretch=Math.sin(t*Math.PI);}
 crouch+=track(p,[[0,0],[launch-.07,0],[launch-.025,1],[launch,0],[land,0],[land+.035,.7],[land+.10,0],[1,0]]);
 }
 return {y:-height*50+crouch*5,sx:1+crouch*.035-stretch*.012,sy:1-crouch*.06+stretch*.018,l:[66-height*14,236-height*105],r:[171+height*12,236-height*105],legs:[0,0],feet:[[98-height*8,317-height*12-crouch*4,-height*9],[143+height*8,317-height*12-crouch*4,height*9]],headRot:-height*3};
 });
 D.jump.cues=[[.27,'boing'],[.44,'land'],[.57,'boing'],[.75,'land']];
 revise('cycle',({q,a})=>{const theta=q*Math.PI*6;return {y:0,rot:0,headRot:2*a,l:[169,212],r:[185,211],legs:[0,0],feet:[[130+Math.sin(theta)*18,298+Math.cos(theta)*17,-Math.sin(theta)*8],[145-Math.sin(theta)*18,298-Math.cos(theta)*17,Math.sin(theta)*8]]};});
 revise('ball',({p,a})=>{
 const wind=track(p,[[0,0],[.24,0],[.34,1],[.44,-1.25],[.52,-.7],[.66,0],[1,0]]),travel=clamp((p-.44)/.32);
 return {rot:wind*3*a,headRot:-wind*2*a,legs:[0,0],feet:[[98,317,0],[143-wind*25,317-Math.abs(wind)*11,-wind*22]],fx:{ball:`translate(${147+travel*185} ${314-4*travel*(1-travel)*90}) rotate(${travel*430})`}};
 });
 revise('hide',({q,a})=>{const peek=ease((q-.5)/.22);return {x:(-10+peek*45)*a,y:28*(1-peek)*a,l:[92-28*peek,87+118*peek],r:[144+33*peek,87+53*peek],headRot:peek*8*a,fx:{bush:`translate(${-peek*28} 0)`}};});
 revise('swing',({p,a})=>{const angle=Math.sin((p-.2)*Math.PI*3)*12*a;return {x:0,y:0,rot:angle,pivot:'50% -17%',headRot:-angle*.16,l:[78,173],r:[157,173],legs:[angle*.6,angle*.6]};});
 revise('climb',({q,a})=>{const ascent=track(q,[[0,0],[.15,0],[.30,18],[.45,18],[.6,36],[.75,36],[.9,52],[1,52]]);const reach=Math.sin(q*Math.PI*6);return {y:-ascent*a,rot:reach*1.2*a,l:[73,138+Math.min(0,reach)*28],r:[167,138-Math.max(0,reach)*28],headRot:-4*a,legs:[0,0],feet:[[92,314-Math.max(0,reach)*22,-5],[151,314+Math.min(0,reach)*22,5]]};});
 revise('fly',({a,q})=>({y:-a*(25+Math.sin(q*Math.PI)*22)}));
 revise('slide',({q,a})=>{const t=ease(q);return {x:(-27+75*t)*a,y:(-45+66*t)*a,rot:(-8+16*t)*a,legs:[-24,24],headRot:-3*a};});
 revise('read',({q,a})=>{const turn=ease((q-.37)/.15),second=ease((q-.78)/.12);return {headRot:(4+Math.sin(q*Math.PI*2)*2)*a,fx:{page:`translate(0 0) scale(${Math.cos((turn+second)*Math.PI)} 1)`}};});
 D.read.cues=[[.22,'page'],[.455,'page'],[.69,'page']];
 revise('shiver',({p,a})=>({x:Math.sin(p*90)*.7*a,rot:Math.sin(p*90)*.8*a,headRot:Math.sin(p*90-1)*1.1*a,sy:1-.018*a}));
 revise('light',({q})=>({fx:{lampglow:`translate(205 115) scale(${ease((q-.22)/.08)})`}}));
 // Give each action its own pace; avoid one metronomic four-beat motion everywhere.
 const cycles={laugh:3,dance:2.5,fly:1.5,moon:.5,piano:3.5,dog:2,cat:1.5,camp:1,yawn:.5,sit:.5,shout:.5,sing:1.5,sleep:1.5,party:2.5,sail:1,holiday:1,bath:2,phone:1,brush:3};
 for(const [key,count]of Object.entries(cycles)){const original=D[key].pose;D[key].pose=args=>original({...args,s:Math.sin(args.q*Math.PI*2*count)});}
})();
