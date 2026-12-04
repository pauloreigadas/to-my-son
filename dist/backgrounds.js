window.PoggBackgrounds = (() => {
  const t = key => window.PoggI18n.t(key);
 const scene = document.querySelector('.scene');
 const layer = document.createElement('div');
 layer.id = 'actionBackground'; layer.setAttribute('aria-hidden','true');
 scene.prepend(layer);
 const label = document.querySelector('.scene-label');
 const originalLabel = label.innerHTML;
 return {
   show(action) {
     if (t('label.' + action) === 'label.' + action) { this.clear(); return; }
     layer.style.backgroundImage = `url("backgrounds/${action}.svg")`;
     scene.dataset.backdrop = action;
     label.textContent = (window.PoggCharacters ? window.PoggCharacters.message(t('label.' + action)) : t('label.' + action)).toUpperCase();
   },
   clear() {
     delete scene.dataset.backdrop;
     layer.style.backgroundImage = '';
     label.innerHTML = window.PoggCharacters ? originalLabel.replace('POGG', window.PoggCharacters.current.name.toUpperCase()) : originalLabel;
   }
 };
})();
