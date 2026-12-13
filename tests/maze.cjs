// Maze generator (dist/maze.js): openings match on both sides, the border stays closed, and the maze is perfect
// (all cells reachable from the start, cells - 1 passages, so exactly one way to the exit).
const assert = require('assert'), fs = require('fs'), vm = require('vm');
const ctx = {window: {}, Math}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../dist/maze.js', 'utf8'), ctx);
const {maze} = ctx.window.PoggMaze;
let seed = 5; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const D = [[1, -1, 0, 4], [2, 0, 1, 8], [4, 1, 0, 1], [8, 0, -1, 2]];
for (const n of [6, 9, 12]) for (let k = 0; k < 100; k++) {
  const m = maze(n, n, rand); let passages = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (const [bit, dr, dc, back] of D) {
    if (!(m[r][c] & bit)) continue;
    const rr = r + dr, cc = c + dc;
    assert(rr >= 0 && cc >= 0 && rr < n && cc < n, 'border closed');
    assert(m[rr][cc] & back, 'opening on both sides'); passages++;
  }
  assert.strictEqual(passages / 2, n * n - 1, 'perfect maze');
  const seen = new Set(['0,0']), todo = [[0, 0]];
  while (todo.length) { const [r, c] = todo.pop(); for (const [bit, dr, dc] of D) if (m[r][c] & bit && !seen.has(`${r + dr},${c + dc}`)) { seen.add(`${r + dr},${c + dc}`); todo.push([r + dr, c + dc]); } }
  assert.strictEqual(seen.size, n * n, 'every cell reachable');
}
// every new maze differs from the one before (fresh random carving each time)
{ let prev = ''; for (let k = 0; k < 50; k++) { const m = JSON.stringify(maze(6, 6)); assert.notStrictEqual(m, prev, 'a different maze each time'); prev = m; } }
console.log('PASS: maze generator (300 mazes)');
