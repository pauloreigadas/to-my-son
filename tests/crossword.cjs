// Crossword layout (dist/crossword.js): every run of 2+ letters in the grid must be one of the placed words,
// words fit the 10x10 box, and each word after the first crosses another one.
const assert = require('assert'), fs = require('fs'), vm = require('vm');
const ctx = {window: {}, Math}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../dist/crossword.js', 'utf8'), ctx);
const {layout} = ctx.window.PoggCross;
const pool = ['jump', 'swim', 'dance', 'cook', 'read', 'sing', 'wave', 'drive', 'clap', 'eat', 'draw', 'skate', 'kite', 'nadar', 'comer', 'pular', 'danser', 'manger'];
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let n = 0; n < 300; n++) {
  const words = [...pool].sort(() => rand() - .5).slice(0, 3 + n % 4);
  const L = layout(words, rand), grid = {};
  const canCross = words.some((a, i) => words.some((b, j) => i !== j && [...a].some(ch => b.includes(ch))));
  if (canCross) assert(L.words.length >= 2, 'at least two words fit: ' + words);
  assert(L.rows <= 10 && L.cols <= 10, 'fits 10x10');
  const cells = p => [...p.w].map((ch, k) => [p.down ? p.r + k : p.r, p.down ? p.c : p.c + k, ch]);
  for (const p of L.words) for (const [r, c, ch] of cells(p)) {
    assert(r >= 0 && c >= 0 && r < L.rows && c < L.cols, 'inside the grid');
    assert(!grid[`${r},${c}`] || grid[`${r},${c}`] === ch, 'crossing letters agree'); grid[`${r},${c}`] = ch;
  }
  const runs = [];
  for (const down of [false, true]) for (let a = 0; a < (down ? L.cols : L.rows); a++) {
    let s = '', start = 0;
    for (let b = 0; b <= (down ? L.rows : L.cols); b++) {
      const ch = grid[down ? `${b},${a}` : `${a},${b}`];
      if (ch) { if (!s) start = b; s += ch; } else { if (s.length > 1) runs.push(`${down}:${down ? start : a},${down ? a : start}:${s}`); s = ''; }
    }
  }
  const want = L.words.map(p => `${p.down}:${p.r},${p.c}:${p.w}`).sort();
  assert.strictEqual(JSON.stringify(runs.sort()), JSON.stringify([...want]), 'no accidental words: ' + JSON.stringify(L));
  L.words.slice(1).forEach(p => assert(L.words.some(q => q !== p && cells(q).some(([r, c]) => cells(p).some(([r2, c2]) => r === r2 && c === c2))), 'crosses another word'));
}
console.log('PASS: crossword layout (300 random grids)');
