
/* کار بدون اینترنت: ثبت service worker (نصب/ارسال برنامه از برنامه حذف شده است) */
(function(){
  if(/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator&&!/Electron\//.test(navigator.userAgent)){
    window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
  }
})();
(function(){var k='owqat_uiscale',sel=document.getElementById('uiScale');function ap(v){document.documentElement.style.fontSize=(16*v)+'px';}var v=parseFloat(localStorage.getItem(k)||'1');if(!(v>0))v=1;ap(v);if(sel){sel.value=String(v);sel.addEventListener('change',function(){v=parseFloat(sel.value)||1;try{localStorage.setItem(k,String(v));}catch(e){}ap(v);});}})();
