
(function () {
  function getMode() { try { return localStorage.getItem('owqat_clock') === '24' ? '24' : '12'; } catch (e) { return '12'; } }
  function syncClock() {
    const m = getMode();
    const a = document.getElementById('clk12'), b = document.getElementById('clk24');
    if (a) { a.classList.toggle('p', m === '12'); a.setAttribute('aria-pressed', String(m === '12')); }
    if (b) { b.classList.toggle('p', m === '24'); b.setAttribute('aria-pressed', String(m === '24')); }
  }
  document.addEventListener('click', function (e) {
    const btn = e.target.closest && e.target.closest('#clk12,#clk24');
    if (!btn) return;
    try { localStorage.setItem('owqat_clock', btn.id === 'clk24' ? '24' : '12'); } catch (err) {}
    syncClock();
    try { if (typeof renderDashboard === 'function') renderDashboard(); } catch (err) {}
    try { if (typeof tpDashCity === 'function') tpDashCity(); } catch (err) {}
    try { if (typeof render === 'function') render(); } catch (err) {}
  });
  syncClock();
  document.addEventListener('DOMContentLoaded', syncClock);
})();
