/* Language picker: the same control in V1 (header), V2/V3 (settings popover) and V4 (Settings drawer). */
(() => {
 const I = window.PoggI18n;
 if (!I) return;
 const make = () => {
  const sel = document.createElement('select');
  sel.id = 'langPick'; sel.className = 'lang-pick';
  sel.setAttribute('aria-label', I.t('ui.language'));
  I.languages.forEach(([code, name]) => { const o = document.createElement('option'); o.value = code; o.textContent = name; if (code === I.lang) o.selected = true; sel.append(o); });
  sel.onchange = () => I.setLang(sel.value);
  return sel;
 };
 const row = (cls) => { const l = document.createElement('label'); l.className = cls; const s = document.createElement('span'); s.textContent = I.t('ui.language'); l.append(s, make()); return l; };
 const v4 = document.querySelector('.v4-settings'), pop = document.querySelector('.v2-pop'), bar = document.querySelector('.header-actions');
 if (v4) v4.prepend(row('v4-row'));
 else if (pop) pop.prepend(row('row'));
 else if (bar) bar.prepend(make());
})();
// Page title in the chosen language, keeping the "Pogg V2/V3/V4" prefix of the newer pages.
(() => { const prefix = (document.title.match(/^Pogg( V\d)?/) || ['Pogg'])[0]; document.title = window.PoggI18n.t('page.title').replace(/^Pogg/, prefix); })();
