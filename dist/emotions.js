/* Feelings: fifteen emotion actions with clear, exaggerated facial expressions.
   PoggFace draws an expression layer (brows, eyelids, mouth, tears, blush...) over any character's face.
   Each action also has a calm, supportive message that names the feeling and what can help. */
window.PoggFace = (() => {
 const $ = id => document.getElementById(id);
 const ink = 'var(--outline,#3a2a20)';
 const P = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke === undefined ? ink : o.stroke}" stroke-width="${o.w ?? 4.5}" stroke-linecap="round" stroke-linejoin="round"${o.cls ? ` class="${o.cls}"` : ''}${o.opacity ? ` opacity="${o.opacity}"` : ''}/>`;
 const E = (cx, cy, rx, ry, fill, o = {}) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${o.stroke || 'none'}" stroke-width="${o.w ?? 2}"${o.cls ? ` class="${o.cls}"` : ''}${o.opacity ? ` opacity="${o.opacity}"` : ''}/>`;
 const geometry = () => {
  const om = document.querySelector('#headRig .open-mouth');
  return om && om.getAttribute('rx') === '13'
   ? {rotL: 10, rotR: -8, L: [91, 63], R: [140, 64], rx: 22, ry: 30, mx: 115, my: 124, mw: 30, browY: 27, cheek: [74, 108, 158, 108]}
   : {rotL: 0, rotR: 0, L: [92, 77], R: [143, 77], rx: 20, ry: 25, mx: 117, my: 128, mw: 22, browY: 48, cheek: [78, 106, 158, 106]};
 };
 // eyebrow: outerDy/innerDy are vertical offsets (negative = up) at the outer and inner ends
 const brows = (g, outer, inner, lift = 0, arch = 0) => [g.L, g.R].map((c, i) => {
  const dir = i ? 1 : -1, ox = c[0] + dir * (g.rx + 2), ix = c[0] - dir * (g.rx - 6), y = g.browY - lift, my = y + (outer + inner) / 2 - arch;
  return P(`M${ox} ${y + outer} Q${(ox + ix) / 2} ${my} ${ix} ${y + inner}`, {w: 4.2});
 }).join('');
 // eyelid: a smooth lid clipped to the shape of the eye, so its edge follows the eyeball (no hard paper cut-outs)
 const lids = (g, outer, inner) => [g.L, g.R].map((c, i) => {
  const dir = i ? 1 : -1, id = `pfc${i}`, rot = i ? g.rotR : g.rotL;
  const ox = c[0] + dir * (g.rx + 8), ix = c[0] - dir * (g.rx + 8), top = c[1] - g.ry - 10;
  const yo = c[1] - g.ry + outer * 2 * g.ry, yi = c[1] - g.ry + inner * 2 * g.ry, my = (yo + yi) / 2 + 3.5;
  const edge = `Q${c[0]} ${my} ${ox} ${yo}`;
  return `<clipPath id="${id}"><ellipse cx="${c[0]}" cy="${c[1]}" rx="${g.rx + 1}" ry="${g.ry + 1}" transform="rotate(${rot} ${c[0]} ${c[1]})"/></clipPath>` +
   `<g clip-path="url(#${id})"><path d="M${ox} ${top} L${ix} ${top} L${ix} ${yi} ${edge}Z" fill="url(#face)"/>` +
   `<path d="M${ix} ${yi} ${edge}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>` +
   `<path d="M${ix} ${yi + 2.5} ${edge.replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (m, x, y) => x + ' ' + (+y + 2.5))}" fill="none" stroke="#00000014" stroke-width="3" stroke-linecap="round"/></g>`;
 }).join('');
 const blush = (g, size = 1, c = '#ff6f86', o = .5) => E(g.cheek[0], g.cheek[1], 11 * size, 6.5 * size, c, {opacity: o}) + E(g.cheek[2], g.cheek[3], 11 * size, 6.5 * size, c, {opacity: o});
 const tears = g => [g.L, g.R].map((c, i) => {
  const x = c[0] + (i ? 6 : -6), y = c[1] + g.ry * .6;
  return P(`M${x} ${y} Q${x + (i ? 5 : -5)} ${y + 22} ${x + (i ? 3 : -3)} ${y + 46}`, {stroke: '#9bdcff', w: 5, opacity: .7}) +
   [0, 1].map(k => `<path class="pf-tear" style="animation-delay:${k * .8 + i * .3}s" d="M${x} ${y + 6} c-5 8 -5 14 0 15 c5 -1 5 -7 0 -15z" fill="#8fd8ff" stroke="#4aa8e0" stroke-width="1.6"/>`).join('');
 }).join('');
 const sweat = (g, x = 168, y = 34) => `<path class="pf-sweat" d="M${x} ${y} c-8 11 -8 20 0 22 c8 -2 8 -11 0 -22z" fill="#8fd8ff" stroke="#4aa8e0" stroke-width="2"/>`;
 const star = (x, y, r, c = '#ffe27a') => `<path class="pf-spark" d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z" fill="${c}"/>`;
 const heart = (x, y, s, c = '#ff4d6d') => `<path d="M${x} ${y + 9 * s}C${x - 16 * s} ${y - 3 * s} ${x - 9 * s} ${y - 14 * s} ${x} ${y - 6 * s}C${x + 9 * s} ${y - 14 * s} ${x + 16 * s} ${y - 3 * s} ${x} ${y + 9 * s}Z" fill="${c}" stroke="#c9304c" stroke-width="1.5"/>`;
 // mouths ------------------------------------------------------------------
 const mouth = {
  smile: g => P(`M${g.mx - g.mw} ${g.my - 4} Q${g.mx} ${g.my + 16} ${g.mx + g.mw} ${g.my - 4}`),
  smallSmile: g => P(`M${g.mx - g.mw * .55} ${g.my} Q${g.mx} ${g.my + 9} ${g.mx + g.mw * .55} ${g.my}`),
  bigSmile: g => `<path d="M${g.mx - g.mw} ${g.my - 6} Q${g.mx} ${g.my + 30} ${g.mx + g.mw} ${g.my - 6}Z" fill="#4a2a2a" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>` + `<path d="M${g.mx - g.mw + 4} ${g.my - 5} Q${g.mx} ${g.my + 3} ${g.mx + g.mw - 4} ${g.my - 5} L${g.mx + g.mw - 7} ${g.my + 2} Q${g.mx} ${g.my + 9} ${g.mx - g.mw + 7} ${g.my + 2}Z" fill="#fff"/>` + E(g.mx, g.my + 13, g.mw * .42, 6, '#ff8a9a'),
  frown: g => P(`M${g.mx - g.mw * .8} ${g.my + 8} Q${g.mx} ${g.my - 10} ${g.mx + g.mw * .8} ${g.my + 8}`),
  flat: g => P(`M${g.mx - g.mw * .6} ${g.my + 2} L${g.mx + g.mw * .6} ${g.my + 2}`),
  o: g => E(g.mx, g.my + 4, 9, 12, '#4a2a2a', {stroke: ink, w: 3}),
  wavy: g => P(`M${g.mx - g.mw * .8} ${g.my + 3} q${g.mw * .27} -10 ${g.mw * .53} 0 t${g.mw * .53} 0 t${g.mw * .53} 0`),
  gritted: g => `<rect x="${g.mx - g.mw * .75}" y="${g.my - 7}" width="${g.mw * 1.5}" height="17" rx="6" fill="#fff" stroke="${ink}" stroke-width="3.5"/>` + P(`M${g.mx - g.mw * .75} ${g.my + 1.5} H${g.mx + g.mw * .75}M${g.mx - g.mw * .25} ${g.my - 7}V${g.my + 10}M${g.mx + g.mw * .25} ${g.my - 7}V${g.my + 10}`, {w: 2}),
  wail: g => `<g class="pf-wail">` + `<path d="M${g.mx - g.mw * .7} ${g.my - 4} Q${g.mx} ${g.my - 14} ${g.mx + g.mw * .7} ${g.my - 4} Q${g.mx + g.mw * .8} ${g.my + 26} ${g.mx} ${g.my + 28} Q${g.mx - g.mw * .8} ${g.my + 26} ${g.mx - g.mw * .7} ${g.my - 4}Z" fill="#4a2a2a" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>` + E(g.mx, g.my + 20, g.mw * .42, 7, '#ff8a9a') + `</g>`,
  tongue: g => P(`M${g.mx - g.mw} ${g.my - 4} Q${g.mx} ${g.my + 14} ${g.mx + g.mw} ${g.my - 4}`) + `<path d="M${g.mx - 7} ${g.my + 6} q0 24 7 24 q7 0 7 -24z" fill="#ff7f93" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>` + P(`M${g.mx} ${g.my + 10} V${g.my + 22}`, {w: 2, stroke: '#d8566b'}),
  squig: g => P(`M${g.mx - g.mw * .7} ${g.my + 4} l${g.mw * .28} -7 l${g.mw * .28} 9 l${g.mw * .28} -9 l${g.mw * .28} 9 l${g.mw * .28} -7`, {w: 4}),
  gasp: g => E(g.mx, g.my + 6, 11, 15, '#4a2a2a', {stroke: ink, w: 3})
 };
 // expressions ---------------------------------------------------------------
 const X = {
  happy: g => blush(g, 1, '#ff8a9a', .35) + brows(g, -3, -6, 0, 4) + mouth.bigSmile(g) + star(g.L[0] - 6, g.L[1] - g.ry - 14, 6) + star(g.R[0] + 10, g.R[1] - g.ry - 10, 5),
  sad: g => lids(g, .42, .04) + brows(g, 8, -9, 2, -2) + mouth.frown(g),
  cry: g => lids(g, .4, .06) + brows(g, 9, -10, 2, -2) + tears(g) + mouth.wail(g) + blush(g, 1, '#ff8a9a', .35),
  angry: g => lids(g, .1, .5) + blush(g, 1.1, '#ff3b30', .35) + brows(g, -8, 10, -2, -2) + mouth.gritted(g),
  scared: g => brows(g, -8, -14, 4, 5) + mouth.wavy({...g, mx: g.mx, my: g.my + 2}) + sweat(g, g.R[0] + 28, g.R[1] - g.ry) + sweat({...g}, g.L[0] - 36, g.L[1] - g.ry + 14),
  surprised: g => brows(g, -14, -14, 6, 8) + mouth.gasp(g),
  excited: g => blush(g, 1, '#ff8a9a', .4) + brows(g, -9, -10, 3, 6) + mouth.bigSmile(g) + star(g.L[0] - 10, g.L[1] - g.ry - 8, 8) + star(g.R[0] + 12, g.R[1] - g.ry - 6, 7, '#ffd0f0') + star(g.mx, g.browY - 24, 5, '#c7f0ff'),
  proud: g => blush(g, 1, '#ff8a9a', .35) + brows(g, -4, -7, 2, 5) + mouth.smile(g) + star(g.R[0] + 20, g.R[1] - g.ry - 12, 9) + star(g.L[0] - 18, g.L[1] - g.ry - 4, 6),
  shy: g => blush(g, 1.5, '#ff6f86', .6) + brows(g, 3, -6, 1, 2) + mouth.smallSmile(g),
  worried: g => lids(g, .3, .02) + brows(g, 5, -9, 4, -2) + mouth.wavy(g) + sweat(g, g.R[0] + 30, g.R[1] - g.ry + 2),
  calm: g => blush(g, 1, '#ffa3a3', .25) + brows(g, 0, -2, 0, 4) + mouth.smile({...g, mw: g.mw * .8}),
  frustrated: g => lids(g, .2, .4) + brows(g, -2, 9, 0, -3) + mouth.squig(g) + P(`M${g.R[0] + 24} ${g.R[1] - g.ry} l7 -8M${g.R[0] + 30} ${g.R[1] - g.ry + 8} l9 -2M${g.L[0] - 24} ${g.L[1] - g.ry} l-7 -8`, {stroke: '#e5614f', w: 3.5}),
  love: g => blush(g, 1.3, '#ff6f86', .55) + brows(g, -3, -5, 1, 4) + mouth.smile(g) + heart(g.L[0], g.L[1], 1.55) + heart(g.R[0], g.R[1], 1.55) + heart(g.R[0] + 30, g.R[1] - g.ry - 14, .8, '#ff8fa3'),
  silly: g => brows(g, -8, 2, 2, 3) + mouth.tongue(g) + blush(g, 1, '#ff8a9a', .3),
  breathe: g => blush(g, 1, '#ffa3a3', .22) + brows(g, 0, -2, 0, 4) + mouth.smallSmile(g)
 };
 let layer = null;
 function clear() {
  layer?.remove(); layer = null;
  const actor = $('actor'); if (actor) delete actor.dataset.face;
  document.querySelectorAll('#headRig .pf-hide').forEach(n => n.classList.remove('pf-hide'));
 }
 function set(name) {
  clear();
  const head = $('headRig'), actor = $('actor');
  if (!name || !X[name] || !head || !actor) return;
  // tag the baseline mouth/brows so they can be hidden while the expression is shown
  const base = ['M70 110Q115 138', 'M91 122', 'M72 111Q116 138', 'M105 128Q117 138', 'M99 125Q117 141', 'M82 128Q117 152', 'M90 120Q117 134', 'M84 122Q117 142', 'M91 118Q117 131', 'M86 118Q117 132', 'M88 116Q117 129', 'M92 136Q117 149', 'M95 137Q117 150', 'M111 142H123', 'M98 141Q117 152', 'M112 145H122', 'M95 149Q117 163', 'M111 155H123', 'M80 49Q93 43'];
  head.querySelectorAll('path').forEach(p => { const d = p.getAttribute('d') || ''; if (base.some(b => d.startsWith(b))) p.classList.add('pf-hide'); });
  layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  layer.id = 'pfFace'; layer.setAttribute('class', 'pf');
  layer.innerHTML = X[name](geometry());
  const hs = $('headScale'), turned = $('faceTurn'), off = window.PoggCharacters?.current?.pf || [0, 0]; if (turned) layer.setAttribute('transform', ((hs && hs.getAttribute('transform')) || '') + ' ' + (turned.getAttribute('transform') || '') + ` translate(${off[0]} ${off[1]})`);
  head.append(layer);
  actor.dataset.face = name;
 }
 return {set, clear, names: Object.keys(X)};
})();

