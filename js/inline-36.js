
(function(){ var s=document.getElementById('clockSel'); if(!s) return;
  try{ s.value = localStorage.getItem('owqat_clock')==='24' ? '24' : '12'; }catch(e){}
  s.addEventListener('change', function(){ try{ localStorage.setItem('owqat_clock', s.value); }catch(e){} location.reload(); });
})();
