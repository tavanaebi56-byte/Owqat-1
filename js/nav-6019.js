/* v6.0.19: یک منوی واحد و گروه‌بندی‌شده، ردیف بخش‌های پرکاربرد، لینک عمیق (?sec=) و حالت ساده‌ی صفحهٔ امروز */
(function () {
  var nav = document.getElementById('sideNav'), sheet = document.getElementById('secSheet'), more = document.getElementById('secMoreBtn');
  if (!nav || !sheet || !more) return;

  function openSection(go) {
    var t = nav.querySelector('[data-go="' + go + '"]');
    if (t) t.click();
  }
  function closeSheet() { sheet.hidden = true; more.setAttribute('aria-expanded', 'false'); }

  /* ۱) منوی «بیشتر»: گروه‌های روشن، همان مقصدهای نوار پایین نیستند */
  var GROUPS = [
    { title: 'نماز و یادآوری', items: [['pray', '🔔', 'اذان و تذکر'], ['moon', '🌙', 'ماه و هلال'], ['msg', '🕌', 'پیام و مسجد']] },
    { title: 'امکانات', items: [['out', '🖼️', 'خروجی و ذخیره'], ['set', '⚙️', 'تنظیمات'], ['help', '📘', 'آموزش']] }
  ];
  sheet.innerHTML = '';
  GROUPS.forEach(function (g) {
    var h = document.createElement('div'); h.className = 'sheet-h'; h.textContent = g.title; sheet.appendChild(h);
    var grid = document.createElement('div'); grid.className = 'sheet-grid';
    g.items.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.go = it[0];
      b.innerHTML = '<span aria-hidden="true">' + it[1] + '</span>' + it[2];
      b.addEventListener('click', function () { openSection(it[0]); closeSheet(); });
      grid.appendChild(b);
    });
    sheet.appendChild(grid);
  });

  /* ۲) ردیف بخش‌های پرکاربرد روی داشبورد */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.pin-row [data-go]');
    if (b) openSection(b.dataset.go);
  });

  /* ۳) لینک عمیق: index.html?sec=qibla (از میانبر آیکون برنامه هم استفاده می‌شود) */
  try {
    var sec = new URLSearchParams(location.search).get('sec');
    if (sec) setTimeout(function () { openSection(sec); }, 300);
  } catch (e) {}

  /* ۴) حالت ساده‌ی صفحهٔ امروز (در تنظیمات) */
  var KEY = 'owqat_simple_home';
  function applySimple(on) { document.body.classList.toggle('simple-home', !!on); }
  var box = document.createElement('label'); box.className = 'simple-toggle'; box.setAttribute('data-sec', 'set');
  box.innerHTML = '<input type="checkbox" id="simpleHomeChk"> <span>حالت ساده‌ی صفحهٔ امروز (فقط وقت بعدی، اوقات و پیام روز)</span>';
  var ctl = document.querySelector('.controls');
  if (ctl) { var h2 = ctl.querySelector('h2'); (h2 ? h2.nextSibling : ctl.firstChild); ctl.insertBefore(box, h2 ? h2.nextSibling : ctl.firstChild); }
  var chk = document.getElementById('simpleHomeChk');
  var saved = false; try { saved = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (chk) {
    chk.checked = saved; applySimple(saved);
    chk.addEventListener('change', function () {
      applySimple(chk.checked);
      try { localStorage.setItem(KEY, chk.checked ? '1' : '0'); } catch (e) {}
    });
  } else applySimple(saved);
  /* سکوت مرورگر حذف شد (اعلان اقامه و آلارم گوشی جایگزین‌اند): خاموش نگه داشته می‌شود */
  var sl = document.getElementById('slOn');
  if (sl && sl.checked) { sl.checked = false; sl.dispatchEvent(new Event('change')); }
})();
