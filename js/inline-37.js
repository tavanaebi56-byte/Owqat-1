
(function(){
  var sel = document.getElementById('presetSel'); if (!sel) return;
  var P = {
    simple: { dstyle: 'cards', font: 'Vazirmatn', clock: '12' },
    print:  { dstyle: 'list',  font: 'Vazirmatn', clock: '24' },
    night:  { dstyle: 'night', font: 'Vazirmatn', clock: '12' }
  };
  function get(k){ try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function current(){
    var ds = get('owqat_dstyle') || 'cards', fn = get('owqat_font') || 'Vazirmatn', ck = get('owqat_clock') === '24' ? '24' : '12';
    for (var k in P) if (P[k].dstyle === ds && P[k].font === fn && P[k].clock === ck) return k;
    return '';
  }
  sel.value = current();
  sel.addEventListener('change', function(){
    var p = P[sel.value]; if (!p) return;
    try {
      localStorage.setItem('owqat_dstyle', p.dstyle);
      localStorage.setItem('owqat_font', p.font);
      localStorage.setItem('owqat_clock', p.clock);
    } catch (e) {}
    location.reload();
  });
})();
