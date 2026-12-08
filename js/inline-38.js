
(function(){
  /* بیشتر: فقط بخش‌هایی که در نوار پایین نیستند */
  var sh = document.getElementById('secSheet');
  if (sh) sh.querySelectorAll('button[data-go="home"],button[data-go="times"],button[data-go="out"],button[data-go="pray"]').forEach(function(x){ x.remove(); });
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('#sideNav [data-go="out"]');
    if (!b) return;
    setTimeout(function(){
      var t = document.getElementById('tpPreview');
      if (t) { var d = t.closest('details'); while (d) { d.open = true; d = d.parentElement && d.parentElement.closest('details'); } }
      if (t) t.scrollIntoView({behavior:'smooth', block:'center'});
    }, 450);
  });
})();
