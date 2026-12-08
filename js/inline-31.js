
(function(){
  var bar=document.getElementById('qrAuto'), up=document.getElementById('qrTop');
  var tA=0, tT=0;
  function awake(){
    if(bar){ bar.classList.remove('faded'); clearTimeout(tA); tA=setTimeout(function(){ bar.classList.add('faded'); }, 3500); }
    if(up){ up.classList.add('awake'); clearTimeout(tT); tT=setTimeout(function(){ up.classList.remove('awake'); }, 3500); }
  }
  ['pointerdown','touchstart','wheel','keydown'].forEach(function(ev){
    window.addEventListener(ev, awake, {capture:true, passive:true});
  });
  awake();
  if(bar){
    var drag=null;
    bar.addEventListener('pointerdown', function(e){
      if(e.target.closest && e.target.closest('button')) return;
      var r=bar.getBoundingClientRect();
      drag={x:e.clientX-r.left, y:e.clientY-r.top, id:e.pointerId};
      try{ bar.setPointerCapture(e.pointerId); }catch(_){}
    });
    bar.addEventListener('pointermove', function(e){
      if(!drag || e.pointerId!==drag.id) return;
      var w=bar.offsetWidth, h=bar.offsetHeight;
      var L=Math.max(4, Math.min(window.innerWidth-w-4, e.clientX-drag.x));
      var T=Math.max(4, Math.min(window.innerHeight-h-4, e.clientY-drag.y));
      bar.style.transform='none'; bar.style.left=L+'px'; bar.style.top=T+'px'; bar.style.bottom='auto';
      bar.classList.add('dragging');
    });
    var end=function(){ drag=null; bar.classList.remove('dragging'); };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  }
  /* انتخاب حاشیهٔ آیه‌ها (ذخیره می‌شود) */
  var q=document.getElementById('quranPage'), fsel=document.getElementById('qr-vframe');
  function setFrame(v){ if(q) q.dataset.frame=v; if(fsel) fsel.value=v; try{ localStorage.setItem('qr_vframe', v); }catch(e){} }
  var fv='simple'; try{ fv=localStorage.getItem('qr_vframe')||fv; }catch(e){}
  setFrame(fv);
  if(fsel) fsel.addEventListener('change', function(){ setFrame(fsel.value); });
})();
