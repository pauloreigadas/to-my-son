/* V5: action emoji drawn as Microsoft Fluent 3D emoji (MIT, dist/icons/LICENSE). Made by tools/fluent_icons.cjs. */
(() => {
  const have = new Set(["1f300","1f319","1f32c","1f331","1f33f","1f34c","1f34e","1f355","1f366","1f373","1f37c","1f388","1f389","1f3a1","1f3a3","1f3a4","1f3a9","1f3ae","1f3b8","1f3b9","1f3c0","1f3c3","1f3ca","1f3d6","1f3f4-200d-2620","1f409","1f430","1f431","1f434","1f435","1f436","1f437","1f441","1f44b","1f44f","1f476","1f47d","1f483","1f4a1","1f4a5","1f4aa","1f4b0","1f4d6","1f4e3","1f514","1f52d","1f54a","1f57a","1f58d","1f5e1","1f602","1f60a","1f60c","1f61c","1f61f","1f620","1f622","1f624","1f628","1f62d","1f632","1f633","1f634","1f648","1f680","1f697","1f6b2","1f6b6","1f6bc","1f6c1","1f6cc","1f6dd","1f6f8","1f6f9","1f914","1f916","1f921","1f927","1f929","1f92a","1f92d","1f939","1f941","1f94b","1f964","1f967","1f970","1f971","1f976","1f979","1f97a","1f981","1f986","1f98d","1f996","1f998","1f99c","1f9b8","1f9cd","1f9ce","1f9d1-200d-1f680","1f9d7","1f9ea","1f9f8","1f9f9","1fa81","1fa84","1fa91","1faa2","1faa5","260e","265f","26bd","26be","26c4","26f5","26f7","26fa","2744"]);
  const hex = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
  const src = e => have.has(hex(e)) ? 'icons/' + hex(e) + '.png' : null;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // longest first, so a ZWJ sequence wins over its first emoji; an optional U+FE0F follows each part
  const re = new RegExp([...have].map(h => h.split('-').map(c => esc(String.fromCodePoint(parseInt(c, 16))) + '\uFE0F?').join('')).sort((a, b) => b.length - a.length).join('|'), 'gu');
  const split = text => { const out = []; let at = 0; re.lastIndex = 0; /* matchAll copies lastIndex: a leftover test() position skipped the first emoji and looped the observer */ for (const m of text.matchAll(re)) { if (m.index > at) out.push(text.slice(at, m.index)); out.push({emoji: m[0], src: src(m[0])}); at = m.index + m[0].length; } if (at < text.length || !out.length) out.push(text.slice(at)); return out; };
  window.PoggIcons = {src, split, re};
})();
