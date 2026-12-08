
/* ===== v3.8: qibla compass UI + bismillah splash ===== */
(function () {
  const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
  const rose = $('qRose'), card = $('qiblaCard');
  if (!rose || !card) return;
  let note = '', qSel = null, gps = null, heading = null, sensorOn = false, vx = 0, vy = 0, hasSm = false, aligned = false, raf = 0, lastSensorAt = 0;
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || rose).appendChild(e); return e; };
  const fa = (n, d) => toFa((+n).toFixed(d == null ? 0 : d).replace('.', '٫'));
  for (let a = 0; a < 360; a += 10) {
    const maj = a % 30 === 0, r1 = maj ? 80 : 86, rad = a * Math.PI / 180;
    mk('line', { x1: 100 + r1 * Math.sin(rad), y1: 100 - r1 * Math.cos(rad), x2: 100 + 92 * Math.sin(rad), y2: 100 - 92 * Math.cos(rad), class: 'q-tick' + (maj ? ' maj' : '') });
  }
  [['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(([t, a]) => {
    const rad = a * Math.PI / 180, e = mk('text', { x: 100 + 68 * Math.sin(rad), y: 100 - 68 * Math.cos(rad), class: 'q-card-l' + (t === 'N' ? ' n' : '') });
    e.textContent = t;
  });
  const qm = mk('g', { id: 'qMark' });
  mk('line', { x1: 100, y1: 100, x2: 100, y2: 34, class: 'q-needle' }, qm);
  const kb = mk('g', { class: 'q-kaaba' }, qm);
  mk('rect', { x: 91, y: 8, width: 18, height: 20, rx: 2.5, class: 'b' }, kb);
  mk('rect', { x: 91, y: 13, width: 18, height: 4, class: 's' }, kb);

  const num = v => parseFloat(normFa(String(v || '')).replace('/', '.').replace('٫', '.'));
  function getPos() {
    if (gps) return { la: gps.la, lo: gps.lo, src: 'موقعیت GPS شما' };
    if (qSel) return { la: qSel[1], lo: qSel[2], src: 'شهر: ' + qSel[0] };
    const la = num($('lat').value), lo = num($('lon').value);
    return (isFinite(la) && isFinite(lo)) ? { la, lo, src: 'مختصات شهر: ' + (($('cityName') || {}).value || '') } : null;
  }
  function defDecl(p) { if (!p || p.la < 24 || p.la > 40.5 || p.lo < 43.5 || p.lo > 63.8) return 0; return Math.round((4.6 + 0.12 * (p.la - 32) - 0.18 * (p.lo - 52)) * 2) / 2; } // انحراف مغناطیسی تقریبی برای ایران (۲.۵ تا ۶.۵ درجه شرقی)
  function getDecl(p) { let v = null; try { v = localStorage.getItem('owqat_qdecl'); } catch (e) {} const n = v == null || v === '' ? NaN : parseFloat(v); return isFinite(n) ? n : defDecl(p); }
  function draw() {
    raf = 0;
    const p = getPos();
    if (!p) { $('qDeg').textContent = '—'; $('qHint').textContent = 'مختصات شهر را وارد کنید.'; $('qSrc').textContent = ''; return; }
    const g = qiblaGeo(p.la, p.lo), q = g.bearing, dec = getDecl(p);
    const inp = $('qDecl'); if (document.activeElement !== inp) inp.value = dec;
    if (sensorOn && Date.now() - lastSensorAt > 4000) heading = null;
    const h = heading == null ? 0 : (heading + dec + 360) % 360;
    rose.setAttribute('transform', 'rotate(' + (-h).toFixed(2) + ' 100 100)');
    qm.setAttribute('transform', 'rotate(' + q.toFixed(2) + ' 100 100)');
    $('qDeg').textContent = fa(q, 1) + '°';
    $('qSrc').textContent = p.src;
    $('qDist').textContent = g.km ? 'فاصله تا کعبه: ' + toFa(Math.round(g.km).toString()) + ' کیلومتر' : '';
    if (heading == null) {
      aligned = false; card.classList.remove('aligned');
      $('qHint').textContent = note || window.qGpsNote || (sensorOn ? 'در انتظار دادهٔ سنسور… گوشی را حرکت دهید.' : 'برای جهت‌یابی زنده «فعال‌سازی قبله‌نما» را بزنید. فعلاً بالای تصویر = شمال.');
      return;
    }
    const diff = ((q - h + 540) % 360) - 180, ad = Math.abs(diff);
    const now = ad <= 3;
    $('qHint').textContent = now ? '✅ رو به قبله هستید' : (diff > 0 ? '↻ ' + fa(ad) + ' درجه به راست بچرخید' : '↺ ' + fa(ad) + ' درجه به چپ بچرخید');
    card.classList.toggle('aligned', now);
    if (now && !aligned) { try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} }
    aligned = now;
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function tiltHeading(al, be, ga) {
    const d = Math.PI / 180, x = (be || 0) * d, y = (ga || 0) * d, z = (al || 0) * d;
    const cX = Math.cos(x), cY = Math.cos(y), cZ = Math.cos(z), sX = Math.sin(x), sY = Math.sin(y), sZ = Math.sin(z);
    const Vx = -cZ * sY - sZ * sX * cY, Vy = -sZ * sY + cZ * sX * cY;
    // flat phone -> direction of the top edge; upright phone -> direction the back faces (whichever has the larger horizontal part)
    const tx = -sZ * cX, ty = cZ * cX, useTop = Math.hypot(tx, ty) >= Math.hypot(Vx, Vy);
    const hd = (useTop ? Math.atan2(tx, ty) : Math.atan2(Vx, Vy)) / d;
    return (hd + 360) % 360;
  }
  function onOri(e) {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number' && isFinite(e.webkitCompassHeading)) h = e.webkitCompassHeading;
    else if ((e.absolute === true || e.type === 'deviceorientationabsolute') && e.alpha != null) h = tiltHeading(e.alpha, e.beta, e.gamma);
    if (h == null || !isFinite(h)) return;
    const r = h * Math.PI / 180, k = hasSm ? 0.2 : 1;           // circular low-pass filter
    vx = hasSm ? vx + (Math.cos(r) - vx) * k : Math.cos(r); vy = hasSm ? vy + (Math.sin(r) - vy) * k : Math.sin(r); hasSm = true;
    heading = (Math.atan2(vy, vx) * 180 / Math.PI + 360) % 360; lastSensorAt = Date.now(); schedule();
  }
  async function startSensor() {
    const b = $('qStart');
    if (sensorOn) { window.removeEventListener('deviceorientationabsolute', onOri, true); window.removeEventListener('deviceorientation', onOri, true); sensorOn = false; heading = null; hasSm = false; b.textContent = '▶ فعال‌سازی قبله‌نما'; schedule(); return; }
    note = '';
    window.addEventListener('deviceorientationabsolute', onOri, true);
    window.addEventListener('deviceorientation', onOri, true);
    sensorOn = true; lastSensorAt = Date.now(); b.textContent = '⏸ توقف قبله‌نما'; schedule();
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {   // iOS: permission prompt
      DeviceOrientationEvent.requestPermission().then(r => { if (r !== 'granted') { startSensor(); note = 'دسترسی به سنسور جهت داده نشد. از تنظیمات مرورگر اجازه دهید.'; schedule(); } },
        err => { startSensor(); note = 'فعال‌سازی سنسور ناموفق بود: ' + (err && err.message || err); schedule(); });
    }
    setTimeout(() => { if (sensorOn && heading == null) $('qHint').textContent = 'سنسور جهت در این دستگاه/مرورگر در دسترس نیست. زاویهٔ عددی قبله همچنان معتبر است.'; }, 3000);
  }
  $('qStart').addEventListener('click', startSensor);
  $('qGps').addEventListener('click', () => {
    if (gps) { gps = null; window.qGpsNote = ''; $('qGps').textContent = '📍 موقعیت من'; window.qiblaSyncCity && window.qiblaSyncCity(); return; }
    if (!window.owqatGetPos) { $('qHint').textContent = 'این مرورگر موقعیت‌یابی را پشتیبانی نمی‌کند.'; return; }
    $('qHint').textContent = 'در حال دریافت موقعیت دقیق…';
    window.owqatGetPos(pos => {
      if (!pos) { window.qGpsNote = 'دریافت موقعیت ناموفق بود؛ همان شهر برنامه استفاده می‌شود.'; $('qHint').textContent = window.qGpsNote; return; }
      gps = { la: pos.coords.latitude, lo: pos.coords.longitude };
      const near = window.owqatNearest(gps.la, gps.lo)[0];
      $('qGps').textContent = '🏙 مختصات من';
      window.qGpsNote = 'قبله از موقعیت دقیق شما (دقت ±' + Math.round(pos.coords.accuracy) + ' متر). نزدیک‌ترین شهر: ' + near.c[0] + ' (' + Math.round(near.d) + ' کیلومتر)';
      $('qHint').textContent = window.qGpsNote;
      schedule();
    });
  });
  /* قبله‌نما همیشه با شهر برنامه (داشبورد و اوقات شهرها) هماهنگ است، مگر وقتی «موقعیت من» فعال است */
  window.qiblaSyncCity = () => {
    if (gps) { schedule(); return; }
    window.qGpsNote = '';
    const nm = (document.getElementById('cityName') || {}).value || '';
    const en = t => String(t || '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace('٫', '.').replace('،', ',');
    const la = parseFloat(en((document.getElementById('lat') || {}).value)), lo = parseFloat(en((document.getElementById('lon') || {}).value));
    if (!isFinite(la) || !isFinite(lo)) return;
    qSel = [nm || 'شهر برنامه', la, lo];
    if (typeof cityIn !== 'undefined' && cityIn) cityIn.value = qSel[0];
    schedule();
  };

  const kmBetween = (la1, lo1, la2, lo2) => { const r = Math.PI / 180, a = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2; return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a))); };
  /* v4.16.3: با «موقعیت من» نام شهر خودکار در کادر شهر نوشته می‌شود (نزدیک‌ترین شهر؛ در صورت وجود اینترنت نام دقیق مکان) */
  function autoPickNearest(la, lo) {
    try {
      const h = document.getElementById('qHint'), inp = document.getElementById('qCityIn');
      let ir = null, id = Infinity;
      (typeof IR_CITIES !== 'undefined' ? IR_CITIES : []).forEach(c => { const d = kmBetween(la, lo, c[1], c[2]); if (d < id) { id = d; ir = c; } });
      if (ir && inp) { inp.value = ir[0]; }
      if (h) h.textContent = ir ? ('موقعیت شما: ' + (id < 25 ? ir[0] : 'نزدیک ' + ir[0] + ' (' + toFa(Math.round(id)) + ' کیلومتر)')) : 'موقعیت شما دریافت شد.';
      /* نام دقیق‌تر از اینترنت (اختیاری؛ اگر قطع بود همان نزدیک‌ترین شهر می‌ماند) */
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 5000);
        window.owqatCachedFetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=fa&zoom=12&lat=' + la + '&lon=' + lo, { signal: ctl.signal, headers: { 'Accept': 'application/json' } })
          .then(r => r.json()).then(j => { clearTimeout(t); const a = (j && j.address) || {}, nm = a.city || a.town || a.village || a.county || a.state_district; if (nm && gps && gps.la === la && inp) { inp.value = nm; if (h) h.textContent = 'موقعیت شما: ' + nm; } }).catch(() => {});
      } catch (e) {}
      /* شهر برنامه فقط وقتی عوض می‌شود که شهری از فهرست برنامه کمتر از ۸۰ کیلومتر دورتر باشد */
      if (Array.isArray(cities) && cities.length) {
        let best = null, bd = Infinity;
        for (const c of cities) { const x = parseFloat(c.lat), y = parseFloat(c.lon); if (!isFinite(x) || !isFinite(y)) continue; const d = kmBetween(la, lo, x, y); if (d < bd) { bd = d; best = c; } }
        if (best && bd < 80 && best.id !== activeCityId) { switchCity(best.id); const cs = document.getElementById('citySelect'); if (cs) cs.value = best.id; }
      }
    } catch (e) { console.warn('autoPickNearest', e); }
  }
  window.autoPickNearest = autoPickNearest;
  /* قبلهٔ همهٔ شهرهای ایران (مختصات تقریبی مراکز شهرها) */
  const IR_CITIES = [["تهران",35.69,51.39],["مشهد",36.3,59.6],["اصفهان",32.65,51.68],["شیراز",29.59,52.58],["تبریز",38.08,46.29],["کرج",35.84,50.94],["اهواز",31.32,48.67],["قم",34.64,50.88],["کرمانشاه",34.31,47.07],["ارومیه",37.55,45.08],["رشت",37.28,49.58],["زاهدان",29.5,60.86],["کرمان",30.28,57.08],["همدان",34.8,48.51],["یزد",31.9,54.37],["اردبیل",38.25,48.3],["بندر عباس",27.19,56.27],["اراک",34.09,49.69],["زنجان",36.68,48.48],["سنندج",35.31,46.99],["قزوین",36.27,50.0],["خرم‌آباد",33.49,48.35],["گرگان",36.84,54.43],["ساری",36.56,53.06],["بجنورد",37.47,57.33],["بیرجند",32.87,59.22],["ایلام",33.64,46.42],["شهرکرد",32.33,50.86],["بوشهر",28.92,50.84],["سمنان",35.58,53.39],["یاسوج",30.67,51.59],["ورامین",35.33,51.65],["شهریار",35.66,51.06],["ری",35.59,51.43],["اسلامشهر",35.55,51.23],["قدس",35.72,51.11],["پاکدشت",35.47,51.69],["دماوند",35.72,52.07],["ساوه",35.02,50.36],["ملایر",34.3,48.82],["نهاوند",34.19,48.37],["بروجرد",33.9,48.76],["دورود",33.49,49.06],["الیگودرز",33.4,49.7],["ازنا",33.46,49.46],["نورآباد (لرستان)",34.07,47.97],["کوهدشت",33.53,47.61],["پلدختر",33.15,47.71],["خمینی‌شهر",32.7,51.52],["نجف‌آباد",32.63,51.37],["کاشان",33.98,51.44],["شاهین‌شهر",32.86,51.55],["فلاورجان",32.56,51.5],["گلپایگان",33.45,50.29],["خمین",33.64,50.08],["محلات",33.91,50.45],["اردستان",33.38,52.37],["نطنز",33.51,51.92],["نایین",32.86,53.09],["شهرضا",32.01,51.87],["سمیرم",31.2,51.57],["مبارکه",32.35,51.5],["زرین‌شهر",32.39,51.37],["دهاقان",31.94,51.65],["خوانسار",33.22,50.32],["سبزوار",36.21,57.68],["نیشابور",36.21,58.8],["تربت حیدریه",35.27,59.22],["تربت جام",35.24,60.62],["قوچان",37.11,58.51],["کاشمر",35.24,58.47],["گناباد",34.35,58.68],["سرخس",36.55,61.16],["تایباد",34.74,60.78],["خواف",34.58,60.14],["چناران",36.64,59.12],["فریمان",35.7,59.85],["شاهرود",36.42,54.97],["دامغان",36.17,54.34],["گرمسار",35.22,52.34],["ایوانکی",35.34,52.06],["آمل",36.47,52.35],["بابل",36.55,52.68],["قائمشهر",36.46,52.86],["بابلسر",36.7,52.66],["چالوس",36.66,51.42],["نوشهر",36.65,51.5],["رامسر",36.9,50.66],["تنکابن",36.8,50.87],["بهشهر",36.69,53.55],["نکا",36.65,53.3],["گنبد کاووس",37.25,55.17],["علی‌آباد کتول",36.91,54.87],["آزادشهر",37.09,55.17],["کردکوی",36.8,54.11],["بندر ترکمن",36.9,54.07],["مینودشت",37.23,55.38],["کلاله",37.38,55.49],["اسفراین",37.07,57.51],["شیروان",37.41,57.93],["لاهیجان",37.21,50.0],["لنگرود",37.2,50.15],["بندر انزلی",37.47,49.46],["آستارا",38.43,48.87],["رودسر",37.14,50.29],["فومن",37.22,49.31],["صومعه‌سرا",37.31,49.32],["تالش",37.8,48.91],["آستانه‌اشرفیه",37.26,49.96],["رودبار",36.82,49.41],["خلخال",37.62,48.52],["مشگین‌شهر",38.4,47.68],["پارس‌آباد",39.65,47.92],["نمین",38.42,48.48],["گرمی",39.03,48.09],["بیله‌سوار",39.38,48.36],["مراغه",37.39,46.24],["مرند",38.43,45.77],["میانه",37.42,47.72],["اهر",38.48,47.07],["بناب",37.34,46.06],["سراب",37.94,47.54],["شبستر",38.18,45.7],["خوی",38.55,44.95],["ماکو",39.3,44.52],["سلماس",38.2,44.77],["میاندوآب",36.97,46.1],["مهاباد",36.76,45.72],["بوکان",36.52,46.21],["پیرانشهر",36.7,45.14],["نقده",36.96,45.39],["تکاب",36.4,47.11],["سقز",36.25,46.27],["بانه",35.99,45.89],["مریوان",35.52,46.18],["قروه",35.17,47.8],["کامیاران",34.8,46.93],["دیواندره",35.91,47.02],["بیجار",35.87,47.61],["سنقر",34.78,47.6],["اسلام‌آباد غرب",34.11,46.53],["پاوه",35.04,46.36],["سرپل ذهاب",34.46,45.86],["قصرشیرین",34.52,45.58],["جوانرود",34.81,46.49],["هرسین",34.27,47.6],["کنگاور",34.5,47.97],["صحنه",34.48,47.69],["گیلان غرب",34.14,45.92],["دهلران",32.69,47.27],["ایوان (ایلام)",33.83,46.31],["آبدانان",32.99,47.42],["مهران",33.12,46.17],["آبادان",30.34,48.3],["خرمشهر",30.44,48.17],["دزفول",32.38,48.4],["شوشتر",32.05,48.85],["ماهشهر",30.56,49.2],["بندر امام‌خمینی",30.43,49.08],["بهبهان",30.6,50.24],["ایذه",31.83,49.87],["اندیمشک",32.46,48.36],["شوش",32.19,48.24],["مسجدسلیمان",31.94,49.3],["رامهرمز",31.28,49.6],["هندیجان",30.24,49.71],["سوسنگرد",31.56,48.18],["رامشیر",30.89,49.41],["امیدیه",30.76,49.7],["باغ‌ملک",31.52,49.88],["لالی",32.33,49.09],["گچساران",30.36,50.8],["دهدشت",30.79,50.57],["سی‌سخت",30.87,51.45],["جهرم",28.5,53.56],["مرودشت",29.87,52.81],["کازرون",29.62,51.65],["فسا",28.94,53.65],["لار",27.68,54.34],["آباده",31.17,52.65],["داراب",28.75,54.54],["فیروزآباد",28.84,52.57],["نی‌ریز",29.2,54.33],["اقلید",30.9,52.69],["لامرد",27.34,53.18],["مُهر",27.55,52.88],["نورآباد ممسنی",30.12,51.52],["استهبان",29.13,54.04],["سپیدان",30.26,51.98],["زرقان",29.78,52.72],["قیر و کارزین",28.44,53.07],["بروجن",31.97,51.3],["فارسان",32.26,50.57],["لردگان",31.51,50.83],["اردل",32.0,50.66],["کنگان",27.84,52.06],["گله‌دار",27.66,52.66],["جم",27.83,52.33],["عسلویه",27.47,52.61],["برازجان",29.27,51.22],["گناوه",29.58,50.52],["بندر ریگ",29.48,50.65],["خورموج",28.65,51.38],["بندر دیلم",30.06,50.16],["اهرم",28.88,51.28],["سیرجان",29.45,55.68],["رفسنجان",30.41,55.99],["بم",29.11,58.36],["جیرفت",28.67,57.74],["زرند",30.81,56.57],["بردسیر",29.93,56.57],["کهنوج",27.95,57.7],["شهربابک",30.12,55.12],["بافت",29.23,56.6],["راور",31.27,56.8],["بندر لنگه",26.56,54.88],["میناب",27.15,57.08],["قشم",26.96,56.27],["کیش",26.54,53.98],["جاسک",25.64,57.77],["بستک",27.2,54.37],["بندر خمیر",26.95,55.59],["حاجی‌آباد (هرمزگان)",28.31,55.9],["پارسیان",27.21,52.38],["چابهار",25.29,60.64],["ایرانشهر",27.2,60.69],["سراوان",27.37,62.33],["خاش",28.22,61.22],["زابل",31.03,61.5],["نیکشهر",26.23,60.21],["کنارک",25.36,60.4],["سرباز",26.63,61.26],["زهک",30.89,61.68],["طبس",33.6,56.92],["فردوس",34.02,58.17],["قائن",33.73,59.18],["نهبندان",31.54,60.04],["سرایان",33.86,58.52],["اردکان",32.31,54.02],["میبد",32.25,54.01],["بافق",31.6,55.4],["ابرکوه",31.13,53.28],["مهریز",31.59,54.43],["تفت",31.75,54.21],["بوئین‌زهرا",35.77,50.05],["آبیک",36.04,50.53],["تاکستان",36.07,49.7],["ابهر",36.15,49.22],["خرمدره",36.2,49.19],["قیدار",36.11,48.59],["کبودراهنگ",35.21,48.72],["اسدآباد",34.78,48.12],["تویسرکان",34.55,48.44],["رزن",35.39,49.03],["بهار",34.91,48.44],["ماهدشت",35.73,50.82],["نظرآباد",35.95,50.6],["طالقان",36.17,50.76],["هشتگرد",35.96,50.68],["فردیس",35.73,50.98],["جاجرم",36.95,56.38],["مانه و سملقان",37.65,56.77],["گلمکان",36.83,59.28],["درگز",37.45,59.11],["بردسکن",35.27,57.97],["بندرعباس",27.18,56.27],["رودان",27.4,56.9],["بندرخمیر",26.95,55.87],["سیریک",26.95,57.33],["حاجی‌آباد",27.36,55.97],["بندرچارک",26.75,54.37],["دشتی",27.5,51.6],["بندردیلم",30.02,50.22],["بندردیر",27.83,51.93],["خنج",27.66,53.1],["گراش",27.6,53.7],["اوز",27.93,54.3],["پرک",27.65,52.42],["سیراف",27.6658,52.3456],["نخل تقی",27.50,52.58],["اهل",27.3,52.6],["دشتیاری",25.4,61.0],["بمپور",27.19,60.44],["مکه (عربستان)",21.4225,39.8262,3],["مدینه (عربستان)",24.4672,39.6111,3],["جده (عربستان)",21.4858,39.1925,3],["ریاض (عربستان)",24.7136,46.6753,3],["دوحه (قطر)",25.2854,51.531,3],["ابوظبی (امارات)",24.4539,54.3773,4],["دبی (امارات)",25.2048,55.2708,4],["شارجه (امارات)",25.3463,55.4211,4],["مسقط (عمان)",23.5859,58.4059,4],["استانبول (ترکیه)",41.0082,28.9784,3],["آنکارا (ترکیه)",39.9334,32.8597,3],["بغداد (عراق)",33.3152,44.3661,3],["بصره (عراق)",30.5085,47.7804,3],["نجف (عراق)",32.024,44.3379,3],["کربلا (عراق)",32.616,44.024,3],["اربیل (عراق)",36.1911,44.0092,3],["موصل (عراق)",36.335,43.1189,3],["پره‌سر",37.6,49.07],["رضوانشهر",37.32,49.12],["ماسال",37.18,48.98],["کیاشهر",37.43,50.19],["فریدونکنار",36.68,52.53],["آلاشت",36.46,52.85],["گالیکش",37.02,55.61],["رامیان",37.06,55.17],["مراوه‌تپه",37.64,55.24],["آق‌قلا",36.95,55.02],["گمیشان",37.1,54.0],["بندرگز",36.72,53.96],["فاروج",37.25,58.22],["آشخانه",37.62,57.27],["جوین",36.99,57.27],["رازوجرگلان",37.43,58.12],["کلات",36.92,58.12],["کدکن",34.38,58.23],["رشتخوار",34.99,58.45],["بشرویه",33.87,57.42],["درمیان",32.98,59.15],["سربیشه",32.54,59.8],["راسک",25.81,61.2],["میرجاوه",27.07,61.44],["شیرینو",27.63,52.48]]; window.IR_CITIES = IR_CITIES;
  const nrm = t => String(t || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\s\-()]/g, '');
  const cityIn = $('qCityIn'), cityList = $('qCityList');
  function pickCity(c) {
    qSel = c; gps = null; $('qGps').textContent = '📍 موقعیت من'; cityIn.value = c[0]; cityList.hidden = true;
    try { localStorage.setItem('owqat_qcity', c[0]); } catch (e) {}
    schedule();
  }
  function showMatches() {
    const q = nrm(cityIn.value); if (!q) { cityList.hidden = true; return; }
    const m = IR_CITIES.filter(c => nrm(c[0]).includes(q)).slice(0, 14);
    cityList.innerHTML = m.length ? '' : '<div style="padding:.5rem .7rem;color:#555;font-size:.85rem">شهری پیدا نشد؛ می‌توانید شهر را از بخش «شهرها» با مختصات خودتان اضافه کنید.</div>';
    m.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.addEventListener('click', () => pickCity(c)); cityList.appendChild(b); });
    cityList.hidden = false;
  }
  cityIn.addEventListener('input', showMatches);
  cityIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const q = nrm(cityIn.value), m = IR_CITIES.filter(c => nrm(c[0]) === q || nrm(c[0]).includes(q)); if (m[0]) pickCity(m[0]); } });
  $('qCityClr').addEventListener('click', () => { qSel = null; cityIn.value = ''; cityList.hidden = true; try { localStorage.removeItem('owqat_qcity'); } catch (e) {} schedule(); });
  try { const nm = localStorage.getItem('owqat_qcity'); const c = nm && IR_CITIES.find(x => x[0] === nm); if (c) { qSel = c; cityIn.value = c[0]; } } catch (e) {}
  $('qDecl').addEventListener('input', e => { try { localStorage.setItem('owqat_qdecl', e.target.value); } catch (er) {} schedule(); });
  setInterval(schedule, 1000); schedule();
  window.qiblaRefresh = schedule;


  /* bismillah font choice */
  (function () {
    const sel = $('bismFont'); if (!sel) return;
    const LH = { 'Noto Nastaliq Urdu': 2.5, 'Katibeh': 1.7, 'Reem Kufi': 1.9, 'Noto Kufi Arabic': 1.9 };
    function apply(f) {
      const st = document.documentElement.style;
      st.setProperty('--bism-font', "'" + f + "','Amiri','Noto Naskh Arabic',serif"); st.setProperty('--bism-lh', LH[f] || 1.8);
      sel.value = f; try { localStorage.setItem('owqat_bismfont', f); } catch (e) {}
    }
    let f = 'Aref Ruqaa'; try { f = localStorage.getItem('owqat_bismfont') || f; } catch (e) {}
    Array.from(sel.options).forEach(o => { o.style.fontFamily = "'" + o.value + "',serif"; o.style.fontSize = '1.2em'; });
    apply(f); sel.addEventListener('change', () => apply(sel.value));
  })();
  const s = $('bismSplash');
  if (s) { const hide = () => { s.classList.add('hide'); setTimeout(() => s.remove(), 700); }; s.addEventListener('click', hide); setTimeout(hide, 2600); }
})();
