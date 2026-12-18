/* Pogg V5: swaps action emoji for Fluent 3D pictures (icons.js) and colours each picture card by its category.
   One observer covers every place an action icon is printed (cards, stickers, daily, movie maker, games), so no
   other file changes. The scene itself keeps its emoji (props and effects are sized as text there). */
(() => {
  const I = window.PoggIcons; if (!I) return;
  // menus, category chips/tabs and the catch-game arena mix action emoji with others: keep them all flat there, so each place stays consistent
  const SKIP = '.scene, .v4-rail, .v4-tabs, .v2-chips, .v2-spages, .gm-arena, input, textarea, select, option, svg, script, style, [contenteditable]';
  const img = m => { const i = document.createElement('img'); i.className = 'v5-ic'; i.src = m.src; i.alt = m.emoji; i.draggable = false; return i; };
  const swapText = n => {
    const p = n.parentElement; if (!p || p.closest(SKIP)) return;
    const parts = I.split(n.data); if (parts.every(x => typeof x === 'string')) return; // no icon: never touch the node (no observer loop)
    n.replaceWith(...parts.map(x => typeof x === 'string' ? x : img(x)));
  };
  const catOf = {}; Object.entries(window.PoggV2?.groups || {}).forEach(([cat, words]) => (Array.isArray(words) ? words : String(words).split(' ')).forEach(w => catOf[w] = cat));
  const paint = c => { if (c.classList.contains('v5-card')) return; c.classList.add('v5-card'); if (catOf[c.dataset.action]) c.dataset.cat = catOf[c.dataset.action]; };
  const swap = root => {
    if (root.nodeType === 3) return swapText(root);
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found = [];
    while (w.nextNode()) found.push(w.currentNode);
    found.forEach(swapText);
    if (root.matches('.card[data-action]')) paint(root);
    root.querySelectorAll('.card[data-action]').forEach(paint);
  };
  document.body.classList.add('v5');
  swap(document.body);
  new MutationObserver(ms => ms.forEach(m => m.type === 'characterData' ? swapText(m.target) : m.addedNodes.forEach(swap)))
    .observe(document.body, {childList: true, subtree: true, characterData: true});
})();
