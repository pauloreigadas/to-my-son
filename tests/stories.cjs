// Social stories (dist/stories.js): data, templates and suggested words. Run: node tests/stories.cjs
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const dist = path.join(__dirname, '../dist/');
const ctx = {window: {}, localStorage: {getItem: () => null, setItem() {}}, navigator: {language: 'en-US'}};
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['i18n/core.js', 'i18n/en.js', 'i18n/fr.js', 'i18n/pt.js', 'stories.js']) vm.runInContext(fs.readFileSync(dist + f, 'utf8'), ctx, {filename: f});
const S = ctx.PoggStories, L = ctx.POGG_I18N;
assert(S, 'stories.js exports PoggStories without a page');

for (const lang of ['en', 'fr', 'pt']) for (const k of S.keys()) assert(typeof L[lang][k] === 'string' && L[lang][k], `${lang} is missing ${k}`);
console.log(`PASS: all ${S.keys().length} story texts exist in English, French and Portuguese.`);

S.TRANSPORT.forEach(k => assert(S.PLACES[k], `transport ${k} is not a place`));
Object.entries(S.SCENES).filter(([, sc]) => sc.seats).forEach(([k, sc]) => { assert(S.PLACES[k], `scene ${k} is not a place`); const f = S.page('nat', k).items[0];
  assert.deepEqual([f.x, f.y, f.s, f.seat], [...sc.seats[0], 0], `${k}: the friend starts in the back seat`);
  sc.seats.forEach(([x, y], i) => { assert.equal(S.seatAt(k, x + .03, y - .03), i, `${k}: dropping near seat ${i} snaps into it`); });
  assert.equal(S.seatAt(k, .1, .3), -1, `${k}: far from every seat stays standing`); });
assert.equal(S.seatAt('home', .5, .8), -1, 'places without seats never snap');
Object.entries(S.TEMPLATES).forEach(([id, ps]) => assert(ps.some(p => S.TRANSPORT.includes(p[0])), `${id} has a travel step`));
assert(S.TEMPLATES.dentist.map(p => p[0]).join() === 'home,car,waiting,dentist,dentist,home', 'the dentist story is a flow: car, waiting room, chair, home');
const t = (k, v = {}) => L.en[k].replace(/\{(\w+)\}/g, (_, n) => v[n]);
for (const [id, pages] of Object.entries(S.TEMPLATES)) {
  for (const [place, feel, props] of pages) {
    assert(S.PLACES[place], `${id}: unknown place ${place}`);
    assert(feel === null || S.FEELS[feel], `${id}: unknown feeling ${feel}`);
    props.forEach(p => assert(S.PROPS.includes(p), `${id}: ${p} is not in the things palette`));
  }
  const s = S.fromTemplate(id, 'dessa', t);
  assert.equal(s.pages.length, pages.length);
  assert.equal(s.title, L.en[`tpl.${id}.title`]);
  s.pages.forEach((pg, i) => {
    if (S.TRANSPORT.includes(pg.place)) assert(pg.auto && S.suggest(pg, t, () => '') === L.en['story.go.' + pg.place], 'a travel page says the chosen transport');
    else { assert.equal(pg.text, L.en[`tpl.${id}.${i + 1}`]); assert.equal(pg.auto, false, 'template words are fixed, not suggested'); }
    assert.equal(pg.items[0].t, 'friend'); assert.equal(pg.items[0].v, 'dessa', 'the chosen friend is the child in every page');
    pg.items.forEach(it => assert(it.x > 0 && it.x < 1 && it.y > 0 && it.y <= 1, 'items sit inside the picture'));
  });
}
const same = S.fromTemplate('school', 'milo', t);
assert(same.pages.every(pg => pg.items.filter(i => i.v === 'milo').length === 1), 'the second friend is skipped when it is the hero');
console.log('PASS: the ready-made stories build with the chosen friend.');

const name = id => ({pogg: 'Pogg', luna: 'Luna'})[id];
const pg = S.page('pogg', 'dentist', 'worried', [], 'luna');
assert.equal(S.suggest(pg, t, name), 'I go to the dentist. Luna is with me. I might feel worried. That is okay. I can take three deep breaths.');
assert.equal(S.suggest(S.page('pogg', 'park', 'happy'), t, name), 'I go to the park. I feel happy!', 'a happy page gets no calming step');
assert.equal(S.suggest(S.page('pogg'), t, name), 'I am at home.');
const own = [{id: 'c-1', text: 'I keep my shoes on.'}];
assert.deepEqual(S.ruleList(['dogs', 'gone', 'c-1'], own, t).map(r => r.text), [L.en['rule.dogs'], 'I keep my shoes on.'], 'deleted rules drop out, order kept');
assert.equal(S.ruleList(undefined, own, t).length, 0, 'old stories have no rules');
assert.deepEqual(S.ruleList(['dogs', 'hand'], own, t).map(r => r.no), [true, false], '"no" rules are marked for the red no-sign');
assert.equal(S.addOwn(own, '   '), null, 'a blank rule is not added');
const nr = S.addOwn(own, ' Hi ');
assert(nr.id.startsWith('c-') && nr.text === 'Hi');
assert.equal(Object.keys(S.RULES).join(), 'hand,stay,strangers,dogs,road,seatbelt,wait,quiet,touch,help');
console.log('PASS: rules come from one list and each story picks its own.');
const den = S.fromTemplate('dentist', 'pogg', t).pages;
assert.equal(S.suggest(den[1], t, name, den), 'First, we get in the car and drive to the dentist.', 'a travel page says where we go, skipping the waiting room');
const back = [...den, S.page('pogg', 'bus'), S.page('pogg', 'home')];
assert.equal(S.suggest(back[6], t, name, back), 'Then we take the bus home.', 'a later trip starts with Then');
assert.equal(S.suggest(S.page('pogg', 'taxi'), t, name), 'I ride in a taxi.', 'a trip with nowhere after it keeps the plain sentence');
const lib = S.fromTemplate('library', 'pogg', t);
assert.deepEqual(lib.rules, ['quiet', 'stay'], 'the library story starts with its rules');
assert.equal(S.suggest(lib.pages[1], t, name, lib.pages), 'First, we get in the car and drive to the library.', 'the trip goes to the library, not to its desk');
Object.keys(S.SCENES).forEach(k => assert(S.PLACES[k], `scene ${k} is not a place`));
console.log('PASS: travel pages say First / Then and where the trip goes.');
const b = S.blank('nate', 'X');
assert(b.id && b.pages.length === 1 && b.friend === 'nate');
console.log('PASS: suggested words follow the place, the friends and the feeling.');
