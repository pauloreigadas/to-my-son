// Regenerates dist/icons/*.png and dist/icons.js from Microsoft's Fluent emoji (MIT), 3D style, 128 px.
// Usage: git clone --depth 1 --filter=blob:none --sparse https://github.com/microsoft/fluentui-emoji.git /tmp/fluent
//        node tools/fluent_icons.cjs /tmp/fluent      (macOS: uses sips to resize)
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const clone = path.resolve(process.argv[2] || ''), dist = path.join(__dirname, '../dist');
if (!fs.existsSync(path.join(clone, '.git'))) throw new Error('give the path of a sparse clone of microsoft/fluentui-emoji');
const git = (...a) => execFileSync('git', ['-C', clone, ...a], {stdio: 'inherit'});
git('sparse-checkout', 'set', '--no-cone', '/assets/*/metadata.json', '/LICENSE');
global.window = {}; require(path.join(dist, 'actions.js'));
const hex = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
const byHex = {};
for (const d of fs.readdirSync(path.join(clone, 'assets'))) {
  const m = path.join(clone, 'assets', d, 'metadata.json');
  if (fs.existsSync(m)) byHex[(JSON.parse(fs.readFileSync(m)).unicode || '').replace(/ fe0f/g, '').replace(/ /g, '-')] = d;
}
const icons = [...new Set(Object.values(window.POGG_ACTIONS).map(a => a.icon))];
const dirs = icons.map(e => { const d = byHex[hex(e)]; if (!d) throw new Error(`no Fluent emoji for ${e} (${hex(e)})`); return d; });
git('sparse-checkout', 'add', ...dirs.flatMap(d => [`/assets/${d}/3D/`, `/assets/${d}/Default/3D/`]));
const out = path.join(dist, 'icons'); fs.mkdirSync(out, {recursive: true});
icons.forEach((e, i) => {
  const base = path.join(clone, 'assets', dirs[i]), dir = fs.existsSync(path.join(base, '3D')) ? path.join(base, '3D') : path.join(base, 'Default/3D');
  const png = fs.readdirSync(dir).find(f => f.endsWith('.png')), to = path.join(out, hex(e) + '.png');
  execFileSync('sips', ['-Z', '128', path.join(dir, png), '--out', to], {stdio: 'ignore'});
});
fs.copyFileSync(path.join(clone, 'LICENSE'), path.join(out, 'LICENSE'));
const list = icons.map(hex).sort();
fs.writeFileSync(path.join(dist, 'icons.js'), `/* V5: action emoji drawn as Microsoft Fluent 3D emoji (MIT, dist/icons/LICENSE). Made by tools/fluent_icons.cjs. */
(() => {
  const have = new Set(${JSON.stringify(list)});
  const hex = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
  const src = e => have.has(hex(e)) ? 'icons/' + hex(e) + '.png' : null;
  const esc = s => s.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
  // longest first, so a ZWJ sequence wins over its first emoji; an optional U+FE0F follows each part
  const re = new RegExp('(?<!\\u200D)(?:' + [...have].map(h => h.split('-').map(c => esc(String.fromCodePoint(parseInt(c, 16))) + '\\uFE0F?').join('')).sort((a, b) => b.length - a.length).join('|') + ')(?![\\u200D\\u{1F3FB}-\\u{1F3FF}])', 'gu'); // an icon inside another ZWJ sequence or with a skin tone stays text
  const split = text => { const out = []; let at = 0; re.lastIndex = 0; /* matchAll copies lastIndex: a leftover test() position skipped the first emoji and looped the observer */ for (const m of text.matchAll(re)) { if (m.index > at) out.push(text.slice(at, m.index)); out.push({emoji: m[0], src: src(m[0])}); at = m.index + m[0].length; } if (at < text.length || !out.length) out.push(text.slice(at)); return out; };
  window.PoggIcons = {src, split, re};
})();
`);
console.log(`${icons.length} icons written to dist/icons`);
