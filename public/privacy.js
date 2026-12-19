'use strict';
(() => {
  const avail = ['en', 'fr', 'ar'];
  let saved = 'en'; try { saved = localStorage.getItem('bw_lang') || 'en'; } catch {}
  const show = l => {
    const code = avail.includes(l) ? l : 'en';
    document.querySelectorAll('[data-lang]').forEach(s => { s.hidden = s.dataset.lang !== code; });
    document.documentElement.lang = code; document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  };
  show(location.hash.slice(1) || saved);
  addEventListener('hashchange', () => show(location.hash.slice(1)));
})();
