/* Shared SVG joints let every character use both animation systems. */
window.PoggCharacters = (() => {
 const $ = id => document.getElementById(id);
 const actor = $('pogg');
 const original = actor.innerHTML;
 const catalog = [
  {id:'pogg',name:'Pogg',accent:'#799d51',fur:'#a6c212',dark:'#637b13'},
  {id:'milo',name:'Milo',accent:'#6c9fc0',fur:'#dba363',dark:'#8d633e',light:'#f4cf93',suit:'#77a9c8'},
  {id:'luna',name:'Luna',accent:'#c28fb9',fur:'#dcc6df',dark:'#88718d',light:'#f4e7ef',suit:'#b68ebc'},
  {id:'pip',name:'Pip',accent:'#d4939d',fur:'#e8a8ae',dark:'#aa6c7c',light:'#f7ccd1',suit:'#81b5ae'},
  {id:'ziggy',name:'Ziggy',accent:'#c7995e',fur:'#b98759',dark:'#805c44',light:'#edc999',suit:'#daa363'}
 ];
 let current=catalog[0],pending=current.id,boot=true;
 try{const saved=localStorage.getItem('pogg-character');if(catalog.some(c=>c.id===saved))pending=saved}catch{}
 const outline='stroke="var(--outline)" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"';
 function art(c){
  if(c.id==='pogg')return original;
  let ears='',shape='',muzzle='',tail='';
  if(c.id==='milo'){
   ears='<path d="M68 42Q37 24 40 77Q41 101 60 91L78 62M163 42Q193 24 195 77Q194 100 176 91L157 62" fill="url(#boot)"/>';
   shape='<path d="M60 72Q55 28 109 28Q168 21 177 70L174 111Q167 145 117 147Q69 144 61 112Z" fill="url(#face)"/>';
   muzzle='<ellipse cx="117" cy="113" rx="39" ry="25" fill="url(#eye)"/><path d="M105 106Q117 99 129 106Q128 117 117 119Q106 115 105 106" fill="#655144"/><path d="M117 119V126" fill="none"/>';
   tail='<path d="M145 249Q185 266 187 228Q199 268 157 278" fill="url(#skin)"/>';
  }else if(c.id==='luna'){
   ears='<path d="M78 59Q47 -7 66 2Q85 -1 101 48M132 49Q139 -6 156 2Q177 7 155 62" fill="url(#skin)"/><path d="M79 44Q60 6 69 9L89 46M143 45Q148 9 157 10L153 49" fill="#d698b0" stroke="none"/>';
   shape='<path d="M62 78Q65 34 116 35Q166 34 174 78L169 116Q157 145 117 148Q77 145 65 117Z" fill="url(#face)"/>';
   muzzle='<ellipse cx="117" cy="116" rx="31" ry="22" fill="#fff0f3"/><path d="M109 106H125L117 114Z" fill="#bd8196"/><path d="M109 127V137H116V128M119 128V137H126V126" fill="#fffdf6" stroke-width="1"/>';
   tail='<circle cx="150" cy="258" r="16" fill="#f8eff3"/>';
  }else if(c.id==='pip'){
   ears='<path d="M68 60Q37 6 77 28L94 45M142 43Q187 6 170 64" fill="url(#skin)"/><path d="M67 40 58 25 80 41M153 42 174 25 164 47" fill="#cc8194" stroke="none"/>';
   shape='<path d="M57 83Q56 33 114 29Q176 29 180 86Q185 141 118 149Q53 145 57 83Z" fill="url(#face)"/>';
   muzzle='<ellipse cx="117" cy="109" rx="29" ry="19" fill="url(#skin)"/><ellipse cx="106" cy="108" rx="5" ry="7" fill="#a8667b" stroke="none"/><ellipse cx="128" cy="108" rx="5" ry="7" fill="#a8667b" stroke="none"/>';
   tail='<path d="M148 253Q184 238 177 260Q167 273 162 259Q160 249 174 253" fill="none" stroke="#d88e9e" stroke-width="7"/>';
  }else{
   ears='<circle cx="61" cy="80" r="26" fill="url(#skin)"/><circle cx="174" cy="80" r="26" fill="url(#skin)"/><circle cx="61" cy="80" r="17" fill="#ebc398"/><circle cx="174" cy="80" r="17" fill="#ebc398"/>';
   shape='<path d="M61 77Q56 27 116 23Q177 25 175 83L169 117Q155 148 118 148Q78 146 65 119Z" fill="url(#face)"/><path d="M73 72Q73 42 99 44Q116 45 118 60Q128 38 150 46Q168 51 165 81L158 122Q144 140 117 140Q88 140 76 119Z" fill="#edc999"/>';
   muzzle='<ellipse cx="117" cy="111" rx="31" ry="22" fill="#f3d6ad"/><ellipse cx="117" cy="105" rx="8" ry="5" fill="#8c664c" stroke="none"/>';
   tail='<path d="M148 263Q204 284 194 235Q190 212 175 226Q165 242 182 244" fill="none" stroke="#a8744d" stroke-width="12"/>';
  }
  return `<defs><linearGradient id="skin" x1="0" y1="0" x2="1" y2=".4"><stop stop-color="${c.dark}"/><stop offset=".28" stop-color="${c.fur}"/><stop offset=".55" stop-color="${c.light}"/><stop offset="1" stop-color="${c.fur}"/></linearGradient>
  <radialGradient id="face" cx=".37" cy=".28" r=".76"><stop stop-color="${c.light}"/><stop offset=".55" stop-color="${c.fur}"/><stop offset="1" stop-color="${c.dark}"/></radialGradient>
  <linearGradient id="eye" x2=".25" y2="1"><stop stop-color="#ffffff"/><stop offset=".7" stop-color="#fffdf4"/><stop offset="1" stop-color="#d9d6cd"/></linearGradient>
  <linearGradient id="suit" x1="0" x2="1" y2=".15"><stop stop-color="${c.dark}"/><stop offset=".25" stop-color="${c.suit}"/><stop offset=".52" stop-color="${c.suit}"/><stop offset="1" stop-color="${c.dark}"/></linearGradient>
  <linearGradient id="shine" x2=".6" y2="1"><stop stop-color="white" stop-opacity=".55"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
  <radialGradient id="iris" cx=".4" cy=".35"><stop stop-color="${c.accent}"/><stop offset="1" stop-color="#35433f"/></radialGradient>
  <linearGradient id="boot" x2=".3" y2="1"><stop stop-color="${c.fur}"/><stop offset=".45" stop-color="${c.dark}"/><stop offset="1" stop-color="#35423e"/></linearGradient>
  <linearGradient id="metal" x2=".3" y2="1"><stop stop-color="#fff9ce"/><stop offset=".45" stop-color="#edc779"/><stop offset="1" stop-color="#ac7941"/></linearGradient></defs>
  <g ${outline}><g id="tailRig">${tail}</g>
  <g id="leftLeg"><path d="M96 263 91 315 109 319 115 264" fill="url(#suit)"/><path d="M90 310Q71 307 67 331Q76 344 113 338L113 316Z" fill="url(#boot)"/><path d="M72 334H110" stroke="#fff5db" stroke-width="4"/></g>
  <g id="rightLeg"><path d="M126 264 126 316 146 319 146 263" fill="url(#suit)"/><path d="M129 315Q162 308 178 333Q173 344 128 337Z" fill="url(#boot)"/><path d="M132 334H172" stroke="#fff5db" stroke-width="4"/></g>
  <path d="M102 137 99 157Q79 171 86 212L84 263Q113 284 152 266L148 205Q151 171 132 156L131 138Z" fill="url(#suit)"/>
  <path d="M97 177Q91 203 94 239L108 242 108 180Z" fill="url(#shine)" stroke="none"/>
  <path d="M136 178 139 244M92 240H143" stroke="#ffffff" stroke-opacity=".28" stroke-width="1" fill="none"/>
  <rect x="100" y="229" width="32" height="12" rx="4" fill="${c.dark}" stroke="none" opacity=".3"/>
  <path d="M106 233H126" stroke="#fff9e4" stroke-width="1" opacity=".65"/>
  <path d="M99 155Q117 171 134 155" fill="none" stroke="#fff2dc" stroke-width="8"/>
  <path d="M88 252H149" stroke="${c.dark}" stroke-width="8"/><rect x="110" y="247" width="18" height="12" rx="3" fill="url(#metal)"/>
  <circle cx="119" cy="209" r="21" fill="${c.dark}" opacity=".25" stroke="none"/><circle cx="119" cy="207" r="19" fill="url(#metal)" stroke="#fff2ce" stroke-width="1.5"/><circle cx="119" cy="207" r="15" fill="#fff7e1" stroke="none"/><path d="m119 192 4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1Z" fill="url(#suit)" stroke="none"/>
  <path id="leftArm" d="M100 169Q90 161 84 180L65 241Q54 246 56 263L59 284Q65 294 67 282L65 265 75 287Q83 293 82 282L75 261 86 275Q94 280 91 268L79 248 99 183Z" fill="url(#skin)"/>
  <g id="rightArm" style="transform-origin:143px 180px"><path d="M140 175 157 198 185 156" fill="none" stroke="${c.dark}" stroke-width="12"/><path d="M140 175 157 198 185 156" fill="none" stroke="${c.fur}" stroke-width="8"/><path d="M181 163Q171 151 178 128Q180 119 186 123L185 140 202 111Q209 106 211 113L197 143 221 126Q230 124 228 132L207 154Q193 171 181 163Z" fill="url(#skin)"/></g>
  <g id="headRig"><g id="earsRig">${ears}</g>${shape}
  <path d="M78 53Q91 35 110 39" fill="none" stroke="${c.light}" stroke-width="5" opacity=".48"/>
  <path d="M80 49Q93 43 103 49M133 49Q146 42 156 50" stroke="${c.dark}" stroke-width="3.5" fill="none"/>
  <ellipse cx="78" cy="106" rx="10" ry="6" fill="#ed8b93" stroke="none" opacity=".3"/><ellipse cx="158" cy="106" rx="10" ry="6" fill="#ed8b93" stroke="none" opacity=".3"/>
  <ellipse cx="92" cy="77" rx="20" ry="25" fill="url(#eye)" stroke="none"/><ellipse cx="143" cy="77" rx="20" ry="25" fill="url(#eye)" stroke="none"/>
  <g class="pupils" stroke="none"><ellipse cx="97" cy="81" rx="10" ry="13" fill="url(#iris)"/><ellipse cx="139" cy="81" rx="10" ry="13" fill="url(#iris)"/><ellipse cx="98" cy="82" rx="5.5" ry="8" fill="#222f30"/><ellipse cx="138" cy="82" rx="5.5" ry="8" fill="#222f30"/><circle cx="94" cy="76" r="3.5" fill="white"/><circle cx="135" cy="76" r="3.5" fill="white"/><circle cx="101" cy="86" r="1.5" fill="#fff" opacity=".8"/><circle cx="142" cy="86" r="1.5" fill="#fff" opacity=".8"/></g>
  ${muzzle}<path d="M92 113h1m5 4h1m42-4h1m-6 4h1" stroke="${c.dark}" stroke-width="2" opacity=".5"/>
  <path d="M105 128Q117 138 132 127" fill="none" stroke="${c.dark}" stroke-width="3"/>
  <g class="eyelids" fill="none" stroke="${c.dark}" stroke-width="3"><path d="M79 82Q92 91 106 81M130 82Q143 91 155 81"/></g>
  <ellipse class="open-mouth" cx="117" cy="129" rx="11" ry="10" fill="${c.dark}" stroke="none"/></g></g>`;
 }
 function markup(c,prefix){let content=art(c);content=content.replace(/id="([^"]+)"/g,(_,id)=>`id="${prefix}${id}"`).replace(/url\(#([^)]+)\)/g,(_,id)=>`url(#${prefix}${id})`);return `<svg viewBox="20 -8 205 362" aria-hidden="true" style="--outline:${c.dark}">${content}</svg>`;}
 function apply(id){const c=catalog.find(c=>c.id===id);if(!c)return;window.PoggScenes?.invalidate();actor.innerHTML=art(c);actor.style.setProperty('--outline',c.dark);actor.style.setProperty('--fur',c.fur);actor.dataset.character=c.id;current=c;window.PoggAudio?.setCharacter?.(c.id);try{localStorage.setItem('pogg-v2-character',JSON.stringify(c.id))}catch{}window.PoggBackgrounds?.clear();actor.setAttribute('aria-label',`${c.name}, ${window.PoggI18n.t('char.'+c.id+'.species').toLowerCase()}`);$('characterName').textContent=c.name;$('characterButton').setAttribute('aria-label',window.PoggI18n.t('char.switch',{name:c.name}));$('heroTitle').textContent=window.PoggI18n.t('char.hero',{name:c.name});$('wordLabel').textContent=window.PoggI18n.t('char.tell',{name:c.name});$('bubble').textContent=window.PoggI18n.t('char.hi',{name:c.name});try{localStorage.setItem('pogg-character',c.id)}catch{} }
 const dialog=$('characterPicker'),grid=$('characterGrid'),start=$('chooseCharacter'),cancel=$('cancelCharacter');
 function select(id){pending=id;grid.querySelectorAll('button').forEach(b=>{const selected=b.dataset.character===id;b.setAttribute('aria-pressed',String(selected));b.querySelector('.character-check').textContent=selected?'✓':''});start.textContent=window.PoggI18n.t('char.play',{name:catalog.find(c=>c.id===id).name});}
 catalog.forEach((c,i)=>{const button=document.createElement('button');button.type='button';button.className='character-card';button.dataset.character=c.id;button.style.setProperty('--character-accent',c.accent);button.setAttribute('aria-label',`${c.name}, ${window.PoggI18n.t('char.'+c.id+'.species')}`);button.innerHTML=`<span class="character-check" aria-hidden="true"></span>${markup(c,`preview-${i}-`)}<strong>${c.name}</strong><span class="character-species">${window.PoggI18n.t('char.'+c.id+'.species')}</span>`;button.onclick=()=>select(c.id);grid.append(button)});
 function open(startup=false){boot=startup;window.reset?.();cancel.hidden=startup;select(startup?pending:current.id);$('pickerHeading').textContent=window.PoggI18n.t(startup?'char.choose':'char.next');dialog.showModal();grid.querySelector(`[data-character="${pending}"]`).focus();}
 start.onclick=()=>{window.reset?.();apply(pending);boot=false;dialog.close();$('word').focus()};
 cancel.onclick=()=>dialog.close();dialog.addEventListener('cancel',event=>{if(boot)event.preventDefault()});
 $('characterButton').onclick=()=>open(false);
 return {open,apply,art:markup,catalog,get current(){return current},message:text=>text.replace(/Pogg/g,current.name),description:()=>`${current.name}, ${window.PoggI18n.t('char.'+current.id+'.species').toLowerCase()}`};
})();
