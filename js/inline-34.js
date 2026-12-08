
/* ===== times page: one period selector, one result per view ===== */
(function () {
  const $ = id => document.getElementById(id);
  const MAP = { daily: 'tpPD', weekly: 'tpPW', monthly: 'tpPM' };
  const vm = $('viewMode');
  if (vm) vm.addEventListener('change', () => { const b = $(MAP[vm.value]); if (b) b.click(); });
  const fold = $('tpResFold'), chips = $('tpChips');
  const syncFold = () => { if (fold && chips) fold.style.display = chips.children.length >= 2 ? '' : 'none'; };
  if (chips) new MutationObserver(syncFold).observe(chips, { childList: true });
  syncFold();
})();
