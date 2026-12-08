
(function(){
  var bar=document.getElementById('qrAuto'); if(!bar) return;
  var reader=document.getElementById('qr-v-read');
  var speed=0, last=0, raf=0;
  function setSpeed(v){
    speed=v;
    bar.querySelectorAll('button').forEach(function(b){ b.classList.toggle('on', +b.dataset.speed===v); });
    if(v>0 && !raf){ last=0; raf=requestAnimationFrame(step); }
  }
  function step(ts){
    if(!last) last=ts;
    var dt=(ts-last)/1000; last=ts;
    if(speed>0 && reader && reader.classList.contains('on')){
      window.scrollBy(0, speed*dt);
      raf=requestAnimationFrame(step);
    } else { raf=0; }
  }
  bar.addEventListener('click', function(e){
    var b=e.target.closest('button'); if(b) setSpeed(+b.dataset.speed);
  });
  ['touchstart','wheel','mousedown'].forEach(function(ev){
    window.addEventListener(ev, function(){ if(speed>0) setSpeed(0); }, {passive:true});
  });
  function sync(){
    var qp = document.getElementById('quranPage'); var show = !!(reader && reader.classList.contains('on') && qp && !qp.hidden); var up0 = document.getElementById('qrTop'); if (up0) up0.style.display = show ? '' : 'none';
    bar.classList.toggle('show', !!show);
    if(!show && speed>0) setSpeed(0);
  }
  if(reader) new MutationObserver(sync).observe(reader,{attributes:true,attributeFilter:['class']}); if(document.getElementById('quranPage')) new MutationObserver(sync).observe(document.getElementById('quranPage'),{attributes:true,attributeFilter:['hidden']});
  sync();
})();
