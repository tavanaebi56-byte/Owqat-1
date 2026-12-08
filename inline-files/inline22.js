
(function(){
  const btn = document.getElementById('qrTop'), page = document.getElementById('quranPage');
  if (!btn || !page) return;
  const others = () => document.querySelectorAll('.app, .controls, .times-page, .moon-page, .qibla-page, .help-page');
  function maxScroll() {
    let max = window.scrollY || 0, el = page;
    while (el) { if (el.scrollTop > max) max = el.scrollTop; el = el.parentElement; }
    others().forEach(x => { if (x.scrollTop > max) max = x.scrollTop; });
    return max;
  }
  function upd() { btn.classList.toggle('show', !page.hidden && maxScroll() > 300); }
  document.addEventListener('scroll', upd, true);
  window.addEventListener('resize', upd);
  setInterval(upd, 500);
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    let el = page; while (el) { if (el.scrollTop) el.scrollTo({ top: 0, behavior: 'smooth' }); el = el.parentElement; }
    others().forEach(x => { if (x.scrollTop) x.scrollTo({ top: 0, behavior: 'smooth' }); });
  });
})();
