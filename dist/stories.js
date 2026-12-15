/* stories.html: parents build picture stories with Pogg and friends, read them with the child and print them.
   The first part is pure data and helpers (tests/stories.cjs loads it without a DOM); the page code only runs on stories.html. */
(() => {
  // places: wall and floor colours, a framed sign on the wall and one thing on the floor
  const PLACES = {
    home: ['#fdf1dc', '#d9b98f', '🖼️', '🛋️'], bedroom: ['#e6e4fb', '#c7b7a0', '🌙', '🛏️'], bathroom: ['#e1f3f6', '#b9d3d8', '🫧', '🛁'],
    school: ['#fff4cf', '#c9b48f', '🔤', '📚'], park: ['#d9f0ff', '#9fd08a', '☀️', '🌳'], shop: ['#f3f7e3', '#cfd6c0', '🏷️', '🛒'],
    doctor: ['#e8f6ee', '#c4d8cc', '🩺', '🧸'], dentist: ['#e3f4f7', '#c9d9de', '🦷', '🪥'], haircut: ['#fde8ef', '#d8c3c9', '🪞', '💈'],
    car: ['#dff1ff', '#a9b3bd', '🛣️', '🚗'], bus: ['#e8f1ff', '#b3bcc6', '🚏', '🚌'], party: ['#fff0f6', '#e2c9a8', '🎉', '🎈'],
    restaurant: ['#fff3e6', '#d7b896', '🍽️', '🍝'], waiting: ['#f0f4ee', '#cfd6cc', '🕒', '🪑'],
    walk: ['#e6f5ff', '#c9c3b4', '🚦', '🚶'], taxi: ['#fff7d1', '#b4b6b8', '🚖', '🚕'], train: ['#e2edff', '#b9c1ca', '🏙️', '🚝'],
    boat: ['#dcf3ff', '#7fc3e0', '🌊', '⛴️'], bike: ['#e4f6ff', '#a8d49a', '🌤️', '🚲'], plane: ['#dceeff', '#c3c9d0', '☁️', '✈️']
  };
  const TRANSPORT = ['walk', 'car', 'bus', 'taxi', 'train', 'boat', 'bike', 'plane']; // shown in their own palette tab
  const FEELS = {happy: '😊', calm: '😌', proud: '🥰', excited: '🤩', surprised: '😮', worried: '😟', scared: '😨', sad: '😢', angry: '😠', frustrated: '😣', shy: '😳'};
  const HARD = ['worried', 'scared', 'sad', 'angry', 'frustrated', 'shy'];
  const PROPS = ['🎧', '🧸', '📚', '🎒', '🪥', '🦷', '✂️', '💡', '⏰', '🍎', '🥪', '🎁', '🎂', '🎈', '🧩', '🖍️', '🛁', '🚽', '👟', '🧥', '☂️', '🔊', '🤫', '✋', '👍', '⭐', '❤️', '🫂', '💊', '🩹'];
  const SAYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  // rules a story can show on every page (not a step of the flow); the parent's own rules are {id: 'c-…', text}
  const RULES = {hand: '👫', stay: '🧍', strangers: '🙅', dogs: '🐕', road: '🚦', seatbelt: '💺', wait: '⏳', quiet: '🤫', touch: '✋', help: '🙋'};
  // ready-made stories: per page [place, feeling, things, a second friend]; a travel page has no fixed words, they follow the transport chosen
  const TEMPLATES = {
    dentist: [['home', null, ['🪥']], ['car', null, []], ['waiting', null, ['🧸', '📚']], ['dentist', 'worried', ['💡']], ['dentist', 'calm', ['🦷']], ['home', 'proud', ['⭐']]],
    haircut: [['haircut', null, []], ['car', null, []], ['haircut', null, ['🧥']], ['haircut', 'worried', ['✂️', '🔊']], ['haircut', 'calm', ['🎧']], ['home', 'happy', ['⭐']]],
    school: [['home', null, ['🎒']], ['bus', null, ['🎒']], ['school', 'worried', []], ['school', null, [], 'milo'], ['school', null, ['📚', '🖍️']], ['home', 'proud', ['⭐']]],
    party: [['party', 'excited', ['🎁']], ['car', null, ['🎁']], ['party', 'surprised', ['🎈', '🔊']], ['party', 'calm', ['🎧']], ['party', null, ['🎂'], 'luna'], ['home', 'happy', ['⭐']]]
  };
  const PROP_SPOTS = [[.8, .56], [.62, .56], [.48, .2]]; // clear of the wall sign (right, top) and the floor thing (bottom right)
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  // a page: a place, things placed on it (x, y as 0..1 of the picture; friends stand on y), and its words
  function page(hero, place = 'home', feel = null, props = [], extra = null) {
    const items = [{t: 'friend', v: hero, x: .34, y: .94, s: 1, f: 1}];
    if (extra) items.push({t: 'friend', v: extra, x: .6, y: .94, s: .92, f: -1});
    if (feel) items.push({t: 'feel', v: feel, x: .14, y: .22, s: 1, f: 1});
    props.forEach((p, i) => { const [x, y] = PROP_SPOTS[i % PROP_SPOTS.length]; items.push({t: 'prop', v: p, x, y, s: 1, f: 1}); });
    return {place, items, text: '', auto: true};
  }
  // the rules a story picked, in order, skipping ids no longer in the list (an own rule deleted later)
  const ruleList = (ids, own, t) => (ids || []).map(id => RULES[id] ? {id, icon: RULES[id], text: t('rule.' + id), own: false}
    : (r => r && {id, icon: '⭐', text: r.text, own: true})(own.find(r => r.id === id))).filter(Boolean);
  const addOwn = (own, text) => (text = String(text).trim()) ? {id: 'c-' + uid(), text} : null;
  const blank = (hero, title) => ({id: uid(), title, friend: hero, pages: [page(hero)], updated: Date.now()});
  function fromTemplate(id, hero, t) {
    const pages = TEMPLATES[id].map(([pl, fe, pr, ex], i) => Object.assign(page(hero, pl, fe, pr, ex && ex !== hero ? ex : null), TRANSPORT.includes(pl) ? {} : {text: t(`tpl.${id}.${i + 1}`), auto: false}));
    return {id: uid(), title: t(`tpl.${id}.title`), friend: hero, pages, updated: Date.now()};
  }
  // words written from what is on the page: the first friend is "me", others are "with me"; a hard feeling adds a calming step
  function suggest(pg, t, nameOf) {
    const friends = pg.items.filter(i => i.t === 'friend'), feel = pg.items.find(i => i.t === 'feel');
    const out = [t('story.go.' + pg.place)];
    friends.slice(1).forEach(f => out.push(t('story.with', {name: nameOf(f.v)})));
    if (feel) { out.push(t('story.feel.' + feel.v)); if (HARD.includes(feel.v)) out.push(t('story.cope')); }
    return out.join(' ');
  }
  const keys = () => [...Object.keys(PLACES).flatMap(p => ['story.place.' + p, 'story.go.' + p]), ...Object.keys(FEELS).map(f => 'story.feel.' + f), 'story.cope', 'story.with',
    ...SAYS.map(n => 'story.say.' + n), ...Object.keys(RULES).map(r => 'rule.' + r), ...Object.entries(TEMPLATES).flatMap(([id, ps]) => ['tpl.' + id + '.title', ...ps.flatMap(([pl], i) => TRANSPORT.includes(pl) ? [] : [`tpl.${id}.${i + 1}`])])];
  window.PoggStories = {PLACES, TRANSPORT, FEELS, HARD, PROPS, SAYS, RULES, ruleList, addOwn, TEMPLATES, page, blank, fromTemplate, suggest, keys};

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
    return rs.length ? `<div class="st-rules"><b>${T('st.rules')}</b><ul>${rs.map(r => `<li><i>${r.icon}</i>${esc(r.text)}</li>`).join('')}</ul></div>` : ''; };
  let saveTimer;
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(stories)); } catch {} }, 250); };
  let hero = (() => { try { return JSON.parse(localStorage.getItem('pogg-v2-character')) || 'pogg'; } catch { return 'pogg'; } })();
  if (!C.catalog.some(c => c.id === hero)) hero = 'pogg';
  let n = 0; // unique id prefix for every drawn friend
  const art = id => C.art(friendOf(id), `s${n++}-`);
  const words = pg => pg.auto ? S.suggest(pg, T, nameOf) : pg.text;

  function scene(pg) {
    const [wall, floor, sign, thing] = S.PLACES[pg.place] || S.PLACES.home;
    const back = `<svg class="pl" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><rect width="400" height="300" fill="${wall}"/><rect y="214" width="400" height="86" fill="${floor}"/><rect y="210" width="400" height="6" fill="#fff" opacity=".6"/>
      <rect x="250" y="34" width="96" height="78" rx="10" fill="#fff" stroke="#00000014" stroke-width="3"/><text x="298" y="88" font-size="46" text-anchor="middle">${sign}</text><text x="352" y="268" font-size="54" text-anchor="middle">${thing}</text></svg>`;
    return back + pg.items.map((it, i) => {
      const st = `left:${it.x * 100}%;top:${it.y * 100}%;--s:${it.s};--f:${it.f}`;
      if (it.t === 'friend') return `<div class="si si-friend" data-i="${i}" style="${st}">${art(it.v)}</div>`;
      if (it.t === 'feel') return `<div class="si si-feel" data-i="${i}" style="${st}"><span>${S.FEELS[it.v]}</span><small>${esc(I.word(it.v))}</small></div>`;
      return `<div class="si si-prop" data-i="${i}" style="${st}">${it.v}</div>`;
    }).join('');
  }
  const canvas = (pg, cls = '') => `<div class="pg ${cls}">${scene(pg)}</div>`;

  /* ---------- library ---------- */
  function library() {
    editing = null;
    const tpl = Object.keys(S.TEMPLATES).map(id => { const p = S.TEMPLATES[id].find(q => !S.TRANSPORT.includes(q[0]));
      return `<button type="button" class="st-card st-tpl" data-tpl="${id}"><div class="st-thumb">${canvas(S.page(hero, p[0], p[1], p[2]))}</div><b>${esc(T('tpl.' + id + '.title'))}</b><small>${T('st.pages', {n: S.TEMPLATES[id].length})}</small></button>`; }).join('');
    const mine = stories.slice().sort((a, b) => b.updated - a.updated).map(s => `<div class="st-card st-mine"><div class="st-thumb">${canvas(s.pages[0])}</div><b>${esc(s.title)}</b><small>${T('st.pages', {n: s.pages.length})}</small>
      <div class="st-acts"><button type="button" data-edit="${s.id}">✏️ ${T('st.edit')}</button><button type="button" data-read="${s.id}">📖 ${T('st.read')}</button><button type="button" data-print="${s.id}">🖨️ ${T('st.print')}</button><button type="button" class="del" data-del="${s.id}" aria-label="${T('st.delete')}">🗑️</button></div></div>`).join('');
    app.innerHTML = `<header class="st-top"><a class="st-back" href="v4.html">← ${T('st.back')}</a><h1>🧩 ${T('st.title')}</h1></header>
      <p class="st-sub">${T('st.sub')}</p>
      <section class="st-who"><h2>${T('st.who')}</h2><div class="st-friends">${C.catalog.map(c => `<button type="button" data-hero="${c.id}" aria-pressed="${c.id === hero}" aria-label="${c.name}">${C.art(c, 'h-' + c.id + '-')}<span>${c.name}</span></button>`).join('')}</div></section>
      <section><h2>${T('st.templates')}</h2><div class="st-grid"><button type="button" class="st-card st-blank" id="stNew"><div class="st-thumb st-plus">＋</div><b>${T('st.new')}</b></button>${tpl}</div></section>
      <section><h2>${T('st.mine')}</h2>${mine ? `<div class="st-grid">${mine}</div>` : `<p class="st-empty">${T('st.empty')}</p>`}</section>
      <p class="st-tipline">💡 ${T('st.tip')}</p>`;
    app.querySelectorAll('[data-hero]').forEach(b => b.onclick = () => { hero = b.dataset.hero; library(); });
    $('stNew').onclick = () => { const s = S.blank(hero, T('st.untitled')); stories.push(s); save(); edit(s.id); };
    app.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => { const s = S.fromTemplate(b.dataset.tpl, hero, T); stories.push(s); save(); edit(s.id); });
    app.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => edit(b.dataset.edit));
    app.querySelectorAll('[data-read]').forEach(b => b.onclick = () => read(find(b.dataset.read)));
    app.querySelectorAll('[data-print]').forEach(b => b.onclick = () => print(find(b.dataset.print)));
    app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (confirm(T('st.confirmdel'))) { stories = stories.filter(s => s.id !== b.dataset.del); save(); library(); } });
    window.scrollTo(0, 0);
  }
  const find = id => stories.find(s => s.id === id);

  /* ---------- editor ---------- */
  let editing = null, at = 0, sel = -1, tab = 'friends';
  const cur = () => editing.pages[at];
  const touch = () => { editing.updated = Date.now(); save(); };
  function edit(id) {
    editing = find(id); at = 0; sel = -1;
    app.innerHTML = `<header class="st-top st-edtop"><button type="button" class="st-back" id="stLib">← ${T('st.stories')}</button>
      <input id="stTitle" class="st-title" aria-label="${T('st.titlelabel')}" value="${esc(editing.title)}" maxlength="60">
      <button type="button" class="st-btn" id="stRead">📖 ${T('st.read')}</button><button type="button" class="st-btn" id="stPrint">🖨️ ${T('st.print')}</button></header>
      <div class="st-ed">
        <aside class="st-pal"><div class="st-tabs" role="tablist">${['friends', 'places', 'transport', 'feelings', 'things', 'words', 'rules'].map(k => `<button type="button" role="tab" data-tab="${k}">${T('st.tab.' + k)}</button>`).join('')}</div>
          <p class="st-hint">${T('st.drag')}</p><div class="st-items" id="stItems"></div></aside>
        <main class="st-main"><div class="st-stage" id="stStage"></div>
          <div class="st-tools" id="stTools" hidden><button type="button" data-tool="smaller" aria-label="${T('st.smaller')}">➖</button><button type="button" data-tool="bigger" aria-label="${T('st.bigger')}">➕</button><button type="button" data-tool="flip" aria-label="${T('st.flip')}">↔️</button><button type="button" data-tool="remove" aria-label="${T('st.remove')}">🗑️</button></div><div id="stRules"></div>
          <label class="st-cap"><span>${T('st.caption')}</span><textarea id="stText" rows="3"></textarea></label><button type="button" class="st-sug" id="stSuggest">✨ ${T('st.suggest')}</button></main>
      </div>
      <nav class="st-strip" id="stStrip"></nav>`;
    $('stLib').onclick = library;
    $('stTitle').oninput = e => { editing.title = e.target.value || T('st.untitled'); touch(); };
    $('stRead').onclick = () => read(editing);
    $('stPrint').onclick = () => print(editing);
    $('stText').oninput = e => { cur().text = e.target.value; cur().auto = false; touch(); drawStrip(); };
    $('stSuggest').onclick = () => { cur().auto = true; touch(); drawText(); drawStrip(); };
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; drawPalette(); });
    app.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => tool(b.dataset.tool));
    drawPalette(); drawAll(); window.scrollTo(0, 0);
  }
  function drawAll() { drawStage(); drawText(); drawStrip(); $('stRules').innerHTML = rulesBar(editing); }
  function drawText() { $('stText').value = words(cur()); }
  function drawStage() {
    const st = $('stStage'); st.innerHTML = canvas(cur(), 'edit');
    const pg = st.querySelector('.pg'); pg.id = 'stCanvas';
    pg.querySelectorAll('.si').forEach(el => { if (+el.dataset.i === sel) el.classList.add('sel'); el.addEventListener('pointerdown', e => moveItem(e, el, pg)); });
    pg.addEventListener('pointerdown', e => { if (e.target === pg || e.target.closest('.pl')) { sel = -1; drawStage(); } });
    $('stTools').hidden = sel < 0;
  }
  function drawStrip() {
    const s = $('stStrip');
    s.innerHTML = editing.pages.map((pg, i) => `<button type="button" class="st-pthumb${i === at ? ' on' : ''}" data-p="${i}" aria-label="${T('st.page', {n: i + 1})}" aria-current="${i === at}">${canvas(pg)}<span>${i + 1}</span></button>`).join('')
      + `<div class="st-pacts"><button type="button" data-pa="add">＋ ${T('st.addpage')}</button><button type="button" data-pa="dup">⧉ ${T('st.duppage')}</button><button type="button" data-pa="left" aria-label="${T('st.left')}">◀</button><button type="button" data-pa="right" aria-label="${T('st.right')}">▶</button><button type="button" data-pa="del" aria-label="${T('st.delpage')}" ${editing.pages.length < 2 ? 'disabled' : ''}>🗑️</button></div>`;
    s.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { at = +b.dataset.p; sel = -1; drawAll(); });
    s.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => pageAct(b.dataset.pa));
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
    const done = () => { touch(); drawRules(box); $('stRules').innerHTML = rulesBar(editing); };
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
    if (item.t === 'place') { pg.place = item.v; }
    else if (item.t === 'say') { const w = T('story.say.' + item.v); pg.text = ((pg.auto ? words(pg) : pg.text) + ' ' + w).trim(); pg.auto = false; }
    else {
      if (item.t === 'friend' && !pg.items.some(i => i.t === 'friend')) editing.friend = editing.friend || item.v;
      const [x, y] = pos || (item.t === 'friend' ? [.3 + .22 * pg.items.filter(i => i.t === 'friend').length % 3, .94] : item.t === 'feel' ? [.14, .22] : [.78, .4]);
      pg.items.push({t: item.t, v: item.v, x: clamp(x), y: clamp(y), s: 1, f: 1}); sel = pg.items.length - 1;
    }
    touch(); drawAll();
  }
  // move a placed thing; a tap selects it for the size / turn / remove buttons
  function moveItem(e, el, pg) {
    e.stopPropagation(); e.preventDefault();
    const i = +el.dataset.i, it = cur().items[i], r = pg.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, ix = it.x, iy = it.y;
    sel = i; pg.querySelectorAll('.si').forEach(s => s.classList.toggle('sel', s === el)); $('stTools').hidden = false;
    el.setPointerCapture?.(e.pointerId);
    const move = ev => { it.x = clamp(ix + (ev.clientX - x0) / r.width); it.y = clamp(iy + (ev.clientY - y0) / r.height); el.style.left = it.x * 100 + '%'; el.style.top = it.y * 100 + '%'; };
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); touch(); drawStrip(); if (cur().auto) drawText(); };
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
    const body = i < 0 ? cover(story) : end ? `<div class="st-end">⭐<b>${T('st.theend')}</b>⭐</div>` : `${canvas(story.pages[i])}<p class="st-words">${esc(words(story.pages[i]))}</p>${rulesBar(story)}`;
    reader.innerHTML = `<button type="button" class="st-x" aria-label="${T('st.close')}">×</button><div class="st-rbody">${body}</div>
      <div class="st-rnav"><button type="button" data-go="-1" aria-label="${T('st.prev')}" ${i < 0 ? 'disabled' : ''}>◀</button>
      ${i >= 0 && !end ? `<button type="button" class="st-say" aria-label="${T('st.listen')}">🔊</button>` : ''}<span>${i < 0 ? '' : end ? '' : `${i + 1} / ${last}`}</span>
      <button type="button" data-go="1" aria-label="${T('st.next')}" ${end ? 'disabled' : ''}>▶</button></div>`;
    reader.querySelector('.st-x').onclick = () => { speechSynthesis?.cancel(); reader.close(); };
    reader.querySelectorAll('[data-go]').forEach(b => b.onclick = () => read(story, i + +b.dataset.go));
    reader.querySelector('.st-say')?.addEventListener('click', () => speak(words(story.pages[i])));
    if (!reader.open) reader.showModal();
  }
  reader.addEventListener('keydown', e => { const b = reader.querySelector(e.key === 'ArrowRight' ? '[data-go="1"]' : e.key === 'ArrowLeft' ? '[data-go="-1"]' : null); if (b && !b.disabled) b.click(); });
  const cover = story => `<div class="st-cover"><h2>${esc(story.title)}</h2><div class="st-coverart">${art(story.friend)}</div><p>${T('st.starring', {name: nameOf(story.friend)})}</p></div>`;

  /* ---------- print: the story as a flow of numbered steps with arrows, 4 (2x2) or 6 (3x2) on each landscape sheet ---------- */
  const sheet = document.createElement('div'); sheet.id = 'stSheet'; document.body.append(sheet);
  function print(story) {
    const ps = story.pages, per = ps.length <= 4 ? 4 : 6, c = per / 2, sheets = Math.ceil(ps.length / per);
    const step = (pg, i) => { const j = i % per, more = i < ps.length - 1; // ➜ to the next step in the row; a new row starts with a ➜ on its left
      const w = words(pg), size = w.length > 170 ? ' xlong' : w.length > 95 ? ' long' : ''; // long captions get smaller type so the sheet still fits one page
      return `<div class="fs${size}${more && (j + 1) % c ? ' to-r' : ''}${j && j % c === 0 ? ' from' : ''}"><b class="fn">${i + 1}</b>${canvas(pg)}<p>${esc(w)}</p></div>`; };
    sheet.innerHTML = Array.from({length: sheets}, (_, k) => `<section class="pp flow" style="--c:${c}"><h2>${esc(story.title)}${sheets > 1 ? ` <small>${k + 1} / ${sheets}</small>` : ''}</h2>
      <div class="fg">${ps.slice(k * per, k * per + per).map((pg, j) => step(pg, k * per + j)).join('')}</div>${rulesBar(story)}</section>`).join('');
    document.title = story.title;
    setTimeout(() => window.print(), 50);
  }
  window.addEventListener('afterprint', () => { sheet.innerHTML = ''; document.title = T('st.title'); });

  document.title = T('st.title');
  library();
})();
