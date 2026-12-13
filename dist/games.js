/* Six more games for the Games hub: detective, copy, memory, dress-up, daily routines and spelling.
   They register themselves with the hub in v3.js (window.PoggV3) and draw into its panel. */
(() => {
 const V = window.PoggV2, X = window.PoggV3;
 if (!V || !X) return;
 const {actions: A, playable, catOf, basePlay, confetti, say, audio, store, el} = V;
 const {panel, addCoins, shuffle, hub, FEEL, art, COIN} = X;
 const $ = id => document.getElementById(id);
 const W = k => window.PoggI18n.word(k);
 const t = (key, vars) => window.PoggI18n.t(key, vars);
 const names = k => W(k).toUpperCase();
 let timers = [], keyHandler = null; const hooks = [];
 const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
 function stop() {
  timers.forEach(clearTimeout); timers = [];
  if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
  document.body.classList.remove('guessing');
  X.setTemp(null);
  hooks.forEach(f => f());
 }
 const head = (title, sub, extra = '') => `<div class="v3-head"><button class="v3-ghost v3-back" id="gmBack" type="button">← ${t('ui.allgames')}</button><b>${title}</b><span>${sub || ''}</span>${extra}</div>`;
 const wire = () => { $('gmBack')?.addEventListener('click', () => { stop(); hub(); }); };
 const levelPicker = (title, sub, levels, onPick, bestKey) => {
  stop();
  const best = store.get('pogg-v2-games', {})[bestKey];
  panel.innerHTML = head(title, sub) + `<div class="v3-levels">${levels.map(([k, name, desc]) => `<button class="v3-level" data-level="${k}" type="button"><strong>${name}</strong><small>${desc}</small></button>`).join('')}</div>${best?.plays ? `<p class="v3-q">${t('g.best', {n: best.best})}</p>` : ''}`;
  wire(); panel.querySelectorAll('[data-level]').forEach(b => b.onclick = () => onPick(b.dataset.level));
 };
 const finish = (id, title, score, label, coins, again, better) => {
  stop();
  const rec = X.record(id, score, better);
  if (coins) addCoins(coins);
  confetti(coins >= 10 ? 70 : 30); audio()?.ui(coins >= 5 ? 'win' : 'chime');
  panel.innerHTML = head(title, '') + `<div class="v3-final"><div class="big">${label}</div><p>${coins ? `${COIN} ${t('g.earned', {n: coins})}` : t('g.goodtry')}<br>${t('g.bestline', {n: rec.best})}</p></div><div class="v3-foot"><button class="go" id="gmAgain" type="button">${t('guess.again')}</button><button class="v3-ghost" id="gmMenu" type="button">← ${t('ui.allgames')}</button></div>`;
  wire(); $('gmAgain').onclick = again; $('gmMenu').onclick = () => { stop(); hub(); };
 };
 const list = [];
 const register = g => list.push(g);
 const LV = (e, n, h) => [['easy', `🌱 ${t('level.easy')}`, e], ['normal', `⚡ ${t('level.normal')}`, n], ['hard', `🔥 ${t('level.hard')}`, h]];
 const TF = `🕵️ ${t('g.feel.title')}`, TC = `🔁 ${t('g.copy.title')}`, TM = `🧠 ${t('g.mem.title')}`, TD = `🎩 ${t('g.dress.title')}`, TY = `🗓️ ${t('g.day.title')}`, TS = `🔤 ${t('g.spell.title')}`;
 const slotLabel = {hat: `🎩 ${t('slot.hat')}`, glasses: `🕶️ ${t('slot.glasses')}`, neck: `🎀 ${t('slot.neck')}`};

 /* ================= 1. FEELINGS DETECTIVE ================= */
 const FK = ['happy', 'sad', 'cry', 'angry', 'scared', 'surprised', 'excited', 'proud', 'shy', 'worried', 'calm', 'frustrated', 'love', 'silly'];
 const POS = new Set(['happy', 'excited', 'proud', 'love', 'silly', 'calm', 'surprised']);
 function detectiveMenu() {
  levelPicker(TF, t('g.feel.sub'), LV(t('g.feel.e'), t('g.feel.n'), t('g.feel.h')), detective, 'feel');
 }
 function detective(level) {
  const rounds = shuffle(FK).slice(0, 8); let i = 0, score = 0, gained = 0;
  const ask = () => {
   const key = rounds[i]; document.body.classList.add('guessing'); basePlay(key);
   const n = level === 'easy' ? 3 : 4, same = FK.filter(k => k !== key && POS.has(k) === POS.has(key)), other = FK.filter(k => k !== key && POS.has(k) !== POS.has(key));
   const pool = level === 'hard' ? shuffle(same).concat(shuffle(other)) : level === 'easy' ? shuffle(other).concat(shuffle(same)) : shuffle([...same.slice(0, 2), ...other]);
   const choices = shuffle([key, ...pool.slice(0, n - 1)]);
   panel.innerHTML = head(TF, `${t('g.round', {i: i + 1, n: 8})} · ${t('guess.score', {n: score})}`) + `<p class="v3-q">${t('g.feel.q')}</p><div class="v3-choices">${choices.map(k => `<button class="v3-choice" data-k="${k}" type="button">${FEEL[k][1].toUpperCase()}</button>`).join('')}</div><div class="v3-foot"><button class="v3-ghost" id="gmAgain2" type="button">↻ ${t('feel.watch')}</button><span id="gmMsg" role="status"></span></div>`;
   wire(); $('gmAgain2').onclick = () => basePlay(key);
   panel.querySelectorAll('.v3-choice').forEach(b => b.onclick = () => answer(b.dataset.k, b, key));
  };
  const answer = (pick, btn, key) => {
   const ok = pick === key; document.body.classList.remove('guessing');
   panel.querySelectorAll('.v3-choice').forEach(b => { b.disabled = true; if (b.dataset.k === key) b.classList.add('right'); else if (b === btn) b.classList.add('wrong'); });
   if (ok) { score++; const g = level === 'hard' ? 6 : 4; gained += g; addCoins(g); confetti(14); audio()?.ui('chime'); } else audio()?.ui('fav');
   const info = FEEL[key];
   const next = () => { if (i >= 7) return finish('feel', TF, score, `${score}<small>/8</small>`, gained + (score >= 7 ? 10 : 0), () => detective(level)); i++; ask(); };
   const foot = panel.querySelector('.v3-foot');
   if (level === 'hard' && ok) {
    const own = shuffle(info[3])[0], others = shuffle(FK.filter(k => k !== key).flatMap(k => FEEL[k][3]).filter(t => !info[3].includes(t))).slice(0, 2);
    panel.querySelector('.v3-q').textContent = `${info[0]} ${t('g.feel.itis', {name: info[1]})}`;
    panel.querySelector('.v3-choices').innerHTML = shuffle([own, ...others]).map(t => `<button class="v3-choice" data-t="${t.replace(/"/g, '&quot;')}" type="button">${t}</button>`).join('');
    foot.innerHTML = `<span id="gmMsg">${t('g.feel.pick')}</span>`;
    panel.querySelectorAll('.v3-choice').forEach(b => b.onclick = () => {
     const good = info[3].includes(b.dataset.t); panel.querySelectorAll('.v3-choice').forEach(x => { x.disabled = true; if (info[3].includes(x.dataset.t)) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
     if (good) { gained += 3; addCoins(3); }
     foot.innerHTML = `<span class="v3-result ${good ? 'ok' : 'no'}">${good ? '✅ ' + t('g.feel.good') : t('g.feel.bad')}</span><button class="go" id="gmNext" type="button">${i >= 7 ? t('guess.results') : t('guess.next') + ' ▶'}</button>`; $('gmNext').onclick = next;
    });
   } else {
    foot.innerHTML = `<span class="v3-result ${ok ? 'ok' : 'no'}">${ok ? `✅ ${t('guess.yes')} ${info[0]} ${info[1]}` : `${t('guess.was')} ${info[0]} ${info[1]}`}. <small>${t('feel.inbody')} ${info[2]}</small></span><button class="go" id="gmNext" type="button">${i >= 7 ? t('guess.results') : t('guess.next') + ' ▶'}</button>`; $('gmNext').onclick = next;
   }
  };
  ask();
 }
 register({id: 'feel', available: () => FK.every(k => playable.includes(k)), icon: '🕵️', title: t('g.feel.title'), desc: t('g.feel.desc'), start: detectiveMenu});

 /* ================= 2. COPY POGG ================= */
 function copyMenu() {
  levelPicker(TC, t('g.copy.sub'), LV(t('g.copy.start', {n: 2}), t('g.copy.start', {n: 3}), t('g.copy.start', {n: 4})), copyGame, 'copy');
 }
 function copyGame(level) {
  const pool = shuffle(playable.filter(k => !A[k].hidden)).filter((k, idx, arr) => arr.findIndex(o => catOf[o] === catOf[k]) !== idx || true).slice(0, 14);
  let seq = shuffle(pool).slice(0, level === 'easy' ? 2 : level === 'normal' ? 3 : 4), strikes = 0, reached = 0;
  const STEP = 2500;
  const watch = () => {
   stop(); document.body.classList.add('guessing');
   panel.innerHTML = head(TC, t('g.copy.len', {n: seq.length})) + `<p class="v3-q">👀 ${t('g.copy.watch')}</p><div class="v3-dots">${seq.map((_, k) => `<span id="gmDot${k}"></span>`).join('')}</div>`; wire();
   seq.forEach((k, idx) => later(() => { basePlay(k); $(`gmDot${idx}`)?.classList.add('on'); }, 500 + idx * STEP));
   later(() => { window.reset?.(); document.body.classList.remove('guessing'); tray(); }, 500 + seq.length * STEP);
  };
  const tray = () => {
   let pos = 0; const items = shuffle([...new Set([...seq, ...shuffle(pool).slice(0, Math.max(0, 6 - new Set(seq).size))])]);
   panel.innerHTML = head(TC, t('g.copy.lenTries', {n: seq.length, tries: t(strikes ? 'g.copy.try1' : 'g.copy.try2')})) + `<p class="v3-q">${t('g.copy.turn')}</p><div class="v3-dots">${seq.map((_, k) => `<span id="gmDot${k}"></span>`).join('')}</div><div class="v3-picker v3-tray">${items.map(k => `<button type="button" data-k="${k}" title="${W(k)}">${A[k].icon}<small>${W(k)}</small></button>`).join('')}</div><div class="v3-foot"><span id="gmMsg" role="status"></span></div>`; wire();
   panel.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    if (b.dataset.k === seq[pos]) { $(`gmDot${pos}`).classList.add('on'); $(`gmDot${pos}`).textContent = A[seq[pos]].icon; pos++; audio()?.ui('tap');
     if (pos === seq.length) { reached = seq.length; const g = 2 + seq.length; addCoins(g); confetti(16); audio()?.ui('chime'); strikes = 0;
      panel.querySelector('.v3-foot').innerHTML = `<span class="v3-result ok">✅ ${t('g.copy.perfect')} +${g} ${COIN}</span><button class="go" id="gmNext" type="button">${seq.length >= 8 ? t('g.copy.finish') : t('g.copy.longer') + ' ▶'}</button>`;
      panel.querySelectorAll('[data-k]').forEach(x => x.disabled = true);
      $('gmNext').onclick = () => { if (seq.length >= 8) return end(); const more = shuffle(pool.filter(k => !seq.includes(k)))[0]; if (!more) return end(); seq = [...seq, more]; watch(); }; }
    } else { strikes++; audio()?.ui('fav');
     if (strikes >= 2) return end();
     $('gmMsg').textContent = t('game.copy.retry'); later(watch, 900); }
   });
  };
  const end = () => finish('copy', TC, reached, `${reached}<small> ${t('g.copy.actions')}</small>`, reached ? 4 + reached : 0, () => copyGame(level));
  watch();
 }
 register({id: 'copy', available: () => playable.length >= 8, icon: '🔁', title: t('g.copy.title'), desc: t('g.copy.desc'), start: copyMenu});

 /* ================= 3. MEMORY MATCH ================= */
 const themes = {mixed: ['🎲 ' + t('g.mem.mixed'), null], feelings: ['💛 ' + t('chip.feelings'), 'feelings'], animals: ['🐾 ' + t('chip.animals'), 'animals'], babies: ['👶 ' + t('chip.babies'), 'babies']};
 const themeSource = theme => theme === 'mixed' ? playable : ((V.groups || {})[theme] || '').split(' ').filter(k => A[k] && playable.includes(k));
 function memoryMenu() {
  levelPicker(TM, t('g.mem.sub'), LV(t('g.mem.cards', {n: 6}), t('g.mem.cards', {n: 12}), t('g.mem.cards', {n: 16})), lvl => {
   const need = Math.min(lvl === 'easy' ? 3 : lvl === 'normal' ? 6 : 8, playable.length); // themes without enough actions that are on are left out
   panel.innerHTML = head(TM, t('g.mem.theme')) + `<div class="v3-levels">${Object.entries(themes).filter(([k]) => themeSource(k).length >= need).map(([k, [name]]) => `<button class="v3-level" data-theme="${k}" type="button"><strong>${name}</strong></button>`).join('')}</div>`; wire();
   panel.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => memory(lvl, b.dataset.theme));
  }, 'memory');
 }
 function memory(level, theme) {
  const source = themeSource(theme), pairs = Math.min(level === 'easy' ? 3 : level === 'normal' ? 6 : 8, source.length);
  const keys = shuffle(source).slice(0, pairs), deck = shuffle([...keys, ...keys].map((k, idx) => ({k, id: idx})));
  let open = [], moves = 0, matched = 0, lock = false;
  const cols = deck.length <= 6 ? 3 : 4;
  panel.innerHTML = head(TM, `${themes[theme][0]} · ${t('g.mem.moves')} <b id="gmMv">0</b>`) + `<div class="v3-mem" style="--cols:${cols}">${deck.map(c => `<button class="v3-mcard" type="button" data-i="${c.id}" aria-label="${t('g.mem.hidden')}"><span class="back">?</span><span class="face">${A[c.k].icon}<small>${W(c.k)}</small></span></button>`).join('')}</div>`; wire();
  const cards = [...panel.querySelectorAll('.v3-mcard')];
  cards.forEach((b, idx) => b.onclick = () => {
   if (lock || b.classList.contains('up') || b.classList.contains('done')) return;
   b.classList.add('up'); open.push(idx); audio()?.ui('tap');
   if (open.length === 2) {
    moves++; $('gmMv').textContent = moves; lock = true;
    const [a, c] = open;
    if (deck[a].k === deck[c].k) { [a, c].forEach(n => { cards[n].classList.add('done'); cards[n].classList.remove('up'); }); matched++; open = []; lock = false; basePlay(deck[a].k); audio()?.ui('fav');
     if (matched === pairs) later(() => { const stars = moves <= pairs * 1.5 ? 3 : moves <= pairs * 2.3 ? 2 : 1; finish('memory', TM, moves, `${'⭐'.repeat(stars)}<small> ${t('g.mem.movesn', {n: moves})}</small>`, pairs * 2 + stars * 3, () => memory(level, theme), (a2, b2) => a2 < b2); }, 1400); }
    else later(() => { [a, c].forEach(n => cards[n].classList.remove('up')); open = []; lock = false; }, 900);
   }
  });
 }
 register({id: 'memory', icon: '🧠', title: t('g.mem.title'), desc: t('g.mem.desc'), start: memoryMenu});

 /* ================= 4. DRESS POGG LIKE… ================= */
 const looks = [
  {n: 'pirate', i: '🏴‍☠️', need: {hat: 'pirate', neck: 'bandana'}}, {n: 'cowboy', i: '🤠', need: {hat: 'cowboy', neck: 'bandana'}}, {n: 'chef', i: '👨‍🍳', need: {hat: 'chef', neck: 'tie'}},
  {n: 'hero', i: '🦸', need: {hat: 'helmet', glasses: 'shades', neck: 'cape'}}, {n: 'graduate', i: '🎓', need: {hat: 'grad', glasses: 'round', neck: 'tie'}}, {n: 'rock', i: '🎸', need: {hat: 'phones', glasses: 'shades', neck: 'chain'}},
  {n: 'royal', i: '👑', need: {hat: 'crown', neck: 'chain'}}, {n: 'santa', i: '🎅', need: {hat: 'santa'}}, {n: 'fairy', i: '🌸', need: {hat: 'flowers', glasses: 'heart'}},
  {n: 'ninja', i: '🥷', need: {hat: 'ninja'}}, {n: 'bunny', i: '🐰', need: {hat: 'bunny'}}, {n: 'party', i: '🥳', need: {hat: 'party', glasses: 'star'}}, {n: 'wizard', i: '🧙', need: {hat: 'wizard', neck: 'medal'}}
 ];
 function dressMenu() {
  levelPicker(TD, t('g.dress.sub'), LV(t('g.dress.e'), t('g.dress.n'), t('g.dress.h')), dressGame, 'dress');
 }
 function dressGame(level) {
  const count = l => Object.keys(l.need).length, ok = l => level === 'easy' ? count(l) <= 2 : level === 'normal' ? count(l) >= 2 : count(l) === 3;
  const rounds = shuffle(looks.filter(ok)).slice(0, 5); let i = 0, solved = 0, tries = 0, sel = {}, tab = 'hat';
  const draw = () => {
   const L = rounds[i], req = Object.entries(L.need).map(([s, id]) => t(`item.${s}.${id}`));
   panel.innerHTML = head(TD, t('g.dress.look', {i: i + 1, n: rounds.length})) + `<p class="v3-q">${L.i} ${t('g.dress.ask', {who: t('look.' + L.n), items: new Intl.ListFormat(window.PoggI18n.lang, {style: 'long', type: 'conjunction'}).format(req)})}</p>
    <div class="v3-fchips">${Object.keys(art).map(s => `<button type="button" class="v3-fchip" data-tab="${s}" aria-pressed="${tab === s}">${slotLabel[s]}</button>`).join('')}</div>
    <div class="v3-picker v3-tray">${Object.entries(art[tab]).map(([id, [, icon]]) => { const name = t(`item.${tab}.${id}`); return `<button type="button" data-id="${id}" class="${sel[tab] === id ? 'sel' : ''}" title="${name}">${icon}<small>${name}</small></button>`; }).join('')}</div>
    <div class="v3-foot"><button class="v3-ghost" id="gmClr" type="button">${t('store.clear')}</button><span id="gmMsg" role="status"></span><button class="go" id="gmChk" type="button">✔ ${t('g.dress.done')}</button></div>`; wire();
   panel.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
   panel.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { sel[tab] = sel[tab] === b.dataset.id ? undefined : b.dataset.id; X.setTemp({...sel}); draw(); });
   $('gmClr').onclick = () => { sel = {}; X.setTemp({}); draw(); };
   $('gmChk').onclick = () => {
    const missing = Object.entries(L.need).filter(([s, id]) => sel[s] !== id);
    if (!missing.length) { solved++; const g = 4 + count(L) * 2 - Math.min(tries, 2); addCoins(Math.max(2, g)); confetti(30); audio()?.ui('chime'); tries = 0;
     $('gmMsg').innerHTML = `<span class="v3-result ok">✅ ${t('g.dress.great')} +${Math.max(2, g)} ${COIN}</span>`; $('gmChk').outerHTML = `<button class="go" id="gmNx" type="button">${i + 1 >= rounds.length ? t('guess.results') : t('g.dress.next') + ' ▶'}</button>`;
     $('gmNx').onclick = () => { if (i + 1 >= rounds.length) return finish('dress', TD, solved, `${solved}<small>/${rounds.length}</small>`, solved >= 4 ? 10 : 0, () => dressGame(level)); i++; sel = {}; X.setTemp({}); tab = 'hat'; draw(); }; }
    else { tries++; audio()?.ui('fav'); const [s] = missing[0]; $('gmMsg').textContent = tries >= 2 ? t('g.dress.hint', {slot: t('slot.' + s)}) : t('g.dress.retry'); }
   };
  };
  sel = {}; X.setTemp({}); draw();
 }
 register({id: 'dress', icon: '🎩', title: t('g.dress.title'), desc: t('g.dress.desc'), start: dressMenu});

 /* ================= 5. MY DAY ================= */
 const allDays = [
  {id: 'morning', icon: '🌅', name: t('day.morning'), steps: ['yawn', 'brush', 'eat', 'drive', 'bell']},
  {id: 'bedtime', icon: '🌙', name: t('day.bedtime'), steps: ['bath', 'brush', 'read', 'yawn', 'sleep']},
  {id: 'baby', icon: '👶', name: t('day.baby'), steps: ['stroller', 'bottle', 'baby', 'babysleep']},
  {id: 'party', icon: '🎉', name: t('day.party'), steps: ['wave', 'party', 'dance', 'eat', 'yawn']}
 ];
 const getDays = () => allDays.filter(d => d.steps.every(k => playable.includes(k))); // routines whose actions are all in the current set
 function dayMenu() {
  stop();
  panel.innerHTML = head(TY, t('g.day.sub')) + `<div class="v3-levels">${getDays().map(d => `<button class="v3-level" data-d="${d.id}" type="button"><strong>${d.icon} ${d.name}</strong><small>${t('g.day.steps', {n: d.steps.length})}</small></button>`).join('')}</div>`; wire();
  panel.querySelectorAll('[data-d]').forEach(b => b.onclick = () => dayGame(getDays().find(d => d.id === b.dataset.d)));
 }
 function dayGame(d) {
  let pos = 0; const items = shuffle(d.steps);
  panel.innerHTML = head(`${d.icon} ${d.name}`, t('g.day.q')) + `<div class="v3-slots">${d.steps.map((_, k) => `<div class="v3-slot2" id="gmS${k}"><em>${k + 1}</em></div>`).join('')}</div><div class="v3-picker v3-tray v3-steps">${items.map(k => `<button type="button" data-k="${k}">${A[k].icon}<small>${W(k)}</small></button>`).join('')}</div><div class="v3-foot"><span id="gmMsg" role="status"></span><button class="v3-ghost" id="gmRs" type="button">↺ ${t('g.day.restart')}</button></div>`; wire();
  $('gmRs').onclick = () => dayGame(d);
  panel.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
   if (b.dataset.k === d.steps[pos]) {
    const slot = $(`gmS${pos}`); slot.classList.add('on'); slot.innerHTML = `<em>${pos + 1}</em>${A[b.dataset.k].icon}<small>${W(b.dataset.k)}</small>`; b.disabled = true; b.classList.add('used'); basePlay(b.dataset.k); pos++; $('gmMsg').textContent = '';
    if (pos === d.steps.length) { addCoins(6); confetti(40); audio()?.ui('win'); X.record('day', 1); 
     const list = getDays(), nextDay = list[(list.indexOf(d) + 1) % list.length] || d;
     panel.querySelector('.v3-foot').innerHTML = `<span id="gmMsg"><span class="v3-result ok">✅ ${t('g.day.well')} +6 ${COIN}</span></span><button class="go" id="gmNextDay" type="button">${t('g.day.next', {icon: nextDay.icon, name: nextDay.name})} ▶</button><button class="v3-ghost" id="gmAllDays" type="button">${t('g.day.all')}</button><button class="v3-ghost" id="gmRs" type="button">↺ ${t('g.day.again')}</button>`;
     $('gmNextDay').onclick = () => dayGame(nextDay); $('gmAllDays').onclick = dayMenu; $('gmRs').onclick = () => dayGame(d); }
   } else { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500); $('gmMsg').textContent = t('g.day.oops'); audio()?.ui('fav'); }
  });
 }
 register({id: 'day', available: () => getDays().length > 0, icon: '🗓️', title: t('g.day.title'), desc: t('g.day.desc'), start: dayMenu});

 /* ================= 6. SPELL IT ================= */
 function spellMenu() {
  levelPicker(TS, t('g.spell.sub'), LV(t('g.spell.e'), t('g.spell.n'), t('g.spell.h')), spellGame, 'spell');
 }
 function spellGame(level) {
  // The word to spell is the current language's word without accents (so a normal keyboard works); the reveal shows the accented spelling.
  const goalOf = k => window.PoggI18n.normalize(W(k));
  let words = playable.filter(k => { const n = goalOf(k).length; return level === 'easy' ? n >= 3 && n <= 5 : level === 'normal' ? n >= 4 && n <= 7 : n >= 6; });
  // a small set (Classic) may have fewer than 6 words at a level: top up with the nearest-length ones
  if (words.length < 6) { const target = level === 'easy' ? 4 : level === 'normal' ? 5 : 8; words = [...words, ...playable.filter(k => !words.includes(k)).sort((a, b) => Math.abs(goalOf(a).length - target) - Math.abs(goalOf(b).length - target))]; }
  const rounds = shuffle(words).slice(0, 6); let i = 0, score = 0, hints = 0;
  const ask = () => {
   const key = rounds[i], goal = goalOf(key); document.body.classList.add('guessing'); basePlay(key);
   const tiles = shuffle(goal.split('').map((ch, idx) => ({ch, idx}))); let put = [];
   const draw = () => {
    panel.innerHTML = head(TS, `${t('g.spell.word', {i: i + 1, n: 6})} · ${t('guess.score', {n: score})}`) + `<p class="v3-q">${t('g.spell.q')} <small>${t('g.spell.kb')}</small></p>
     <div class="v3-letters">${goal.split('').map((_, k) => `<span class="v3-lslot${put[k] ? ' on' : ''}">${put[k] ? put[k].ch.toUpperCase() : ''}</span>`).join('')}</div>
     <div class="v3-tiles">${tiles.map(t => `<button type="button" class="v3-tile" data-t="${t.idx}" ${put.some(p => p.idx === t.idx) ? 'disabled' : ''}>${t.ch.toUpperCase()}</button>`).join('')}</div>
     <div class="v3-foot"><button class="v3-ghost" id="gmBk" type="button">⌫ ${t('g.spell.back')}</button><button class="v3-ghost" id="gmHt" type="button">💡 ${t('g.spell.hint')}</button><button class="v3-ghost" id="gmWa" type="button">↻ ${t('feel.watch')}</button><span id="gmMsg" role="status"></span></div>`; wire();
    panel.querySelectorAll('[data-t]').forEach(b => b.onclick = () => place(+b.dataset.t));
    $('gmBk').onclick = () => { put.pop(); draw(); };
    $('gmHt').onclick = () => { const need = goal[put.length]; const tile = tiles.find(x => x.ch === need && !put.some(p => p.idx === x.idx)); if (tile) { hints++; place(tile.idx); } };
    $('gmWa').onclick = () => basePlay(key);
   };
   const place = idx => {
    const tile = tiles.find(x => x.idx === idx); if (!tile || put.some(p => p.idx === idx) || put.length >= goal.length) return;
    put.push(tile); draw();
    if (put.length === goal.length) {
     if (put.map(p => p.ch).join('') === goal) { document.body.classList.remove('guessing'); const g = Math.max(2, 5 - hints); score++; addCoins(g); confetti(26); audio()?.ui('chime');
      panel.querySelector('.v3-foot').innerHTML = `<span class="v3-result ok">✅ ${A[key].icon} ${names(key)}! +${g} ${COIN}</span><button class="go" id="gmNx" type="button">${i >= 5 ? t('guess.results') : t('guess.next') + ' ▶'}</button>`; hints = 0;
      panel.querySelectorAll('.v3-tile').forEach(x => x.disabled = true); if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
      $('gmNx').onclick = () => { if (i >= 5) return finish('spell', TS, score, `${score}<small>/6</small>`, score >= 5 ? 10 : 0, () => spellGame(level)); i++; ask(); }; }
     else { audio()?.ui('fav'); $('gmMsg').textContent = t('g.spell.retry'); later(() => { put = []; draw(); }, 900); }
    }
   };
   if (keyHandler) document.removeEventListener('keydown', keyHandler);
   keyHandler = e => {
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'Backspace') { put.pop(); draw(); return; }
    if (/^[a-z]$/i.test(e.key)) { const tile = tiles.find(x => x.ch === e.key.toLowerCase() && !put.some(p => p.idx === x.idx)); if (tile) place(tile.idx); }
   };
   document.addEventListener('keydown', keyHandler);
   draw();
  };
  ask();
 }
 register({id: 'spell', icon: '🔤', title: t('g.spell.title'), desc: t('g.spell.desc'), start: spellMenu});

 // arcade.js (V4) reuses the helpers; onStop adds its own cleanup (loops, listeners)
 window.PoggGames = {list, stop, register, onStop: f => hooks.push(f), head, wire, levelPicker, finish, LV};
})();
