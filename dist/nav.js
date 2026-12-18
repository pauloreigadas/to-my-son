/* Version switcher shown in the header of every view (V1, V2, V3). */
(() => {
  const pages = [['index.html', 'V1', 'ver.classic'], ['v2.html', 'V2', 'ver.arcade'], ['v3.html', 'V3', 'ver.ultimate'], ['v4.html', 'V4', 'ver.sidebar'], ['v5.html', 'V5', 'ver.icons']].map(([href, label, key]) => [href, label, window.PoggI18n.t(key)]);
  const here = location.pathname.split('/').pop() || 'index.html';
  const nav = document.createElement('nav');
  nav.className = 'vnav'; nav.setAttribute('aria-label', window.PoggI18n.t('ver.choose'));
  pages.forEach(([href, label, name]) => {
    const a = document.createElement('a');
    a.href = href; a.innerHTML = `${label}<small>${name}</small>`; a.title = `${name} (${label})`;
    a.setAttribute('aria-label', `${label} ${name}`);
    if (here === href) a.setAttribute('aria-current', 'page');
    nav.append(a);
  });
  document.querySelector('.header-actions')?.prepend(nav);
})();
