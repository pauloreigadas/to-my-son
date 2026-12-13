/* Pogg V2 extras: categories, favourites, daily goals, sticker book, story mode,
   ambient particles, celebrations and sound settings. Wraps the V1 engine; never edits it. */
(() => {
  const $ = id => document.getElementById(id);
  const A = window.POGG_ACTIONS;
  const PB = window.PoggBundles;
  const knownKeys = Object.keys(A).filter(k => !A[k].hidden);                  // every action that exists
  const freeKeys = knownKeys.filter(k => !A[k].bundle);                          // never locked
  const bundleKeys = knownKeys.filter(k => A[k].bundle);                         // sold as purchasable packs
  const ownedKeys = () => bundleKeys.filter(k => PB.unlocked(k));
  const allPlayable = [...freeKeys, ...ownedKeys()];                            // edited in place when a bundle is bought
  // V4's Actions panel decides which actions are on (the per-player list pogg-v2-enabled); saved stickers/favourites are never dropped.
  // `playable` is edited in place whenever that list changes, so every module that holds it sees the current set.
  const onV4 = /v4\.html$/.test(location.pathname), PG = window.PoggGroups;
  const readEnabled = () => {
    let saved = null, legacy = null;
    try { const raw = localStorage.getItem('pogg-v2-enabled'); saved = raw === null ? null : JSON.parse(raw); } catch {}
    try { legacy = localStorage.getItem('pogg-v4-classic'); } catch {}   // the retired Classic/All switch decides the very first list
    return PG.initial({saved, legacyClassic: legacy, free: freeKeys, owned: ownedKeys(), classic: window.POGG_CLASSIC});
  };
  let enabled = onV4 ? readEnabled() : new Set(allPlayable);
  const inSet = k => !onV4 || enabled.has(k);
  const playable = allPlayable.filter(inSet);
  const scene = document.querySelector('.scene');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
  const audio = () => window.PoggAudio;
  const groups = {
    sports: 'run jump ball swim cycle skate hoops bat karate climb slide swing walk',
    games: 'game build chess telescope draw read phone light',
    adventure: 'dino hero rocket treasure fish kite camp fly sail holiday drive hide moon',
    music: 'guitar drums piano sing dance party clap bell laugh magic',
    animals: 'dog cat bunny pig monkey duck horse parrot',
    babies: 'baby stroller babycry babysleep bottle rattle crawl babylaugh',
    feelings: 'happy sad cry angry scared surprised excited proud shy worried calm frustrated love silly breathe',
    bundles: 'astronaut alien ufo juggle clown unicycle sword plank cannon cape laser flex vine roar gorilla snowball ski snowman potion broom dragon robodance disco breakdance pizza icecream pie banana faces balloon',
    home: 'wave hat eat cook sleep yawn sit stand brush bath drink sneeze shiver grow shout'
  };
  const catOf = {};
  Object.entries(groups).forEach(([cat, words]) => words.split(' ').forEach(w => catOf[w] = cat));
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, {detail}));
  const W = k => window.PoggI18n.word(k);
  const T = (key, vars) => window.PoggI18n.t(key, vars);
  const resolve = raw => { const k = window.PoggI18n.resolveWord(raw); return k && Object.hasOwn(A, k) && !A[k].hidden && PB.unlocked(k) && inSet(k) ? k : null; };
  // A word that names a bundle action the player has not bought yet (never plays, never breaks).
  // A free action the player switched off in the Actions panel.
  const offWord = raw => String(raw).toLowerCase().split(/[\s,;+]+|\b(?:then|and|et|puis|depois|e)\b/).filter(Boolean).map(w => window.PoggI18n.resolveWord(w)).find(k => k && A[k] && !A[k].hidden && !A[k].bundle && !inSet(k));
  const lockedWord = raw => String(raw).toLowerCase().split(/[\s,;+]+|\b(?:then|and|et|puis|depois|e)\b/).filter(Boolean).map(w => window.PoggI18n.resolveWord(w)).find(k => k && A[k] && A[k].bundle && !PB.unlocked(k));

  const ranks = [];
  const buildRanks = () => { ranks.length = 0; [0, 5, 12, 22, 34, 46, 58].forEach((from, i) => ranks.push([Math.round(from * Math.max(freeKeys.filter(inSet).length, PG.MIN) / freeKeys.length), T('rank.' + i)])); }; // scaled by the free actions that are on, so buying a bundle never lowers a rank
  buildRanks();
  const triedN = () => playable.filter(k => tried.has(k)).length; // stickers counted inside the current set
  const rankOf = n => { let i = 0; ranks.forEach(([t], j) => { if (n >= t) i = j; }); return i; };
  const theme = store.get('pogg-v2-theme', 'arcade');
  document.body.classList.add('v2');
  // Calm mode: fewer effects (no particles, confetti, hops or drifting backdrops) for sensory comfort.
  let calm = !!store.get('pogg-v2-calm', false);
  const setCalm = on => { calm = !!on; document.body.classList.toggle('calm', calm); store.set('pogg-v2-calm', calm); const a = document.getElementById('v2Calm'), b = document.getElementById('v4Calm'); if (a) a.checked = calm; if (b) b.checked = calm; };
  document.body.classList.toggle('calm', calm);
  document.body.classList.toggle('arcade', theme === 'arcade');

  /* ---------- state ---------- */
  let tried = new Set(store.get('pogg-v2-tried', []).filter(k => knownKeys.includes(k)));
  let favs = new Set(store.get('pogg-v2-fav', []).filter(k => knownKeys.includes(k)));
  const today = new Date().toISOString().slice(0, 10);
  const daily = {pick: [], done: []};
  const buildDaily = () => {
    let seed = [...today].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const pool = [...playable];
    daily.pick = []; daily.done = [];
    while (daily.pick.length < 3) { seed = (seed * 1664525 + 1013904223) >>> 0; daily.pick.push(pool.splice(seed % pool.length, 1)[0]); }
    const saved = store.get('pogg-v2-daily', {});
    if (saved.date === today) daily.done = saved.done.filter(k => daily.pick.includes(k));
  };
  buildDaily();

  /* ---------- backdrop sparkles, ambient particles, confetti ---------- */
  const sparkles = el('div', 'v2-sparkles'); sparkles.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 14; i++) {
    const s = el('i', '', '✦');
    s.style.cssText = `left:${(i * 73) % 100}%;top:${(i * 41) % 100}%;font-size:${10 + (i % 4) * 5}px;animation-delay:${(i % 7) * .9}s`;
    sparkles.append(s);
  }
  document.body.prepend(sparkles);

  const fx = el('div', 'v2-fx'); fx.setAttribute('aria-hidden', 'true');
  scene.append(fx);
  const ambienceOf = id => {
    if (!id) return 'idle';
    const own = window.PoggAdventures?.[id]?.ambience;
    return own || {wave: 'park', hat: 'room', eat: 'room', draw: 'room', bell: 'park', stand: 'room', cook: 'room', drive: 'wind', clap: 'music', swim: 'water'}[id] || 'park';
  };
  const kinds = {
    idle: ['🌼', 'p-float', 6], park: ['🍃', 'p-drift', 9], room: ['✦', 'p-dust', 10], music: ['♪', 'p-rise', 8],
    wind: ['〰', 'p-gust', 9], sea: ['🫧', 'p-rise', 9], water: ['🫧', 'p-rise', 10], fire: ['•', 'p-ember', 12], night: ['✦', 'p-firefly', 14]
  };
  function ambient(id) {
    fx.textContent = '';
    if (reduced.matches) return;
    const [glyph, cls, n] = kinds[ambienceOf(id)] || kinds.park;
    for (let i = 0; i < n; i++) {
      const p = el('i', 'p ' + cls, ambienceOf(id) === 'music' ? (i % 2 ? '♫' : '♪') : glyph);
      p.style.cssText = `left:${(i * 37 + 11) % 96}%;top:${(i * 23 + 8) % 80}%;font-size:${11 + (i % 4) * 4}px;animation-delay:${-(i % 6) * 1.1}s;animation-duration:${4 + (i % 5) * 1.3}s`;
      fx.append(p);
    }
  }
  const colors = ['#ff6b8b', '#ffd35c', '#5ec2a0', '#6aa8ff', '#b07cff', '#ff9a5c'];
  function confetti(count = 36) {
    if (reduced.matches || calm) return;
    const layer = el('div', 'v2-confetti'); layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < count; i++) {
      const c = el('i');
      const dx = (Math.random() - .5) * 520, dy = -120 - Math.random() * 180;
      c.style.cssText = `left:50%;top:62%;background:${colors[i % colors.length]};--dx:${dx}px;--dy:${dy}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * .15}s;${i % 3 ? '' : 'border-radius:50%'}`;
      layer.append(c);
    }
    scene.append(layer);
    setTimeout(() => layer.remove(), 2400);
  }
  function hop() {
    if (reduced.matches || calm) return;
    $('actor').animate([{transform: 'translateY(0)'}, {transform: 'translateY(-22px) scale(1.03,.98)'}, {transform: 'translateY(0)'}, {transform: 'translateY(-10px)'}, {transform: 'translateY(0)'}], {duration: 700, easing: 'ease-out'});
  }
  let bgTimer;
  function bgEnter() { scene.classList.remove('v2-enter'); void scene.offsetWidth; scene.classList.add('v2-enter'); clearTimeout(bgTimer); }
  new MutationObserver(() => { ambient(scene.dataset.action); bgEnter(); }).observe(scene, {attributes: true, attributeFilter: ['data-action']});
  ambient('');

  /* ---------- toast ---------- */
  const toast = el('div', 'v2-toast'); toast.setAttribute('role', 'status'); document.body.append(toast);
  let toastTimer;
  const say = text => { toast.textContent = text; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2800); };

  /* ---------- picture cards: chips, favourites ---------- */
  const cards = [...document.querySelectorAll('#cards .card')];
  const bar = el('div', 'v2-chips'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', T('ui.categories'));
  let currentCat = 'all';
  function filter(cat) {
    currentCat = cat;
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    cards.forEach(card => {
      const key = card.dataset.action;
      const show = playable.includes(key) && (cat === 'all' || (cat === 'new' ? A[key].isNew : cat === 'fav' ? favs.has(key) : catOf[key] === cat));
      card.style.display = show ? '' : 'none';
    });
    $('cards').scrollTo({left: 0});
  }
  [['all', T('ui.all')], ['fav', '♥ ' + T('chip.fav')], ['new', '✦ ' + T('chip.new')], ['animals', '🐾 ' + T('chip.animals')], ['feelings', '💛 ' + T('chip.feelings')], ['babies', '👶 ' + T('chip.babies')], ['sports', '⚽ ' + T('chip.sports')], ['games', '🎮 ' + T('chip.games')], ['adventure', '🚀 ' + T('chip.adventure')], ['music', '🎸 ' + T('chip.music')], ['home', '🏠 ' + T('chip.home')], ['bundles', '🎁 ' + T('chip.bundles')]].forEach(([cat, text]) => {
    const b = el('button', 'v2-chip', text); b.type = 'button'; b.dataset.cat = cat;
    b.onclick = () => { audio()?.ui('chip'); filter(cat); };
    bar.append(b);
  });
  $('cards').before(bar);
  // cards and category chips outside the current set (Classic switch) are hidden; a chip with nothing left goes too
  const applyScopeUI = () => {
    cards.forEach(c => c.classList.toggle('scope-off', !playable.includes(c.dataset.action)));
    bar.querySelectorAll('.v2-chip').forEach(b => { const cat = b.dataset.cat; b.classList.toggle('scope-off', cat !== 'all' && cat !== 'fav' && !cards.some(c => playable.includes(c.dataset.action) && (cat === 'new' ? A[c.dataset.action].isNew : catOf[c.dataset.action] === cat))); });
    const open = bar.querySelector(`[data-cat="${currentCat}"]`);
    filter(open && !open.classList.contains('scope-off') ? currentCat : 'all');
  };
  applyScopeUI();
  // A small key for the card badges.
  const legend = el('div', 'v2-legend', `<span><i class="lg lg-ok">✓</i> ${window.PoggI18n.t('legend.ok')}</span><span><i class="lg lg-mute">🔇</i> ${window.PoggI18n.t('ui.nosound')}</span><span><i class="lg lg-new">✦ ${window.PoggI18n.t('ui.new')}</i> ${window.PoggI18n.t('legend.new')}</span><span><i class="lg lg-fav">♡</i> ${window.PoggI18n.t('legend.fav')}</span>`);
  legend.setAttribute('aria-label', window.PoggI18n.t('legend.label'));
  bar.after(legend);
  cards.forEach(card => {
    const key = card.dataset.action;
    const heart = el('span', 'fav', '♡'); heart.setAttribute('role', 'button'); heart.tabIndex = 0;
    const paintHeart = () => { const on = favs.has(key); heart.textContent = on ? '♥' : '♡'; heart.classList.toggle('on', on); heart.setAttribute('aria-pressed', String(on)); heart.setAttribute('aria-label', T(on ? 'fav.remove' : 'fav.add', {word: W(key)})); };
    const toggle = e => {
      e.stopPropagation(); e.preventDefault();
      favs.has(key) ? favs.delete(key) : favs.add(key);
      store.set('pogg-v2-fav', [...favs]); paintHeart(); audio()?.ui('fav');
      if (currentCat === 'fav') filter('fav');
    };
    heart.onclick = toggle;
    heart.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') toggle(e); };
    paintHeart(); card.append(heart);
  });
  filter('all');

  /* ---------- progress strip + daily goals ---------- */
  const stats = el('div', 'v2-stats-wrap');
  stats.innerHTML = '<div class="v2-stats"><span class="star" aria-hidden="true">⭐</span><span id="v2Count"></span><span class="bar" aria-hidden="true"><i id="v2Fill"></i></span></div><div class="v2-daily" id="v2Daily"></div>';
  document.querySelector('.modes').after(stats);
  function paint() {
    const r = rankOf(triedN()), lo = ranks[r][0], hi = ranks[r + 1] ? ranks[r + 1][0] : playable.length;
    $('v2Count').innerHTML = `<span class="rank">${T('stats.rank', {n: r + 1, name: ranks[r][1]})}</span> <span class="xp">${T('stats.xp', {a: triedN(), b: playable.length})}</span>`;
    $('v2Fill').style.width = `${Math.min(100, (triedN() - lo) / Math.max(1, hi - lo) * 100)}%`;
    $('v2Fill').parentNode.title = ranks[r + 1] ? T('stats.more', {n: hi - triedN(), name: ranks[r + 1][1]}) : T('stats.max');
    const eyebrow = document.querySelector('.eyebrow'); if (eyebrow) eyebrow.textContent = T('stats.level', {n: r + 1, name: ranks[r][1].toUpperCase()});
    cards.forEach(c => { const done = tried.has(c.dataset.action); c.classList.toggle('tried', done); c.title = [done ? window.PoggI18n.t('legend.ok') : '', c.classList.contains('is-quiet') ? window.PoggI18n.t('ui.nosound') : ''].filter(Boolean).join(' · '); });
    const streak = store.get('pogg-v2-streak', {n: 0}).n;
    const d = $('v2Daily'); d.textContent = '';
    d.append(el('span', 'lbl', '📅 ' + T('daily.lbl')));
    daily.pick.forEach(k => {
      const done = daily.done.includes(k);
      const b = el('button', 'v2-task' + (done ? ' done' : ''), `${A[k].icon} ${W(k).toUpperCase()}${done ? ' ✓' : ''}`);
      b.type = 'button'; b.onclick = () => play(k); d.append(b);
    });
    if (streak > 1) d.append(el('span', 'streak', `🔥 ${T('daily.streak', {n: streak})}`));
  }

  /* ---------- sticker book: one page per theme, mystery stickers are spelling clues, a full page pays coins ---------- */
  const book = el('dialog', 'v2-book v2-sbook');
  book.setAttribute('aria-labelledby', 'v2BookTitle');
  const bookBtn = el('button', 'help v2-bookbtn', `📒 <span>${T('ui.stickers')}</span>`); bookBtn.type = 'button';
  const PAGES = [['animals', '🐾'], ['feelings', '💛'], ['babies', '👶'], ['sports', '⚽'], ['games', '🎮'], ['adventure', '🚀'], ['music', '🎸'], ['home', '🏠'], ['bundles', '🎁']];
  const PAGE_COINS = 15;
  const pageKeys = cat => playable.filter(k => catOf[k] === cat);
  const pageFull = cat => { const ks = pageKeys(cat); return ks.length > 0 && ks.every(k => tried.has(k)); };
  // pay every full page once (also pages filled before the book had rewards); returns true if one was paid
  function claimPages() {
    const paid = new Set(store.get('pogg-v2-pages', [])); let any = false;
    PAGES.forEach(([cat]) => { if (!paid.has(cat) && pageFull(cat)) { paid.add(cat); any = true; emit('pogg:page', cat); say('📒 ' + T('book.pagewin', {page: T('chip.' + cat)})); confetti(70); audio()?.ui('win'); } });
    if (any) store.set('pogg-v2-pages', [...paid]);
    return any;
  }
  const clue = k => [...W(k).toUpperCase()].map((ch, i) => i === 0 || !/\p{L}/u.test(ch) ? ch : '_').join(' ');
  // a mystery sticker opens Spelling with a clue that stays until the word is played
  function spellClue(k) {
    book.close(); $('spellingTab')?.click();
    document.querySelector('.v2-spellclue')?.remove();
    const tip = el('div', 'v2-spellclue', `<i aria-hidden="true">${A[k].icon}</i><span>${T('book.spellhint')}</span><b>${clue(k)}</b><button type="button" aria-label="${T('ui.close')}">×</button>`);
    tip.querySelector('button').onclick = () => tip.remove();
    $('spelling')?.prepend(tip);
    const w = $('word'); if (w) { w.value = W(k).charAt(0).toUpperCase(); w.focus(); }
    const done = e => { if (e.detail === k) { tip.remove(); document.removeEventListener('pogg:sticker', done); } };
    document.addEventListener('pogg:sticker', done);
  }
  let page = null;
  function openBook() {
    claimPages();
    const seen = new Set(store.get('pogg-v2-bookseen', [])), paid = new Set(store.get('pogg-v2-pages', []));
    const pages = PAGES.filter(([cat]) => pageKeys(cat).length);
    if (!page || !pages.some(p => p[0] === page)) page = (pages.find(([cat]) => !pageFull(cat)) || pages[0])?.[0];
    const ks = pageKeys(page), got = ks.filter(k => tried.has(k)).length, full = got === ks.length, coinsOn = !!window.PoggV3;
    book.innerHTML = `<div class="v2-sbar"><h2 id="v2BookTitle">📒 ${T('book.title')}</h2><span class="v2-stotal">${triedN()}/${playable.length}</span><button class="v2-close" aria-label="${T('book.close')}">×</button></div>
      <div class="v2-spages" role="tablist">${pages.map(([cat, icon]) => { const n = pageKeys(cat), g = n.filter(k => tried.has(k)).length;
        return `<button type="button" role="tab" data-page="${cat}" aria-selected="${cat === page}" class="${g === n.length ? 'full' : ''}">${icon} ${T('chip.' + cat)} <small>${g === n.length ? '✓' : g + '/' + n.length}</small></button>`; }).join('')}</div>
      <div class="v2-sprog"><div class="v2-sbarfill"><i style="width:${Math.round(100 * got / ks.length)}%"></i></div><span>${full ? '✓ ' + T('book.pagedone') : coinsOn && !paid.has(page) ? T('book.reward', {n: PAGE_COINS}) : got + '/' + ks.length}</span></div>
      <p class="v2-stip">${T('book.tip')}</p>
      <div class="v2-stickers" data-page="${page}"></div>`;
    const grid = book.querySelector('.v2-stickers');
    ks.forEach((k, i) => {
      const has = tried.has(k), fresh = has && !seen.has(k);
      const b = el('button', 'v2-sticker' + (has ? ' got' : ' mystery') + (fresh ? ' fresh' : ''), has
        ? `<span>${A[k].icon}</span><b>${W(k).toUpperCase()}</b>${A[k].isNew ? '<i>✦</i>' : ''}`
        : `<span class="shade" aria-hidden="true">${A[k].icon}</span><b>${clue(k)}</b><em>❓</em>`);
      b.type = 'button'; b.style.setProperty('--r', `${((i * 37) % 7) - 3}deg`); b.style.setProperty('--d', `${i * 40}ms`);
      b.setAttribute('aria-label', has ? W(k) : T('book.mystery', {clue: clue(k)}));
      b.onclick = () => { if (has) { book.close(); play(k); } else spellClue(k); };
      grid.append(b);
    });
    store.set('pogg-v2-bookseen', [...tried]);
    book.querySelectorAll('[data-page]').forEach(b => { if (b.tagName === 'BUTTON') b.onclick = () => { audio()?.ui('chip'); page = b.dataset.page; openBook(); }; });
    book.querySelector('.v2-close').onclick = () => book.close();
    if (!book.open) book.showModal();
  }
  bookBtn.onclick = openBook;
  book.onclick = e => { if (e.target === book) book.close(); };
  document.body.append(book);

  /* ---------- sound settings ---------- */
  const set = store.get('pogg-v2-sound', {vol: .6, music: true});
  audio()?.setVolume(set.vol); audio()?.setMusic(set.music);
  const gear = el('button', 'help v2-gear', '⚙'); gear.type = 'button'; gear.setAttribute('aria-label', T('set.aria')); gear.setAttribute('aria-expanded', 'false');
  const pop = el('div', 'v2-pop', `<label>${T('set.volume')} <input id="v2Vol" type="range" min="0" max="1" step=".05" value="${set.vol}"></label><label class="row"><input id="v2Music" type="checkbox" ${set.music ? 'checked' : ''}> ${T('set.music')}</label><label class="row"><input id="v2Arcade" type="checkbox" ${theme === 'arcade' ? 'checked' : ''}> ${T('set.arcade')}</label><label class="row"><input id="v2Calm" type="checkbox" ${calm ? 'checked' : ''}> ${T('set.calm')}</label>`);
  pop.hidden = true;
  gear.onclick = e => { e.stopPropagation(); pop.hidden = !pop.hidden; gear.setAttribute('aria-expanded', String(!pop.hidden)); };
  document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target)) { pop.hidden = true; gear.setAttribute('aria-expanded', 'false'); } });
  pop.querySelector('#v2Vol').oninput = e => { set.vol = +e.target.value; audio()?.setVolume(set.vol); store.set('pogg-v2-sound', set); };
  pop.querySelector('#v2Vol').onchange = () => audio()?.ui('tap');
  pop.querySelector('#v2Arcade').onchange = e => { document.body.classList.toggle('arcade', e.target.checked); store.set('pogg-v2-theme', e.target.checked ? 'arcade' : 'bright'); };
  pop.querySelector('#v2Calm').onchange = e => setCalm(e.target.checked);
  pop.querySelector('#v2Music').onchange = e => { set.music = e.target.checked; audio()?.setMusic(set.music); store.set('pogg-v2-sound', set); };
  const actionsBar = document.querySelector('.header-actions');
  actionsBar.insertBefore(bookBtn, $('characterButton'));
  actionsBar.append(gear); actionsBar.style.position = 'relative'; actionsBar.append(pop);

  /* ---------- story mode + play hook ---------- */
  const story = el('div', 'v2-story'); story.hidden = true; story.setAttribute('aria-live', 'polite');
  scene.after(story);
  let token = 0, seqTimer, endTimer;
  const basePlay = window.play;
  const duration = id => (window.PoggScenes?.durations[id] || 3200) + 450;
  function reward(id, first) {
    hop();
    if (first) { confetti(28); if (!audio()?.isQuiet?.(id)) audio()?.ui('chime'); }
    let message = first ? `✨ ${T('sticker.new', {word: W(id).toUpperCase()})}` : '';
    if (triedN() === playable.length && first) { message = '🏆 ' + T('sticker.all'); confetti(90); audio()?.ui('win'); }
    else if (first && triedN() % 10 === 0) { message = '🌟 ' + T('sticker.ten', {n: triedN()}); confetti(60); }
    const before = daily.done.length;
    if (daily.pick.includes(id) && !daily.done.includes(id)) daily.done.push(id);
    if (daily.done.length === 3 && before < 3) {
      const s = store.get('pogg-v2-streak', {n: 0, last: ''});
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      store.set('pogg-v2-streak', {n: s.last === y ? s.n + 1 : s.last === today ? s.n : 1, last: today});
      emit('pogg:daily'); message = '📅 ' + T('daily.done'); confetti(80); setTimeout(() => audio()?.ui('win'), 500);
    }
    store.set('pogg-v2-daily', {date: today, done: daily.done});
    if (message) say(message);
    if (first) setTimeout(claimPages, 1400);
    paint();
  }
  const lvl = el('div', 'v2-lvlup'); lvl.setAttribute('aria-live', 'polite'); document.body.append(lvl);
  function levelUp(name, n) {
    lvl.innerHTML = `<small>${T('rank.up')}</small><b>${T('stats.rank', {n, name: name.toUpperCase()})}</b>`; lvl.classList.add('show');
    confetti(90); audio()?.ui('win'); setTimeout(() => lvl.classList.remove('show'), 2600);
  }
  function run(id, raw) {
    basePlay(raw);
    const first = !tried.has(id);
    const rankBefore = rankOf(triedN());
    if (first) { tried.add(id); store.set('pogg-v2-tried', [...tried]); emit('pogg:sticker', id); }
    paint();
    const mine = token;
    clearTimeout(endTimer);
    endTimer = setTimeout(() => { if (mine === token) { reward(id, first); if (rankOf(triedN()) > rankBefore) levelUp(ranks[rankOf(triedN())][1], rankOf(triedN()) + 1); } }, duration(id) - 150);
  }
  window.play = function (word) {
    token++; clearTimeout(seqTimer); clearTimeout(endTimer); story.hidden = true;
    const lockedHit = lockedWord(word);
    if (lockedHit) { say('🔒 ' + T('bundle.locked', {word: W(lockedHit).toUpperCase()})); return; }
    const offHit = offWord(word);
    if (offHit) { say('🎛️ ' + T('panel.off', {word: W(offHit).toUpperCase()})); return; }
    const steps = String(word).toLowerCase().split(/[\s,;+]+|\b(?:then|and|et|puis|depois|e)\b/).filter(Boolean).map(resolve);
    const known = steps.filter(Boolean);
    if (steps.length > 1 && known.length === steps.length) {
      const queue = known.slice(0, 6), mine = token;
      const showStory = i => { story.hidden = false; story.innerHTML = `<b>${T('story.title')}</b> ` + queue.map((k, j) => `<span class="${j < i ? 'past' : j === i ? 'now' : ''}">${A[k].icon} ${W(k).toUpperCase()}</span>`).join('<em>→</em>'); };
      const step = i => {
        if (mine !== token) return;
        if (i >= queue.length) { story.hidden = true; confetti(60); audio()?.ui('win'); say('🎬 ' + T('story.done')); return; }
        showStory(i); basePlay(queue[i]);
        if (!tried.has(queue[i])) { tried.add(queue[i]); store.set('pogg-v2-tried', [...tried]); emit('pogg:sticker', queue[i]); }
        if (daily.pick.includes(queue[i]) && !daily.done.includes(queue[i])) { daily.done.push(queue[i]); store.set('pogg-v2-daily', {date: today, done: daily.done}); }
        paint();
        seqTimer = setTimeout(() => step(i + 1), duration(queue[i]));
      };
      step(0);
      return;
    }
    const id = steps.length === 1 ? steps[0] : null;
    if (id) run(id, word); else basePlay(word);
  };
  $('random').onclick = () => {
    const fresh = playable.filter(k => !tried.has(k)), pool = fresh.length ? fresh : playable;
    window.play(pool[Math.floor(Math.random() * pool.length)]);
  };
  document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('pictureTab').getAttribute('aria-pressed') === 'true' && $('spellingTab').click(); $('word').focus(); } });
  const tip = el('p', 'v2-tip', T('tip.story', {ex: ['skate', 'jump', 'hoops'].map(k => W(k).toUpperCase()).join(' ')}));
  $('hint').after(tip);

  // Older-kid copy: bolder headline and a challenge-style subtitle, kept in sync with the chosen character.
  const hero = $('heroTitle'), sub = document.querySelector('.intro p');
  let busy = false;
  function copy() {
    if (busy) return; busy = true;
    const name = window.PoggCharacters?.current?.name || 'Pogg';
    const t = T('hero.next', {name});
    if (hero.textContent !== t) hero.textContent = t;
    if (sub) sub.textContent = T('hero.sub');
    busy = false;
  }
  new MutationObserver(copy).observe(hero, {childList: true, characterData: true, subtree: true});
  copy();
  paint();
  $('pictureTab').click();
  // Change which actions are on (single actions, a group, Classic: all just edit this set). Refused when it would leave fewer than PG.MIN.
  const lockedKeys = () => new Set(bundleKeys.filter(k => !PB.unlocked(k)));
  const saveEnabled = () => { store.set('pogg-v2-enabled', [...enabled]); refreshPlayable(); };
  function setEnabled(keys, on) {
    const r = PG.toggle(enabled, keys, on, {locked: lockedKeys()});
    if (!r.refused) { enabled = r.set; saveEnabled(); }
    return {refused: r.refused};
  }
  // Replace the whole set (the quick buttons); locked actions are dropped and fewer than PG.MIN is refused.
  function replaceEnabled(keys) {
    const locked = lockedKeys(), next = new Set([...keys].filter(k => !locked.has(k) && A[k] && !A[k].hidden));
    if (next.size < PG.MIN) return {refused: true};
    enabled = next; saveEnabled(); return {refused: false};
  }
  // Recompute the available actions in place (after an Actions panel change or a Store purchase) and tell the other modules.
  function refreshPlayable() {
    allPlayable.length = 0; allPlayable.push(...freeKeys, ...ownedKeys());
    playable.length = 0; playable.push(...allPlayable.filter(inSet));
    buildRanks(); buildDaily(); applyScopeUI(); paint();
    if (book.open) book.close();
    document.dispatchEvent(new CustomEvent('pogg:scope', {detail: {}}));
  }
  // Small public API for the V3 layer.
  window.PoggV2 = {setCalm, actions: A, playable, allPlayable, freeKeys, bundleKeys, isEnabled: k => enabled.has(k), enabledSet: () => new Set(enabled), setEnabled, replaceEnabled, refreshPlayable, groups, catOf, resolve, basePlay, confetti, say, tried, audio, store, el};
})();
