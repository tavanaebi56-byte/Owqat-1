

(function () {
  const $ = id => document.getElementById(id);
  const box = $('dashCalc'), setBox = $('setCalc'); if (!box || !window.CALC) return;
  const boxes = [box, setBox].filter(Boolean);
  /* یک‌بار: عصر پیش‌فرض شافعی */
  try { if (!localStorage.getItem('owqat_asr_419')) { window.CALC.O.asr = 'S'; window.CALC.save(); localStorage.setItem('owqat_asr_419', '1'); if ($('tpAsr')) $('tpAsr').value = 'S'; window.CALC.apply(true); } } catch (e) {}
  boxes.forEach(bx => bx.addEventListener('click', e => {
    const b = e.target.closest('button[data-dc]'); if (!b) return;
    const v = b.dataset.v;
    if (b.dataset.dc === 'mode') {
      const act = cities.find(c => c.id === activeCityId);
      if (act && !act.virtual) { act.srcMode = v; try { saveToStorage(); } catch (e) {} window.CALC.apply(true); }
    }
    if (b.dataset.dc === 'meth') { $(v === 'UQ' ? 'tpMUQ' : 'tpMMWL').click(); }
    if (b.dataset.dc === 'asr') { $('tpAsr').value = v; $('tpAsr').dispatchEvent(new Event('change')); }
    sync();
  }));
  function sync() {
    const O = window.CALC.O, act = (typeof cities !== 'undefined') ? cities.find(c => c.id === activeCityId) : null;
    const noFile = !!(act && act.virtual);
    const want = { mode: noFile ? 'auto' : ((act && (act.srcMode || O.mode)) === 'auto' ? 'auto' : 'file'), meth: O.method || 'UQ', asr: O.asr || 'S' };
    boxes.forEach(bx => bx.querySelectorAll('button[data-dc]').forEach(b => {
      const k = b.dataset.dc;
      b.classList.toggle('on', want[k] === b.dataset.v);
      if (k === 'mode' && b.dataset.v === 'file') { b.disabled = noFile; b.title = noFile ? 'این شهر فایل اکسل ندارد؛ محاسبهٔ خودکار استفاده می‌شود' : ''; }
    }));
    /* نمایش هشدار دقت وقتی منبع خودکار است */
    const note = $('dashCalcNote');
    if (note) note.hidden = (want.mode !== 'auto');
  }
  setInterval(sync, 700); sync();
})();
