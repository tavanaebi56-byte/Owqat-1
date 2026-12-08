
(function () {
  'use strict';
  const qRoot = document.getElementById('quranPage');
  if (!qRoot) return;
  const $ = id => document.getElementById('qr-' + id);
  const fa = n => String(n).replace(/\d/g, x => '۰۱۲۳۴۵۶۷۸۹'[x]);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* کلمات دارای اعراب را جدا (bdi) می‌کند؛ بدون این کار در مرورگر خطوط به تک‌کلمه فشرده می‌شوند */
  const bdiWords = s => s.replace(/[^\s«»:.،<>]+/g, w => /[\u064B-\u065F\u0670]/.test(w) ? '<bdi>' + w + '</bdi>' : w);
  const escQ = s => bdiWords(esc(s));
  const pad = n => String(n).padStart(3, '0');
  const st = {
    get(k, dv) { try { const v = localStorage.getItem('qr_' + k); return v == null ? dv : v; } catch (e) { return dv; } },
    set(k, v) { try { localStorage.setItem('qr_' + k, String(v)); } catch (e) {} }
  };
  const META = window.QR_META || [];
  /* مکی/مدنی بودن سوره‌ها (طبقه‌بندی رایج؛ همهٔ آیه‌های هر سوره همان حکم را دارند) */
  const QR_MADANI = new Set(window.QR_MADANI_LIST || []);
  const qrKind = s => (QR_MADANI.has(+s) ? 'مدنی' : 'مکی');
  const ADK = window.QR_ADK || { m: [], e: [] };
  const DATA = window.QR_DATA || (window.QR_DATA = {});
  let mode = st.get('mode', 'kh'), fsv = parseFloat(st.get('fs', '1.6')) || 1.6;
  let showAr = true, showNote = true, cur = parseInt(st.get('cur', '1'), 10) || 1, filt = 'all', per = 'm';
  const cnt = { m: {}, e: {} };
  /* قلم‌های ترجمه: [نام فونت، برچسب، ارتفاع خط] */
  const TF = [['B Nazanin', 'بی‌نازنین (پیش‌فرض)', 1.95], ['Vazirmatn', 'وزیرمتن', 2.0], ['Noto Naskh Arabic', 'نسخ', 2.0], ['Amiri', 'امیری', 2.1], ['Scheherazade New', 'شهرزاد', 2.2], ['Lateef', 'لطیف', 2.1], ['Noto Kufi Arabic', 'کوفی نوتو', 2.0], ['Noto Nastaliq Urdu', 'نستعلیق', 2.7], ['B Titr', 'بی‌تیتر (ضخیم)', 1.9]];
  let tfont = st.get('tfont', 'B Nazanin'); if (!TF.some(x => x[0] === tfont)) tfont = 'B Nazanin';
  function applyTF() {
    const f = TF.find(x => x[0] === tfont) || TF[0];
    qRoot.style.setProperty('--tfont', "'" + f[0] + "'");
    qRoot.style.setProperty('--tlh', String(f[2]));
    qRoot.querySelectorAll('.qr-tfont').forEach(x => { x.value = tfont; });
  }
  /* انتخاب برای ارسال: کلیدها «v:سوره:آیه» و «a:صبح|عصر:شماره» */
  let SENDM = 'art', SENDNOTE = false;
  function fixTr(d) {
    if (d.__fx) return; d.__fx = 1;
    const f = t => (typeof t === 'string' ? t.replace(/\s*\.\s*/g, '. ').replace(/\s+/g, ' ').trim().replace(/\.$/, '\u200F.') : t);
    if (Array.isArray(d.kh)) d.kh = d.kh.map(f);
    if (Array.isArray(d.tj)) d.tj = d.tj.map(f);
  }
  const FZ = { ar: 1, tr: 1, adk: 1 };
  const FZVAR = { ar: 'arK', tr: 'trK', adk: 'adK' };
  function fzApply() {
    Object.keys(FZ).forEach(k => {
      FZ[k] = +st.get('fz_' + k, FZ[k]) || 1;
      qRoot.style.setProperty('--' + FZVAR[k], FZ[k]);
      const lab = document.getElementById('qr-fz-' + k + '-v');
      if (lab) lab.textContent = Math.round(FZ[k] * 100) + '٪';
    });
  }
  function fzStep(k, d) {
    let v = FZ[k] + (d === '+' ? 0.1 : -0.1);
    v = Math.max(0.7, Math.min(2.2, Math.round(v * 10) / 10));
    FZ[k] = v; st.set('fz_' + k, v); fzApply();
  }
  function fzSample() {
    const d = (window.QR_DATA || {})[1];
    const sa = document.querySelector('#quranPage .qr-fz-sample .s-ar');
    const st2 = document.querySelector('#quranPage .qr-fz-sample .s-tr');
    if (sa) sa.textContent = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
    if (st2 && d && d.kh && d.kh[0]) st2.textContent = d.kh[0];
  }
  function curVerse() {
    const cards = Array.from(document.querySelectorAll('#qr-list .v'));
    for (let k = 0; k < cards.length; k++) { if (cards[k].getBoundingClientRect().bottom > 90) return k + 1; }
    return 1;
  }
  function goVerse(n) {
    const el = document.getElementById('qav-' + n);
    if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function vgo() {
    const n = parseInt(document.getElementById('qr-vgo-in').value, 10);
    const total = (META[cur - 1] || {}).ayat || 0;
    if (n >= 1 && n <= total) goVerse(n);
  }
  function vnav(dir) {
    const total = (META[cur - 1] || {}).ayat || 0;
    const cv = curVerse();
    if (dir === 'next') { if (cv >= total) { if (cur < 114) openS(cur + 1); } else goVerse(cv + 1); }
    else { if (cv <= 1) { if (cur > 1) openS(cur - 1); } else goVerse(cv - 1); }
  }
  function buildMushafList() {
    const box = document.getElementById('qr-mp-list');
    if (!box || !window.QR_CARDS) return;
    box.innerHTML = window.QR_CARDS.map(c => '<button type="button" class="qr-li" data-mpjump="' + c.page + '"><span>' + fa(c.n) + '</span> ' + esc(META[c.n - 1].name) + ' <small>صفحه ' + fa(c.page) + '</small></button>').join('');
  }
  setTimeout(buildMushafList, 0);
  function pageSurahs(p) {
    const s = window.QR_PAGES[p - 1][0], e = window.QR_PAGE_END[p - 1][0];
    const out = []; for (let n = s; n <= e; n++) out.push(n);
    return out;
  }
  fzApply();
  setTimeout(() => { try { loadS(1).then(fzSample).catch(() => {}); } catch (e) {} fzSample(); }, 0);
  const SEL = new Map();
  const sKey = { v: (s, n) => 'v:' + s + ':' + n, a: (p, k) => 'a:' + p + ':' + k };

  function setFs() { qRoot.style.setProperty('--fs', 'min(' + (fsv * 4.4) + 'vw, ' + (fsv * 28) + 'px)'); }
  function setNight(on) { qRoot.dataset.night = on ? '1' : '0'; st.set('night', on ? '1' : '0'); }
  if (st.get('night', '0') === '1') setNight(true);

  /* بارگذاری تنبل هر سوره (با تگ script تا روی file:// هم کار کند) */
  function loadS(n) {
    return new Promise((res, rej) => {
      if (DATA[n]) { fixTr(DATA[n]); return res(DATA[n]); }
      const s = document.createElement('script');
      s.src = 'quran/s' + pad(n) + '.js';
      s.onload = () => { if (DATA[n]) { fixTr(DATA[n]); res(DATA[n]); } else rej(new Error('bad')); };
      s.onerror = () => rej(new Error('load'));
      document.head.appendChild(s);
    });
  }

  function show(v) {
    ['home', 'read', 'adhkar', 'mushaf'].forEach(x => { const el = $('v-' + x); if (el) el.classList.toggle('on', x === v); });
    qRoot.querySelectorAll('[data-qtab]').forEach(b => b.classList.toggle('on', b.dataset.qtab === (v === 'adhkar' ? 'adhkar' : v === 'mushaf' ? 'mushaf' : v === 'read' ? '' : 'quran')));
  }

  /* فهرست */
  function listFor() {
    const q = ($('q').value || '').trim().toLowerCase();
    return META.filter(m => {
      if (filt === 'sleep' && !m.sleep) return false;
      if (filt === 'imp' && !m.imp) return false;
      if (filt === 'makki' && qrKind(m.n) !== 'مکی') return false;
      if (filt === 'madani' && qrKind(m.n) !== 'مدنی') return false;
      if (!q) return true;
      return m.name.indexOf(q) !== -1 || String(m.n) === q || fa(m.n) === q;
    });
  }
  function drawHome() {
    const r = st.get('cur', ''), v = st.get('verse_' + r, '');
    $('resume').innerHTML = r ? '<div class="resume" data-qs="' + r + '"><b>ادامهٔ تلاوت</b><br>سورهٔ ' + esc(META[+r - 1].name) + ' · آیهٔ ' + fa(v || 1) + '</div>' : '';
    const rows = listFor().map(m => {
      const tags = (m.sleep ? ' · پیش از خواب' : '') + (m.imp && !m.sleep ? ' (مهم)' : '');
      return '<div class="q-row' + (m.sleep || m.imp ? ' hot' : '') + '" data-qs="' + m.n + '"><span class="no">' + fa(m.n) + '</span><div class="nm"><div class="ar">' + esc(m.name) + '</div><small><span class="qk">' + qrKind(m.n) + '</span> (' + fa(m.ayat) + ' آیه)' + tags + '</small>' + '</div></div>';
    });
    $('qlist').innerHTML = rows.join('') || '<div class="src">موردی پیدا نشد.</div>';
    qRoot.querySelectorAll('[data-qf]').forEach(c => c.classList.toggle('on', c.dataset.qf === filt));
  }

  /* خواندن سوره */
  function openS(n) {
    cur = n; st.set('cur', n); show('read');
    drawR(false);
  }
  function drawR(keep) {
    const m = META[cur - 1];
    $('r-ar').textContent = m.name;
    $('r-name').innerHTML = '<span class="qm-box qm-s">سورهٔ ' + fa(cur) + '</span>';
    $('r-tr').textContent = ((window.QR_DOC || {})[cur] || ['', ''])[0];
    { const cc = (window.QR_CARDS || []).find(x => x.n === cur) || {};
      $('r-pg').innerHTML = 'صفحهٔ شروع سوره: <b>' + fa(cc.page || '') + '</b> · جزء ' + fa(cc.juz || '') + ' <button type="button" class="qr-go" data-qpg="' + (cc.page || 1) + '">باز کردن در مصحف</button>';
      $('r-list').innerHTML = META.map(s => '<button type="button" class="qr-li' + (s.n === cur ? ' on' : '') + '" data-qs="' + s.n + '"><span>' + fa(s.n) + '</span> ' + esc(s.name) + ' <small>' + qrKind(s.n) + '</small></button>').join(''); }
    $('r-meta').innerHTML = '<span class="qm-box">' + fa(m.ayat) + ' آیه</span><span class="qm-box qm-g">' + qrKind(cur) + '</span>' + (m.imp ? '<span class="qm-box">سورهٔ مهم</span>' : '') + (m.sleep ? '<span class="qm-box">پیش از خواب</span>' : '');
    $('r-note').innerHTML = '<h3>اهمیت و تلاوت این سوره</h3><p>' + esc(m.note) + '</p>' + (m.src ? '<div class="hd">' + esc(m.src) + '</div>' : '');
    $('bism').style.display = (cur === 1 || cur === 9) ? 'none' : '';
    $('bism').textContent = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
    qRoot.querySelectorAll('[data-qnav="prev"]').forEach(b => b.disabled = cur <= 1);
    qRoot.querySelectorAll('[data-qnav="next"]').forEach(b => b.disabled = cur >= 114);
    if (!DATA[cur]) {
      $('list').innerHTML = '<div class="src">در حال بارگذاری…</div>';
      loadS(cur).then(() => { if (cur === m.n) drawR(false); }).catch(() => { $('list').innerHTML = '<div class="src">بارگذاری این سوره انجام نشد. فایل quran را بررسی کنید.</div>'; });
      return;
    }
    const s = DATA[cur];
    const last = parseInt(st.get('verse_' + cur, '0'), 10) || 0;
    $('list').innerHTML = s.ar.map((a, i) => {
      const n = i + 1;
      const trK = '<details class="trd"><summary>ترجمهٔ دکتر خرمدل</summary><p class="tr">' + escQ(s.kh[i]) + '</p></details>';
      const trT = '<details class="trd"><summary>ترجمهٔ دکتر تاجی</summary><p class="tr">' + escQ(s.tj[i]) + '</p></details>';
      const nt = s.kn[i] ? '<details class="trd"><summary>پاورقی دکتر خرمدل</summary><div class="note">' + escQ(s.kn[i]) + '</div></details>' : '';
      return '<div class="v' + (n === last ? ' last' : '') + '" id="qav-' + n + '"><div class="vh"><span class="vn" data-qv="' + n + '" title="ذخیره به‌عنوان آخرین آیه">' + fa(n) + '</span><span class="kind">' + qrKind(cur) + '</span><button type="button" class="pk' + (SEL.has(sKey.v(cur, n)) ? ' on' : '') + '" data-qpk="' + sKey.v(cur, n) + '" title="انتخاب برای ارسال" aria-label="انتخاب برای ارسال"></button></div><p class="ar-t">' + a + '</p>' +
        (mode !== 'tj' ? trK : '') + (mode !== 'kh' ? trT : '') + (mode !== 'tj' ? nt : '') + mpVerseTools(cur + ':' + n) + '</div>';
    }).join('');
    qRoot.querySelectorAll('[data-qm]').forEach(b => b.classList.toggle('on', b.dataset.qm === mode));
    qRoot.classList.toggle('hide-ar', !showAr);
    qRoot.classList.toggle('hide-note', !showNote);
    qRoot.querySelectorAll('[data-qtog="ar"]').forEach(b => b.classList.toggle('on', showAr));
    qRoot.querySelectorAll('[data-qtog="note"]').forEach(b => b.classList.toggle('on', showNote));
    setFs();
    if (!keep) { const tgt = (cur === 1 || cur === 9) ? document.getElementById('qav-1') : document.getElementById('qr-bism'); requestAnimationFrame(() => { if (tgt) tgt.scrollIntoView({ block: 'start' }); }); }
  }

  /* اذکار */
  function drawD() {
    const items = ADK[per] || [], c = cnt[per];
    let done = 0;
    $('dlist').innerHTML = items.map((it, k) => {
      const got = c[k] || 0, fin = got >= it.n;
      if (fin) done++;
      const dots = it.n <= 3 ? Array.from({ length: it.n }, (_, j) => '<i class="' + (j < got ? 'f' : '') + '"></i>').join('') : '<span class="src">' + fa(got) + ' از ' + fa(it.n) + '</span>';
      const src = it.src ? '<div class="src" style="margin-top:.35rem">' + esc(it.src) + '</div>' : '';
      return '<div class="dz' + (fin ? ' done' : '') + '"><div class="h"><span class="n">' + fa(k + 1) + '</span><h3 style="margin:0;font-size:1.05rem;color:var(--pri)">' + esc(it.t) + '</h3><span class="tag" style="margin-right:auto">' + fa(it.n) + ' بار</span><button type="button" class="pk' + (SEL.has(sKey.a(per, k)) ? ' on' : '') + '" data-qpk="' + sKey.a(per, k) + '" title="انتخاب برای ارسال" aria-label="انتخاب برای ارسال"></button></div>' +
        '<p class="ar-t">' + it.ar + '</p><details class="trd"><summary>ترجمهٔ فارسی</summary><p class="tr">' + esc(it.fa) + '</p></details>' + src +
        '<div class="cnt"><div class="dots">' + dots + '</div><button type="button" class="cb" data-qk="' + k + '">' + (fin ? '✓ تمام (از نو)' : 'بخوانید · ' + fa(got) + '/' + fa(it.n)) + '</button></div></div>';
    }).join('');
    const pct = items.length ? Math.round(done / items.length * 100) : 0;
    $('pg').style.width = pct + '%';
    $('pgt').textContent = fa(done) + ' از ' + fa(items.length) + ' ذکر کامل شد';
    qRoot.querySelectorAll('[data-qper]').forEach(b => b.classList.toggle('on', b.dataset.qper === per));
    setFs();
  }


  /* ===== v4.19.19: انتخاب و ارسال موارد، و مصحف صفحه به صفحه (تصاویر از فایل Quran Sade Book) ===== */
  const TXT = { parts: [], i: 0, how: 'share' };
  const TXT_MAX = 15000;
  const QI_TPL = [
    { id: 'gold', name: 'طلایی تیره', bg: '#0b4c59', paper: '#fffaf0', frame: '#c9a227', ar: '#0b3a46', tr: '#1c2a4a', mut: '#7a6a3a' },
    { id: 'cream', name: 'کرم', bg: '#e9dfc2', paper: '#fffdf7', frame: '#8a6a27', ar: '#1c2a4a', tr: '#333333', mut: '#7a6a3a' },
    { id: 'blue', name: 'آبی', bg: '#0a2a6b', paper: '#fffbea', frame: '#d8b24e', ar: '#0a2a6b', tr: '#222222', mut: '#4a5a8a' },
    { id: 'night', name: 'شب', bg: '#0a1220', paper: '#101a2e', frame: '#e3bf4a', ar: '#ffe9a6', tr: '#e9eeff', mut: '#9aa8cf' }
  ];
  const QI_SZ = { s: 0.85, m: 1, l: 1.25 };
  const QI_W = 1080, QI_S = 2, QI_PAD = 64, QI_PI = 42, QI_GAP = 26, QI_MAX = 2400, QI_BATCH = 10;
  const QI = { tpl: 'gold', ar: true, tr: true, num: true, trMode: 'kh', size: 'm', font: 'B Nazanin',
    keys: null, pages: [], blobs: {}, cur: 0, tok: 0, timer: 0 };
  /* ---------- انتخاب ---------- */
  function paintSel() {
    qRoot.querySelectorAll('[data-qpk]').forEach(b => b.classList.toggle('on', SEL.has(b.dataset.qpk)));
    let nv = 0, na = 0;
    SEL.forEach((_, k) => { if (k[0] === 'v') nv++; else na++; });
    const total = nv + na, bar = $('selbar');
    bar.hidden = !(total || TXT.i < TXT.parts.length);
    document.body.classList.toggle('qr-sel-on', !bar.hidden);
    $('selcnt').textContent = total ? 'انتخاب‌شده: ' + (nv ? fa(nv) + ' آیه' : '') + (nv && na ? ' و ' : '') + (na ? fa(na) + ' ذکر' : '') : '';
    if (!bar.hidden) {
      /* نوار را بالای منوی پایین (یا کنار منوی راست در ویندوز) قرار بده */
      const nav = document.querySelector('nav.side');
      let bottom = 0, right = 0;
      if (nav && getComputedStyle(nav).position === 'fixed') {
        const r = nav.getBoundingClientRect();
        if (r.width >= r.height) bottom = Math.max(0, window.innerHeight - r.top); else right = Math.max(0, window.innerWidth - r.left);
      }
      bar.style.bottom = bottom + 'px';
      bar.style.right = right + 'px';
    }
  }
  function togSel(key) { if (SEL.has(key)) SEL.delete(key); else SEL.set(key, true); $('selst').textContent = ''; paintSel(); }
  function toggleAll(keys) {
    const all = keys.length && keys.every(k => SEL.has(k));
    keys.forEach(k => { if (all) SEL.delete(k); else SEL.set(k, true); });
    $('selst').textContent = ''; paintSel();
  }
  function selSurah() { const s = DATA[cur]; if (!s) return; toggleAll(s.ar.map((_, i) => sKey.v(cur, i + 1))); }
  function selAdk() { toggleAll((ADK[per] || []).map((_, k) => sKey.a(per, k))); }

  /* ---------- متن ---------- */
  async function buildText() {
    const vk = [], ak = [];
    SEL.forEach((_, k) => { const p = k.split(':'); (p[0] === 'v' ? vk : ak).push(p); });
    vk.sort((a, b) => (+a[1] - +b[1]) || (+a[2] - +b[2]));
    ak.sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0) || (+a[2] - +b[2]));
    const need = [...new Set(vk.map(p => +p[1]))].filter(x => !DATA[x]);
    if (need.length) await Promise.all(need.map(x => loadS(x)));
    const out = [];
    let lastS = 0;
    vk.forEach(p => {
      const s = +p[1], n = +p[2], d = DATA[s], i = n - 1;
      if (!d) return;
      if (s !== lastS) { if (out.length) out.push(''); out.push('📖 سورهٔ ' + META[s - 1].name + ' (' + fa(s) + ')'); lastS = s; }
      if (SENDM !== 'tr') out.push('﴿' + fa(n) + '﴾ ' + (d.ar[i] || ''));
      if (SENDM !== 'ar') {
        if (mode !== 'tj') out.push('ترجمهٔ دکتر خرمدل: ' + (d.kh[i] || ''));
        if (mode !== 'kh') out.push('ترجمهٔ دکتر تاجی: ' + (d.tj[i] || ''));
      }
      if (SENDNOTE && d.kn && d.kn[i]) out.push('پاورقی: ' + d.kn[i]);
    });
    let lastP = '';
    ak.forEach(p => {
      const it = (ADK[p[1]] || [])[+p[2]];
      if (!it) return;
      if (p[1] !== lastP) { if (out.length) out.push(''); out.push('🕌 ' + (p[1] === 'm' ? 'اذکار صبح' : 'اذکار عصر')); lastP = p[1]; }
      out.push('• ' + it.t + (it.n > 1 ? ' (' + fa(it.n) + ' بار)' : ''));
      out.push(it.ar);
      out.push('ترجمهٔ فارسی: ' + it.fa);
      if (it.src) out.push(it.src);
    });
    if (out.length) out.push('', '────────────────', 'تهیه‌شده توسط نرم‌افزار اوقات شرعی');
    return out.join('\n');
  }
  async function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  /* تکه‌کردن متن بلند در مرز خط‌ها */
  function txtChunks(t, max) {
    const out = []; let cur = '';
    t.split('\n').forEach(line => {
      if (cur && (cur + '\n' + line).length > max) { out.push(cur); cur = line; }
      else cur = cur ? cur + '\n' + line : line;
    });
    if (cur) out.push(cur);
    return out;
  }
  async function sendText(txt, how) {
    TXT.parts = txt.length > TXT_MAX ? txtChunks(txt, TXT_MAX) : [txt];
    TXT.i = 0; TXT.how = how;
    await txtNext();
  }
  /* ارسال بخش بعدی (برای متن‌های بلند، هر بخش با یک تأیید جداگانه) */
  async function txtNext() {
    const msg = $('selst'), nx = $('selnext'), n = TXT.parts.length;
    if (!n || TXT.i >= n) { nx.hidden = true; paintSel(); return; }
    const p = TXT.parts[TXT.i], how = TXT.how;
    let copied = false;
    try {
      if (how === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(p), '_blank');
      else if (how === 'share' && navigator.share) await navigator.share({ title: 'قرآن و اذکار', text: p });
      else { await copyText(p); copied = true; }
      TXT.i++;
    } catch (e) {
      if (e && e.name === 'AbortError') { msg.textContent = ''; paintSel(); return; }
      try { await copyText(p); copied = true; TXT.i++; }
      catch (x) { msg.textContent = 'ارسال انجام نشد؛ دوباره تلاش کنید.'; paintSel(); return; }
    }
    if (n > 1) {
      msg.textContent = '✅ بخش ' + fa(TXT.i) + ' از ' + fa(n) + (copied ? ' کپی شد.' : ' ارسال شد.');
      if (TXT.i < n) { nx.hidden = false; nx.textContent = '📤 ارسال بخش ' + fa(TXT.i + 1) + ' از ' + fa(n); }
      else nx.hidden = true;
    } else {
      msg.textContent = copied ? '✅ متن کپی شد.' : '';
      nx.hidden = true;
    }
    paintSel();
  }
  async function sendSel(how) {
    if (!SEL.size) return;
    $('selst').textContent = 'در حال آماده‌سازی…';
    let txt;
    try { txt = await buildText(); } catch (e) { $('selst').textContent = 'آماده‌سازی انجام نشد.'; return; }
    if (!txt) { $('selst').textContent = 'موردی برای ارسال نیست.'; return; }
    await sendText(txt, how);
  }

  /* ---------- تصویر موارد انتخاب‌شده (صفحه‌بندی خودکار بر اساس ارتفاع) ---------- */
  async function qiItems() {
    const keys = [...SEL.keys()];
    const vk = [], ak = [];
    keys.forEach(k => { const p = k.split(':'); (p[0] === 'v' ? vk : ak).push(p); });
    vk.sort((a, b) => (+a[1] - +b[1]) || (+a[2] - +b[2]));
    ak.sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0) || (+a[2] - +b[2]));
    const need = [...new Set(vk.map(p => +p[1]))].filter(x => !DATA[x]);
    if (need.length) await Promise.all(need.map(x => loadS(x)));
    const trOf = (d, i, label) => {
      const L = [];
      if (QI.trMode !== 'tj') L.push({ label: 'ترجمهٔ دکتر خرمدل: ', text: d.kh[i] || '' });
      if (QI.trMode !== 'kh') L.push({ label: 'ترجمهٔ دکتر تاجی: ', text: d.tj[i] || '' });
      return L;
    };
    const out = [];
    vk.forEach(p => {
      const s = +p[1], n = +p[2], d = DATA[s];
      if (!d) return;
      out.push({ kind: 'v', head: 'سورهٔ ' + META[s - 1].name + ' · آیهٔ ' + fa(n), ar: (d.ar[n - 1] || '') + ' ﴾' + fa(n) + '﴿', tr: trOf(d, n - 1, 'ترجمهٔ ') });
    });
    ak.forEach(p => {
      const it = (ADK[p[1]] || [])[+p[2]];
      if (!it) return;
      out.push({ kind: 'a', head: it.t + (it.n > 1 ? ' · ' + fa(it.n) + ' بار' : ''), ar: it.ar, tr: [{ label: 'ترجمهٔ فارسی: ', text: it.fa }] });
    });
    return out;
  }
  async function qiFonts() {
    if (!document.fonts || !document.fonts.load) return;
    await Promise.all([qiFA(), qiFT()].map(f => document.fonts.load(f).catch(() => null)));
  }
  function qiTpl() { return QI_TPL.find(t => t.id === QI.tpl) || QI_TPL[0]; }
  function qiFA() { return (58 * QI_SZ[QI.size]) + 'px "UthmanTaha","Amiri","Noto Naskh Arabic",serif'; }
  /* فونت ترجمه مستقل از فونت عربی است (عربی همیشه UthmanTaha)؛ اندازه و فاصلهٔ خطوط ترجمه با فونت انتخابی تنظیم می‌شود */
  const QI_TR_PX = 38;
  function qiTFLH() { const f = TF.find(x => x[0] === QI.font) || TF[0]; return Math.max(1.8, f[2] * 0.9); }
  function qiFT() { return (QI_TR_PX * QI_SZ[QI.size]) + 'px "' + QI.font + '",Tahoma,sans-serif'; }
  function qiLH() { return { ar: 58 * QI_SZ[QI.size] * 1.95, tr: QI_TR_PX * QI_SZ[QI.size] * qiTFLH(), head: 26 * QI_SZ[QI.size] * 1.6 }; }
  function qiWrap(c, text, font, maxW) {
    c.font = font;
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const sp = c.measureText(' ').width, lines = [];
    let cur = [], w = 0;
    words.forEach(x => {
      const ww = c.measureText(x).width;
      if (cur.length && w + sp + ww > maxW) { lines.push(cur); cur = [x]; w = ww; }
      else { w = cur.length ? w + sp + ww : ww; cur.push(x); }
    });
    if (cur.length) lines.push(cur);
    return lines;
  }
  function qiLayout(c, b, cw) {
    const lh = qiLH();
    const arL = QI.ar && b.ar ? qiWrap(c, b.ar, qiFA(), cw) : [];
    const trB = QI.tr ? b.tr.map(t => ({ font: qiFT(), lines: qiWrap(c, t.label + t.text, qiFT(), cw) })) : [];
    const headH = QI.num && b.head ? lh.head + 10 : 0;
    let h = headH + arL.length * lh.ar;
    trB.forEach(t => { h += t.lines.length * lh.tr + 10; });
    return { h: h + 14, headH, arL, trB, b, lh };
  }
  /* خط راست‌چین؛ با justify جاست‌فای (به‌جز خط آخر) */
  function qiDrawLine(c, words, font, color, xR, y, maxW, justify) {
    c.font = font; c.fillStyle = color; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
    const ws = words.map(w => c.measureText(w).width), sum = ws.reduce((a, b) => a + b, 0);
    const sp = c.measureText(' ').width;
    const gap = justify && words.length > 1 ? Math.max(sp, (maxW - sum) / (words.length - 1)) : sp;
    let x = xR;
    words.forEach((w, i) => { c.fillText(w, x, y); x -= ws[i] + gap; });
  }
  function qiPaintBlock(c, L, x, y, cw, T) {
    const lh = L.lh;
    let yy = y;
    if (L.headH) {
      c.font = (26 * QI_SZ[QI.size]) + 'px "B Titr","Vazirmatn",sans-serif'; c.fillStyle = T.frame; c.textAlign = 'right';
      c.fillText(L.b.head, x + cw, yy + lh.head * 0.8); yy += L.headH;
    }
    L.arL.forEach((ln, i) => { qiDrawLine(c, ln, qiFA(), T.ar, x + cw, yy + lh.ar * 0.78, cw, i < L.arL.length - 1); yy += lh.ar; });
    L.trB.forEach(t => {
      t.lines.forEach((ln, i) => { qiDrawLine(c, ln, t.font, T.tr, x + cw, yy + lh.tr * 0.72, cw, i < t.lines.length - 1); yy += lh.tr; });
      yy += 10;
    });
  }
  /* آرم مسجد (همان آرم تنظیمات عکس/PDF) زیر هر تصویر ارسالی */
  const QI_LOGO_H = 120, QI_LOGO_SPACE = 150;
  let QI_LOGO = { src: '', img: null };
  async function qiLogo() {
    let src = null; try { src = window.owqatLogo ? window.owqatLogo() : null; } catch (e) {}
    if (!src) return null;
    if (QI_LOGO.src === src) return QI_LOGO.img;
    const img = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
    QI_LOGO = { src, img }; return img;
  }
  function qiDrawLogo(c, logo, paperY, paperH) {
    const ar = (logo.naturalWidth / logo.naturalHeight) || 1;
    const h = Math.min(QI_LOGO_H, 320 / ar), w = h * ar;
    c.drawImage(logo, QI_W / 2 - w / 2, paperY + paperH - 22 - 16 - h, w, h);
  }
  function qiRenderPage(pg, idx, total, logo) {
    const T = qiTpl(), cw = QI_W - 2 * QI_PAD - 2 * QI_PI;
    const acc = pg.reduce((a, L) => a + L.h, 0);
    const paperY = 56, contentY = paperY + 100;
    const paperH = 100 + acc + (pg.length - 1) * QI_GAP + 60 + (logo ? QI_LOGO_SPACE : 0);
    const H = paperY + paperH + 56;
    const cv = document.createElement('canvas');
    cv.width = QI_W * QI_S; cv.height = Math.ceil(H * QI_S);
    const c = cv.getContext('2d');
    c.setTransform(QI_S, 0, 0, QI_S, 0, 0);
    c.fillStyle = T.bg; c.fillRect(0, 0, QI_W, H);
    c.strokeStyle = T.frame; c.lineWidth = 4; c.strokeRect(14, 14, QI_W - 28, H - 28);
    c.lineWidth = 1.5; c.strokeRect(24, 24, QI_W - 48, H - 48);
    c.fillStyle = T.paper; c.fillRect(QI_PAD, paperY, QI_W - 2 * QI_PAD, paperH);
    c.strokeStyle = T.frame; c.lineWidth = 2; c.strokeRect(QI_PAD, paperY, QI_W - 2 * QI_PAD, paperH);
    const kinds = new Set(pg.map(L => L.b.kind));
    const title = kinds.size > 1 ? 'قرآن و اذکار' : kinds.has('v') ? 'قرآن کریم' : 'اذکار صبح و عصر';
    c.font = '44px "B Titr","Vazirmatn",sans-serif'; c.fillStyle = T.ar; c.textAlign = 'center';
    c.fillText(title, QI_W / 2, paperY + 62);
    let y = contentY;
    pg.forEach((L, i) => {
      qiPaintBlock(c, L, QI_PAD + QI_PI, y, cw, T);
      y += L.h;
      if (i < pg.length - 1) { c.strokeStyle = T.frame; c.globalAlpha = .45; c.lineWidth = 1; c.beginPath(); c.moveTo(QI_PAD + QI_PI, y + QI_GAP / 2 - 6); c.lineTo(QI_W - QI_PAD - QI_PI, y + QI_GAP / 2 - 6); c.stroke(); c.globalAlpha = 1; }
      y += QI_GAP;
    });
    c.save(); c.strokeStyle = T.mut; c.globalAlpha = .55; c.lineWidth = 1; c.beginPath(); c.moveTo(QI_PAD + QI_PI, paperY + paperH - 52); c.lineTo(QI_W - QI_PAD - QI_PI, paperY + paperH - 52); c.stroke(); c.restore();
    c.font = '22px "B Nazanin","Vazirmatn",sans-serif'; c.fillStyle = T.mut; c.textAlign = 'center';
    if (logo) qiDrawLogo(c, logo, paperY, paperH);
    c.fillText('تهیه‌شده توسط نرم‌افزار اوقات شرعی' + (total > 1 ? '  ·  صفحهٔ ' + fa(idx + 1) + ' از ' + fa(total) : ''), QI_W / 2, paperY + paperH - 22);
    return cv;
  }
  async function qiBuildPages(items) {
    const m = document.createElement('canvas').getContext('2d');
    const cw = QI_W - 2 * QI_PAD - 2 * QI_PI;
    const laid = items.map(b => qiLayout(m, b, cw));
    const logo = await qiLogo();
    const maxH = QI_MAX - (logo ? QI_LOGO_SPACE : 0);
    const groups = [];
    let cur = [], acc = 0;
    laid.forEach((L, i) => { if (cur.length && acc + L.h > maxH) { groups.push(cur); cur = []; acc = 0; } cur.push(i); acc += L.h; });
    if (cur.length) groups.push(cur);
    return groups.map((g, gi) => qiRenderPage(g.map(i => laid[i]), gi, groups.length, logo));
  }
  function qiSetSt(t) { $('imgst').textContent = t; }
  function qiBlob(cv) { return new Promise(res => cv.toBlob(b => res(b), 'image/png')); }
  function qiShowPage(i) {
    const n = QI.pages.length;
    QI.cur = Math.max(0, Math.min(i, n - 1));
    const pv = $('imgprev'); pv.innerHTML = '';
    if (QI.pages[QI.cur]) pv.appendChild(QI.pages[QI.cur]);
    $('imgpager').hidden = n <= 1;
    $('imgpg').textContent = n > 1 ? fa(QI.cur + 1) + ' / ' + fa(n) : '';
    const to = Math.min(n, QI.cur + QI_BATCH);
    $('imgsend').textContent = '📤 ارسال ' + (to - QI.cur > 1 ? fa(QI.cur + 1) + ' تا ' + fa(to) : 'این صفحه');
    $('imgdl').textContent = '💾 ذخیره ' + (to - QI.cur > 1 ? fa(QI.cur + 1) + ' تا ' + fa(to) : 'این صفحه');
    qiSetSt(n > 1 ? 'صفحهٔ ' + fa(QI.cur + 1) + ' از ' + fa(n) : '');
    qiWarm();
  }
  function qiWarm() {
    const map = QI.blobs, from = QI.cur, to = Math.min(QI.pages.length, from + QI_BATCH);
    for (let i = from; i < to; i++) {
      if (map[i]) continue;
      const pg = QI.pages[i];
      qiBlob(pg).then(b => { if (QI.blobs === map && QI.pages[i] === pg) map[i] = b; });
    }
  }
  async function qiUpdate() {
    const tok = ++QI.tok;
    const items = await qiItems();
    if (tok !== QI.tok) return;
    if (!items.length) { QI.pages = []; QI.blobs = {}; $('imgprev').innerHTML = ''; $('imgpager').hidden = true; qiSetSt('موردی برای نمایش نیست.'); return; }
    await qiFonts();
    const pages = await qiBuildPages(items);
    if (tok !== QI.tok) return;
    QI.pages = pages; QI.blobs = {};
    qiShowPage(QI.cur);
  }
  function qiSchedule() { clearTimeout(QI.timer); QI.timer = setTimeout(qiUpdate, 160); }
  async function qiShare(how) {
    const n = QI.pages.length; if (!n) return;
    const from = QI.cur, to = Math.min(n, from + QI_BATCH);
    qiSetSt('در حال آماده‌سازی تصویر با کیفیت بالا…');
    try {
      const files = [];
      for (let i = from; i < to; i++) {
        let b = QI.blobs[i];
        if (!b) { b = await qiBlob(QI.pages[i]); QI.blobs[i] = b; }
        files.push(new File([b], 'quran-' + (i + 1) + '.png', { type: 'image/png' }));
      }
      if (how === 'share' && navigator.share && navigator.canShare && navigator.canShare({ files })) {
        try { await navigator.share({ files, title: 'قرآن و اذکار' }); qiSetSt(''); return; }
        catch (e) { if (e && e.name === 'AbortError') { qiSetSt(''); return; } }
      }
      files.forEach(f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); });
      qiSetSt('✅ ' + fa(files.length) + ' تصویر ذخیره شد.');
    } catch (e) { qiSetSt('ساخت تصویر انجام نشد؛ دوباره تلاش کنید.'); }
  }
  function openImg() {
    if (!SEL.size) return;
    QI.keys = null; QI.cur = 0; QI.blobs = {};
    $('imgsrc').textContent = 'منبع: موارد انتخاب‌شده';
    QI.font = tfont;
    $('imgfont').innerHTML = TF.map(x => '<option value="' + x[0] + '">' + x[1] + '</option>').join('');
    $('imgfont').value = QI.font;
    $('imgtpl').innerHTML = QI_TPL.map(t => '<button type="button" class="qi-t' + (t.id === QI.tpl ? ' on' : '') + '" data-qit="' + t.id + '" style="background:' + t.bg + ';color:#fff"><span style="background:' + t.paper + ';border-color:' + t.frame + '"></span>' + t.name + '</button>').join('');
    $('imgtrmode').value = QI.trMode; $('imgsize').value = QI.size;
    $('imgar').checked = QI.ar; $('imgtr').checked = QI.tr; $('imgnum').checked = QI.num;
    $('imgov').hidden = false;
    qiUpdate();
  }
  function closeImg() { $('imgov').hidden = true; QI.tok++; }
  $('imgov').addEventListener('click', e => {
    const t = e.target;
    if (t === $('imgov') || (t.closest && t.closest('[data-qi="close"]'))) { closeImg(); return; }
    let b;
    if ((b = t.closest && t.closest('[data-qit]'))) {
      QI.tpl = b.dataset.qit;
      $('imgtpl').querySelectorAll('[data-qit]').forEach(x => x.classList.toggle('on', x.dataset.qit === QI.tpl));
      qiSchedule(); return;
    }
    if (t.closest && t.closest('[data-qi="share"]')) { qiShare('share'); return; }
    if (t.closest && t.closest('[data-qi="dl"]')) { qiShare('dl'); return; }
    if (t.closest && t.closest('[data-qi="prev"]')) { if (QI.cur > 0) qiShowPage(QI.cur - 1); return; }
    if (t.closest && t.closest('[data-qi="next"]')) { if (QI.cur < QI.pages.length - 1) qiShowPage(QI.cur + 1); return; }
  });
  $('imgov').addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'qr-imgar') QI.ar = e.target.checked;
    else if (id === 'qr-imgtr') QI.tr = e.target.checked;
    else if (id === 'qr-imgnum') QI.num = e.target.checked;
    else if (id === 'qr-imgtrmode') QI.trMode = e.target.value;
    else if (id === 'qr-imgsize') QI.size = e.target.value;
    else if (id === 'qr-imgfont') QI.font = e.target.value;
    else return;
    qiSchedule();
  });

  /* ---------- مصحف صفحه به صفحه (متن از خود برنامه؛ صفحه‌بندی از quran/pages.js) ---------- */
  const MP_N = 604;
  const MP = { cur: 1, cache: new Map(), tok: 0 };
  const mpClamp = n => { n = parseInt(n, 10); if (!(n >= 1)) n = 1; return Math.min(MP_N, n); };
  const mpSurah = s => 'سورهٔ ' + META[s - 1].name;
  const mpWords = t => String(t || '').split(/\s+/).filter(Boolean);
  /* آیه‌های صفحهٔ p به ترتیب، از [سوره، آیه] آغاز تا [سوره، آیه] پایان */
  function mpRange(p) {
    const a = window.QR_PAGES[p - 1], b = window.QR_PAGE_END[p - 1], out = [];
    for (let s = a[0]; s <= b[0]; s++) {
      const from = s === a[0] ? a[1] : 1, to = s === b[0] ? b[1] : META[s - 1].ayat;
      for (let n = from; n <= to; n++) out.push([s, n]);
    }
    return out;
  }
  /* رندر صفحهٔ مصحف: متن پیوسته و جاست‌فای، شماره‌آیه، عنوان و بسم‌الله سوره، کادر با ارتفاع دقیق */
  const MP_BISM = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
  function mpWrap(c, words, font, maxW) {
    c.font = font;
    const sp = c.measureText(' ').width, lines = [];
    let cur = [], w = 0;
    words.forEach(x => {
      const ww = c.measureText(x).width;
      if (cur.length && w + sp + ww > maxW) { lines.push(cur); cur = [x]; w = ww; }
      else { w = cur.length ? w + sp + ww : ww; cur.push(x); }
    });
    if (cur.length) lines.push(cur);
    return lines;
  }
  /* ---------- مصحف: ترجمه (خرمدل / تاجی) و اندازهٔ آن ---------- */
  const MP_TRMODES = ['none', 'kh', 'tj', 'both'];
  MP.tr = st.get('mptr', 'kh'); if (!MP_TRMODES.includes(MP.tr)) MP.tr = 'kh';
  MP.trFs = Math.min(3, Math.max(0.9, parseFloat(st.get('mptrfs', '1.15')) || 1.15));
  function mpSetTrFs() { qRoot.style.setProperty('--mptr', MP.trFs.toFixed(2)); st.set('mptrfs', MP.trFs.toFixed(2)); }
  mpSetTrFs();
  /* موارد ترجمهٔ صفحه: عنوان سوره در شروع هر سوره، و برای هر آیه خطِ هر مترجم انتخاب‌شده */
  function mpTrItems(p) {
    const out = []; let lastS = 0;
    mpRange(p).forEach(([s, n]) => {
      const d = DATA[s]; if (!d) return;
      if (s !== lastS) { out.push({ band: true, text: mpSurah(s) + ' · ' + qrKind(s) }); lastS = s; }
      if (MP.tr === 'kh' || MP.tr === 'both') out.push({ n, lab: 'خرمدل', text: d.kh[n - 1] || '' });
      if (MP.tr === 'tj' || MP.tr === 'both') out.push({ n, lab: 'تاجی', text: d.tj[n - 1] || '' });
    });
    return out;
  }
  /* رندر صفحهٔ مصحف (تصویر): متن عربی کاملاً جاست‌فای؛ withTr یعنی ترجمه زیر متن هم کشیده شود */
  async function mpRender(p, withTr, forShare) {
    const logo = forShare ? await qiLogo() : null;
    const useTr = !!withTr && MP.tr !== 'none';
    const key = [p, useTr ? MP.tr : '-', tfont, QI.size, QI.tpl, logo ? QI_LOGO.src.length : '-'].join('|');
    if (MP.cache.has(key)) return MP.cache.get(key);
    const list = mpRange(p);
    const need = [...new Set(list.map(x => x[0]))].filter(x => !DATA[x]);
    if (need.length) await Promise.all(need.map(x => loadS(x)));
    await qiFonts();
    const trPx = 34 * QI_SZ[QI.size], trF = trPx + 'px "' + tfont + '",Tahoma,sans-serif';
    if (useTr) { try { await document.fonts.load(trF); } catch (e) {} }
    const T = qiTpl(), sz = QI_SZ[QI.size];
    const arF = qiFA(), lh = qiLH().ar, trLH = trPx * qiTFLH();
    const cw = QI_W - 2 * QI_PAD - 2 * QI_PI;
    const x1 = QI_W - QI_PAD - QI_PI;
    const m = document.createElement('canvas').getContext('2d');
    /* ردیف‌ها: عنوان سوره، بسم‌الله، متن عربی (پیوسته) */
    const rows = []; let para = [];
    const flush = () => { if (para.length) { rows.push({ t: 'p', words: para }); para = []; } };
    list.forEach(([s, n]) => {
      if (n === 1) {
        flush();
        rows.push({ t: 'band', text: mpSurah(s) + ' · ' + qrKind(s) });
        if (s !== 1 && s !== 9) rows.push({ t: 'bism' });
      }
      mpWords(DATA[s].ar[n - 1]).forEach(w => para.push(w));
      para.push('﴾' + fa(n) + '﴿'); /* ترتیب منطقی برای کشیدن روی کانواس (چپ به راست) */
    });
    flush();
    /* ترجمه زیر صفحه */
    if (useTr) {
      rows.push({ t: 'sep' });
      mpTrItems(p).forEach(t => {
        if (t.band) { rows.push({ t: 'trband', text: t.text }); return; }
        const words = ['﴾' + fa(t.n) + '﴿', ...mpWords(t.lab + ': ' + t.text)];
        rows.push({ t: 'tr', lines: mpWrap(m, words, trF, cw) });
      });
    }
    const BAND_H = 74 * sz, BISM_H = 96 * sz, TRBAND_H = 56 * sz, SEP_H = 26 * sz;
    let h = 0;
    rows.forEach(r => {
      if (r.t === 'p') { r.lines = mpWrap(m, r.words, arF, cw); r.h = r.lines.length * lh; }
      else if (r.t === 'tr') r.h = r.lines.length * trLH + 12 * sz;
      else if (r.t === 'sep') r.h = SEP_H;
      else if (r.t === 'trband') r.h = TRBAND_H;
      else r.h = r.t === 'band' ? BAND_H : BISM_H;
      h += r.h;
    });
    const paperY = 56, contentY = paperY + 132;
    const paperH = 132 + h + 70 + (logo ? QI_LOGO_SPACE : 0);
    const H = paperY + paperH + 56;
    const cv = document.createElement('canvas');
    cv.width = QI_W * QI_S; cv.height = Math.ceil(H * QI_S);
    const c = cv.getContext('2d');
    c.setTransform(QI_S, 0, 0, QI_S, 0, 0);
    c.fillStyle = T.bg; c.fillRect(0, 0, QI_W, H);
    c.strokeStyle = T.frame; c.lineWidth = 4; c.strokeRect(14, 14, QI_W - 28, H - 28);
    c.lineWidth = 1.5; c.strokeRect(24, 24, QI_W - 48, H - 48);
    c.fillStyle = T.paper; c.fillRect(QI_PAD, paperY, QI_W - 2 * QI_PAD, paperH);
    c.strokeStyle = T.frame; c.lineWidth = 2; c.strokeRect(QI_PAD, paperY, QI_W - 2 * QI_PAD, paperH);
    const hdrS = window.QR_PAGES[p - 1][0];
    c.font = ((pageSurahs(p).length > 1 ? 24 : 30) * sz) + 'px "Vazirmatn","Tahoma",sans-serif'; c.fillStyle = T.ar; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText(pageSurahs(p).map(n => 'سورهٔ ' + fa(n) + ' · ' + META[n - 1].name + ' · ' + qrKind(n)).join('  ‖  ') + ' · صفحهٔ ' + fa(p), QI_W / 2, paperY + 62);
    c.globalAlpha = .45; c.fillStyle = T.frame; c.fillRect(QI_PAD + QI_PI, paperY + 80, cw, Math.max(1, 1.2 * sz)); c.globalAlpha = 1;
    let y = contentY;
    rows.forEach(r => {
      if (r.t === 'band') {
        c.globalAlpha = .16; c.fillStyle = T.frame; c.fillRect(QI_PAD + QI_PI, y + 8 * sz, cw, BAND_H - 16 * sz); c.globalAlpha = 1;
        c.font = (30 * sz) + 'px "B Titr","Vazirmatn",sans-serif'; c.fillStyle = T.ar; c.textAlign = 'center';
        c.fillText(r.text, QI_W / 2, y + BAND_H * 0.64);
      } else if (r.t === 'bism') {
        c.font = (50 * sz) + 'px "UthmanTaha","Amiri","Noto Naskh Arabic",serif'; c.fillStyle = T.ar; c.textAlign = 'center';
        c.fillText(MP_BISM, QI_W / 2, y + BISM_H * 0.7);
      } else if (r.t === 'p') {
        r.lines.forEach((ln, i) => qiDrawLine(c, ln, arF, T.ar, x1, y + lh * 0.78 + i * lh, cw, true));
      } else if (r.t === 'sep') {
        c.globalAlpha = .6; c.strokeStyle = T.frame; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(QI_PAD + QI_PI, y + SEP_H / 2); c.lineTo(QI_W - QI_PAD - QI_PI, y + SEP_H / 2); c.stroke();
        c.globalAlpha = 1;
      } else if (r.t === 'trband') {
        c.font = (26 * sz) + 'px "B Titr","Vazirmatn",sans-serif'; c.fillStyle = T.frame; c.textAlign = 'center';
        c.fillText(r.text, QI_W / 2, y + TRBAND_H * 0.7);
      } else if (r.t === 'tr') {
        r.lines.forEach((ln, i) => qiDrawLine(c, ln, trF, T.tr, x1, y + trLH * 0.72 + i * trLH, cw, true));
      }
      y += r.h;
    });
    c.save(); c.strokeStyle = T.mut; c.globalAlpha = .55; c.lineWidth = 1; c.beginPath(); c.moveTo(QI_PAD + QI_PI, paperY + paperH - 52); c.lineTo(QI_W - QI_PAD - QI_PI, paperY + paperH - 52); c.stroke(); c.restore();
    c.font = '22px "B Nazanin","Vazirmatn",sans-serif'; c.fillStyle = T.mut; c.textAlign = 'center';
    if (logo) qiDrawLogo(c, logo, paperY, paperH);
    c.fillText('تهیه‌شده توسط نرم‌افزار اوقات شرعی  ·  صفحهٔ ' + fa(p) + ' از ' + fa(MP_N), QI_W / 2, paperY + paperH - 22);
    MP.cache.set(key, cv);
    if (MP.cache.size > 16) MP.cache.delete(MP.cache.keys().next().value);
    return cv;
  }
  async function mpShow(n, track) {
    if (!Array.isArray(window.QR_PAGES) || !window.QR_PAGE_END) return;
    MP.cur = mpClamp(n); st.set('mpage', MP.cur);
    const p = MP.cur, tok = ++MP.tok;
    $('mpn').value = p; $('mpof').textContent = 'از ' + fa(MP_N);
    $('mpfrom').value = p; $('mpto').value = Math.min(MP_N, p + QI_BATCH - 1);
    const r = window.QR_PAGES[p - 1], e = window.QR_PAGE_END[p - 1];
    { const mar = $('mp-ar'); if (mar) { const ns = pageSurahs(p); mar.textContent = 'سُورَةُ ' + ns.map(n => META[n - 1].name + ' · ' + qrKind(n)).join(' ‖ ') + ' · صَفْحَةُ ' + fa(p); } }
    $('mpinfo').textContent = r[0] === e[0]
      ? mpSurah(r[0]) + ' (' + qrKind(r[0]) + ') · آیه ' + fa(r[1]) + ' تا ' + fa(e[1])
      : mpSurah(r[0]) + ' (' + qrKind(r[0]) + ') آیهٔ ' + fa(r[1]) + ' تا ' + mpSurah(e[0]) + ' (' + qrKind(e[0]) + ') آیهٔ ' + fa(e[1]);
    $('mptr').value = MP.tr;
    if (track !== false) st.set('mplast', JSON.stringify({ p, ts: Date.now() }));
    const cv = await mpRender(p, false);
    if (tok !== MP.tok) return;
    const box = $('mpimg'); box.innerHTML = ''; box.appendChild(cv);
    mpPaintAyahs();
    mpPaintProgress();
    mpPaintFav();
  }
  /* JPEG با کیفیت بالا برای ارسال (همراه ترجمه، در صورت انتخاب) */
  async function mpJpeg(n) {
    const cv = await mpRender(n, true, true);
    return new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('blob'))), 'image/jpeg', 0.93));
  }
  /* ---------- جستجو در قرآن و ترجمه ---------- */
  const QS = { idx: null, busy: null, q: '', field: 'both', limit: 80 };
  const QS_GROUPS = ['یيى', 'کك', 'اأإآٱ', 'هة', 'وؤ', 'ئی'];
  const QS_DIA_RE = /[ً-ٰٟۖ-ۭـ‌‍‎‏]/g;
  const QS_DIA_OPT = '[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640\\u200C\\u200D]*';
  /* یکسان‌سازی برای جستجو: حذف اعراب و کشیده، یکسان‌کردن «ی/ي»، «ک/ك»، «ا/أ/إ/آ» و «ه/ة» */
  function qsNorm(s) {
    return String(s || '').replace(QS_DIA_RE, '')
      .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ی')
      .replace(/[.,،؛:!؟?«»"'()\[\]\-—–\/۔]+/g, ' ')
      .toLowerCase().replace(/\s+/g, ' ').trim();
  }
  /* «واژه‌ها» و «عبارت دقیق» بین گیومه */
  function qsParse(q) {
    const out = [];
    String(q || '').replace(/["«“]([^"»”]+)["»”]|(\S+)/g, (m, a, b) => { const t = qsNorm(a || b); if (t) out.push(t); return m; });
    return out;
  }
  /* الگوی هایلایت: هر حرف با همهٔ صورت‌های همانندش و اعراب اختیاری */
  function qsRe(terms) {
    if (!terms.length) return null;
    const rx = c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const cls = c => { const g = QS_GROUPS.find(x => x.includes(c)); return g ? '[' + g + ']' : rx(c); };
    const pats = terms.slice().sort((a, b) => b.length - a.length)
      .map(t => [...t].map(c => (c === ' ' ? '[\\s\\u200C]+' : cls(c) + QS_DIA_OPT)).join(''));
    return new RegExp('(?:' + pats.join('|') + ')', 'gi');
  }
  /* بار اول: همهٔ آیه‌ها بارگذاری و یک‌بار نرمال می‌شوند */
  async function qsEnsure() {
    if (QS.idx) return;
    if (!QS.busy) QS.busy = (async () => {
      for (let s = 1; s <= 114; s += 8) {
        const batch = [];
        for (let k = s; k < s + 8 && k <= 114; k++) batch.push(loadS(k));
        await Promise.all(batch);
        $('qsst').textContent = 'در حال آماده‌سازی جستجو… ' + fa(Math.min(114, s + 7)) + ' از ' + fa(114) + ' سوره';
      }
      const arr = [];
      for (let s = 1; s <= 114; s++) {
        const d = DATA[s];
        for (let i = 0; i < d.ar.length; i++) {
          arr.push({ s, n: i + 1, ar: qsNorm(d.ar[i]), kh: qsNorm(d.kh[i]), tj: qsNorm(d.tj[i]) });
        }
      }
      QS.idx = arr;
    })().finally(() => { QS.busy = null; });
    return QS.busy;
  }
  function qsCount(hay, t) {
    let c = 0, i = hay.indexOf(t);
    while (i !== -1) { c++; i = hay.indexOf(t, i + t.length); }
    return c;
  }
  /* همهٔ واژه‌ها (و عبارت‌ها) باید در آیه باشند؛ امتیاز بر اساس تعداد تکرار؛ ترتیب: امتیاز، سوره، آیه */
  function qsRun(q, field) {
    const terms = qsParse(q);
    if (!terms.length) return { terms, hits: [] };
    const hits = [];
    QS.idx.forEach(e => {
      const hay = field === 'ar' ? e.ar : field === 'all' ? e.ar + ' ‖ ' + e.kh + ' ‖ ' + e.tj : e.kh + ' ‖ ' + e.tj;
      let score = 0;
      for (const t of terms) { const c = qsCount(hay, t); if (!c) { score = -1; break; } score += c; }
      if (score > 0) hits.push({ e, score });
    });
    hits.sort((a, b) => b.score - a.score || a.e.s - b.e.s || a.e.n - b.e.n);
    return { terms, hits };
  }
  /* صفحه‌ای که آیهٔ (س، ۱) در آن است */
  function mpPageOf(s, n) {
    for (let p = 1; p <= MP_N; p++) {
      const a = window.QR_PAGES[p - 1], b = window.QR_PAGE_END[p - 1];
      const after = a[0] < s || (a[0] === s && a[1] <= n);
      const before = b[0] > s || (b[0] === s && b[1] >= n);
      if (after && before) return p;
    }
    return 0;
  }
  function qsPaint() {
    const { terms, hits } = qsRun(QS.q, QS.field);
    const re = qsRe(terms);
    const hl = t => { const s0 = esc(t); const s1 = re ? s0.replace(re, m => '<mark>' + m + '</mark>') : s0; return bdiWords(s1); };
    const shown = hits.slice(0, QS.limit);
    $('qsst').textContent = hits.length
      ? 'تعداد آیه‌های مرتبط: ' + fa(hits.length) + (hits.length > shown.length ? ' (نمایش ' + fa(shown.length) + ' مورد اول)' : '')
      : 'آیه‌ای با این واژه‌ها پیدا نشد.';
    $('qsres').innerHTML = shown.map(h => {
      const { s, n } = h.e, d = DATA[s], p = mpPageOf(s, n);
      const lines = [];
      if (QS.field === 'ar' || QS.field === 'all') lines.push('<div class="qs-ar">' + hl(d.ar[n - 1] || '') + '</div>');
      if (QS.field !== 'ar') lines.push('<div class="qs-t">خرمدل: ' + hl(d.kh[n - 1] || '') + '</div>');
      if (QS.field !== 'ar') lines.push('<div class="qs-t">تاجی: ' + hl(d.tj[n - 1] || '') + '</div>');
      return '<div class="qs-r" data-qsr="' + s + ':' + n + '"><span class="qs-h">' + esc(META[s - 1].name) + ' · آیهٔ ' + fa(n) + ' · صفحهٔ ' + fa(p) + '</span>' + lines.join('') + '</div>';
    }).join('') + (hits.length > shown.length ? '<div class="mp-more"><button type="button" class="chip" data-mp="qsmore">نمایش بیشتر</button></div>' : '');
  }
  async function qsGo() {
    QS.q = $('qsq').value; QS.field = $('qsf').value; QS.limit = 80;
    if (!qsParse(QS.q).length) { $('qsst').textContent = 'یک واژه یا عبارت بنویسید.'; $('qsres').innerHTML = ''; return; }
    $('qsst').textContent = 'در حال جستجو…';
    try { await qsEnsure(); } catch (e) { $('qsst').textContent = 'بارگذاری داده‌های قرآن انجام نشد؛ دوباره تلاش کنید.'; return; }
    qsPaint();
  }
  function qsOpen(s, n) {
    const p = mpPageOf(s, n);
    if (!p) return;
    show('mushaf');
    mpShow(p);
    $('mpimg').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  /* ---------- ستاره، یادداشت و نشانی مطالعه (ذخیره روی همین مرورگر) ---------- */
  function mpMetaAll() { try { return JSON.parse(st.get('ayahmeta', '{}')) || {}; } catch (e) { return {}; } }
  function mpMetaSave(meta) {
    Object.keys(meta).forEach(k => { const m = meta[k]; if (!m.star && !(m.note && m.note.trim())) delete meta[k]; });
    st.set('ayahmeta', JSON.stringify(meta));
  }
  function fmtDT(ts) {
    const d = new Date(ts);
    try { return d.toLocaleString('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return d.toLocaleString(); }
  }
  function mpToggleStar(key) {
    const meta = mpMetaAll(); const m = meta[key] || {};
    if (m.star) delete m.star; else m.star = Date.now();
    meta[key] = m; mpMetaSave(meta);
    mpRefresh();
  }
  function mpToggleNote(key) {
    const box = document.querySelector('.mp-note[data-nkey="' + key + '"]');
    if (!box) return;
    box.hidden = !box.hidden;
    if (!box.hidden) box.querySelector('textarea').focus();
  }
  function mpSaveNote(key, text) {
    const meta = mpMetaAll(); const m = meta[key] || {};
    text = String(text || '').trim();
    if (text) { if (m.note !== text) { m.note = text; m.noteAt = Date.now(); } }
    else { delete m.note; delete m.noteAt; }
    meta[key] = m; mpMetaSave(meta);
    mpRefresh();
  }
  /* ترجمهٔ زیر صفحهٔ مصحف (فقط ترجمه؛ ستاره و یادداشت در بخش قرآن است) */
  function mpTrOnlyHtml(p) {
    return mpTrItems(p).map(t => t.band
      ? '<div class="mptr-band">' + esc(t.text) + '</div>'
      : '<div class="mptr-a"><span class="mptr-n">﴿' + esc(fa(t.n)) + '﴾</span> <b class="mptr-l">' + t.lab + ':</b> ' + escQ(t.text) + '</div>').join('');
  }
  /* ابزار هر آیه در بخش قرآن: ستاره، یادداشت، و تاریخ/ساعت */
  function mpVerseTools(key) {
    const m = mpMetaAll()[key] || {};
    return '<div class="mp-vt"><span class="mp-ayb"><button type="button" class="chip' + (m.star ? ' on' : '') + '" data-mpstar="' + key + '">' + (m.star ? '⭐ ستاره‌دار' : '☆ ستاره') + '</button>'
      + '<button type="button" class="chip" data-mpnote="' + key + '">📝 یادداشت</button></span>'
      + (m.star ? '<div class="mp-when">⭐ ستاره‌دار از: ' + esc(fmtDT(m.star)) + '</div>' : '')
      + '<div class="mp-note" data-nkey="' + key + '"' + (m.note ? '' : ' hidden') + '><textarea class="mp-noteta" data-key="' + key + '" rows="2" placeholder="یادداشت این آیه…">' + esc(m.note || '') + '</textarea>'
      + (m.noteAt ? '<div class="mp-when">آخرین ویرایش یادداشت: ' + esc(fmtDT(m.noteAt)) + '</div>' : '') + '</div></div>';
  }
  /* بعد از هر تغییر، هر دو نما و فهرست ستاره‌ها به‌روز شوند */
  function mpRefresh() {
    mpPaintAyahs(); mpPaintFav();
    const rv = $('v-read');
    if (rv && rv.classList.contains('on')) drawR(true);
  }
  function mpPaintAyahs() {
    const tb = $('mptrbox');
    if (!tb) return;
    const scroll = tb.scrollTop;
    tb.innerHTML = mpTrOnlyHtml(MP.cur);
    tb.hidden = MP.tr === 'none';
    tb.scrollTop = scroll;
  }
  /* فهرست ستاره‌دارها و یادداشت‌ها، با تاریخ و ساعت */
  function mpPaintFav() {
    const meta = mpMetaAll();
    const items = Object.keys(meta).filter(k => meta[k].star || (meta[k].note && meta[k].note.trim()))
      .map(k => { const [s, n] = k.split(':').map(Number); return { k, s, n, m: meta[k] }; })
      .sort((a, b) => (b.m.star || b.m.noteAt || 0) - (a.m.star || a.m.noteAt || 0));
    const stars = items.filter(x => x.m.star).length;
    const html = !items.length ? '<div class="src">هنوز آیه‌ای ستاره‌دار یا یادداشت‌دار نشده است.</div>' : items.map(x => {
      const p = mpPageOf(x.s, x.n);
      return '<div class="mp-fi">'
        + '<div class="qs-h">' + esc(META[x.s - 1].name) + ' (' + qrKind(x.s) + ') · آیهٔ ' + esc(fa(x.n)) + ' · صفحهٔ ' + esc(fa(p)) + '</div>'
        + (x.m.star ? '<div class="mp-when">⭐ ستاره‌دار از: ' + esc(fmtDT(x.m.star)) + '</div>' : '')
        + (x.m.note ? '<div class="mp-fnote">📝 ' + esc(x.m.note) + (x.m.noteAt ? ' <span class="mp-when">(' + esc(fmtDT(x.m.noteAt)) + ')</span>' : '') + '</div>' : '')
        + '<span class="mp-ayb"><button type="button" class="chip" data-qsr="' + x.s + ':' + x.n + '">برو به صفحه</button>'
        + (x.m.star ? '<button type="button" class="chip" data-mpstar="' + x.k + '">حذف ستاره</button>' : '') + '</span></div>';
    }).join('');
    const count = items.length ? '(' + fa(stars) + ' ستاره · ' + fa(items.length) + ' مورد)' : '';
    document.querySelectorAll('[data-favlist]').forEach(box => {
      box.innerHTML = html;
      const cnt = box.parentElement && box.parentElement.querySelector('[data-favcount]');
      if (cnt) cnt.textContent = count;
    });
  }
  /* آخرین صفحهٔ مطالعه و زمان آن */
  function mpPaintProgress() {
    const el = $('prog'); if (!el) return;
    let last = null; try { last = JSON.parse(st.get('mplast', 'null')); } catch (e) {}
    if (!last || !last.p) { el.textContent = ''; return; }
    const d = new Date(last.ts);
    let date = '', time = '';
    try { date = d.toLocaleDateString('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' }); time = d.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { date = d.toLocaleDateString(); time = d.toLocaleTimeString(); }
    el.innerHTML = '<div class="mp-prog-row">' +
      '<div class="mp-box"><span>صفحه</span><b>' + fa(last.p) + '</b></div>' +
      '<div class="mp-box"><span>تاریخ</span><b>' + date + '</b></div>' +
      '<div class="mp-box"><span>ساعت</span><b>' + time + '</b></div>' +
      '</div>';
  }

  async function mpSend(from, to, how) {
    from = mpClamp(from); to = mpClamp(to);
    if (to < from) { const t = from; from = to; to = t; }
    if (to - from + 1 > QI_BATCH) to = from + QI_BATCH - 1;
    const msg = $('mpst');
    msg.textContent = 'در حال آماده‌سازی صفحه‌ها…';
    try {
      const files = [];
      for (let n = from; n <= to; n++) files.push(new File([await mpJpeg(n)], 'mushaf-' + String(n).padStart(3, '0') + '.jpg', { type: 'image/jpeg' }));
      const label = from === to ? 'صفحهٔ ' + fa(from) : 'صفحه‌های ' + fa(from) + ' تا ' + fa(to);
      if (how === 'share' && navigator.share && navigator.canShare && navigator.canShare({ files })) {
        try { await navigator.share({ files, title: 'مصحف — ' + label }); msg.textContent = ''; return; }
        catch (e) { if (e && e.name === 'AbortError') { msg.textContent = ''; return; } }
      }
      files.forEach(f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); });
      msg.textContent = '✅ ' + label + ' ذخیره شد.';
    } catch (e) { msg.textContent = 'ساخت تصویر صفحه انجام نشد؛ دوباره تلاش کنید.'; }
  }
  function mpAct(a) {
    if (a === 'prev') mpShow(MP.cur - 1);
    else if (a === 'next') mpShow(MP.cur + 1);
    else if (a === 'sendone') mpSend(MP.cur, MP.cur, 'share');
    else if (a === 'sendrange') mpSend($('mpfrom').value, $('mpto').value, 'share');
    else if (a === 'save') mpSend($('mpfrom').value, $('mpto').value, 'dl');
    else if (a === 'trm' || a === 'trp') { MP.trFs = Math.min(3, Math.max(0.9, +(MP.trFs + (a === 'trp' ? 0.1 : -0.1)).toFixed(2))); mpSetTrFs(); }
    else if (a === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
    else if (a === 'qs') qsGo();
    else if (a === 'qsmore') { QS.limit += 80; qsPaint(); }
  }

  /* ---------- نوار انتخاب ---------- */
  function selAct(a) {
    if (a === 'surah') selSurah();
    else if (a === 'adk') selAdk();
    else if (a === 'clear') { SEL.clear(); TXT.parts = []; TXT.i = 0; $('selnext').hidden = true; $('selst').textContent = ''; paintSel(); }
    else if (a === 'img') openImg();
    else if (a === 'next') txtNext();
    else if (a === 'share' || a === 'wa' || a === 'copy') sendSel(a);
  }
  $('selbar').addEventListener('click', e => {
    if (e.target.closest('.qs-tog')) { $('selbar').classList.toggle('qs-open'); return; }
    const nb = e.target.closest('[data-qsn]');
    if (nb) { SENDNOTE = nb.dataset.qsn === '1'; document.querySelectorAll('[data-qsn]').forEach(x => x.classList.toggle('on', x === nb)); return; }
    const m = e.target.closest('[data-qsm]');
    if (m) { SENDM = m.dataset.qsm; document.querySelectorAll('[data-qsm]').forEach(x => x.classList.toggle('on', x === m)); return; }
    const b = e.target.closest('[data-qsa]'); if (b) selAct(b.dataset.qsa);
  });
  qRoot.addEventListener('change', e => {
    if (e.target.matches && e.target.matches('.qr-tfont')) { tfont = e.target.value; st.set('tfont', tfont); applyTF(); return; }
    if (e.target.id === 'qr-mpn') { mpShow(e.target.value); return; }
    if (e.target.id === 'qr-mptr') { MP.tr = e.target.value; st.set('mptr', MP.tr); mpShow(MP.cur, false); return; }
    if (e.target.matches && e.target.matches('.mp-noteta')) { mpSaveNote(e.target.dataset.key, e.target.value); return; }
  });
  qRoot.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'qr-qsq') { e.preventDefault(); qsGo(); } });
  window.addEventListener('resize', () => { if (SEL.size) paintSel(); });

  /* رویدادها */
  qRoot.addEventListener('click', e => {
    const t = e.target;
    let b;
    if ((b = t.closest('[data-mpstar]'))) { mpToggleStar(b.dataset.mpstar); return; }
    if ((b = t.closest('[data-mpnote]'))) { mpToggleNote(b.dataset.mpnote); return; }
    if ((b = t.closest('[data-qsr]'))) { const [s, n] = b.dataset.qsr.split(':').map(Number); qsOpen(s, n); return; }
    if ((b = t.closest('[data-mp]'))) { mpAct(b.dataset.mp); return; }
    if ((b = t.closest('[data-qpk]'))) { togSel(b.dataset.qpk); return; }
    if ((b = t.closest('[data-fz]'))) { fzStep(b.dataset.fz, b.dataset.d); return; }
    if ((b = t.closest('[data-qsm]'))) { SENDM = b.dataset.qsm; document.querySelectorAll('[data-qsm]').forEach(x => x.classList.toggle('on', x === b)); return; }
    if ((b = t.closest('[data-qsa]'))) { selAct(b.dataset.qsa); return; }
    if ((b = t.closest('[data-qtab]'))) {
      if (b.dataset.qtab === 'adhkar') { show('adhkar'); drawD(); } else if (b.dataset.qtab === 'mushaf') { show('mushaf'); mpShow(MP.cur); } else { show('home'); drawHome(); }
      return;
    }
    if (t.closest('[data-qnight]')) { setNight(qRoot.dataset.night !== '1'); return; }
    if ((b = t.closest('[data-qgo="home"]'))) { show('home'); drawHome(); qRoot.scrollIntoView({ block: 'start' }); return; }
    if ((b = t.closest('[data-qpg]'))) { show('mushaf'); mpShow(+b.dataset.qpg); return; }
    if ((b = t.closest('[data-mpjump]'))) { show('mushaf'); mpShow(+b.dataset.mpjump); return; }
    if ((b = t.closest('[data-mpgoto]'))) { const pg = parseInt(document.getElementById('qr-mp-goin').value, 10); if (pg >= 1 && pg <= 604) { show('mushaf'); mpShow(pg); } return; }
    if ((b = t.closest('[data-vnav]'))) { vnav(b.dataset.vnav); return; }
    if ((b = t.closest('[data-vgo]'))) { vgo(); return; }
    if ((b = t.closest('[data-qs]'))) { openS(parseInt(b.dataset.qs, 10)); return; }
    if ((b = t.closest('[data-qf]'))) { filt = b.dataset.qf; drawHome(); return; }
    if ((b = t.closest('[data-qm]'))) { mode = b.dataset.qm; st.set('mode', mode); drawR(true); return; }
    if ((b = t.closest('[data-qtog]'))) { if (b.dataset.qtog === 'ar') showAr = !showAr; else showNote = !showNote; drawR(true); return; }
    if ((b = t.closest('[data-qfs]'))) { fsv = b.dataset.qfs === '+' ? Math.min(3, fsv + 0.2) : Math.max(1.2, fsv - 0.2); st.set('fs', fsv.toFixed(1)); setFs(); return; }
    if ((b = t.closest('[data-qnav]'))) { const nx = b.dataset.qnav === 'next' ? cur + 1 : cur - 1; if (nx >= 1 && nx <= 114) openS(nx); return; }
    if ((b = t.closest('.vn'))) { const n = parseInt(b.dataset.qv, 10); st.set('verse_' + cur, n); drawR(true); return; }
    if ((b = t.closest('[data-qper]'))) { per = b.dataset.qper; drawD(); return; }
    if ((b = t.closest('[data-qk]'))) {
      const k = parseInt(b.dataset.qk, 10), it = (ADK[per] || [])[k];
      if (!it) return;
      const cc = cnt[per];
      cc[k] = (cc[k] || 0) >= it.n ? 0 : (cc[k] || 0) + 1;
      drawD();
    }
  });
  $('q').addEventListener('input', drawHome);

  /* ورود از بیرون (منوی برنامه) */
  window.qrOpen = function () { setFs(); show('home'); drawHome(); qRoot.scrollIntoView({ block: 'start' }); };
  qRoot.querySelectorAll('.qr-tfont').forEach(sel => { sel.innerHTML = TF.map(x => '<option value="' + x[0] + '" style="font-family:\'' + x[0] + '\',serif">' + x[1] + '</option>').join(''); });
  applyTF();
  mpShow(st.get('mpage', '1'), false);
  setFs();
  drawHome();

})();

