
(function(){
  if(window.__qicImageActionsV4) return; window.__qicImageActionsV4=true;
  const $ = (el,sel)=>el.querySelector(sel);
  function safeName(n,ext){return 'surah-'+String(n||'intro')+'-introduction.'+ext;}
  function getText(card){
    const body=$(card,'.qic-export-content');
    const title=$(card,'.qic-title')?.innerText || 'معرفی سوره';
    const tags=[...body.querySelectorAll('.qic-tags span')].map(x=>x.innerText.trim()).join(' | ');
    const meaning=[...body.querySelectorAll('.qic-section ul li')].map(x=>'• '+x.innerText.trim());
    const sections=[...body.querySelectorAll('.qic-section ol li')].map((x,i)=>'‏'+String(i+1).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])+'. '+(x.querySelector('.qic-li-text')?.innerText || x.innerText).trim());
    const explain=$(body,'.qic-explain p')?.innerText || '';
    return [title,tags,'','معانی نام سوره',...meaning,'','تقسیم‌بندی محتوایی سوره',...sections,'','شرح ساده و محاوره‌ای',explain].join('\n');
  }
  function applyFont(card,preferControls){
    const family=$(card,'.qic-font-family'), size=$(card,'.qic-font-size'), body=$(card,'.qic-export-content');
    if(!body) return;
    let saved={}; try{saved=JSON.parse(localStorage.getItem('qic_font_settings')||'{}')}catch(e){}
    const f=preferControls ? (family?.value || 'Vazirmatn') : (saved.family || family?.value || 'Vazirmatn');
    const z=preferControls ? (size?.value || '17') : (saved.size || size?.value || '17');
    body.style.setProperty('--qic-font-family',"'"+f+"'");
    body.style.setProperty('--qic-font-size',z+'px');
    if(family) family.value=f;
    if(size) size.value=String(z);
    try{localStorage.setItem('qic_font_settings',JSON.stringify({family:f,size:z}))}catch(e){}
  }
  async function capture(card){
    if(typeof window.html2canvas!=='function') throw new Error('ابزار ساخت عکس بارگذاری نشده است؛ اتصال اینترنت را بررسی و دوباره تلاش کنید.');
    const details=$(card,'.qic-details'), body=$(card,'.qic-export-content');
    const wasOpen=details.open, oldScroll=window.scrollY;
    details.open=true; applyFont(card); details.classList.add('qic-capturing');
    try{
      if(document.fonts?.ready) await document.fonts.ready;
      const canvas=await window.html2canvas(details,{scale:2,backgroundColor:'#fffef9',useCORS:true,logging:false,windowWidth:Math.max(document.documentElement.clientWidth,details.scrollWidth),scrollX:0,scrollY:0});
      return {canvas,wasOpen,details,body,oldScroll};
    }catch(err){details.classList.remove('qic-capturing');details.open=wasOpen;throw err;}
  }
  function finish(x){x.details.classList.remove('qic-capturing');x.details.open=x.wasOpen;window.scrollTo(0,x.oldScroll)}
  function download(blob,name){
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);
  }
  async function exportPdf(canvas,n){
    const J=window.jspdf?.jsPDF || window.jsPDF;
    if(!J) throw new Error('کتابخانهٔ PDF بارگذاری نشده است؛ اتصال اینترنت را بررسی کنید.');
    const pdf=new J({orientation:'portrait',unit:'mm',format:'a4'});
    const pageW=190,pageH=277, sliceH=Math.floor(canvas.width*pageH/pageW);
    let y=0,page=0;
    while(y<canvas.height){
      const h=Math.min(sliceH,canvas.height-y), part=document.createElement('canvas');
      part.width=canvas.width;part.height=h;
      part.getContext('2d').drawImage(canvas,0,y,canvas.width,h,0,0,canvas.width,h);
      if(page++) pdf.addPage();
      const img=part.toDataURL('image/jpeg',.94),mmH=h*pageW/canvas.width;
      pdf.addImage(img,'JPEG',10,10,pageW,mmH,undefined,'FAST');
      y+=h;
    }
    pdf.save(safeName(n,'pdf'));
  }
  window.qicApplyFont=applyFont;
  document.addEventListener('change',function(e){
    const card=e.target.closest('.qr-intro-card'); if(!card) return;
    if(e.target.matches('.qic-font-family,.qic-font-size')) applyFont(card,true);
  },true);
  document.addEventListener('click',async function(e){
    const textBtn=e.target.closest('[data-qic-text]');
    if(textBtn){
      e.preventDefault();e.stopPropagation();
      const card=textBtn.closest('.qr-intro-card'), action=textBtn.dataset.qicText, n=card?.dataset.surah;
      if(!card)return;
      const txt=getText(card),name=safeName(n,'txt');
      try{
        if(action==='copy' && navigator.clipboard?.writeText){await navigator.clipboard.writeText(txt);alert('متن معرفی سوره کپی شد.')}
        else if(action==='share' && navigator.share){await navigator.share({title:'معرفی سوره',text:txt})}
        else download(new Blob(['\ufeff',txt],{type:'text/plain;charset=utf-8'}),name);
      }catch(err){if(err.name!=='AbortError')alert(err.message||'خروجی متن انجام نشد.')}
      return;
    }
    const btn=e.target.closest('[data-qic-image],[data-qic-pdf]'); if(!btn)return;
    e.preventDefault();e.stopPropagation();
    const card=btn.closest('.qr-intro-card');if(!card)return;
    const action=btn.dataset.qicImage||btn.dataset.qicPdf,n=card.dataset.surah;
    const original=btn.textContent;btn.disabled=true;btn.textContent='در حال آماده‌سازی…';
    let made;
    try{
      made=await capture(card);
      if(btn.hasAttribute('data-qic-pdf')) await exportPdf(made.canvas,n);
      else{
        const blob=await new Promise(resolve=>made.canvas.toBlob(resolve,'image/jpeg',.95));
        if(!blob)throw new Error('تبدیل کارت به عکس انجام نشد.');
        const file=new File([blob],safeName(n,'jpg'),{type:'image/jpeg'});
        if(action==='share' && navigator.share && (!navigator.canShare || navigator.canShare({files:[file]}))){
          await navigator.share({files:[file],title:'معرفی سوره',text:'معرفی سورهٔ شماره '+n});
        }else{
          download(blob,safeName(n,'jpg'));
          if(action==='share')alert('ارسال مستقیم در این مرورگر پشتیبانی نمی‌شود؛ عکس ذخیره شد و می‌توانید آن را از گالری ارسال کنید.');
        }
      }
    }catch(err){if(err && err.name!=='AbortError')alert(err.message||'ساخت خروجی ناموفق بود.')}
    finally{if(made)finish(made);btn.disabled=false;btn.textContent=original;}
  },true);
  document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('.qr-intro-card').forEach(applyFont)});
})();
