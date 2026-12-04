/* Language picker: the same control in V1 (header), V2/V3 (settings popover) and V4 (Settings drawer). */
(() => {
 const I = window.PoggI18n;
 if (!I) return;
 // A segmented control (EN | FR | PT) instead of a dropdown: one tap, current language always visible.
 const make = (compact) => {
  const g = document.createElement('div');
  g.id = 'langPick'; g.className = 'lang-seg' + (compact ? ' compact' : ''); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', I.t('ui.language'));
  const buttons = I.languages.map(([code, name]) => {
   const b = document.createElement('button'); b.type = 'button'; b.dataset.lang = code; b.title = name;
   b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(code === I.lang)); b.tabIndex = code === I.lang ? 0 : -1;
   b.innerHTML = `<b>${code.toUpperCase()}</b><span>${name}</span>`;
   b.onclick = () => { if (code !== I.lang) I.setLang(code); };
   g.append(b); return b;
  });
  g.addEventListener('keydown', e => {
   const k = ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 0;
   if (!k) return;
   e.preventDefault(); const at = buttons.indexOf(document.activeElement), to = buttons[(at + k + buttons.length) % buttons.length];
   buttons.forEach(b => b.tabIndex = -1); to.tabIndex = 0; to.focus();
  });
  return g;
 };
 const block = (cls) => { const d = document.createElement('div'); d.className = cls + ' lang-block'; const s = document.createElement('span'); s.textContent = I.t('ui.language'); d.append(s, make(false)); return d; };
 const v4 = document.querySelector('.v4-settings'), pop = document.querySelector('.v2-pop'), bar = document.querySelector('.header-actions');
 if (v4) v4.prepend(block('v4-row'));
 else if (pop) pop.prepend(block('row'));
 else if (bar) bar.prepend(make(true));
})();
// Page title in the chosen language, keeping the "Pogg V2/V3/V4" prefix of the newer pages.
(() => { const prefix = (document.title.match(/^Pogg( V\d)?/) || ['Pogg'])[0]; document.title = window.PoggI18n.t('page.title').replace(/^Pogg/, prefix); })();
