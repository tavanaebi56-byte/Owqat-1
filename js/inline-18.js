
(function(){
  const KEY = 'owqat_dash_panels_v1';
  const ids = ['panelInfo','panelCity','panelNav'];
  function load(){
    try{
      const s = JSON.parse(localStorage.getItem(KEY) || '{}');
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (typeof s[id] === 'boolean') el.open = s[id];
      });
    }catch(e){}
  }
  function save(){
    try{
      const s = {};
      ids.forEach(id => { const el = document.getElementById(id); if (el) s[id] = !!el.open; });
      localStorage.setItem(KEY, JSON.stringify(s));
    }catch(e){}
  }
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('toggle', save);
  });
  // پیش‌فرض: اطلاعات باز، بقیه بسته (مگر ذخیره قبلی)
  load();
})();
