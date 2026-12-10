/* Themed groups of 3-5 free actions (every free action is in exactly one) for the V4 Actions panel, plus the pure helpers
   behind it. The panel's three levels are Classic (POGG_CLASSIC), these groups, and single actions; all three just edit one
   Set of enabled action keys. Each Store bundle also shows up as a group. */
window.POGG_GROUPS = [
 {id: 'food', icon: '🍽️', actions: ['eat', 'cook', 'drink']},
 {id: 'routine', icon: '🌙', actions: ['yawn', 'sleep', 'bath', 'brush']},
 {id: 'home', icon: '🏠', actions: ['stand', 'sit', 'light', 'phone']},
 {id: 'hello', icon: '👋', actions: ['wave', 'shout', 'laugh', 'sneeze']},
 {id: 'music', icon: '🎵', actions: ['piano', 'sing', 'guitar', 'drums']},
 {id: 'party', icon: '🎉', actions: ['dance', 'party', 'clap', 'bell']},
 {id: 'moves', icon: '🏃', actions: ['walk', 'run', 'jump', 'climb']},
 {id: 'playground', icon: '🛝', actions: ['slide', 'swing', 'hide', 'grow']},
 {id: 'sports', icon: '⚽', actions: ['ball', 'cycle', 'skate', 'hoops', 'bat']},
 {id: 'water', icon: '🌊', actions: ['swim', 'sail', 'holiday', 'fish']},
 {id: 'travel', icon: '🚀', actions: ['drive', 'fly', 'rocket', 'telescope', 'moon']},
 {id: 'outdoors', icon: '⛺', actions: ['camp', 'kite', 'treasure', 'shiver']},
 {id: 'pets', icon: '🐶', actions: ['dog', 'cat', 'bunny']},
 {id: 'farm', icon: '🐷', actions: ['pig', 'duck', 'horse']},
 {id: 'wild', icon: '🦜', actions: ['monkey', 'parrot', 'dino']},
 {id: 'makers', icon: '🎨', actions: ['draw', 'build', 'game', 'chess', 'read']},
 {id: 'heroes', icon: '🦸', actions: ['hero', 'karate', 'magic', 'hat']},
 {id: 'happy', icon: '😊', actions: ['happy', 'excited', 'proud', 'love', 'silly']},
 {id: 'tough', icon: '😢', actions: ['sad', 'cry', 'angry', 'scared', 'frustrated']},
 {id: 'calm', icon: '😌', actions: ['surprised', 'shy', 'worried', 'calm', 'breathe']},
 {id: 'babyplay', icon: '👶', actions: ['baby', 'rattle', 'crawl', 'babylaugh']},
 {id: 'babycare', icon: '🍼', actions: ['stroller', 'bottle', 'babysleep', 'babycry']}
];
window.PoggGroups = (() => {
 const MIN = 6; // the games and daily goals need at least this many actions
 const all = () => [...window.POGG_GROUPS, ...(window.POGG_BUNDLES || []).map(b => ({id: 'bundle-' + b.id, icon: b.icon, actions: b.actions, bundle: true, bundleId: b.id}))];
 const groupOf = key => all().find(g => g.actions.includes(key)) || null;
 const state = (set, keys) => { const n = keys.filter(k => set.has(k)).length; return n === 0 ? 'none' : n === keys.length ? 'all' : 'some'; };
 // Returns a new set; locked keys can never be switched on; a switch-off that would leave fewer than MIN is refused.
 const toggle = (set, keys, on, {locked = new Set()} = {}) => {
  const next = new Set(set);
  keys.forEach(k => { if (on) { if (!locked.has(k)) next.add(k); } else next.delete(k); });
  if (!on && next.size < MIN) return {set: new Set(set), refused: true};
  return {set: next, refused: false};
 };
 // the quick "all off" button keeps the first MIN enabled actions (in `order`) so the games still work.
 const onlyMin = (set, order) => new Set(order.filter(k => set.has(k)).slice(0, MIN));
 // The enabled actions the first time (or when the saved list is unusable): the old Classic switch decides, owned bundles are on.
 const initial = ({saved, legacyClassic, free, owned, classic}) => {
  const known = new Set([...free, ...owned]);
  if (Array.isArray(saved)) { const s = new Set(saved.filter(k => typeof k === 'string' && known.has(k))); if (s.size >= MIN) return s; }
  const base = legacyClassic === '0' ? free : free.filter(k => classic.has(k));
  return new Set([...base, ...owned]);
 };
 return {MIN, all, groupOf, state, toggle, onlyMin, initial};
})();
