/* Player profiles. Every "pogg-v2-*" localStorage key is transparently namespaced per player,
   so V2's progress code (stickers, favourites, streak...) becomes per-player without changes.
   Player 1 keeps the original un-prefixed keys, so existing progress is not lost. */
(() => {
  const LIST = 'pogg-v3-profiles', ACTIVE = 'pogg-v3-active';
  const get = Storage.prototype.getItem, set = Storage.prototype.setItem, del = Storage.prototype.removeItem;
  const raw = k => { try { return get.call(localStorage, k); } catch { return null; } };
  const put = (k, v) => { try { set.call(localStorage, k, v); } catch {} };
  let profiles = [];
  try { profiles = JSON.parse(raw(LIST) || '[]'); } catch {}
  if (!Array.isArray(profiles) || !profiles.length) profiles = [{id: 'p1', name: '', avatar: '🦸'}];
  // Older saves stored the English default name; an empty name now means "use the translated default".
  const LEGACY = ['Player', 1].join(' ');
  profiles.forEach(x => { if (x.name === LEGACY) x.name = ''; });
  let active = raw(ACTIVE);
  if (!profiles.some(p => p.id === active)) active = profiles[0].id;
  const prefix = id => id === 'p1' ? '' : `@${id}:`;
  const mine = prefix(active);
  const map = (self, k) => self === localStorage && typeof k === 'string' && k.startsWith('pogg-v2-') ? mine + k : k;
  Storage.prototype.getItem = function (k) { return get.call(this, map(this, k)); };
  Storage.prototype.setItem = function (k, v) { return set.call(this, map(this, k), v); };
  Storage.prototype.removeItem = function (k) { return del.call(this, map(this, k)); };
  const save = () => put(LIST, JSON.stringify(profiles));
  save(); put(ACTIVE, active);
  window.PoggProfiles = {
    list: () => profiles.slice(),
    // Shown name: a player without a chosen name is "Player N" in the current language.
    display: p => p.name || window.PoggI18n.t('player.default', {n: profiles.indexOf(p) + 1}),
    get active() { return profiles.find(p => p.id === active); },
    switchTo(id) { put(ACTIVE, id); location.reload(); },
    add(name, avatar) {
      const id = 'p' + Date.now().toString(36);
      profiles.push({id, name: (name || '').trim().slice(0, 14), avatar: avatar || '🙂'}); save(); return id;
    },
    rename(id, name, avatar) { const p = profiles.find(x => x.id === id); if (p) { p.name = name.trim().slice(0, 14); if (avatar) p.avatar = avatar; save(); } },
    remove(id) {
      if (profiles.length < 2) return false;
      const pre = prefix(id);
      try { Object.keys(localStorage).filter(k => k.startsWith(pre + 'pogg-v2-') && (id !== 'p1' ? true : !k.startsWith('@'))).forEach(k => del.call(localStorage, k)); } catch {}
      profiles = profiles.filter(p => p.id !== id); save();
      if (id === active) { put(ACTIVE, profiles[0].id); location.reload(); }
      return true;
    }
  };
})();
