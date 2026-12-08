
/* اندازهٔ یکسان «بسم الله» */
(function(){var s=document.getElementById('bismSize');if(!s)return;
 function ap(v){document.documentElement.style.setProperty('--bism-size',v);s.value=v;try{localStorage.setItem('owqat_bismsize',v)}catch(e){}}
 var v='1.7rem';try{v=localStorage.getItem('owqat_bismsize')||v}catch(e){}
 if(![].some.call(s.options,function(o){return o.value===v}))v='1.7rem';
 ap(v);s.addEventListener('change',function(){ap(s.value)});
 /* پیش‌نمایش فونت برنامه */
 var fs=document.getElementById('fontSelect');
 if(fs){[].forEach.call(fs.options,function(o){o.style.fontFamily=o.value==='System'?"system-ui,Tahoma,sans-serif":"'"+o.value+"',Tahoma,sans-serif";});}
})();
