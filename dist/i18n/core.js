/* Translation core. Language files (en.js, fr.js, pt.js) fill window.POGG_I18N.<lang> with flat dotted keys.
   Action words are 'word.<action>' and typed aliases 'alias.<action>' (comma separated). */
(() => {
 const LANGS = [['en', 'English'], ['fr', 'Français'], ['pt', 'Português']];
 const dict = window.POGG_I18N = window.POGG_I18N || {};
 const choose = () => {
  let saved = null; try { saved = localStorage.getItem('pogg-lang'); } catch {}
  if (LANGS.some(l => l[0] === saved)) return saved;
  const n = String(navigator.language || 'en').toLowerCase();
  return n.startsWith('fr') ? 'fr' : n.startsWith('pt') ? 'pt' : 'en';
 };
 const lang = choose();
 const normalize = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
 const raw = key => dict[lang]?.[key] ?? dict.en?.[key];
 const t = (key, vars) => {
  let s = raw(key) ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] !== undefined ? vars[k] : m);
  return s;
 };
 const word = key => raw('word.' + key) ?? key;
 let table = null;
 const build = () => {
  table = new Map();
  const order = [lang, 'en', ...LANGS.map(l => l[0]).filter(c => c !== lang && c !== 'en')];
  for (const code of order) for (const [k, v] of Object.entries(dict[code] || {})) {
   const add = (text, action) => { const n = normalize(text); if (n && !table.has(n)) table.set(n, action); };
   if (k.startsWith('word.')) add(v, k.slice(5));
   else if (k.startsWith('alias.')) String(v).split(',').forEach(a => add(a, k.slice(6)));
  }
 };
 const resolveWord = input => { if (!table) build(); return table.get(normalize(input)) ?? null; };
 const setLang = code => { try { localStorage.setItem('pogg-lang', code); } catch {} location.reload(); };
 const applyStatic = (root = document) => {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
  root.querySelectorAll('[data-i18n-html]').forEach(n => { n.innerHTML = t(n.dataset.i18nHtml); }); // trusted markup from our own language files
  root.querySelectorAll('[data-i18n-attr]').forEach(n => n.dataset.i18nAttr.split(',').forEach(pair => { const [a, k] = pair.split(':'); if (a && k) n.setAttribute(a.trim(), t(k.trim())); }));
 };
 window.PoggI18n = {languages: LANGS, lang, t, word, normalize, resolveWord, setLang, applyStatic};
})();
