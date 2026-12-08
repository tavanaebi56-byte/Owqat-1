
(function(){
  var PR=[['sobh','صبح'],['zohr','ظهر'],['asr','عصر'],['maghreb','مغرب'],['esha','عشاء']];
  var MODE={silent:{ic:'🔕',t:'بی‌صدا'},'default':{ic:'🔔',t:'پیش‌فرض'},adhan:{ic:'🕌',t:'اذان'}};
  var FA='۰۱۲۳۴۵۶۷۸۹';
  function fa(x){ return String(x).replace(/\d/g,function(d){return FA[d];}); }
  function get(k){ return window.owqatPmGet ? window.owqatPmGet(k) : {m:'default',pre:10}; }
  function set(k,patch){
    var cfg=window.owqatNativeCfg && window.owqatNativeCfg(); if(!cfg) return;
    cfg.pm=cfg.pm||{};
    var cur=get(k); cfg.pm[k]={m:patch.m||cur.m, pre:patch.pre!=null?patch.pre:cur.pre};
    cfg.en[k]=cfg.pm[k].m!=='silent';
    window.owqatSaveNative && window.owqatSaveNative();
  }
  function todayTime(k){
    try{ var d=findDay(isoOf(new Date())); var t=d&&d.d&&d.d[k]; return /^\d+:\d+$/.test(String(t||'').trim()) ? fa(String(t).trim().padStart(5,'0')) : '—'; }catch(e){ return '—'; }
  }
  function render(){
    var list=document.getElementById('pmList'); if(!list) return;
    var cnt={silent:0,'default':0,adhan:0};
    list.innerHTML=PR.map(function(p){
      var pm=get(p[0]); cnt[pm.m]++;
      var meta=MODE[pm.m].t+(pm.m==='silent'?'':' · '+(pm.pre>0?fa(pm.pre)+' دقیقه قبل':'بدون هشدار قبل'));
      return '<button type="button" class="pm-row" role="listitem" data-k="'+p[0]+'" data-m="'+pm.m+'" aria-label="'+p[1]+'، '+meta+'">'+
        '<span class="pm-ic" aria-hidden="true">'+MODE[pm.m].ic+'</span>'+
        '<span><span class="pm-name">'+p[1]+'</span><span class="pm-meta">'+meta+'</span></span>'+
        '<span class="pm-time">'+todayTime(p[0])+'</span></button>';
    }).join('');
    var sum=document.getElementById('pmSummary');
    if(sum){
      var parts=[]; if(cnt.adhan) parts.push(fa(cnt.adhan)+' نماز با اذان');
      if(cnt['default']) parts.push(fa(cnt['default'])+' پیش‌فرض');
      if(cnt.silent) parts.push(fa(cnt.silent)+' بی‌صدا');
      sum.textContent=parts.join('، ');
    }
  }
  var cur=null, curPre=10;
  function paint(){
    var sh=document.getElementById('pmSheet'); if(!sh||!cur) return;
    var pm=get(cur.k);
    document.getElementById('pmSheetTitle').textContent='نماز '+cur.name;
    sh.querySelectorAll('.pm-modes button').forEach(function(b){ var on=b.dataset.m===pm.m; b.setAttribute('aria-checked',on?'true':'false'); b.classList.toggle('on',on); });
    curPre=pm.pre;
    document.getElementById('pmPreVal').textContent=curPre>0?fa(curPre)+' دقیقه':'خاموش';
    document.getElementById('pmAll').textContent='اعمال همین حالت و هشدار روی هر ۵ نماز';
  }
  function open(k,name){ cur={k:k,name:name}; paint(); document.getElementById('pmSheet').hidden=false; var first=document.querySelector('#pmSheet .pm-modes button'); first&&first.focus(); }
  function close(){ document.getElementById('pmSheet').hidden=true; cur=null; render(); }
  document.addEventListener('click',function(e){
    var row=e.target.closest&&e.target.closest('#pmList .pm-row');
    if(row){ var name=row.querySelector('.pm-name').textContent; open(row.dataset.k,name); return; }
    var mb=e.target.closest&&e.target.closest('#pmSheet .pm-modes button');
    if(mb&&cur){
      if(mb.dataset.m==='adhan'){ var sel=document.getElementById('adhanMode'); if(sel&&sel.value==='off'){ sel.value='beep'; sel.dispatchEvent(new Event('change')); } }
      set(cur.k,{m:mb.dataset.m}); paint(); render(); return;
    }
    if(e.target.id==='pmMinus'&&cur){ curPre=Math.max(0,curPre-1); set(cur.k,{pre:curPre}); paint(); render(); return; }
    if(e.target.id==='pmPlus'&&cur){ curPre=Math.min(60,curPre+1); set(cur.k,{pre:curPre}); paint(); render(); return; }
    if(e.target.id==='pmClose'||e.target.id==='pmSheet'){ close(); return; }
    if(e.target.id==='pmAll'&&cur){
      var m=get(cur.k).m; PR.forEach(function(p){ set(p[0],{m:m,pre:curPre}); }); paint(); render(); return;
    }
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ var sh=document.getElementById('pmSheet'); if(sh&&!sh.hidden) close(); } });
  document.addEventListener('DOMContentLoaded',render);
  setTimeout(render,0);
  window.owqatPrayerRowsRender=render;
})();
