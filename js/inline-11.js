
(function(){var m=document.getElementById('pvModal');if(!m)return;
 function close(){m.hidden=true;}
 var b=document.getElementById('pvBack');if(b)b.addEventListener('click',close);
 m.addEventListener('click',function(e){if(e.target===m)close();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden)close();});
 /* دکمهٔ بازگشت گوشی پنجره را می‌بندد */
 new MutationObserver(function(){
  if(!m.hidden){try{history.pushState({pv:1},'');}catch(_){}}
 }).observe(m,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('popstate',function(){if(!m.hidden)m.hidden=true;});
})();
