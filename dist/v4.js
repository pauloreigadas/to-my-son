/* Pogg V4: a slim icon rail plus slide-out drawers.
   The rail keeps the four play modes one tap away; Player, My stuff, Daily, Settings and Versions each open a drawer.
   It re-homes the existing V2/V3 controls (so all their code keeps working) instead of rebuilding them. */
(() => {
  const V = window.PoggV2;
  if (!V) return;
  const {store, el, audio} = V;
  const $ = id => document.getElementById(id);
  const T = (key, vars) => window.PoggI18n.t(key, vars);
  const q = sel => document.querySelector(sel);
  document.body.classList.add('v4');
  const raw = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const header = q('header'), main = q('main'), scene = q('.scene');
  const shell = el('div', 'v4-shell');
  const rail = el('nav', 'v4-rail'); rail.setAttribute('aria-label', T('rail.menu'));
  const fly = el('aside', 'v4-fly'); fly.id = 'v4Fly';
  document.body.insertBefore(shell, header);
  shell.append(rail, main);
  document.body.append(fly);

  /* ---- rail: logo, play modes ---- */
  const logo = q('.logo'); logo.querySelector('.v2-badge')?.remove();
  rail.append(logo);
  // The four play modes become a tab bar on top of the bottom panel, where their content appears.
  const modes = q('.modes'); modes.classList.add('v4-tabs'); q('.controls').prepend(modes);
  const wallet = el('button', 'v4-wallet', ''); wallet.type = 'button'; wallet.title = T('coins.tip');
  wallet.onclick = () => window.PoggV3?.coinsInfo();
  modes.append(wallet);
  const paintWallet = () => { const n = document.querySelector('.v3-coins b')?.textContent || '0'; wallet.innerHTML = `${window.PoggV3.COIN}<b>${n}</b><small>${T('coins.word')}</small>`; wallet.setAttribute('aria-label', T('coins.aria', {n})); };
  const coinSrc = q('.v3-coins'); if (coinSrc) new MutationObserver(paintWallet).observe(coinSrc, {childList: true, subtree: true}); paintWallet();
  const top = el('div', 'v4-groups'), bottom = el('div', 'v4-groups v4-bottom'); rail.append(top, bottom);
  const stash = el('div'); stash.hidden = true; document.body.append(stash);

  /* ---- drawers ---- */
  const panels = {};
  let current = null;
  function closeFly() {
    if (!current) return;
    panels[current].p.hidden = true; panels[current].b.classList.remove('on'); panels[current].b.setAttribute('aria-expanded', 'false');
    fly.classList.remove('open'); current = null;
  }
  function openFly(id) {
    closeFly(); current = id;
    panels[id].p.hidden = false; panels[id].b.classList.add('on'); panels[id].b.setAttribute('aria-expanded', 'true');
    fly.classList.add('open'); panels[id].p.querySelector('.v4-pb')?.scrollTo(0, 0);
  }
  function panel(id, icon, label, title, place, ...nodes) {
    const p = el('section', 'v4-panel'); p.dataset.panel = id; p.hidden = true; p.setAttribute('aria-label', title);
    const head = el('div', 'v4-ph', `<b>${icon} ${title}</b>`);
    const x = el('button', 'v4-px', '×'); x.type = 'button'; x.setAttribute('aria-label', T('ui.close')); x.onclick = closeFly; head.append(x);
    const body = el('div', 'v4-pb'); nodes.filter(Boolean).forEach(n => body.append(n));
    p.append(head, body); fly.append(p);
    const b = el('button', 'v4-rb', `<i aria-hidden="true">${icon}</i><span>${label}</span><em class="v4-badge" hidden></em>`);
    b.type = 'button'; b.title = title; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'v4Fly');
    b.onclick = () => current === id ? closeFly() : openFly(id);
    place.append(b); panels[id] = {p, b, badge: b.querySelector('.v4-badge')};
    return p;
  }

  /* player */
  const intro = q('.intro'); intro?.classList.add('v4-hello');
  panel('player', '👤', T('rail.me'), T('rail.me'), top, intro, q('.v3-who'), q('.v3-coins'), q('.v2-stats'), $('characterButton'));
  /* stickers and wardrobe: one tap from the rail (they open their own dialogs) */
  const quick = (icon, label, title, node) => {
    stash.append(node);
    const b = el('button', 'v4-rb', `<i aria-hidden="true">${icon}</i><span>${label}</span>`); b.type = 'button'; b.title = title;
    b.onclick = () => { closeFly(); node.click(); };
    top.append(b);
  };
  quick('📒', T('ui.stickers'), T('book.title'), q('.v2-bookbtn'));
  quick('🛍️', T('store.title'), T('rail.store.title'), q('.v3-storebtn'));
  quick('👕', T('ui.wardrobe'), T('ui.wardrobe'), q('.v3-wardbtn'));
  /* daily */
  panel('daily', '📅', T('rail.daily'), T('rail.daily.title'), top, $('v2Daily'));
  /* settings */
  const set = store.get('pogg-v2-sound', {vol: .6, music: true});
  const theme = store.get('pogg-v2-theme', 'arcade');
  const settings = el('div', 'v4-settings', `
    <label class="v4-row"><span>${T('set.volume')}</span><input id="v4Vol" type="range" min="0" max="1" step=".05" value="${set.vol}" aria-label="${T('set.volume')}"></label>
    <label class="v4-row v4-sw"><span>${T('set.music')}</span><input id="v4Music" type="checkbox" ${set.music ? 'checked' : ''}><i aria-hidden="true"></i></label>
    <label class="v4-row v4-sw"><span>${T('set.arcade')}</span><input id="v4Arcade" type="checkbox" ${theme === 'arcade' ? 'checked' : ''}><i aria-hidden="true"></i></label>
    <label class="v4-row v4-sw"><span>${T('set.calm')}</span><input id="v4Calm" type="checkbox" ${document.body.classList.contains('calm') ? 'checked' : ''}><i aria-hidden="true"></i></label>
    <div class="v4-row"><span>${T('set.side')}</span><span class="v4-seg" role="group" aria-label="${T('set.side')}"><button type="button" data-side="left">${T('side.left')}</button><button type="button" data-side="right">${T('side.right')}</button></span></div>`);
  panel('settings', '⚙️', T('rail.settings'), T('rail.settings'), bottom, $('soundToggle'), settings, $('help'));
  q('.v2-gear')?.remove(); q('.v2-pop')?.remove();
  $('v4Vol').oninput = e => { set.vol = +e.target.value; audio()?.setVolume(set.vol); store.set('pogg-v2-sound', set); };
  $('v4Vol').onchange = () => audio()?.ui('tap');
  $('v4Music').onchange = e => { set.music = e.target.checked; audio()?.setMusic(set.music); store.set('pogg-v2-sound', set); };
  $('v4Calm').onchange = e => V.setCalm(e.target.checked);
  $('v4Arcade').onchange = e => { document.body.classList.toggle('arcade', e.target.checked); store.set('pogg-v2-theme', e.target.checked ? 'arcade' : 'bright'); };
  const paintSide = () => {
    const right = raw('pogg-v4-side', 'left') === 'right';
    document.body.classList.toggle('v4-right', right);
    settings.querySelectorAll('[data-side]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.side === 'right') === right)));
  };
  settings.querySelectorAll('[data-side]').forEach(b => b.onclick = () => { put('pogg-v4-side', b.dataset.side); paintSide(); });
  paintSide();
  /* versions */
  const here = location.pathname.split('/').pop() || 'index.html';
  const versions = [['index.html', 'V1', 'classic', 'd1'], ['v2.html', 'V2', 'arcade', 'd2'], ['v3.html', 'V3', 'ultimate', 'd3'], ['v4.html', 'V4', 'rail', 'd4']].map(([href, v, name, d]) => [href, v, T('ver.' + name), T('ver.' + d)]);
  const list = el('div', 'v4-versions');
  versions.forEach(([href, v, name, desc]) => { const a = el('a', 'v4-ver', `<b>${v} · ${name}</b><small>${desc}</small>`); a.href = href; if (here === href) a.setAttribute('aria-current', 'page'); list.append(a); });
  q('.vnav')?.remove();
  panel('versions', '🔀', T('rail.versions'), T('rail.versions.title'), bottom, list);

  /* ---- live badges: coins on Player, challenge progress on Daily ---- */
  const coinEl = q('.v3-coins'), dailyEl = $('v2Daily');
  const paintBadges = () => {
    const b1 = panels.player.badge; if (coinEl) { b1.textContent = (coinEl.querySelector('b') || coinEl).textContent.trim(); b1.hidden = false; }
    const done = dailyEl ? dailyEl.querySelectorAll('.v2-task.done').length : 0, total = dailyEl ? dailyEl.querySelectorAll('.v2-task').length : 0;
    const b2 = panels.daily.badge; b2.textContent = done >= total && total ? '✓' : `${done}/${total}`; b2.hidden = !total; b2.classList.toggle('ok', done >= total && total > 0);
  };
  [coinEl, dailyEl].filter(Boolean).forEach(n => new MutationObserver(paintBadges).observe(n, {childList: true, characterData: true, subtree: true}));
  paintBadges();

  /* ---- closing rules ---- */
  document.addEventListener('click', e => { if (current && !fly.contains(e.target) && !rail.contains(e.target)) closeFly(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeFly(); });
  fly.addEventListener('click', e => { if (e.target.closest('#characterButton,#help,.v3-who,.v2-task')) closeFly(); });
  rail.querySelectorAll('button').forEach(b => { if (!b.title) b.title = b.textContent.replace(/\s+/g, ' ').trim(); });

  /* ---- scale Pogg with the scene ---- */
  const fit = () => {
    const wide = matchMedia('(min-width:901px)').matches;
    // Pogg's size depends only on the size of his own panel, never on what is playing or which tab is open.
    const k = wide ? Math.max(1, Math.min(2.1, scene.clientHeight / 400, scene.clientWidth / 215)) : 1;
    scene.style.setProperty('--k', k.toFixed(3));
  };
  new ResizeObserver(fit).observe(scene); fit();

  // the action name and music chips live inside Pogg's panel
  const bar = q('.action-bar'); if (bar) scene.append(bar);

  /* ---- classic / all actions: the whole game (cards, daily goals, stickers, ranks, games, movies) uses the original V1 set or everything ---- */
  // v2.js reads pogg-v4-classic when the page loads and filters everything, so changing it reloads the page (like the language).
  // The Classic / All switch lives at the top of the Settings drawer (flips live, no reload).
  const setting = el('label', 'v4-row v4-sw v4-scope-row', `<span>${T('scope.setting')}<small>${T('scope.hint')}</small></span><input id="v4Classic" type="checkbox"><i aria-hidden="true"></i>`);
  settings.prepend(setting);
  const paintScope = () => {
    $('v4Classic').checked = V.classicOnly;
    // "N ways to play" and the help word list follow the set
    $('actionCount').textContent = T('ui.ways', {n: V.playable.length});
    $('wordList').textContent = V.playable.map(k => window.PoggI18n.word(k).toUpperCase()).join(' · ');
  };
  const flip = on => { audio()?.ui('chip'); const g = $('cards'); g.classList.remove('v4-swap'); void g.offsetWidth; g.classList.add('v4-swap'); V.setScope(on); };
  $('v4Classic').onchange = e => flip(e.target.checked);
  document.addEventListener('pogg:scope', paintScope);
  paintScope();

  /* ---- a little show for each tab: Pogg reacts when you switch (spelling, pictures, games, movies) ---- */
  const scene2 = q('.scene'), actor2 = $('actor'), bubble2 = $('bubble');
  const gagLayer = el('div', 'v4-gag'); gagLayer.setAttribute('aria-hidden', 'true'); scene2.append(gagLayer);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (a, b) => a + Math.random() * (b - a);
  // an emoji or letter that animates across the stage: from/to are percent positions of the scene
  const gagFly = (text, from, to, o = {}) => {
    const n = el('span', 'v4-gag-i' + (o.cls ? ' ' + o.cls : ''), text);
    n.style.left = from[0] + '%'; n.style.top = from[1] + '%'; if (o.size) n.style.fontSize = `calc(${o.size}px*var(--k,1))`;
    gagLayer.append(n);
    const dx = to[0] - from[0], dy = to[1] - from[1];
    const a = n.animate([{transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 0}, {transform: 'translate(-50%,-50%) scale(1.15) rotate(' + (o.rot || 0) / 2 + 'deg)', opacity: 1, offset: .25}, {transform: `translate(calc(-50% + ${dx}cqw), calc(-50% + ${dy}cqh)) scale(1) rotate(${o.rot || 0}deg)`, opacity: o.keep ? 1 : 0}], {duration: o.dur || 1400, delay: o.delay || 0, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both'});
    a.onfinish = () => n.remove();
  };
  const shake = (frames, dur) => actor2.animate(frames, {duration: dur, easing: 'ease-in-out'});
  const gags = {
    spelling() {
      shake([{transform: 'rotate(0)'}, {transform: 'rotate(-5deg) translateY(-2%)'}, {transform: 'rotate(5deg)'}, {transform: 'rotate(-3deg)'}, {transform: 'rotate(0)'}], 1300);
      const letters = window.PoggI18n.normalize(window.PoggI18n.word(V.playable[Math.floor(Math.random() * V.playable.length)])).toUpperCase().split('').slice(0, 6);
      letters.forEach((ch, i) => gagFly(ch, [38 + i * 5, 34], [rand(22, 78), rand(6, 22)], {dur: 1700, delay: i * 130, rot: rand(-40, 40), size: 34, cls: 'v4-gag-l'}));
      audio()?.ui('spell');
    },
    picture() {
      shake([{transform: 'scale(1) rotate(0)'}, {transform: 'scale(1.05) rotate(-4deg)'}, {transform: 'scale(1.05) rotate(-4deg)', offset: .6}, {transform: 'scale(1) rotate(0)'}], 1300);
      gagFly('📸', [20, 42], [20, 42], {dur: 1500, size: 46, keep: false});
      setTimeout(() => { const f = el('div', 'v4-gag-flash'); gagLayer.append(f); f.animate([{opacity: 0}, {opacity: .95}, {opacity: 0}], {duration: 420, easing: 'ease-out'}).onfinish = () => f.remove(); audio()?.ui('shutter'); gagFly('🖼️', [50, 50], [50, 16], {dur: 1200, size: 40}); }, 650);
    },
    games() {
      shake([{transform: 'translateY(0) rotate(0)'}, {transform: 'translateY(-14%) rotate(-8deg)'}, {transform: 'translateY(0) rotate(0)'}, {transform: 'translateY(-10%) rotate(8deg)'}, {transform: 'translateY(0) rotate(0)'}], 1100);
      gagFly('🎮', [50, 36], [50, 14], {dur: 1500, size: 50, rot: 360});
      ['⭐', '✨', '⭐', '✨', '⭐'].forEach((s, i) => gagFly(s, [50, 40], [50 + Math.cos(i * 1.25) * 36, 40 + Math.sin(i * 1.25) * 28], {dur: 1100, delay: 120 + i * 70, size: 26}));
      audio()?.ui('gameon');
    },
    movie() {
      shake([{transform: 'translateY(0) scaleY(1)'}, {transform: 'translateY(0) scaleY(1)', offset: .4}, {transform: 'translateY(6%) scaleY(.93)', offset: .62}, {transform: 'translateY(0) scaleY(1)'}], 1500);
      const spot = el('div', 'v4-gag-spot'); gagLayer.append(spot); spot.animate([{opacity: 0}, {opacity: 1, offset: .2}, {opacity: 1, offset: .8}, {opacity: 0}], {duration: 1900}).onfinish = () => spot.remove();
      gagFly('🎬', [50, -4], [50, 20], {dur: 1300, size: 56, keep: false});
      setTimeout(() => audio()?.ui('clapper'), 520);
    }
  };
  const tabs = {spellingTab: 'spelling', pictureTab: 'picture', guessTab: 'games', movieTab: 'movie'};
  const tabLine = {spelling: 'gag.spell', picture: 'gag.picture', games: 'gag.games', movie: 'gag.movie'};
  let lastTab = 'pictureTab';
  Object.keys(tabs).forEach(id => $(id)?.addEventListener('click', () => {
    if (id === lastTab) return;
    lastTab = id;
    // never talk over a running action, a game round or a movie
    if (scene2.dataset.action || document.body.classList.contains('guessing') || document.body.classList.contains('movie-play')) return;
    const kind = tabs[id], was = bubble2.textContent;
    const line = window.PoggCharacters ? window.PoggCharacters.message(T(tabLine[kind])) : T(tabLine[kind]);
    bubble2.textContent = line;
    setTimeout(() => { if (bubble2.textContent === line) bubble2.textContent = was; }, 2600);
    if (reduce.matches) return;
    if (document.body.classList.contains('calm')) { audio()?.ui('chip'); return; }
    gags[kind]();
  }));

  header.remove();
})();
