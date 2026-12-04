/* Animal friends: six more pets to meet (bunny, pig, monkey, duck, horse, parrot).
   Same pose contract as more-adventures.js; each animal sits at Pogg's side like the dog and cat. */
(() => {
 const defs=window.PoggAdventures;
 const P=(d,fill='none',stroke='#657d72',w=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const C=(x,y,r,fill,stroke='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const E=(x,y,rx,ry,fill,stroke='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const eyes=(y=-4,gap=10)=>C(-gap,y,3,'#3b4844')+C(gap,y,3,'#3b4844')+C(-gap+1,y-1,1,'#fff')+C(gap+1,y-1,1,'#fff');
 const wrap=art=>`<g id="pet"><g transform="translate(192 262) scale(1.35)">${art}</g></g>`;
 const animals={
  bunny:wrap(P('M24 34Q38 30 34 42','none','#e8e0d2',8)+E(0,24,24,22,'#f4efe6','#d8cfbf',2)+E(-9,-40,6,20,'#fffaf0','#d8cfbf',2)+E(9,-40,6,20,'#fffaf0','#d8cfbf',2)+E(-9,-38,3,13,'#f4b6c2')+E(9,-38,3,13,'#f4b6c2')+C(0,-1,25,'#fffaf0','#d8cfbf',2)+eyes()+P('M-4 5 0 9 4 5Z','#e58aa0','#e58aa0',1)+P('M0 9Q-5 15-10 11M0 9Q5 15 10 11','none','#a58a8a',2)+P('M-16 4 -30 1M-16 8 -30 10M16 4 30 1M16 8 30 10','none','#b9b2a6',1.5)+E(-10,44,8,4,'#f4efe6','#d8cfbf',2)+E(10,44,8,4,'#f4efe6','#d8cfbf',2)),
  pig:wrap(P('M26 28Q44 20 38 34Q32 44 42 40','none','#ee9fb0',4)+E(0,24,30,22,'#f4b6c2','#d98a9c',2)+P('M-20 -16-28 -34-8 -22M20 -16 28 -34 8 -22','#f19bad','#d98a9c',2)+C(0,-1,26,'#f8c3cd','#d98a9c',2)+eyes(-6,11)+E(0,7,13,9,'#ef9aab','#d98a9c',2)+C(-4,7,2.2,'#b8566c')+C(4,7,2.2,'#b8566c')+P('M-12 40V48M12 40V48','none','#d98a9c',7)),
  monkey:wrap(P('M24 30Q50 22 44 -2Q40 -14 52 -10','none','#8a5a38',7)+E(0,24,24,22,'#9a6b45','#6e4a2f',2)+C(-27,-2,10,'#9a6b45','#6e4a2f',2)+C(27,-2,10,'#9a6b45','#6e4a2f',2)+C(-27,-2,5,'#e8c39a')+C(27,-2,5,'#e8c39a')+C(0,-3,26,'#9a6b45','#6e4a2f',2)+E(0,3,18,15,'#ecc9a2')+eyes(-6,9)+C(-3,3,1.6,'#6e4a2f')+C(3,3,1.6,'#6e4a2f')+P('M-8 11Q0 17 8 11','none','#6e4a2f',2.5)+P('M-14 40V48M14 40V48','none','#6e4a2f',7)),
  duck:wrap(P('M-8 40V48M8 40V48','none','#f08a2e',6)+E(0,26,30,20,'#ffd84d','#d9a91f',2)+P('M-22 26Q-6 44 14 28Q4 16-22 26Z','#f2c230','#d9a91f',2)+C(8,-6,20,'#ffe26b','#d9a91f',2)+E(27,-1,11,5,'#f08a2e','#c8661a',2)+C(10,-12,3,'#3b4844')+C(11,-13,1,'#fff')+P('M8 -26Q10 -34 14 -28','none','#d9a91f',2.5)),
  horse:wrap(P('M-30 24Q-48 22-44 44','none','#4a3322',8)+E(0,28,32,22,'#a66b3f','#6e4326',2)+P('M12 20-6-18Q-4-38 10-40L30-30Q34-14 28 6Z','#b3774a','#6e4326',2)+E(20,-12,15,22,'#b3774a','#6e4326',2)+E(26,6,12,10,'#c9946a','#6e4326',2)+P('M6-34 2-48 14-38M16-38 20-50 24-36','#a66b3f','#6e4326',2)+P('M0-36Q-14-24-10-2','none','#4a3322',9)+C(22,-16,3,'#3b4844')+C(30,8,1.8,'#6e4326')+P('M-18 44V52M18 44V52','none','#6e4326',8)),
  parrot:wrap(R(-34,42,68,6,'#8a6a45')+P('M-6 36 -14 64M6 36 16 64','none','#e5614f',6)+E(0,14,17,28,'#4fb36a','#2f7d48',2)+P('M-14 10Q-30 24-18 44Q-8 30-10 14Z','#2f9a5a','#2f7d48',2)+C(0,-14,17,'#4fb36a','#2f7d48',2)+E(0,2,10,12,'#ffe27a')+C(-6,-17,5,'#fff')+C(-6,-17,2.4,'#3b4844')+P('M6 -22Q24 -20 20 -6Q14 -10 8 -8Z','#f2b134','#b9851c',2)+P('M-6 -30 0 -42 6 -30','#e5614f','#b13a32',2)),
 };
 function R(x,y,w,h,fill){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${fill}"/>`}
 const pose=({a,s})=>({rot:10*a,headRot:12*a,r:[181,239+s*5],l:[90,220],y:5*a,mouth:'open',fx:{pet:`translate(0 ${-Math.abs(s)*3})`}});
 const add=(key,label,cues)=>{defs[key]={label,ambience:'park',cues,pose,stage:animals[key],prop:'',front:false,duration:5800,fixed:true};};
 add('bunny','',[[.25,'squeak'],[.45,'squeak'],[.65,'squeak']]);
 add('pig','',[[.25,'oink'],[.55,'oink'],[.75,'cheer']]);
 add('monkey','',[[.25,'chatter'],[.6,'chatter']]);
 add('duck','',[[.25,'quack'],[.45,'quack'],[.7,'quack']]);
 add('horse','',[[.25,'neigh'],[.62,'neigh']]);
 add('parrot','',[[.25,'squawk'],[.5,'tweet'],[.7,'squawk']]);
})();
