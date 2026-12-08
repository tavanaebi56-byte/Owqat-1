
/* v4.18: فهرست بخش‌ها (منوی کشویی پایین)، فهرست تم‌ها، جستجوی شهر در داشبورد */
(function () {
  const nav = document.getElementById('sideNav'), more = document.getElementById('secMoreBtn');
  if (!nav || !more) return;
  const sheet = document.createElement('div'); sheet.id = 'secSheet'; sheet.hidden = true; sheet.setAttribute('role', 'navigation'); sheet.setAttribute('aria-label', 'فهرست بخش‌های برنامه');
  const labels = [...nav.querySelectorAll('button[data-go]')];
  labels.forEach(b => {
    const x = document.createElement('button'); x.type = 'button'; x.dataset.go = b.dataset.go; x.textContent = b.textContent.trim();
    if (b.classList.contains('active')) x.classList.add('act');
    x.addEventListener('click', () => { nav.querySelector('[data-go="' + b.dataset.go + '"]').click(); close(); });
    sheet.appendChild(x);
  });
  document.body.appendChild(sheet);
  const close = () => { sheet.hidden = true; more.setAttribute('aria-expanded', 'false'); };
  const open = () => { sheet.querySelectorAll('button').forEach(x => x.classList.toggle('act', x.dataset.go === (document.querySelector('.app') || {}).dataset?.sec)); sheet.hidden = false; more.setAttribute('aria-expanded', 'true'); };
  more.addEventListener('click', e => { e.stopPropagation(); sheet.hidden ? open() : close(); });
  more.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); more.click(); } });
  document.addEventListener('click', e => { if (!sheet.hidden && !sheet.contains(e.target) && e.target !== more) close(); });

  /* جستجوی شهر در داشبورد: همان شهرها برای داشبورد، قبله‌نما و خروجی */
  const nz = t => String(t || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\s\-()]/g, '');
  const dl = document.getElementById('dashCityDL'), inp = document.getElementById('dashCitySearch');
  if (dl) dl.innerHTML = (window.IR_CITIES || []).map(c => `<option value="${c[0]}"></option>`).join('');
  function pickCity(name) {
    const q = nz(name); if (!q || typeof cities === 'undefined') return;
    const IR = window.IR_CITIES || [];
    const ir = IR.find(c => nz(c[0]) === q) || IR.find(c => nz(c[0]).startsWith(q)) || IR.find(c => nz(c[0]).includes(q));
    if (!ir) return;
    const shown = document.getElementById('dashCitySearch'); if (shown) shown.value = ir[0];
    const ex = cities.find(c => nz(c.name) === nz(ir[0]) || nz(c.name).endsWith(nz(ir[0])));
    let id = ex ? ex.id : null;
    if (!id) {
      const base = cities.find(c => c.months && Object.keys(c.months).length);
      if (!base) return;
      const months = JSON.parse(JSON.stringify(base.months));
      Object.keys(months).forEach(mn => (months[mn] || []).forEach(d => { delete d._o; /* زمان‌های فایل شهر پایه کپی نمی‌شوند؛ شهر مجازی همیشه با محاسبهٔ خودکار مختصات خودش حساب می‌شود */ delete d.sobh; delete d.toloo; delete d.zohr; delete d.asr; delete d.maghreb; delete d.esha; })); 
      const nc = { id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: ir[0], lat: String(ir[1]), lon: String(ir[2]), tz: ir[3], year: base.year, months, virtual: true };
      cities.push(nc); id = nc.id;
      try { renderCityUI(); } catch (e) {}
    }
    try { switchCity(id); } catch (e) {}
    const sel = document.getElementById('citySelect'); if (sel) { sel.value = id; sel.dispatchEvent(new Event('change')); }
    try { window.tpDashCity && window.tpDashCity(); } catch (e) {}
  }
  window.pickCityByName = pickCity;
  if (inp) {
    const go = () => { const v = inp.value; pickCity(v); inp.blur(); };
    inp.addEventListener('change', () => { if (inp.value) go(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  }
})();
