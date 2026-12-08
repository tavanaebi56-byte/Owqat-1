
/* ===== v4.17.0: اوقات شرعی همهٔ شهرهای ایران — ام‌القری و رابطة العالم الاسلامی (محاسبهٔ نجومی) ===== */
(function () {
  const $ = id => document.getElementById(id), TZ = 3.5, R = Math.PI / 180, D = 180 / Math.PI, pad = n => String(n).padStart(2, '0');
  let day = null, city = null, meth = 'UQ';
  /* v4.19.5: ثلث سوم شب — روشن/خاموش کلی و برای هر ماه شمسی */
  const THK = 'owqat_third_419', TH_NAMES = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  let TH = { on: false, m: Array(12).fill(true) };
  try { const o = JSON.parse(localStorage.getItem(THK) || 'null'); if (o && Array.isArray(o.m) && o.m.length === 12) TH = { on: o.on === true, m: o.m.map(x => x !== false) }; } catch (e) {}
  const P = () => window.__mpDate, nrm = t => String(t || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[‌\s\-]/g, '');
  /* فهرست جستجو: شهرهای داخلی + شهرهایی که کاربر از اکسل/PDF اضافه کرده (بدون تکرار) */
  const all = () => {
    const seen = new Set(), out = [];
    const add = (name, lat, lon, tz) => {
      const la = parseFloat(lat), lo = parseFloat(lon), key = String(name || '').replace(/[\u200c\s\-]/g, '');
      if (!key || !isFinite(la) || !isFinite(lo) || seen.has(key)) return;
      seen.add(key); out.push({ name: String(name), lat: la, lon: lo, tz });
    };
    (window.IR_CITIES || []).forEach(c => add(c[0], c[1], c[2], c[3]));
    try { (typeof cities !== 'undefined' && Array.isArray(cities) ? cities : []).forEach(c => add(c.name, c.lat, c.lon, c.tz)); } catch (e) {}
    return out;
  };
  const hm = (la, de, a) => { const x = (Math.sin(a * R) - Math.sin(la * R) * Math.sin(de * R)) / (Math.cos(la * R) * Math.cos(de * R)); return Math.abs(x) > 1 ? NaN : Math.acos(x) * D / 15; };
  const O = window.CALC.O, ang = () => O.ang, calc = (n, c) => window.CALC.day(n, c);
  /* اوقات فایل بارگذاری‌شده (شهرهای فایل اکسل، تا ۲۵ کیلومتر از شهر انتخابی) */
  function fileTimes(c, n) {
    let L = []; try { L = cities || []; } catch (e) {}
    const iso = LUN.iso(n), g = (x, pm) => { const m = /(\d+):(\d+)/.exec(x || ''); if (!m) return NaN; let h = +m[1]; if (pm && h < 12) h += 12; return h + (+m[2]) / 60; };
    for (const u of L) {
      if (u.virtual) continue;
      const la = cityCoordKey(u.lat), lo = cityCoordKey(u.lon); if (la == null || lo == null) continue;
      const km = Math.hypot(la - c.lat, (lo - c.lon) * Math.cos(c.lat * R)) * 111.2; if (km > 1) continue; /* فقط همان شهر؛ شهرهای بدون فایل خودشان محاسبه می‌شوند */
      for (const mn of Object.keys(u.months || {})) { const d0 = (u.months[mn] || []).find(x => x.miladi === iso); if (d0) { const d = d0._o ? { sobh: d0._o.s, toloo: d0._o.t, zohr: d0._o.z, asr: d0._o.a, maghreb: d0._o.m, esha: d0._o.e } : d0, mg = O.file.mg / 60; return { fajr: g(d.sobh), sunrise: g(d.toloo), dhuhr: g(d.zohr) + O.file.dh / 60, asr: g(d.asr, 1), maghrib: g(d.maghreb, 1) + mg, isha: g(d.esha, 1) + (O.ish ? mg : 0), name: u.name, km }; } }
    }
    return null;
  }
  const fm = h => { if (!isFinite(h)) return '—'; const m = Math.round(h * 60), H = Math.floor(m / 60) % 24; if (clockMode() === '24') return toFa(pad(H) + ':' + pad(m % 60)); return toFa(pad(H % 12 || 12) + ':' + pad(m % 60)) + (H < 12 ? ' ص' : ' ع'); };
  const ROWS = [['صبح (فجر)', 'fajr'], ['طلوع آفتاب', 'sunrise'], ['ظهر شرعی', 'dhuhr'], ['عصر (شافعی)', 'asr'], ['عصر (حنفی)', 'asrH'], ['مغرب', 'maghrib'], ['عشاء', 'isha']];
  const colCalc = (r, m) => k => k === 'isha' ? r[m] : r[k], colFile = (f, r) => k => k === '__third' ? r.__third : k === 'asrH' ? r.asrH : k === 'asr' ? r.asr : f[k];
  const ROWS_R = ROWS.concat([['ثلث سوم شب', '__third']]);
  const thirdOn = d => TH.on && TH.m[P().dateParts(d).sm - 1] !== false;
  const rowsFor = d => thirdOn(d) ? ROWS_R : ROWS;
  /* ثلث سوم شب: دو سوم فاصلهٔ غروب تا فجر فردا (شروع ثلث آخر شب) */
  function thirdH(d, c, a) {
    const gOf = dd => { const r = calc(dd, c, a), f = srcOfC(c) === 'auto' ? null : fileTimes(c, dd); return f ? colFile(f, r) : colCalc(r, meth); };
    const sun = gOf(d)('maghrib'), fj = gOf(d + 1)('fajr');
    return isFinite(sun) && isFinite(fj) ? sun + 2 * (fj + 24 - sun) / 3 : NaN;
  }
  const calcR = (d, c, a) => { const r = calc(d, c, a); r.__third = thirdOn(d) ? thirdH(d, c, a) : NaN; return r; };
  function cardHtml(city) {
    const p = P(), r = calcR(day, city, ang()), f = fileTimes(city, day), mode = srcOfC(city), q = LUN.of(LUN.iso(day));
    let cols = [['ام‌القری', colCalc(r, 'UQ')], ['رابطة العالم', colCalc(r, 'MWL')]], note = 'منبع: محاسبهٔ خودکار نرم‌افزار برای مختصات شهر.';
    if (mode !== 'auto') {
      if (f) { const fc = ['فایل ' + f.name, colFile(f, r)]; cols = mode === 'cmp' ? [fc].concat(cols) : [fc]; note = `منبع: اوقات فایل بارگذاری‌شدهٔ «${escFa(f.name)}» (فاصله ${toFa(f.km.toFixed(1))} کیلومتر). عصر حنفی از محاسبه است.`; }
      else note = 'برای این شهر/روز فایلی بارگذاری نشده؛ محاسبهٔ خودکار نمایش داده شد.';
    }
    return `<article class="mpc"><div class="mpc-h">🕌 ${escFa(city.name)}<small>${p.fullDate(day)} | ${toFa(q.q_day)} ${HIJRI[q.q_month_num - 1]} ${toFa(q.q_year)} هـ.ق</small></div><table><thead><tr><th></th>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${rowsFor(day).map(x => `<tr><th>${x[0]}</th>${cols.map(c => `<td><b>${fm(c[1](x[1]))}</b></td>`).join('')}</tr>`).join('')}</tbody></table><div class="mp-note" style="margin:.5rem">${note}</div></article>`;
  }
  /* v4.19.15: مقایسهٔ اوقات چند شهر (روزانه) */
  const methName = () => meth === 'UQ' ? 'ام‌القری' : 'رابطة العالم الاسلامی';
  const gOfCity = (c, d) => { const r = calcR(d, c, ang()), f = srcOfC(c) === 'auto' ? null : fileTimes(c, d); return { f, g: f ? colFile(f, r) : colCalc(r, meth) }; };
  function cmpHtml(L) {
    const p = P(), q = LUN.of(LUN.iso(day)), G = L.map(c => Object.assign({ c }, gOfCity(c, day)));
    return `<article class="mpc"><div class="mpc-h">🕌 مقایسهٔ اوقات ${toFa(L.length)} شهر<small>${p.fullDate(day)} | ${toFa(q.q_day)} ${HIJRI[q.q_month_num - 1]} ${toFa(q.q_year)} هـ.ق</small></div><table><thead><tr><th></th>${G.map(x => `<th>${escFa(x.c.name)}${x.f ? ' 📄' : ''}</th>`).join('')}</tr></thead><tbody>${rowsFor(day).map(x => `<tr><th>${x[0]}</th>${G.map(y => `<td><b>${fm(y.g(x[1]))}</b></td>`).join('')}</tr>`).join('')}</tbody></table><div class="mp-note" style="margin:.5rem">روش محاسبه: ${methName()}. شهرهای دارای فایل بارگذاری‌شده با 📄 از فایل خوانده می‌شوند و بقیه با محاسبهٔ نجومی مختصات خودشان.</div></article>`;
  }
  $('tpListIn').addEventListener('input', e => { $('tpFilter').value = e.target.value; list(); });
  /* v4.19.6: جستجوی منطقه‌ای — «شمال» = گیلان، مازندران، گلستان؛ «کردستان» = استان کردستان */
  const REGIONS = [
    ['شمال', ['رشت','آستارا','لاهیجان','لنگرود','آستانه اشرفیه','رودسر','بندر انزلی','انزلی','صومعه‌سرا','فومن','سیاهکل','ماسال','شفت','املش','رضوانشهر','تالش','کلاچای','رودبار','منجیل','بندر کیاشهر','ساری','بابل','آمل','قائمشهر','بهشهر','نوشهر','چالوس','تنکابن','نور','محمودآباد','بابلسر','رامسر','گلوگاه','سوادکوه','عباس‌آباد','نکا','جویبار','میاندورود','کلاردشت','سلمانشهر','کیاسر','فریدونکنار','گرگان','گنبد کاووس','علی‌آباد کتول','بندر ترکمن','آق‌قلا','مینودشت','کردکوی','گالیکش','کلاله','رامیان','آزادشهر','بندر گز','مراوه‌تپه']],
    ['کردستان', ['سنندج','سقز','مریوان','بانه','بیجار','قروه','دیواندره','کامیاران','سروآباد']]
  ];
  const regionOf = q => { const hit = REGIONS.find(r => q.includes(nrm(r[0]))); return hit ? new Set(hit[1].map(nrm)) : null; };
  function list() {
    const typed = nrm($('tpCityIn').value), q = typed || nrm($('tpFilter').value), a = ang(), reg = typed ? regionOf(typed) : null;
    if (!q) $('tpAll').innerHTML = '<tr><td colspan="8" class="tp-empty">برای دیدن اوقات، بالای همین فهرست نام شهر یا منطقه را بنویسید؛ مثلاً «رشت» یا «شمال».</td></tr>'; else $('tpAll').innerHTML = (q ? all().filter(c => reg ? reg.has(nrm(c.name)) : nrm(c.name).includes(q)) : []).map(c => { const r = calc(day, c, a), f = srcOfC(c) === 'auto' ? null : fileTimes(c, day), g = f ? colFile(f, r) : colCalc(r, meth); return `<tr><td class="mp-city">${escFa(c.name)}${f ? ' 📄' : ''}</td>${ROWS.map(x => `<td>${fm(g(x[1]))}</td>`).join('')}</tr>`; }).join('');
    $('tpMUQ').classList.toggle('p', meth === 'UQ'); $('tpMMWL').classList.toggle('p', meth === 'MWL');
  }
  /* ===== v4.18: بازهٔ روزانه / هفتگی / ماهانه + خروجی اکسل و متن ===== */
  /* منبع هر شهر: از تنظیم همان شهر در داشبورد (اگر شهر در فهرست شهرهای فایل/داشبورد باشد) */
  function srcOfC(c) {
    let e = null; try { e = (cities || []).find(u => cityCoordKey(u.lat) === cityCoordKey(c.lat) && cityCoordKey(u.lon) === cityCoordKey(c.lon)); } catch (x) {}
    return e ? window.CALC.srcOf(e) : $('tpSrc').value;
  }
  let period = 'D';
  let tpCities = []; const MAXC = 3; /* شهرهای مقایسه؛ شهر داشبورد با d:1 مشخص می‌شود */
  const sameC = (a, b) => nrm(a.name) === nrm(b.name);
  const NDAYS = () => period === 'W' ? 7 : period === 'M' ? 30 : 1;
  function rowsOf(c, n) {
    const a = ang(), out = [];
    for (let i = 0; i < n; i++) {
      const d = day + i, r = calcR(d, c, a), f = srcOfC(c) === 'auto' ? null : fileTimes(c, d), g = f ? colFile(f, r) : colCalc(r, meth);
      out.push({ date: P().fullDate(d), t: ROWS.map(x => fm(g(x[1]))).concat([thirdOn(d) ? fm(g('__third')) : '']), src: f ? 'فایل ' + f.name : 'محاسبه' });
    }
    return out;
  }
  function rangeHtml(city) {
    const n = NDAYS(), rows = rowsOf(city, n);
    return `<article class="mpc"><div class="mpc-h">🕌 ${escFa(city.name)}<small>${rows[0].date} تا ${rows[n - 1].date}</small></div><div class="mp-scroll"><table class="mp-tb mp-range"><thead><tr><th>تاریخ</th>${ROWS_R.map(x => `<th>${x[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th>${r.date}</th>${r.t.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="mp-note" style="margin:.5rem">منبع: ${rows[0].src === 'محاسبه' ? 'محاسبهٔ نجومی برای مختصات شهر' : 'فایل بارگذاری‌شده (در صورت وجود)، در غیر این صورت محاسبه'}.</div></article>`;
  }
  const tpSt = t => { const e = $('tpSt2'); if (e) e.textContent = t || ''; };
  function xlsxSave(aoa, name) {
    if (typeof XLSX === 'undefined') { tpSt('کتابخانهٔ اکسل بارگذاری نشده است (اتصال اینترنت لازم است).'); return; }
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'اوقات');
    XLSX.writeFile(wb, name); tpSt('✅ فایل اکسل ساخته شد: ' + name);
  }
  const head = ['شهر', 'تاریخ', ...ROWS_R.map(x => x[0])];
  $('tpXL') && ($('tpXL').onclick = () => {
    const n = NDAYS(), aoa = [head];
    tpCities.forEach(c => rowsOf(c, n).forEach(r => aoa.push([c.name, r.date, ...r.t])));
    xlsxSave(aoa, `اوقات-${tpCities.map(c => c.name).join('-')}-${period}.xlsx`);
  });
  /* ===== v4.19.15: خروجی عکس / PDF از جدول یا مقایسهٔ شهرها ===== */
  const FONT = "'Vazirmatn','Noto Sans Arabic','Segoe UI',Tahoma,sans-serif";
  function tpModel() {
    const L = tpCities, p = P(), q = LUN.of(LUN.iso(day)), n = NDAYS();
    if (period === 'D') {
      const sub = `${p.fullDate(day)} | ${toFa(q.q_day)} ${HIJRI[q.q_month_num - 1]} ${toFa(q.q_year)} هـ.ق`;
      if (L.length === 1) {
        const c = L[0], r = calcR(day, c, ang()), f = fileTimes(c, day), mode = srcOfC(c);
        let cols = [['ام‌القری', colCalc(r, 'UQ')], ['رابطة العالم', colCalc(r, 'MWL')]];
        if (mode !== 'auto' && f) { const fc = ['فایل ' + f.name, colFile(f, r)]; cols = mode === 'cmp' ? [fc].concat(cols) : [fc]; }
        return { title: 'اوقات شرعی ' + c.name, sub, note: '', tables: [{ head: [''].concat(cols.map(x => x[0])), rows: rowsFor(day).map(x => [x[0]].concat(cols.map(cc => fm(cc[1](x[1]))))) }] };
      }
      const G = L.map(c => Object.assign({ c }, gOfCity(c, day)));
      return { title: 'مقایسهٔ اوقات شرعی', sub, note: 'روش محاسبه: ' + methName(), tables: [{ head: [''].concat(G.map(x => x.c.name + (x.f ? ' 📄' : ''))), rows: rowsFor(day).map(x => [x[0]].concat(G.map(y => fm(y.g(x[1]))))) }] };
    }
    return { title: 'اوقات شرعی ' + L.map(c => c.name).join('، '), sub: (period === 'W' ? 'هفتگی' : 'ماهانه') + ' · ' + toFa(n) + ' روز', note: 'روش محاسبه: ' + methName(), tables: L.map(c => {
      const rows = rowsOf(c, n), k = ROWS.length + (rows.some(r => r.t[ROWS.length]) ? 1 : 0);
      return { title: L.length > 1 ? c.name : '', wide: true, head: ['تاریخ'].concat(ROWS_R.slice(0, k).map(x => x[0])), rows: rows.map(r => [r.date].concat(r.t.slice(0, k))) };
    }) };
  }
  const logoImg = () => new Promise(res => { const src = (document.querySelector('.brand-foot') || {}).src; if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  async function drawTp() {
    if (!tpCities.length) throw new Error('ابتدا یک شهر انتخاب کنید.');
    if (day == null) day = P().nowDay();
    const m = tpModel();
    try { await Promise.all([document.fonts.load('700 20px Vazirmatn'), document.fonts.load('400 20px Vazirmatn')]); } catch (e) {}
    const logo = await logoImg(), W = 1200, Mg = 30, TW = W - 2 * Mg, S = 2, RH = 40, HH = 52, HEAD = 128, FOOT = 180;
    let H = HEAD + 24;
    m.tables.forEach(t => { H += (t.title ? 52 : 0) + HH + t.rows.length * RH + 26; });
    H += (m.note ? 44 : 6) + FOOT;
    const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
    const c = cv.getContext('2d'); c.scale(S, S);
    const T = (t, x, y, f, col) => { c.font = f; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
    const fit = (t, mw, wt, sz, col, x, y) => { let z = sz; c.font = `${wt} ${z}px ${FONT}`; while (c.measureText(t).width > mw && z > 11) { z -= 1; c.font = `${wt} ${z}px ${FONT}`; } T(t, x, y, `${wt} ${z}px ${FONT}`, col); };
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0e5f6e'; c.fillRect(0, 0, W, HEAD);
    T('بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ', W / 2, 28, `700 22px ${FONT}`, '#ffffff');
    fit(m.title, W - 80, 800, 32, '#ffffff', W / 2, 70);
    fit(m.sub, W - 80, 500, 18, '#d7eef2', W / 2, 106);
    let y = HEAD + 24;
    m.tables.forEach(t => {
      if (t.title) { T('📍 ' + t.title, W / 2, y + 24, `800 24px ${FONT}`, '#0e5f6e'); y += 52; }
      const nc = t.head.length, lw = t.wide ? 290 : (nc > 3 ? 220 : 260), cw = (TW - lw) / (nc - 1), CW = [lw].concat(Array(nc - 1).fill(cw));
      c.fillStyle = '#0e5f6e'; c.fillRect(Mg, y, TW, HH);
      let x = W - Mg; t.head.forEach((h, j) => { fit(h, CW[j] - 12, 700, 17, '#ffffff', x - CW[j] / 2, y + HH / 2); x -= CW[j]; }); y += HH;
      t.rows.forEach((r, ri) => {
        c.fillStyle = ri % 2 ? '#e8f2f3' : '#ffffff'; c.fillRect(Mg, y, TW, RH); c.strokeStyle = '#bcd3d6'; c.lineWidth = 1; c.strokeRect(Mg, y, TW, RH);
        let xx = W - Mg; r.forEach((v, j) => { if (j === 0) fit(String(v), CW[0] - 14, 700, 16, '#0b4d3b', xx - CW[0] / 2, y + RH / 2); else T(v ? '‎' + v : '', xx - CW[j] / 2, y + RH / 2, `700 19px ${FONT}`, '#14215f'); xx -= CW[j]; });
        y += RH;
      });
      y += 26;
    });
    if (m.note) { fit(m.note, W - 80, 400, 15, '#666666', W / 2, y + 14); y += 44; } else y += 6;
    c.fillStyle = '#f3ecd6'; c.fillRect(13, y, W - 26, H - y - 13);
    if (logo) { const lh = 90, lw = logo.width / logo.height * lh; c.drawImage(logo, (W - lw) / 2, y + 12, lw, lh); }
    T('تهیه‌شده توسط نرم‌افزار اوقات شرعی', W / 2, y + 120, `700 20px ${FONT}`, '#0b4d3b');
    T('Developed by Ebrahim Tavana · Mobile: 09173795645 · Version ' + (typeof APP_VERSION !== 'undefined' ? APP_VERSION : ''), W / 2, y + 148, `400 13px ${FONT}`, '#777777');
    return cv;
  }
  const tpBase = () => 'owqat-' + tpCities.map(c => c.name).join('-').replace(/\s+/g, '-') + '-' + (period === 'W' ? 'weekly' : period === 'M' ? 'monthly' : 'daily');
  const blobOf = (cv, type, q) => new Promise(r => cv.toBlob(r, type, q));
  function pdfOf(cv) {
    if (!window.jspdf) throw new Error('کتابخانهٔ PDF بارگذاری نشده است (اتصال اینترنت لازم است).');
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'p' }), pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
    const pageH = Math.floor(cv.width * ph / pw), pages = Math.max(1, Math.ceil(cv.height / pageH));
    for (let i = 0; i < pages; i++) {
      const sh = Math.min(pageH, cv.height - i * pageH), t = document.createElement('canvas'); t.width = cv.width; t.height = sh;
      const g = t.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, t.width, t.height); g.drawImage(cv, 0, i * pageH, cv.width, sh, 0, 0, cv.width, sh);
      if (i) pdf.addPage('a4', 'p'); pdf.addImage(t.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, pw, sh * pw / cv.width);
    }
    return pdf.output('blob');
  }
  function dlFile(f) { const a = document.createElement('a'); a.download = f.name; a.href = URL.createObjectURL(f); document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); }, 1500); }
  async function shareFiles(files) {
    if (navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files, title: 'اوقات شرعی' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    files.forEach(dlFile); tpSt('این مرورگر ارسال مستقیم فایل را پشتیبانی نمی‌کند؛ فایل ذخیره شد، از گالری/فایل‌ها بفرستید.');
  }
  const tpBusy = async fn => { const w = 'در حال ساخت…'; tpSt(w); try { await fn(); if ($('tpSt2').textContent === w) tpSt(''); } catch (e) { tpSt('خطا: ' + (e && e.message || e)); } };
  const mkImg = async () => new File([await blobOf(await drawTp(), 'image/jpeg', 0.95)], tpBase() + '.jpg', { type: 'image/jpeg' });
  const mkPdf = async () => new File([pdfOf(await drawTp())], tpBase() + '.pdf', { type: 'application/pdf' });
  let tpPreviewUrl = null;
  $('tpPreview').onclick = () => tpBusy(async () => {
    const cv = await drawTp();
    if (tpPreviewUrl) URL.revokeObjectURL(tpPreviewUrl);
    const blob = await blobOf(cv, 'image/jpeg', 0.95);
    if (!blob) throw new Error('ساخت پیش‌نمایش ناموفق بود.');
    tpPreviewUrl = URL.createObjectURL(blob);
    $('tpPreviewImg').src = tpPreviewUrl;
    $('tpPreviewTitle').textContent = 'پیش‌نمایش اوقات شرعی · ' + (tpCities.map(c => c.name).join('، ') || '');
    $('tpPreviewModal').hidden = false;
  });
  $('tpPreviewClose').onclick = () => { $('tpPreviewModal').hidden = true; };
  $('tpPreviewModal').addEventListener('click', e => { if (e.target === $('tpPreviewModal')) $('tpPreviewModal').hidden = true; });
  $('tpShareImg').onclick = () => tpBusy(async () => shareFiles([await mkImg()]));
  $('tpSharePdf').onclick = () => tpBusy(async () => shareFiles([await mkPdf()]));
  $('tpJpg').onclick = () => tpBusy(async () => { dlFile(await mkImg()); tpSt('✅ عکس ذخیره شد.'); });
  $('tpPdf').onclick = () => tpBusy(async () => { dlFile(await mkPdf()); tpSt('✅ PDF ذخیره شد.'); });
  window.__tpDraw = drawTp;
  const setPer = p => { period = p; ['tpPD', 'tpPW', 'tpPM'].forEach((id, k) => $(id).classList.toggle('p', 'DWM'[k] === p)); refresh(); };
  window.tpSetPer = setPer;
  window.tpResetPer = () => { period = 'D'; ['tpPD', 'tpPW', 'tpPM'].forEach((id, k) => $(id).classList.toggle('p', k === 0)); };
  /* شهر داشبورد (انتخاب، جستجو یا «موقعیت من») همیشه اولین شهر مقایسه است */
  function dashCity() {
    let c = null; try { c = getActiveCity(); } catch (e) {}
    const la = c ? cityCoordKey(c.lat) : null, lo = c ? cityCoordKey(c.lon) : null;
    return la != null && lo != null ? { name: String(c.name || '').replace(/^شهر\s+/, ''), lat: la, lon: lo, tz: c.tz } : null;
  }
  function setDash(c) {
    if (!c) return; c = Object.assign({}, c, { d: 1 });
    tpCities = [c].concat(tpCities.filter(x => !x.d && !sameC(x, c))).slice(0, MAXC);
  }
  window.tpDashCity = () => { setDash(dashCity()); if (!$('timesPage').hidden) refresh(); else save(); };
  window.tpSetCity = name => { const f = all().find(c => nrm(c.name) === nrm(name)); setDash(f || dashCity()); refresh(); };
  $('tpPD').onclick = () => setPer('D'); $('tpPW').onclick = () => setPer('W'); $('tpPM').onclick = () => setPer('M');

  function chipsRender() {
    $('tpChips').innerHTML = tpCities.map((c, i) => `<span class="mp-chip">${c.d ? '📍 ' : ''}${escFa(c.name)}<button type="button" data-i="${i}" aria-label="حذف ${escFa(c.name)}">✕</button></span>`).join('');
  }
  function refresh() {
    if (typeof AS === 'undefined' || !P()) return;
    chipsRender();
    if (!tpCities.length) { $('tpSub').textContent = ''; $('tpCard').innerHTML = '<div class="mp-note">هنوز شهری انتخاب نشده است. نام شهر را بنویسید و انتخاب کنید، یا در «داشبورد» شهر را انتخاب کنید / «📍 موقعیت من» را بزنید تا اینجا هم بیاید.</div>'; list(); return; }
    if (day == null) day = P().nowDay();
    const L = tpCities;
    $('tpSub').textContent = L.length === 1 ? `${L[0].name} · ${toFa(L[0].lat.toFixed(2))}° شمالی ، ${toFa(L[0].lon.toFixed(2))}° شرقی` + (period === 'D' ? '' : ` · ${period === 'W' ? 'هفتگی' : 'ماهانه'}`) : `${toFa(L.length)} شهر` + (period === 'D' ? '' : ` · ${period === 'W' ? 'هفتگی' : 'ماهانه'}`);
    $('tpCard').innerHTML = period === 'D' ? (L.length === 1 ? cardHtml(L[0]) : cmpHtml(L)) : L.map(rangeHtml).join('');
    list(); save();
  }
  const LS = 'owqat_times2', IDS = ['tpSrc', 'tpDhOff', 'tpMgOff', 'tpDhF', 'tpMgF', 'tpMwlAng', 'tpFajr', 'tpUqMin', 'tpAsr'];
  /* گزینه‌های استاندارد؛ بدون اعشار نیم‌درجه */
  const fillSel = (id, opts) => { const el = $(id); if (el) el.innerHTML = opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); };
  const ensureOpt = (id, v) => { const el = $(id); if (el && ![...el.options].some(o => o.value === String(v))) el.add(new Option(toFa(String(v)), String(v))); };
  const minOpts = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push([String(i), toFa(String(i))]); return o; };
  /* زاویه‌های استاندارد از ۱۵ درجه به بالا (همان مقادیر برنامه‌های دیگر) */
  const DEG = [17.45, 18, 18.5, 19];
  const closest = (v, list) => list.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
  const degOpts = () => DEG.map(v => [String(v), toFa(String(v))]);
  fillSel('tpFajr', [['18', '۱۸'], ['18.5', '۱۸.۵']]); fillSel('tpMwlAng', [['17', '۱۷']]); /* عشاء رابطة‌العالم قفل روی استاندارد ۱۷ */
  fillSel('tpUqMin', [['90', '۹۰'], ['120', '۱۲۰']]);
  fillSel('tpDhOff', minOpts(0, 5)); fillSel('tpMgOff', minOpts(0, 5));
  const toUI = () => { $('tpSrc').value = O.mode; ensureOpt('tpDhOff', O.auto.dh); ensureOpt('tpMgOff', O.auto.mg); $('tpDhOff').value = String(O.auto.dh); $('tpMgOff').value = String(O.auto.mg); $('tpDhF').value = O.file.dh; $('tpMgF').value = O.file.mg; O.ang = 17; $('tpMwlAng').value = '17'; O.fajr = closest(+O.fajr || 18, [18, 18.5]); $('tpFajr').value = String(O.fajr); O.uqMin = closest(+O.uqMin || 90, [90, 120]); $('tpUqMin').value = String(O.uqMin); $('tpAsr').value = O.asr; $('tpIshOff').checked = !!O.ish; meth = O.method || 'UQ'; };
  toUI();
  try { const o = JSON.parse(localStorage.getItem(LS) || '{}'), ok = c => c && isFinite(c.lat) && isFinite(c.lon) && c.name; if (Array.isArray(o.l)) tpCities = o.l.filter(ok).slice(0, MAXC); else if (ok(o.c)) tpCities = [o.c]; } catch (e) {}
  const num = id => { const v = parseFloat($(id).value); return isFinite(v) ? v : 0; };
  const save = () => { O.mode = $('tpSrc').value; O.auto.dh = num('tpDhOff'); O.auto.mg = num('tpMgOff'); O.file.dh = num('tpDhF'); O.file.mg = num('tpMgF'); O.ang = 17; O.fajr = parseFloat($('tpFajr').value) || 18; O.uqMin = parseFloat($('tpUqMin').value) || 90; O.asr = $('tpAsr').value; O.ish = $('tpIshOff').checked; O.method = meth; window.CALC.save(); try { localStorage.setItem(LS, JSON.stringify({ l: tpCities })); } catch (e) {} window.CALC.apply(); };
  document.getElementById('citySelect').addEventListener('change', e => { if (e.isTrusted) window.tpDashCity(); });
  window.timesRefresh = refresh; window.__tpCalc = calc;
  const cin = $('tpCityIn'), cl = $('tpCityList');
  const addCity = c => {
    if (tpCities.some(x => sameC(x, c))) { tpSt('«' + c.name + '» قبلاً در مقایسه هست.'); return; }
    if (tpCities.length >= MAXC) { tpSt('حداکثر ' + toFa(MAXC) + ' شهر؛ ابتدا یکی را با ✕ حذف کنید.'); return; }
    tpCities.push({ name: c.name, lat: c.lat, lon: c.lon, tz: c.tz }); tpSt(''); cin.value = ''; cl.hidden = true; refresh();
  };
  const matches = q => { const reg = regionOf(q); return all().filter(c => reg ? reg.has(nrm(c.name)) : nrm(c.name).includes(q)).slice(0, reg ? 200 : 14); };
  cin.addEventListener('input', () => { list(); const q = nrm(cin.value); if (!q) { cl.hidden = true; return; } const m = matches(q); cl.innerHTML = ''; m.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.name; b.onclick = () => addCity(c); cl.appendChild(b); }); cl.hidden = !m.length; });
  cin.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const q = nrm(cin.value), m = q ? matches(q) : []; if (m.length) addCity(m.find(c => nrm(c.name) === q) || m[0]); } });
  $('tpChips').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; tpCities.splice(+b.dataset.i, 1); tpSt(''); refresh(); });
  $('tpPrev').onclick = () => { day--; refresh(); }; $('tpNext').onclick = () => { day++; refresh(); }; $('tpToday').onclick = () => { day = P().nowDay(); refresh(); };
  $('tpMUQ').onclick = () => { meth = 'UQ'; refresh(); }; $('tpMMWL').onclick = () => { meth = 'MWL'; refresh(); };
  IDS.concat(['tpIshOff']).forEach(i => $(i).addEventListener('change', () => { save(); refresh(); }));
  /* v4.19.5: کنترل ثلث سوم شب */
  if ($('tpMonths')) $('tpMonths').innerHTML = TH_NAMES.map((n, i) => `<label><input type="checkbox" data-m="${i}" ${TH.m[i] ? 'checked' : ''}> ${n}</label>`).join('');
  if ($('tpThird')) $('tpThird').checked = TH.on;
  const thSave = () => { TH.on = $('tpThird').checked; TH.m = [...$('tpMonths').querySelectorAll('input')].map(x => x.checked); try { localStorage.setItem(THK, JSON.stringify(TH)); } catch (e) {} refresh(); };
  $('tpThird') && $('tpThird').addEventListener('change', thSave);
  $('tpMonths') && $('tpMonths').addEventListener('change', thSave);
  /* ارسال لینک برنامه (آیفون: Safari ← Share ← Add to Home Screen) */
  document.addEventListener('click', async e => {
    const b = e.target.closest('#shareApp,#shareApp2'); if (!b) return;
    /* لینک باید از اینترنت قابل باز شدن باشد. آدرس‌های محلی (کامپیوتر، گوشی اندروید، فایل) روی آیفون باز نمی‌شوند */
    const local = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname) || !/^https?:$/.test(location.protocol);
    const pub = String(window.OWQAT_PUBLIC_URL || '').trim();
    const url = !local ? location.href.split('#')[0] : (/^https:\/\//.test(pub) ? pub : ''), st = document.querySelectorAll('.shareSt');
    const say = t => st.forEach(x => x.textContent = t);
    if (!url) { say('این نسخه روی همین دستگاه اجرا می‌شود و آیفون نمی‌تواند آن را باز کند. برای ارسال لینک، برنامه را روی یک آدرس عمومی HTTPS (مثل GitHub Pages، Netlify یا Cloudflare Pages) بگذارید و آن آدرس را در OWQAT_PUBLIC_URL (ابتدای فایل index.html) بنویسید.'); return; }
    const txt = 'نرم‌افزار اوقات شرعی. آیفون: لینک را در Safari باز کنید ← دکمهٔ Share ← «Add to Home Screen».';
    try { if (navigator.share) { await navigator.share({ title: 'اوقات شرعی', text: txt, url }); return; } await navigator.clipboard.writeText(url + '\n' + txt); say('✅ لینک کپی شد.'); } catch (x) { if (x.name !== 'AbortError') say(url); }
  });
})();
