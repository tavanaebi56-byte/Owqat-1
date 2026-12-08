/* v6.0.18: دسترسی سریع، جستجوی تنظیمات و جستجوی سراسری برنامه */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function go(name) { var b = document.querySelector('#sideNav [data-go="' + name + '"]'); if (b) b.click(); }
  function revealAndScroll(el) {
    for (var p = el.parentElement; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('gs-flash'); setTimeout(function () { el.classList.remove('gs-flash'); }, 1800);
  }
  function norm(t) { return String(t || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); }

  /* ۱) دسترسی سریع */
  document.addEventListener('click', function (e) {
    var q = e.target.closest && e.target.closest('[data-quick]'); if (!q) return;
    var k = q.getAttribute('data-quick');
    if (k === 'out') { go('out'); }
    else if (k === 'text') { go('out'); setTimeout(function () { var t = $('txtBox'); if (t) { t.open = true; t.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, 450); }
    else if (k === 'pray') { go('pray'); }
    else if (k === 'city') { go('times'); setTimeout(function () { var i = $('tpCityIn'); if (i) { i.focus(); i.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, 450); }
  });

  /* ۲) جستجوی تنظیمات */
  function setItems() { return Array.prototype.slice.call(document.querySelectorAll('.controls > [data-sec="set"]')); }
  function insertSetSearch() {
    var first = setItems()[0]; if (!first || $('setSearch')) return;
    var box = document.createElement('div'); box.className = 'set-search'; box.setAttribute('data-sec', 'set');
    box.innerHTML = '<input id="setSearch" type="search" autocomplete="off" placeholder="جستجوی تنظیم، مثلاً: ساعت، فونت، مسجد…" aria-label="جستجوی تنظیمات"><span class="sc-count" id="setCount"></span>';
    first.parentNode.insertBefore(box, first);
    $('setSearch').addEventListener('input', function () {
      var q = norm(this.value), n = 0, items = setItems();
      items.forEach(function (el) {
        var hit = !q || norm(el.textContent).indexOf(q) >= 0;
        el.classList.toggle('q-hide', !hit);
        if (hit && q) n++;
      });
      $('setCount').textContent = q ? (n ? n + ' مورد پیدا شد' : 'موردی پیدا نشد') : '';
    });
  }

  /* ۳) جستجوی سراسری در داشبورد */
  function buildIndex() {
    var idx = [];
    document.querySelectorAll('#sideNav button[data-go], #secSheet button[data-go]').forEach(function (b) {
      var name = b.textContent.trim(); if (!name) return;
      idx.push({ t: name, sub: 'بخش برنامه', go: b.getAttribute('data-go') });
    });
    /* شهرها: داخلی و آنچه کاربر اضافه کرده؛ انتخاب شهر، شهر برنامه را عوض می‌کند */
    var seen = {};
    (window.IR_CITIES || []).forEach(function (c) { seen[norm(c[0])] = 1; idx.push({ t: c[0], sub: 'شهر · تغییر شهر برنامه', go: 'home', city: c[0] }); });
    try { (typeof cities !== 'undefined' ? cities : []).forEach(function (c) { if (c && c.name && !seen[norm(c.name)]) idx.push({ t: c.name, sub: 'شهر من · تغییر شهر برنامه', go: 'home', city: c.name }); }); } catch (e) {}
    setItems().forEach(function (el) {
      el.querySelectorAll('label, b').forEach(function (l) {
        var t = l.textContent.trim().replace(/\s+/g, ' '); if (t.length < 3 || t.length > 70) return;
        idx.push({ t: t, sub: 'تنظیمات', go: 'set', el: l });
      });
    });
    return idx;
  }
  function insertGlobal() {
    var anchor = document.querySelector('.dsc-quick'); if (!anchor || $('gsIn')) return;
    var wrap = document.createElement('div'); wrap.className = 'gs-wrap';
    wrap.innerHTML = '<input id="gsIn" type="search" autocomplete="off" placeholder="جستجو در برنامه: بخش، تنظیم…" aria-label="جستجو در برنامه"><div class="gs-list" id="gsList" hidden></div>';
    anchor.parentNode.insertBefore(wrap, anchor);
    var idx = null, list = $('gsList'), input = $('gsIn');
    input.addEventListener('input', function () {
      var q = norm(this.value); list.innerHTML = '';
      if (!q) { list.hidden = true; return; }
      if (!idx) idx = buildIndex();
      var hits = idx.filter(function (x) { return norm(x.t).indexOf(q) >= 0; }).slice(0, 12);
      if (!hits.length) { list.innerHTML = '<div class="gs-none">موردی پیدا نشد</div>'; list.hidden = false; return; }
      hits.forEach(function (h, i) {
        var b = document.createElement('button'); b.type = 'button'; b.dataset.i = i;
        b.innerHTML = h.t + '<small>' + h.sub + '</small>';
        list.appendChild(b);
      });
      list.hidden = false;
      list._hits = hits;
    });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]'); if (!b) return;
      var h = list._hits[+b.dataset.i]; list.hidden = true; input.value = '';
      if (h.city && window.pickCityByName) { try { window.pickCityByName(h.city); } catch (err) {} }
      go(h.go);
      if (h.el) setTimeout(function () { revealAndScroll(h.el); }, 450);
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) list.hidden = true; });
  }

  function init() { insertSetSearch(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 1200);
})();

/* v6.0.18: هایلایت نوار پایین برای «خروجی» (که در روتر به «اوقات» نگاشت می‌شود) */
(function () {
  function mark() {
    if (document.body.dataset.sec !== 'out') return;
    document.querySelectorAll('#sideNav button[data-go]').forEach(function (b) {
      var on = b.dataset.go === 'out';
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }
  new MutationObserver(function () { setTimeout(mark, 0); }).observe(document.body, { attributes: true, attributeFilter: ['data-sec'] });
})();
