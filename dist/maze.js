/* V4 maze for the Games hub (id 'maze'): lead the chosen character from a random corner to the exit in the opposite one before the
   countdown ends; the exit holds an action that the hero plays on arrival. maze() is pure and tested in tests/maze.cjs. */
(() => {
 // Openings per cell as bits: 1 = up, 2 = right, 4 = down, 8 = left. Depth-first carving gives a perfect maze
 // (exactly one path between any two cells).
 const D = [[1, -1, 0, 4], [2, 0, 1, 8], [4, 1, 0, 1], [8, 0, -1, 2]]; // [bit, dr, dc, opposite bit]
 function maze(rows, cols, rand = Math.random) {
  // carving starts on a random cell, so corridor shapes vary from maze to maze
  const r0 = Math.floor(rand() * rows), c0 = Math.floor(rand() * cols);
  const open = Array.from({length: rows}, () => Array(cols).fill(0)), stack = [[r0, c0]], seen = new Set([`${r0},${c0}`]);
  while (stack.length) {
   const [r, c] = stack[stack.length - 1];
   const next = D.filter(([, dr, dc]) => r + dr >= 0 && c + dc >= 0 && r + dr < rows && c + dc < cols && !seen.has(`${r + dr},${c + dc}`));
   if (!next.length) { stack.pop(); continue; }
   const [bit, dr, dc, back] = next[Math.floor(rand() * next.length)];
   open[r][c] |= bit; open[r + dr][c + dc] |= back; seen.add(`${r + dr},${c + dc}`); stack.push([r + dr, c + dc]);
  }
  return open;
 }
 window.PoggMaze = {maze};

 const G = window.PoggGames, V = window.PoggV2, X = window.PoggV3, C = window.PoggCharacters, I = window.PoggI18n;
 if (!G?.onStop || !V || !X || !C) return;
 const {actions: A, playable, basePlay, confetti, audio} = V, {panel, shuffle} = X;
 const t = (k, v) => I.t(k, v), $ = id => document.getElementById(id);
 let tick = 0, keyHandler = null, last = ''; // last maze, so the next one is never the same
 G.onStop(() => { clearInterval(tick); if (keyHandler) document.removeEventListener('keydown', keyHandler); keyHandler = null; });
 const TT = () => `🌀 ${t('g.maze.title')}`;
 const LV = {easy: [6, 60], normal: [9, 70], hard: [12, 80]}; // cells per side, seconds
 const menu = () => G.levelPicker(TT(), t('g.maze.sub'), G.LV(t('g.maze.e'), t('g.maze.n'), t('g.maze.h')), game, 'maze');

 function game(level) {
  G.stop();
  const [n, LEN] = LV[level], prize = shuffle(playable)[0], S = 10;
  // start in a random corner, exit in the opposite one
  const corner = Math.floor(Math.random() * 4), sr = corner & 1 ? n - 1 : 0, sc = corner & 2 ? n - 1 : 0, er = n - 1 - sr, ec = n - 1 - sc;
  let open, sig;
  do { open = maze(n, n); sig = corner + JSON.stringify(open); } while (sig === last);
  last = sig;
  let r = sr, c = sc, over = false;
  const walls = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
   const o = open[y][x], X0 = x * S, Y0 = y * S;
   if (!(o & 1)) walls.push(`M${X0} ${Y0}h${S}`);
   if (!(o & 8)) walls.push(`M${X0} ${Y0}v${S}`);
   if (x === n - 1 && !(o & 2)) walls.push(`M${X0 + S} ${Y0}v${S}`);
   if (y === n - 1 && !(o & 4)) walls.push(`M${X0} ${Y0 + S}h${S}`);
  }
  const pad = [[1, '⬆', 'g.maze.up'], [8, '⬅', 'g.maze.left'], [4, '⬇', 'g.maze.down'], [2, '➡', 'g.maze.right']];
  panel.innerHTML = G.head(TT(), '') +
   `<div class="gm-hud mz-hud" role="status"><span class="mz-goal">🏁 ${A[prize].icon}</span><b id="gmTime">${t('g.time', {n: LEN})}</b><i><em id="gmBar"></em></i></div>
   <p class="v3-q">${t('g.maze.q', {name: C.current.name, icon: A[prize].icon})}</p>
   <div class="mz-box" id="gmMz" style="--n:${n}" tabindex="0">
    <svg viewBox="-1 -1 ${n * S + 2} ${n * S + 2}" aria-hidden="true"><rect x="${ec * S + 1}" y="${er * S + 1}" width="${S - 2}" height="${S - 2}" rx="2" class="mz-exit"/><g id="gmMzTrail" class="mz-trail"></g><path d="${walls.join('')}" class="mz-walls"/></svg>
    <span class="mz-prize" style="left:${(ec + .5) / n * 100}%;top:${(er + .5) / n * 100}%">${A[prize].icon}</span>
    <div class="mz-hero" id="gmMzHero">${C.art(C.current, 'gmMz-')}</div>
   </div>
   <div class="mz-pad">${pad.map(([bit, arrow, label]) => `<button type="button" class="v3-tile mz-key" data-dir="${bit}" aria-label="${t(label)}">${arrow}</button>`).join('')}</div>
   <div class="v3-foot" id="gmMzFoot"></div>`;
  G.wire();
  const hero = $('gmMzHero'), box = $('gmMz'), trail = $('gmMzTrail');
  const show = () => { hero.style.left = `${(c + .5) / n * 100}%`; hero.style.top = `${(r + .5) / n * 100}%`; };
  const dot = () => trail.insertAdjacentHTML('beforeend', `<circle cx="${c * S + S / 2}" cy="${r * S + S / 2}" r="1.3"/>`);
  const bump = () => { hero.classList.remove('bump'); void hero.offsetWidth; hero.classList.add('bump'); };
  show(); dot();
  const move = bit => {
   if (over) return;
   if (!(open[r][c] & bit)) return bump();
   const [, dr, dc] = D.find(d => d[0] === bit); r += dr; c += dc; show(); dot();
   if (r === er && c === ec) win();
  };
  const started = performance.now();
  const left = () => Math.max(0, LEN - (performance.now() - started) / 1000);
  tick = setInterval(() => {
   const s = left();
   $('gmTime').textContent = t('g.time', {n: Math.ceil(s)}); $('gmTime').classList.toggle('low', s <= 10);
   $('gmBar').style.width = `${s / LEN * 100}%`;
   if (s <= 0 && !over) { over = true; clearInterval(tick); audio()?.ui('fav'); G.finish('maze', TT(), 0, `⏱ 0<small><br>${t('g.timeup')}</small>`, 0, () => game(level)); }
  }, 200);
  const win = () => {
   over = true; clearInterval(tick);
   const s = Math.ceil(left()), coins = 3 + Math.floor(s / 10);
   confetti(50); audio()?.ui('win'); basePlay(prize); hero.classList.add('won');
   $('gmMzFoot').innerHTML = `<span class="v3-result ok">🏁 ${t('g.maze.win')} ${A[prize].icon} ${I.word(prize).toUpperCase()}</span><button class="go" id="gmMzEnd" type="button">${t('guess.results')}</button>`;
   $('gmMzEnd').onclick = () => G.finish('maze', TT(), s, `⏱ ${s}<small><br>${t('g.maze.win')}</small>`, coins, () => game(level));
  };
  panel.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => move(+b.dataset.dir));
  // swipe on the maze
  let sx = 0, sy = 0;
  box.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
  box.addEventListener('pointerup', e => {
   const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
   move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 8) : (dy > 0 ? 4 : 1));
  });
  const KEYS = {ArrowUp: 1, ArrowRight: 2, ArrowDown: 4, ArrowLeft: 8, w: 1, d: 2, s: 4, a: 8};
  keyHandler = e => {
   if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
   const bit = KEYS[e.key]; if (bit) { e.preventDefault(); move(bit); }
  };
  document.addEventListener('keydown', keyHandler);
  box.focus({preventScroll: true});
 }
 G.register({id: 'maze', icon: '🌀', title: t('g.maze.title'), desc: t('g.maze.desc'), start: menu});
})();
