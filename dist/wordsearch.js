/* V4 word search for the Games hub (id 'ws'): action words hidden in a grid of letters; tap the first and the last letter
   (or drag); each word found makes the hero play that action. place() is pure and tested in tests/wordsearch.cjs. */
(() => {
 // Hides words in a size x size grid along the given [dr, dc] directions and fills the rest with random letters.
 // Returns {grid: [[ch]], spots: [{w, r, c, dr, dc}]} with only the words that fitted.
 function place(words, size, dirs, rand = Math.random) {
  const grid = Array.from({length: size}, () => Array(size).fill('')), spots = [];
  for (const w of [...words].sort((a, b) => b.length - a.length)) {
   for (let tries = 0; tries < 300; tries++) {
    const [dr, dc] = dirs[Math.floor(rand() * dirs.length)], r = Math.floor(rand() * size), c = Math.floor(rand() * size);
    const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
    if (er < 0 || ec < 0 || er >= size || ec >= size) continue;
    if (![...w].every((ch, k) => [ch, ''].includes(grid[r + dr * k][c + dc * k]))) continue;
    [...w].forEach((ch, k) => grid[r + dr * k][c + dc * k] = ch);
    spots.push({w, r, c, dr, dc}); break;
   }
  }
  const ABC = 'abcdefghijklmnopqrstuvwxyz';
  grid.forEach(row => row.forEach((ch, c) => { if (!ch) row[c] = ABC[Math.floor(rand() * 26)]; }));
  return {grid, spots};
 }
 window.PoggSearch = {place};

 const G = window.PoggGames, V = window.PoggV2, X = window.PoggV3, C = window.PoggCharacters, I = window.PoggI18n;
 if (!G?.onStop || !V || !X || !C) return;
 const {actions: A, playable, basePlay, confetti, audio} = V, {panel, addCoins, shuffle, COIN} = X;
 const t = (k, v) => I.t(k, v), $ = id => document.getElementById(id);
 let timer = 0;
 G.onStop(() => clearTimeout(timer));
 const TT = () => `🔎 ${t('g.ws.title')}`;
 const wordOf = k => I.normalize(I.word(k));
 const RIGHT = [[0, 1], [1, 0]], DIAG = [[1, 1], [-1, 1]], BACK = [[0, -1], [-1, 0], [-1, -1], [1, -1]];
 const LV = {easy: {size: 7, n: 4, dirs: RIGHT, show: true}, normal: {size: 9, n: 5, dirs: [...RIGHT, ...DIAG], show: true}, hard: {size: 10, n: 6, dirs: [...RIGHT, ...DIAG, ...BACK], show: false}};
 const usable = size => playable.filter(k => new RegExp(`^[a-z]{3,${size}}$`).test(wordOf(k)));
 const menu = () => G.levelPicker(TT(), t('g.ws.sub'), G.LV(t('g.ws.e'), t('g.ws.n'), t('g.ws.h')), game, 'ws');

 function game(level) {
  G.stop();
  const {size, n, dirs, show} = LV[level];
  // distinct words, none hidden inside another (finding "eat" inside "beat" would be refused and confuse a child)
  const pick = [];
  for (const k of shuffle(usable(size))) { const w = wordOf(k); if (pick.length < n && !pick.some(p => { const q = wordOf(p); return q.includes(w) || w.includes(q); })) pick.push(k); }
  const keyOf = Object.fromEntries(pick.map(k => [wordOf(k), k]));
  const {grid, spots} = place(pick.map(wordOf), size, dirs);
  const path = s => [...s.w].map((_, k) => `${s.r + s.dr * k},${s.c + s.dc * k}`);
  const found = new Map(); // spot index -> colour hue
  let start = null, dragging = false, misses = 0, msg = '', flash = '';

  const draw = () => {
   const done = found.size === spots.length, mark = {};
   found.forEach((h, j) => path(spots[j]).forEach(rc => mark[rc] = h));
   panel.innerHTML = G.head(TT(), `✅ ${found.size}/${spots.length}`) +
    `<p class="v3-q">${t('g.ws.q', {name: C.current.name})}</p>
    <div class="ws-words">${spots.map((s, j) => `<span class="ws-word${found.has(j) ? ' ok' : ''}" style="--h:${found.get(j) ?? 0}"><i>${A[keyOf[s.w]].icon}</i>${show || found.has(j) ? I.word(keyOf[s.w]).toUpperCase() : '?'.repeat(s.w.length)}</span>`).join('')}</div>
    <div class="ws-grid" style="--n:${size}">${grid.map((row, r) => row.map((ch, c) => { const rc = `${r},${c}`; return `<button type="button" class="ws-cell${rc in mark ? ' ok' : ''}${rc === start ? ' start' : ''}${flash.includes(`|${rc}|`) ? ' bad' : ''}" data-rc="${rc}" style="--h:${mark[rc] ?? 0}">${ch.toUpperCase()}</button>`; }).join('')).join('')}</div>
    <div class="v3-foot">${done ? `<span class="v3-result ok">🎉 ${t('g.cross.done')}</span><button class="go" id="gmWsEnd" type="button">${t('guess.results')}</button>` : `<button class="v3-ghost" id="gmWsHt" type="button">💡 ${t('g.spell.hint')}</button><span id="gmMsg" role="status">${msg}</span>`}</div>`;
   G.wire();
   const box = panel.querySelector('.ws-grid');
   box.addEventListener('pointerdown', e => {
    const rc = e.target.closest('[data-rc]')?.dataset.rc; if (!rc) return;
    e.preventDefault();
    if (start && start !== rc) { const a = start; start = null; return attempt(a, rc); } // tap-tap
    start = rc; dragging = true; // no redraw here: it would drop the touch's pointer target before pointerup
    panel.querySelector('.ws-cell.start')?.classList.remove('start'); e.target.closest('[data-rc]').classList.add('start');
   });
   box.addEventListener('pointerup', e => {
    if (!dragging) return; dragging = false;
    const rc = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-rc]')?.dataset.rc; // touch keeps the pointer on the first cell
    if (rc && start && rc !== start) { const a = start; start = null; attempt(a, rc); }
   });
   $('gmWsHt')?.addEventListener('click', hint); $('gmWsEnd')?.addEventListener('click', end);
  };
  const attempt = (a, b) => {
   const [r0, c0] = a.split(',').map(Number), [r1, c1] = b.split(',').map(Number), dr = Math.sign(r1 - r0), dc = Math.sign(c1 - c0), len = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)) + 1;
   const line = (r1 - r0 === 0 || c1 - c0 === 0 || Math.abs(r1 - r0) === Math.abs(c1 - c0));
   const cells = line ? Array.from({length: len}, (_, k) => `${r0 + dr * k},${c0 + dc * k}`) : [a, b];
   const j = line ? spots.findIndex((s, i) => !found.has(i) && [path(s).join(), [...path(s)].reverse().join()].includes(cells.join())) : -1;
   if (j < 0) {
    misses++; audio()?.ui('fav'); flash = `|${cells.join('|')}|`; draw();
    timer = setTimeout(() => { flash = ''; draw(); }, 500); return;
   }
   found.set(j, (found.size * 67 + 20) % 360);
   const key = keyOf[spots[j].w]; addCoins(2); confetti(20); audio()?.ui('chime'); basePlay(key);
   msg = `<span class="v3-result ok">✅ ${t('g.forca.win')} ${A[key].icon} ${I.word(key).toUpperCase()} +2 ${COIN}</span>`;
   draw();
  };
  const hint = () => {
   const j = spots.findIndex((_, i) => !found.has(i)); if (j < 0) return;
   misses += 2; start = path(spots[j])[0]; msg = ''; draw(); // highlights the first letter of a word still to find
  };
  const end = () => { const stars = misses <= 2 ? 3 : misses <= 5 ? 2 : 1; G.finish('ws', TT(), stars, '⭐'.repeat(stars), stars * 3, () => game(level)); };
  draw();
 }
 G.register({id: 'ws', icon: '🔎', title: t('g.ws.title'), desc: t('g.ws.desc'), available: () => usable(10).length >= 4, start: menu});
})();
