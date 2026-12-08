
/* v5.2.4: جمع‌کردن خودکار بخش‌های طولانی (جعبه‌های عنوان‌دار و گروه‌های خروجی) */
(function () {
  var KEY = 'owqat_fold_';
  function fold(title, sec, key, hidden) {
    var d = document.createElement('details'); d.className = 'sec-fold';
    if (sec) d.setAttribute('data-sec', sec);
    d.hidden = !!hidden;
    var sum = document.createElement('summary'); sum.className = 'sec-sum';
    var t = document.createElement('span'); t.className = 'sec-t'; t.textContent = title; sum.appendChild(t);
    var body = document.createElement('div'); body.className = 'sec-body';
    d.appendChild(sum); d.appendChild(body);
    try { d.open = localStorage.getItem(KEY + key) === '1'; } catch (_) {}
    d.addEventListener('toggle', function () { try { localStorage.setItem(KEY + key, d.open ? '1' : '0'); } catch (_) {} });
    return { d: d, body: body };
  }
  // 1) جعبه‌های عنوان‌دار (.box-wide / .dir-box / .prayer-settings)
  Array.prototype.slice.call(document.querySelectorAll('.controls .box-wide, .controls .dir-box')).forEach(function (box) {
    if (box.closest('details')) return;
    var b = box.querySelector(':scope > b'); if (!b) return;
    var title = b.textContent.trim();
    var f = fold(title, box.getAttribute('data-sec'), 'box:' + title, box.hidden);
    if (box.id) { f.d.id = box.id; box.removeAttribute('id'); }
    var inner = document.createElement('div');
    inner.className = box.className + ' sec-inner';
    Array.prototype.slice.call(box.childNodes).forEach(function (n) { if (n !== b) inner.appendChild(n); });
    f.body.appendChild(inner);
    box.replaceWith(f.d);
  });
  // 2) گروه‌های خروجی (.out-h و ردیف‌های بعدش)
  Array.prototype.slice.call(document.querySelectorAll('.controls .out-h')).forEach(function (h) {
    var title = h.textContent.trim(), items = [], n = h.nextElementSibling;
    while (n && n.getAttribute('data-sec') === 'out' && !n.classList.contains('out-h')) { items.push(n); n = n.nextElementSibling; }
    if (!items.length) return;
    var f = fold(title, 'out', 'out:' + title, h.hidden);
    h.replaceWith(f.d);
    items.forEach(function (x) { x.hidden = false; f.body.appendChild(x); });
  });
  // 2ب) ابزارهای خروجی و تقویم بعد از نتایج اوقات بیایند، نه بالای صفحه
  var tp = document.getElementById('timesPage');
  if (tp) Array.prototype.slice.call(document.querySelectorAll('.controls > [data-sec="out"]')).forEach(function (x) { x.hidden = false; tp.appendChild(x); });
  // 3) دکمه‌های پرش به بخشی که داخل جعبهٔ بسته است: آن جعبه را باز کن
  document.addEventListener('click', function (e) {
    var j = e.target.closest && e.target.closest('[data-jump]'); if (!j) return;
    var t = document.getElementById(j.getAttribute('data-jump')); if (!t) return;
    for (var p = t.parentElement; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
  }, true);
})();
