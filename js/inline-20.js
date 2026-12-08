
/* v4.19.1: تعدیل ماه قمری برای همهٔ برنامه (داشبورد، اوقات شهرها، خروجی، ماه) */
(function () {
  const HJ = ['محرم','صفر','ربیع‌الاول','ربیع‌الثانی','جمادی‌الاول','جمادی‌الثانی','رجب','شعبان','رمضان','شوال','ذی‌القعده','ذی‌الحجه'];
  const fa = x => String(x).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const hasAdj = () => Object.keys(LUN.QLEN).length > 0;
  const qv = () => JSON.stringify(LUN.QLEN);
  function refreshCity(c, ver) {
    Object.keys(c.months || {}).forEach(mn => (c.months[mn] || []).forEach(d => {
      if (!d || !d.miladi) return;
      if (hasAdj()) {
        if (!d._q0) d._q0 = { q_day: d.q_day, q_month: d.q_month, q_month_num: d.q_month_num, q_year: d.q_year, qamari: d.qamari, qamari_full: d.qamari_full };
        const o = LUN.of(d.miladi);
        d.q_day = o.q_day; d.q_month = HJ[o.q_month_num - 1]; d.q_month_num = o.q_month_num; d.q_year = o.q_year;
        d.qamari = String(o.q_day); d.qamari_full = `${o.q_day} ${d.q_month} (${o.q_month_num}) ${o.q_year}`;
      } else if (d._q0) { Object.assign(d, d._q0); delete d._q0; }
    }));
    c._qv = ver;
  }
  function tick() {
    if (typeof cities === 'undefined' || !cities.length) return;
    const ver = qv();
    cities.forEach(c => { if (c._qv !== ver) { try { refreshCity(c, ver); } catch (e) {} } });
  }
  setInterval(tick, 1200);

  /* ---- بخش تعدیل در تنظیمات ---- */
  const anchor = [...document.querySelectorAll('[data-sec="set"]')].find(e => /تم/.test(e.textContent) && e.tagName === 'DIV');
  if (!anchor) return;
  const box = document.createElement('div'); box.id = 'qlBox'; box.setAttribute('data-sec', 'set');
  box.innerHTML = '<label>📅 تعدیل ماه‌های قمری (برای همهٔ برنامه)</label>' +
    '<div class="st">هر ماه را ۲۹ یا ۳۰ روز کنید؛ ماه‌های بعد به‌صورت خودکار جابه‌جا می‌شوند. مثال: شعبان ۲۹ روز → ۳۰ روز. این تغییر در داشبورد، اوقات شهرها، خروجی و تب ماه اعمال می‌شود.</div>' +
    '<div class="qlr"><select id="qlMonth"></select><select id="qlLen"><option value="29">۲۹ روز</option><option value="30">۳۰ روز</option></select><button type="button" id="qlApply">اعمال</button></div>' +
    '<div id="qlList"></div>' +
    '<div class="qlr"><button type="button" id="qlReset">بازنشانی همهٔ تعدیل‌ها</button></div>';
  anchor.parentNode.insertBefore(box, anchor);
  /* v4.19.6: کنترل ۰ / −۱ / +۱ شروع ماه قمری به تنظیمات منتقل شد (همان دکمه‌ها و همان منطق) */
  const qa = document.querySelector('.q-adjust');
  if (qa) { qa.style.display = ''; box.insertBefore(qa, box.firstChild); }

  const selM = document.getElementById('qlMonth'), selL = document.getElementById('qlLen');
  let months = [];
  function fillMonths() {
    months = LUN.listMonths(2, 18);
    const prev = selM.value;
    selM.innerHTML = months.map(m => `<option value="${m.k}">${HJ[m.num - 1]} ${fa(m.year)} (${fa(m.len)} روز)${m.adj ? ' ✱' : ''}</option>`).join('');
    if (prev) selM.value = prev; else { const cur = months[2] || months[0]; selM.value = cur.k; }
    syncLen();
  }
  function syncLen() { const m = months.find(x => String(x.k) === selM.value); if (m) selL.value = String(m.len); }
  function renderList() {
    const keys = Object.keys(LUN.QLEN).map(Number).sort((a, b) => a - b);
    const el = document.getElementById('qlList');
    if (!keys.length) { el.textContent = 'هیچ تعدیلی ثبت نشده است؛ تقویم قمری طبق محاسبهٔ پیش‌فرض است.'; return; }
    el.innerHTML = 'تعدیل‌های فعال: ' + keys.map(k => { const mi = LUN.monthInfo(k); return `${HJ[mi.num - 1]} ${fa(mi.year)} → ${fa(LUN.QLEN[k])} روز`; }).join(' ، ');
  }
  selM.addEventListener('change', syncLen);
  document.getElementById('qlApply').addEventListener('click', () => {
    LUN.setLen(+selM.value, +selL.value);
    fillMonths(); renderList(); tick();
  });
  document.getElementById('qlReset').addEventListener('click', () => {
    if (!confirm('همهٔ تعدیل‌های ماه قمری پاک شود؟')) return;
    LUN.clearLen(); fillMonths(); renderList(); tick();
  });
  fillMonths(); renderList();
})();
