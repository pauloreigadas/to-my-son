/* stories.html: parents build picture stories with Pogg and friends, read them with the child and print them.
   The first part is pure data and helpers (tests/stories.cjs loads it without a DOM); the page code only runs on stories.html. */
(() => {
  // places: wall and floor colours, a framed sign on the wall and one thing on the floor
  const PLACES = {
    home: ['#fdf1dc', '#d9b98f', '🖼️', '🛋️'], bedroom: ['#e6e4fb', '#c7b7a0', '🌙', '🛏️'], bathroom: ['#e1f3f6', '#b9d3d8', '🫧', '🛁'],
    school: ['#fff4cf', '#c9b48f', '🔤', '📚'], park: ['#d9f0ff', '#9fd08a', '☀️', '🌳'], shop: ['#f3f7e3', '#cfd6c0', '🏷️', '🛒'],
    doctor: ['#e8f6ee', '#c4d8cc', '🩺', '🧸'], dentist: ['#e3f4f7', '#c9d9de', '🦷', '🪥'], haircut: ['#fde8ef', '#d8c3c9', '🪞', '💈'],
    car: ['#dff1ff', '#a9b3bd', '🛣️', '🚗'], bus: ['#e8f1ff', '#b3bcc6', '🚏', '🚌'], party: ['#fff0f6', '#e2c9a8', '🎉', '🎈'],
    restaurant: ['#fff3e6', '#d7b896', '🍽️', '🍝'], library: ['#f4efe6', '#c8a77e', '📚', '🪑'], libdesk: ['#f4efe6', '#c8a77e', '📚', '🖥️'], waiting: ['#f0f4ee', '#cfd6cc', '🕒', '🪑'],
    walk: ['#e6f5ff', '#c9c3b4', '🚦', '🚶'], taxi: ['#fff7d1', '#b4b6b8', '🚖', '🚕'], train: ['#e2edff', '#b9c1ca', '🏙️', '🚝'],
    boat: ['#dcf3ff', '#7fc3e0', '🌊', '⛴️'], bike: ['#e4f6ff', '#a8d49a', '🌤️', '🚲'], plane: ['#dceeff', '#c3c9d0', '☁️', '✈️']
  };
  // a car seen from the side (front on the right): back = shadow, inside and headrests (behind the friends), front = body with window holes, so seated friends show from the chest up
  const car = (body, dark, extra = '') => ({seats: [[.47, .773, .74], [.725, .75, .7]], belt: true,
    back: `<ellipse cx="200" cy="276" rx="178" ry="11" fill="#0000001f"/><path d="M96 196 C108 150 124 104 142 90 Q152 82 168 82 H276 Q294 82 306 94 L352 196 Z" fill="#c5d3e6"/>
      <rect x="152" y="104" width="66" height="54" rx="24" fill="#97aacb"/><rect x="266" y="106" width="44" height="46" rx="18" fill="#97aacb"/>`,
    front: `${extra}<path fill-rule="evenodd" fill="${body}" stroke="${dark}" stroke-width="3" stroke-linejoin="round" d="M96 196 C108 150 124 104 142 90 Q152 82 168 82 H276 Q294 82 306 94 L352 196 Z M128 190 L148 120 Q152 104 168 104 H240 V190 Z M256 104 H284 Q296 104 302 114 L332 190 H256 Z"/>
      <path fill="#ffffff70" d="M222 110 H234 V128 Z M262 112 H274 L262 136 Z"/>
      <path fill="${body}" stroke="${dark}" stroke-width="3" stroke-linejoin="round" d="M22 220 Q22 196 48 192 L120 186 H350 Q378 188 382 214 V238 Q382 256 362 256 H42 Q22 256 22 240 Z"/>
      <path d="M248 194 V250 M30 222 H374" stroke="${dark}" stroke-width="3" fill="none"/><rect x="206" y="204" width="28" height="8" rx="4" fill="${dark}"/>
      <rect x="18" y="238" width="368" height="12" rx="6" fill="#6b7480"/><ellipse cx="372" cy="210" rx="9" ry="7" fill="#fff6c8" stroke="${dark}" stroke-width="2"/><rect x="22" y="204" width="12" height="16" rx="4" fill="#ff6b5e"/>
      ${[110, 300].map(x => `<circle cx="${x}" cy="252" r="38" fill="${dark}"/><circle cx="${x}" cy="256" r="29" fill="#2f3438"/><circle cx="${x}" cy="256" r="15" fill="#dfe5ea"/><circle cx="${x}" cy="256" r="5" fill="#9aa4ad"/>`).join('')}`});
  // a seat belt drawn on a seated friend (in the friend's own picture space, so it moves and turns with them; the car door hides its lower end)
  const BELT = '<svg class="belt" viewBox="14 -52 222 404" aria-hidden="true"><path d="M178 166 L60 218" stroke="#3d4a63" stroke-width="15" stroke-linecap="round"/><path d="M178 166 L60 218" stroke="#7184a8" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10"/></svg>';
  // the seat nearest to a point (x, y as 0..1 of the picture), or -1 when none is close enough to snap into
  const seatAt = (place, x, y) => { const ss = SCENES[place]?.seats || []; let best = -1, d = .14;
    ss.forEach(([sx, sy], k) => { const e = Math.hypot(sx - x, (sy - y) * .75); if (e < d) { d = e; best = k; } }); return best; };
  // library bookshelves full of coloured books (drawn, not an emoji sign), from x0 to x1 on the wall
  function shelves(x0, x1) {
    const W = [10, 14, 8, 12, 16, 9, 13, 11, 15, 10], H = [30, 26, 33, 28, 31, 25, 32, 29], C = ['#e8574b', '#4f8fd8', '#f2b33d', '#5bb77a', '#9b6fd1', '#f08a4b', '#3fb3b3', '#d9607f'];
    let out = `<rect x="${x0}" y="26" width="${x1 - x0}" height="188" rx="6" fill="#a8774f"/><rect x="${x0 + 8}" y="34" width="${x1 - x0 - 16}" height="172" fill="#6e4a2f"/>`, n = 0;
    for (let row = 0; row < 4; row++) { const base = 76 + row * 43; out += `<rect x="${x0}" y="${base}" width="${x1 - x0}" height="6" fill="#a8774f"/>`;
      for (let x = x0 + 12; ; n++) { const w = W[n % W.length], h = H[(n * 3) % H.length]; if (x + w > x1 - 12) break; out += `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="1.5" fill="${C[(n * 5) % C.length]}"/>`; x += w + 1.5; } }
    return out;
  }
  const DESK = '<rect x="214" y="150" width="172" height="108" rx="6" fill="#b98a5e"/><rect x="206" y="140" width="188" height="16" rx="5" fill="#d7a878"/><rect x="246" y="176" width="70" height="12" rx="4" fill="#3b2a1d"/><path d="M281 196 v22 m-10 -10 l10 10 l10 -10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="330" y="100" width="48" height="34" rx="4" fill="#3d4a63"/><rect x="335" y="105" width="38" height="24" rx="2" fill="#a9d4f5"/><rect x="350" y="134" width="8" height="8" fill="#3d4a63"/>';
  // scenes that show the action itself: the place is drawn big, the first friend sits in it (seat: x, y, size) and `front` covers the legs
  const SCENES = {
    car: car('#e8463b', '#c9372d'),
    library: {back: shelves(20, 380)},
    libdesk: {back: shelves(20, 196) + DESK},
    taxi: car('#f6c431', '#c99a12', '<rect x="196" y="64" width="54" height="20" rx="6" fill="#fff3b0" stroke="#c99a12" stroke-width="3"/>')
  };
  const TRANSPORT = ['walk', 'car', 'bus', 'taxi', 'train', 'boat', 'bike', 'plane']; // shown in their own palette tab
  const FEELS = {happy: '😊', calm: '😌', proud: '🥰', excited: '🤩', surprised: '😮', worried: '😟', scared: '😨', sad: '😢', angry: '😠', frustrated: '😣', shy: '😳'};
  const HARD = ['worried', 'scared', 'sad', 'angry', 'frustrated', 'shy'];
  const PROPS = ['🎮', '📖', '💳', '🎧', '🧸', '📚', '🎒', '🪥', '🦷', '✂️', '💡', '⏰', '🍎', '🥪', '🎁', '🎂', '🎈', '🧩', '🖍️', '🛁', '🚽', '👟', '🧥', '☂️', '🔊', '🤫', '✋', '👍', '⭐', '❤️', '🫂', '💊', '🩹'];
  const SAYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  // rules a story can show on every page (not a step of the flow); the parent's own rules are {id: 'c-…', text}
  const NO = ['strangers', 'dogs']; // "no" rules get a red no-sign over their picture
  const RULES = {hand: '👫', stay: '🧍', strangers: '🗣️', dogs: '🐕', road: '🚦', seatbelt: '💺', wait: '⏳', quiet: '🤫', touch: '✋', help: '🙋'};
  // ready-made stories: per page [place, feeling, things, a second friend]; a travel page has no fixed words, they follow the transport chosen
  const TEMPLATES = {
    dentist: [['home', null, ['🪥']], ['car', null, []], ['waiting', null, ['🧸', '📚']], ['dentist', 'worried', ['💡']], ['dentist', 'calm', ['🦷']], ['home', 'proud', ['⭐']]],
    haircut: [['haircut', null, []], ['car', null, []], ['haircut', null, ['🧥']], ['haircut', 'worried', ['✂️', '🔊']], ['haircut', 'calm', ['🎧']], ['home', 'happy', ['⭐']]],
    school: [['home', null, ['🎒']], ['bus', null, ['🎒']], ['school', 'worried', []], ['school', null, [], 'milo'], ['school', null, ['📚', '🖍️']], ['home', 'proud', ['⭐']]],
    library: [['home', null, ['📚', '🎧']], ['car', null, []], ['libdesk', null, ['📚', '🎮']], ['library', 'calm', ['🎧']], ['library', null, ['📖', '🎮']], ['libdesk', 'happy', ['💳', '📚']]],
    party: [['party', 'excited', ['🎁']], ['car', null, ['🎁']], ['party', 'surprised', ['🎈', '🔊']], ['party', 'calm', ['🎧']], ['party', null, ['🎂'], 'luna'], ['home', 'happy', ['⭐']]]
  };
  const TPL_RULES = {library: ['quiet', 'stay']}; // rules a ready-made story starts with
  const PROP_SPOTS = [[.8, .56], [.62, .56], [.48, .2]]; // clear of the wall sign (right, top) and the floor thing (bottom right)
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  // a page: a place, things placed on it (x, y as 0..1 of the picture; friends stand on y), and its words
  function page(hero, place = 'home', feel = null, props = [], extra = null) {
    const seat = SCENES[place]?.seats?.[0];
    const items = [seat ? {t: 'friend', v: hero, x: seat[0], y: seat[1], s: seat[2], f: 1, seat: 0} : {t: 'friend', v: hero, x: .34, y: .94, s: 1, f: 1}];
    if (extra) items.push({t: 'friend', v: extra, x: .6, y: .94, s: .92, f: -1});
    if (feel) items.push({t: 'feel', v: feel, x: .14, y: .22, s: 1, f: 1});
    props.forEach((p, i) => { const [x, y] = PROP_SPOTS[i % PROP_SPOTS.length]; items.push({t: 'prop', v: p, x, y, s: 1, f: 1}); });
    return {place, items, text: '', auto: true};
  }
  // the rules a story picked, in order, skipping ids no longer in the list (an own rule deleted later)
  const ruleList = (ids, own, t) => (ids || []).map(id => RULES[id] ? {id, icon: RULES[id], text: t('rule.' + id), own: false, no: NO.includes(id)}
    : (r => r && {id, icon: '⭐', text: r.text, own: true})(own.find(r => r.id === id))).filter(Boolean);
  const addOwn = (own, text) => (text = String(text).trim()) ? {id: 'c-' + uid(), text} : null;
  const blank = (hero, title) => ({id: uid(), title, friend: hero, pages: [page(hero)], updated: Date.now()});
  function fromTemplate(id, hero, t) {
    const pages = TEMPLATES[id].map(([pl, fe, pr, ex], i) => Object.assign(page(hero, pl, fe, pr, ex && ex !== hero ? ex : null), TRANSPORT.includes(pl) ? {} : {text: t(`tpl.${id}.${i + 1}`), auto: false}));
    return Object.assign({id: uid(), title: t(`tpl.${id}.title`), friend: hero, pages, updated: Date.now()}, TPL_RULES[id] ? {rules: [...TPL_RULES[id]]} : {});
  }
  // words written from what is on the page: the first friend is "me", others are "with me"; a hard feeling adds a calming step
  // a travel page names where the trip goes (the next real place, not the waiting room) and starts with "First," or "Then"
  const DEST = p => !TRANSPORT.includes(p) && p !== 'waiting' && p !== 'libdesk'; // trips end at a real place: skip the waiting room and the library desk
  function suggest(pg, t, nameOf, pages = [pg]) {
    const friends = pg.items.filter(i => i.t === 'friend'), feel = pg.items.find(i => i.t === 'feel'), i = pages.indexOf(pg);
    const to = TRANSPORT.includes(pg.place) && pages.slice(i + 1).find(p => DEST(p.place))?.place;
    const out = [to ? t(pages.slice(0, i).some(p => TRANSPORT.includes(p.place)) ? 'story.then' : 'story.first', {s: t('story.ride.' + pg.place, {to: t('story.to.' + to)})}) : t('story.go.' + pg.place)];
    friends.slice(1).forEach(f => out.push(t('story.with', {name: nameOf(f.v)})));
    if (feel) { out.push(t('story.feel.' + feel.v)); if (HARD.includes(feel.v)) out.push(t('story.cope')); }
    return out.join(' ');
  }
  const keys = () => [...Object.keys(PLACES).flatMap(p => ['story.place.' + p, 'story.go.' + p, TRANSPORT.includes(p) ? 'story.ride.' + p : DEST(p) ? 'story.to.' + p : null].filter(Boolean)), 'story.first', 'story.then', ...Object.keys(FEELS).map(f => 'story.feel.' + f), 'story.cope', 'story.with',
    ...SAYS.map(n => 'story.say.' + n), ...Object.keys(RULES).map(r => 'rule.' + r), ...Object.entries(TEMPLATES).flatMap(([id, ps]) => ['tpl.' + id + '.title', ...ps.flatMap(([pl], i) => TRANSPORT.includes(pl) ? [] : [`tpl.${id}.${i + 1}`])])];
  window.PoggStories = {PLACES, SCENES, BELT, seatAt, TRANSPORT, FEELS, HARD, PROPS, SAYS, RULES, ruleList, addOwn, TEMPLATES, page, blank, fromTemplate, suggest, keys};

  if (typeof document === 'undefined' || !document.getElementById('storyApp')) return;

  /* ---------------- the page ---------------- */
  const I = window.PoggI18n, T = (k, v) => I.t(k, v), C = window.PoggCharacters, S = window.PoggStories;
  const $ = id => document.getElementById(id), app = $('storyApp');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const friendOf = id => C.catalog.find(c => c.id === id) || C.catalog[0];
  const nameOf = id => friendOf(id).name;
  const KEY = 'pogg-v2-stories';
  let stories = [];
  try { stories = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(stories)) stories = []; } catch { stories = []; }
  const RKEY = 'pogg-v2-rules'; // the parent's own rules, shared by every story of this player
  let own = [];
  try { own = JSON.parse(localStorage.getItem(RKEY) || '[]'); if (!Array.isArray(own)) own = []; } catch { own = []; }
  const saveOwn = () => { try { localStorage.setItem(RKEY, JSON.stringify(own)); } catch { alert(T('st.savefail')); } };
  const rulesBar = story => { const rs = S.ruleList(story.rules, own, T);
    return rs.length ? `<div class="st-rules${rs.length > 4 ? ' many' : ''}"><b>✋ ${T('st.rules')}</b><ul>${rs.map(r => `<li${r.no ? ' class="no"' : ''}><i>${r.icon}</i><span>${esc(r.text)}</span></li>`).join('')}</ul></div>` : ''; };
  let saveTimer;
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(stories)); } catch {} }, 250); };
  let hero = (() => { try { return JSON.parse(localStorage.getItem('pogg-v2-character')) || 'pogg'; } catch { return 'pogg'; } })();
  if (!C.catalog.some(c => c.id === hero)) hero = 'pogg';
  let n = 0; // unique id prefix for every drawn friend
  const art = id => C.art(friendOf(id), `s${n++}-`);
  const words = (pg, story = editing) => pg.auto ? S.suggest(pg, T, nameOf, story?.pages) : pg.text;

  function scene(pg) {
    const [wall, floor, sign, thing] = S.PLACES[pg.place] || S.PLACES.home, sc = S.SCENES[pg.place];
    const back = `<svg class="pl" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><rect width="400" height="300" fill="${wall}"/><rect y="214" width="400" height="86" fill="${floor}"/><rect y="210" width="400" height="6" fill="#fff" opacity=".6"/>
      ${sc ? sc.back : `<rect x="250" y="34" width="96" height="78" rx="10" fill="#fff" stroke="#00000014" stroke-width="3"/><text x="298" y="88" font-size="46" text-anchor="middle">${sign}</text><text x="352" y="268" font-size="54" text-anchor="middle">${thing}</text>`}</svg>`;
    const front = sc?.front ? `<svg class="pl pl-front" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">${sc.front}</svg>` : '';
    const order = pg.items.map((it, i) => [it, i]).sort((a, b) => (a[0].t !== 'friend') - (b[0].t !== 'friend')); // friends, then the front of the scene, then the rest
    const nf = order.findIndex(([it]) => it.t !== 'friend'), at = nf < 0 ? order.length : nf;
    return back + order.map(([it, i], k) => (k === at ? front : '') + item(it, i, sc)).join('') + (at === order.length ? front : '');
  }
  function item(it, i, sc) {
      const st = `left:${it.x * 100}%;top:${it.y * 100}%;--s:${it.s};--f:${it.f}`;
      if (it.t === 'friend') return `<div class="si si-friend" data-i="${i}" style="${st}">${art(it.v)}${sc?.belt && it.seat != null ? S.BELT : ''}</div>`;
      if (it.t === 'feel') return `<div class="si si-feel" data-i="${i}" style="${st}"><span>${S.FEELS[it.v]}</span><small>${esc(I.word(it.v))}</small></div>`;
      return `<div class="si si-prop${sc && !sc.seats ? ' on-art' : ''}" data-i="${i}" style="${st}">${it.v}</div>`; // a white disc keeps it readable on drawn scenery
  }
  const canvas = (pg, cls = '') => `<div class="pg ${cls}">${scene(pg)}</div>`;

  /* ---------- library ---------- */
  const pagesOf = n => n === 1 ? T('st.onepage') : T('st.pages', {n});
  function library() {
    editing = null;
    const mine = stories.slice().sort((a, b) => b.updated - a.updated).map(s => `<article class="st-card st-mine">
      <button type="button" class="st-thumb" data-edit="${s.id}" aria-label="${T('st.edit')}: ${esc(s.title)}">${canvas(s.pages[0])}</button><b>${esc(s.title)}</b><small>${pagesOf(s.pages.length)}</small>
      <div class="st-acts"><button type="button" class="st-go" data-read="${s.id}">📖 ${T('st.read')}</button><button type="button" data-edit="${s.id}" aria-label="${T('st.edit')}" title="${T('st.edit')}">✏️</button><button type="button" data-print="${s.id}" aria-label="${T('st.print')}" title="${T('st.print')}">🖨️</button><button type="button" class="del" data-del="${s.id}" aria-label="${T('st.delete')}" title="${T('st.delete')}">🗑️</button></div></article>`).join('');
    app.innerHTML = `<header class="st-top st-libtop"><a class="st-back" href="v4.html">🏠 ${T('st.back')}</a><div class="st-head"><h1>🧩 ${T('st.title')}</h1><p class="st-sub">${T('st.sub')}</p></div></header>
      ${mine ? `<section><h2>${T('st.mine')}</h2><div class="st-grid">${mine}</div></section>` : ''}
      <section class="st-make"><h2>${T('st.make')}</h2>
        <p class="st-hint2">${T('st.templates')}</p><div class="st-grid" id="stStarts"></div></section>
      <p class="st-tipline">💡 ${T('st.tip')}</p>`;
    drawStarts();
    app.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => edit(b.dataset.edit));
    app.querySelectorAll('[data-read]').forEach(b => b.onclick = () => read(find(b.dataset.read)));
    app.querySelectorAll('[data-print]').forEach(b => b.onclick = () => print(find(b.dataset.print)));
    app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (confirm(T('st.confirmdel'))) { stories = stories.filter(s => s.id !== b.dataset.del); save(); library(); } });
    window.scrollTo(0, 0);
  }
  // blank + ready-made starts, drawn with the chosen friend; each thumbnail shows the story's main place (not home, travel or the waiting room)
  function drawStarts() {
    const box = $('stStarts');
    box.innerHTML = `<button type="button" class="st-card st-blank" id="stNew"><div class="st-thumb st-plus">＋</div><b>${T('st.new')}</b></button>` + Object.keys(S.TEMPLATES).map(id => {
      const ps = S.TEMPLATES[id], p = ps.find(q => !S.TRANSPORT.includes(q[0]) && q[0] !== 'home' && q[0] !== 'waiting') || ps[0];
      return `<button type="button" class="st-card st-tpl" data-tpl="${id}"><div class="st-thumb">${canvas(S.page(hero, p[0], null, p[2]))}</div><b>${esc(T('tpl.' + id + '.title'))}</b><small>${pagesOf(ps.length)}</small></button>`; }).join('');
    $('stNew').onclick = () => pickFriend(h => S.blank(h, T('st.untitled')));
    box.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => pickFriend(h => S.fromTemplate(b.dataset.tpl, h, T)));
  }
  // after choosing how to start: who is the story about? the friend picked makes the story and opens it
  const picker = document.createElement('dialog'); picker.className = 'st-pick'; document.body.append(picker);
  function pickFriend(make) {
    picker.innerHTML = `<button type="button" class="st-x" aria-label="${T('st.close')}">×</button><h2>${T('st.who')}</h2>
      <div class="st-pickgrid">${C.catalog.map(c => `<button type="button" data-hero="${c.id}" aria-pressed="${c.id === hero}">${C.art(c, 'k-' + c.id + '-')}<span>${c.name}</span></button>`).join('')}</div>`;
    picker.querySelector('.st-x').onclick = () => picker.close();
    picker.querySelectorAll('[data-hero]').forEach(b => b.onclick = () => { hero = b.dataset.hero; picker.close(); const s = make(hero); stories.push(s); save(); edit(s.id); });
    picker.showModal(); picker.querySelector('[aria-pressed=true]')?.focus();
  }
  const find = id => stories.find(s => s.id === id);

  /* ---------- editor ---------- */
  let editing = null, at = 0, sel = -1, tab = 'friends';
  const cur = () => editing.pages[at];
  const touch = () => { editing.updated = Date.now(); save(); };
  const TABS = {friends: '👫', places: '🏠', transport: '🚗', feelings: '😊', things: '🧸', words: '💬', rules: '✋'};
  // editor: title bar, the steps as a flow on top, then the side panel (icon tabs) beside the picture with its words right under it
  function edit(id) {
    editing = find(id); at = 0; sel = -1;
    app.innerHTML = `<header class="st-top st-edtop"><button type="button" class="st-back" id="stLib">← ${T('st.stories')}</button>
      <input id="stTitle" class="st-title" aria-label="${T('st.titlelabel')}" value="${esc(editing.title)}" maxlength="60">
      <button type="button" class="st-rulesbtn" id="stRulesBtn"></button><button type="button" class="st-btn" id="stRead">📖 ${T('st.read')}</button><button type="button" class="st-btn" id="stPrint">🖨️ ${T('st.print')}</button></header>
      <nav class="st-strip" id="stStrip"></nav>
      <div class="st-ed">
        <aside class="st-pal"><div class="st-tabs" role="tablist">${Object.entries(TABS).map(([k, ic]) => `<button type="button" role="tab" data-tab="${k}"><i>${ic}</i><span>${T('st.tab.' + k)}</span></button>`).join('')}</div>
          <div class="st-palbody"><p class="st-hint"></p><div class="st-items" id="stItems"></div></div></aside>
        <main class="st-main"><div class="st-stepbar"><b id="stStepN"></b><span class="st-pacts" id="stPacts"></span></div>
          <div class="st-stagewrap"><div class="st-stage" id="stStage"></div><div class="st-tools" id="stTools" hidden><button type="button" data-tool="smaller" aria-label="${T('st.smaller')}">➖</button><button type="button" data-tool="bigger" aria-label="${T('st.bigger')}">➕</button><button type="button" data-tool="flip" aria-label="${T('st.flip')}">↔️</button><button type="button" data-tool="remove" aria-label="${T('st.remove')}">🗑️</button></div></div>
          <div class="st-cap"><div class="st-caphead"><label for="stText">${T('st.caption')}</label><button type="button" class="st-sug" id="stSuggest">✨ ${T('st.suggest')}</button></div><textarea id="stText" rows="2"></textarea></div></main>
      </div>`;
    $('stLib').onclick = library;
    $('stTitle').oninput = e => { editing.title = e.target.value || T('st.untitled'); touch(); };
    $('stRead').onclick = () => read(editing);
    $('stPrint').onclick = () => print(editing);
    $('stRulesBtn').onclick = () => { tab = 'rules'; drawPalette(); app.querySelector('.st-pal').scrollIntoView({block: 'nearest', behavior: 'smooth'}); };
    $('stText').oninput = e => { cur().text = e.target.value; cur().auto = false; touch(); drawStrip(); };
    $('stSuggest').onclick = () => { cur().auto = true; touch(); drawText(); drawStrip(); };
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; drawPalette(); });
    app.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => tool(b.dataset.tool));
    drawPalette(); drawAll(); window.scrollTo(0, 0);
  }
  const drawRulesBtn = () => { const n = S.ruleList(editing.rules, own, T).length; $('stRulesBtn').innerHTML = `✋ ${T('st.tab.rules')} <b>${n}</b>`; };
  function drawAll() { drawStage(); drawText(); drawStrip(); drawRulesBtn(); }
  function drawText() { $('stText').value = words(cur()); }
  function drawStage() {
    const st = $('stStage'); st.innerHTML = canvas(cur(), 'edit');
    const pg = st.querySelector('.pg'); pg.id = 'stCanvas';
    pg.querySelectorAll('.si').forEach(el => { if (+el.dataset.i === sel) el.classList.add('sel'); el.addEventListener('pointerdown', e => moveItem(e, el, pg)); });
    pg.addEventListener('pointerdown', e => { if (e.target === pg || e.target.closest('.pl')) { sel = -1; drawStage(); } });
    $('stTools').hidden = sel < 0;
  }
  function drawStrip() {
    const s = $('stStrip'), n = editing.pages.length;
    s.innerHTML = editing.pages.map((pg, i) => `<button type="button" class="st-pthumb${i === at ? ' on' : ''}" data-p="${i}" aria-label="${T('st.page', {n: i + 1})}" aria-current="${i === at}">${canvas(pg)}<span>${i + 1}</span></button>`).join('')
      + `<button type="button" class="st-addstep" data-pa="add">＋<span>${T('st.addpage')}</span></button>`;
    $('stStepN').textContent = `${T('st.page', {n: at + 1})} / ${n}`;
    $('stPacts').innerHTML = [['dup', '⧉', 'st.duppage', false], ['left', '◀', 'st.left', at === 0], ['right', '▶', 'st.right', at === n - 1], ['del', '🗑️', 'st.delpage', n < 2]]
      .map(([k, ic, lab, off]) => `<button type="button" data-pa="${k}" aria-label="${T(lab)}" title="${T(lab)}" ${off ? 'disabled' : ''}>${ic}</button>`).join('');
    s.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { at = +b.dataset.p; sel = -1; drawAll(); });
    app.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => pageAct(b.dataset.pa));
    s.querySelector('.on')?.scrollIntoView({block: 'nearest', inline: 'nearest'});
  }
  function pageAct(a) {
    const ps = editing.pages;
    if (a === 'add') { ps.splice(at + 1, 0, S.page(editing.friend, cur().place)); at++; }
    if (a === 'dup') { ps.splice(at + 1, 0, JSON.parse(JSON.stringify(cur()))); at++; }
    if (a === 'del' && ps.length > 1) { ps.splice(at, 1); at = Math.min(at, ps.length - 1); }
    if (a === 'left' && at > 0) { [ps[at - 1], ps[at]] = [ps[at], ps[at - 1]]; at--; }
    if (a === 'right' && at < ps.length - 1) { [ps[at + 1], ps[at]] = [ps[at], ps[at + 1]]; at++; }
    sel = -1; touch(); drawAll();
  }
  function drawPalette() {
    app.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    const box = $('stItems');
    app.querySelector('.st-hint').textContent = T(tab === 'rules' ? 'st.ruleshint' : 'st.drag');
    if (tab === 'rules') return drawRules(box);
    const list = tab === 'friends' ? C.catalog.map(c => ({t: 'friend', v: c.id, html: C.art(c, 'p-' + c.id + '-'), label: c.name}))
      : tab === 'places' || tab === 'transport' ? Object.entries(S.PLACES).filter(([id]) => S.TRANSPORT.includes(id) === (tab === 'transport')).map(([id, p]) => ({t: 'place', v: id, html: `<i style="background:${p[0]}">${p[3]}</i>`, label: T('story.place.' + id)}))
      : tab === 'feelings' ? Object.entries(S.FEELS).map(([id, e]) => ({t: 'feel', v: id, html: `<i>${e}</i>`, label: I.word(id)}))
      : tab === 'things' ? S.PROPS.map(p => ({t: 'prop', v: p, html: `<i>${p}</i>`, label: ''}))
      : S.SAYS.map(n => ({t: 'say', v: n, html: '', label: T('story.say.' + n)}));
    box.className = 'st-items st-k-' + (tab === 'transport' ? 'places' : tab);
    box.innerHTML = list.map((x, i) => `<button type="button" class="st-it" data-k="${i}" ${x.label ? `aria-label="${esc(x.label)}"` : ''}>${x.html}${x.label ? `<span>${esc(x.label)}</span>` : ''}</button>`).join('');
    box.querySelectorAll('.st-it').forEach(b => b.addEventListener('pointerdown', e => dragNew(e, b, list[+b.dataset.k])));
  }

  // the rules tab: every rule in the list is a switch for this story; the parent can add and delete their own
  function drawRules(box) {
    const on = new Set(editing.rules || []), all = [...Object.keys(S.RULES), ...own.map(r => r.id)];
    box.className = 'st-items st-k-rules';
    box.innerHTML = S.ruleList(all, own, T).map(r => `<div class="st-rule"><button type="button" class="st-it" data-rule="${esc(r.id)}" aria-pressed="${on.has(r.id)}"><i>${r.icon}</i><span>${esc(r.text)}</span></button>${r.own ? `<button type="button" class="st-rdel" data-rdel="${esc(r.id)}" aria-label="${T('st.ruledel')}">✕</button>` : ''}</div>`).join('')
      + `<form class="st-radd"><input id="stRuleNew" maxlength="80" placeholder="${T('st.rulenew')}" aria-label="${T('st.rulenew')}"><button type="submit">＋ ${T('st.ruleadd')}</button></form>`;
    const done = () => { touch(); drawRules(box); drawRulesBtn(); };
    box.querySelectorAll('[data-rule]').forEach(b => b.onclick = () => { const id = b.dataset.rule, rs = editing.rules || []; editing.rules = on.has(id) ? rs.filter(k => k !== id) : [...rs, id]; done(); }); // keep the order picked
    box.querySelectorAll('[data-rdel]').forEach(b => b.onclick = () => { if (!confirm(T('st.ruledelq'))) return; const id = b.dataset.rdel;
      own = own.filter(r => r.id !== id); saveOwn(); stories.forEach(s => { if (s.rules) s.rules = s.rules.filter(k => k !== id); }); done(); });
    box.querySelector('form').onsubmit = e => { e.preventDefault(); const r = S.addOwn(own, $('stRuleNew').value); if (!r) return;
      own.push(r); saveOwn(); editing.rules = [...(editing.rules || []), r.id]; done(); $('stRuleNew').focus(); };
  }

  /* drag from the palette (pointer events, so touch screens work too); a tap adds it in a default spot */
  function dragNew(e, btn, item) {
    if (e.button > 0) return;
    const x0 = e.clientX, y0 = e.clientY; let ghost = null;
    btn.setPointerCapture?.(e.pointerId);
    const move = ev => {
      if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!ghost) { ghost = document.createElement('div'); ghost.className = 'st-ghost'; ghost.innerHTML = item.t === 'say' ? `<b>${esc(item.label)}</b>` : btn.innerHTML; document.body.append(ghost); }
      ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
      $('stCanvas')?.classList.toggle('hot', !!document.elementFromPoint(ev.clientX, ev.clientY)?.closest('#stCanvas, .st-cap'));
    };
    const up = ev => {
      btn.removeEventListener('pointermove', move); btn.removeEventListener('pointerup', up); btn.removeEventListener('pointercancel', up);
      $('stCanvas')?.classList.remove('hot');
      if (!ghost) { add(item, null); return; }
      ghost.remove();
      const hit = document.elementFromPoint(ev.clientX, ev.clientY), pg = hit?.closest('#stCanvas');
      if (pg) { const r = pg.getBoundingClientRect(); add(item, [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height]); }
      else if (hit?.closest('.st-cap') && item.t === 'say') add(item, null);
    };
    btn.addEventListener('pointermove', move); btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
  }
  const clamp = v => Math.max(.04, Math.min(.98, v));
  function add(item, pos) {
    const pg = cur();
    if (item.t === 'place') { pg.place = item.v; const ss = S.SCENES[item.v]?.seats;
      pg.items.filter(i => i.t === 'friend').forEach((f, k) => { if (ss?.[k]) Object.assign(f, {x: ss[k][0], y: ss[k][1], s: ss[k][2], seat: k}); else if (f.seat != null) { delete f.seat; Object.assign(f, {y: .94, s: 1}); } }); }
    else if (item.t === 'say') { const w = T('story.say.' + item.v); pg.text = ((pg.auto ? words(pg) : pg.text) + ' ' + w).trim(); pg.auto = false; }
    else {
      if (item.t === 'friend' && !pg.items.some(i => i.t === 'friend')) editing.friend = editing.friend || item.v;
      const [x, y] = pos || (item.t === 'friend' ? [.3 + .22 * pg.items.filter(i => i.t === 'friend').length % 3, .94] : item.t === 'feel' ? [.14, .22] : [.78, .4]);
      pg.items.push({t: item.t, v: item.v, x: clamp(x), y: clamp(y), s: 1, f: 1}); sel = pg.items.length - 1;
      if (item.t === 'friend') seatIn(pg, pg.items[sel], pos ? S.seatAt(pg.place, x, y) : (S.SCENES[pg.place]?.seats || []).findIndex((_, k) => !pg.items.some(f => f.seat === k)));
    }
    touch(); drawAll();
  }
  // put a friend into seat k of the page's scene (pushing out whoever sat there), or take them out of their seat when k < 0
  function seatIn(pg, f, k) {
    const ss = S.SCENES[pg.place]?.seats;
    if (!ss || k < 0) { if (f.seat != null) { delete f.seat; f.s = 1; } return; }
    pg.items.forEach(o => { if (o !== f && o.seat === k) { delete o.seat; Object.assign(o, {y: .94, s: 1}); } });
    Object.assign(f, {x: ss[k][0], y: ss[k][1], s: ss[k][2], seat: k});
  }
  // move a placed thing; a tap selects it for the size / turn / remove buttons
  function moveItem(e, el, pg) {
    e.stopPropagation(); e.preventDefault();
    const i = +el.dataset.i, it = cur().items[i], r = pg.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, ix = it.x, iy = it.y;
    sel = i; pg.querySelectorAll('.si').forEach(s => s.classList.toggle('sel', s === el)); $('stTools').hidden = false;
    el.setPointerCapture?.(e.pointerId);
    const move = ev => { it.x = clamp(ix + (ev.clientX - x0) / r.width); it.y = clamp(iy + (ev.clientY - y0) / r.height); el.style.left = it.x * 100 + '%'; el.style.top = it.y * 100 + '%'; };
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      if (it.t === 'friend' && S.SCENES[cur().place]) { const was = it.seat; seatIn(cur(), it, S.seatAt(cur().place, it.x, it.y)); if (it.seat !== was) { touch(); drawAll(); return; } }
      touch(); drawStrip(); if (cur().auto) drawText(); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  function tool(name) {
    const it = cur().items[sel]; if (!it) return;
    if (name === 'bigger') it.s = Math.min(2.2, +(it.s * 1.15).toFixed(2));
    if (name === 'smaller') it.s = Math.max(.4, +(it.s / 1.15).toFixed(2));
    if (name === 'flip') it.f = -it.f;
    if (name === 'remove') { cur().items.splice(sel, 1); sel = -1; }
    touch(); drawAll();
  }
  document.addEventListener('keydown', e => { if (editing && sel >= 0 && /^(Delete|Backspace)$/.test(e.key) && !e.target.closest('input, textarea')) tool('remove'); });

  /* ---------- read with the child ---------- */
  const reader = document.createElement('dialog'); reader.className = 'st-reader'; document.body.append(reader);
  const voice = {en: 'en-US', fr: 'fr-FR', pt: 'pt-BR'}[I.lang] || 'en-US';
  function speak(text) { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = voice; u.rate = .85; speechSynthesis.speak(u); }
  function read(story, i = -1) {
    const last = story.pages.length, end = i >= last;
    const body = i < 0 ? cover(story) : end ? `<div class="st-end">⭐<b>${T('st.theend')}</b>⭐</div>` : `${canvas(story.pages[i])}<p class="st-words">${esc(words(story.pages[i], story))}</p>${rulesBar(story)}`;
    reader.innerHTML = `<button type="button" class="st-x" aria-label="${T('st.close')}">×</button><div class="st-rbody">${body}</div>
      <div class="st-rnav"><button type="button" data-go="-1" aria-label="${T('st.prev')}" ${i < 0 ? 'disabled' : ''}>◀</button>
      ${i >= 0 && !end ? `<button type="button" class="st-say" aria-label="${T('st.listen')}">🔊</button>` : ''}<span>${i < 0 ? '' : end ? '' : `${i + 1} / ${last}`}</span>
      <button type="button" data-go="1" aria-label="${T('st.next')}" ${end ? 'disabled' : ''}>▶</button></div>`;
    reader.querySelector('.st-x').onclick = () => { speechSynthesis?.cancel(); reader.close(); };
    reader.querySelectorAll('[data-go]').forEach(b => b.onclick = () => read(story, i + +b.dataset.go));
    reader.querySelector('.st-say')?.addEventListener('click', () => speak(words(story.pages[i], story)));
    if (!reader.open) reader.showModal();
  }
  reader.addEventListener('keydown', e => { const b = reader.querySelector(e.key === 'ArrowRight' ? '[data-go="1"]' : e.key === 'ArrowLeft' ? '[data-go="-1"]' : null); if (b && !b.disabled) b.click(); });
  const cover = story => `<div class="st-cover"><h2>${esc(story.title)}</h2><div class="st-coverart">${art(story.friend)}</div><p>${T('st.starring', {name: nameOf(story.friend)})}</p>${rulesBar(story)}</div>`;

  /* ---------- print: the story as a flow of numbered steps with arrows, 4 (2x2) or 6 (3x2) on each landscape sheet ---------- */
  const sheet = document.createElement('div'); sheet.id = 'stSheet'; document.body.append(sheet);
  function print(story) {
    const ps = story.pages, per = ps.length <= 4 ? 4 : 6, c = per / 2, sheets = Math.ceil(ps.length / per);
    const step = (pg, i) => { const j = i % per, more = i < ps.length - 1; // ➜ to the next step in the row; a new row starts with a ➜ on its left
      const w = words(pg, story), size = w.length > 170 ? ' xlong' : w.length > 95 ? ' long' : ''; // long captions get smaller type so the sheet still fits one page
      return `<div class="fs${size}${more && (j + 1) % c ? ' to-r' : ''}${j && j % c === 0 ? ' from' : ''}"><b class="fn">${i + 1}</b>${canvas(pg)}<p>${esc(w)}</p></div>`; };
    sheet.innerHTML = Array.from({length: sheets}, (_, k) => `<section class="pp flow" style="--c:${c}"><h2>${esc(story.title)}${sheets > 1 ? ` <small>${k + 1} / ${sheets}</small>` : ''}</h2>
      ${rulesBar(story)}<div class="fg">${ps.slice(k * per, k * per + per).map((pg, j) => step(pg, k * per + j)).join('')}</div></section>`).join('');
    document.title = story.title;
    setTimeout(() => window.print(), 50);
  }
  window.addEventListener('afterprint', () => { sheet.innerHTML = ''; document.title = T('st.title'); });

  document.title = T('st.title');
  library();
})();
