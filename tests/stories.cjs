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
    assert.equal(pg.text, L.en[`tpl.${id}.${i + 1}`]);
    assert.equal(pg.auto, false, 'template words are fixed, not suggested');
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
const b = S.blank('nate', 'X');
assert(b.id && b.pages.length === 1 && b.friend === 'nate');
console.log('PASS: suggested words follow the place, the friends and the feeling.');
