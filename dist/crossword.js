/* V4 crossword for the Games hub (id 'cross'): action words cross in a small grid and each clue is the action's picture;
   finding a word makes the hero play that action. layout() is pure and tested in tests/crossword.cjs. */
(() => {
 const MAX = 10; // grid is at most MAX x MAX so it fits the controls column
 // Places words so every new one crosses an earlier one, without touching side by side.
 // Returns {rows, cols, words: [{w, r, c, down}]} holding only the words that fitted (best of several tries).
 function layout(words, rand = Math.random) {
  let best = null;
  for (let attempt = 0; attempt < 40; attempt++) {
   const order = attempt ? [...words].sort(() => rand() - .5) : [...words].sort((a, b) => b.length - a.length);
   const cells = new Map(), placed = [], b = {r0: 0, r1: 0, c0: 0, c1: 0};
   const at = (r, c) => cells.get(`${r},${c}`);
   const put = (w, r, c, down) => {
    placed.push({w, r, c, down});
    [...w].forEach((ch, k) => {
     const rr = down ? r + k : r, cc = down ? c : c + k, o = at(rr, cc) || {ch};
     o[down ? 'd' : 'a'] = 1; cells.set(`${rr},${cc}`, o);
     b.r0 = Math.min(b.r0, rr); b.r1 = Math.max(b.r1, rr); b.c0 = Math.min(b.c0, cc); b.c1 = Math.max(b.c1, cc);
    });
   };
   const fits = (w, r, c, down) => {
    const dr = down ? 1 : 0, dc = down ? 0 : 1, n = w.length;
    if (Math.max(b.r1, r + dr * (n - 1)) - Math.min(b.r0, r) >= MAX || Math.max(b.c1, c + dc * (n - 1)) - Math.min(b.c0, c) >= MAX) return false;
    if (at(r - dr, c - dc) || at(r + dr * n, c + dc * n)) return false; // nothing right before or after the word
    let cross = 0;
    for (let k = 0; k < n; k++) {
     const rr = r + dr * k, cc = c + dc * k, o = at(rr, cc);
     if (o) { if (o.ch !== w[k] || o[down ? 'd' : 'a']) return false; cross++; }
     else if (at(rr + dc, cc + dr) || at(rr - dc, cc - dr)) return false; // no letters touching its sides
    }
    return cross > 0 && cross < n;
   };
   put(order[0], 0, 0, false);
   for (const w of order.slice(1)) {
    const options = [];
    for (const p of placed) [...p.w].forEach((pch, k) => [...w].forEach((ch, i) => {
     if (ch !== pch) return;
     const pr = p.down ? p.r + k : p.r, pc = p.down ? p.c : p.c + k, down = !p.down;
     const r = down ? pr - i : pr, c = down ? pc : pc - i;
     if (fits(w, r, c, down)) options.push([r, c, down]);
    }));
    if (options.length) put(w, ...options[Math.floor(rand() * options.length)]);
   }
   const score = placed.length * 1000 - (b.r1 - b.r0 + 1) * (b.c1 - b.c0 + 1);
   if (!best || score > best.score) best = {score, rows: b.r1 - b.r0 + 1, cols: b.c1 - b.c0 + 1, words: placed.map(p => ({...p, r: p.r - b.r0, c: p.c - b.c0}))};
  }
  return {rows: best.rows, cols: best.cols, words: best.words};
 }
 window.PoggCross = {layout};

 const G = window.PoggGames, V = window.PoggV2, X = window.PoggV3, C = window.PoggCharacters, I = window.PoggI18n;
 if (!G?.onStop || !V || !X || !C) return;
 const {actions: A, playable, basePlay, confetti, audio} = V, {panel, addCoins, shuffle, COIN} = X;
 const t = (k, v) => I.t(k, v), $ = id => document.getElementById(id);
 const ABC = [...'abcdefghijklmnopqrstuvwxyz'];
 let keyHandler = null, timer = 0;
 G.onStop(() => { clearTimeout(timer); if (keyHandler) document.removeEventListener('keydown', keyHandler); keyHandler = null; });
 const TT = () => `✏️ ${t('g.cross.title')}`;
 const wordOf = k => I.normalize(I.word(k)); // letters only, no accents
 const usable = () => playable.filter(k => /^[a-z]{3,8}$/.test(wordOf(k)));
 const menu = () => G.levelPicker(TT(), t('g.cross.sub'), G.LV(t('g.cross.e'), t('g.cross.n'), t('g.cross.h')), game, 'cross');

 function game(level) {
  G.stop();
  const n = {easy: 3, normal: 4, hard: 5}[level], max = {easy: 5, normal: 6, hard: 8}[level], min = level === 'hard' ? 4 : 3;
  const seen = new Set(), pool = shuffle(usable()).filter(k => { const w = wordOf(k); if (seen.has(w)) return false; seen.add(w); return true; });
  const fitting = pool.filter(k => wordOf(k).length >= min && wordOf(k).length <= max), from = fitting.length >= n ? fitting : pool;
  let L = null;
  for (let s = 0; s < 12 && (!L || L.words.length < n); s++) { const l = layout(shuffle(from).slice(0, n + 1).map(wordOf)); if (!L || l.words.length > L.words.length) L = l; }
  L.words = L.words.slice(0, n);
  const keyOf = Object.fromEntries(from.map(k => [wordOf(k), k]));
  // numbers by reading order; words starting on the same square share one
  const starts = [...new Set(L.words.map(p => `${p.r},${p.c}`))].sort((a, b) => { const [ar, ac] = a.split(',').map(Number), [br, bc] = b.split(',').map(Number); return ar - br || ac - bc; });
  const numAt = Object.fromEntries(starts.map((s, i) => [s, i + 1]));
  const cellsOf = j => { const p = L.words[j]; return [...p.w].map((ch, k) => ({rc: p.down ? `${p.r + k},${p.c}` : `${p.r},${p.c + k}`, ch})); };
  const sol = {}; L.words.forEach((_, j) => cellsOf(j).forEach(({rc, ch}) => sol[rc] = ch));
  const entry = {}, locked = new Set(), found = new Set();
  let sel = 0, hints = 0, wrong = -1, msg = '', lastTap = '';
  if (level === 'easy') L.words.forEach((_, j) => { const {rc, ch} = cellsOf(j)[0]; entry[rc] = ch; locked.add(rc); });
  const open = j => cellsOf(j).filter(x => !locked.has(x.rc));

  const draw = () => {
   const cur = sel >= 0 ? open(sel).find(x => !entry[x.rc])?.rc : null, inSel = new Set(sel >= 0 ? cellsOf(sel).map(x => x.rc) : []), done = found.size === L.words.length;
   let grid = '';
   for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
    const rc = `${r},${c}`;
    if (!sol[rc]) { grid += '<span class="cw-void"></span>'; continue; }
    const ok = L.words.some((_, j) => found.has(j) && cellsOf(j).some(x => x.rc === rc));
    const bad = wrong >= 0 && cellsOf(wrong).some(x => x.rc === rc) && !locked.has(rc);
    grid += `<button type="button" class="cw-cell${ok ? ' ok' : locked.has(rc) ? ' given' : ''}${inSel.has(rc) ? ' sel' : ''}${rc === cur ? ' cur' : ''}${bad ? ' bad' : ''}" data-rc="${rc}">${numAt[rc] ? `<small>${numAt[rc]}</small>` : ''}<b>${(entry[rc] || '').toUpperCase()}</b></button>`;
   }
   panel.innerHTML = G.head(TT(), `✅ ${found.size}/${L.words.length}`) +
    `<p class="v3-q">${t('g.cross.q', {name: C.current.name})}</p>
    <div class="cw-clues">${L.words.map((p, j) => [p, j]).sort((a, b) => numAt[`${a[0].r},${a[0].c}`] - numAt[`${b[0].r},${b[0].c}`] || a[0].down - b[0].down).map(([p, j]) => `<button type="button" class="cw-clue${found.has(j) ? ' ok' : ''}${j === sel ? ' sel' : ''}" data-j="${j}"><small>${numAt[`${p.r},${p.c}`]}</small>${p.down ? '⬇' : '➡'}<span>${A[keyOf[p.w]].icon}</span></button>`).join('')}</div>
    <div class="cw-grid" style="--cols:${L.cols}">${grid}</div>
    ${done ? '' : `<div class="fc-keys">${ABC.map(ch => `<button type="button" class="v3-tile fc-key" data-ch="${ch}">${ch.toUpperCase()}</button>`).join('')}</div>`}
    <div class="v3-foot">${done ? `<span class="v3-result ok">🎉 ${t('g.cross.done')}</span><button class="go" id="gmCwEnd" type="button">${t('guess.results')}</button>` : `<button class="v3-ghost" id="gmCwBk" type="button">⌫ ${t('g.spell.back')}</button><button class="v3-ghost" id="gmCwHt" type="button">💡 ${t('g.spell.hint')}</button><span id="gmMsg" role="status">${msg}</span>`}</div>`;
   G.wire();
   panel.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => type(b.dataset.ch));
   panel.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { if (found.has(+b.dataset.j)) return; sel = +b.dataset.j; msg = ''; draw(); });
   panel.querySelectorAll('[data-rc]').forEach(b => b.onclick = () => tap(b.dataset.rc));
   $('gmCwBk')?.addEventListener('click', back); $('gmCwHt')?.addEventListener('click', hint); $('gmCwEnd')?.addEventListener('click', end);
  };
  const tap = rc => {
   const mine = L.words.map((_, j) => j).filter(j => !found.has(j) && cellsOf(j).some(x => x.rc === rc));
   if (mine.length) sel = mine.includes(sel) && !(lastTap === rc && mine.length > 1) ? sel : mine.find(j => j !== sel) ?? mine[0];
   lastTap = rc; msg = ''; draw();
  };
  const nextOpen = () => { for (let k = 1; k <= L.words.length; k++) { const j = (sel + k) % L.words.length; if (!found.has(j)) return j; } return -1; };
  const solve = j => {
   found.add(j); cellsOf(j).forEach(x => locked.add(x.rc));
   const key = keyOf[L.words[j].w]; addCoins(3); confetti(22); audio()?.ui('chime'); basePlay(key);
   msg = `<span class="v3-result ok">✅ ${t('g.forca.win')} ${A[key].icon} ${I.word(key).toUpperCase()} +3 ${COIN}</span>`;
   // a crossing word may now be complete too
   L.words.forEach((_, k) => { if (!found.has(k) && cellsOf(k).every(x => entry[x.rc] === x.ch)) solve(k); });
  };
  const check = j => {
   const cs = cellsOf(j);
   if (!cs.every(x => entry[x.rc])) return draw();
   if (cs.every(x => entry[x.rc] === x.ch)) { solve(j); sel = nextOpen(); return draw(); }
   wrong = j; msg = t('g.spell.retry'); audio()?.ui('ouch'); draw();
   timer = setTimeout(() => { open(j).forEach(x => delete entry[x.rc]); wrong = -1; draw(); }, 800);
  };
  const type = ch => {
   if (sel < 0 || wrong >= 0) return;
   const cell = open(sel).find(x => !entry[x.rc]); if (!cell) return;
   entry[cell.rc] = ch; msg = ''; audio()?.ui('tap'); check(sel);
  };
  const back = () => { if (sel < 0 || wrong >= 0) return; const cell = open(sel).filter(x => entry[x.rc]).pop(); if (cell) { delete entry[cell.rc]; draw(); } };
  const hint = () => {
   if (sel < 0 || wrong >= 0) return;
   const cell = open(sel).find(x => entry[x.rc] !== x.ch); if (!cell) return;
   hints++; entry[cell.rc] = cell.ch; locked.add(cell.rc); check(sel);
  };
  const end = () => { const stars = hints === 0 ? 3 : hints <= 2 ? 2 : 1; G.finish('cross', TT(), stars, '⭐'.repeat(stars), stars * 3, () => game(level)); };
  keyHandler = e => {
   if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
   if (/^[a-z]$/i.test(e.key)) type(e.key.toLowerCase());
   else if (e.key === 'Backspace') { e.preventDefault(); back(); }
   else if (e.key === 'Enter' && found.size === L.words.length && document.activeElement.tagName !== 'BUTTON') end();
  };
  document.addEventListener('keydown', keyHandler);
  draw();
 }
 G.register({id: 'cross', icon: '✏️', title: t('g.cross.title'), desc: t('g.cross.desc'), available: () => usable().length >= 3, start: menu});
})();
