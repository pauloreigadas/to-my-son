// V5 icons (dist/icons.js): every action emoji has a local Fluent picture, and text splits into text + pictures.
const assert = require('assert'), fs = require('fs'), vm = require('vm');
const ctx = {window: {}}; vm.createContext(ctx);
for (const f of ['actions.js', 'icons.js']) vm.runInContext(fs.readFileSync(__dirname + '/../dist/' + f, 'utf8'), ctx);
const {src, split} = ctx.window.PoggIcons, A = ctx.window.POGG_ACTIONS;
for (const [k, a] of Object.entries(A)) {
  assert(src(a.icon), `${k}: ${a.icon} has a picture`);
  assert(fs.existsSync(__dirname + '/../dist/' + src(a.icon)), `${k}: ${src(a.icon)} exists`);
}
console.log('PASS: every action icon has a local picture.');
assert.equal(src('🖍'), src('🖍️'), 'the variation selector does not matter');
assert.equal(src('✅'), null, 'emoji that are not action icons stay text');
assert.deepEqual(JSON.parse(JSON.stringify(split('✅ 🧑‍🚀 GO'))), ['✅ ', {emoji: '🧑‍🚀', src: 'icons/1f9d1-200d-1f680.png'}, ' GO'], 'a ZWJ sequence is one picture');
assert.deepEqual(split('plain'), ['plain']);
assert.equal(split('🏴‍☠️🖍️').length, 2, 'two pictures, no stray parts');
console.log('PASS: text splits into text and pictures.');
ctx.window.PoggIcons.re.lastIndex = 0; ctx.window.PoggIcons.re.test('👶 Babies');
assert.equal(split('👶 Babies').length, 2, 'split ignores a search position left on the shared regex (the sticker book hung on this)');
console.log('PASS: split always starts at the beginning.');
assert.deepEqual(split('👨‍🍳 chef'), ['👨‍🍳 chef'], 'an icon inside another ZWJ sequence stays text (no stray parts)');
assert.deepEqual(split('👋🏽'), ['👋🏽'], 'an icon with a skin tone stays text');
console.log('PASS: icons inside other emoji sequences stay whole.');
