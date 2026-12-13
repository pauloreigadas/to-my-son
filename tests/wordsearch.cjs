// Word search placement (dist/wordsearch.js): each hidden word reads correctly from the grid along an allowed direction,
// every cell is a letter, and when the grid has room all the words fit.
const assert = require('assert'), fs = require('fs'), vm = require('vm');
const ctx = {window: {}, Math}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../dist/wordsearch.js', 'utf8'), ctx);
const {place} = ctx.window.PoggSearch;
const pool = ['jump', 'swim', 'dance', 'cook', 'read', 'sing', 'wave', 'drive', 'clap', 'eat', 'draw', 'skate', 'kite', 'nadar', 'comer', 'pular'];
const RIGHT = [[0, 1], [1, 0]], ALL = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let n = 0; n < 300; n++) {
  const size = [7, 9, 10][n % 3], dirs = n % 2 ? ALL : RIGHT, words = [...pool].sort(() => rand() - .5).slice(0, 4 + n % 3).filter(w => w.length <= size);
  const {grid, spots} = place(words, size, dirs, rand);
  assert.strictEqual(grid.length, size); grid.forEach(row => { assert.strictEqual(row.length, size); row.forEach(ch => assert(/^[a-z]$/.test(ch), 'letter')); });
  assert.strictEqual(spots.length, words.length, 'all words fit: ' + words);
  for (const s of spots) {
    assert(dirs.some(([dr, dc]) => dr === s.dr && dc === s.dc), 'allowed direction');
    assert.strictEqual([...s.w].map((_, k) => grid[s.r + s.dr * k][s.c + s.dc * k]).join(''), s.w, 'reads ' + s.w);
  }
}
console.log('PASS: word search placement (300 random grids)');
