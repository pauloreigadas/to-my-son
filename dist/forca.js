/* V4 word game for the Games hub (id 'forca'): pick letters to find a hidden action word.
   Each wrong letter pops one of the hero's balloons (no gallows: it is for kids); when the round ends the hero plays the action. */
(() => {
 const G = window.PoggGames, V = window.PoggV2, X = window.PoggV3, C = window.PoggCharacters, I = window.PoggI18n;
 if (!G?.onStop || !V || !X || !C) return;
 const {actions: A, playable, basePlay, confetti, audio} = V, {panel, addCoins, shuffle, COIN} = X;
 const t = (k, v) => I.t(k, v), $ = id => document.getElementById(id);
 const ROUNDS = 5, ABC = [...'abcdefghijklmnopqrstuvwxyz'];
 let keyHandler = null;
 G.onStop(() => { if (keyHandler) document.removeEventListener('keydown', keyHandler); keyHandler = null; });
 const TT = () => `🎈 ${t('g.forca.title')}`;
 const goalOf = k => I.normalize(I.word(k)); // no accents, so the A-Z keys cover every word; the reveal shows the real spelling
 const menu = () => G.levelPicker(TT(), t('g.forca.sub'), G.LV(t('g.forca.e'), t('g.forca.n'), t('g.forca.h')), game, 'forca');

 function game(level) {
  G.stop();
  const lives = {easy: 8, normal: 6, hard: 5}[level];
  const fits = n => level === 'easy' ? n <= 5 : level === 'normal' ? n >= 4 && n <= 7 : n >= 6;
  const ok = playable.filter(k => /^[a-z]+$/.test(goalOf(k)));
  let words = shuffle(ok.filter(k => fits(goalOf(k).length)));
  if (words.length < ROUNDS) words = words.concat(shuffle(ok.filter(k => !words.includes(k)))); // few actions switched on: top up
  words = words.slice(0, ROUNDS);
  let i = 0, score = 0;

  const ask = () => {
   const key = words[i], goal = goalOf(key), tried = new Set(level === 'easy' ? [goal[0]] : []);
   let left = lives, popped = -1, result = '';
   const has = ch => tried.has(ch) && goal.includes(ch);
   const solved = () => [...goal].every(has);
   const draw = () => {
    const over = !!result;
    panel.innerHTML = G.head(TT(), `${t('g.round', {i: i + 1, n: words.length})} · ${t('guess.score', {n: score})}`) +
     `<p class="v3-q">${level === 'easy' ? `<span class="fc-hint" aria-hidden="true">${A[key].icon}</span> ` : ''}${t('g.forca.q', {name: C.current.name})}</p>
     <div class="fc-stage${over && left ? ' fc-win' : ''}"><div class="fc-balloons" aria-label="${left}/${lives}">${Array.from({length: lives}, (_, b) => `<span class="fc-b${b === popped ? ' pop' : b >= left ? ' gone' : ''}" style="--h:${b * 47}deg">🎈</span>`).join('')}</div><div class="fc-hero">${C.art(C.current, 'gmFc-')}</div></div>
     <div class="v3-letters">${[...goal].map(ch => `<span class="v3-lslot${has(ch) || over ? ' on' : ''}">${has(ch) || over ? ch.toUpperCase() : ''}</span>`).join('')}</div>
     <div class="fc-keys">${ABC.map(ch => `<button type="button" class="v3-tile fc-key${tried.has(ch) ? (goal.includes(ch) ? ' yes' : ' no') : ''}" data-ch="${ch}" ${tried.has(ch) || over ? 'disabled' : ''}>${ch.toUpperCase()}</button>`).join('')}</div>
     <div class="v3-foot">${result}</div>`;
    G.wire();
    panel.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => pick(b.dataset.ch));
    $('gmFcNx')?.addEventListener('click', next);
   };
   const end = win => {
    const name = `${A[key].icon} ${I.word(key).toUpperCase()}`, last = i >= words.length - 1;
    const btn = `<button class="go" id="gmFcNx" type="button">${last ? t('guess.results') : t('guess.next') + ' ▶'}</button>`;
    if (win) { const g = 3 + Math.ceil(left / 2); score++; addCoins(g); confetti(30); audio()?.ui('chime'); result = `<span class="v3-result ok">✅ ${t('g.forca.win')} ${name} +${g} ${COIN}</span>${btn}`; }
    else { audio()?.ui('fav'); result = `<span class="v3-result no">${t('g.forca.lose')} ${name}</span>${btn}`; }
    draw(); basePlay(key); // the action happens either way
   };
   const pick = ch => {
    if (result || tried.has(ch)) return;
    tried.add(ch); popped = -1;
    if (goal.includes(ch)) audio()?.ui('tap'); else { left--; popped = left; audio()?.ui('ouch'); }
    if (solved()) end(true); else if (!left) end(false); else draw();
   };
   keyHandler && document.removeEventListener('keydown', keyHandler);
   keyHandler = e => {
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (/^[a-z]$/i.test(e.key)) pick(e.key.toLowerCase());
    else if (e.key === 'Enter' && result && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); next(); }
   };
   document.addEventListener('keydown', keyHandler);
   draw();
  };
  const next = () => {
   if (i >= words.length - 1) return G.finish('forca', TT(), score, `${score}<small>/${words.length}</small>`, score === words.length ? 10 : 0, () => game(level));
   i++; ask();
  };
  ask();
 }
 G.register({id: 'forca', icon: '🎈', title: t('g.forca.title'), desc: t('g.forca.desc'), start: menu});
})();
