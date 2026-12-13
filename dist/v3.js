/* Pogg V3: Guess the Move, Wardrobe (unlockable outfits), movies and player profiles.
   Builds on window.PoggV2 (from v2.js) and window.PoggProfiles (from profiles.js). */
(() => {
  const V = window.PoggV2, P = window.PoggProfiles;
  if (!V || !P) return;
  const $ = id => document.getElementById(id);
  const {actions: A, playable, groups, catOf, resolve, basePlay, confetti, say, tried, audio, store, el} = V;
  const W = k => window.PoggI18n.word(k);
  const t = (key, vars) => window.PoggI18n.t(key, vars);
  const scene = document.querySelector('.scene');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dur = id => (window.PoggScenes?.durations[id] || 3200) + 450;
  const emit = (n, d) => document.dispatchEvent(new CustomEvent(n, {detail: d}));
  const shuffle = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  document.body.classList.add('v3');

  /* ================= coins ================= */
  // A drawn gold coin (the emoji renders as a dull grey disc on some systems).
  const COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#f2b83c" stroke="#c98a14" stroke-width="1.5"/><circle cx="12" cy="12" r="7.6" fill="#ffd96a" stroke="#e0a028" stroke-width="1"/><path d="M12 7l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 15.2l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#c98a14"/></svg>';
  let coins = store.get('pogg-v2-coins', null);
  if (coins === null) { coins = 30; store.set('pogg-v2-coins', coins); }
  const coinPill = el('button', 'v3-coins', ''); coinPill.type = 'button'; coinPill.title = t('coins.tip');
  coinPill.onclick = () => coinsInfo();
  function addCoins(n, why) {
    coins = Math.max(0, coins + n); store.set('pogg-v2-coins', coins); paintCoins();
    if (n > 0 && why) say(t('coins.plus', {n, why}));
  }
  function paintCoins() { coinPill.innerHTML = `${COIN}<b>${coins}</b><small>${t('coins.word')}</small>`; coinPill.setAttribute('aria-label', t('coins.aria', {n: coins})); }
  document.addEventListener('pogg:sticker', () => addCoins(5, t('coins.why.sticker')));
  document.addEventListener('pogg:daily', () => addCoins(20, t('coins.why.daily')));
  document.addEventListener('pogg:page', () => addCoins(15, t('coins.why.page')));

  /* ================= panels / tabs ================= */
  const modes = document.querySelector('.modes');
  const guessTab = el('button', '', `🎮 <span>${t('ui.games')}</span>`); guessTab.id = 'guessTab'; guessTab.setAttribute('aria-pressed', 'false');
  const movieTab = el('button', '', `🎬 <span>${t('ui.movie')}</span>`); movieTab.id = 'movieTab'; movieTab.setAttribute('aria-pressed', 'false');
  modes.append(guessTab, movieTab);
  const controls = document.querySelector('.controls');
  const guessPanel = el('div', 'v3-panel'); guessPanel.id = 'guess'; guessPanel.hidden = true;
  const moviePanel = el('div', 'v3-panel'); moviePanel.id = 'movie'; moviePanel.hidden = true;
  controls.append(guessPanel, moviePanel);
  let current = 'picture';
  function showPanel(name) {
    if (current === 'guess' && name !== 'guess') leaveGuess();
    if (current === 'movie' && name !== 'movie') stopMovie();
    current = name;
    $('spelling').hidden = name !== 'spelling';
    $('pictures').hidden = name !== 'picture';
    guessPanel.hidden = name !== 'guess'; moviePanel.hidden = name !== 'movie';
    $('spellingTab').setAttribute('aria-pressed', String(name === 'spelling'));
    $('pictureTab').setAttribute('aria-pressed', String(name === 'picture'));
    guessTab.setAttribute('aria-pressed', String(name === 'guess'));
    movieTab.setAttribute('aria-pressed', String(name === 'movie'));
  }
  $('spellingTab').addEventListener('click', () => showPanel('spelling'));
  $('pictureTab').addEventListener('click', () => showPanel('picture'));
  guessTab.onclick = () => { showPanel('guess'); gamesHub(); };
  movieTab.onclick = () => { showPanel('movie'); movieRender(); };

  /* ================= FEELINGS (a card inside the picture and spelling tabs) ================= */
  // Plain, calm language: what the feeling looks like on my face and body, and things that can help.
  const FEEL_ICONS = {happy: '😊', sad: '😢', cry: '😭', angry: '😠', scared: '😨', surprised: '😲', excited: '🤩', proud: '🥹', shy: '😳', worried: '😟', calm: '😌', frustrated: '😤', love: '🥰', silly: '🤪', breathe: '🌬️'};
  // [icon, name, what it feels like in the body, three things that can help], in the current language
  const FEEL = Object.fromEntries(Object.entries(FEEL_ICONS).map(([k, icon]) => [k, [icon, t(`feel.${k}.name`), t(`feel.${k}.body`), [1, 2, 3].map(n => t(`feel.${k}.tip${n}`))]]));
  const feelWrap = el('div', 'v3-feelwrap'); feelWrap.hidden = true; feelWrap.setAttribute('aria-live', 'polite');
  controls.prepend(feelWrap);
  const dayKey = d => d.toISOString().slice(0, 10);
  let feelPick = null, feelSmall = !!store.get('pogg-v2-feelsmall', false);
  function feelRender() {
    const info = FEEL[feelPick];
    if (!info) { feelWrap.hidden = true; return; }
    const log = store.get('pogg-v2-feelings', []);
    const week = Array.from({length: 7}, (_, i) => { const d = new Date(Date.now() - (6 - i) * 864e5), k = dayKey(d), hit = [...log].reverse().find(x => x.d === k); return {label: d.toLocaleDateString(window.PoggI18n.lang, {weekday: 'short'}), emo: hit ? FEEL[hit.e]?.[0] || '·' : '·', title: hit ? FEEL[hit.e]?.[1] : t('feel.nocheck')}; });
    feelWrap.hidden = false;
    feelWrap.innerHTML = `<div class="v3-feelcard${feelSmall ? ' small' : ''}"><div class="big">${info[0]}</div><div class="txt"><h3>${info[1]}</h3><p class="body"><b>${t('feel.inbody')}</b> ${info[2]}</p><p><b>${t('feel.ican')}</b></p><ul>${info[3].map(t => `<li>${t}</li>`).join('')}</ul>
      <div class="v3-bar"><button class="v3-ghost" id="fAgain" type="button">▶ ${t('feel.watch')}</button>${feelPick === 'breathe' ? '' : `<button class="go" id="fToday" type="button">✔ ${t('feel.today')}</button>`}</div>
      <div class="v3-week" aria-label="${t('feel.week')}">${week.map(w => `<span title="${w.title}"><i>${w.emo}</i><small>${w.label}</small></span>`).join('')}<button class="v3-ghost" id="fCopy" type="button">📋 ${t('feel.copy')}</button></div></div>
      <button class="v3-fx v3-ft" id="fToggle" type="button" aria-label="${feelSmall ? t('feel.more') : t('feel.less')}" title="${feelSmall ? t('feel.more') : t('feel.less')}">${feelSmall ? '▾' : '▴'}</button><button class="v3-fx" id="fClose" type="button" aria-label="${t('ui.close')}">×</button></div>`;
    $('fAgain').onclick = () => basePlay(feelPick);
    $('fClose').onclick = () => { feelWrap.hidden = true; feelPick = null; };
    $('fToggle').onclick = () => { feelSmall = !feelSmall; store.set('pogg-v2-feelsmall', feelSmall); feelRender(); };
    $('fToday')?.addEventListener('click', () => {
      log.push({d: dayKey(new Date()), e: feelPick}); store.set('pogg-v2-feelings', log.slice(-120)); audio()?.ui('chime'); say(`💛 ${t('feel.saved', {name: info[1]})}`); feelRender();
    });
    $('fCopy').onclick = async () => {
      const text = `${t('feel.summary', {name: P.display(P.active)})}\n` + week.map(w => `${w.label}: ${w.title}`).join('\n');
      try { await navigator.clipboard.writeText(text); say(`📋 ${t('feel.copied')}`); } catch { prompt(t('feel.copythis'), text); }
    };
  }
  // Show the card whenever a feeling is played (from a picture, typing, or the Feelings chip); hide it for other actions.
  new MutationObserver(() => {
    const k = scene.dataset.action;
    if (!k) return;
    if (document.body.classList.contains('guessing') || document.body.classList.contains('movie-play')) { feelWrap.hidden = true; return; }
    if (FEEL[k]) { feelPick = k; feelRender(); } else { feelWrap.hidden = true; feelPick = null; }
  }).observe(scene, {attributes: true, attributeFilter: ['data-action']});

  document.querySelector('.v2-tip')?.insertAdjacentHTML('beforeend', t('tip.feelings', {a: W('sad').toUpperCase(), b: W('angry').toUpperCase(), c: W('calm').toUpperCase()}));

  /* ================= 1. GUESS THE MOVE ================= */
  const G = {level: 'easy', round: [], i: 0, score: 0, streak: 0, best: 0, answered: false, tries: 0, gained: 0};
  const levels = {easy: [`🌱 ${t('level.easy')}`, 3, t('level.easy.desc')], normal: [`⚡ ${t('level.normal')}`, 4, t('level.normal.desc')], hard: [`🔥 ${t('level.hard')}`, 0, t('level.hard.desc')]};
  function leaveGuess() { document.body.classList.remove('guessing'); G.round = []; window.PoggGames?.stop?.(); }
  /* ---------- Games hub: every game is a card; games.js registers the rest ---------- */
  function gamesHub() {
    leaveGuess();
    const stats = store.get('pogg-v2-games', {});
    const list = [{id: 'guess', icon: '🎯', title: t('guess.title'), desc: t('guess.desc'), start: guessHome}, ...(window.PoggGames?.list || [])].filter(g => !g.available || g.available());
    guessPanel.innerHTML = `<div class="v3-head"><b>🎮 ${t('ui.games')}</b><span>${t('games.sub')}</span></div>
      <div class="v3-hub">${list.map(g => `<button class="v3-gcard" type="button" data-g="${g.id}"><i aria-hidden="true">${g.icon}</i><b>${g.title}</b><small>${g.desc}</small><em>${g.id === 'guess' ? t('hub.classic') : stats[g.id]?.plays ? t('hub.best', {n: stats[g.id].best}) : `✦ ${t('ui.new')}`}</em></button>`).join('')}</div>`;
    guessPanel.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = list.find(x => x.id === b.dataset.g); g.start(); });
  }
  function guessHome() {
    leaveGuess();
    const best = store.get('pogg-v2-guess', {});
    guessPanel.innerHTML = `<div class="v3-head"><button class="v3-ghost v3-back" id="gBack" type="button">← ${t('ui.allgames')}</button><b>🎯 ${t('guess.title')}</b><span>${t('guess.sub')}</span></div>
      <div class="v3-levels">${Object.entries(levels).map(([k, [name, , desc]]) => `<button class="v3-level" data-level="${k}" type="button"><strong>${name}</strong><small>${desc}</small><em>${best[k] != null ? t('guess.best', {n: best[k]}) : t('guess.notplayed')}</em></button>`).join('')}</div>`;
    guessPanel.querySelectorAll('.v3-level').forEach(b => b.onclick = () => startGuess(b.dataset.level));
    $('gBack').onclick = gamesHub;
  }
  function startGuess(level) {
    Object.assign(G, {level, round: shuffle(playable).slice(0, 10), i: 0, score: 0, streak: 0, answered: false, tries: 0, gained: 0});
    ask();
  }
  function choicesFor(key, n) {
    const same = shuffle(playable.filter(k => k !== key && catOf[k] === catOf[key]));
    const rest = shuffle(playable.filter(k => k !== key && catOf[k] !== catOf[key]));
    return shuffle([key, ...[...same.slice(0, Math.ceil((n - 1) / 2)), ...rest].slice(0, n - 1)]);
  }
  function ask() {
    const key = G.round[G.i];
    G.answered = false; G.tries = 0;
    document.body.classList.add('guessing');
    basePlay(key);
    const n = levels[G.level][1];
    const head = `<div class="v3-head"><b>${t('guess.round', {i: G.i + 1, n: G.round.length})}</b><span>${t('guess.score', {n: G.score})} · 🔥 ${G.streak} · ${levels[G.level][0]}</span></div><p class="v3-q">${t('guess.q')}</p>`;
    const again = `<button class="v3-ghost" id="gAgain" type="button">↻ ${t('feel.watch')}</button>`;
    if (n) {
      guessPanel.innerHTML = head + `<div class="v3-choices">${choicesFor(key, n).map(k => `<button class="v3-choice" data-k="${k}" type="button">${W(k).toUpperCase()}</button>`).join('')}</div><div class="v3-foot">${again}<span id="gMsg" role="status"></span></div>`;
      guessPanel.querySelectorAll('.v3-choice').forEach(b => b.onclick = () => answer(b.dataset.k, b));
    } else {
      guessPanel.innerHTML = head + `<form class="v3-type" id="gForm"><input id="gInput" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${t('guess.placeholder')}" maxlength="20"><button class="go" type="submit">${t('guess.btn')}</button></form><div class="v3-foot">${again}<span id="gMsg" role="status"></span></div>`;
      $('gForm').onsubmit = e => { e.preventDefault(); const typed = $('gInput').value; $('gInput').value = ''; answer(resolve(typed) || typed.trim().toLowerCase(), null, typed); };
      setTimeout(() => $('gInput')?.focus(), 50);
    }
    $('gAgain').onclick = () => { if (!G.answered) basePlay(key); };
  }
  function answer(pick, button) {
    if (G.answered) return;
    const key = G.round[G.i], ok = pick === key, msg = $('gMsg');
    if (!ok && levels[G.level][1] === 0 && G.tries === 0) {
      G.tries = 1; msg.textContent = t('guess.hint', {l: W(key)[0].toUpperCase(), n: W(key).length}); audio()?.ui('chip'); return;
    }
    G.answered = true;
    const gain = ok ? (G.tries ? 3 : 5) + Math.min(G.streak, 5) + (levels[G.level][1] === 0 ? 3 : 0) : 0;
    if (ok) { G.score++; G.streak++; G.gained += gain; addCoins(gain); confetti(18); audio()?.ui('chime'); }
    else { G.streak = 0; audio()?.ui('fav'); }
    document.body.classList.remove('guessing');
    guessPanel.querySelectorAll('.v3-choice').forEach(b => { b.disabled = true; if (b.dataset.k === key) b.classList.add('right'); else if (b === button) b.classList.add('wrong'); });
    const last = G.i === G.round.length - 1; // fewer than 10 rounds when few actions are on
    guessPanel.querySelector('.v3-foot').innerHTML = `<span class="v3-result ${ok ? 'ok' : 'no'}">${ok ? `✅ ${t('guess.yes')} ${A[key].icon} ${W(key).toUpperCase()} (+${gain} ${COIN})` : `❌ ${t('guess.was')} ${A[key].icon} ${W(key).toUpperCase()}`}</span><button class="go" id="gNext" type="button">${last ? t('guess.results') : t('guess.next') + ' ▶'}</button>`;
    $('gNext').onclick = () => last ? finishGuess() : (G.i++, ask());
    $('gNext').focus();
  }
  function finishGuess() {
    const best = store.get('pogg-v2-guess', {});
    const isBest = best[G.level] == null || G.score > best[G.level];
    if (isBest) { best[G.level] = G.score; store.set('pogg-v2-guess', best); }
    const bonus = G.score >= 8 ? 15 : G.score >= 5 ? 5 : 0;
    if (bonus) addCoins(bonus);
    confetti(G.score >= 8 ? 90 : 30); audio()?.ui(G.score >= 5 ? 'win' : 'chime');
    const medal = G.score === 10 ? `🏆 ${t('guess.perfect')}` : G.score >= 8 ? `🌟 ${t('guess.amazing')}` : G.score >= 5 ? `👍 ${t('guess.nice')}` : `💪 ${t('guess.keep')}`;
    guessPanel.innerHTML = `<div class="v3-head"><b>${medal}</b><span>${levels[G.level][0]}</span></div><div class="v3-final"><div class="big">${G.score}<small>/${G.round.length}</small></div><p>${COIN} ${t('guess.earned', {n: G.gained + bonus})}${bonus ? ' ' + t('guess.bonus', {n: bonus}) : ''}${isBest ? `<br>🎉 ${t('guess.newbest')}` : ''}</p></div><div class="v3-foot"><button class="go" id="gAgainBtn" type="button">${t('guess.again')}</button><button class="v3-ghost" id="gHome" type="button">${t('guess.level')}</button><button class="v3-ghost" id="gAll" type="button">← ${t('ui.allgames')}</button></div>`;
    $('gAgainBtn').onclick = () => startGuess(G.level); $('gHome').onclick = guessHome; $('gAll').onclick = gamesHub;
  }

  // The Classic / All switch changed: refresh whatever list is showing (an unfinished game or movie list restarts cleanly).
  document.addEventListener('pogg:scope', () => { if (current === 'guess') gamesHub(); else if (current === 'movie') movieRender(); });

  /* ================= 2. WARDROBE ================= */
  const art = {
    hat: {
      cap: ['', '🧢', 20, '<path d="M63 60Q66 12 118 12Q170 12 173 60Q118 48 63 60Z" fill="#e5614f" stroke="#a63a3a" stroke-width="2.5"/><path d="M150 52Q196 50 208 66Q170 72 146 62Z" fill="#c4443a" stroke="#a63a3a" stroke-width="2.5"/><circle cx="118" cy="12" r="5" fill="#a63a3a"/>'],
      party: ['', '🥳', 15, '<path d="M88 46 118 -34 148 46Z" fill="#ff7bb0" stroke="#d94f84" stroke-width="2.5" stroke-linejoin="round"/><path d="M98 22l40 8M104 4l28 6" stroke="#fff" stroke-width="4"/><circle cx="118" cy="-36" r="8" fill="#ffd35c"/>'],
      helmet: ['', '⛑️', 30, '<path d="M58 72Q56 8 118 8Q180 8 178 72Q118 58 58 72Z" fill="#4f86c6" stroke="#2f5f96" stroke-width="2.5"/><path d="M112 8h12v58h-12z" fill="#e8c35a"/>'],
      tophat: ['', '🎩', 35, '<path d="M64 38Q118 52 172 38L160 28H76Z" fill="#2e3340"/><path d="M80 30 84 -26Q118 -34 152 -26L156 30Z" fill="#3b4150" stroke="#2e3340" stroke-width="2"/><path d="M82 8Q118 16 154 8V-2Q118 6 82 -2Z" fill="#e5614f"/>'],
      wizard: ['', '🧙', 40, '<path d="M64 50Q118 36 172 50L142 -10Q132 -44 126 -62Q120 -40 98 -10Z" fill="#6a4fc4" stroke="#43329a" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 52Q118 66 176 52Q118 40 60 52Z" fill="#5a40b0" stroke="#43329a" stroke-width="2.5"/><path d="M118 8l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffe27a"/>'],
      chef: ['', '👨‍🍳', 25, '<path d="M70 44Q64 20 86 18Q90 -4 118 -2Q146 -4 150 18Q172 20 166 44Q118 56 70 44Z" fill="#fff" stroke="#d9d4c8" stroke-width="2.5" stroke-linejoin="round"/><path d="M76 40Q118 52 160 40V50Q118 62 76 50Z" fill="#f1ede3" stroke="#d9d4c8" stroke-width="2"/>'],
      pirate: ['', '🏴‍☠️', 45, '<path d="M52 56Q64 6 118 2Q172 6 184 56Q118 42 52 56Z" fill="#2e3340" stroke="#1d2029" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 52Q118 66 176 52Q118 46 60 52Z" fill="#454b5e"/><circle cx="118" cy="26" r="9" fill="#f4efe4"/><circle cx="114" cy="24" r="2" fill="#2e3340"/><circle cx="122" cy="24" r="2" fill="#2e3340"/><path d="M110 40L126 30M126 40L110 30" stroke="#f4efe4" stroke-width="3" stroke-linecap="round"/>'],
      cowboy: ['', '🤠', 40, '<path d="M40 54Q118 76 196 54Q172 44 152 44L148 16Q118 4 88 16L84 44Q64 44 40 54Z" fill="#b9854f" stroke="#7d5530" stroke-width="2.5" stroke-linejoin="round"/><path d="M85 40Q118 50 151 40V32Q118 42 85 32Z" fill="#6e4326"/>'],
      ninja: ['', '🥷', 25, '<path d="M56 52Q118 38 180 52V66Q118 52 56 66Z" fill="#2e3340" stroke="#1d2029" stroke-width="2"/><rect x="98" y="46" width="40" height="18" rx="4" fill="#aeb9bd" stroke="#6f7f84" stroke-width="2"/><path d="M104 55h28" stroke="#6f7f84" stroke-width="3"/><path d="M180 54 208 46M180 62 210 70" stroke="#2e3340" stroke-width="6" stroke-linecap="round"/>'],
      flowers: ['', '🌸', 30, '<path d="M64 52Q118 34 172 52" fill="none" stroke="#5f9a52" stroke-width="5"/>'+[[72,50,'#ff8fb0'],[92,42,'#ffd35c'],[118,38,'#fff'],[144,42,'#b79cff'],[164,50,'#ff8fb0']].map(([x,y,c])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-8" rx="5.5" ry="8" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="4.5" fill="#f2b134"/></g>`).join('')],
      santa: ['', '🎅', 30, '<path d="M62 54Q66 14 116 8Q150 4 174 38L168 54Q118 42 62 54Z" fill="#d9302f" stroke="#a31f1f" stroke-width="2.5" stroke-linejoin="round"/><path d="M56 50Q118 36 178 50V66Q118 52 56 66Z" fill="#fff" stroke="#e1ddd2" stroke-width="2"/><circle cx="176" cy="36" r="10" fill="#fff" stroke="#e1ddd2" stroke-width="2"/>'],
      grad: ['', '🎓', 45, '<path d="M84 36V56Q118 68 152 56V36L118 48Z" fill="#3b4150" stroke="#2e3340" stroke-width="2"/><path d="M54 30 118 8 182 30 118 50Z" fill="#2e3340" stroke="#1d2029" stroke-width="2.5" stroke-linejoin="round"/><path d="M176 31V60" stroke="#f2c230" stroke-width="3"/><circle cx="176" cy="63" r="5" fill="#f2c230"/>'],
      phones: ['', '🎧', 35, '<path d="M60 92Q58 8 118 8Q178 8 176 92" fill="none" stroke="#3a3f55" stroke-width="9" stroke-linecap="round"/><rect x="48" y="78" width="22" height="40" rx="9" fill="#e5614f" stroke="#a63a3a" stroke-width="2.5"/><rect x="166" y="78" width="22" height="40" rx="9" fill="#e5614f" stroke="#a63a3a" stroke-width="2.5"/>'],
      bunny: ['', '🐰', 20, '<path d="M84 52Q70 -22 90 -28Q108 -22 106 52Z" fill="#fffefb" stroke="#d7d2c8" stroke-width="2.5"/><path d="M130 52Q128 -22 146 -28Q166 -22 152 52Z" fill="#fffefb" stroke="#d7d2c8" stroke-width="2.5"/><path d="M92 40Q86 -10 92 -16Q100 -10 98 40Z" fill="#f4b6c2"/><path d="M138 40Q138 -10 146 -16Q152 -10 144 40Z" fill="#f4b6c2"/>'],
      crown: ['', '👑', 60, '<path d="M72 46L78 6 98 28 118 -4 138 28 158 6 164 46Z" fill="#f2c230" stroke="#b9851c" stroke-width="2.5" stroke-linejoin="round"/><circle cx="118" cy="30" r="5" fill="#e5614f"/><circle cx="92" cy="38" r="3.5" fill="#4f86c6"/><circle cx="144" cy="38" r="3.5" fill="#4fb36a"/>']
    },
    glasses: {
      round: ['', '🤓', 15, '<circle cx="92" cy="79" r="25" fill="#ffffff26" stroke="#3b3b3b" stroke-width="4"/><circle cx="144" cy="79" r="25" fill="#ffffff26" stroke="#3b3b3b" stroke-width="4"/><path d="M117 78h2M67 74 56 70M169 74 180 70" stroke="#3b3b3b" stroke-width="4"/>'],
      star: ['', '🤩', 30, '<g transform="translate(92 79)"><path d="M0 -26L7 -9 26 -8 12 4 16 22 0 12-16 22-12 4-26-8-7-9Z" fill="#ffd35c" stroke="#d99a1e" stroke-width="3" stroke-linejoin="round"/></g><g transform="translate(144 79)"><path d="M0 -26L7 -9 26 -8 12 4 16 22 0 12-16 22-12 4-26-8-7-9Z" fill="#ff9db0" stroke="#d9607c" stroke-width="3" stroke-linejoin="round"/></g><path d="M117 78h2M66 74 54 70M170 74 182 70" stroke="#d99a1e" stroke-width="4"/>'],
      heart: ['', '😍', 25, '<g transform="translate(92 79) scale(1.15)"><path d="M0 14C-24 -4 -20 -24 0 -12C20 -24 24 -4 0 14Z" fill="#ff6f86cc" stroke="#c9304c" stroke-width="3" stroke-linejoin="round"/></g><g transform="translate(144 79) scale(1.15)"><path d="M0 14C-24 -4 -20 -24 0 -12C20 -24 24 -4 0 14Z" fill="#ff6f86cc" stroke="#c9304c" stroke-width="3" stroke-linejoin="round"/></g><path d="M112 76h10M66 72 54 68M170 72 182 68" stroke="#c9304c" stroke-width="3.5" stroke-linecap="round"/>'],
      threed: ['', '🕶️', 20, '<rect x="66" y="60" width="50" height="36" rx="7" fill="#ff5a5a77" stroke="#f4efe4" stroke-width="5"/><rect x="120" y="60" width="50" height="36" rx="7" fill="#4a9aff77" stroke="#f4efe4" stroke-width="5"/><path d="M66 70 54 66M170 70 182 66" stroke="#f4efe4" stroke-width="4" stroke-linecap="round"/>'],
      shades: ['', '😎', 25, '<rect x="68" y="62" width="48" height="34" rx="14" fill="#1e2430"/><rect x="120" y="62" width="48" height="34" rx="14" fill="#1e2430"/><path d="M116 74H120M68 70 56 66M168 70 180 66" stroke="#1e2430" stroke-width="5"/><path d="M76 68l14-2M128 68l14-2" stroke="#ffffff77" stroke-width="3" stroke-linecap="round"/>'],
      goggles: ['', '🥽', 35, '<path d="M56 74Q118 60 180 74" stroke="#2a4a7a" stroke-width="9" fill="none"/><circle cx="92" cy="79" r="24" fill="#7fd6e8aa" stroke="#e8a02e" stroke-width="6"/><circle cx="144" cy="79" r="24" fill="#7fd6e8aa" stroke="#e8a02e" stroke-width="6"/>']
    },
    neck: {
      bow: ['', '🎀', 10, '<g transform="translate(117 162)"><path d="M0 0L-26 -14V14Z" fill="#e5614f" stroke="#a63a3a" stroke-width="2"/><path d="M0 0L26 -14V14Z" fill="#e5614f" stroke="#a63a3a" stroke-width="2"/><circle r="6" fill="#c4443a"/></g>'],
      scarf: ['', '🧣', 20, '<path d="M80 150Q117 172 154 150L158 166Q117 188 76 166Z" fill="#4f86c6" stroke="#2f5f96" stroke-width="2"/><path d="M138 168 148 204 164 198 154 164Z" fill="#4f86c6" stroke="#2f5f96" stroke-width="2"/><path d="M96 160l-2 14M112 166l-2 14M128 166l-2 14" stroke="#fff" stroke-width="3"/>'],
      cape: ['', '🦸', 55, '<path d="M98 174Q50 192 30 276Q70 250 104 214Z" fill="#d9534f" stroke="#a63a3a" stroke-width="3"/><path d="M138 174Q186 192 206 276Q166 250 132 214Z" fill="#d9534f" stroke="#a63a3a" stroke-width="3"/><circle cx="117" cy="166" r="6" fill="#f2c230" stroke="#b9851c" stroke-width="2"/>'],
      bandana: ['', '🧣', 15, '<path d="M80 150Q117 166 154 150L117 200Z" fill="#d9534f" stroke="#a63a3a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="104" cy="164" r="2.5" fill="#fff"/><circle cx="130" cy="164" r="2.5" fill="#fff"/><circle cx="117" cy="178" r="2.5" fill="#fff"/><circle cx="112" cy="190" r="2" fill="#fff"/>'],
      chain: ['', '📿', 35, '<path d="M84 150Q117 192 150 150" fill="none" stroke="#f2c230" stroke-width="4" stroke-linecap="round"/><circle cx="117" cy="187" r="9" fill="#f2c230" stroke="#b9851c" stroke-width="2.5"/><path d="M117 181l2 4 5 .5-4 3 1 5-4-2.500-4 2.500 1-5-4-3 5-.5z" fill="#fff3b5"/>'],
      tie: ['', '👔', 25, '<path d="M104 152L130 152 122 166 132 216 117 228 102 216 112 166Z" fill="#4f86c6" stroke="#2f5f96" stroke-width="2.5" stroke-linejoin="round"/><path d="M106 152Q117 160 128 152L122 166 112 166Z" fill="#3f6f9e"/><path d="M108 190H126M110 204H124" stroke="#9fc4de" stroke-width="3"/>'],
      medal: ['', '🥇', 50, '<path d="M102 150 117 190 132 150Z" fill="#e5614f" stroke="#a63a3a" stroke-width="2"/><circle cx="117" cy="202" r="16" fill="#f2c230" stroke="#b9851c" stroke-width="3"/><path d="M117 193l3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1z" fill="#fff3b5"/>']
    }
  };
  const slotName = {hat: `🎩 ${t('slot.hat')}`, glasses: `🕶️ ${t('slot.glasses')}`, neck: `🎀 ${t('slot.neck')}`};
  let owned = new Set(store.get('pogg-v2-owned', []));
  let worn = store.get('pogg-v2-outfit', {});
  let preview = null, temp = null;
  const shownNow = () => temp ? temp : {...worn, ...(preview ? {[preview.slot]: preview.id} : {})};
  // a small copy of the playing friend in the shop dialog, wearing the outfit plus the item being tried on
  function mirror() {
    const C = window.PoggCharacters, c = C?.current || C?.catalog[0];
    if (!c) return '';
    const box = document.createElement('div'); box.innerHTML = C.art(c, 'mir-');
    const q = id => box.querySelector(`[id="mir-${id}"]`), svg = box.querySelector('svg'), on = shownNow(), slot = s => art[s][on[s]]?.[3] || '';
    const hs = q('headScale'), rig = q('headRig');
    if (rig) rig.insertAdjacentHTML('beforeend', `<g${hs ? ` transform="${hs.getAttribute('transform')}"` : ''}>${slot('hat')}</g>`);
    (q('faceTurn') || rig)?.insertAdjacentHTML('beforeend', `<g>${slot('glasses')}</g>`);
    svg?.insertAdjacentHTML('beforeend', `<g>${slot('neck')}</g>`);
    return box.innerHTML;
  }
  function dress() {
    document.getElementById('v3Head')?.remove(); document.getElementById('v3Face')?.remove(); document.getElementById('v3Body')?.remove();
    const headRig = $('headRig'), svg = $('pogg');
    if (!headRig || !svg) return;
    const slot = s => art[s][shownNow()[s]]?.[3] || '';
    const NS = 'http://www.w3.org/2000/svg';
    const head = document.createElementNS(NS, 'g'); head.id = 'v3Head'; head.innerHTML = slot('hat'); const hs = $('headScale'); if (hs) head.setAttribute('transform', hs.getAttribute('transform')); headRig.append(head);
    const face = document.createElementNS(NS, 'g'); face.id = 'v3Face'; face.innerHTML = slot('glasses'); ($('faceTurn') || headRig).append(face);
    const body = document.createElementNS(NS, 'g'); body.id = 'v3Body'; body.innerHTML = slot('neck'); svg.append(body);
  }
  // characters.js swaps the art inside <svg id="pogg">, so watch that; ignore our own outfit nodes to avoid a loop.
  new MutationObserver(records => {
    const ours = n => n.id === 'v3Body' || n.id === 'v3Head' || n.id === 'v3Face';
    if (records.every(r => [...r.addedNodes, ...r.removedNodes].every(ours))) return;
    dress();
  }).observe($('pogg'), {childList: true});
  dress();
  const wardBtn = el('button', 'help v3-wardbtn', '👕 <span>Wardrobe</span>'); wardBtn.type = 'button';
  const storeBtn = el('button', 'help v3-storebtn', '🛍️ <span>Store</span>'); storeBtn.type = 'button';
  const ward = el('dialog', 'v2-book v3-dlg v3-shop'); ward.setAttribute('aria-label', t('store.aria'));
  document.body.append(ward);
  let tab = 'wardrobe', filterSlot = 'all';
  const slotIcon = {hat: '🎩', glasses: '🕶️', neck: '🎀'};
  const allItems = () => Object.keys(art).flatMap(slot => Object.entries(art[slot]).map(([id, [, icon, price]]) => ({slot, id, name: t(`item.${slot}.${id}`), icon, price, key: `${slot}:${id}`})));
  const PB = window.PoggBundles;
  // One card per bundle: icon, name, three watch-first actions, and the price (or Owned).
  function bundleCards() {
    if (!PB.list.length) return `<p class="v3-empty">${t('bundle.none')}</p>`;
    return PB.list.map(b => {
      const has = PB.has(b.id), afford = coins >= b.price;
      return `<div class="v3-bundle${has ? ' bought' : ''}"><div class="bh"><i aria-hidden="true">${b.icon}</i><div><b>${t(`bundle.${b.id}.name`)}</b><small>${t(`bundle.${b.id}.desc`)}</small></div></div>
        <div class="ba">${b.actions.map(k => `<button type="button" data-bprev="${k}" title="${t('bundle.watch')}: ${W(k)}"><span>${A[k].icon}</span><small>${W(k)}</small></button>`).join('')}</div>
        ${has ? `<em class="ok">✔ ${t('bundle.owned')}</em>` : `<button type="button" class="buy${afford ? '' : ' no'}" data-bbuy="${b.id}">${COIN} ${b.price}</button>${afford ? '' : `<small class="need">${t('store.need', {n: b.price - coins})}</small>`}`}</div>`;
    }).join('');
  }
  // Charge the coins, record ownership, unlock the actions everywhere. 'ok' | 'owned' | 'poor'
  function buyBundle(id) {
    const b = PB.list.find(x => x.id === id);
    if (!b || PB.has(id)) return 'owned';
    if (coins < b.price) return 'poor';
    addCoins(-b.price); PB.add(id); V.setEnabled(b.actions, true);
    audio()?.ui('chime'); confetti(40); say(`🎁 ${t('bundle.unlocked', {names: b.actions.map(k => W(k).toUpperCase()).join(', ')})}`);
    return 'ok';
  }
  function shop(which) {
    if (which) { tab = which; }
    preview = tab === 'store' ? preview : null; dress();
    const items = allItems(), mine = items.filter(i => owned.has(i.key));
    const list = (tab === 'store' ? items : mine).filter(i => filterSlot === 'all' || i.slot === filterSlot);
    const chips = ['all', ...Object.keys(art)].map(k => `<button type="button" class="v3-fchip" data-slot="${k}" aria-pressed="${filterSlot === k}">${k === 'all' ? t('ui.all') : slotName[k]}</button>`).join('');
    let cards;
    if (tab === 'bundles') { cards = bundleCards(); }
    else if (tab === 'store') {
      cards = list.map(i => {
        const has = owned.has(i.key), tryOn = preview && preview.slot === i.slot && preview.id === i.id, afford = coins >= i.price;
        return `<div class="v3-prod${has ? ' bought' : ''}${tryOn ? ' trying' : ''}"><button type="button" class="art" data-try="${i.key}" aria-label="${t('store.tryon', {name: i.name})}" title="${t('store.tryit')}"><span>${i.icon}</span></button><b>${i.name}</b>
          ${has ? `<em class="ok">✔ ${t('store.bought')}</em>` : `<button type="button" class="buy${afford ? '' : ' no'}" data-buy="${i.key}">${COIN} ${i.price}</button>${afford ? '' : `<small class="need">${t('store.need', {n: i.price - coins})}</small>`}`}</div>`;
      }).join('') || `<p class="v3-empty">${t('store.nothing')}</p>`;
    } else {
      cards = list.map(i => { const on = worn[i.slot] === i.id;
        return `<div class="v3-prod bought${on ? ' wearing' : ''}"><button type="button" class="art" data-wear="${i.key}" aria-pressed="${on}"><span>${i.icon}</span></button><b>${i.name}</b><button type="button" class="wear${on ? ' on' : ''}" data-wear="${i.key}">${on ? t('store.takeoff') : t('store.wear')}</button></div>`;
      }).join('') || `<div class="v3-empty">${mine.length ? t('store.nothing') : t('store.empty') + '<br>' + t('store.visit')}<br><button class="go" type="button" id="goStore">🛍️ ${t('store.open')}</button></div>`;
    }
    const trying = preview && t(`item.${preview.slot}.${preview.id}`), who = window.PoggCharacters?.current?.name || 'Pogg';
    ward.innerHTML = `<div class="v3-shopbar"><h2>${tab === 'bundles' ? '🎁 ' + t('store.tab.bundles') : tab === 'store' ? '🛍️ ' + t('store.title') : '👕 ' + t('store.ward')}</h2><button class="v3-wallet" id="walletBtn" type="button" title="${t('store.howto')}">${COIN}<b>${coins}</b></button><button class="v2-close" aria-label="${t('ui.close')}">×</button></div>
      <div class="v3-tabs" role="tablist"><button type="button" role="tab" data-tab="store" aria-selected="${tab === 'store'}">🛍️ ${t('store.title')}</button><button type="button" role="tab" data-tab="bundles" aria-selected="${tab === 'bundles'}">🎁 ${t('store.tab.bundles')}</button><button type="button" role="tab" data-tab="wardrobe" aria-selected="${tab === 'wardrobe'}">👕 ${t('store.ward')} <small>${mine.length}/${items.length}</small></button></div>
      <div class="v3-shopbody${tab === 'bundles' ? ' solo' : ''}">
      ${tab === 'bundles' ? '' : `<aside class="v3-mirror${preview ? ' trying' : ''}" title="${tab === 'store' ? t('store.hint.store') : t('store.hint.ward')}"><div class="v3-mirart" aria-hidden="true">${mirror()}</div><b>${trying || who}</b><small>${trying ? t('store.tryit') : tab === 'store' ? t('store.tryit') : t('store.ward')}</small></aside>`}
      <div class="v3-shopmain">${tab === 'bundles' ? `<p class="v3-shophint">${t('bundle.hint')}</p>` : `<div class="v3-fchips">${chips}</div>`}<div class="${tab === 'bundles' ? 'v3-bundles' : 'v3-grid'}">${cards}</div>
      ${tab === 'wardrobe' && mine.length ? `<div class="v3-foot"><button class="v3-ghost" id="wClear" type="button">${t('store.clear')}</button></div>` : ''}</div></div>`;
    ward.querySelector('.v2-close').onclick = () => ward.close();
    ward.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { filterSlot = 'all'; shop(b.dataset.tab); });
    ward.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => { filterSlot = b.dataset.slot; shop(); });
    $('goStore')?.addEventListener('click', () => shop('store'));
    $('walletBtn')?.addEventListener('click', () => coinsInfo());
    ward.querySelectorAll('[data-try]').forEach(b => b.onclick = () => { const [slot, id] = b.dataset.try.split(':'); preview = preview && preview.slot === slot && preview.id === id ? null : {slot, id}; dress(); shop(); });
    ward.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      const [slot, id] = b.dataset.buy.split(':'), price = art[slot][id][2], name = t(`item.${slot}.${id}`);
      if (coins < price) { say(t('store.needmsg', {n: price - coins, name})); audio()?.ui('fav'); return; }
      addCoins(-price); owned.add(b.dataset.buy); store.set('pogg-v2-owned', [...owned]);
      worn[slot] = id; store.set('pogg-v2-outfit', worn); preview = null; dress();
      audio()?.ui('chime'); confetti(24); say(`🛍️ ${t('store.boughtmsg', {name})}`); shop();
    });
    ward.querySelectorAll('[data-bprev]').forEach(b => b.onclick = () => { V.basePlay(b.dataset.bprev); });
    ward.querySelectorAll('[data-bbuy]').forEach(b => b.onclick = () => {
      const r = buyBundle(b.dataset.bbuy);
      if (r === 'poor') { const bd = PB.list.find(x => x.id === b.dataset.bbuy); say(t('store.needmsg', {n: bd.price - coins, name: t(`bundle.${bd.id}.name`)})); audio()?.ui('fav'); }
      shop();
    });
    ward.querySelectorAll('[data-wear]').forEach(b => b.onclick = () => {
      const [slot, id] = b.dataset.wear.split(':'); worn[slot] = worn[slot] === id ? undefined : id; store.set('pogg-v2-outfit', worn); dress(); shop();
    });
    $('wClear')?.addEventListener('click', () => { worn = {}; store.set('pogg-v2-outfit', worn); dress(); shop(); });
    if (!ward.open) ward.showModal();
  }
  ward.addEventListener('close', () => { preview = null; dress(); });
  wardBtn.onclick = () => shop('wardrobe');
  storeBtn.onclick = () => shop('store');
  ward.onclick = e => { if (e.target === ward) ward.close(); };

  /* ---------- Coins explained ---------- */
  const coinDlg = el('dialog', 'v2-book v3-dlg v3-coindlg'); coinDlg.setAttribute('aria-label', t('coins.dlg')); document.body.append(coinDlg);
  function coinsInfo() {
    coinDlg.innerHTML = `<button class="v2-close" aria-label="${t('ui.close')}">×</button><h2>${t('coins.dlg')}</h2>
      <div class="v3-bigcoin"><svg class="coin" viewBox="0 0 24 24" aria-hidden="true">${COIN.replace(/<svg[^>]*>|<\/svg>/g, '')}</svg><b>${coins}</b><span>${t('coins.word')}</span></div>
      <p>${t('coins.about')}</p>
      <h3 class="v3-slot">${t('coins.how')}</h3>
      <ul class="v3-earn"><li><i>🎮</i><span>${t('coins.e1')}</span><b>${t('coins.range')}</b></li><li><i>⭐</i><span>${t('coins.e2')}</span><b>+5</b></li><li><i>📅</i><span>${t('coins.e3')}</span><b>+20</b></li><li><i>🎬</i><span>${t('coins.e4')}</span><b>+2</b></li><li><i>📒</i><span>${t('coins.e5')}</span><b>+15</b></li></ul>
      <div class="v3-foot"><button class="go" id="coinGo" type="button">🛍️ ${t('coins.go')}</button></div>`;
    coinDlg.querySelector('.v2-close').onclick = () => coinDlg.close();
    $('coinGo').onclick = () => { coinDlg.close(); shop('store'); };
    if (!coinDlg.open) coinDlg.showModal();
  }
  coinDlg.onclick = e => { if (e.target === coinDlg) coinDlg.close(); };

  /* ================= 3. MOVIE MAKER ================= */
  const M = {steps: [], playing: 0, filter: ''};
  const movieBadge = el('div', 'v3-now'); movieBadge.hidden = true; scene.append(movieBadge);
  function movieRender() {
    const saved = store.get('pogg-v2-movies', []);
    const shown = playable.filter(k => !M.filter || k.includes(M.filter) || window.PoggI18n.normalize(W(k)).includes(window.PoggI18n.normalize(M.filter)));
    moviePanel.innerHTML = `<div class="v3-head"><b>🎬 ${t('ui.movie')}</b><span>${t('movie.sub')}</span></div>
      <div class="v3-reel" aria-label="${t('movie.reel')}">${M.steps.length ? M.steps.map((k, i) => `<span class="v3-clip"><button type="button" data-mv="${i}:-1" aria-label="${t('movie.earlier')}">◀</button>${A[k].icon} ${W(k).toUpperCase()}<button type="button" data-mv="${i}:1" aria-label="${t('movie.later')}">▶</button><button type="button" data-rm="${i}" aria-label="${t('movie.remove')}">✕</button></span>`).join('') : `<em>${t('movie.empty')}</em>`}</div>
      <div class="v3-bar"><button class="go" id="mPlay" type="button">${M.playing ? '■ ' + t('movie.stop') : '▶ ' + t('movie.play')}</button><button class="v3-ghost" id="mSave" type="button">💾 ${t('movie.save')}</button><button class="v3-ghost" id="mShare" type="button">🔗 ${t('movie.link')}</button><button class="v3-ghost" id="mClear" type="button">🗑 ${t('movie.clear')}</button></div>
      <input class="v3-search" id="mSearch" placeholder="${t('movie.search')}" value="${M.filter}" aria-label="${t('movie.search.aria')}">
      <div class="v3-picker">${shown.map(k => `<button type="button" data-add="${k}" title="${W(k)}">${A[k].icon}<small>${W(k)}</small></button>`).join('') || `<em>${t('movie.none')}</em>`}</div>
      ${saved.length ? `<h3 class="v3-slot">${t('movie.saved')}</h3><div class="v3-saved">${saved.map((m, i) => `<span><button type="button" data-open="${i}">🎞 ${m.name.replace(/</g, '&lt;')} <small>${m.steps.length}</small></button><button type="button" data-del="${i}" aria-label="${t('movie.delete', {name: m.name.replace(/"/g, '')})}">✕</button></span>`).join('')}</div>` : ''}`;
    const q = sel => moviePanel.querySelectorAll(sel);
    q('[data-add]').forEach(b => b.onclick = () => { if (M.steps.length >= 12) return say(t('movie.max')); M.steps.push(b.dataset.add); audio()?.ui('chip'); movieRender(); moviePanel.querySelector('.v3-reel').scrollTo({left: 9999}); });
    q('[data-rm]').forEach(b => b.onclick = () => { M.steps.splice(+b.dataset.rm, 1); movieRender(); });
    q('[data-mv]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.mv.split(':').map(Number), j = i + d; if (j < 0 || j >= M.steps.length) return; [M.steps[i], M.steps[j]] = [M.steps[j], M.steps[i]]; movieRender(); });
    $('mPlay').onclick = () => M.playing ? stopMovie() : playMovie();
    $('mClear').onclick = () => { stopMovie(); M.steps = []; movieRender(); };
    $('mSave').onclick = () => {
      if (!M.steps.length) return say(t('movie.addfirst'));
      const name = (prompt(t('movie.name'), t('movie.default', {n: saved.length + 1})) || '').trim().slice(0, 24); if (!name) return;
      saved.unshift({name, steps: M.steps.slice()}); store.set('pogg-v2-movies', saved.slice(0, 12)); say(`💾 ${t('movie.savedmsg')}`); movieRender();
    };
    $('mShare').onclick = async () => {
      if (!M.steps.length) return say(t('movie.addfirst'));
      const link = `${location.href.split('#')[0]}#movie=${M.steps.join(',')}`;
      try { await navigator.clipboard.writeText(link); say(`🔗 ${t('movie.copied')}`); } catch { prompt(t('movie.copylink'), link); }
    };
    $('mSearch').oninput = e => { M.filter = e.target.value.trim().toLowerCase(); const pos = e.target.selectionStart; movieRender(); const s = $('mSearch'); s.focus(); s.setSelectionRange(pos, pos); };
    q('[data-open]').forEach(b => b.onclick = () => { M.steps = saved[+b.dataset.open].steps.slice(); movieRender(); });
    q('[data-del]').forEach(b => b.onclick = () => { saved.splice(+b.dataset.del, 1); store.set('pogg-v2-movies', saved); movieRender(); });
  }
  let movieTimer;
  function stopMovie() { M.playing = 0; clearTimeout(movieTimer); movieBadge.hidden = true; document.body.classList.remove('movie-play'); if (current === 'movie' && moviePanel.querySelector('#mPlay')) $('mPlay').textContent = '▶ ' + t('movie.play'); }
  function playMovie() {
    if (!M.steps.length) return say(t('movie.addfirst'));
    const token = ++M.playing, steps = M.steps.slice();
    $('mPlay').textContent = '■ ' + t('movie.stop'); document.body.classList.add('movie-play');
    const step = i => {
      if (token !== M.playing) return;
      if (i >= steps.length) {
        movieBadge.innerHTML = `🎬 ${t('movie.end')}`; movieBadge.hidden = false; confetti(70); audio()?.ui('win'); addCoins(2, t('coins.why.movie'));
        movieTimer = setTimeout(stopMovie, 2200); return;
      }
      movieBadge.hidden = false; movieBadge.innerHTML = `🎬 ${t('movie.clip', {i: i + 1, n: steps.length})} <b>${W(steps[i]).toUpperCase()}</b>`;
      basePlay(steps[i]);
      movieTimer = setTimeout(() => step(i + 1), dur(steps[i]));
    };
    step(0);
  }
  { // open a shared movie link
    const m = location.hash.match(/movie=([a-z,]+)/);
    if (m) { const list = m[1].split(',').map(resolve).filter(Boolean).slice(0, 12); if (list.length) { M.steps = list; setTimeout(() => { movieTab.click(); say(`🎞 ${t('movie.loaded', {n: list.length})}`); }, 600); } }
  }

  /* ================= 4. PROFILES ================= */
  const avatars = ['🦸', '🧑‍🚀', '🥷', '🧙', '🤖', '🦖', '🐉', '🦄', '🐯', '🦊', '🐼', '🐸', '👾', '🏎️', '⚽', '🎸'];
  const who = el('button', 'help v3-who', '');
  who.type = 'button';
  const paintWho = () => { who.innerHTML = `${P.active.avatar} <span>${P.display(P.active).replace(/</g, '&lt;')}</span>`; who.setAttribute('aria-label', t('player.aria', {name: P.display(P.active)})); };
  paintWho();
  const dlg = el('dialog', 'v2-book v3-dlg'); dlg.setAttribute('aria-label', t('player.dlg'));
  document.body.append(dlg);
  let draftAvatar = avatars[1];
  function players(welcome) {
    dlg.innerHTML = `<button class="v2-close" aria-label="${t('ui.close')}">×</button><h2>${welcome ? t('player.who') : t('player.dlg')}</h2><p>${t('player.intro')}</p>
      <div class="v3-players">${P.list().map(p => `<span class="v3-player${p.id === P.active.id ? ' me' : ''}"><button type="button" data-sw="${p.id}">${p.avatar}<b>${P.display(p).replace(/</g, '&lt;')}</b>${p.id === P.active.id ? `<small>${t('player.playing')}</small>` : ''}</button>${P.list().length > 1 ? `<button type="button" class="x" data-rm="${p.id}" aria-label="${t('player.delete', {name: P.display(p).replace(/"/g, '')})}">✕</button>` : ''}</span>`).join('')}</div>
      <h3 class="v3-slot">${t('player.new')}</h3><form class="v3-newp" id="npForm"><input id="npName" maxlength="14" placeholder="${t('player.name')}" autocomplete="off" required><button class="go" type="submit">${t('player.add')}</button></form>
      <div class="v3-avatars" role="group" aria-label="${t('player.avatar')}">${avatars.map(a => `<button type="button" data-av="${a}" aria-pressed="${a === draftAvatar}">${a}</button>`).join('')}</div>
      ${P.list().length ? `<h3 class="v3-slot">${t('player.rename', {name: P.display(P.active).replace(/</g, '&lt;')})}</h3><form class="v3-newp" id="rnForm"><input id="rnName" maxlength="14" value="${P.display(P.active).replace(/"/g, '&quot;')}" autocomplete="off"><button class="v3-ghost" type="submit">${t('player.save')}</button></form>` : ''}`;
    dlg.querySelector('.v2-close').onclick = () => dlg.close();
    dlg.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => b.dataset.sw === P.active.id ? dlg.close() : P.switchTo(b.dataset.sw));
    dlg.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { if (confirm(t('player.confirm'))) { P.remove(b.dataset.rm); players(); } });
    dlg.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { draftAvatar = b.dataset.av; dlg.querySelectorAll('[data-av]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    $('npForm').onsubmit = e => { e.preventDefault(); const id = P.add($('npName').value, draftAvatar); P.switchTo(id); };
    $('rnForm').onsubmit = e => { e.preventDefault(); P.rename(P.active.id, $('rnName').value, draftAvatar); paintWho(); players(welcome); };
    if (!dlg.open) dlg.showModal();
  }
  who.onclick = () => players(false);
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  if (!store.get('pogg-v3-welcomed', false) && localStorage.getItem('pogg-v3-welcomed') === null) {
    const picker = $('characterPicker'), later = () => setTimeout(() => { try { localStorage.setItem('pogg-v3-welcomed', '1'); } catch {} players(true); }, 250);
    picker.open ? picker.addEventListener('close', later, {once: true}) : later();
  }

  /* ---------- small API for games.js ---------- */
  window.PoggV3 = {
    openStore: tab => shop(tab),
    panel: guessPanel, hub: gamesHub, addCoins, buyBundle, shuffle, FEEL, art, scene, COIN, coinsInfo: () => coinsInfo(),
    setTemp: o => { temp = o; dress(); },
    record(id, score, better = (a, b) => a > b) { const st = store.get('pogg-v2-games', {}); const cur = st[id] || {plays: 0, best: null}; cur.plays++; if (cur.best === null || better(score, cur.best)) cur.best = score; st[id] = cur; store.set('pogg-v2-games', st); return cur; }
  };

  /* ================= header ================= */
  const bar = document.querySelector('.header-actions');
  bar.insertBefore(storeBtn, $('characterButton'));
  bar.insertBefore(wardBtn, $('characterButton'));
  bar.insertBefore(coinPill, $('characterButton'));
  bar.append(who);
  paintCoins();
  document.querySelector('.logo .v2-badge')?.replaceChildren('V3');
})();
