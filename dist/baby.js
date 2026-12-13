/* Babies: eight gentle, completely silent actions (the sound engine skips them: see `quiet` in sounds.js). */
(() => {
 const defs = window.PoggAdventures;
 const P = (d, fill = 'none', stroke = '#657d72', w = 3) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const C = (x, y, r, fill, stroke = 'none', w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const E = (x, y, rx, ry, fill, stroke = 'none', w = 2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const R = (x, y, w, h, fill, rx = 4, stroke = 'none') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
 const T = (x, y, size, text, fill) => `<text x="${x}" y="${y}" font-family="DM Sans,sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;
 const G = (id, art) => `<g id="${id}">${art}</g>`;
 const cl = x => Math.max(0, Math.min(1, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, mx = (a, b, t) => a + (b - a) * t;
 const ink = '#6b4a3a';
 // A baby of the playing character's own species (puppy, bunny, piglet, monkey, sloth, chick, joey); Pogg keeps the original human-style baby.
 // Origin at the middle of the body; the head is above. face: happy | laugh | cry | sleep
 const dk = '#3b2f2a';
 const tailCurl = (c, e) => P('M20 22Q42 20 38 2Q36 -8 28 -4', 'none', e, 7) + P('M20 22Q42 20 38 2Q36 -8 28 -4', 'none', c, 4);
 const SP = {
  pogg: {classic: true, skin: '#f6d5b3', edge: '#d9ab82', wrap: '#9ad0f0', wedge: '#6fb0dc', blush: '#ffa3a3',
   back: () => C(-27, -33, 5.5, '#f6d5b3', '#d9ab82', 1.5) + C(27, -33, 5.5, '#f6d5b3', '#d9ab82', 1.5), face: () => '',
   front: () => P('M-5 -60Q0 -72 9 -62Q4 -62 -5 -60Z', '#8a5a3a', '#8a5a3a', 2)},
  milo: {skin: '#dba363', edge: '#9a6a3a', wrap: '#f9b9a7', wedge: '#e48f7e',
   back: () => P('M-20 -54Q-42 -52 -38 -20Q-26 -18 -19 -34Z', '#8d633e', '#6b4a2a', 2) + P('M20 -54Q42 -52 38 -20Q26 -18 19 -34Z', '#8d633e', '#6b4a2a', 2),
   face: () => E(-10, -36, 10, 11, '#8d633e').replace('/>', ' opacity=".9"/>') + E(0, -23, 14, 10, '#f6dfb4'),
   front: f => E(0, -29, 5.5, 3.8, '#3b2a20') + C(-1.6, -30.2, 1.2, '#fff') + (f === 'happy' || f === 'laugh' ? P('M-3 -18Q0 -9 3 -18Z', '#ff7e93', '#d8566e', 1.2) : '')},
  luna: {skin: '#dcc6df', edge: '#88718d', wrap: '#ead7ee', wedge: '#b68ebc',
   back: () => P('M-13 -56Q-27 -98 -13 -96Q2 -92 -5 -58Z', '#dcc6df', '#88718d', 2) + P('M13 -56Q27 -98 13 -96Q-2 -92 5 -58Z', '#dcc6df', '#88718d', 2) + P('M-12 -62Q-19 -88 -13 -89Q-6 -86 -8 -62Z', '#d698b0', 'none', 0) + P('M12 -62Q19 -88 13 -89Q6 -86 8 -62Z', '#d698b0', 'none', 0),
   face: () => E(0, -24, 11, 8, '#fff0f3'),
   front: f => P('M-3.5 -29H3.5L0 -25Z', '#bd8196', '#bd8196', 1.5) + (f === 'happy' ? R(-3.5, -19, 3.4, 5, '#fff', 1.2, '#d9c3dc') + R(.1, -19, 3.4, 5, '#fff', 1.2, '#d9c3dc') : '')},
  pip: {skin: '#f8b6c0', edge: '#d98a9e', wrap: '#c5ecde', wedge: '#8fcab7',
   back: () => P('M-19 -56L-35 -72Q-38 -52 -26 -46Z', '#f39cae', '#d98a9e', 2) + P('M19 -56L35 -72Q38 -52 26 -46Z', '#f39cae', '#d98a9e', 2), tail: () => P('M18 24Q34 18 30 8Q26 2 32 -2', 'none', '#d98a9e', 3.5),
   face: () => E(0, -25, 12, 9, '#f592a6', '#d98a9e', 1.5),
   front: () => E(-4, -25, 1.9, 2.6, '#a8566a') + E(4, -25, 1.9, 2.6, '#a8566a')},
  ziggy: {skin: '#c8935f', edge: '#8d5f35', wrap: '#ffd88f', wedge: '#e9ae4c',
   back: () => C(-28, -34, 10, '#c8935f', '#8d5f35', 2) + C(28, -34, 10, '#c8935f', '#8d5f35', 2) + C(-28, -34, 5.5, '#f3cfa3') + C(28, -34, 5.5, '#f3cfa3'), tail: () => tailCurl('#c8935f', '#8d5f35'),
   face: () => P('M-19 -38Q-13 -50 0 -42Q13 -50 19 -38Q22 -22 0 -14Q-22 -22 -19 -38Z', '#f5dcb8', 'none', 0),
   front: () => E(-2.5, -27, 1.2, 1.6, '#7a5030') + E(2.5, -27, 1.2, 1.6, '#7a5030')},
  log: {skin: '#b99a76', edge: '#7a5a3c', wrap: '#cfe3b8', wedge: '#9fbf7e',
   back: () => C(-26, -42, 6, '#b99a76', '#7a5a3c', 1.5) + C(26, -42, 6, '#b99a76', '#7a5a3c', 1.5), tail: () => '',
   face: () => E(0, -30, 20, 17, '#f0e2c8') + `<path d="M-18 -40Q-6 -40 -2 -30Q-12 -22 -20 -32Z" fill="#5a4330"/><path d="M18 -40Q6 -40 2 -30Q12 -22 20 -32Z" fill="#5a4330"/>`,
   front: () => E(0, -27, 4.6, 3.2, '#3b2a20') + C(-1.4, -28.2, 1, '#fff')},
  nate: {skin: '#99a3b5', edge: '#5c6678', wrap: '#c2e4f8', wedge: '#8cc0e2', white: false,
   back: () => P('M-10 -60Q-6 -74 0 -64Q6 -74 10 -60', 'none', '#7a8499', 3.5) + P('M-27 -20Q-40 -2 -26 8M27 -20Q40 -2 26 8', 'none', '#5c6678', 8),
   face: () => P('M-19 -38Q-12 -52 0 -44Q12 -52 19 -38Q22 -20 0 -13Q-22 -20 -19 -38Z', '#f8f9fc', 'none', 0),
   front: () => P('M-5 -27Q0 -31 5 -27Q4 -21 0 -19Q-4 -21 -5 -27Z', '#f2a73e', '#c9771c', 1.2)},
  dessa: {skin: '#5fbcec', edge: '#1f4f96', wrap: '#ffc0dc', wedge: '#f06aa6', white: true,
   back: () => P('M-8 -58Q-16 -78 -4 -72Q0 -86 8 -68Q14 -78 16 -60', '#2f86d0', '#1f4f96', 2),
   face: () => E(0, -18, 12, 6, '#f7c531'),
   front: () => P('M-5 -28Q0 -33 5 -28Q4 -20 0 -16Q-3 -21 -5 -28Z', '#2f3b73', '#1c2448', 1.2) + P('M-3 -21Q0 -18 3 -21Q1 -15 0 -15Z', '#1c2448', 'none', 0)},
  paul: {skin: '#6b4630', edge: '#2a1c14', wrap: '#e8e8e8', wedge: '#222222',
   back: () => C(-24, -46, 6.5, '#4a3020', '#2a1c14', 1.5) + C(24, -46, 6.5, '#4a3020', '#2a1c14', 1.5),
   face: () => P('M-22 -42Q0 -52 22 -42Q0 -48 -22 -42Z', '#d9a066', 'none', 0) + P('M-18 -36Q-8 -40 0 -36Q8 -40 18 -36Q16 -26 0 -28Q-16 -26 -18 -36Z', '#2e1f15', 'none', 0) + E(0, -22, 10, 7, '#ecc89c'),
   front: () => P('M-4 -26Q0 -29 4 -26Q3 -22 0 -21Q-3 -22 -4 -26Z', '#1c120c', 'none', 0)},
  otto: {eyeR: 4.8, skin: '#a77ae8', edge: '#5a3a9a', wrap: '#9468de', wedge: '#5a3a9a',
   tail: () => [[-26, 26, -34, 40], [-12, 32, -16, 48], [12, 32, 16, 48], [26, 26, 34, 40]].map(t => P(`M${t[0]} ${t[1]}Q${t[2]} ${t[3] - 2} ${t[2] + (t[2] < 0 ? 6 : -6)} ${t[3] + 4}`, 'none', '#5a3a9a', 9) + P(`M${t[0]} ${t[1]}Q${t[2]} ${t[3] - 2} ${t[2] + (t[2] < 0 ? 6 : -6)} ${t[3] + 4}`, 'none', '#a77ae8', 6)).join(''),
   back: () => '', face: () => C(-12, -52, 3, '#e9dcff') + C(4, -58, 2.6, '#e9dcff') + C(16, -50, 3.2, '#e9dcff'), front: () => ''},
  zeca: {eyeR: 3, skin: '#e0a468', edge: '#6b4228', wrap: '#ffe071', wedge: '#e0a52a',
   back: () => C(-22, -57, 8, '#e0a468', '#6b4228', 1.5) + C(22, -57, 8, '#e0a468', '#6b4228', 1.5) + C(-22, -56, 4, '#a26f55') + C(22, -56, 4, '#a26f55'),
   face: () => E(0, -21, 17, 12.5, '#a26f55', '#6b4228', 1.5),
   front: () => E(0, -27, 8.6, 5, '#6a4636') + E(-2.8, -28.8, 2.6, 1.2, '#a07663') + C(-3, -26, 1, '#2a1c17') + C(3, -26, 1, '#2a1c17')},
  nat: {skin: '#d9a066', edge: '#9a6a3a', wrap: '#ffe38f', wedge: '#e5b94a',
   back: () => E(-16, -64, 8.5, 20, '#d9a066', '#9a6a3a', 2).replace('/>', ' transform="rotate(-14 -16 -64)"/>') + E(16, -64, 8.5, 20, '#d9a066', '#9a6a3a', 2).replace('/>', ' transform="rotate(14 16 -64)"/>') +
    E(-16, -63, 4.5, 14, '#f0a0ab').replace('/>', ' transform="rotate(-14 -16 -63)"/>') + E(16, -63, 4.5, 14, '#f0a0ab').replace('/>', ' transform="rotate(14 16 -63)"/>'),
   tail: () => P('M12 26Q36 34 40 14', 'none', '#9a6a3a', 9) + P('M12 26Q36 34 40 14', 'none', '#d9a066', 6),
   face: () => E(0, -24, 12, 9, '#f7e2bf'),
   front: () => E(0, -29, 6.2, 4, '#3b2a20') + C(-2, -30.4, 1.3, '#fff')}
 };
 const baby = (face, s = 1) => `@@BABY:${face}:${s}@@`;
 const babyArt = (face, s = 1) => {
  const sp = SP[window.PoggCharacters?.current?.id] || SP.pogg, skin = sp.skin, edge = sp.edge;
  const old = sp.classic, eye = (x) => old ? C(x * .9, -34, 2.8, dk) + C(x * .9 + (x < 0 ? 1 : 1), -35, .9, '#fff') : (sp.white ? E(x, -35, 7.5, 9.5, '#fff', edge, 1.2) + C(x + (x < 0 ? 1.5 : -1.5), -34, 3.4, dk) : C(x, -34, sp.eyeR || 4.1, dk)) + C(x - 1.4, -36, 1.4, '#fff') + C(x + 1.6, -32, .7, '#fff');
  const faces = {
   happy: eye(-10) + eye(10) + P(old ? 'M-7 -22Q0 -15 7 -22' : 'M-6 -21Q0 -14 6 -21', 'none', '#a8574e', 2.6),
   laugh: P(old ? 'M-14 -33Q-9 -40 -4 -33M4 -33Q9 -40 14 -33' : 'M-15 -33Q-10 -41 -5 -33M5 -33Q10 -41 15 -33', 'none', ink, 2.8) + P('M-9 -25Q0 -9 9 -25Z', '#8a3a3a', '#8a3a3a', 2) + E(0, -17, 4, 2.6, '#ff8a9a'),
   cry: P('M-14 -34Q-9 -30 -4 -34M4 -34Q9 -30 14 -34', 'none', ink, 2.8) + P('M-14 -43L-5 -40M14 -43L5 -40', 'none', ink, 2.6) + E(0, -19, 7, 8, '#8a3a3a', '#8a3a3a', 1) + E(0, -15, 4, 3, '#ff8a9a') +
    [-1, 1].map((d, i) => P(`M${d * 14} -30Q${d * 17} -18 ${d * 15} -8`, 'none', '#9bdcff', 3.5) + `<path class="baby-tear" style="animation-delay:${i * .6}s" d="M${d * 14} -29 c-4 7 -4 12 0 13 c4 -1 4 -6 0 -13z" fill="#8fd8ff" stroke="#4aa8e0" stroke-width="1.4"/>`).join(''),
   sleep: P('M-14 -34Q-9 -30 -4 -34M4 -34Q9 -30 14 -34', 'none', ink, 2.8) + P('M-3 -22Q0 -20 3 -22', 'none', '#a8574e', 2.4)
  };
  const blush = face === 'cry' ? '#ff6f86' : (sp.blush || '#ff9aa8'), by = old ? -26 : -25, bx = old ? 16 : 17, bo = old ? '.45' : '.55';
  return `<g transform="scale(${s})">` + (sp.tail ? sp.tail() : '') +
   P('M-22 -8Q-27 18 -14 30Q0 37 14 30Q27 18 22 -8Q0 -2 -22 -8Z', sp.wrap, sp.wedge, 2.5) + C(0, 12, 2.5, '#fff') + (old ? '' : C(-6, 20, 1.6, '#fff').replace('/>', ' opacity=".7"/>') + C(7, 5, 1.6, '#fff').replace('/>', ' opacity=".7"/>')) +
   C(-25, 6, 7, skin, edge, 1.5) + C(25, 6, 7, skin, edge, 1.5) + C(-10, 33, old ? 7 : 7.5, skin, edge, 1.5) + C(10, 33, old ? 7 : 7.5, skin, edge, 1.5) +
   sp.back() + C(0, -34, 27, skin, edge, 2) + sp.face() +
   E(-bx, by, 5.5, old ? 3.2 : 3.4, blush).replace('/>', ` opacity="${bo}"/>`) + E(bx, by, 5.5, old ? 3.2 : 3.4, blush).replace('/>', ` opacity="${bo}"/>`) +
   faces[face] + sp.front(face) + '</g>';
 };
 const resolve = text => text.replace(/@@BABY:(\w+):([\d.]+)@@/g, (m, f, s) => babyArt(f, +s));
 const crib = (face) => R(120, 222, 140, 8, '#c79a62', 3) + P('M124 222V306M154 222V306M184 222V306M214 222V306M244 222V306', 'none', '#d9b27a', 5) + R(116, 300, 150, 9, '#b28a50', 3) + R(134, 252, 112, 52, '#cfe6f5', 10) + P('M134 268H246', 'none', '#9fc4de', 3);
 const add = (key, label, face, cues, pose, stage = '', prop = '', front = false, fixed = false, duration = 6200) => { defs[key] = {label, ambience: 'room', cues: [], pose, get stage() { return resolve(stage); }, prop, front, duration, face, fixed}; };
 const feet = (t, hip, stride, lift) => [hip + Math.sin(t) * stride, 317 - Math.max(0, Math.cos(t)) * lift, Math.cos(t) * 8];

 // 1. BABY: cradle a baby gently
 add('baby','', 'love', [], ({a, s}) => ({rot: s * 2.2, headRot: 9 * a, y: -Math.abs(s) * 1.5, l: [96, 214], r: [140, 216], fx: {bby: `translate(118 ${214 + s * 1.5}) rotate(${-8 + s * 4})`}}),
  G('bby', baby('happy', 1.05)) + P('M84 226Q118 262 152 226Q150 244 118 252Q86 244 84 226Z', '#fff7e6', '#e8d4b0', 2), '', true);

 // 2. STROLLER: push the stroller along the path
 add('stroller','', 'happy', [], ({a, q}) => { const f = q * 14; return {x: Math.sin(q * Math.PI * 2) * 20 * a, y: -Math.abs(Math.sin(f)) * 2, rot: 2, headRot: 4 * a, l: [74, 246 + Math.sin(f) * 10], r: [176, 221], feet: [feet(f, 98, 14, 9), feet(f + Math.PI, 143, 14, 9)], fx: {w1: `rotate(${q * 900} 202 308)`, w2: `rotate(${q * 900} 252 308)`, babyPeek: `translate(0 ${Math.sin(q * 20) * 1})`}}; },
  P('M186 238L168 214', 'none', '#6b7a82', 6) + R(164, 210, 20, 7, '#4a5a62', 3) +
  G('babyPeek', `<g transform="translate(236 238)">${baby('happy', .55)}</g>`) +
  P('M186 236Q186 292 222 294L262 294Q262 250 266 236Z', '#7aa9d6', '#4d7fb0', 3) + P('M198 236Q202 186 246 190Q268 198 266 236Z', '#5d8fc4', '#3f6f9e', 3) +
  G('w1', C(202, 308, 17, '#3a464c') + C(202, 308, 11, '#dfe8ea') + P('M191 308H213M202 297V319', 'none', '#9aa9ad', 2)) + G('w2', C(252, 308, 17, '#3a464c') + C(252, 308, 11, '#dfe8ea') + P('M241 308H263M252 297V319', 'none', '#9aa9ad', 2)), '', true);

 // 3. BABY CRY: a baby cries in the crib; Pogg stays close and pats
 add('babycry','', 'worried', [], ({a, s, q}) => ({x: -34 * a, rot: 1.5 * a, headRot: 7 * a, y: 2 * a, l: [76, 244], r: [206, 252 + s * 4], fx: {bcry: `translate(190 268) rotate(${Math.sin(q * 60) * 3})`, waah: `translate(236 150) scale(${.9 + Math.abs(s) * .15})`}}),
  `<g transform="translate(-12 0)">` + crib() + G('bcry', baby('cry', 1.65)) + R(134, 266, 112, 38, '#cfe6f5', 10) + P('M134 278H246', 'none', '#9fc4de', 3) + G('waah', T(0, 0, 20, 'Waaah…', '#7d8fa3')) + `</g>`, '', false, true);

 // 4. BABY SLEEP: shh, the baby sleeps
 add('babysleep','', 'calm', [], ({a, q}) => ({x: -34 * a, sy: 1 - .01 * a + Math.sin(q * Math.PI * 2) * .006, rot: 1.5 * a, headRot: 5 * a, l: [76, 244], r: [190, 236], eyes: 'happy', fx: {z1: `translate(${196 + q * 8} ${200 - q * 30}) scale(${.8 + .2 * Math.sin(q * 6)})`, z2: `translate(${214 + q * 6} ${178 - q * 24}) scale(.8)`, bsl: `translate(190 ${268 + Math.sin(q * Math.PI * 4) * 1.2})`}}),
  `<g transform="translate(-12 0)">` + crib() + G('bsl', baby('sleep', 1.65)) + R(134, 266, 112, 38, '#cfe6f5', 10) + P('M134 278H246', 'none', '#9fc4de', 3) + G('z1', T(0, 0, 22, 'z', '#6a7fb3')) + G('z2', T(0, 0, 16, 'z', '#8a9fcf')) + `</g>`, '', false, true);

 // 5. BOTTLE: feed the baby a bottle
 add('bottle','', 'proud', [], ({a, q, s}) => ({rot: s * 1.6, headRot: 8 * a, l: [96, 214], r: [142, 212], fx: {bby: `translate(118 ${214 + s}) rotate(-8)`, milk: `translate(0 ${q * 16}) scale(1 ${1 - q * .6})`}}),
  G('bby', baby('happy', 1.05)) + P('M84 226Q118 262 152 226Q150 244 118 252Q86 244 84 226Z', '#fff7e6', '#e8d4b0', 2) +
  `<g transform="translate(150 206) rotate(40)">${R(-9, -8, 18, 34, '#e9f6ff', 6, '#9fc4de')}<g transform="translate(0 0)">${`<rect id="milk" x="-7" y="-2" width="14" height="26" rx="4" fill="#fffdf4"/>`}</g>${R(-6, -16, 12, 9, '#f2b6c4', 4)}</g>`, '', true);

 // 6. RATTLE: shake a rattle, the baby giggles
 add('rattle','', 'excited', [], ({a, s, q}) => ({y: -Math.abs(s) * 4 * a, rot: s * 2, headRot: -s * 4, l: [70, 240], r: [168, 160 + s * 14], propPoint: [168, 160 + s * 14], propAngle: s * 22, fx: {rb: `translate(190 ${272 - Math.abs(s) * 6}) rotate(${s * 3})`, st1: `translate(${150 + s * 6} 120) scale(${.7 + Math.abs(s) * .5})`, st2: `translate(${214 - s * 6} 134) scale(${.7 + Math.abs(s) * .4})`}}),
  `<g id="rb">${baby('laugh', .95)}</g>` + P('M146 300Q190 316 236 300Q236 322 190 324Q146 322 146 300Z', '#f2b6c4', '#d98a9e', 2) + G('st1', P('M0 -9L3 -3 9 -2 5 2 6 8 0 5-6 8-5 2-9-2-3-3Z', '#ffd35c', 'none', 0)) + G('st2', P('M0 -9L3 -3 9 -2 5 2 6 8 0 5-6 8-5 2-9-2-3-3Z', '#ff9db0', 'none', 0)),
  P('M0 0V-24', 'none', '#e5a14a', 5) + C(0, -34, 12, '#ff9db0', '#d9607c', 2.5) + C(-4, -37, 2.5, '#fff') + C(5, -31, 2.5, '#ffe27a') + C(0, 0, 4, '#e5a14a'), false, true);

 // 7. CRAWL: the baby crawls to a ball; Pogg cheers by clapping
 add('crawl','', 'excited', [], ({a, q}) => { const beat = (1 - Math.cos(q * Math.PI * 8)) / 2, bx = mx(40, 196, sm(q)); return {y: -beat * 3, rot: 0, headRot: -2 * beat, l: [mx(66, 108, beat), 200], r: [mx(170, 128, beat), 200], fx: {bb: `translate(${bx} ${298 + Math.sin(q * 50) * 2})`, ball: `translate(214 ${312 - Math.abs(Math.sin(q * 6)) * 4})`}}; },
  R(0, 296, 250, 40, '#f4d9b0', 10) + P('M0 306H250M0 318H250', 'none', '#e6c18a', 3) + G('ball', C(0, 0, 11, '#ff9db0', '#d9607c', 2) + P('M-8 -2Q0 -9 8 -2', 'none', '#fff', 2.5)) + `<g id="bb"><g transform="translate(0 -22)">${baby('happy', 1)}</g></g>`, '', true, true);

 // 8. BABY LAUGH: tickle, tickle
 add('babylaugh','', 'happy', [], ({a, s, q}) => ({rot: s * 1.5, headRot: s * 4 * a, y: -Math.abs(s) * 2, l: [112, 232 + s * 8], r: [176, 234 - s * 8], fx: {bl: `translate(190 ${264 + Math.abs(s) * -3}) rotate(${s * 4})`, h1: `translate(${180 + s * 5} ${190 - q * 50})`, h2: `translate(${214 - s * 5} ${200 - q * 44})`}}),
  `<g id="bl">${baby('laugh', 1.1)}</g>` + E(190, 306, 40, 9, '#cfe6f5') + G('h1', '<path d="M0 8C-14 -3 -8 -13 0 -6C8 -13 14 -3 0 8Z" fill="#ff6f86"/>') + G('h2', '<g transform="scale(.8)"><path d="M0 8C-14 -3 -8 -13 0 -6C8 -13 14 -3 0 8Z" fill="#ff9db0"/></g>'), '', false, true);
})();
