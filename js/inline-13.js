
/* ===== تب «ماه» — v4.16.3: پارامترهای رؤیت هلال برای هر شهر ایران، شب اول و دوم هر ماه، ارسال عکس/PDF/متن ===== */
(function () {
  const R = Math.PI / 180, D2 = 180 / Math.PI, TZ = LUN.TZ, $m = id => document.getElementById(id);
  const WD = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
  const pad = n => String(n).padStart(2, '0');
  const clk = (jd, sec) => { let s = Math.round((((jd + TZ / 24 + 0.5) % 1) + 1) % 1 * 86400) % 86400; return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s % 3600 / 60)) + (sec ? ':' + pad(s % 60) : ''); };
  const sgnHM = h => { const m = Math.round(Math.abs(h) * 60); return (h < 0 && m ? '-' : '') + pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
  const nrm = t => String(t || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[‌\s\-()]/g, '').replace(/[۰-۹]/g, x => '۰۱۲۳۴۵۶۷۸۹'.indexOf(x));
  /* تاریخ یک روز محلی (n = روز از 1970) به شمسی/میلادی */
  function dateParts(n) {
    const d = new Date(n * 864e5 + 432e5); let sy = 0, sm = 1, sd = 1;
    try { const p = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }).formatToParts(d); p.forEach(x => { if (x.type === 'year') sy = +x.value; if (x.type === 'month') sm = +x.value; if (x.type === 'day') sd = +x.value; }); } catch (e) {}
    return { wd: WD[d.getUTCDay()], sy, sm, sd, gy: d.getUTCFullYear(), gm: d.getUTCMonth() + 1, gd: d.getUTCDate() };
  }
  const fullDate = n => { const p = dateParts(n); return `${p.wd} ${toFa(p.sd)} ${MONTH_NAMES[p.sm - 1]} ${toFa(p.sy)} / ${toFa(p.gd)} ${GREG_MONTHS_FA[p.gm]} ${toFa(p.gy)}`; };
  const shortDate = n => { const p = dateParts(n); return `${toFa(p.sd)} ${MONTH_NAMES[p.sm - 1]} ${toFa(p.sy)}`; };
  const nowDay = () => { const t = new Date(Date.now() + new Date().getTimezoneOffset() * 6e4 + TZ * 36e5); return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5); };

  /* ---------- شهرها ---------- */
  const MAXC = 8;
  let sel = null;   // [{name, lat, lon}]
  try { const s = JSON.parse(localStorage.getItem('owqat_mpcities') || 'null'); if (Array.isArray(s) && s.length) sel = s.filter(c => isFinite(c.lat) && isFinite(c.lon)).slice(0, MAXC); if (sel && !sel.length) sel = null; } catch (e) {}
  const appCity = () => { const c = getActiveCity(); const la = c ? cityCoordKey(c.lat) : null, lo = c ? cityCoordKey(c.lon) : null; return la != null && lo != null ? { name: String(c.name || 'شهر برنامه').replace(/^شهر\s+/, ''), lat: la, lon: lo } : { name: 'شیراز', lat: 29.59, lon: 52.58 }; };
  const cityList = () => sel && sel.length ? sel : [appCity()];
  const saveSel = () => { try { localStorage.setItem('owqat_mpcities', JSON.stringify(sel)); } catch (e) {} };
  function allCities() {
    const out = []; const seen = new Set();
    (window.IR_CITIES || []).forEach(c => { out.push({ name: c[0], lat: c[1], lon: c[2] }); seen.add(nrm(c[0])); });
    (typeof cities !== 'undefined' ? cities : []).forEach(c => { const la = cityCoordKey(c.lat), lo = cityCoordKey(c.lon); const nm = String(c.name || '').replace(/^شهر\s+/, ''); if (la != null && lo != null && nm && !seen.has(nrm(nm))) out.push({ name: nm, lat: la, lon: lo }); });
    return out;
  }
  function addCity(c) {
    const cur = cityList().slice();
    if (cur.some(x => nrm(x.name) === nrm(c.name))) return;
    if (cur.length >= MAXC) { setSt('حداکثر ' + toFa(MAXC) + ' شهر؛ ابتدا یکی را حذف کنید.'); return; }
    cur.push(c); sel = cur; saveSel(); refresh();
  }
  const escH = x => String(x).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  function renderChips() {
    const l = cityList();
    $m('mpChips').innerHTML = l.map((c, i) => `<span class="mp-chip">${escH(c.name)}<button type="button" data-i="${i}" aria-label="حذف ${escH(c.name)}"${l.length < 2 ? ' hidden' : ''}>✕</button></span>`).join('');
  }
  $m('mpChips').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; const l = cityList().slice(); l.splice(+b.dataset.i, 1); sel = l.length ? l : null; saveSel(); refresh(); });
  const cin = $m('mpCityIn'), clist = $m('mpCityList');
  function showMatches() {
    const q = nrm(cin.value); if (!q) { clist.hidden = true; return; }
    const m = allCities().filter(c => nrm(c.name).includes(q)).slice(0, 14);
    clist.innerHTML = m.length ? '' : '<div class="mp-none">شهری پیدا نشد؛ با «موقعیت من» یا افزودن شهر در تنظیمات (با مختصات) امتحان کنید.</div>';
    m.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.name + '  ·  ' + toFa(c.lat.toFixed(2)) + '°، ' + toFa(c.lon.toFixed(2)) + '°'; b.addEventListener('click', () => { cin.value = ''; clist.hidden = true; addCity(c); }); clist.appendChild(b); });
    clist.hidden = false;
  }
  cin.addEventListener('input', showMatches);
  cin.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const q = nrm(cin.value), m = allCities().filter(c => nrm(c.name) === q || nrm(c.name).includes(q)); if (m[0]) { cin.value = ''; clist.hidden = true; addCity(m[0]); } } });
  $m('mpGps').addEventListener('click', () => {
    if (!window.owqatGetPos) { setSt('این مرورگر موقعیت‌یابی را پشتیبانی نمی‌کند.'); return; }
    setSt('در حال دریافت موقعیت دقیق…');
    window.owqatGetPos(pos => {
      if (!pos) { setSt('دریافت موقعیت ناموفق بود.'); return; }
      const near = window.owqatNearest(pos.coords.latitude, pos.coords.longitude)[0].c;
      setSt('نزدیک‌ترین شهر: ' + near[0] + ' (دقت ±' + Math.round(pos.coords.accuracy) + ' متر)');
      addCity({ name: near[0], lat: near[1], lon: near[2] });
    });
  });
  window.mpAddCity = addCity;
  document.addEventListener('click', e => { if (!e.target.closest('.mp-add') && !e.target.closest('#mpCityList')) clist.hidden = true; });

  /* ---------- محاسبهٔ یک شب برای یک شهر ---------- */
  function nearest(evs, ref) { let b = null; evs.forEach(e => { if (b == null || Math.abs(e.t - ref) < Math.abs(b.t - ref)) b = e; }); return b; }
  /* شکست نور (Bennett) برای ارتفاع ماه، بر حسب درجه */
  const refrDeg = h => { const hh = Math.max(h, -1); return 1 / Math.tan((hh + 7.31 / (hh + 4.4)) * R) / 60; };
  function calc(n, C, tConj) {
    const ss = LUN.sunsetUT(n, C.lat, C.lon);
    const ms = nearest(AS.events('moon', ss - 0.5, ss + 0.6, C.lat, C.lon).filter(e => !e.rise), ss);
    const mt = AS.azalt('moon', ss, C.lat, C.lon, true), st = AS.azalt('sun', ss, C.lat, C.lon, false);
    const sep = Math.acos(Math.max(-1, Math.min(1, Math.sin(mt.alt * R) * Math.sin(st.alt * R) + Math.cos(mt.alt * R) * Math.cos(st.alt * R) * Math.cos((mt.az - st.az) * R)))) * D2;
    const mo = AS.moon(ss), su = AS.sun(ss), E = Math.acos(Math.max(-1, Math.min(1, Math.cos(mo.lat * R) * Math.cos((mo.lon - su.lon) * R)))), cE = Math.cos(E);
    const par = Math.asin(1 / mo.dist), SD = Math.asin(0.2725 * Math.sin(par)) * D2 * 60;
    const W = SD * (1 - cE), arcv = (mt.alt + refrDeg(mt.alt)) - st.alt, stay = ms ? (ms.t - ss) * 1440 : null, age = (ss - tConj) * 24;
    const qy = (arcv - (11.8371 - 6.3226 * W + 0.7319 * W * W - 0.1018 * W * W * W)) / 10;
    let vis = 'F';
    if (age >= 0 && stay != null && stay > 0 && E * D2 >= 7) vis = qy > 0.216 ? 'A' : qy > -0.014 ? 'B' : qy > -0.160 ? 'C' : qy > -0.232 ? 'D' : qy > -0.293 ? 'E' : 'F';
    return { city: C.name, ss, ms, stay, age, alt: mt.alt, sep, azM: mt.az - 180, azS: st.az - 180, arcv, illum: (1 - cE) / 2 * 100, W, vis, q: qy, el: E * D2 };
  }
  const VIS = { A: ['به‌آسانی با چشم (A)', 'ok'], B: ['با چشم، شرایط مناسب (B)', 'ok'], C: ['شاید با ابزار نوری (C)', 'mid'], D: ['فقط با ابزار نوری (D)', 'mid'], E: ['با تلسکوپ دشوار (E)', 'no'], F: ['غیرقابل رؤیت (F)', 'no'] };
  const VIS_S = { A: 'آسان (A)', B: 'با چشم (B)', C: 'شاید ابزار (C)', D: 'فقط ابزار (D)', E: 'تلسکوپ (E)', F: 'غیرممکن (F)' };

  /* ---------- دادهٔ یک ماه ---------- */
  function monthData(k, list) {
    const t = AS.newMoon(k), nl = LUN.localDay(t), mi = LUN.monthInfo(k), start = LUN.startsClamped(k);
    return { k, mi, t, nl, start, nights: [nl, nl + 1, nl + 2].map(n => ({ n, rows: list.map(c => calc(n, c, t)) })) };
  }
  const monthTitle = md => `${HIJRI[md.mi.num - 1]} ${toFa(md.mi.year)}`;
  const COLS = [
    ['شهر', r => r.city, 'c'], ['غروب خورشید', r => clk(r.ss, 1)], ['غروب ماه', r => r.ms ? clk(r.ms.t, 1) : '—'],
    ['مکث ماه\n(دقیقه)', r => r.stay == null ? '—' : r.stay.toFixed(1)], ['سن ماه\nدر غروب', r => sgnHM(r.age)], ['ارتفاع ماه\n(°)', r => r.alt.toFixed(2)],
    ['کشیدگی / جدایی\n(°)', r => r.sep.toFixed(2)], ['آزیموت ماه\n(°، از جنوب)', r => r.azM.toFixed(2)], ['آزیموت خورشید\n(°، از جنوب)', r => r.azS.toFixed(2)], ['ARCV\n(°)', r => r.arcv.toFixed(2)],
    ['روشنایی\n(%)', r => r.illum.toFixed(3)], ['عرض هلال\n(دقیقه قوسی)', r => r.W.toFixed(3)], ['امکان رؤیت\n(یالوپ)', r => VIS_S[r.vis], 'v']
  ];
  const NIGHT_LBL = ['شب اول', 'شب دوم', 'شب سوم'];
  const nightCaption = (md, nt, idx) => `${NIGHT_LBL[idx]} · ${fullDate(nt.n)}${idx ? '' : ' | زمان مقارنه مرکزی: ' + toFa(clk(md.t, 0)) + ' به وقت ایران'}`;
  const conjTxt = md => `${fullDate(md.nl)} — ساعت ${toFa(clk(md.t, 0))}`;

  /* ---------- نمایش ---------- */
  /* راهنمای پارامترها — زیر جدول هر ماه نمایش داده می‌شود */
  const PARAM_HELP = [
    ['غروب خورشید', 'ساعت غروب خورشید در شهر (به وقت ایران). همهٔ محاسبه‌های رؤیت در همین لحظه انجام می‌شود.'],
    ['غروب ماه', 'ساعتی که ماه پس از غروب خورشید از افق پایین می‌رود. اگر «—» باشد، ماه در آن شب غروب نمی‌کند.'],
    ['مکث ماه (دقیقه)', 'فاصلهٔ زمانی بین غروب خورشید و غروب ماه. هرچه بیشتر باشد، ماه بیشتر در آسمان می‌ماند و دیدن آسان‌تر است. عدد منفی یعنی ماه پیش از غروب خورشید غروب کرده است.'],
    ['سن ماه در غروب', 'مدت زمان گذشته از اقتران (لحظهٔ هم‌راستایی ماه و خورشید) تا غروب، به ساعت و دقیقه. اگر منفی باشد، هنوز اقترانی رخ نداده است.'],
    ['ارتفاع ماه (°)', 'زاویهٔ ماه بالای افق در لحظهٔ غروب خورشید. هرچه بزرگ‌تر باشد، ماه بالاتر است و دیدنش آسان‌تر می‌شود.'],
    ['کشیدگی / جدایی (°)', 'فاصلهٔ زاویه‌ای ماه تا خورشید روی کرهٔ آسمان. اگر کمتر از ۷ درجه باشد، برنامه وضعیت رؤیت را «غیرممکن (F)» می‌گذارد.'],
    ['آزیموت ماه / خورشید (°، از جنوب)', 'جهت ماه و خورشید روی افق در لحظهٔ غروب. صفر یعنی جنوب، عدد منفی سمت شرق و عدد مثبت سمت غرب است.'],
    ['ARCV (°)', 'اختلاف ارتفاع ماه و خورشید در لحظهٔ غروب (با احتساب شکست نور جو). شاخص اصلی معیار یالوپ است؛ هرچه بزرگ‌تر باشد، رؤیت آسان‌تر است.'],
    ['روشنایی (%)', 'درصد سطح روشن ماه که از زمین دیده می‌شود. هلال‌های نازک و جوان درصد کمی دارند.'],
    ['عرض هلال (دقیقه قوسی)', 'ضخامت قسمت روشن هلال. هرچه بیشتر باشد، هلال درخشان‌تر و دیدنش آسان‌تر است.'],
    ['امکان رؤیت (یالوپ)', 'نتیجهٔ معیار یالوپ بر اساس ARCV و عرض هلال: A آسان با چشم، B با چشم در شرایط مناسب، C شاید با ابزار نوری، D فقط با ابزار نوری، E با تلسکوپ و دشوار، F غیرقابل رؤیت. این برآورد تقریبی است و آغاز رسمی ماه را مراجع شرعی اعلام می‌کنند.'],
  ];
  const paramHelpHtml = () => `<details class="mp-gloss"><summary>📘 راهنمای پارامترهای رؤیت هلال<span class="mp-gloss-go" aria-hidden="true">▾</span></summary><div class="mp-gloss-tools"><button type="button" class="gloss-img-btn">🖼 ذخیره عکس</button><button type="button" class="gloss-pdf-btn">📄 دریافت PDF</button></div><dl>${PARAM_HELP.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl></details>`;
  /* خروجی عکس و PDF برای راهنمای پارامترها */
  const glossDownload = (blob, name) => { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2500); };
  const glossPdf = async (canvas, name) => {
    const J = window.jspdf?.jsPDF || window.jsPDF;
    if (!J) throw new Error('کتابخانهٔ PDF بارگذاری نشده است؛ اتصال اینترنت را بررسی کنید.');
    const pdf = new J({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = 190, pageH = 277, sliceH = Math.floor(canvas.width * pageH / pageW);
    let y = 0, page = 0;
    while (y < canvas.height) {
      const h = Math.min(sliceH, canvas.height - y), part = document.createElement('canvas');
      part.width = canvas.width; part.height = h;
      part.getContext('2d').drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
      if (page++) pdf.addPage();
      pdf.addImage(part.toDataURL('image/jpeg', .94), 'JPEG', 10, 10, pageW, h * pageW / canvas.width, undefined, 'FAST');
      y += h;
    }
    pdf.save(name);
  };
  const glossExport = async (btn, kind) => {
    const d = btn.closest('details'); if (!d) return;
    const tools = d.querySelector('.mp-gloss-tools');
    const wasOpen = d.open, oldScroll = window.scrollY, original = btn.textContent;
    btn.disabled = true; btn.textContent = 'در حال آماده‌سازی…';
    d.open = true; if (tools) tools.style.display = 'none';
    try {
      if (typeof window.html2canvas !== 'function') throw new Error('ابزار ساخت عکس بارگذاری نشده است؛ اتصال اینترنت را بررسی کنید.');
      if (document.fonts?.ready) await document.fonts.ready;
      const canvas = await window.html2canvas(d, { scale: 2, backgroundColor: '#fffef9', useCORS: true, logging: false, windowWidth: Math.max(document.documentElement.clientWidth, d.scrollWidth), scrollX: 0, scrollY: 0 });
      const base = 'راهنمای-پارامترهای-رؤیت-هلال';
      if (kind === 'img') {
        const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', .95));
        if (!blob) throw new Error('تبدیل به عکس انجام نشد.');
        glossDownload(blob, base + '.jpg');
      } else {
        await glossPdf(canvas, base + '.pdf');
      }
    } catch (err) {
      alert(err.message || 'ساخت خروجی ناموفق بود.');
    } finally {
      d.open = wasOpen; if (tools) tools.style.display = ''; window.scrollTo(0, oldScroll);
      btn.disabled = false; btn.textContent = original;
    }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.gloss-img-btn,.gloss-pdf-btn'); if (!b) return;
    e.preventDefault(); glossExport(b, b.classList.contains('gloss-img-btn') ? 'img' : 'pdf');
  });

  /* v6.1.0: دلیل علمی نتیجهٔ هر شب (معیار یالوپ و شرط‌های نجومی) */
  const fx = (x, d) => toFa(Number(x).toFixed(d));
  const BAND_TXT = { A: 'q بزرگ‌تر از ۰٫۲۱۶: با چشم غیرمسلح به‌آسانی دیده می‌شود.', B: 'q بین −۰٫۰۱۴ و ۰٫۲۱۶: با چشم غیرمسلح در شرایط خوب دیده می‌شود.', C: 'q بین −۰٫۱۶۰ و −۰٫۰۱۴: احتمالاً فقط با ابزار نوری (دوربین دوچشمی) دیده می‌شود.', D: 'q بین −۰٫۲۳۲ و −۰٫۱۶۰: فقط با ابزار نوری دیده می‌شود.', E: 'q بین −۰٫۲۹۳ و −۰٫۲۳۲: فقط با تلسکوپ و با دشواری زیاد دیده می‌شود.', F: 'q کوچک‌تر از −۰٫۲۹۳: با هیچ ابزاری قابل رؤیت نیست.' };
  function whyList(r) {
    const out = [];
    if (r.age < 0) return ['مقارنه هنوز رخ نداده است؛ در این شب ماه نو وجود ندارد.'];
    if (r.stay == null) return ['ماه در این شب بعد از غروب خورشید در افق غروب نمی‌کند؛ بنابراین رؤیتی ممکن نیست.'];
    if (r.stay <= 0) return [`ماه ${fx(-r.stay, 1)} دقیقه پیش از خورشید غروب می‌کند؛ هلال هنگام دیدن در افق نیست و در نور خورشید گم می‌شود.`];
    if (r.el < 7) return [`فاصلهٔ زاویه‌ای ماه از خورشید ${fx(r.el, 1)}° است؛ زیر ۷° هلال بسیار نازک است و در نور شفق دیده نمی‌شود (شرط یالوپ).`];
    out.push(`سن ماه در غروب ${fx(r.age, 1)} ساعت و ارتفاع ماه ${fx(r.arcv, 2)}° بالاتر از خورشید (ARCV) است.`);
    out.push(`عرض هلال ${fx(r.W, 2)} دقیقه قوسی است؛ شاخص q = ${fx(r.q, 3)}.`);
    out.push(BAND_TXT[r.vis]);
    return out;
  }
  function whyBlock(rs, md) {
    const items = md.nights.map((nt, i) => { const r = rs[i]; return `<li><b>${NIGHT_LBL[i]} (${fullDate(nt.n)}):</b> ${whyList(r).join(' ')}</li>`; }).join('');
    return `<div class="mp-why"><b>چرایی نتیجه — معیار یالوپ (علمی):</b><ul>${items}</ul><small>شرط‌های علمی رؤیت: ۱) مقارنه قبل از غروب خورشید، ۲) مکث مثبت ماه پس از خورشید، ۳) جدایی زاویه‌ای بزرگ‌تر از ۷°، ۴) شاخص یالوپ q. دلیل اصلی هر شب در این بخش آمده است.</small></div>`;
  }
  function monthHtml(md) {
    const f = x => toFa(String(x)), n0 = md.nights[0].n;
    const cards = md.nights[0].rows.map((r0, ci) => {
      const rs = md.nights.map(nt => nt.rows[ci]);
      const rows = COLS.slice(1, 12).map(c => `<tr><th>${c[0].replace('\n', ' ')}</th>${rs.map(r => `<td><b>${f(c[1](r))}</b></td>`).join('')}</tr>`).join('');
      const vis = `<tr class="mpc-v"><th>وضعیت رؤیت<br>و تاریخ روز</th>${rs.map((r, i) => `<td class="mp-${VIS[r.vis][1]}"><b>${VIS[r.vis][0]}</b><small>${fullDate(md.nights[i].n)}</small></td>`).join('')}</tr>`;
      return `<article class="mpc"><div class="mpc-h">📍 ${r0.city}</div><table><thead><tr><th></th>${md.nights.map((nt, i) => `<th>${NIGHT_LBL[i]}</th>`).join('')}</tr></thead><tbody><tr><th>تاریخ</th>${md.nights.map(nt => `<td>${f(shortDate(nt.n))}<small>${WD_OF(nt.n)}</small></td>`).join('')}</tr>${rows}${vis}</tbody></table>${whyBlock(rs, md)}</article>`;
    }).join('');
    const p = dateParts(md.start);
    return `<section class="mp-m"><h3>رؤیت هلال «${monthTitle(md)}» هـ.ق<em>سال قمری ${toFa(md.mi.year)} · سال شمسی ${toFa(p.sy)} · آغاز ماه (پیش‌بینی): ${shortDate(md.start)}</em></h3>
      <div class="mp-birth">🌑 لحظهٔ تولد ماه (اقتران): ${conjTxt(md)}</div>${cards}${paramHelpHtml()}</section>`;
  }
  const WD_OF = n => dateParts(n).wd;
  const HIJRI_LIST = () => HIJRI;
  let curK = 0, mode = 'def', kSel = 0, selSet = null;
  function fillMonths() {
    const k0 = LUN.of(LUN.iso(nowDay())).k; curK = k0;
    const cur = mode === 'def' ? curK : kSel, cy = LUN.monthInfo(cur).year, by = {};
    for (let k = k0 - 14; k <= k0 + 75; k++) { const y = LUN.monthInfo(k).year; (by[y] = by[y] || []).push(k); }
    $m('mpYear').innerHTML = Object.keys(by).map(y => { const a = by[y], s1 = dateParts(LUN.startsClamped(a[0])).sy, s2 = dateParts(LUN.startsClamped(a[a.length - 1])).sy; return `<option value="${y}">${toFa(y)} هـ.ق · ${toFa(s1)}${s2 !== s1 ? '–' + toFa(s2) : ''} هـ.ش</option>`; }).join('');
    $m('mpYear').value = String(cy);
    $m('mpMonth').innerHTML = (by[cy] || []).map(k => { const mi = LUN.monthInfo(k); return `<option value="${k}">${HIJRI[mi.num - 1]} · شروع ${(d => toFa(d.sd) + ' ' + MONTH_NAMES[d.sm - 1])(dateParts(LUN.startsClamped(k)))}${k === k0 ? ' (ماه جاری)' : k === k0 + 1 ? ' (ماه بعد)' : ''}</option>`; }).join('');
    $m('mpMonth').value = String(cur);
    renderMChecks(by[cy] || []);
    const t = nowDay(), q = LUN.of(LUN.iso(t));
    $m('mpToday').textContent = `امروز: ${fullDate(t)} | ${toFa(q.q_day)} ${HIJRI[q.q_month_num - 1]} ${toFa(q.q_year)} هـ.ق`;
  }
  $m('mpYear').addEventListener('change', e => { const y = +e.target.value; const k0 = LUN.of(LUN.iso(nowDay())).k; let best = null; for (let k = k0 - 14; k <= k0 + 75; k++) { const mi = LUN.monthInfo(k); if (mi.year === y && (best == null || mi.num === LUN.monthInfo(mode === 'def' ? curK : kSel).num)) { best = k; if (mi.num === LUN.monthInfo(mode === 'def' ? curK : kSel).num) break; } } if (best != null) { kSel = best; mode = 'k'; refresh(); } });
  function months() { if (selSet && selSet.length) return selSet.slice().sort((a, b) => a - b); return mode === 'def' ? [curK] : [kSel]; }
  function renderMChecks(list) {
    const box = document.getElementById('mpMChecks'); if (!box) return;
    const cur = months();
    const wrap = n => n.replace(/\u200c/g, '\u200c<wbr>');
    box.innerHTML = list.map(k => { const mi = LUN.monthInfo(k), d = dateParts(LUN.startsClamped(k)), on = cur.includes(k); return `<label class="mp-mchk${on ? ' on' : ''}${k === curK ? ' cur' : ''}" title="${HIJRI[mi.num - 1]} · شروع ${toFa(d.sd)} ${MONTH_NAMES[d.sm - 1]}${k === curK ? ' (ماه جاری)' : ''}"><input type="checkbox" value="${k}"${on ? ' checked' : ''}><b>${wrap(HIJRI[mi.num - 1])}</b><i>${toFa(d.sd)} ${MONTH_NAMES[d.sm - 1]}</i></label>`; }).join('');
    const sum = document.getElementById('mpMSum'); if (sum) sum.textContent = '· ' + toFa(cur.length) + ' ماه انتخاب شده';
  }
  let cache = null;
  function refresh() {
    if (typeof AS === 'undefined' || !getActiveCity()) return;
    const list = cityList(); renderChips();
    $m('mpCity').textContent = list.length === 1 ? `${list[0].name} · ${toFa(list[0].lat.toFixed(2))}° شمالی ، ${toFa(list[0].lon.toFixed(2))}° شرقی · وقت ایران` : `${toFa(list.length)} شهر · وقت ایران`;
    fillMonths();
    const mds = months().map(k => monthData(k, list)); cache = { list, mds };
    $m('mpOut').innerHTML = mds.map(monthHtml).join('');
    $m('mpNote').innerHTML = 'ℹ️ ساعت‌ها به وقت رسمی ایران و برای مختصات هر شهر محاسبه شده‌اند (دقت حدود چند ثانیه تا چند دقیقه؛ تقریب‌ها: ارتفاع ماه بدون شکست نور، ARCV = ارتفاع ماه + ۰٫۸۳۳°). «مکث ماه» = فاصلهٔ غروب خورشید تا غروب ماه (منفی یعنی ماه زودتر غروب می‌کند). «سن ماه» = ساعت‌های گذشته از اقتران تا غروب (منفی یعنی هنوز تولد نشده). امکان رؤیت بر پایهٔ معیار یالوپ (A تا F) است و تقریبی است؛ آغاز رسمی ماه را مراجع شرعی اعلام می‌کنند.';
  }
  window.moonRefresh = refresh;
  document.getElementById('mpMChecks').addEventListener('change', e => {
    if (!e.target.matches('input[type=checkbox]')) return;
    const k = +e.target.value; let set = months().slice();
    if (e.target.checked) { if (!set.includes(k)) set.push(k); } else set = set.filter(x => x !== k);
    if (!set.length) set = [curK];
    selSet = set.slice(); refresh();
  });
  $m('mpMonth').addEventListener('change', e => { selSet = null; if (e.target.value === 'def') mode = 'def'; else { mode = 'k'; kSel = +e.target.value; } refresh(); });
  $m('mpDef').addEventListener('click', () => { selSet = null; mode = 'def'; refresh(); });
  $m('mpNext').addEventListener('click', () => { selSet = null; kSel = mode === 'def' ? curK + 1 : kSel + 1; mode = 'k'; refresh(); });
  $m('mpPrev').addEventListener('click', () => { selSet = null; kSel = mode === 'def' ? curK - 1 : kSel - 1; mode = 'k'; refresh(); });
  document.getElementById('citySelect').addEventListener('change', () => { if (!$m('moonPage').hidden) refresh(); });

  /* ---------- ارسال: عکس / PDF / متن ---------- */
  const setSt = t => { const e = $m('mpSt'); if (e) e.textContent = t || ''; };
  const logoImg = () => new Promise(res => { const src = (document.querySelector('.brand-foot') || {}).src; if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const FONT = "'Vazirmatn','Noto Sans Arabic','Segoe UI',Tahoma,sans-serif";
  async function drawShot() {
    const { list, mds } = cache || {}; if (!mds) throw new Error('داده‌ای نیست');
    try { await Promise.all([document.fonts.load('700 20px Vazirmatn'), document.fonts.load('400 20px Vazirmatn'), document.fonts.load('400 30px "Aref Ruqaa"')]); } catch (e) {}
    const logo = await logoImg(), W = 1200, M = 30, TW = W - 2 * M, CW = [118].concat(Array(12).fill((TW - 118) / 12));
    const HH = 54, RH = 38, S = 2;
    let H = 190; mds.forEach(md => { H += 104; md.nights.forEach(nt => { H += 46 + HH + RH * nt.rows.length + 22; }); }); H += 190;
    const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const c = cv.getContext('2d'); c.scale(S, S); c.direction = 'rtl'; c.textBaseline = 'middle';
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d9b45a'; c.lineWidth = 3; c.strokeRect(6, 6, W - 12, H - 12); c.strokeStyle = '#1b8a9a'; c.lineWidth = 1.5; c.strokeRect(12, 12, W - 24, H - 24);
    const T = (s, x, y, f, col, al) => { c.font = f; c.fillStyle = col; c.textAlign = al || 'center'; c.fillText(s, x, y); };
    let y = 52; { const bd = document.querySelector('.dash-bism'), cs = bd ? getComputedStyle(bd) : null; const bf = cs ? cs.fontFamily : '"Aref Ruqaa",serif'; let bc = cs ? cs.color : '#1a5c3a'; { const m = /(\d+)[^\d]+(\d+)[^\d]+(\d+)/.exec(bc); if (!m || (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) > 140) bc = '#0e5f6e'; } T('بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ', W / 2, y, `40px ${bf}`, bc); } y += 52;
    T(mds.length > 1 ? `جدول جامع پارامترهای رؤیت هلال ${monthTitle(mds[0])} و ${monthTitle(mds[1])} هـ.ق` : `جدول جامع پارامترهای رؤیت هلال ${monthTitle(mds[0])} هـ.ق`, W / 2, y, `700 28px ${FONT}`, '#1c4f7c'); y += 38;
    T(list.map(x => x.name).join('، ') + ' | محاسبات نجومی موضعی در غروب خورشید', W / 2, y, `400 17px ${FONT}`, '#555'); y += 26;
    mds.forEach(md => {
      y += 18; rr(c, M, y, TW, 46, 10); c.fillStyle = '#1f5a8c'; c.fill(); T(`${monthTitle(md)} · آغاز ماه (پیش‌بینی): ${shortDate(md.start)}`, W / 2, y + 24, `700 22px ${FONT}`, '#fff'); y += 58;
      T('🌑 لحظهٔ تولد ماه (اقتران): ' + conjTxt(md).replace('🌑', ''), W / 2, y + 8, `700 17px ${FONT}`, '#7a5600'); y += 28;
      md.nights.forEach((nt, i) => {
        T(nightCaption(md, nt, i), W / 2, y + 14, `700 18px ${FONT}`, '#1f5a8c'); y += 40;
        let x = W - M; c.fillStyle = '#1f5a8c'; c.fillRect(M, y, TW, HH);
        COLS.forEach((col, j) => { const w = CW[j], parts = col[0].split('\n'); parts.forEach((p, q) => T(p, x - w / 2, y + HH / 2 + (q - (parts.length - 1) / 2) * 17, `700 13.5px ${FONT}`, '#fff')); x -= w; });
        y += HH;
        nt.rows.forEach((r, ri) => {
          c.fillStyle = ri % 2 ? '#eef3fb' : '#fff'; c.fillRect(M, y, TW, RH); c.strokeStyle = '#c5d2e6'; c.lineWidth = 1; c.strokeRect(M, y, TW, RH);
          let xx = W - M; COLS.forEach((col, j) => { const w = CW[j], v = col[1](r); const colr = j === 0 ? '#1f5a8c' : col[2] === 'v' ? ({ ok: '#0b6b3f', mid: '#9a6a00', no: '#a33' })[VIS[r.vis][1]] : '#222'; T((j === 0 || col[2] === 'v' ? '' : '\u200E') + String(v), xx - w / 2, y + RH / 2, `${j === 0 || col[2] === 'v' ? '700 ' : '400 '}${col[2] === 'v' ? 12.5 : 15}px ${FONT}`, colr); xx -= w; if (j < COLS.length - 1) { c.strokeStyle = '#d5deee'; c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + RH); c.stroke(); } });
          y += RH;
        });
        y += 22;
      });
    });
    T('A: به‌آسانی با چشم · B: با چشم در شرایط مناسب · C: شاید با ابزار نوری · D: فقط با ابزار نوری · E: با تلسکوپ دشوار · F: غیرقابل رؤیت (معیار یالوپ؛ تقریبی)', W / 2, y + 6, `400 14px ${FONT}`, '#666'); y += 30;
    c.fillStyle = '#f3ecd6'; c.fillRect(13, y, W - 26, H - y - 13);
    if (logo) { const lh = 92, lw = logo.width / logo.height * lh; c.drawImage(logo, (W - lw) / 2, y + 12, lw, lh); }
    T('تهیه‌شده توسط نرم‌افزار اوقات شرعی', W / 2, y + 122, `700 20px ${FONT}`, '#0b4d3b');
    T('Developed by Ebrahim Tavana · Mobile: 09173795645 · Version ' + APP_VERSION, W / 2, y + 150, `400 13px ${FONT}`, '#777');
    return cv;
  }
  const baseName = () => `owqat-hilal-${monthTitle(cache.mds[0]).replace(/\s+/g, '-')}${cache.mds.length > 1 ? '-و-' + monthTitle(cache.mds[1]).replace(/\s+/g, '-') : ''}`;
  const blobOf = (cv, type, q) => new Promise(r => cv.toBlob(r, type, q));
  function pdfOf(cv) {
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: [210, Math.round(210 * cv.height / cv.width * 10) / 10], orientation: 'p' });
    pdf.addImage(cv.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight()); return pdf.output('blob');
  }
  function dlFile(f) { const a = document.createElement('a'); a.download = f.name; a.href = URL.createObjectURL(f); document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); }, 1500); }
  async function share(files, text) {
    if (navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files, title: 'رؤیت هلال - اوقات شرعی', text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    files.forEach(dlFile); setSt('این مرورگر ارسال مستقیم فایل را پشتیبانی نمی‌کند؛ فایل ذخیره شد و از گالری/فایل‌ها بفرستید.');
  }
  function textOf() {
    const { list, mds } = cache, L = [];
    mds.forEach(md => {
      L.push(`🌙 رؤیت هلال ${monthTitle(md)} هـ.ق`, `🌑 تولد ماه (اقتران): ${conjTxt(md)}`, `📅 آغاز ماه (پیش‌بینی): ${shortDate(md.start)}`, '');
      md.nights.forEach((nt, i) => {
        L.push(`— ${NIGHT_LBL[i]} · ${fullDate(nt.n)} —`);
        nt.rows.forEach(r => L.push(`📍 ${r.city}`, `🌇 غروب خورشید: ${toFa(clk(r.ss, 1))}   🌘 غروب ماه: ${r.ms ? toFa(clk(r.ms.t, 1)) : '—'}`, `⏳ مکث ماه: ${r.stay == null ? '—' : toFa(r.stay.toFixed(1))} دقیقه   🕰 سن ماه: ${toFa(sgnHM(r.age))}`, `⛰ ارتفاع ماه: ${toFa(r.alt.toFixed(2))}°   ↔ جدایی: ${toFa(r.sep.toFixed(2))}°   ARCV: ${toFa(r.arcv.toFixed(2))}°`, `🌗 روشنایی: ${toFa(r.illum.toFixed(3))}٪   عرض هلال: ${toFa(r.W.toFixed(3))}′`, `👁 امکان رؤیت: ${VIS[r.vis][0]}`, ''));
      });
    });
    L.push('تهیه‌شده توسط نرم‌افزار اوقات شرعی'); return L.join('\n');
  }
  const busy = async (fn) => { setSt('در حال ساخت…'); try { await fn(); setSt(''); } catch (e) { setSt('خطا: ' + (e && e.message || e)); } };
  $m('mpShareImg').addEventListener('click', () => busy(async () => { const cv = await drawShot(); const b = await blobOf(cv, 'image/jpeg', 0.95); await share([new File([b], baseName() + '.jpg', { type: 'image/jpeg' })]); }));
  $m('mpSharePdf').addEventListener('click', () => busy(async () => { const cv = await drawShot(); await share([new File([pdfOf(cv)], baseName() + '.pdf', { type: 'application/pdf' })]); }));
  $m('mpJpg').addEventListener('click', () => busy(async () => { const cv = await drawShot(); dlFile(new File([await blobOf(cv, 'image/jpeg', 0.95)], baseName() + '.jpg', { type: 'image/jpeg' })); }));
  $m('mpPdf').addEventListener('click', () => busy(async () => { const cv = await drawShot(); dlFile(new File([pdfOf(cv)], baseName() + '.pdf', { type: 'application/pdf' })); }));
  $m('mpShareTxt').addEventListener('click', () => { const t = textOf(); if (navigator.share) navigator.share({ text: t }).catch(() => {}); else { try { navigator.clipboard.writeText(t); setSt('متن کپی شد.'); } catch (e) { setSt('ارسال متن در این مرورگر ممکن نیست.'); } } });
  $m('mpCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(textOf()); setSt('✅ متن کپی شد.'); } catch (e) { setSt('کپی ممکن نشد.'); } });
  window.__mpDraw = drawShot; window.__mpDate = { dateParts, fullDate, shortDate, nowDay };
})();