(() => {
 const defs = window.PoggAdventures;
 const C = (x, y, r, fill, stroke = 'none', w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const P = (d, fill = 'none', stroke = '#657d72', w = 3) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const T = (x, y, size, text, fill) => `<text x="${x}" y="${y}" font-family="DM Sans,sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;
 const G = (id, art) => `<g id="${id}">${art}</g>`;
 const cl = x => Math.max(0, Math.min(1, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, mx = (a, b, t) => a + (b - a) * t;
 const add = (key, label, face, ambience, cues, pose, stage = '', duration = 5800) => { defs[key] = {label, ambience, cues, pose, stage, prop: '', front: false, duration, face}; };
 const calmBody = ({a, q}) => ({sy: 1 + Math.sin(q * Math.PI * 2) * .018 * a, l: [72, 236], r: [164, 236], headRot: 3 * a});

 add('happy','', 'happy', 'park', [[.26, 'giggle'], [.5, 'cheer'], [.74, 'giggle']], ({a, s, q}) => ({y: -Math.abs(s) * 7 * a, rot: s * 3, l: [58, 168 + s * 22], r: [182, 168 - s * 22], headRot: s * 4, legs: [s * 8, -s * 8]}));
 add('sad','', 'sad', 'room', [[.3, 'sigh'], [.62, 'sigh']], ({a, s}) => ({y: 7 * a, sy: 1 - .04 * a, rot: -2 * a + s * .8, headRot: 11 * a, l: [90, 262], r: [145, 262], eyes: ''}),
  P('M70 10Q60 -10 85 -14Q95 -34 125 -26Q150 -36 165 -10Q190 -8 180 10Z', '#aab7c4', '#8493a3', 2) + P('M88 22V34M112 26V40M136 22V36M158 24V38', 'none', '#7fb4e8', 3));
 add('cry','', 'cry', 'room', [], ({a, q}) => { const sob = Math.abs(Math.sin(q * Math.PI * 9)); return {y: (8 + sob * -3) * a, sy: 1 - .05 * a + sob * .012, rot: Math.sin(q * Math.PI * 9) * 1.4, headRot: 12 * a + Math.sin(q * Math.PI * 9) * 2, l: [92, 262], r: [143, 262]}; },
  '', 6400);
 add('angry','', 'angry', 'wind', [[.26, 'grr'], [.46, 'step'], [.58, 'grr'], [.78, 'exhale']], ({a, q, s}) => ({x: Math.sin(q * 70) * 1.3 * a, y: -Math.abs(Math.sin(q * 24)) * 2, sy: 1 + .02 * a, rot: Math.sin(q * 50) * 1.2, headRot: -4 * a, l: [76, 214 + s * 3], r: [160, 214 - s * 3], feet: [[80, 317, 0], [155, 317, 0]], fx: {steamL: `translate(0 ${-q * 40}) scale(${sm((q - .1) / .1)})`, steamR: `translate(0 ${-q * 36}) scale(${sm((q - .15) / .1)})`}}),
  G('steamL', C(70, 34, 9, '#ffffffcc') + C(62, 18, 6, '#ffffffaa')) + G('steamR', C(168, 34, 9, '#ffffffcc') + C(176, 18, 6, '#ffffffaa')));
 add('scared','', 'scared', 'night', [[.25, 'gasp'], [.5, 'hmm'], [.72, 'exhale']], ({a, q}) => ({x: (-10 + Math.sin(q * 90) * 2) * a, y: 8 * a, sy: 1 - .06 * a, headRot: Math.sin(q * 80) * 3, l: [68, 156], r: [168, 156]}));
 add('surprised','', 'surprised', 'park', [[.27, 'gasp'], [.62, 'wonder']], ({a, q}) => { const pop = Math.sin(clamp01((q - .05) / .3) * Math.PI); return {y: -pop * 16 * a, sy: 1 + pop * .05, l: [48, 150 - pop * 10], r: [190, 150 - pop * 10], headRot: -3 * a, fx: {bang: `translate(190 34) scale(${sm((q - .08) / .1) * (1 - sm((q - .7) / .2))})`}}; },
  G('bang', T(0, 0, 44, '!', '#e5a14a')));
 add('excited','', 'excited', 'music', [[.24, 'cheer'], [.4, 'boing'], [.55, 'cheer'], [.72, 'boing']], ({a, s}) => ({y: -Math.abs(s) * 18 * a, sy: 1 + Math.abs(s) * .03, rot: s * 3, l: [60, 120 + s * 26], r: [178, 120 - s * 26], legs: [s * 10, -s * 10]}));
 add('proud','', 'proud', 'park', [[.3, 'tada'], [.6, 'sparkle']], ({a, q}) => ({sy: 1 + .035 * a, y: -2 * a, headRot: -5 * a, l: [84, 238], r: [152, 238], fx: {medal: `translate(118 ${74 - sm((q - .2) / .2) * 6}) scale(${sm((q - .15) / .15)})`}}),
  G('medal', P('M-12 -8 -4 -40M12 -8 4 -40', 'none', '#e5614f', 6) + C(0, 0, 16, '#f2c230', '#b9851c', 3) + P('M0 -9l3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1z', '#fff3b5', 'none', 0)).replace('translate', 'translate'));
 add('shy','', 'shy', 'room', [[.34, 'hmm'], [.62, 'giggle']], ({a, s}) => ({x: -6 * a, rot: 4 * a + s * .6, headRot: -9 * a, sy: 1 - .015 * a, l: [112, 214 + s * 2], r: [126, 214 - s * 2]}));
 add('worried','', 'worried', 'wind', [[.28, 'hmm'], [.5, 'hmm'], [.72, 'exhale']], ({a, s, q}) => ({rot: s * 1.2, headRot: s * 3 * a, y: 2 * a, l: [108, 208 + s * 4], r: [128, 208 - s * 4]}));
 add('calm','', 'calm', 'sea', [[.24, 'inhale'], [.46, 'exhale'], [.66, 'inhale'], [.82, 'wonder']], (args) => ({...calmBody(args), eyes: 'happy'}));
 add('frustrated','', 'frustrated', 'room', [[.28, 'ugh'], [.5, 'ugh'], [.72, 'exhale']], ({a, s, q}) => ({x: s * 3 * a, rot: s * 2.5, headRot: -s * 4, l: [76, 186 + s * 12], r: [160, 186 - s * 12], y: -Math.abs(s) * 2}));
 add('love','', 'love', 'park', [[.3, 'sparkle'], [.56, 'wonder']], ({a, s, q}) => ({rot: s * 2.2, headRot: s * 3, l: [112, 205], r: [124, 205], y: -Math.abs(s) * 2, fx: {h1: `translate(${180 + s * 4} ${120 - q * 70})`, h2: `translate(${52 - s * 4} ${140 - q * 60})`}}),
  G('h1', '<path d="M0 8C-14 -3 -8 -13 0 -6C8 -13 14 -3 0 8Z" fill="#ff6f86" stroke="#c9304c" stroke-width="1.5"/>') + G('h2', '<g transform="scale(.8)"><path d="M0 8C-14 -3 -8 -13 0 -6C8 -13 14 -3 0 8Z" fill="#ff9db0" stroke="#c9304c" stroke-width="1.5"/></g>'));
 add('silly','', 'silly', 'music', [[.26, 'boing'], [.42, 'giggle'], [.6, 'boing'], [.76, 'giggle']], ({a, s}) => ({rot: s * 9, y: -Math.abs(s) * 8, sx: 1 + s * .04, l: [52, 160 + s * 30], r: [186, 160 - s * 30], headRot: -s * 9, legs: [s * 14, s * 14]}));
 add('breathe','', 'breathe', 'sea', [[.2, 'inhale'], [.345, 'exhale'], [.49, 'inhale'], [.635, 'exhale'], [.8, 'wonder']], ({a, q}) => { const ph = (q * 2) % 1, tri = ph < .5 ? sm(ph * 2) : sm(2 - ph * 2), k = .55 + .45 * tri; return {sy: 1 + tri * .03, l: [72, 236 - tri * 16], r: [164, 236 - tri * 16], eyes: 'happy', fx: {ring: `translate(120 200) scale(${k})`, tin: `translate(120 338) scale(${ph < .5 ? 1 : 0})`, tout: `translate(120 338) scale(${ph < .5 ? 0 : 1})`}}; },
  G('ring', C(0, 0, 100, '#bfe9f5', '#7cc4de', 4).replace('fill="#bfe9f5"', 'fill="#bfe9f566"')) + G('tin', T(0, 0, 26, window.PoggI18n.t('breathe.in'), '#2a6f8a')) + G('tout', T(0, 0, 26, window.PoggI18n.t('breathe.out'), '#2a6f8a')), 9000);
 function clamp01(x) { return Math.max(0, Math.min(1, x)); }
})();
