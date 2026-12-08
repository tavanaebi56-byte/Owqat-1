/* v6.0.20: فهرست کامل روستاها و شهرهای کوچک.
   اگر فایل cities/places-ir.json کنار برنامه باشد، به فهرست شهرها اضافه می‌شود.
   قالب فایل: [["نام", عرض جغرافیایی, طول جغرافیایی, "Asia/Tehran"], ...]
   جستجو، «موقعیت من» و نزدیک‌ترین نقطه از همین فهرست استفاده می‌کنند. */
(function () {
  if (!window.IR_CITIES) return;
  fetch('cities/places-ir.json', { cache: 'force-cache' })
    .then(r => (r.ok ? r.json() : null))
    .then(list => {
      if (!Array.isArray(list)) return;
      const IR = window.IR_CITIES;
      const seen = new Set(IR.map(c => c[0] + '|' + Number(c[1]).toFixed(2) + '|' + Number(c[2]).toFixed(2)));
      let added = 0;
      list.forEach(p => {
        if (!Array.isArray(p) || !p[0] || !isFinite(p[1]) || !isFinite(p[2])) return;
        const key = p[0] + '|' + Number(p[1]).toFixed(2) + '|' + Number(p[2]).toFixed(2);
        if (seen.has(key)) return;
        seen.add(key);
        IR.push([String(p[0]), Number(p[1]), Number(p[2]), p[3] || 'Asia/Tehran']);
        added++;
      });
      const dl = document.getElementById('dashCityDL');
      if (dl) dl.innerHTML = IR.map(c => '<option value="' + String(c[0]).replace(/"/g, '&quot;') + '"></option>').join('');
      window.PLACES_LOADED = added;
    })
    .catch(() => {});
})();
