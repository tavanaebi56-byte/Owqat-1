
/* دکمهٔ شناور «ذخیره»: با کشیدن (موس یا لمس) به هر جای صفحه می‌رود و جایش به یاد می‌ماند */
(function () {
  const fab = document.getElementById('btnSave'); if (!fab) return;
  const KEY = 'owqat_fab_pos';
  const lsGet = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const lsSet = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const put = (l, t) => {
    const w = fab.offsetWidth, h = fab.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    l = Math.min(Math.max(4, l), Math.max(4, vw - w - 4)); t = Math.min(Math.max(4, t), Math.max(4, vh - h - 4));
    fab.style.setProperty('left', l + 'px', 'important'); fab.style.setProperty('top', t + 'px', 'important');
    fab.style.setProperty('right', 'auto', 'important'); fab.style.setProperty('bottom', 'auto', 'important');
    return [l, t];
  };
  const restore = () => {
    const p = lsGet(); if (!p || typeof p.x !== 'number') return;
    put(p.x * window.innerWidth, p.y * window.innerHeight);
  };
  let drag = null, moved = false;
  fab.addEventListener('pointerdown', e => {
    if (e.button != null && e.button > 0) return;
    const r = fab.getBoundingClientRect();
    drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY };
    moved = false;
    try { fab.setPointerCapture(e.pointerId); } catch (_) {}
  });
  fab.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return;
    moved = true; fab.classList.add('fab-dragging'); e.preventDefault();
    put(e.clientX - drag.dx, e.clientY - drag.dy);
  });
  const end = e => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    try { fab.releasePointerCapture(drag.id); } catch (_) {}
    drag = null; fab.classList.remove('fab-dragging');
    if (moved) {
      const r = fab.getBoundingClientRect();
      lsSet({ x: r.left / window.innerWidth, y: r.top / window.innerHeight });
      setTimeout(() => { moved = false; }, 0);
    }
  };
  fab.addEventListener('pointerup', end); fab.addEventListener('pointercancel', end);
  /* بعد از کشیدن، کلیک ذخیره اجرا نشود */
  document.addEventListener('click', e => { if (moved && e.target.closest && e.target.closest('#btnSave')) { e.stopPropagation(); e.preventDefault(); } }, true);
  window.addEventListener('resize', restore); window.addEventListener('orientationchange', () => setTimeout(restore, 250));
  restore();
})();
