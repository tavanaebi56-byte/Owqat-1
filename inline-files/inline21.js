
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hp-jump]'); if (!b) return;
  const d = document.getElementById(b.dataset.hpJump); if (!d) return;
  const box = document.querySelector('#helpPage .hp-secs'); if (box) box.hidden = false;
  if (box) box.querySelectorAll(':scope > details').forEach(x => { x.style.display = x === d ? '' : 'none'; x.open = x === d; });
  d.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-hp-tab]'); if (!t) return;
  setTimeout(() => { const tb = document.querySelector('[data-qtab="' + t.dataset.hpTab + '"]'); if (tb) tb.click(); }, 60);
});
