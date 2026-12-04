/* Gentle, original procedural effects. No downloads or autoplay. */
window.PoggAudio = (() => {
 let ctx,master,bus,ambienceBus,musicBus,activeOutput,muted=false,generation=0,volume=.4,musicOn=true;const nodes=new Set();
 try{muted=localStorage.getItem('pogg-muted')==='true'}catch{}
 function init(){if(ctx)return true;const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return false;try{ctx=new Context();master=ctx.createGain();master.gain.value=muted?0:volume;const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.knee.value=16;limiter.ratio.value=4;const warmth=ctx.createBiquadFilter();warmth.type='lowpass';warmth.frequency.value=3600;warmth.Q.value=.4;master.connect(warmth);warmth.connect(limiter);limiter.connect(ctx.destination);
 // A short, soft room reverb rounds off the hard synthetic edges that read as metallic.
 const room=ctx.createConvolver(),roomGain=ctx.createGain(),len=Math.floor(ctx.sampleRate*.7),impulse=ctx.createBuffer(2,len,ctx.sampleRate);for(let c=0;c<2;c++){const data=impulse.getChannelData(c);let last=0;for(let i=0;i<len;i++){last=.7*last+.3*(Math.random()*2-1);data[i]=last*Math.pow(1-i/len,2.4)*2.2}}room.buffer=impulse;roomGain.gain.value=.2;warmth.connect(room);room.connect(roomGain);roomGain.connect(limiter);return true}catch{return false}}
 function stop(){
 generation++;if(!ctx)return;
 // Fade the entire old scene, including scheduled sounds, before disconnecting it.
 const end=ctx.currentTime+.065,oldBus=bus,oldAmbience=ambienceBus,oldMusic=musicBus;
 for(const output of [oldBus,oldAmbience])if(output){if(output.gain.cancelAndHoldAtTime)output.gain.cancelAndHoldAtTime(ctx.currentTime);else{const level=output.gain.value;output.gain.cancelScheduledValues(ctx.currentTime);output.gain.setValueAtTime(level,ctx.currentTime);}output.gain.setTargetAtTime(0,ctx.currentTime,.012);}
 for(const source of [...nodes]){try{source.stop(end)}catch{}nodes.delete(source);}
 if(oldBus)setTimeout(()=>{oldAmbience?.disconnect();oldMusic?.disconnect();oldBus.disconnect()},100);
 bus=ambienceBus=musicBus=activeOutput=null;
 }
 function track(source,gain,end,extra){nodes.add(source);source.onended=()=>{nodes.delete(source);source.disconnect();gain.disconnect();extra?.disconnect()};source.stop(end)}
 function envelope(g,t,d,v,attack){
 const a=Math.min(attack,d*.25),release=Math.min(.09,d*.35);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);
 g.gain.exponentialRampToValueAtTime(Math.max(.0001,v*.24),t+Math.max(a,d-release));
 g.gain.linearRampToValueAtTime(0,t+d);
 }
 function tone(t,f,d=.2,v=.3,type='sine',to=f){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);envelope(g,t,d,v*.82,type==='sine'?.012:.03);
 if(type==='sine'){o.connect(g)}else{const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=Math.max(300,Math.min(2600,Math.max(f,to)*2.2));soft.Q.value=.2;o.connect(soft);soft.connect(g);g.connect(activeOutput||bus);o.start(t);track(o,g,t+d+.02,soft);return}
 g.connect(activeOutput||bus);o.start(t);track(o,g,t+d+.02)}
 function noise(t,d=.15,v=.3,f=1500){const n=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),data=b.getChannelData(0);let previous=0;for(let i=0;i<data.length;i++){previous=.62*previous+.38*(Math.random()*2-1);data[i]=previous*1.7;}n.buffer=b;filter.type='bandpass';filter.frequency.value=f;filter.Q.value=.45;envelope(g,t,d,v*.72,.02);n.connect(filter);filter.connect(g);g.connect(activeOutput||bus);n.start(t);track(n,g,t+d+.01,filter)}
 function piano(t,f){[[1,.23,1.15],[2,.065,.65],[3,.023,.38],[4,.008,.22]].forEach(([ratio,v,d])=>tone(t,f*ratio,d,v));noise(t,.028,.035,1100);}
 function melody(t,notes,step=.13,volume=.16,type='sine'){notes.forEach((f,i)=>tone(t+i*step,f,step*1.8,volume,type));}
 function voice(t,notes,step=.12){
 // Soft harmonic vowel-like tones instead of pairs of piercing electronic beeps.
 notes.forEach((f,i)=>{const start=t+i*step,base=f*.78;for(let h=1;h<=4;h++)tone(start,base*h,step*1.7,.12/Math.pow(h,2.3),'sine',base*h*.985);noise(start,step*.85,.012,600);});
 }

 // Cute vocal synth: a vibrato sawtooth "voice" shaped by two moving formant filters, so it sounds like soft little vowels instead of beeps.
 let pitch=1;
 const pitches={pogg:1,milo:.9,luna:1.3,pip:1.05,ziggy:1.45},formants={a:[800,1250],e:[550,1900],i:[330,2300],o:[520,900],u:[350,750],m:[260,1100]};
 function vowel(t,f0,f1,d,v=.2,v1='a',v2=v1,o={}){
 const k=(o.fixed?1:pitch)*(o.fixed?1:1+(Math.random()-.5)*.05);f0*=k;f1*=k;if(o.h)noise(t,Math.min(.05,d*.5),.07,2800);
 const src=ctx.createOscillator(),lfo=ctx.createOscillator(),lfoGain=ctx.createGain(),mix=ctx.createGain(),out=ctx.createGain(),parts=[];
 src.type='sawtooth';if(o.scoop){src.frequency.setValueAtTime(f0*.93,t);src.frequency.linearRampToValueAtTime(f0,t+Math.min(.06,d*.25));}else src.frequency.setValueAtTime(f0,t);src.frequency.linearRampToValueAtTime(f1,t+d);
 lfo.frequency.value=o.vib||6;{const depth=o.vib?Math.min(f0,f1)*(o.depth??.02):0;if(o.vibDelay){lfoGain.gain.setValueAtTime(0,t);lfoGain.gain.linearRampToValueAtTime(depth,t+d*o.vibDelay);}else lfoGain.gain.value=depth;}lfo.connect(lfoGain);lfoGain.connect(src.frequency);
 const a=formants[v1],b=formants[v2];
 [[a[0],b[0],1],[a[1],b[1],.5]].forEach(([from,to,level])=>{const band=ctx.createBiquadFilter(),gain=ctx.createGain();band.type='bandpass';band.Q.value=o.q??3.5;band.frequency.setValueAtTime(from,t);band.frequency.linearRampToValueAtTime(to,t+d);gain.gain.value=level;src.connect(band);band.connect(gain);gain.connect(mix);parts.push(band,gain);});
 envelope(out,t,d,v*2.4,Math.min(.03,d*.3));mix.connect(out);out.connect(activeOutput||bus);
 src.start(t);lfo.start(t);
 const extra={disconnect(){[lfo,lfoGain,mix,...parts].forEach(n=>{try{n.disconnect()}catch{}})}};
 track(src,out,t+d+.03,extra);track(lfo,lfoGain,t+d+.03);
 }
 const sing=(t,notes,chord=[],beat=.32)=>{
 let at=t;
 notes.forEach(([f,beats],i)=>{
 const d=beats*beat*(beats>1?1:.96),held=beats>1,opts={fixed:true,scoop:1,vib:5.6,depth:held?.014:.006,vibDelay:held?.4:.8,q:3.2};
 vowel(at,f,f,d,.2,'a',held?'o':'a',opts);
 vowel(at,f*1.0035,f*1.0035,d,.1,'a',held?'o':'a',{...opts,vib:5.1});
 if(held)vowel(at+.04,f*1.2599,f*1.2599,d-.04,.07,'o','o',{...opts,scoop:0});
 at+=beats*beat;
 });
 chord.forEach(f=>tone(t,f,at-t+.1,.05,'sine'));
 };
 // Each friend has a signature sound: Pogg pops, Milo yips, Luna squeaks, Pip oinks, Ziggy chatters.
 let who='pogg';
 function signature(t,soft=1){switch(who){
 case 'milo':vowel(t,620,400,.09,.2*soft,'a','o',{fixed:true,q:4});noise(t,.05,.05*soft,2000);vowel(t+.15,680,430,.09,.2*soft,'a','o',{fixed:true,q:4});break;
 case 'luna':vowel(t,1250,1750,.07,.14*soft,'i','i',{fixed:true,vib:0});vowel(t+.11,1350,1900,.07,.14*soft,'i','i',{fixed:true,vib:0});break;
 case 'pip':vowel(t,165,118,.15,.26*soft,'m','o',{fixed:true,q:3,depth:.04});vowel(t+.19,155,108,.18,.26*soft,'m','o',{fixed:true,q:3,depth:.04});noise(t,.3,.03*soft,900);break;
 case 'ziggy':for(let i=0;i<4;i++)vowel(t+i*.12,480+(i%2)*140,540,.09,.2*soft,i%2?'a':'u','o',{fixed:true,vib:11});break;
 default:vowel(t,320,520,.1,.16*soft,'o','o',{fixed:true});tone(t+.08,880,.09,.06*soft);}}
 function purr(t,d){
 const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),am=ctx.createGain(),env=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain();
 const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),data=b.getChannelData(0);let last=0;for(let i=0;i<data.length;i++){last=.96*last+.04*(Math.random()*2-1);data[i]=last*9}
 n.buffer=b;f.type='lowpass';f.frequency.value=260;f.Q.value=.6;am.gain.value=.55;lfo.frequency.value=24;depth.gain.value=.45;
 env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.34,t+.18);env.gain.setValueAtTime(.34,t+d-.3);env.gain.linearRampToValueAtTime(0,t+d);
 lfo.connect(depth);depth.connect(am.gain);n.connect(f);f.connect(am);am.connect(env);env.connect(activeOutput||bus);
 n.start(t);lfo.start(t);track(n,env,t+d+.02,f);track(lfo,depth,t+d+.02,am);
 tone(t,58,d,.08,'sine',52);
 }
 function cue(type,t){switch(type){
 case 'giggle':for(let i=0;i<4;i++)vowel(t+i*.1,560+(i%2)*60,640,.055,.18,'i','e',{h:1});break;
 case 'wonder':melody(t,[523,659,784,1047],.18,.12);break;
 case 'beat':tone(t,100,.17,.23,'sine',45);noise(t+.17,.08,.1,2300);tone(t+.32,220,.16,.1,'triangle');break;
 case 'inhale':noise(t,.3,.12,650);tone(t,230,.25,.06,'sine',350);break;
 case 'sneeze':noise(t,.32,.22,1100);vowel(t+.02,420,230,.1,.2,'a','e');break;
 case 'kick':noise(t,.09,.34,420);tone(t,145,.15,.3,'sine',45);break;
 case 'cheer':vowel(t,330,470,.07,.22,'e','a');vowel(t+.08,470,380,.15,.24,'a','a');melody(t+.12,[523,659,784],.1,.06);signature(t+.3,.8);break;
 case 'piano1':piano(t,261.63);break;
 case 'piano2':piano(t,329.63);break;
 case 'piano3':piano(t,392);break;
 case 'piano4':piano(t,523.25);break;
 case 'bark':vowel(t,520,330,.1,.28,'a','o',{fixed:true,q:4});noise(t,.05,.07,1800);vowel(t+.18,600,380,.1,.26,'a','o',{fixed:true,q:4});break;
 case 'meow':vowel(t,500,760,.16,.22,'e','e',{fixed:true,vib:5,depth:.012});vowel(t+.15,760,420,.32,.22,'a','o',{fixed:true,vib:5,depth:.012});break;
 case 'purr':purr(t,.95);break;
 case 'rustle':noise(t,.4,.19,2200);break;
 case 'crackle':for(let i=0;i<7;i++)noise(t+i*.075,.025,.14,800+i*300);break;
 case 'bikebell':[0,.17].forEach(d=>[[1250,.16],[2310,.07],[3250,.025]].forEach(([f,v])=>tone(t+d,f,.5,v)));break;
 case 'pedal':for(let i=0;i<6;i++){noise(t+i*.075,.02,.06,1200);tone(t+i*.075,900-i*40,.012,.03,'sine');}noise(t,.45,.025,500);break;
 case 'brr':vowel(t,200,190,.4,.2,'u','o',{vib:14,depth:.05});break;
 case 'page':noise(t,.38,.13,1250);noise(t+.16,.19,.065,820);break;
 case 'boing':tone(t,150,.14,.14,'sine',420);tone(t+.13,420,.16,.12,'sine',250);tone(t+.26,250,.2,.1,'sine',360);noise(t,.18,.04,700);break;
 case 'land':tone(t,120,.15,.25,'sine',45);noise(t,.11,.14,350);break;
 case 'peek':melody(t,[440,880],.13,.2);break;
 case 'yawn':vowel(t,290,170,.85,.17,'a','o',{vib:3,depth:.012,h:1});noise(t,.9,.04,500);break;
 case 'exhale':noise(t,.65,.09,650);break;
 case 'seat':tone(t,145,.16,.13,'triangle',85);noise(t,.13,.08,360);break;
 case 'hey':vowel(t,300,360,.06,.22,'e','e',{h:1});vowel(t+.07,360,290,.12,.22,'a','e');break;
 case 'echo':vowel(t,230,260,.1,.1,'o','a');vowel(t+.16,230,200,.18,.07,'o','a');break;
 case 'vocal1':sing(t,[[262,.5],[330,.5],[392,1.3]],[131,196,262]);break;
 case 'vocal2':sing(t,[[440,.5],[392,.5],[349,1.3]],[175,220,262]);break;
 case 'vocal4':sing(t,[[392,.6],[330,.6],[262,2.4]],[131,165,196,262]);break;
 case 'vocal3':sing(t,[[330,.5],[392,.5],[440,.5],[523,1.6]],[110,165,220]);break;
 case 'snore':noise(t,.85,.12,300);tone(t+.08,78,.7,.045,'sine',94);break;
 case 'party':melody(t,[392,523,659,784],.09,.18,'triangle');break;
 case 'sip':noise(t,.32,.1,650);tone(t+.12,310,.14,.04,'sine',190);break;
 case 'ahh':vowel(t,250,200,.22,.2,'a','o',{h:1});break;
 case 'seagull':vowel(t,1100,760,.22,.14,'i','a',{fixed:true});vowel(t+.3,950,650,.3,.14,'i','a',{fixed:true});break;
 case 'bubble':[320,530,410,720].forEach((f,i)=>tone(t+i*.13,f,.11,.09,'sine',f*.65));break;
 case 'click':noise(t,.025,.22,2200);break;
 case 'ring':for(let i=0;i<10;i++)tone(t+i*.045,i%2?560:440,.055,.11,'triangle');break;
 case 'whee':vowel(t,380,820,.5,.17,'i','i',{vib:7,depth:.03});tone(t,340,.5,.05,'sine',720);break;
 case 'creak':tone(t,170,.18,.07,'triangle',260);tone(t+.2,255,.2,.06,'triangle',185);noise(t,.38,.02,800);break;
 case 'grip':noise(t,.12,.15,950);break;
 case 'brush':for(let i=0;i<6;i++)noise(t+i*.085,.07,.13,2300+(i%2)*400);break;
 case 'bell':[[760,.26],[1523,.07],[2115,.02]].forEach(([f,v])=>tone(t,f,1.1,v));break;
 case 'clap':{const j=.92+Math.random()*.16;noise(t,.14,.34,900*j);noise(t+.012,.07,.13,1600*j);tone(t,175*j,.05,.12);noise(t+.07,.12,.05,700);break;}
 case 'crunch':for(let i=0;i<4;i++){noise(t+i*.04,.07,.22,700+i*260);tone(t+i*.04,130-i*12,.05,.07,'sine',70);}break;
 case 'scribble':for(let i=0;i<3;i++)noise(t+i*.09,.07,.18,2800);break;
 case 'sparkle':[659,880,1047].forEach((f,i)=>tone(t+i*.09,f,.32,.2));break;
 case 'sizzle':noise(t,.72,.1,1800);for(let i=0;i<7;i++)noise(t+i*.09+Math.random()*.03,.025,.13,1500+Math.random()*1100);break;
 case 'engine':for(let i=0;i<7;i++){const at=t+i*.115;tone(at,78+i*7,.1,.14,'sine',58+i*4);noise(at,.07,.07,260+i*40);}tone(t+.8,120,.2,.1,'sine',190);break;
 case 'horn':[0,.24].forEach(d=>{tone(t+d,392,.15,.17,'triangle',410);tone(t+d,494,.15,.13,'triangle',510);tone(t+d,784,.12,.03,'sine');});break;
 case 'splash':noise(t,.48,.25,700);[450,650,350].forEach((f,i)=>tone(t+i*.06,f,.13,.16,'sine',f*.45));break;
 case 'rise':tone(t,220,.45,.16,'sine',510);break;
 case 'step':{const weight=.92+Math.random()*.16;tone(t,95,.15,.17*weight,'sine',48);noise(t+.012,.14,.11*weight,380);break;}
 case 'pop':tone(t,550,.12,.22,'sine',150);break;
 case 'swish':noise(t,.25,.2,1700);break;
 case 'oink':vowel(t,165,118,.15,.26,'m','o',{fixed:true,q:3,depth:.04,vib:9});vowel(t+.19,155,108,.18,.26,'m','o',{fixed:true,q:3,depth:.04,vib:9});noise(t,.3,.03,900);break;
 case 'quack':vowel(t,430,300,.11,.3,'a','a',{fixed:true,q:5});vowel(t+.15,400,280,.11,.28,'a','a',{fixed:true,q:5});break;
 case 'neigh':vowel(t,520,980,.18,.22,'i','a',{fixed:true,vib:12,depth:.03});vowel(t+.17,980,360,.5,.22,'a','o',{fixed:true,vib:14,depth:.04});noise(t+.1,.4,.05,1500);break;
 case 'squawk':vowel(t,720,980,.12,.26,'a','e',{fixed:true,q:4});vowel(t+.16,920,600,.2,.26,'e','a',{fixed:true,q:4});break;
 case 'squeak':vowel(t,1250,1750,.07,.14,'i','i',{fixed:true,vib:0});vowel(t+.11,1350,1900,.07,.14,'i','i',{fixed:true,vib:0});break;
 case 'chatter':for(let i=0;i<5;i++)vowel(t+i*.12,480+(i%2)*140,540,.09,.2,i%2?'a':'u','o',{fixed:true,vib:11});break;
 case 'tweet':for(let i=0;i<4;i++)tone(t+i*.09,2400+i*180,.07,.07,'sine',3100+i*120);break;
 case 'sigh':vowel(t,260,170,.6,.14,'a','o',{fixed:true,depth:.01,vib:3});noise(t,.6,.05,700);break;
 case 'grr':vowel(t,105,78,.7,.26,'o','a',{fixed:true,depth:.05,q:3,vib:13});noise(t,.7,.1,300);break;
 case 'gasp':noise(t,.22,.2,1500);vowel(t+.03,330,520,.18,.18,'a','a',{fixed:true});break;
 case 'ugh':vowel(t,230,150,.5,.22,'a','o',{fixed:true,depth:.03,vib:6});break;
 case 'hello':vowel(t,330,400,.07,.2,'e','e',{h:1});vowel(t+.09,400,310,.13,.2,'o','o');signature(t+.36,.7);break;
 case 'roll':noise(t,.7,.14,420);noise(t+.1,.5,.06,1300);break;
 case 'roar':vowel(t,125,80,.9,.3,'o','a',{fixed:true,depth:.045,q:3,vib:7});noise(t,.8,.09,260);break;
 case 'beep':melody(t,[880,1175],.07,.11,'triangle');break;
 case 'zap':tone(t,1500,.14,.13,'triangle',260);break;
 case 'tada':melody(t,[523,659,784,1047],.1,.17,'triangle');break;
 case 'whoosh':noise(t,1.1,.24,500);tone(t,70,1.1,.14,'sine',220);break;
 case 'thud':tone(t,120,.14,.3,'sine',48);noise(t,.07,.16,500);break;
 case 'crack':noise(t,.07,.3,2600);tone(t,210,.06,.2,'triangle',90);break;
 case 'hiyah':vowel(t,420,340,.14,.28,'a','e');noise(t,.08,.1,1600);break;
 case 'dribble':tone(t,170,.12,.3,'sine',65);break;
 case 'snare':noise(t,.13,.28,2600);tone(t,190,.08,.12,'triangle',120);break;
 case 'drumkick':tone(t,130,.17,.34,'sine',42);break;
 case 'cymbal':noise(t,.8,.15,6500);break;
 case 'strum':[196,247,294,392,494].forEach((f,i)=>tone(t+i*.028,f,.5,.12,'triangle'));break;
 case 'reel':for(let i=0;i<6;i++)noise(t+i*.05,.03,.1,3200);break;
 case 'snap':noise(t,.02,.22,3200);tone(t,1500,.04,.1,'triangle');break;
 case 'dig':noise(t,.16,.22,520);break;
 case 'coin':melody(t,[1568,2093,2637],.06,.1);break;
 case 'whack':noise(t,.05,.36,1500);tone(t,310,.09,.3,'triangle',110);break;
 case 'tick':tone(t,520,.05,.2,'triangle',380);noise(t,.03,.08,1800);break;
 case 'hmm':vowel(t,210,250,.2,.2,'m','m');vowel(t+.24,250,215,.26,.2,'m','m');break;
 case 'gears':for(let i=0;i<6;i++)tone(t+i*.09,330+i%2*60,.05,.07,'triangle');break;
 }}
 const environments={wave:'park',hat:'room',eat:'room',draw:'room',bell:'park',stand:'room',cook:'kitchen',drive:'road',clap:'room',swim:'water'};
 function ambience(action,start,seconds){
 const kind=window.PoggAdventures?.[action]?.ambience||environments[action]||'park';
 activeOutput=ambienceBus;
 if(['park','night','room','wind','sea','water','road','kitchen','fire'].includes(kind)){
 // One continuous bed replaces the audible 0.8-second noise restarts.
 const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
 const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate),data=buffer.getChannelData(0);let smooth=0;
 const level={room:.006,park:.013,night:.009,wind:.035,sea:.055,water:.035,road:.028,kitchen:.025,fire:.025}[kind];
 for(let i=0;i<data.length;i++){smooth=.97*smooth+.03*(Math.random()*2-1);const t=i/ctx.sampleRate;const swell=.7+.2*Math.sin(t*1.2)+.1*Math.sin(t*.47);data[i]=smooth*4*swell;}
 source.buffer=buffer;filter.type='lowpass';filter.frequency.value=kind==='kitchen'?2200:kind==='water'?1400:kind==='room'?400:900;
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(level,start+.55);gain.gain.setValueAtTime(level,start+seconds-.55);gain.gain.linearRampToValueAtTime(0,start+seconds);
 source.connect(filter);filter.connect(gain);gain.connect(ambienceBus);source.start(start);track(source,gain,start+seconds+.02,filter);
 }
 if(kind==='fire')for(let at=.7;at<seconds-.5;at+=.63+Math.random()*.5)noise(start+at,.04,.035,1000+Math.random()*800);
 if(kind==='park')for(const at of [.6,2.8,4.5])if(at<seconds-.4){tone(start+at,1600,.18,.016,'sine',2100);tone(start+at+.21,1950,.16,.012,'sine',1550);}
 if(kind==='night')for(const at of [1.1,3.5])tone(start+at,2300,.2,.008,'sine',2500);
 activeOutput=bus;
 }
 // Per-action loudness trim, measured by rendering every scene offline so all 62 sit within a few dB of each other.
 // Scenes that stay completely silent on purpose (no effects, music or ambience).
 const tx=key=>window.PoggI18n?window.PoggI18n.t(key):key;
 const quiet=new Set(['cry','baby','stroller','babycry','babysleep','bottle','rattle','crawl','babylaugh']);
 const levels={"wave":1.28,"hat":1.66,"eat":1.64,"draw":0.89,"bell":0.25,"stand":1.14,"cook":1.45,"drive":0.84,"clap":1.21,"swim":0.72,"run":0.97,"laugh":1.89,"moon":0.72,"dance":0.81,"fly":0.8,"sneeze":1.65,"ball":0.97,"piano":0.26,"dog":1.24,"cat":0.36,"camp":1.09,"cycle":0.79,"shiver":0.92,"read":1.99,"jump":0.94,"walk":1.21,"hide":1.14,"yawn":1.29,"grow":0.69,"sit":2.15,"shout":1.58,"sing":0.37,"sleep":1.65,"party":0.78,"sail":0.93,"drink":1.86,"holiday":0.81,"bath":0.9,"light":0.88,"phone":1.12,"slide":1.12,"swing":1.91,"climb":1.51,"brush":0.83,"skate":1.0,"hoops":0.84,"game":1.03,"build":1.2,"dino":0.61,"hero":0.59,"karate":0.95,"fish":0.85,"rocket":0.76,"magic":0.68,"treasure":1.14,"guitar":0.46,"drums":0.7,"kite":1.21,"bat":1.17,"chess":0.67,"telescope":0.68,"think":0.63,"bunny":2.26,"pig":0.88,"monkey":0.91,"duck":0.93,"horse":0.59,"parrot":0.82,"happy":1.23,"sad":1.35,"angry":0.91,"scared":0.93,"surprised":1.03,"excited":0.96,"proud":0.72,"shy":1.01,"worried":0.73,"calm":1.04,"frustrated":1.2,"love":0.7,"silly":1.38,"breathe":1.17};
 // Original, short musical phrases chosen for each action's pace and setting.
 const musicThemes={
 garden:{beat:.62,notes:[60,64,67,69,67,64,62,60],volume:.026},
 play:{beat:.39,notes:[60,67,64,67,69,67,64,62],volume:.03},
 cozy:{beat:.72,notes:[60,64,67,64,62,65,69,65],volume:.022},
 dream:{beat:.85,notes:[72,67,64,67,69,67,64,60],volume:.019},
 water:{beat:.58,notes:[60,64,67,69,67,64,62,65,69,67,65,62],volume:.022},
 adventure:{beat:.52,notes:[60,62,67,64,69,67,62,60],volume:.024},
 winter:{beat:1.05,notes:[72,67,74,69,72,67],volume:.016},
 harmony:{beat:1,notes:[],volume:.012}
 };
 const musicAssignments={};
 const assign=(theme,words)=>words.split(' ').forEach(word=>musicAssignments[word]=theme);
 assign('garden','wave dog cat walk grow');
 assign('play','run dance clap jump party ball cycle');
 assign('cozy','hat eat draw cook laugh read sit drink phone brush stand sneeze');
 assign('dream','moon yawn sleep light bell');
 assign('water','swim sail holiday bath');
 assign('adventure','fly camp hide shout slide swing climb drive');
 assign('winter','shiver');assign('play','happy excited proud silly');assign('garden','surprised love');assign('dream','sad shy worried calm breathe');assign('harmony','angry scared frustrated');assign('harmony','piano sing guitar drums');
 assign('play','skate hoops bat game');assign('adventure','dino hero karate rocket treasure kite');
 assign('cozy','build chess think');assign('garden','bunny pig duck horse');assign('adventure','monkey parrot');assign('water','fish');assign('dream','magic telescope');
 const frequency=midi=>440*Math.pow(2,(midi-69)/12);
 function pad(t,f,d,v){const oscillator=ctx.createOscillator(),gain=ctx.createGain();oscillator.type='sine';oscillator.frequency.value=f;
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(v,t+Math.min(.65,d*.25));gain.gain.setValueAtTime(v,t+d*.65);gain.gain.linearRampToValueAtTime(0,t+d);
 oscillator.connect(gain);gain.connect(musicBus);oscillator.start(t);track(oscillator,gain,t+d+.02);}
 function soundtrack(action,start,seconds,cues){
 const theme=musicThemes[musicAssignments[action]];if(!theme)return;
 musicBus=ctx.createGain();musicBus.connect(bus);musicBus.gain.setValueAtTime(.8,start);
 // Ease the music down under clustered action sounds, then gently bring it back.
 const events=cues.map(([at])=>start+seconds*at).sort((a,b)=>a-b);const groups=[];
 for(const t of events){const last=groups.at(-1);if(last&&t-last[1]<.5)last[1]=t;else groups.push([t,t]);}
 for(const [first,last]of groups){musicBus.gain.setTargetAtTime(.42,Math.max(start,first-.09),.04);musicBus.gain.setTargetAtTime(.8,last+.28,.18);}
 const end=start+seconds-.12;
 pad(start+.08,frequency(48),seconds-.2,theme.volume*.42);pad(start+.08,frequency(55),seconds-.2,theme.volume*.25);
 activeOutput=musicBus;
 for(let i=0;i<32;i++){const t=start+.22+i*theme.beat;if(t>end-.4||!theme.notes.length)break;
 const f=frequency(theme.notes[i%theme.notes.length]),duration=Math.min(theme.beat*1.55,end-t);
 tone(t,f,duration,theme.volume);tone(t,f*2,duration*.65,theme.volume*.16);
 if(musicAssignments[action]==='play'&&i%2===0)tone(t,frequency(36),.22,.02,'sine');
 }
 activeOutput=bus;
 }
 function play(action,duration,cues=[]){stop();if(quiet.has(action)||muted||!init())return;const token=generation;const launch=()=>{if(token!==generation||muted)return;const start=ctx.currentTime+.025;bus=ctx.createGain();bus.gain.setValueAtTime(0,start);bus.gain.linearRampToValueAtTime(levels[action]||1,start+.04);bus.connect(master);ambienceBus=ctx.createGain();ambienceBus.gain.value=.75;ambienceBus.connect(bus);activeOutput=bus;ambience(action,start,duration/1000);if(musicOn)soundtrack(action,start,duration/1000,cues);for(const [at,type]of cues)cue(type,start+duration*at/1000)};if(ctx.state==='suspended')ctx.resume().then(launch).catch(()=>{});else launch()}
 function setMuted(value){muted=!!value;if(muted)stop();if(master)master.gain.setTargetAtTime(muted?0:volume,ctx.currentTime,.02);try{localStorage.setItem('pogg-muted',String(muted))}catch{}}
 function setVolume(v){volume=Math.max(0,Math.min(1,v))*.7;if(master&&!muted)master.gain.setTargetAtTime(volume,ctx.currentTime,.02);}
 function setMusic(on){musicOn=!!on;if(!on&&musicBus)musicBus.gain.setTargetAtTime(0,ctx.currentTime,.05);}
 // Short interface sounds (taps, chimes, fanfare) that do not touch the running scene.
 function ui(kind){if(muted||!init())return;const go=()=>{const t=ctx.currentTime+.01,previous=activeOutput,g=ctx.createGain();g.connect(master);activeOutput=g;try{switch(kind){case 'tap':tone(t,660,.07,.12,'triangle',880);break;case 'chip':noise(t,.06,.07,2400);break;case 'chime':melody(t,[784,988,1319],.09,.14,'triangle');break;case 'fav':melody(t,[880,1175],.07,.12);break;case 'win':melody(t,[523,659,784,1047,1319],.09,.15,'triangle');break;case 'spell':melody(t,[523,587,659,698],.07,.11);noise(t,.05,.05,1800);break;case 'shutter':noise(t,.025,.24,2400);noise(t+.07,.035,.2,1700);tone(t+.12,1319,.08,.05);break;case 'gameon':melody(t,[392,523,659,784,1047],.06,.13,'triangle');tone(t+.34,1319,.18,.08);break;case 'clapper':noise(t,.14,.3,900);noise(t+.012,.07,.12,1600);tone(t,175,.05,.1);tone(t+.2,523,.1,.08);break;}}finally{activeOutput=previous;setTimeout(()=>g.disconnect(),1800)}};if(ctx.state==='suspended')ctx.resume().then(go).catch(()=>{});else go()}
 function setCharacter(id){who=pitches[id]?id:'pogg';pitch=pitches[who];}
 return {isQuiet:action=>quiet.has(action),play,stop,setMuted,setCharacter,setVolume,setMusic,ui,musicFor:action=>quiet.has(action)?tx('music.quiet'):musicThemes[musicAssignments[action]]?tx('music.'+musicAssignments[action]):'',get muted(){return muted},get available(){return !!(window.AudioContext||window.webkitAudioContext)}};
})();
