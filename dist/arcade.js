/* V4 arcade games for the Games hub: catch the falling snacks (catch) and bonk the friends in the holes with a hammer, not your own character (whack).
   The hero is the character the player picked (PoggCharacters.current), drawn with its own art. */
(() => {
 const G = window.PoggGames, V = window.PoggV2, X = window.PoggV3, C = window.PoggCharacters;
 if (!G?.onStop || !V || !X || !C) return;
 const {panel} = X, {audio} = V;
 const t = (k, v) => window.PoggI18n.t(k, v);
 const $ = id => document.getElementById(id);
 const LEN = 30; // seconds per round
 let raf = 0, offs = [], uid = 0;
 G.onStop(() => { cancelAnimationFrame(raf); raf = 0; offs.forEach(f => f()); offs = []; });
 const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); offs.push(() => el.removeEventListener(type, fn, opt)); };
 const art = c => C.art(c, `gmA${++uid}-`); // unique ids so gradients do not clash with the scene's actor
 const flash = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
 const LIVES = 3;
 // one round: scoreboard (stars, hearts, seconds + shrinking bar) over the game; it ends when the time runs out or the hearts are gone
 const round = (title, extra) => {
  panel.innerHTML = G.head(title, '') + `<div class="gm-hud" role="status"><b id="gmScore">⭐ 0</b><span id="gmLives">${'❤️'.repeat(LIVES)}</span><b id="gmTime">${t('g.time', {n: LEN})}</b><i><em id="gmBar"></em></i></div>` + extra;
  G.wire();
  const r = {score: 0, lives: LIVES,
   gain() { r.score++; $('gmScore').textContent = `⭐ ${r.score}`; flash($('gmScore'), 'bump'); },
   hurt() { r.lives = Math.max(0, r.lives - 1); $('gmLives').textContent = '❤️'.repeat(r.lives) + '🤍'.repeat(LIVES - r.lives); flash($('gmLives'), 'bump'); },
   run(step, end) {
    let last = performance.now(), elapsed = 0, shown = LEN;
    const tick = now => {
     const dt = Math.min(.05, (now - last) / 1000); last = now; elapsed += dt;
     step(dt, elapsed);
     const left = Math.max(0, Math.ceil(LEN - elapsed)); if (left !== shown) { shown = left; $('gmTime').textContent = t('g.time', {n: left}); $('gmTime').classList.toggle('low', left <= 5); }
     $('gmBar').style.width = `${Math.max(0, 100 - elapsed / LEN * 100)}%`;
     if (elapsed < LEN && r.lives > 0) { raf = requestAnimationFrame(tick); return; }
     raf = 0; end(r.score, `⭐ ${r.score}<small><br>${t(r.lives > 0 ? 'g.timeup' : 'g.nolives')}</small>`);
    };
    raf = requestAnimationFrame(tick);
   }};
  return r;
 };

 /* ================= CATCH ================= */
 const TC = () => `🍎 ${t('g.catch.title')}`;
 const GOOD = ['🍎', '🍌', '🍓', '🍪', '🧁', '🥕', '🍉', '🍩'], BAD = ['🧦', '🪨', '🥾'];
 const catchMenu = () => G.levelPicker(TC(), t('g.catch.sub', {name: C.current.name}), G.LV(t('g.catch.e'), t('g.catch.n'), t('g.catch.h')), catchGame, 'catch');
 function catchGame(level) {
  G.stop();
  // fall speed (arena heights per second), seconds between snacks, chance of a sock/rock
  const [speed, every, badP] = {easy: [.22, .9, .15], normal: [.32, .7, .25], hard: [.45, .5, .35]}[level];
  const r = round(TC(), `<p class="v3-q">${t('g.catch.q', {name: C.current.name})}</p><div class="gm-arena" id="gmArena" tabindex="0"><div class="gm-hero" id="gmHero">${art(C.current)}</div></div>`);
  const arena = $('gmArena'), hero = $('gmHero'), keys = {};
  let x = .5, items = [], spawn = 0;
  const clamp = v => Math.min(.92, Math.max(.08, v));
  const point = e => { const r = arena.getBoundingClientRect(); x = clamp((e.clientX - r.left) / r.width); };
  on(arena, 'pointermove', point); on(arena, 'pointerdown', point);
  on(document, 'keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); } });
  on(document, 'keyup', e => { keys[e.key] = false; });
  arena.focus({preventScroll: true});
  r.run((dt, time) => {
   x = clamp(x + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 1.1 * dt);
   hero.style.left = `${x * 100}%`;
   if ((spawn -= dt) <= 0) {
    spawn = every * (.7 + Math.random() * .6);
    const bad = Math.random() < badP, el = document.createElement('span');
    el.className = 'gm-item'; el.textContent = (bad ? BAD : GOOD)[Math.floor(Math.random() * (bad ? BAD : GOOD).length)];
    arena.append(el); items.push({el, bad, x: .06 + Math.random() * .88, y: -.05});
   }
   const v = speed * (1 + time / 40); // a little faster as the round goes on
   items = items.filter(it => {
    it.y += v * dt;
    if (it.y > .78 && it.y < .95 && Math.abs(it.x - x) < .1) {
     it.el.remove();
     if (it.bad) { r.hurt(); flash(hero, 'ew'); audio()?.ui('fav'); }
     else { r.gain(); flash(hero, 'yum'); audio()?.ui('tap'); }
     return false;
    }
    if (it.y > 1.08) { it.el.remove(); return false; }
    it.el.style.left = `${it.x * 100}%`; it.el.style.top = `${it.y * 100}%`;
    return true;
   });
  }, (score, label) => G.finish('catch', TC(), score, label, Math.min(15, Math.floor(score / 3)), () => catchGame(level)));
 }
 G.register({id: 'catch', icon: '🍎', title: t('g.catch.title'), desc: t('g.catch.desc'), start: catchMenu});

 /* ================= WHACK ================= */
 const TOY = '<svg class="gm-toy" viewBox="0 0 64 64" aria-hidden="true"><rect x="27.5" y="28" width="9" height="33" rx="4.5" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><rect x="6" y="7" width="52" height="25" rx="12.5" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><rect x="6" y="7" width="11" height="25" rx="5.5" fill="#fde047" stroke="#be185d" stroke-width="2.5"/><rect x="47" y="7" width="11" height="25" rx="5.5" fill="#fde047" stroke="#be185d" stroke-width="2.5"/><path d="M21 12h20" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><circle cx="27" cy="18" r="2" fill="#831843"/><circle cx="37" cy="18" r="2" fill="#831843"/><path d="M27 23q5 4 10 0" fill="none" stroke="#831843" stroke-width="2" stroke-linecap="round"/></svg>'; // a soft squeaky toy mallet with a smile
 const TW = () => `${TOY} ${t('g.whack.title')}`;
 const whackMenu = () => G.levelPicker(TW(), t('g.whack.sub', {name: C.current.name}), G.LV(t('g.whack.e'), t('g.whack.n'), t('g.whack.h')), whackGame, 'whack');
 function whackGame(level) {
  G.stop();
  // seconds a friend stays up, seconds between pops, chance the pop is the player's own character (do not bonk), most up at once
  const [show, gap, meP, most] = {easy: [1.4, .8, .2, 1], normal: [1, .55, .3, 2], hard: [.75, .4, .35, 3]}[level];
  const me = C.current, others = C.catalog.filter(c => c.id !== me.id), empty = t('g.whack.empty');
  const r = round(TW(), `<p class="v3-q">${t('g.whack.q', {name: me.name})}</p><div class="gm-holes">${Array.from({length: 9}, (_, i) => `<button class="gm-hole" data-i="${i}" type="button" aria-label="${empty}"><span class="gm-pop"></span><span class="gm-ham" aria-hidden="true">${TOY}</span></button>`).join('')}</div><div class="gm-ouch" id="gmOuch" role="alert"></div>`);
  const holes = [...panel.querySelectorAll('.gm-hole')], up = new Map(); // hole -> {mine, until}
  let next = .4, clock = 0;
  const down = h => { up.delete(h); h.classList.remove('up'); h.setAttribute('aria-label', empty); };
  holes.forEach(h => on(h, 'pointerdown', e => {
   e.preventDefault(); const s = up.get(h); if (!s) return;
   if (s.mine) { r.hurt(); flash(h, 'oops'); audio()?.ui('ouch'); const o = $('gmOuch'); o.textContent = `💢 ${t('g.whack.ouch', {name: me.name})}`; flash(o, 'show'); } else { r.gain(); flash(h, 'hit'); audio()?.ui('squeak'); }
   down(h);
  }));
  // keyboard: Enter/Space on a focused hole (pointerdown does not fire for keys)
  holes.forEach(h => on(h, 'click', e => { if (e.detail === 0) h.dispatchEvent(new PointerEvent('pointerdown', {cancelable: true})); }));
  r.run(dt => {
   clock += dt;
   up.forEach((s, h) => { if (clock >= s.until) down(h); });
   if (clock >= next && up.size < most) {
    const free = holes.filter(h => !up.has(h)), h = free[Math.floor(Math.random() * free.length)];
    const mine = Math.random() < meP, who = mine ? me : others[Math.floor(Math.random() * others.length)];
    h.firstChild.innerHTML = art(who); h.setAttribute('aria-label', who.name);
    up.set(h, {mine, until: clock + show}); h.classList.add('up');
    next = clock + gap * (.6 + Math.random() * .8);
   }
  }, (score, label) => G.finish('whack', TW(), score, label, Math.min(15, Math.floor(score / 2)), () => whackGame(level)));
 }
 G.register({id: 'whack', icon: TOY, title: t('g.whack.title'), desc: t('g.whack.desc'), start: whackMenu});
})();
