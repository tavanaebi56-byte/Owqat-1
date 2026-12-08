(function(){
  var r = document.getElementById('shareRow');
  if (r) {
    var local = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname) || !/^https?:$/.test(location.protocol);
    var pub = String(window.OWQAT_PUBLIC_URL || '').trim();
    r.classList.toggle('share-off', !(!local || /^https:\/\//.test(pub)));
  }
  var d = document.getElementById('tpResFold');
  if (d) {
    try { d.open = localStorage.getItem('owqat_fold_tpres') !== '0'; } catch (_) {}
    d.addEventListener('toggle', function () { try { localStorage.setItem('owqat_fold_tpres', d.open ? '1' : '0'); } catch (_) {} });
  }
})();