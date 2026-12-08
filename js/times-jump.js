/* v6.0.30: دکمهٔ «رفتن به اوقات امروز» در صفحهٔ اوقات.
   اگر بخش نتایج هنوز نمایش داده نشده (شهر یا بازه انتخاب نشده)، به بخش انتخاب شهر می‌رود
   و یک راهنمای کوتاه نشان می‌دهد؛ اگر نتایج باز است، مستقیم به آن می‌رود. */
(function () {
  function init() {
    var btn = document.querySelector('.tp-jump');
    if (!btn) return;
    btn.removeAttribute('onclick');
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      var fold = document.getElementById('tpResFold');
      var ready = fold && fold.style.display !== 'none' && !!document.getElementById('tpCard') && document.getElementById('tpCard').children.length > 0;
      if (ready) {
        fold.open = true;
        fold.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      var city = document.querySelector('.tp-city-panel') || document.getElementById('tpCard');
      if (city) {
        if (city.tagName === 'DETAILS') city.open = true;
        city.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      btn.textContent = 'اول شهر را انتخاب کنید ↑';
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { btn.textContent = label; }, 2500);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
