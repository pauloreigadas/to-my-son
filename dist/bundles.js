/* Bundles of brand-new actions sold in the Store (3 per pack). An action that belongs to a bundle only exists for a
   player once the bundle is owned (ownership is the per-player list in pogg-v2-bundles). Each action also carries
   `bundle: '<id>'` in actions.js; see CLAUDE.md to add one. */
window.POGG_BUNDLES = [
 {id: 'silly', icon: '🤪', price: 45, actions: ['banana', 'faces', 'balloon']},
 {id: 'chef', icon: '🍕', price: 45, actions: ['pizza', 'icecream', 'pie']},
 {id: 'dancefloor', icon: '🪩', price: 45, actions: ['robodance', 'disco', 'breakdance']},
 {id: 'wizard', icon: '🧙', price: 45, actions: ['potion', 'broom', 'dragon']},
 {id: 'winter', icon: '⛄', price: 45, actions: ['snowball', 'ski', 'snowman']},
 {id: 'jungle', icon: '🌴', price: 45, actions: ['vine', 'roar', 'gorilla']},
 {id: 'heroes', icon: '🦸', price: 45, actions: ['cape', 'laser', 'flex']},
 {id: 'pirates', icon: '🏴‍☠️', price: 45, actions: ['sword', 'plank', 'cannon']},
 {id: 'circus', icon: '🎪', price: 45, actions: ['juggle', 'clown', 'unicycle']},
 {id: 'space', icon: '🚀', price: 45, actions: ['astronaut', 'alien', 'ufo']},];
window.PoggBundles = (() => {
 const KEY = 'pogg-v2-bundles';
 const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
 const list = () => window.POGG_BUNDLES;
 const api = {
  get list() { return list(); },
  ownedIds: () => read().filter(id => typeof id === 'string' && list().some(b => b.id === id)),
  has: id => api.ownedIds().includes(id),
  ofAction: key => list().find(b => b.actions.includes(key)) || null,
  unlocked: key => { const b = api.ofAction(key); return !b || api.has(b.id); },
  add(id) { const cur = read().filter(x => typeof x === 'string'); if (!cur.includes(id)) { cur.push(id); try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch {} } }
 };
 return api;
})();
