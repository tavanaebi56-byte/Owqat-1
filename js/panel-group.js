/* v6.0.24: از «اطلاعات تکمیلی» تا انتهای بخش دسترسی سریع در یک فایل جمع‌شونده قرار می‌گیرد.
   فقط جای بلوک‌ها عوض می‌شود؛ شناسه‌ها و رفتار هیچ پنلی تغییر نمی‌کند. */
(function () {
  function wrap() {
    if (document.getElementById('panelMore')) return;
    const first = document.getElementById('panelInfo');
    if (!first) return;
    const parent = first.parentNode;
    const kids = Array.prototype.slice.call(parent.children);
    const last = kids.find(c => c.classList && c.classList.contains('pin-row'));
    if (!last || kids.indexOf(last) < kids.indexOf(first)) return;
    const group = document.createElement('details');
    group.className = 'dash-panel dash-group';
    group.id = 'panelMore';
    group.innerHTML =
      '<summary class="dp-sum">' +
        '<span class="dp-ic" aria-hidden="true">📂</span>' +
        '<span class="dp-t">بخش‌های بیشتر</span>' +
        '<span class="dp-hint">اطلاعات تکمیلی، شهر، جستجو و دسترسی سریع</span>' +
      '</summary>' +
      '<div class="dp-body dash-group-body"></div>';
    parent.insertBefore(group, first);
    const body = group.querySelector('.dash-group-body');
    kids.slice(kids.indexOf(first), kids.indexOf(last) + 1).forEach(n => body.appendChild(n));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrap);
  else wrap();
})();
