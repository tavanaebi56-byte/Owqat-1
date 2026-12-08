
(function () {
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const hav = (la1, lo1, la2, lo2) => { const r = Math.PI / 180, a = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2; return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a))); };
  /* همهٔ شهرها به ترتیب فاصله از نقطهٔ داده‌شده */
  window.owqatNearest = (la, lo) => (window.IR_CITIES || []).map(c => ({ c, d: hav(la, lo, c[1], c[2]) })).sort((a, b) => a.d - b.d);
  /* چند بار اندازه می‌گیرد و دقیق‌ترین نتیجه را برمی‌گرداند (حداکثر ۱۰ ثانیه، یا وقتی دقت ≤ ۳۰ متر شد) */
  window.owqatGetPos = cb => {
    if (!navigator.geolocation) { cb(null); return; }
    let best = null, done = false, wid = null, count = 0;
    const finish = () => { if (done) return; done = true; if (wid != null) navigator.geolocation.clearWatch(wid); cb(best); };
    wid = navigator.geolocation.watchPosition(p => {
      count++;
      if (!best || p.coords.accuracy < best.coords.accuracy) best = p;
      if (best.coords.accuracy <= 10) finish();
    }, () => { if (!best) { done = true; navigator.geolocation.clearWatch(wid); cb(null); } else finish(); },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
    setTimeout(finish, 20000);
  };

  /* داشبورد: موقعیت من → نزدیک‌ترین شهر در کادر + فهرست سه نزدیک‌ترین با فاصله */
  const box = document.getElementById('dashSearchBox') || document.getElementById('dashCityBox');
  if (box && !document.getElementById('dashGps')) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'dashGps'; btn.className = 'btn btn-sm btn-outline'; btn.textContent = '📍 موقعیت من';
    const hint = document.createElement('div'); hint.id = 'dashGpsHint';
    box.appendChild(btn); box.appendChild(hint);
    btn.onclick = () => {
      if (!window.owqatGetPos) return;
      btn.textContent = '⏳ در حال یافتن…';
      window.owqatGetPos(pos => {
        btn.textContent = '📍 موقعیت من';
        if (!pos) { hint.textContent = 'موقعیت دریافت نشد؛ دسترسی مکان را بررسی کنید.'; return; }
        const list = window.owqatNearest(pos.coords.latitude, pos.coords.longitude);
        const best = list[0].c;
        const weak = pos.coords.accuracy > 30 ? ' (دقت پایین است؛ کنار پنجره یا فضای باز بروید و دوباره بزنید)' : '';
        hint.textContent = 'دقت ±' + fa(Math.round(pos.coords.accuracy)) + ' متر' + weak + ' · انتخاب‌شده: ' + best[0] + ' · نزدیک‌ترین‌ها (برای تغییر بزنید): ';
        list.slice(0, 3).forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'dg-near'; b.textContent = x.c[0] + ' (' + fa(Math.round(x.d)) + ' کیلومتر)'; b.onclick = () => { try { window.pickCityByName(x.c[0]); } catch (e) {} const se = document.getElementById('dashCitySearch'); if (se) se.value = ''; hint.firstChild && (hint.firstChild.textContent = hint.firstChild.textContent.replace(/انتخاب‌شده: [^·]*/, 'انتخاب‌شده: ' + x.c[0] + ' ')); }; hint.appendChild(b); });
        const search = document.getElementById('dashCitySearch'), sel = document.getElementById('citySelect');
        if (window.pickCityByName) { try { window.pickCityByName(best[0]); } catch (e) {} }
        if (window.tpSetCity) { try { window.tpSetCity(best[0]); } catch (e) {} }
        if (window.mpAddCity) { try { window.mpAddCity({ name: best[0], lat: best[1], lon: best[2] }); } catch (e) {} }
        const opt = sel && [...sel.options].find(o => o.value === best[0] || o.textContent.trim() === best[0] || o.textContent.includes(best[0]));
        if (sel && opt) { sel.value = opt.value; sel.dispatchEvent(new Event('change', { bubbles: true })); }
        search.dispatchEvent(new Event('input', { bubbles: true }));
        search.dispatchEvent(new Event('change', { bubbles: true }));
        search.value = best[0];
      });
    };
  }

  /* دکمهٔ شناور بالا */
  const top = document.getElementById('toTopBtn');
  const scroller = () => document.scrollingElement || document.documentElement;
  const onScroll = () => { const y = Math.max(window.scrollY, scroller().scrollTop, document.querySelector('.app') ? document.querySelector('.app').scrollTop : 0); top.classList.toggle('show', y > 300); };
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('scroll', onScroll, { passive: true, capture: true });
  top.onclick = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); scroller().scrollTo && scroller().scrollTo({ top: 0, behavior: 'smooth' }); document.querySelectorAll('.app, .times-page, .moon-page, .qibla-page, .help-page, .controls').forEach(el => { if (el.scrollTop) el.scrollTo({ top: 0, behavior: 'smooth' }); }); };
})();
