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
  const classic = V.classicOnly;
  const scope = el('div', 'v4-scope');
  scope.innerHTML = `<span class="v4-scope-l">${T('scope.label')}</span><span class="v4-seg" role="group" aria-label="${T('scope.label')}" title="${T('scope.hint')}"><button type="button" data-scope="classic" aria-pressed="${classic}">🌱 ${T('scope.classic')} <em>${window.POGG_CLASSIC.size}</em></button><button type="button" data-scope="all" aria-pressed="${!classic}">✨ ${T('scope.all')} <em>${V.allPlayable.length}</em></button></span>`;
  q('.v2-chips')?.before(scope);
  const setting = el('label', 'v4-row v4-sw', `<span>${T('scope.setting')}</span><input id="v4Classic" type="checkbox" ${classic ? 'checked' : ''}><i aria-hidden="true"></i>`);
  $('v4Calm').closest('label').after(setting);
  const setScope = on => { if (on === classic) return; audio()?.ui('chip'); put('pogg-v4-classic', on ? '1' : '0'); location.reload(); };
  scope.querySelectorAll('[data-scope]').forEach(b => b.onclick = () => setScope(b.dataset.scope === 'classic'));
  $('v4Classic').onchange = e => setScope(e.target.checked);
  // "N ways to play" and the help word list follow the set
  $('actionCount').textContent = T('ui.ways', {n: V.playable.length});
  $('wordList').textContent = V.playable.map(k => window.PoggI18n.word(k).toUpperCase()).join(' · ');

  header.remove();
})();
