/* v6.0.28: فقط تم «زیتونی» و تم «دارک» (پیش‌فرض تیره) باقی می‌مانند.
   هر تم قدیمی ذخیره‌شده هم به زیتونی برمی‌گردد. */
(function () {
  var KEEP = ['kerm', 'default'];
  function trimPicker() {
    document.querySelectorAll('.theme-dot').forEach(function (d) {
      var t = d.dataset.t;
      if (t === 'kerm') return;
      if (t === 'sabz') { d.dataset.t = 'default'; d.title = 'دارک'; d.style.background = '#1f4d3d'; var sm = d.parentNode && d.parentNode.querySelector('small'); if (sm) sm.textContent = 'دارک'; return; }
      var item = d.closest('.th-item'); if (item) item.remove(); else d.remove();
    });
    document.querySelectorAll('.theme-dot').forEach(function (d) { d.classList.toggle('active', d.dataset.t === 'kerm'); });
  }
  function enforce() {
    var root = document.documentElement, t = root.getAttribute('data-theme');
    if (t && KEEP.indexOf(t) < 0) root.setAttribute('data-theme', 'kerm');
  }
  function init() {
    trimPicker();
    if (!document.documentElement.hasAttribute('data-theme')) document.documentElement.setAttribute('data-theme', 'kerm');
    enforce();
    new MutationObserver(enforce).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
