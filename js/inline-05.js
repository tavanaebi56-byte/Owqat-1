
    const APP_VERSION = '6.1.2';
    const faDigits = '۰۱۲۳۴۵۶۷۸۹';
    function toFa(s) { return String(s).replace(/\d/g, d => faDigits[d]); }
    /* v6.0.5: نمایش ساعت — ۲۴ ساعته یا ۱۲ ساعته با «ص» (قبل از ظهر) و «ع» (بعد از ظهر) */
    function clockMode() { try { return localStorage.getItem('owqat_clock') === '24' ? '24' : '12'; } catch (e) { return '12'; } }
    function h24Of(k, v) {
      const p = String(v == null ? '' : v).replace(/[۰-۹]/g, x => '۰۱۲۳۴۵۶۷۸۹'.indexOf(x)).split(':').map(Number);
      let h = p[0]; if (!isFinite(h)) return null;
      if (h < 12 && (k === 'asr' || k === 'maghreb' || k === 'esha')) h += 12;
      return { h, m: p[1] || 0 };
    }
    function pTime(k, v) {
      const t = h24Of(k, v);
      if (!t) return toFa(v);
      const pad = n => String(n).padStart(2, '0');
      if (clockMode() === '24') return '<bdi dir="ltr">' + toFa(pad(t.h) + ':' + pad(t.m)) + '</bdi>';
      const lb = t.h < 12 ? 'ص' : 'ع';
      return '<bdi dir="ltr">' + toFa(pad(t.h % 12 || 12) + ':' + pad(t.m)) + '</bdi> <small class="pt-ap">' + lb + '</small>';
    }

    const MONTH_NAMES = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
    const GREG_MONTHS_FA = ['','ژانویه','فوریه','مارس','آوریل','مه','ژوئن','ژوئیه','اوت','سپتامبر','اکتبر','نوامبر','دسامبر'];
    const PRAYER_LABELS = [
      { key: 'sobh', name: 'اذان صبح' }, { key: 'toloo', name: 'طلوع آفتاب' },
      { key: 'zohr', name: 'اذان ظهر' }, { key: 'asr', name: 'اذان عصر' },
      { key: 'maghreb', name: 'اذان مغرب' }, { key: 'esha', name: 'اذان عشاء' }
    ];
    const PRAYER_SHORT = [
      { key: 'sobh', name: 'صبح' }, { key: 'toloo', name: 'طلوع' },
      { key: 'zohr', name: 'ظهر' }, { key: 'asr', name: 'عصر' },
      { key: 'maghreb', name: 'مغرب' }, { key: 'esha', name: 'عشاء' }
    ];

    const ICON = { sobh: '🌙', toloo: '🌅', zohr: '☀️', asr: '🌤️', maghreb: '<svg class="ico-svg" viewBox="0 0 32 32" width="1em" height="1em" aria-hidden="true"><path d="M1 16a15 15 0 0 1 30 0z" fill="#4a3a8c"/><path d="M1 16a15 15 0 0 0 30 0z" fill="#d9506b"/><path d="M9 16a7 7 0 0 1 14 0z" fill="#ffd166"/><g stroke="#ffd166" stroke-width="1.4" stroke-linecap="round"><path d="M16 5.5v2.2M7.6 9l1.5 1.5M24.4 9l-1.5 1.5M4.5 14.5h2M25.5 14.5h2"/></g><g stroke="#ffe3b0" stroke-width="1.1" stroke-linecap="round" opacity=".85"><path d="M9 19.5h14M11 22.5h10M13 25.2h6"/></g></svg>', esha: '<svg class="ico-svg" viewBox="0 0 32 32" width="1em" height="1em" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#14214f"/><path d="M19.5 7.2a9 9 0 1 0 0 17.6 7.2 7.2 0 1 1 0-17.6z" fill="#ffe08a"/><path d="M23.5 9.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" fill="#fff"/><circle cx="25.5" cy="20" r="1" fill="#fff"/><circle cx="21" cy="26" r=".8" fill="#cfd8ff"/></svg>' };
    const baseYear = c => (c && c.year) || 1405;
    /* به‌روزرسانی خودکار سالانه: با شروع سال شمسی تازه، برنامه خودش به همان سال می‌رود
       (تاریخ شمسی/قمری/میلادی محاسبه می‌شود و اوقات از همان روز و ماه شمسی می‌آید) */
    function autoRollYear(c) {
      try {
        const jy = parseInt(new Intl.DateTimeFormat('en-u-ca-persian', { year: 'numeric' }).format(new Date()), 10), by0 = baseYear(c);
        state.viewYear = (jy > by0) ? jy : null;
      } catch (e) {}
    }
    const curYear = () => state.viewYear || baseYear(getActiveCity());
    function showOff() {
      const o = state.qOffset;
      document.getElementById('qOffset').textContent = (o > 0 ? '+' : o < 0 ? '−' : '') + toFa(Math.abs(o));
    }
    function showInfo(lines) {
      const el = document.getElementById('importInfo');
      el.innerHTML = '✅ <b>نتیجهٔ بارگذاری شهرها</b><br>' + lines.map(l => '• ' + l).join('<br>');
      el.hidden = false;
    }
const PATS = [
      { n: 'ساده' },
      { n: 'ستاره هشت‌پر', w: 80, d: "<rect x='18' y='18' width='44' height='44'/><rect x='18' y='18' width='44' height='44' transform='rotate(45 40 40)'/><circle cx='40' cy='40' r='9'/><path d='M0 0L18 18M80 0L62 18M0 80L18 62M80 80L62 62'/>" },
      { n: 'شبکه لوزی', w: 40, d: "<path d='M0 20L20 0L40 20L20 40Z M20 0V40M0 20H40'/>" },
      { n: 'دایره‌های هم‌پوشان', w: 60, d: "<circle cx='0' cy='0' r='30'/><circle cx='60' cy='0' r='30'/><circle cx='0' cy='60' r='30'/><circle cx='60' cy='60' r='30'/><circle cx='30' cy='30' r='30'/>" },
      { n: 'فلس اسلیمی', w: 40, d: "<path d='M0 40A20 20 0 0 1 40 40M-20 20A20 20 0 0 1 20 20M20 20A20 20 0 0 1 60 20M0 0A20 20 0 0 1 40 0'/>" }
    ];
    function patUri(p, color, op) {
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${p.w}' height='${p.w}' fill='none' stroke='${color}' stroke-opacity='${op}' stroke-width='1.3'>${p.d}</svg>`;
      return "url('data:image/svg+xml," + encodeURIComponent(svg).replace(/'/g, '%27') + "')";
    }
    function applyPat(i) {
      const p = PATS[i] || PATS[0], pa = document.getElementById('printArea');
      pa.style.setProperty('--pat-h', p.d ? patUri(p, '#ffffff', 0.24) : 'none');
      pa.style.setProperty('--pat-b', p.d ? patUri(p, '#c9a227', 0.4) : 'none');
      pa.style.setProperty('--pat-sz', p.d ? p.w + 'px' : 'auto');
      pa.classList.toggle('has-pat', !!p.d);
      document.querySelectorAll('.pat-dot').forEach(b => b.classList.toggle('active', +b.dataset.i === i));
      try { localStorage.setItem('owqat_pat', i); } catch (e) {}
    }
    function initPat() {
      const box = document.getElementById('patDots');
      box.innerHTML = PATS.map((p, i) => `<button type="button" class="pat-dot" data-i="${i}" title="${p.n}" style="background-image:${p.d ? patUri(p, '#ffffff', 0.6) : 'none'}"></button>`).join('');
      box.onclick = e => { const b = e.target.closest('.pat-dot'); if (b) applyPat(+b.dataset.i); };
      let i = 1; try { const s = localStorage.getItem('owqat_pat'); if (s !== null) i = +s; } catch (e) {}
      applyPat(i);
    }
    /* ===== Multi-city store ===== */
    // cities: [{ id, name, lat, lon, logoDataUrl, months }]
    let cities = [];
    let activeCityId = null;
    let state = { view: '', monthIdx: 0, dayIdx: 0, qOffset: 0, flatIdx: 0, layout: 'grid' };
    let flatDays = [], viewFlat = [];

    function uid() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

    function getActiveCity() {
      return cities.find(c => c.id === activeCityId) || cities[0] || null;
    }

    function isLeapJ(y) { return [1, 5, 9, 13, 17, 22, 26, 30].includes(y % 33); }
    /* v4.16.1: اوقات سال‌های دیگر = اوقات فایل سال پایه + اختلاف نجومی همان شهر (مختصات شهر)؛ تاریخ قمری = پیش‌بینی نجومی */
    function ptClean(c, lat, lon) {
      const flat = []; MONTH_NAMES.forEach(mn => ((c.months || {})[mn] || []).forEach(d => flat.push(d)));
      if (!flat.length || flat.some(d => !d.miladi)) return null;
      const r = PT.cleanBase(flat, lat, lon), map = {}; flat.forEach((d, i) => map[d.miladi] = r.base[i]); c._ptFixed = r.fixed; return map;
    }
    function viewMonths(c) {
      if (!c) return {};
      const by = baseYear(c), vy = state.viewYear || by;
      if (vy === by) return c.months || {};
      if (c._vy && c._vy.y === vy) return c._vy.m;
      if (!c._f2) { fillDates(c.months, by); c._f2 = true; }
      const lat = cityCoordKey(c.lat), lon = cityCoordKey(c.lon); let cl = null;
      if (lat != null && lon != null) { try { cl = c._ptc || (c._ptc = ptClean(c, lat, lon)); } catch (e) { cl = null; } }
      const m = {}, STRIP = ['miladi', 'weekday', 'q_day', 'q_month', 'q_month_num', 'q_year', 'qamari', 'qamari_full'];
      MONTH_NAMES.forEach((mn, mi) => {
        const src = (c.months || {})[mn] || []; let want = src.length;
        if (mi === 11 && src.length) want = isLeapJ(vy) ? 30 : 29;
        const arr = [];
        for (let i = 0; i < want && src.length; i++) {
          const b = src[Math.min(i, src.length - 1)], x = { ...b }; STRIP.forEach(k => delete x[k]); x.shamsi = i + 1;
          if (cl && cl[b.miladi]) { try { const [gy, gm, gd] = j2g(vy, mi + 1, i + 1); Object.assign(x, PT.shift(b, cl[b.miladi], `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`, lat, lon)); } catch (e) {} }
          arr.push(x);
        }
        m[mn] = arr;
      });
      fillDates(m, vy); c._vy = { y: vy, m }; return m;
    }
    function getMonths() { return viewMonths(getActiveCity()); }

    function buildFlat() {
      flatDays = [];
      const c0 = getActiveCity();
      if (c0 && !c0._f2) { fillDates(c0.months, c0.year || 1405); c0._f2 = true; }
      const months = (c0 && c0.months) || {};
      MONTH_NAMES.forEach((m, mi) => {
        (months[m] || []).forEach((d, di) => {
          flatDays.push({ ...d, monthIdx: mi, dayIdx: di, monthName: m });
        });
      });
      const vm = getMonths();
      if (vm === months) viewFlat = flatDays;
      else { viewFlat = []; MONTH_NAMES.forEach((m, mi) => (vm[m] || []).forEach((d, di) => viewFlat.push({ ...d, monthIdx: mi, dayIdx: di, monthName: m }))); }
    }

    function findTodayFlatIdx() {
      const now = new Date();
      const iso = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');
      const src = (state.viewYear && typeof viewFlat !== 'undefined' && viewFlat.length) ? viewFlat : flatDays;
      let idx = src.findIndex(d => d.miladi === iso);
      if (idx < 0) idx = src.findIndex(d => d.miladi >= iso);
      if (idx < 0) idx = 0;
      if (src !== flatDays) { const t = src[idx]; const j = t ? flatDays.findIndex(d => d.monthIdx === t.monthIdx && d.dayIdx === t.dayIdx) : -1; idx = j < 0 ? 0 : j; }
      return idx;
    }

    /* قمری کامل همیشه */
    function qamariFull(d) {
      let day = (d.q_day != null ? d.q_day : 1) + state.qOffset;
      if (day < 1) day = 1;
      if (day > 30) day = 30;
      const month = d.q_month || '';
      const num = d.q_month_num || 0;
      const year = d.q_year || 1447;
      if (month && num) return toFa(`${day} ${month} (${num}) ${year}`);
      if (d.qamari_full && String(d.qamari_full).length > 3) return toFa(d.qamari_full);
      return toFa(d.qamari_full || d.qamari || String(day));
    }
    function qamariDay(d) {
      if (d.q_day == null && !/^\s*[0-9۰-۹٠-٩]+\s*$/.test(String(d.qamari || ''))) return '—';
      const base = d.q_day != null ? d.q_day : +normFa(d.qamari);
      return toFa(Math.max(1, Math.min(30, base + state.qOffset)));
    }
    function shamsiFull(d, monthName) {
      const mi = MONTH_NAMES.indexOf(monthName) + 1;
      return toFa(`${d.shamsi} ${monthName} (${mi}) ${toFa(curYear())}`);
    }
    function miladiFull(d) {
      if (!d.miladi) return '';
      const p = d.miladi.split('-');
      if (p.length < 3) return toFa(d.miladi);
      return toFa(`${+p[2]} ${GREG_MONTHS_FA[+p[1]]} (${+p[1]}) ${p[0]}`);
    }

    function getMonthDays(monthName) {
      return getMonths()[monthName] || [];
    }

    function updateYearChips(d) {
      document.getElementById('yShamsi').textContent = toFa(curYear());
      document.getElementById('yQamari').textContent = toFa(String(d.q_year || 1448));
      document.getElementById('yMiladi').textContent = toFa(d.miladi ? d.miladi.slice(0, 4) : '2026');
    }

    function cityCoordKey(v) {
      const raw = normFa(String(v == null ? '' : v)).replace(/[^0-9.+-]/g, '');
      if (!raw) return null;
      const n = Number(raw); return Number.isFinite(n) ? n : null;
    }
    function cityCanon(v) { return cityKey(v).replace(/^(?:شهرستان|شهر|بندر)\s+/, ''); }
    function sameCityRecord(a, b) {
      if (cityCanon(a.name) !== cityCanon(b.name)) return false;
      const alat=cityCoordKey(a.lat), alon=cityCoordKey(a.lon), blat=cityCoordKey(b.lat), blon=cityCoordKey(b.lon);
      if ([alat,alon,blat,blon].every(x => x !== null)) return Math.abs(alat-blat) < 0.03 && Math.abs(alon-blon) < 0.03;
      return true;
    }
    function cityDataScore(c) {
      return Object.values(c.months || {}).reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0);
    }
    function dedupeCities(list) {
      const out=[];
      for (const item of list) {
        const hit=out.find(c => sameCityRecord(c,item));
        if (!hit) { out.push(item); continue; }
        // Keep the record with the richer timetable, but preserve useful metadata from both.
        const keep=cityDataScore(item)>cityDataScore(hit) ? item : hit;
        const other=keep===item ? hit : item;
        const nm = (hit.isDefault && !item.isDefault) ? item.name : (item.isDefault && !hit.isDefault) ? hit.name : (keep.name || other.name);
        Object.assign(keep, {
          id: hit.id, isDefault: !!(hit.isDefault || item.isDefault),
          name: nm,
          lat: keep.lat || other.lat, lon: keep.lon || other.lon,
          logoDataUrl: keep.logoDataUrl || other.logoDataUrl,
          months: cityDataScore(keep)>=cityDataScore(other) ? keep.months : other.months,
          year: keep.year || other.year
        });
        const ix=out.indexOf(hit); if (ix>=0) out[ix]=keep;
      }
      return out;
    }

    function renderCityUI() {
      const sel = document.getElementById('citySelect');
      // Repair stale/missing active IDs before rendering the select list.
      if (!Array.isArray(cities)) cities = [];
      cities = cities.filter(c => c && typeof c === 'object').map((c, i) => ({
        ...c, id: c.id || ('c' + Date.now().toString(36) + i),
        name: String(c.name || '').trim() || ('شهر واردشده ' + (i + 1)),
        months: c.months && typeof c.months === 'object' ? c.months : {},
        lat: c.lat == null ? '' : String(c.lat), lon: c.lon == null ? '' : String(c.lon)
      }));
      if (!cities.some(c => c.id === activeCityId)) activeCityId = cities[0]?.id || null;
      sel.innerHTML = cities.map(c =>
        `<option value="${esc(c.id)}">${esc(c.name)}</option>`
      ).join('');
      sel.value = activeCityId || '';
      document.getElementById('cityList').innerHTML = cities.map(c =>
        `<span class="city-chip${c.id === activeCityId ? ' active' : ''}" data-id="${esc(c.id)}">
          ${esc(c.name)}
          <button type="button" class="rm" data-rm="${esc(c.id)}" title="حذف این شهر" aria-label="حذف ${esc(c.name)}">✕</button>
        </span>`
      ).join('');
      document.querySelectorAll('.city-chip').forEach(chip => {
        chip.addEventListener('click', e => {
          if (e.target.dataset.rm) return;
          switchCity(chip.dataset.id);
        });
      });
      document.querySelectorAll('[data-rm]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          removeCity(btn.dataset.rm);
        });
      });
    }

    function switchCity(id) {
      activeCityId = id;
      const c = getActiveCity();
      if (!c) { renderCityUI(); return; }
      activeCityId = c.id;
      ensureCityMosques(c);
      document.getElementById('cityName').value = c.name;
      document.getElementById('lat').value = c.lat || '';
      document.getElementById('lon').value = c.lon || '';
      state.viewYear = null;
      autoRollYear(c);
      buildFlat();
      fillMonthSelect();
      if (flatDays.length) {
        state.flatIdx = findTodayFlatIdx();
        const d = flatDays[state.flatIdx];
        state.monthIdx = d.monthIdx; state.dayIdx = d.dayIdx;
        document.getElementById('monthSelect').value = state.monthIdx;
      }
      fillDaySelect();
      renderCityUI();
      render();
      saveToStorage();
      if (typeof fillYearWhat === 'function') { fillYearSel(); fillYearWhat(); applyDispMode(); }
    }

    function deletedCityKeys() { try { return JSON.parse(localStorage.getItem('owqat_deleted_cities') || '[]'); } catch (e) { return []; } }
    function setDeletedCityKeys(a) { try { localStorage.setItem('owqat_deleted_cities', JSON.stringify(a)); } catch (e) {} }
    function removeCity(id) {
      if (cities.length <= 1) { alert('حداقل یک شهر باید بماند.'); return; }
      const victim = cities.find(c => c.id === id); if (!victim) return;
      if (!confirm('شهر «' + victim.name + '» از برنامه حذف شود؟')) return;
      const dk = deletedCityKeys(), k = cityCanon(victim.name); if (!dk.includes(k)) { dk.push(k); setDeletedCityKeys(dk); }
      cities = cities.filter(c => c.id !== id);
      if (activeCityId === id) activeCityId = cities[0].id;
      switchCity(activeCityId);
    }

    function syncCityFields() {
      const c = getActiveCity();
      if (!c) return;
      c.name = document.getElementById('cityName').value || c.name;
      c.lat = document.getElementById('lat').value;
      c.lon = document.getElementById('lon').value;
      renderCityUI();
      saveToStorage();
    }

    function saveToStorage() {
      try {
        localStorage.setItem('owqat_cities_v2', JSON.stringify(cities.filter(c => !c.virtual)));
        localStorage.setItem('owqat_active_v2', activeCityId);
        if (typeof mosques !== 'undefined') localStorage.setItem('owqat_mosques', JSON.stringify(mosques));
      } catch (e) { if (!window.__qa) { window.__qa = 1; try { alert('حافظهٔ مرورگر پر است و تغییرات ذخیره نشد. آرم‌ها را حذف یا کوچک‌تر کنید.'); } catch (_) {} } }
    }
    function loadFromStorage() {
      try {
        const raw = localStorage.getItem('owqat_cities_v2');
        if (raw) {
          const parsed = JSON.parse(raw);
          cities = Array.isArray(parsed) ? parsed.filter(c => c && typeof c === 'object') : [];
          cities = cities.map((c, i) => ({ ...c, id: c.id || ('c' + Date.now().toString(36) + i),
            name: String(c.name || '').trim() || ('شهر واردشده ' + (i + 1)),
            months: c.months && typeof c.months === 'object' ? c.months : {},
            lat: c.lat == null ? '' : String(c.lat), lon: c.lon == null ? '' : String(c.lon) }));
          const beforeCount = cities.length;
          cities = dedupeCities(cities);
          cities.forEach(c => { if (c.isDefault && cityCanon(c.name) === 'کنگان') c.name = 'بندر کنگان'; });
          localStorage.setItem('owqat_cities_v2', JSON.stringify(cities));
          const savedId = localStorage.getItem('owqat_active_v2');
          activeCityId = cities.some(c => c.id === savedId) ? savedId : (cities[0] && cities[0].id);
          return cities.length > 0;
        }
      } catch (e) { cities = []; activeCityId = null; }
      return false;
    }


    function gapFa(m) { const h = Math.floor(m / 60), r = m % 60; return (h ? toFa(h) + ' ساعت' : '') + (h && r ? ' و ' : '') + (r || !h ? toFa(r) + ' دقیقه' : ''); }
    function weekNo(d) {
      const WDN = ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
      const idx = viewFlat.findIndex(x => x.miladi === d.miladi), off = Math.max(0, WDN.indexOf((viewFlat[0] || {}).weekday));
      return Math.floor(((idx < 0 ? 0 : idx) + off) / 7) + 1;
    }
    function renderDashboard() {
      const c = getActiveCity(), lg = document.getElementById('dashLogo');
      const mosqueLogo = (typeof activeMosque === 'function' && activeMosque() && activeMosque().logoDataUrl); const logo = mosqueLogo || (c && c.logoDataUrl); if (logo) { document.getElementById('dashLogoImg').src = logo; lg.hidden = false; } else lg.hidden = true;
      document.getElementById('dashTitle').textContent = '🕌 اوقات شرعی' + (c ? ' — ' + c.name : '');
    try { const _m = window.CALC && c ? window.CALC.srcOf(c) : null; let _b = document.getElementById('dashSrcBadge'); if (!_b) { _b = document.createElement('small'); _b.id = 'dashSrcBadge'; _b.className = 'src-badge'; document.getElementById('dashTitle').appendChild(_b); } _b.textContent = _m === 'auto' ? 'منبع: محاسبهٔ نجومی' : 'منبع: فایل رسمی'; } catch (_e) {}
      if (!flatDays.length) return;
      const d = flatDays[state.flatIdx] || flatDays[0];
      document.getElementById('dashDate').textContent =
        d.weekday + ' — ' + shamsiFull(d, d.monthName);
      document.getElementById('dashQamari').innerHTML =
        '<span class="dchip">قمری: ' + qamariFull(d) + '</span>' + (miladiFull(d) ? '<span class="dchip">میلادی: ' + miladiFull(d) + '</span>' : '');{ const q = +d.q_day || 0, ph = q <= 0 ? '' : q <= 3 ? 'هلال نو' : q <= 8 ? 'نیم‌دایره افزایشی' : q <= 12 ? 'افزایشی' : q <= 16 ? 'ماه کامل' : q <= 20 ? 'کاهشی' : q <= 24 ? 'نیم‌دایره کاهشی' : q <= 28 ? 'هلال کهنه' : 'محاق'; if (ph) document.getElementById('dashQamari').insertAdjacentHTML('beforeend', '<span class="dchip" title="تقریبی بر اساس روز قمری">🌙 ماه: ' + ph + '</span>'); }
      { const hs = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        hs('hcSDay', toFa(d.shamsi || '')); hs('hcSMon', d.monthName || ''); hs('hcSYr', toFa(curYear()));
        hs('hcQDay', qamariDay(d)); hs('hcQMon', d.q_month || ''); hs('hcQYr', d.q_year ? toFa(d.q_year) : '');
        { const pn = x => String(x == null ? '' : x).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
          const pd = n => String(n).padStart(2, '0');
          const PM = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
          const mi = PM.indexOf(d.monthName) + 1;
          hs('hcSDate', mi > 0 && d.shamsi ? toFa(curYear() + '/' + pd(mi) + '/' + pd(pn(d.shamsi))) : '');
          const qd = parseInt(pn(qamariDay(d)), 10), qm = +d.q_month_num || 0, qy = pn(d.q_year);
          hs('hcQDate', qm > 0 && qd && qy ? toFa(qy + '/' + pd(qm) + '/' + pd(qd)) : ''); }
        { const hol = d.weekday === 'جمعه';
          const hc = document.getElementById('heroCal');
          if (hc) hc.classList.toggle('is-hol', hol);
          const wdEl = document.getElementById('hcWd');
          if (wdEl) {
            wdEl.textContent = d.weekday || '';
            wdEl.classList.toggle('is-friday', hol);
          }
        }
        hs('hcMiladi', miladiFull(d) ? 'میلادی: ' + miladiFull(d) : '');
        }


      try {
        const dm = document.getElementById('dashMsg'); let html = '';
        if (typeof bankMsgFor === 'function' && autoOn()) { const t = bankMsgFor(d); if (t) html += `<span class="dm-h">پیام امروز</span>${esc(t)}`; }
        if (typeof occMsgsFor === 'function' && bankCfg.occ) {
          const mi = MONTH_NAMES.indexOf(d.monthName) + 1;
          occMsgsFor(d, mi).forEach(m => { if (m.key) html += `<span class="dm-occ">${esc(m.t)}</span>`; });
        }
        if (!html && ownOn() && Array.isArray(msgs) && msgs.length) html = `<span class="dm-h">پیام امروز</span>${esc(msgs[dayOrd(d) % msgs.length])}`;
        dm.innerHTML = html; dm.hidden = !html;
      } catch (e) {}
      document.getElementById('dashPrayers').innerHTML = PRAYER_SHORT.map(p =>
        `<div class="dash-box p-${p.key}"><span class="ico">${ICON[p.key]}</span><div class="n">${p.name}</div><div class="t">${pTime(p.key, d[p.key])}</div></div>`
      ).join('');
      { const tm = x => { const [h, m] = String(x).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).split(':').map(Number); return h * 60 + m; };
        const hm = x => { const h12 = (Math.floor(x / 60) % 12) || 12; return toFa(String(h12).padStart(2, '0')) + ':' + toFa(String(Math.round(x % 60) % 60).padStart(2, '0')); };
        try { let mg = tm(d.maghreb); if (mg < 720) mg += 720; const fj = tm(d.sobh) + 1440, nm = mg + (fj - mg) / 2, lt = mg + (fj - mg) * 2 / 3;
          document.getElementById('dashPrayers').insertAdjacentHTML('beforeend',
            `<div class="dash-box p-night"><span class="ico">🌌</span><div class="n">نیمه‌شب</div><div class="t">${hm(nm)}</div></div>` +
            `<div class="dash-box p-last"><span class="ico">✨</span><div class="n">ثلث آخر</div><div class="t">${hm(lt)}</div></div>`);
        } catch (e) {} }
    }

    function goFlat(delta) {
      state.flatIdx = Math.max(0, Math.min(flatDays.length - 1, state.flatIdx + delta));
      const d = flatDays[state.flatIdx];
      state.monthIdx = d.monthIdx; state.dayIdx = d.dayIdx;
      document.getElementById('monthSelect').value = state.monthIdx;
      fillDaySelect(); document.getElementById('daySelect').value = state.dayIdx;
      state.view = 'daily'; document.getElementById('viewMode').value = 'daily';
      updateViewVisibility(); render();
    }
    function goDate(iso) {
      for (let i = 0; i < 12; i++) { const arr = (getMonthDays(MONTH_NAMES[i]) || []); const k = arr.findIndex(x => x.miladi === iso); if (k >= 0) {
        state.monthIdx = i; state.dayIdx = k; syncFlat();
        document.getElementById('monthSelect').value = i; fillDaySelect(); document.getElementById('daySelect').value = k;
        state.view = 'daily'; document.getElementById('viewMode').value = 'daily'; updateViewVisibility(); render(); return true; } }
      return false;
    }
    function goToday() {
      state.flatIdx = findTodayFlatIdx();
      const d = flatDays[state.flatIdx];
      state.monthIdx = d.monthIdx; state.dayIdx = d.dayIdx;
      document.getElementById('monthSelect').value = state.monthIdx;
      fillDaySelect(); document.getElementById('daySelect').value = state.dayIdx;
      state.view = 'daily'; document.getElementById('viewMode').value = 'daily';
      updateViewVisibility(); render();
    }


    /* ===== v3.3.1: daily designs ===== */
    const DCOL = { sobh: '#5f78cf', toloo: '#ee8f4d', zohr: '#cfa02a', asr: '#3aa49a', maghreb: '#d4617d', esha: '#8a66c0' };   /* v4.16.1: رنگ‌های ملایم‌تر */
    /* کادر یکدست و کوچک تاریخ قمری و میلادی (برای همهٔ طرح‌های روزانه) */
    function islHtml(day) {
      return `<div class="dz-isl"><div class="isl-o"><span class="isl-st isl-st-r"></span><span class="isl-st isl-st-l"></span><div class="isl-i"><div class="isl-row"><em>قمری</em><b>${qamariFull(day)}</b></div><div class="isl-div"><i></i><u></u><i></i></div><div class="isl-row"><em>میلادی</em><b>${miladiFull(day)}</b></div></div></div></div>`;
    }
    function dailyBody(day, monthName, dhol, layoutClass) {
      const st = state.dailyStyle || 'cards', order = PRAYER_LABELS;
      if (st === 'grid') layoutClass = '';
      const gaps = (() => { const m = order.map(p => to24(p.key, day[p.key])), g = []; for (let i = 0; i < 5; i++) g.push(m[i + 1] - m[i]); g.push(m[0] + 1440 - m[5]); return g.map(x => (isFinite(x) && x > 0 && x < 1440) ? x : 0); })();
      const gapHM = m => toFa(Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0')), maxG = Math.max(1, ...gaps), SHN = PRAYER_SHORT.map(x => x.name);
      const gp = (i, rws) => { const g = gaps[i]; if (!g) return ''; const nx = rws[(i + 1) % 6]; return `<div class="gp" style="--c1:${rws[i].c};--c2:${nx.c};--w:${Math.max(10, Math.round(g / maxG * 100))}%"><span class="gp-bar"></span><em>⏱ ${gapFa(g)}${i === 5 ? ' (تا صبح)' : ''}</em></div>`; };
      const gt = i => gaps[i] ? `⏱ ${gapFa(gaps[i])} تا ${i === 5 ? 'صبح' : SHN[i + 1]}` : '';
      const gl = '<div class="gap-leg">' + order.map((p, i) => gaps[i] ? `<span style="--c:${DCOL[p.key]}"><u></u>${SHN[i]} ← ${SHN[(i + 1) % 6]}<b>${gapFa(gaps[i])}</b></span>` : '').join('') + '</div>';
      const rows = order.map(p => ({ k: p.key, n: p.name, s: (PRAYER_SHORT.find(x => x.key === p.key) || p).name, t: pTime(p.key, day[p.key]), m: to24(p.key, day[p.key]), c: DCOL[p.key] }));
      if (st === 'list' || st === 'poster')
        return '<div class="dl-list">' + rows.map((r, i) => `<div class="dl-row" style="--c:${r.c}"><span class="dl-ico">${ICON[r.k]}</span><span class="dl-n">${r.n}</span><b class="dl-t">${r.t}</b></div>` + gp(i, rows)).join('') + '</div>';
      if (st === 'islamic') {
        const n = MONTH_NAMES.indexOf(monthName) + 1;
        const occ = occFor(day, n).map(o => o.t).filter(t => !/^(🔔|📝)/.test(t))[0] || '';
        return `<div class="di-page${dhol ? ' hol' : ''}">
          <div class="di-times">${rows.map((r,i) => `<div class="di-row di-${r.k}"><span class="di-num">${toFa(i+1)}</span><span class="di-name">${r.n}</span><span class="di-line"></span><b class="di-time">${r.t}</b></div>` + gp(i, rows)).join('')}</div>
          ${occ ? `<div class="di-event">✧ ${esc(occ)} ✧</div>` : ''}
          
        </div>`;
      }
      if (['mehrab', 'night', 'tile', 'dawn', 'royal'].includes(st)) {
        const n = MONTH_NAMES.indexOf(monthName) + 1;
        const occ = occFor(day, n).map(o => o.t).filter(t => !/^(🔔|📝)/.test(t))[0] || '';
        const cn = esc((getActiveCity() || {}).name || 'اوقات شرعی'), inter = ['mehrab', 'dawn'].includes(st);
        return `<div class="dz-page dz-${st}${dhol ? ' hol' : ''}">
          <div class="dz-date"><i class="u-wd">${toFa(day.weekday)}</i><b class="u-dn">${toFa(day.shamsi)}</b><span class="u-mn">${monthName} ${toFa(curYear())}</span></div>
          ${islHtml(day)}
          ${occ ? `<div class="dz-occ">✧ ${esc(occ)} ✧</div>` : ''}
          <div class="dz-times">${rows.map((r, i) => `<div class="dz-t dz-${r.k}" style="--c:${r.c}"><i>${ICON[r.k]}</i><span>${r.n}</span><b>${r.t}</b></div>` + (inter ? gp(i, rows) : '')).join('')}</div>
          ${inter ? '' : `<div class="dz-strip"><div class="dz-cap">فاصلهٔ بین اوقات (ساعت:دقیقه)</div><div class="dz-bar">${rows.map((r, i) => `<i style="flex:${gaps[i] || 1};background:${r.c}"></i>`).join('')}</div><div class="dz-gl">${rows.map((r, i) => gaps[i] ? `<span style="--c:${r.c}"><em><u style="background:${r.c}"></u>${SHN[i]} ← ${SHN[(i + 1) % 6]}</em><b>${gapHM(gaps[i])}</b></span>` : '').join('')}</div></div>`}
          </div>`;
      }
      if (['minaret', 'boxes', 'haram'].includes(st)) {
        const n = MONTH_NAMES.indexOf(monthName) + 1;
        const occ = occFor(day, n).map(o => o.t).filter(t => !/^(🔔|📝)/.test(t))[0] || '';
        const wd = toFa(day.weekday), dnum = toFa(day.shamsi), mon = `${monthName} ${toFa(curYear())}`;
        const strip = `<div class="zc-strip"><div class="dz-bar">${rows.map((r, i) => `<i style="flex:${gaps[i] || 1};background:${r.c}"></i>`).join('')}</div></div>`;
        const occHtml = occ ? `<div class="zc-occ">✧ ${esc(occ)} ✧</div>` : '';
        if (st === 'minaret')
          return `<div class="zc-wrap"><div class="zc-page zc-minaret${dhol ? ' hol' : ''}">
            <div class="zc-mosque"><div class="zc-dome"><i class="u-wd">${wd}</i><b class="u-dn">${dnum}</b></div></div>
            <div class="zc-mon"><span class="u-mn">${mon}</span></div>
            <div class="zc-sub">${islHtml(day)}</div>${occHtml}
            <div class="zc-grid">${rows.map((r, i) => `<div class="zc-cell" style="--c:${r.c}"><span>${r.n}</span><b>${r.t}</b><small class="zc-g">${gt(i)}</small></div>`).join('')}</div>
            </div></div>`;
        if (st === 'boxes')
          return `<div class="zc-wrap zc-wide"><div class="zc-page zc-boxes${dhol ? ' hol' : ''}">
            <div class="zc-bx-title"><div class="u-row"><i class="u-wd">${wd}</i><b class="u-dn">${dnum}</b><span class="u-mn">${monthName} ${toFa(curYear())}</span></div>${islHtml(day)}${occ ? `<em class="zc-occ">✧ ${esc(occ)} ✧</em>` : ''}</div>
            <div class="zc-bx-grid">${rows.map((r, i) => `<div class="zc-bx" style="--c:${r.c}"><em>${r.n}</em><div><i>${ICON[r.k]}</i><b>${r.t}</b><small class="zc-g">${gt(i)}</small></div></div>`).join('')}</div>
            </div></div>`;
        return `<div class="zc-wrap"><div class="zc-page zc-haram${dhol ? ' hol' : ''}"><div class="zc-hpanel">
            <div class="zc-hd"><i class="u-wd">${wd}</i><b class="u-dn">${dnum}</b><span class="u-mn">${mon}</span></div>
            <div class="zc-hs">${islHtml(day)}</div>${occ ? `<div class="zc-occ">${esc(occ)}</div>` : ''}
            <div class="zc-hl">${rows.map((r, i) => `<div class="zc-hr" style="--c:${r.c}"><span>${r.n}</span><small class="zc-hg">${gaps[i] ? '⏱ ' + gapHM(gaps[i]) : ''}</small><b>${r.t}</b></div>`).join('')}</div>
            <div class="zc-hf">⏱ فاصله تا اذان بعدی (ساعت:دقیقه)</div></div></div></div>`;
      }
      if (st === 'sheet') {
        const n = MONTH_NAMES.indexOf(monthName) + 1;
        const occ = occFor(day, n).map(o => o.t).filter(t => !/^(🔔|📝)/.test(t))[0] || '';
        return `<div class="pp-page${dhol ? ' hol' : ''}"><div class="pp-wd"><i class="u-wd">${toFa(day.weekday)}</i></div><div class="pp-num u-dn">${toFa(day.shamsi)}</div><div class="pp-month"><span class="u-mn">${monthName} ${toFa(curYear())}</span></div>`
          + `<div class="pp-sub">${islHtml(day)}</div>${occ ? `<div class="pp-occ">${esc(occ)}</div>` : ''}`
          + '<div class="pp-orn"><i></i><b>✦</b><i></i></div><div class="pp-list">'
          + rows.map((r, i) => `<div class="pp-row${r.k === 'toloo' ? ' pp-hl' : ''}"><span class="pp-n">${r.n}</span><span class="pp-dots"></span><b class="pp-t">${r.t}</b></div>` + (gaps[i] ? `<div class="pp-gap">${gt(i)}</div>` : '')).join('') + '</div></div>';
      }
      if (st === 'wall') {
        const n = MONTH_NAMES.indexOf(monthName) + 1;
        return `<div class="dw-page${dhol ? ' hol' : ''}"><div class="dw-top"><span class="dw-holes"><i></i><i></i><i></i></span>${monthName} <small>${toFa(curYear())}</small></div><div class="dw-num u-dn">${toFa(day.shamsi)}</div><div class="dw-wd"><span class="u-wd">${toFa(day.weekday)}</span></div>`
          + `<div class="dw-sub">${islHtml(day)}</div>`
          + '<div class="dw-times">' + rows.map(r => `<div class="dw-t" style="--c:${r.c}"><small>${r.s}</small><b>${r.t}</b></div>`).join('') + '</div>' + gl + '</div>';
      }
      if (st === 'dial') return `<div class="arc-wrap">${arcHtml(day, { month: monthName })}</div>${gl}`;
      if (st === 'arch') {
        const msg = (document.getElementById('dailyMessage').value || '').trim();
        return `<div class="da-wrap${dhol ? ' hol' : ''}"><div class="da-dome"><div class="da-top"><i class="u-wd">${toFa(day.weekday)}</i><b class="u-dn">${toFa(day.shamsi)}</b><span><span class="u-mn">${monthName} ${toFa(curYear())}</span></span><em class="da-isl">${islHtml(day)}</em>${(() => { const o = occFor(day, MONTH_NAMES.indexOf(monthName) + 1).map(x => x.t).filter(t => !/^(🔔|📝)/.test(t))[0]; return o ? `<em class=\"da-occ\">✧ ${esc(o)} ✧</em>` : ''; })()}</div>`
          + '<div class="da-times">' + rows.map(r => `<div class="da-t"><small>${r.s}</small><b>${r.t}</b></div>`).join('') + '</div>' + gl + '</div>'
          + `${msg ? `<div class="da-note"><p>${esc(msg)}</p></div>` : ''}</div>`;
      }
      return `<div class="prayer-grid${layoutClass}">` + order.map((p, i) => `
              <div class="prayer-item p-${p.key}">
                <div class="pi-name"><span class="pi-ico">${ICON[p.key]}</span>${p.name}</div>
                <div class="pi-time">${pTime(p.key, day[p.key])}</div>
                <div class="pi-gap">${gt(i)}</div>
              </div>`).join('') + '</div>';
    }
    function buildDaily(day, monthName) {
      const msg = (document.getElementById('dailyMessage').value || '').trim();
      const layoutClass = state.layout === 'vertical' ? ' vertical' : '';
      const order = PRAYER_LABELS, dmi = MONTH_NAMES.indexOf(monthName) + 1, dhol = isHoliday(day, dmi), docc = occFor(day, dmi).map(o => o.t).join('، ');
      return `
        
        <div class="daily-card ds-d-${state.dailyStyle || 'cards'}">
          <div class="daily-head${dhol ? ' is-hol' : ''}">
            <div class="dbx dbx-col"><span class="dbx-s dbx-date"><i class="u-wd">${toFa(day.weekday)}</i><b class="u-dn">${toFa(day.shamsi)}</b><em class="u-mn">${monthName} ${toFa(curYear())}</em></span>${islHtml(day)}</div>
            ${docc ? `<div class="dh-row"><span class="dh-label">مناسبت</span><span class="dh-val">${esc(docc)}</span></div>` : ''}
          </div>
          ${dailyBody(day, monthName, dhol, layoutClass)}
        </div>`;
    }

    function buildWeekly(days, title, todayShamsi) {
      const mi = state.monthIdx + 1;
      return `
        <div class="ornament">✦ هفته‌نامه ✦</div>
        <div class="week-wrap">
          <div class="week-head">${title}</div>
          <div class="week-list">
            ${days.map(d => {
              const isT = todayShamsi != null && d.shamsi === todayShamsi;
              return `<div class="week-row${isT ? ' is-today' : ''}${isHoliday(d, mi) ? ' is-hol' : ''}">
                <div class="wr-day"><div class="dbx dbx-row"><span class="dbx-s">${d.weekday} ${toFa(d.shamsi)} ${MONTH_NAMES[d.monthIdx != null ? d.monthIdx : state.monthIdx]} ${toFa(curYear())}${isT ? ' · امروز' : ''}</span><span class="dbx-q">قمری: ${hjOf(d)} ${toFa(d.q_year || '')}</span><span class="dbx-g">میلادی: ${gShort(d)} ${toFa(d.miladi ? d.miladi.slice(0, 4) : '')}</span></div></div>
                <div class="wr-times">${PRAYER_SHORT.map(p => `<span class="p-${p.key}"><i>${p.name}</i><b>${pTime(p.key, d[p.key])}</b></span>`).join('')}</div>
              </div>`;
            }).join('')}
          </div>
        </div>`;
    }

    function buildMonthly(days, title, todayShamsi) {
      return `
        
        <div class="month-wrap">
          ${title ? `<div class="month-head">${title}</div>` : ''}
          <div class="table-wrap">
            <table class="times-table">
              <thead><tr>
                <th class="sticky-date-head">تاریخ</th>
                <th class="pc p-sobh">صبح</th><th class="pc p-toloo">طلوع</th><th class="pc p-zohr">ظهر</th><th class="pc p-asr">عصر</th><th class="pc p-maghreb">مغرب</th><th class="pc p-esha">عشاء</th>
              </tr></thead>
              <tbody>
                ${days.map(d => {
                  const isT = todayShamsi != null && d.shamsi === todayShamsi;
                  const mx = (d.monthIdx != null ? d.monthIdx : state.monthIdx) + 1;
                  const hol = isHoliday(d, mx), oc = occFor(d, mx).filter(o => o.h).map(o => o.t).join('، ');
                  return `<tr class="${isT ? 'is-today' : ''}${hol ? ' is-hol' : ''}">
                    ${dateCell(d, oc)}${PRAYER_SHORT.map(p => `<td class="pc p-${p.key}">${tchip(d[p.key], p.key)}</td>`).join('')}
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>`;
    }

    function buildAnnualCalendar() {
      const heads = ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'], WDN = ['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
      const cards = MONTH_NAMES.map((mn, mi) => {
        const ds = getMonthDays(mn); if (!ds.length) return '';
        const off = Math.max(0, WDN.indexOf(ds[0].weekday)); let list = '';
        const cells = '<i class="ac-empty"></i>'.repeat(off) + ds.map(d => {
          const oc = occFor(d, mi + 1), hol = d.weekday === 'جمعه' || oc.some(o => o.h);
          oc.forEach(o => { list += `<li class="${o.h ? 'h' : ''}"><b>${toFa(d.shamsi)}</b> ${esc(o.t)}</li>`; });
          return `<button type="button" class="ac-day${hol ? ' fri' : ''}${oc.length ? ' occ' : ''}${calendarEvents.some(e => e.date === d.miladi) ? ' user-event' : ''}" data-cal-date="${esc(d.miladi || '')}" title="برای ثبت یادداشت یا یادآوری انتخاب کنید"><b>${toFa(d.shamsi)}</b><small>${hjOf(d)}</small></button>`;
        }).join('');
        return `<section class="annual-month"><h3>${mn}</h3><div class="annual-grid">${heads.map(x => `<strong>${x}</strong>`).join('')}${cells}</div>${list ? `<ul class="occ-list">${list}</ul>` : ''}</section>`;
      }).join('');
      return `<div class="ornament">✦ تقویم کامل سال شمسی ${toFa(curYear())} ✦</div><div class="annual-year">${cards}</div><div class="cal-key">قرمز: تعطیل · نقطه: مناسبت یا یادآوری · زیر هر روز: روز و ماه قمری · برای ثبت یادداشت یا یادآوری (حتی سالانه) روی هر روز بزنید</div>`;
    }

    function dateCell(d, oc) {
      const mi = d.monthIdx != null ? d.monthIdx : state.monthIdx;
      const monthLabel = MONTH_NAMES[mi] || MONTH_NAMES[state.monthIdx];
      const yearLabel = toFa(d.year || curYear());
      return `<td class="dt sticky-date"><div class="dbx dbx-col date-stack"><span class="dbx-s"><b>${d.weekday}</b><strong>${toFa(d.shamsi)} ${monthLabel} ${yearLabel}</strong></span><span class="dbx-q">قمری: ${hjOf(d)} ${toFa(d.q_year || '')}</span><span class="dbx-g">میلادی: ${gShort(d)} ${toFa(d.miladi ? d.miladi.slice(0, 4) : '')}</span>${oc ? `<span class="dbx-oc">${esc(oc)}</span>` : ''}</div></td>`;
    }
    function tchip(v, k) { return `<span class="tchip">${k ? pTime(k, v) : toFa(v)}</span>`; }
    function lsDateCell(d, oc) {
      const mi = d.monthIdx != null ? d.monthIdx : state.monthIdx;
      const mName = MONTH_NAMES[mi] || MONTH_NAMES[state.monthIdx];
      return `<td class="dt ls-dt"><b>${d.weekday} ${toFa(d.shamsi)} ${mName}</b><small>${hjOf(d)} · ${gShort(d)}${oc ? ' · ' + esc(oc) : ''}</small></td>`;
    }
    function lsMonthTable(list, todayShamsi, pad) {
      const mi0 = state.monthIdx + 1;
      return `<table class="times-table ls-table"><thead><tr><th class="ls-date">تاریخ</th>${PRAYER_SHORT.map(p => `<th class="pc p-${p.key}">${p.name}</th>`).join('')}</tr></thead><tbody>${list.map(d => {
        const isT = todayShamsi != null && d.shamsi === todayShamsi, mi = (d.monthIdx != null ? d.monthIdx + 1 : mi0), hol = isHoliday(d, mi), oc = occFor(d, mi).filter(o => o.h).map(o => o.t).join('، ');
        return `<tr class="${isT ? 'is-today' : ''}${hol ? ' is-hol' : ''}">${lsDateCell(d, oc)}${PRAYER_SHORT.map(p => `<td class="pc p-${p.key}">${tchip(d[p.key], p.key)}</td>`).join('')}</tr>`;
      }).join('')}${Array.from({length: pad || 0}, () => `<tr class="pad-row">${'<td></td>'.repeat(PRAYER_SHORT.length + 1)}</tr>`).join('')}</tbody></table>`;
    }
    function buildMonthlyLandscape(days, title, todayShamsi) {
      const half = Math.ceil(days.length / 2), rest = days.length - half;
      return `<div class="month-wrap ls-month">${title ? `<div class="month-head">${title}</div>` : ''}<div class="ls-split">${lsMonthTable(days.slice(0, half), todayShamsi, 0)}${lsMonthTable(days.slice(half), todayShamsi, half - rest)}</div></div>`;
    }
    function buildWeeklyLandscape(days, title, todayShamsi) {
      const mi = state.monthIdx + 1;
      return `<div class="ornament">✦ هفته‌نامه ✦</div><div class="week-wrap ls-week"><div class="week-head">${title}</div><div class="ls-week-grid">${days.map(d => {
        const isT = todayShamsi != null && d.shamsi === todayShamsi, hol = isHoliday(d, mi), oc = occFor(d, mi).map(o => o.t).join('، ');
        return `<div class="lsw-day${isT ? ' is-today' : ''}${hol ? ' is-hol' : ''}"><div class="lsw-head"><b>${d.weekday}</b><div class="dbx dbx-col"><span class="dbx-s">${toFa(d.shamsi)} ${MONTH_NAMES[state.monthIdx]}</span><span class="dbx-q">${hjOf(d)}</span><span class="dbx-g">${gShort(d)}</span></div></div>${PRAYER_SHORT.map(p => `<div class="lsw-t p-${p.key}"><i>${p.name}</i><b class="tchip">${toFa(d[p.key])}</b></div>`).join('')}${oc ? `<div class="lsw-oc">${esc(oc)}</div>` : ''}</div>`;
      }).join('')}</div></div>`;
    }

    function render() {
      { const pa = document.getElementById('printArea'); let ph = document.getElementById('viewPlaceholder');
        if (!ph && pa) { ph = document.createElement('div'); ph.id = 'viewPlaceholder'; ph.className = 'mp-note'; ph.style.cssText = 'padding:28px 12px;text-align:center'; ph.textContent = 'یک نمایش را از بخش «نمایش» انتخاب کنید.'; pa.parentNode.insertBefore(ph, pa); }
        if (ph) ph.hidden = !!state.view;
        if (pa) pa.style.display = state.view ? '' : 'none';
        if (!state.view) return; }
      const city = getActiveCity();
      if (city && !city._f2) { fillDates(city.months, city.year || 1405); city._f2 = true; }
      const monthName = MONTH_NAMES[state.monthIdx];
      const days = getMonthDays(monthName);
      if (!days.length) {
        document.getElementById('cardBody').innerHTML = '<p style="text-align:center;padding:2rem">داده‌ای نیست. اکسل بارگذاری کنید.</p>';
        return;
      }
      const name = document.getElementById('cityName').value || (city && city.name) || 'شهر';
      const lat = document.getElementById('lat').value;
      const lon = document.getElementById('lon').value;
      const currentMosque = (typeof activeMosque === 'function' ? activeMosque() : null);
      document.getElementById('headerSub').textContent = currentMosque && mosqueNameOn() && (currentMosque.events.length || mosqueRealName(currentMosque)) ? `به افق ${name} · ${currentMosque.name}` : `به افق ${name} و حومه`;
      document.getElementById('headerCoords').textContent = `مختصات: ${lat} شمالی · ${lon} شرقی`;
      document.getElementById('cardFooter').innerHTML = '<div class="sunni-foot">اوقات شرعی بر اساس تنظیمات اهل‌سنت و جماعت</div>' + '<div class="foot-src">' + esc(document.getElementById('footerText').value) + '</div>';

      const activeMosqueForLogo = (typeof activeMosque === 'function' ? activeMosque() : null);
      const logo = mosqueLogoOf(activeMosqueForLogo, city);
      const logoWrap = document.getElementById('logoWrap');
      if (logo) {
        document.getElementById('logoImg').src = logo;
        logoWrap.classList.add('show');
      } else logoWrap.classList.remove('show');

      const refDay = days[state.dayIdx] || days[0];
            updateYearChips(refDay);

      let todayShamsi = null;
      { const n0 = new Date(), iso0 = n0.getFullYear() + '-' + String(n0.getMonth() + 1).padStart(2, '0') + '-' + String(n0.getDate()).padStart(2, '0');
        const tf = (viewFlat || []).find(d => d.miladi === iso0);
        if (tf && tf.monthIdx === state.monthIdx) todayShamsi = tf.shamsi; }

      let body = '';
      if (state.view === 'daily') {
        body = buildDaily(refDay, monthName);
        document.getElementById('headerTitle').textContent = `اوقات شرعی — ${toFa(refDay.shamsi)} ${monthName}`;
      } else if (state.view === 'weekly') {
        const start = Math.min(state.dayIdx, Math.max(0, days.length - 7));
        const slice = days.slice(start, start + 7);
        body = (state.exporting ? buildWeeklyLandscape : buildWeekly)(slice,
          `هفته ${toFa(weekNo(slice[0]))} سال ${toFa(curYear())} — از ${toFa(slice[0].shamsi)}ام تا ${toFa(slice[slice.length-1].shamsi)}ام ${monthName}` + metaHtml(slice),
          todayShamsi);
        document.getElementById('headerTitle').textContent = `اوقات شرعی هفتگی — ${monthName}`;
      } else if (state.view === 'qmonth' && state.qList && state.qList.length) {
        const q0 = state.qList[0], q1 = state.qList[state.qList.length - 1];
        const ttl = `ماه ${q0.q_month} (${toFa(q0.q_month_num)}) ${toFa(q0.q_year)} قمری — از ${toFa(q0.shamsi)} ${q0.monthName} تا ${toFa(q1.shamsi)} ${q1.monthName} ${toFa(curYear())}` + metaHtml(state.qList);
        body = (state.exporting ? buildMonthlyLandscape : buildMonthly)(state.qList, ttl, null);
        document.getElementById('headerTitle').textContent = `اوقات شرعی — ماه ${q0.q_month} ${toFa(q0.q_year)}`;
      } else if (state.view === 'calendar') {
        body = buildCalendar(days, monthName, todayShamsi);
        document.getElementById('headerTitle').textContent = `تقویم شمسی — ${monthName}`;
      } else if (state.view === 'annual') {
        body = buildAnnualCalendar();
        document.getElementById('headerTitle').textContent = `تقویم کامل سال شمسی ${toFa(curYear())}`;
      } else {
        body = (state.exporting ? buildMonthlyLandscape : buildMonthly)(days, monthHeadHtml(days, monthName), todayShamsi);
        document.getElementById('headerTitle').textContent = `اوقات شرعی ماهیانه — ${monthName}`;
      }
      document.getElementById('cardBody').innerHTML = withTitle(body) + extrasHtml();
      document.querySelectorAll('.brand-foot').forEach(i => { if (i.getAttribute('src') !== BRAND_IMG) i.src = BRAND_IMG; });
      renderDashboard();
      if (typeof fitAll === 'function') fitAll();
    }

    function fillMonthSelect() {
      const sel = document.getElementById('monthSelect');
      sel.innerHTML = MONTH_NAMES.map((m, i) => `<option value="${i}">${m}</option>`).join('');
      sel.value = state.monthIdx;
    }
    function fillDaySelect() {
      const days = getMonthDays(MONTH_NAMES[state.monthIdx]);
      const sel = document.getElementById('daySelect');
      sel.innerHTML = days.map((d, i) => `<option value="${i}">${toFa(d.shamsi)} — ${d.weekday}</option>`).join('');
      if (state.dayIdx >= days.length) state.dayIdx = 0;
      sel.value = state.dayIdx;
    }
    function updateViewVisibility() {
      document.getElementById('dayLabel').style.display =
        (state.view === 'daily' || state.view === 'weekly') ? 'inline-flex' : 'none';
      document.getElementById('calMonthLbl').textContent = MONTH_NAMES[state.monthIdx];
    }
    function syncFlat() {
      const idx = flatDays.findIndex(d => d.monthIdx === state.monthIdx && d.dayIdx === state.dayIdx);
      if (idx >= 0) state.flatIdx = idx;
    }

    /* Excel import: city name, latitude/longitude and years are read from the file */
    const normFa = s => String(s == null ? '' : s).replace(/[كﻙ]/g, 'ک').replace(/[يى]/g, 'ی').replace(/ة/g, 'ه')
      .replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776);
    const HIJRI = ['محرم','صفر','ربیع‌الاول','ربیع‌الثانی','جمادی‌الاول','جمادی‌الثانی','رجب','شعبان','رمضان','شوال','ذی‌القعده','ذی‌الحجه'];
    const hk = s => normFa(s).replace(/[\u200c\s]/g, '');
    function findH(s) {
      const k = hk(s); let best = -1, pos = 1e9;
      HIJRI.forEach((n, i) => { const x = k.indexOf(hk(n)); if (x >= 0 && x < pos) { pos = x; best = i; } });
      return best;
    }
    function enrichQamari(months, qy, hdr) {
      let prev = 0, year = 1447, num = 10;
      MONTH_NAMES.forEach(mn => {
        if (!months[mn]) return;
        months[mn].forEach((d, i) => {
          const m = normFa(d.qamari).trim().match(/^(\d+)\s*(.*)$/);
          const day = m ? +m[1] : d.shamsi;
          let hi = m && m[2] ? findH(m[2]) : -1;
          if (hi < 0 && i === 0 && hdr[mn] >= 0) hi = hdr[mn];
          if (i === 0 && qy[mn]) year = qy[mn];
          else if (hi === 0 && prev === 12) year++;
          if (hi >= 0) { num = hi + 1; prev = num; }
          d.q_day = day; d.q_month = HIJRI[num - 1]; d.q_month_num = num; d.q_year = year;
          d.qamari_full = `${day} ${HIJRI[num - 1]} (${num}) ${year}`;
        });
      });
      return months;
    }

    function extractCityMeta(text, fallbackName='') {
      const t = normFa(String(text).normalize('NFKC')).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\u0640]/g, '').replace(/[٫٬]/g, '.').replace(/\u200c/g, ' ').replace(/(\d)\s*[\/.]\s*(\d)/g, '$1.$2');
      let cityName = '';
      const namePatterns = [
        /افق\s+(.+?)\s*(?:و\s*حومه|\(|مختصات|عرض|طول|\n|$)/i,
        /(?:نام\s*شهر|شهر\s*مورد\s*نظر|شهرستان)\s*[:：=\-]?\s*([^\n،؛,]{2,45})/i,
        /(?:اوقات\s*شرعی|وقت\s*شرعی)\s*(?:شهر)?\s*[:：=\-]?\s*([^\n،؛,]{2,45})/i
      ];
      for (const re of namePatterns) {
        const m=t.match(re);
        if(m) {
          const candidate=m[1].trim().replace(/\s+(سال|\d{4}).*$/,'').replace(/\s+/g,' ');
          if(candidate && !/^(سال|شمسی|قمری|میلادی|جدول|ماه)$/i.test(candidate)) { cityName=candidate; break; }
        }
      }
      let lat='', lon='';
      const latLabel = t.match(/(?:عرض\s*(?:جغرافیایی)?|latitude|\blat\b)\s*[:：=\-]?\s*(-?\d{1,2}(?:[./]\d+)?)/i);
      const lonLabel = t.match(/(?:طول\s*(?:جغرافیایی)?|longitude|\b(?:lon|lng)\b)\s*[:：=\-]?\s*(-?\d{1,3}(?:[./]\d+)?)/i);
      if (latLabel && lonLabel) { lat=latLabel[1].replace('/','.'); lon=lonLabel[1].replace('/','.'); }
      if (!lat || !lon) {
        const dir = t.match(/(-?\d{1,2}(?:[./]\d+)?)\s*(?:درجه)?\s*(?:شمالی|شمال|N)\D{0,45}?(-?\d{1,3}(?:[./]\d+)?)\s*(?:درجه)?\s*(?:شرقی|شرق|E)/i);
        if (dir) { lat=dir[1].replace('/','.'); lon=dir[2].replace('/','.'); }
      }
      if (!lat || !lon) {
        const nums = t.match(/(?:مختصات|coordinates?)\s*[:：]?\s*(-?\d{1,2}\.\d+)\s*[,،;\/ ]+\s*(-?\d{1,3}\.\d+)/i);
        if (nums) { lat=nums[1]; lon=nums[2]; }
      }
      if (!lat || !lon) {
        const a = t.match(/(?:شمالی|شمال)\s*[:：]?\s*(\d{1,2}(?:\.\d+)?)/), b = t.match(/(?:شرقی|شرق)\s*[:：]?\s*(\d{1,3}(?:\.\d+)?)/);
        if (a && b) { lat = a[1]; lon = b[1]; }
      }
      if (!lat || !lon) {
        const i = t.search(/مختصات|شمالی|شرقی/);
        if (i >= 0) {
          const ns = (t.slice(Math.max(0, i - 60), i + 160).match(/\d{1,3}\.\d+/g) || []).map(Number);
          const la = ns.find(n => n >= 20 && n <= 45), lo = ns.find(n => n >= 40 && n <= 65 && n !== la);
          if (la && lo) { lat = String(la); lon = String(lo); }
        }
      }
      const yearMatch=t.match(/(?:سال\s*)?((?:13|14)\d{2})/);
      if (lat && lon && +lat > 45 && +lon < 45) { const x = lat; lat = lon; lon = x; }
      return { cityName, lat, lon, year: yearMatch ? +yearMatch[1] : 1405 };
    }

    async function parseExcelFile(file) {
      if (!window.XLSX) throw new Error('کتابخانه خواندن Excel بارگذاری نشده است؛ اتصال اینترنت را بررسی کنید.');
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      const WD = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
      const num = v => {
        if (typeof v === 'number') return v;
        const n = parseFloat(normFa(v).replace(/[٫٬]/g,'.').replace('/','.'));
        return isNaN(n) ? null : n;
      };
      const hm = v => {
        if (v instanceof Date) return String(v.getHours()).padStart(2,'0')+':'+String(v.getMinutes()).padStart(2,'0');
        if (typeof v === 'number') { const t = Math.round(v * 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
        const s=normFa(v).trim(), m=s.match(/(\d{1,2})\s*[:٫.]\s*(\d{2})/);
        return m ? String(+m[1]).padStart(2,'0')+':'+m[2] : '';
      };
      const months = {}, qy = {}, hdr = {};
      let cityName = '', lat = '', lon = '', sy = 1405;
      const allRows = [];
      wb.SheetNames.forEach(sn => {
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: null, raw: true });
        allRows.push(...rows);
      });
      const cellTexts = allRows.flat().filter(v => v != null).map(v => String(v));
      const workbookText = cellTexts.join(' | ') + '\n' + wb.SheetNames.join('\n');
      const meta = extractCityMeta(workbookText, '');
      cityName = meta.cityName; lat = meta.lat; lon = meta.lon; sy = meta.year;

      // Search merged title cells, labels, and adjacent cells throughout the workbook.
      for (let ri=0; ri<allRows.length; ri++) {
        const row=allRows[ri] || [];
        for (let ci=0; ci<row.length; ci++) {
          const value=row[ci];
          if (value == null) continue;
          const s=normFa(value).trim();
          if (!cityName) {
            const title=s.match(/افق\s+(.+?)\s*(?:و\s*حومه|\(|مختصات|عرض|طول|$)/i);
            const named=s.match(/(?:نام\s*شهر|شهر)\s*[:：=]\s*(.+)/i);
            const candidate=title ? title[1].trim() : (named ? named[1].trim() : '');
            if (candidate && candidate.length<45 && !/اوقات|شرعی|سال/.test(candidate)) cityName=candidate;
          }
          if (!lat || !lon) {
            const nextRow=allRows[ri+1] || [];
            const near=[s, row[ci+1], row[ci+2], nextRow[ci], nextRow[ci+1]].filter(v=>v!=null).map(String).join(' ');
            const m=extractCityMeta(near,'');
            if (m.lat && m.lon) { lat=m.lat; lon=m.lon; }
            if (!lat && /عرض|latitude|\blat\b/i.test(s)) {
              const n=num(row[ci+1] != null ? row[ci+1] : nextRow[ci]);
              if (n != null && Math.abs(n)<=90) lat=String(n);
            }
            if (!lon && /طول|longitude|\b(?:lon|lng)\b/i.test(s)) {
              const n=num(row[ci+1] != null ? row[ci+1] : nextRow[ci]);
              if (n != null && Math.abs(n)<=180) lon=String(n);
            }
          }
        }
      }
      wb.SheetNames.forEach(sn => {
        const name = normFa(sn).replace('شهربور', 'شهریور').trim();
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: null, raw: true });
        const title = rows.flat().filter(v=>v!=null).map(normFa).find(v=>/افق\s+/.test(v)) || '';
        if (title) {
          if (!cityName) { const mc=title.match(/افق\s+(.+?)\s*(?:و\s*حومه|\()/); if(mc) cityName=mc[1].trim(); }
          const co=title.match(/(\d+(?:[./]\d+)?)\s*شمالی\D*?(\d+(?:[./]\d+)?)\s*شرقی/);
          if(co){lat=lat||co[1].replace('/','.');lon=lon||co[2].replace('/','.');}
        }
        if (rows[2]) { sy = num(rows[2][0]) || sy; qy[name] = num(rows[2][4]); }
        hdr[name] = rows[1] && rows[1][4] ? findH(rows[1][4]) : -1;
        const days = [];
        for (let i = 4; i < rows.length; i++) {
          const r = rows[i];
          if (!r) continue;
          const shamsiDay=num(r[2]), fajr=hm(r[5]);
          if (shamsiDay == null || shamsiDay<1 || shamsiDay>31 || !fajr) continue;
          let miladi = '', wd = '';
          const serial = num(r[4]);
          if (serial > 40000) { const dt = new Date(Math.round((serial - 25569) * 864e5)); miladi = dt.toISOString().slice(0, 10); wd = WD[dt.getUTCDay()]; }
          days.push({ weekday: wd, shamsi: shamsiDay, qamari: r[3] != null ? String(r[3]) : '', miladi,
            sobh: fajr, toloo: hm(r[6]), zohr: hm(r[7]), asr: hm(r[8]), maghreb: hm(r[9]), esha: hm(r[10]) });
        }
        if (days.length) months[name] = days;
      });
      enrichQamari(months, qy, hdr);
      fillDates(months, sy);
      if (!cityName) {
        cityName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ')
          .replace(/اوقات\s*شرعی/gi, '').replace(/تقویم/gi, '').replace(/سال\s*\d{4}/g, '')
          .replace(/[.…]{2,}/g, ' ').replace(/\s+/g, ' ').trim();
      }
      cityName = String(cityName || '').replace(/^(نام\s*شهر|شهر)\s*[:：-]?/,'').trim();
      if (!cityName || /^(اکسل|excel|pdf|اوقات|شرعی)$/i.test(cityName)) cityName = 'شهر جدید';
      return { id: uid(), name: cityName, lat: lat ? toFa(lat) : '', lon: lon ? toFa(lon) : '', year: sy, logoDataUrl: null, months };
    }

    function j2g(jy, jm, jd) {
      jy += 1595;
      let days = -355668 + 365 * jy + ~~(jy / 33) * 8 + ~~(((jy % 33) + 3) / 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
      let gy = 400 * ~~(days / 146097); days %= 146097;
      if (days > 36524) { gy += 100 * ~~(--days / 36524); days %= 36524; if (days >= 365) days++; }
      gy += 4 * ~~(days / 1461); days %= 1461;
      if (days > 365) { gy += ~~((days - 1) / 365); days = (days - 1) % 365; }
      let gd = days + 1, gm;
      const sal = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      for (gm = 0; gm < 13; gm++) { if (gd <= sal[gm]) break; gd -= sal[gm]; }
      return [gy, gm, gd];
    }
    function fillDates(months, year) {
      const WDn = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
      let fmt = null; try { fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }); } catch (e) {}
      MONTH_NAMES.forEach((mn, mi) => (months[mn] || []).forEach(d => {
        if (!d.miladi || d.miladi < '2000') { const [gy, gm, gd] = j2g(year, mi + 1, d.shamsi); d.miladi = `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`; d.weekday = WDn[new Date(Date.UTC(gy, gm - 1, gd)).getUTCDay()]; }
        if (!d.q_month) {
          let o = null; try { o = LUN.of(d.miladi); } catch (e) {}
          if (o) { d.q_day = o.q_day; d.q_month = HIJRI[o.q_month_num - 1]; d.q_month_num = o.q_month_num; d.q_year = o.q_year; d.qamari = String(d.q_day); d.qamari_full = `${d.q_day} ${d.q_month} (${o.q_month_num}) ${o.q_year}`; }
        }
        if (!d.q_month && fmt) {
          const p = Object.fromEntries(fmt.formatToParts(new Date(d.miladi + 'T00:00:00Z')).map(x => [x.type, x.value])), m = +p.month;
          d.q_day = +p.day; d.q_month = HIJRI[m - 1]; d.q_month_num = m; d.q_year = +p.year; d.qamari = String(d.q_day);
          d.qamari_full = `${d.q_day} ${d.q_month} (${m}) ${d.q_year}`;
        }
      }));
    }
    async function parsePdfFile(file) {
      if (!window.pdfjsLib) throw new Error('کتابخانه خواندن PDF بارگذاری نشده است؛ اتصال اینترنت را بررسی کنید.');
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise, allLines = [];
      for (let pn = 1; pn <= pdf.numPages; pn++) {
        const page = await pdf.getPage(pn), tc = await page.getTextContent(), grouped = new Map();
        tc.items.forEach(it => { const y = Math.round(it.transform[5] / 3) * 3; grouped.set(y, (grouped.get(y) || '') + ' ' + it.str); });
        [...grouped.entries()].sort((a,b) => b[0]-a[0]).forEach(x => allLines.push(normFa(x[1]).replace(/\s+/g,' ').trim()));
      }
      const full = allLines.join('\n');
      const meta = extractCityMeta(full, file.name.replace(/\.pdf$/i,'').replace(/[_-]+/g,' ').trim());
      let cityName = meta.cityName;
      if (!cityName) {
        const names = ['کنگان','بوشهر','گله‌دار','گله دار','گناوه','بندرعباس','لار','اوز','لامرد','شیراز','تهران'];
        cityName = names.find(n => full.includes(n)) || '';
      }
      if (!cityName) cityName = file.name.replace(/\.pdf$/i,'').replace(/[_-]+/g,' ').trim() || 'شهر جدید';
      const lat = meta.lat, lon = meta.lon, year = meta.year;
      const months = {}, WD = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه']; let currentMonth = '';
      for (const line of allLines) {
        const mon = MONTH_NAMES.find(m => line.includes(m));
        if (mon && !/\d{1,2}[:٫.]\d{2}/.test(line)) currentMonth = mon;
        const times = [...line.matchAll(/(?:^|\D)(\d{1,2})[:٫.](\d{2})(?=\D|$)/g)].map(m => `${String(+m[1]).padStart(2,'0')}:${m[2]}`);
        const dm = line.match(/^\D{0,12}([۰-۹\d]{1,2})(?=\s|[،؛\-])/);
        if (currentMonth && dm && times.length >= 6) {
          const day = +normFa(dm[1]); if (day < 1 || day > 31) continue;
          if (!months[currentMonth]) months[currentMonth] = [];
          months[currentMonth].push({weekday:WD[months[currentMonth].length%7],shamsi:day,qamari:'',miladi:'',
            sobh:times[0],toloo:times[1],zohr:times[2],asr:times[3],maghreb:times[4],esha:times[5]});
        }
      }
      cityName = cityName.replace(/\b\d{3,4}\b/g, ' ').replace(/\s+/g, ' ').trim() || 'شهر جدید';
      fillDates(months, year);
      return {id:uid(),name:cityName,lat:lat?toFa(lat):'',lon:lon?toFa(lon):'',year,logoDataUrl:null,months,pdfTextExtracted:true};
    }

    // Events
    document.getElementById('citySelect').addEventListener('change', e => switchCity(e.target.value));
    document.getElementById('cityName').addEventListener('change', () => { syncCityFields(); render(); });
    document.getElementById('lat').addEventListener('change', () => { syncCityFields(); render(); });
    document.getElementById('lon').addEventListener('change', () => { syncCityFields(); render(); });

    function paperForView(v) { return v === 'daily' ? 'auto' : v === 'weekly' ? 'a5' : 'a4'; } /* هفتگی A5 افقی، ماهیانه A4 افقی */
    /* v4.16: «خودکار» = اندازهٔ صفحهٔ PDF دقیقاً به اندازهٔ کارت؛ بدون حاشیهٔ سفید اضافه (مثل A6 ثابت نیست) */
    /* v6.0.23: جدول ماهیانه، هفتگی و ماه قمری همیشه افقی (لاندسکیپ) چاپ و خروجی گرفته می‌شود */
    function isLandscapeView(v) { return v === 'monthly' || v === 'weekly' || v === 'qmonth'; }
    function pageCss(size, v) { const o = isLandscapeView(v) ? 'landscape' : 'portrait'; return `@page { size: ${size === 'auto' ? 'A5' : String(size).toUpperCase()} ${o}; margin: 6mm; }`; }
    function pdfSpec(size, cv) {
      if (String(size).toLowerCase() === 'auto') { const w = 110; return { format: [w, Math.round(w * cv.height / cv.width * 10) / 10], orientation: 'p', mg: 0 }; }
      return { format: String(size).toUpperCase(), orientation: (isLandscapeView(state.view) || cv.width > cv.height) ? 'l' : 'p', mg: 6 };
    }
    function applyPaperForView(v) {
      const size = paperForView(v);
      document.getElementById('paperSize').value = size;
      document.getElementById('dynamicPrintStyle').textContent = pageCss(size, v);
    }
    document.getElementById('paperSize').addEventListener('change', e => {
      document.getElementById('dynamicPrintStyle').textContent = pageCss(e.target.value, state.view);
    });
    document.getElementById('viewMode').addEventListener('change', e => {
      state.view = e.target.value;
      if (state.view === 'monthly' && document.getElementById('dispMode').value === 'qamari' && state.qList && state.qList.length) state.view = 'qmonth';
      applyPaperForView(state.view); updateViewVisibility(); render();
    });
    document.getElementById('monthSelect').addEventListener('change', e => {
      state.monthIdx = +e.target.value; state.dayIdx = 0; fillDaySelect(); syncFlat(); render();
    });
    document.getElementById('daySelect').addEventListener('change', e => {
      state.dayIdx = +e.target.value; syncFlat(); render();
    });
    document.getElementById('qMinus').addEventListener('click', () => {
      state.qOffset = Math.max(-1, state.qOffset - 1);
      showOff(); render();
    });
    document.getElementById('qPlus').addEventListener('click', () => {
      state.qOffset = Math.min(1, state.qOffset + 1);
      showOff(); render();
    });
    document.getElementById('btnRefresh').addEventListener('click', () => { syncCityFields(); render(); });
    document.getElementById('btnPrevDay').addEventListener('click', () => goFlat(-1));
    document.getElementById('btnNextDay').addEventListener('click', () => goFlat(1));
    document.getElementById('btnToday').addEventListener('click', goToday);
    { const __r = render; render = function () { __r.apply(this, arguments); try { window.__markDayPick && window.__markDayPick(); window.__dsUpdate && window.__dsUpdate(); } catch (_) {} }; }
    (() => {
      const box = document.querySelector('.day-pick'), pick = document.getElementById('dpPick'), mS = document.getElementById('dpMonth'), dS = document.getElementById('dpDay');
      let mode = '0';
      const isoRel = k => { const t = new Date(); t.setDate(t.getDate() + k); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
      const fillD = () => { const days = getMonthDays(MONTH_NAMES[+mS.value]) || []; dS.innerHTML = days.map((d, i) => `<option value="${i}">${toFa(d.shamsi)} — ${d.weekday}</option>`).join(''); };
      mS.innerHTML = MONTH_NAMES.map((m, i) => `<option value="${i}">${m}</option>`).join('');
      const apply = () => { state.monthIdx = +mS.value; state.dayIdx = +dS.value || 0; syncFlat(); document.getElementById('monthSelect').value = state.monthIdx; fillDaySelect(); document.getElementById('daySelect').value = state.dayIdx; state.view = 'daily'; document.getElementById('viewMode').value = 'daily'; updateViewVisibility(); render(); };
      mS.addEventListener('change', () => { fillD(); dS.value = 0; apply(); });
      dS.addEventListener('change', apply);
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-rel]'); if (!b) return; mode = b.dataset.rel;
        if (mode === 'pick') { pick.style.display = 'inline-flex'; mS.value = state.monthIdx; fillD(); dS.value = state.dayIdx; apply(); }
        else { pick.style.display = 'none'; if (!goDate(isoRel(+mode))) { alert('اوقات این روز در جدول شهر نیست.'); } }
        mark();
      });
      function mark() {
        const cur = (getMonthDays(MONTH_NAMES[state.monthIdx]) || [])[state.dayIdx], iso = cur && cur.miladi; let m = 'pick';
        if (state.view === 'daily' && iso && mode !== 'pick') [-1, 0, 1].forEach(k => { if (iso === isoRel(k)) m = String(k); });
        box.querySelectorAll('[data-rel]').forEach(x => x.classList.toggle('active', x.dataset.rel === (mode === 'pick' ? 'pick' : m)));
      }
      window.__markDayPick = mark;
    })();
    (() => {
      const sel = document.getElementById('dailyStyle'), nm = document.getElementById('dsName');
      const upd2 = () => { const o = sel.options[sel.selectedIndex]; if (o) nm.textContent = o.textContent + ' (' + toFa(sel.selectedIndex + 1) + '/' + toFa(sel.options.length) + ')'; };
      const step = k => { const n = sel.options.length; sel.selectedIndex = (sel.selectedIndex + k + n) % n; sel.dispatchEvent(new Event('change', { bubbles: true })); upd2(); };
      document.getElementById('dsPrev').addEventListener('click', e => { e.preventDefault(); step(-1); });
      document.getElementById('dsNext').addEventListener('click', e => { e.preventDefault(); step(1); });
      window.__dsUpdate = upd2; sel.addEventListener('change', upd2); upd2();
    })();
    document.getElementById('dailyMessage').addEventListener('input', () => { if (state.view === 'daily') render(); });
    document.getElementById('btnSendDay')?.addEventListener('click', async () => {
      state.view = 'daily'; document.getElementById('viewMode').value = 'daily'; updateViewVisibility(); render();
      await wait(150); sendOut();
    });
    document.getElementById('btnDelCity').addEventListener('click', () => removeCity(activeCityId));
    document.getElementById('btnClearCities').addEventListener('click', () => {
      if (!confirm('همه شهرهای بارگذاری‌شده حذف شوند؟ (شهر پیش‌فرض می‌ماند)')) return;
      const def = cities.find(c => c.isDefault) || cities[0];
      cities = def ? [def] : [];
      activeCityId = cities[0] && cities[0].id;
      switchCity(activeCityId);
    });

    const SYS_FONT = "system-ui,'Segoe UI',Tahoma,'Noto Sans Arabic','Noto Naskh Arabic',Roboto,Arial,sans-serif";
    const FONT_STACKS = {
      'System': SYS_FONT,
      'Vazirmatn': "'VazirLocal', 'Vazirmatn', 'Segoe UI', Tahoma, 'Noto Sans Arabic', Roboto, sans-serif",
      'Noto Naskh Arabic': "'Noto Naskh Arabic', 'Segoe UI', Tahoma, serif",
      'Noto Kufi Arabic': "'Noto Kufi Arabic', 'Vazirmatn', 'Segoe UI', Tahoma, sans-serif",
      'Amiri': "'Amiri', 'Noto Naskh Arabic', 'Segoe UI', Tahoma, serif",
      'B Nazanin': "'B Nazanin', 'VazirLocal', 'Vazirmatn', Tahoma, sans-serif",
      'B Titr': "'B Titr', 'B Nazanin', 'Vazirmatn', Tahoma, sans-serif"
    };
    const fontSel = document.getElementById('fontSelect');
    let savedFont = 'Vazirmatn'; try { savedFont = localStorage.getItem('owqat_font') || savedFont; } catch (e) {}
    fontSel.value = FONT_STACKS[savedFont] ? savedFont : 'Vazirmatn';
    document.documentElement.style.setProperty('--app-font', FONT_STACKS[fontSel.value]);
    fontSel.addEventListener('change', () => {
      document.documentElement.style.setProperty('--app-font', FONT_STACKS[fontSel.value] || FONT_STACKS.Vazirmatn);
      try { localStorage.setItem('owqat_font', fontSel.value); } catch(e) {}
    });

    document.querySelectorAll('.theme-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        document.querySelectorAll('.theme-dot').forEach(x => x.classList.remove('active'));
        dot.classList.add('active');
        const t = dot.dataset.t;
        if (t === 'default') document.documentElement.removeAttribute('data-theme');
        else document.documentElement.setAttribute('data-theme', t);
      });
    });

    document.getElementById('logoInput').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const c = getActiveCity(); if (!c) return;
      readLogoFile(f).then(u => { c.logoDataUrl = u; saveToStorage(); render(); });
    });

    async function readLogoFile(file) {
      if (!file) return null;
      const raw = await new Promise((resolve, reject) => { const r = new FileReader(); r.onload = ev => resolve(ev.target.result); r.onerror = reject; r.readAsDataURL(file); });
      try { // کوچک‌کردن تصویر تا حافظهٔ مرورگر پر نشود
        const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = raw; });
        const k = Math.min(1, 320 / Math.max(img.width, img.height)); if (k >= 1 && raw.length < 120000) return raw;
        const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(img.width * k)); cv.height = Math.max(1, Math.round(img.height * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        return /png|svg|gif|webp/i.test(file.type) ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 1);
      } catch (_) { return raw; }
    }

    const importHandler = async e => {
      const files = [...(e.target.files || [])].filter(f => /\.xlsx?$/i.test(f.name) || (/\.pdf$/i.test(f.name) && e.target.id === 'pdfInput'));
      if (!files.length) return;
      const logoFile = document.getElementById('logoWithExcel').files[0];
      let logoData = null;
      try { logoData = await readLogoFile(logoFile); } catch (_) {}
      let lastId = cities.some(c => c.id === activeCityId) ? activeCityId : (cities[0]?.id || null);
      const added = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        try {
          const city = /\.pdf$/i.test(f.name) ? await parsePdfFile(f) : await parseExcelFile(f);
          if (!/\.pdf$/i.test(f.name) && e.target.id !== 'folderInput') saveFileToFolder(f);
          // A city record is valid even when the timetable parser cannot recognize its table.
          city.name = String(city.name || '').trim() || f.name.replace(/\.[^.]+$/, '').replace(/اوقات\s*شرعی/gi, '').trim() || 'شهر جدید';
          city.months = city.months && typeof city.months === 'object' ? city.months : {};
          if (logoData && i === files.length - 1) city.logoDataUrl = logoData;
          const key = v => String(v || '').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/\s+/g,' ').trim().toLowerCase();
          const exists = cities.find(c => key(c.name) === key(city.name));
          if (exists) {
            if (Object.values(city.months).some(a => Array.isArray(a) && a.length)) exists.months = city.months;
            exists.year = city.year || exists.year || 1405;
            if (city.lat) exists.lat = city.lat;
            if (city.lon) exists.lon = city.lon;
            if (city.logoDataUrl) exists.logoDataUrl = city.logoDataUrl;
            lastId = exists.id;
            added.push(exists.name + ' (به‌روزرسانی شد)');
          } else {
            cities.push(city);
            lastId = city.id;
            ensureCityMosques(city);
            const hasTimes = Object.values(city.months).some(a => Array.isArray(a) && a.length);
            added.push(city.name + (city.lat || city.lon ? ' — مختصات: ' + (city.lat || 'نامشخص') + '، ' + (city.lon || 'نامشخص') : ' — مختصات در فایل پیدا نشد') + (hasTimes ? ' — جدول اوقات ثبت شد' : ' — شهر ثبت شد؛ جدول اوقات نیاز به بررسی قالب فایل دارد'));
          }
        } catch (err) {
          added.push(f.name + ' — خطا: ' + (err.message || err));
        }
      }
      if (lastId && cities.some(c => c.id === lastId)) {
        activeCityId = lastId;
        // Update all city controls and the dashboard from the same selected city record.
        renderCityUI();
        switchCity(lastId);
      } else {
        renderCityUI();
      }
      saveToStorage();
      e.target.value = '';
      document.getElementById('logoWithExcel').value = '';
      showInfo(added);
    };
    ['excelInput', 'folderInput', 'pdfInput'].forEach(id => document.getElementById(id).addEventListener('change', importHandler));

    async function captureCard() { const de = document.documentElement, fs0 = de.style.fontSize; de.style.fontSize = ''; try { return await captureCardInner(); } finally { de.style.fontSize = fs0; } }
    async function captureCardInner() {
      const pa = document.getElementById('printArea'), v = state.view, ls = v === 'monthly' || v === 'weekly' || v === 'qmonth';
      const cls = ls ? ['export-ls', v === 'weekly' ? 'export-week' : 'export-month'] : ['export-p'];
      const sy = window.scrollY, appEl = document.querySelector('.app'), wasHidden = appEl.classList.contains('hide-times');
      appEl.classList.remove('hide-times');
      state.exporting = true; pa.classList.add('capturing', ...cls); render(); window.scrollTo(0, 0);
      await new Promise(r => setTimeout(r, 120));
      try { return await captureCardRaw(); }
      finally { pa.classList.remove('capturing', ...cls); state.exporting = false; if (wasHidden) appEl.classList.add('hide-times'); render(); window.scrollTo(0, sy); }
    }
    async function captureCardRaw() {
      if (typeof window.html2canvas !== 'function') throw new Error('کتابخانه ساخت تصویر بارگذاری نشده است. اینترنت را بررسی و صفحه را دوباره باز کنید.');
      if (document.fonts) { try { await Promise.all([document.fonts.load("700 16px 'B Titr'"), document.fonts.load("400 16px 'B Nazanin'"), document.fonts.load("400 16px 'Vazirmatn'")]); } catch (e) {} if (document.fonts.ready) await document.fonts.ready; }
      const pa = document.getElementById('printArea'), w = pa.offsetWidth, h = pa.offsetHeight;
      const scale = Math.max(1.5, Math.min(4, Math.sqrt(26e6 / Math.max(1, w * h))));
      return html2canvas(pa, { scale, useCORS: true, logging: false, backgroundColor: '#fffef9', imageTimeout: 15000, windowWidth: Math.max(1100, w + 200), scrollX: 0, scrollY: 0 });
    }
    document.getElementById('btnJpg').addEventListener('click', e => {
      const preview = window.open('', '_blank');
      busy(e.target, async () => {
        const c = await captureCard(), blob = await new Promise(resolve => c.toBlob(resolve, 'image/jpeg', .94));
        if (!blob) throw new Error('ساخت تصویر ناموفق بود.');
        const url = URL.createObjectURL(blob);
        if (preview) { preview.document.title = 'پیش‌نمایش تصویر اوقات شرعی'; preview.location.href = url; }
        else { const a = document.createElement('a'); a.href = url; a.download = fileBase() + '-' + state.view + '.jpg'; a.click(); }
      }).catch(err => { if (preview && !preview.closed) preview.close(); alert('خطا در نمایش JPG: ' + err.message); });
    });
    document.getElementById('btnPdf').addEventListener('click', e => {
      const preview = window.open('', '_blank');
      busy(e.target, async () => {
        if (!window.jspdf || !window.jspdf.jsPDF) throw new Error('کتابخانه PDF بارگذاری نشده است. اتصال اینترنت را بررسی کنید.');
        const c = await captureCard(), pdf = pdfAdd(null, c), blob = pdf.output('blob'), url = URL.createObjectURL(blob);
        if (preview) { preview.document.title = 'پیش‌نمایش PDF اوقات شرعی'; preview.location.href = url; }
        else pdf.save(fileBase() + '-' + state.view + '.pdf');
      }).catch(err => { if (preview && !preview.closed) preview.close(); alert('خطا در نمایش PDF: ' + err.message); });
    });
    document.getElementById('btnPdfAll').addEventListener('click', async e => {
      const btn = e.target, label = btn.textContent, orig = activeCityId, { jsPDF } = window.jspdf;
      let pdf = null; btn.disabled = true; const ovp = ovStart(btn);
      try {
        for (let i = 0; i < cities.length; i++) {
          ovp.say(`در حال ساخت… ${toFa(i + 1)}/${toFa(cities.length)}`);
          switchCity(cities[i].id);
          await new Promise(r => setTimeout(r, 200));
          const c = await captureCard();
          pdf = pdfAdd(pdf, c);
        }
        if (pdf) pdf.save(`owqat-v${APP_VERSION}-all-cities-${state.view}.pdf`);
      } catch (err) { alert('خطا در ساخت PDF شهرها: ' + err.message); } finally { ovp.end(); switchCity(orig); btn.textContent = label; btn.disabled = false; }
    });
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const VIEWS = ['daily', 'weekly', 'monthly'], VIEW_FA = { daily: 'روزانه', weekly: 'هفتگی', monthly: 'ماهیانه' };
    async function captureView(v) {
      if (v === 'monthly' && document.getElementById('dispMode').value === 'qamari' && state.qList && state.qList.length) v = 'qmonth';
      state.view = v; document.getElementById('viewMode').value = v === 'qmonth' ? 'monthly' : v; applyPaperForView(v); updateViewVisibility(); render();
      await wait(250); return captureCard();
    }
    function pdfAdd(pdf, cv) {
      const { jsPDF } = window.jspdf, sp = pdfSpec(document.getElementById('paperSize').value || paperForView(state.view), cv);
      if (!pdf) pdf = new jsPDF({ unit: 'mm', format: sp.format, orientation: sp.orientation });
      else pdf.addPage(sp.format, sp.orientation);
      const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), margin = sp.mg ? 5 : 0;
      const scale = Math.min((W - margin * 2) / cv.width, (H - margin * 2) / cv.height);
      const w = cv.width * scale, h = cv.height * scale;
      pdf.addImage(cv.toDataURL('image/jpeg', 1), 'JPEG', (W - w) / 2, (H - h) / 2, w, h);
      return pdf;
    }
    const fileBase = () => { const c = getActiveCity(); return `owqat-v${APP_VERSION}-${((c && c.name) || 'city').replace(/\s+/g, '-')}-${curYear()}`; };
    /* v4.16.1: به‌جای تغییر متن دکمه به «در حال ساخت…»، همان کادر پیشرفت جای دکمه می‌نشیند */
    function ovStart(btn) {
      const box = document.createElement('div'); box.className = 'busy-inline';
      box.innerHTML = '<div class="lbl">در حال ساخت…</div><div class="trk"><div class="fill" style="width:4%"></div></div>';
      const lb = box.querySelector('.lbl'), f = box.querySelector('.fill'); let p = 4, shown = false;
      if (btn && btn.parentNode && btn.offsetParent !== null) { btn.parentNode.insertBefore(box, btn); btn.style.display = 'none'; shown = true; }
      else { const ov = document.getElementById('busyOv'); ov.querySelector('.lbl').textContent = 'در حال ساخت…'; ov.classList.add('on'); }
      const tm = setInterval(() => { p += (92 - p) * 0.05; f.style.width = p.toFixed(1) + '%'; }, 250);
      return {
        say(t) { lb.textContent = t; },
        end() { clearInterval(tm); f.style.width = '100%'; setTimeout(() => { box.remove(); if (btn) btn.style.display = ''; document.getElementById('busyOv').classList.remove('on'); }, 350); }
      };
    }
    async function busy(btn, fn) {
      const ov = ovStart(btn);
      const label = btn.textContent, s = { v: state.view, m: state.monthIdx, d: state.dayIdx, c: activeCityId, q: state.qList };
      btn.disabled = true;
      try { await fn(t => { ov.say(t); }); }
      catch (err) { alert('خطا در ساخت خروجی: ' + err.message); }
      finally { ov.end();
        if (activeCityId !== s.c) switchCity(s.c);
        state.monthIdx = s.m; state.dayIdx = s.d; state.view = s.v; state.qList = s.q;
        document.getElementById('monthSelect').value = s.m; fillDaySelect(); document.getElementById('daySelect').value = s.d;
        document.getElementById('viewMode').value = s.v; syncFlat(); updateViewVisibility(); render();
        btn.textContent = label; btn.disabled = false;
      }
    }
    document.getElementById('btnJpg3').addEventListener('click', e => busy(e.target, async say => {
      for (const v of VIEWS) {
        say(VIEW_FA[v] + '…');
        const cv = await captureView(v), a = document.createElement('a');
        a.download = `${fileBase()}-${v}.jpg`; a.href = cv.toDataURL('image/jpeg', 1); a.click(); await wait(500);
      }
    }));
    document.getElementById('btnPdf3').addEventListener('click', e => busy(e.target, async say => {
      let pdf = null;
      for (const v of VIEWS) { say(VIEW_FA[v] + '…'); pdf = pdfAdd(pdf, await captureView(v)); }
      pdf.save(`${fileBase()}-all-views.pdf`);
    }));
    document.getElementById('btnPdfEach').addEventListener('click', e => busy(e.target, async say => {
      for (let i = 0; i < cities.length; i++) {
        switchCity(cities[i].id); await wait(200);
        let pdf = null;
        for (const v of VIEWS) { say(`${toFa(i + 1)}/${toFa(cities.length)} ${VIEW_FA[v]}…`); pdf = pdfAdd(pdf, await captureView(v)); }
        pdf.save(`${fileBase()}-all-views.pdf`); await wait(700);
      }
    }));
    /* ===== v1.6: calendar, messages, mosques, send ===== */
    const LS = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const LSset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    let msgs = LS('owqat_msgs', ['«إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا» — نماز بر مؤمنان فریضه‌ای زمان‌دار است']);
    let mosques = LS('owqat_mosques', []);
    let mosqueId = LS('owqat_mosque_active', '');
    let specialDays = LS('owqat_special_days', []);
    let selectedOfficialEvents = LS('owqat_selected_official_events', []);
    const esc = s => String(s).replace(/[&<>\"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' }[c]));

    /* ===== v4.3.0: ۲۰۰ پیام آمادهٔ چرخشی + پیام مناسبت‌ها ===== */
    const BANK_CATS = ['تشویق به نماز', 'راستگویی', 'امانت‌داری', 'صداقت', 'وفای به عهد', 'جملات انگیزشی'];
    const BANK = [["«إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا» — نماز بر مؤمنان فریضه‌ای وقت‌دار است. (نساء: ۱۰۳)", "«حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ» — بر همهٔ نمازها و نماز میانه مواظبت کنید. (بقره: ۲۳۸)", "«وَأَقِمِ الصَّلَاةَ لِذِكْرِي» — نماز را برای یاد من برپا دار. (طه: ۱۴)", "«إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ» — نماز از زشتی و ناپسندی بازمی‌دارد. (عنکبوت: ۴۵)", "«وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ» — از صبر و نماز یاری بجویید. (بقره: ۴۵)", "«قَدْ أَفْلَحَ الْمُؤْمِنُونَ * الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ» — مؤمنانی رستگارند که در نمازشان خشوع دارند. (مؤمنون: ۱-۲)", "«وَأْمُرْ أَهْلَكَ بِالصَّلَاةِ وَاصْطَبِرْ عَلَيْهَا» — خانواده‌ات را به نماز فرمان بده و خود بر آن شکیبا باش. (طه: ۱۳۲)", "«إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا» — نماز بامداد را فرشتگان شاهدند. (اسراء: ۷۸)", "«فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ وَحِينَ تُصْبِحُونَ» — خدا را در شامگاه و بامداد تسبیح گویید. (روم: ۱۷)", "«وَارْكَعُوا مَعَ الرَّاكِعِينَ» — با رکوع‌کنندگان رکوع کنید؛ نماز جماعت را قدر بدانید. (بقره: ۴۳)", "«فَخَلَفَ مِن بَعْدِهِمْ خَلْفٌ أَضَاعُوا الصَّلَاةَ» — پس از آنان نسلی آمدند که نماز را ضایع کردند. (مریم: ۵۹)", "«رِجَالٌ لَّا تُلْهِيهِمْ تِجَارَةٌ وَلَا بَيْعٌ عَن ذِكْرِ اللَّهِ وَإِقَامِ الصَّلَاةِ» — مردانی که داد و ستد، آنان را از یاد خدا و نماز غافل نمی‌کند. (نور: ۳۷)", "پیامبر ﷺ فرمود: نمازهای پنجگانه، کفارهٔ گناهان میان خود هستند، به شرط آنکه از گناهان کبیره دوری شود. (مسلم)", "پیامبر ﷺ فرمود: اگر بر در خانهٔ یکی از شما نهری جاری باشد و هر روز پنج بار در آن شست‌وشو کند، آیا چرکی بر او می‌ماند؟ نمازهای پنجگانه چنین‌اند؛ خدا با آن‌ها خطاها را می‌زداید. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که دو نماز خنک‌وقت (صبح و عصر) را بخواند، وارد بهشت می‌شود. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که نماز صبح را بخواند، در پناه خداست. (مسلم)", "پیامبر ﷺ فرمود: هر که نماز عشاء را با جماعت بخواند، گویی نیمی از شب را به عبادت ایستاده، و هر که صبح را با جماعت بخواند، گویی همهٔ شب را. (مسلم)", "پیامبر ﷺ فرمود: هر که نماز عصر از او فوت شود، گویی خانواده و مالش را از دست داده است. (بخاری و مسلم)", "پیامبر ﷺ فرمود: نخستین چیزی که روز قیامت از بندهٔ مؤمن حساب می‌شود، نماز اوست. (ترمذی و ابوداود)", "پیامبر ﷺ فرمود: «روشنی چشم من در نماز نهاده شده است.» (نسائی و احمد)", "پیامبر ﷺ به بلال فرمود: «ای بلال، اقامه بگو و ما را با نماز آسوده کن.» (ابوداود)", "پیامبر ﷺ فرمود: نماز جماعت بر نماز تنها، بیست‌وهفت درجه برتری دارد. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که صبح یا شام به مسجد برود، خدا هر بار برای او در بهشت مهمانی آماده می‌کند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که چون وضوی من وضو بگیرد و دو رکعت نماز با حضور قلب بخواند، گناهان گذشته‌اش آمرزیده می‌شود. (بخاری و مسلم)", "پیامبر ﷺ فرمود: «نماز نور است.» (مسلم)", "پیامبر ﷺ فرمود: محبوب‌ترین کار نزد خدا، نماز در اول وقت آن است. (بخاری و مسلم)", "پیامبر ﷺ فرمود: کسانی را که در تاریکی شب به سوی مسجد می‌روند، به نور کامل روز قیامت مژده بده. (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: چون اذان را شنیدید، مانند مؤذن بگویید. (بخاری و مسلم)", "پیامبر ﷺ فرمود: دعا میان اذان و اقامه رد نمی‌شود؛ این فرصت را غنیمت بشمار. (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: اگر مردم می‌دانستند در اذان و صف اول چه پاداشی است، برای رسیدن به آن قرعه می‌کشیدند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: دو رکعت سنت فجر از دنیا و آنچه در آن است بهتر است. (مسلم)", "پیامبر ﷺ فرمود: هر که در شبانه‌روز دوازده رکعت نماز سنت بخواند، خدا برایش در بهشت خانه‌ای می‌سازد. (مسلم)", "پیامبر ﷺ فرمود: «نماز بخوانید همان‌گونه که مرا نماز می‌خوانید می‌بینید.» (بخاری)", "پیامبر ﷺ فرمود: نزدیک‌ترین حالت بنده به پروردگارش در سجده است؛ پس در آن بسیار دعا کنید. (مسلم)", "پیامبر ﷺ فرمود: «پاکیزگی نیمی از ایمان است.» (مسلم)", "پیامبر ﷺ فرمود: «کلید نماز طهارت است.» (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: سنگین‌ترین نماز بر منافقان، نماز عشاء و صبح است؛ اگر پاداش آن‌ها را می‌دانستند، حتی خزیده می‌آمدند. (بخاری و مسلم)", "عمر بن خطاب: مهم‌ترین کار شما نزد من نماز است؛ هر که آن را پاس دارد دینش را پاس داشته و هر که تباهش کند، دیگر چیزها را تباه‌تر خواهد کرد. (موطأ مالک)", "حسن بصری: ای فرزند آدم! تو جز شماری روز نیستی؛ هرگاه روزی بگذرد، پاره‌ای از تو رفته است. پس وقت نماز را غنیمت بشمار. (حلیة الأولیاء)", "عبدالله بن مسعود: هر که دوست دارد فردا خدا را مسلمان ملاقات کند، بر این نمازها هر جا ندا داده می‌شود مواظبت کند؛ که آن‌ها از راه‌های هدایت است. (مسلم)"], ["«يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَكُونُوا مَعَ الصَّادِقِينَ» — ای مؤمنان! از خدا پروا کنید و با راستگویان باشید. (توبه: ۱۱۹)", "«هَٰذَا يَوْمُ يَنفَعُ الصَّادِقِينَ صِدْقُهُمْ» — امروز روزی است که راستی راستگویان به آنان سود می‌رساند. (مائده: ۱۱۹)", "«اتَّقُوا اللَّهَ وَقُولُوا قَوْلًا سَدِيدًا» — از خدا پروا کنید و سخن درست و استوار بگویید. (احزاب: ۷۰)", "«وَاجْتَنِبُوا قَوْلَ الزُّورِ» — از سخن دروغ و ناحق دوری کنید. (حج: ۳۰)", "«وَلَا تَلْبِسُوا الْحَقَّ بِالْبَاطِلِ وَتَكْتُمُوا الْحَقَّ» — حق را با باطل نیامیزید و حقیقت را پنهان مکنید. (بقره: ۴۲)", "«وَلَا تَكْتُمُوا الشَّهَادَةَ» — شهادت را پنهان نکنید. (بقره: ۲۸۳)", "«وَإِذَا قُلْتُمْ فَاعْدِلُوا وَلَوْ كَانَ ذَا قُرْبَىٰ» — چون سخن می‌گویید عدالت کنید، هرچند دربارهٔ خویشاوند باشد. (انعام: ۱۵۲)", "«وَالَّذِينَ لَا يَشْهَدُونَ الزُّورَ» — بندگان خدا کسانی‌اند که در مجلس باطل و دروغ حاضر نمی‌شوند. (فرقان: ۷۲)", "«إِنَّمَا يَفْتَرِي الْكَذِبَ الَّذِينَ لَا يُؤْمِنُونَ بِآيَاتِ اللَّهِ» — تنها کسانی دروغ می‌بندند که به آیات خدا ایمان ندارند. (نحل: ۱۰۵)", "«رَبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ وَأَخْرِجْنِي مُخْرَجَ صِدْقٍ» — پروردگارا، مرا با راستی در آور و با راستی بیرون بر. (اسراء: ۸۰)", "«وَاجْعَل لِّي لِسَانَ صِدْقٍ فِي الْآخِرِينَ» — پروردگارا، برایم در آیندگان زبان راستی قرار ده. (شعراء: ۸۴)", "«وَلَا تَقْفُ مَا لَيْسَ لَكَ بِهِ عِلْمٌ» — از آنچه بدان آگاهی نداری پیروی مکن. (اسراء: ۳۶)", "«إِن جَاءَكُمْ فَاسِقٌ بِنَبَإٍ فَتَبَيَّنُوا» — اگر فاسقی خبری برایتان آورد، نخست تحقیق کنید. (حجرات: ۶)", "«مَّا يَلْفِظُ مِن قَوْلٍ إِلَّا لَدَيْهِ رَقِيبٌ عَتِيدٌ» — هیچ سخنی بر زبان نمی‌آید جز آنکه نگهبانی آماده نزد اوست. (ق: ۱۸)", "«وَالَّذِي جَاءَ بِالصِّدْقِ وَصَدَّقَ بِهِ أُولَٰئِكَ هُمُ الْمُتَّقُونَ» — آنان که راستی آوردند و آن را باور کردند، همان پرهیزگارانند. (زمر: ۳۳)", "پیامبر ﷺ فرمود: بر شما باد راستگویی! که راستی به نیکی راه می‌برد و نیکی به بهشت. و بنده همواره راست می‌گوید تا نزد خدا «صدّیق» نوشته شود. (بخاری و مسلم)", "پیامبر ﷺ فرمود: از دروغ بپرهیزید! که دروغ به بدکاری می‌کشاند و بدکاری به آتش؛ و بنده همواره دروغ می‌گوید تا نزد خدا «دروغگو» نوشته شود. (بخاری و مسلم)", "پیامبر ﷺ فرمود: «آنچه تو را به تردید می‌افکند رها کن و به سوی آنچه تردید ندارد برو؛ که راستی آرامش است و دروغ تردید.» (ترمذی)", "پیامبر ﷺ فرمود: وای بر کسی که برای خنداندن مردم دروغ بگوید؛ وای بر او، باز هم وای بر او! (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: برای دروغگو بودن همین بس که هر آنچه می‌شنود بازگو کند. (مسلم)", "پیامبر ﷺ فرمود: بازرگان راستگوی امانت‌دار، در قیامت با پیامبران، صدّیقان و شهیدان است. (ترمذی)", "پیامبر ﷺ فرمود: خریدار و فروشنده تا جدا نشده‌اند اختیار دارند؛ اگر راست بگویند و عیب را روشن کنند، در معاملهٔ‌شان برکت می‌یابند و اگر پنهان کنند و دروغ بگویند، برکتش از میان می‌رود. (بخاری و مسلم)", "پیامبر ﷺ فرمود: من ضامن خانه‌ای در میان بهشتم برای کسی که دروغ را ترک کند، هرچند شوخی باشد. (ابوداود)", "پیامبر ﷺ فرمود: هر که عمداً بر من دروغ ببندد، جایگاهش را در آتش آماده کند. (بخاری و مسلم)", "ابوسفیان دربارهٔ دیدارش با هرقل گفت: به خدا اگر از بدنامی دروغگویی نمی‌ترسیدم، دربارهٔ پیامبر ﷺ دروغ می‌گفتم. (بخاری)", "پیش از بعثت، مردم مکه پیامبر ﷺ را «الصادق الأمین» (راستگوی امین) می‌نامیدند. (سیرهٔ نبوی)", "ابوبکر صدیق: بر شما باد راستگویی! که راستی با نیکی همراه است و هر دو در بهشت‌اند؛ و از دروغ بپرهیزید که با بدکاری همراه است و هر دو در آتش. (مسند احمد)", "عمر بن خطاب: به نماز و روزهٔ کسی ننگرید؛ بنگرید به آنکه چون سخن گوید راست می‌گوید، چون امین شمرده شود ادا می‌کند و چون به شبهه رسد پرهیز می‌کند. (منسوب به عمر)", "عمر بن عبدالعزیز: هر که سخن خود را جزو عمل خود بشمارد، جز در آنچه به کارش می‌آید کم‌گو می‌شود. (حلیة الأولیاء)", "امام غزالی در «احیاء علوم الدین» راستی را فراتر از گفتار می‌داند: راستی در نیت، در عزم، در وفا به آن عزم و در عمل نیز هست.", "ابن قیّم جوزیه: راستی بزرگ‌ترین منزل رهروان راه حق است که همهٔ منزل‌های دیگر از آن می‌روید. (مدارج السالکین)", "امام نووی برای راستگویی در «ریاض الصالحین» بابی جداگانه گشوده و آن را با آیات قرآن آغاز کرده است.", "سعدی: «راستی موجب رضای خداست؛ کس ندیدم که گم شد از ره راست.»", "کعب بن مالک دربارهٔ توبهٔ خود پس از تبوک گفت: خدا مرا تنها به راستگویی نجات داد؛ و تا زنده‌ام جز راست نخواهم گفت. (بخاری و مسلم)", "پیامبر ﷺ فرمود: بنده گاهی سخنی می‌گوید و در آن نمی‌اندیشد، و همان او را دورتر از فاصلهٔ مشرق و مغرب در آتش می‌افکند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که به خدا و روز آخرت ایمان دارد، سخن نیک بگوید یا خاموش بماند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: آیا شما را از بزرگ‌ترین گناهان کبیره آگاه کنم؟ ... و گواهی دروغ. و آن‌قدر این را تکرار کرد که گفتیم کاش خاموش شود. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که سخنی از من نقل کند و گمان دارد دروغ است، خودش یکی از دروغگویان است. (مسلم)", "«وَالصَّادِقِينَ وَالصَّادِقَاتِ» — مردان و زنان راستگو؛ خدا برایشان آمرزش و پاداشی بزرگ آماده کرده است. (احزاب: ۳۵)", "«لِيَجْزِيَ اللَّهُ الصَّادِقِينَ بِصِدْقِهِمْ» — تا خدا راستگویان را به راستی‌شان پاداش دهد. (احزاب: ۲۴)"], ["«إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا» — خدا فرمان می‌دهد که امانت‌ها را به صاحبانش بازگردانید. (نساء: ۵۸)", "«وَالَّذِينَ هُمْ لِأَمَانَاتِهِمْ وَعَهْدِهِمْ رَاعُونَ» — و آنان که امانت‌ها و پیمان‌های خود را پاس می‌دارند. (مؤمنون: ۸)", "«لَا تَخُونُوا اللَّهَ وَالرَّسُولَ وَتَخُونُوا أَمَانَاتِكُمْ» — به خدا و پیامبر و امانت‌های خود خیانت نکنید. (انفال: ۲۷)", "«إِنَّ خَيْرَ مَنِ اسْتَأْجَرْتَ الْقَوِيُّ الْأَمِينُ» — بهترین کسی که به کار می‌گیری، توانمند و امین است. (قصص: ۲۶)", "«إِنِّي لَكُمْ رَسُولٌ أَمِينٌ» — من برای شما فرستاده‌ای امینم؛ این شعار همهٔ پیامبران بود. (شعراء: ۱۰۷)", "«اجْعَلْنِي عَلَىٰ خَزَائِنِ الْأَرْضِ ۖ إِنِّي حَفِيظٌ عَلِيمٌ» — یوسف علیه‌السلام: مرا بر خزانه‌ها بگمار که نگهبانی دانا هستم. (یوسف: ۵۵)", "«فَلْيُؤَدِّ الَّذِي اؤْتُمِنَ أَمَانَتَهُ وَلْيَتَّقِ اللَّهَ رَبَّهُ» — آنکه امین شمرده شده، امانتش را ادا کند و از خدا بترسد. (بقره: ۲۸۳)", "«إِنَّا عَرَضْنَا الْأَمَانَةَ عَلَى السَّمَاوَاتِ وَالْأَرْضِ وَالْجِبَالِ فَأَبَيْنَ أَن يَحْمِلْنَهَا» — بار امانت چنان سنگین است که آسمان‌ها و کوه‌ها از برداشتنش سر باز زدند. (احزاب: ۷۲)", "«إِنَّ اللَّهَ لَا يُحِبُّ الْخَائِنِينَ» — خدا خیانتکاران را دوست ندارد. (انفال: ۵۸)", "«وَمَن يَغْلُلْ يَأْتِ بِمَا غَلَّ يَوْمَ الْقِيَامَةِ» — هر که خیانت کند، آنچه را به خیانت برده در قیامت می‌آورد. (آل عمران: ۱۶۱)", "«وَلَا تَقْرَبُوا مَالَ الْيَتِيمِ إِلَّا بِالَّتِي هِيَ أَحْسَنُ» — به مال یتیم جز به نیکوترین شیوه نزدیک نشوید. (انعام: ۱۵۲)", "«وَيْلٌ لِّلْمُطَفِّفِينَ» — وای بر کم‌فروشان. (مطففین: ۱)", "«وَلَا تَأْكُلُوا أَمْوَالَكُم بَيْنَكُم بِالْبَاطِلِ» — اموال یکدیگر را به ناحق نخورید. (بقره: ۱۸۸)", "«وَأَنَّ اللَّهَ لَا يَهْدِي كَيْدَ الْخَائِنِينَ» — خدا نیرنگ خیانتکاران را به هدف نمی‌رساند. (یوسف: ۵۲)", "«إِنَّ اللَّهَ لَا يُحِبُّ مَن كَانَ خَوَّانًا أَثِيمًا» — خدا خیانتکار گناهکار را دوست ندارد. (نساء: ۱۰۷)", "پیامبر ﷺ فرمود: امانت را به کسی که تو را امین شمرده بازگردان و به کسی که به تو خیانت کرده، خیانت مکن. (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: کسی که امانتداری ندارد ایمان ندارد، و کسی که پیمان‌داری ندارد دین ندارد. (مسند احمد)", "پیامبر ﷺ فرمود: «مجالس امانت است.» سخنان مجلس را فاش مکن. (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: «مشورت‌شونده امین است.» (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: چون امانت ضایع شود، منتظر قیامت باش. پرسیدند: چگونه ضایع می‌شود؟ فرمود: وقتی کار به دست نااهل سپرده شود. (بخاری)", "پیامبر ﷺ فرمود: همهٔ شما نگهبان هستید و همه دربارهٔ زیردستان خود مسئول. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که از ما را بر کاری گماریم و او سوزنی یا کمتر را پنهان کند، آن خیانت است و روز قیامت آن را می‌آورد. (مسلم)", "پیامبر ﷺ فرمود: بر دست است آنچه گرفته تا آن را بازگرداند. (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: هر که وجبی از زمین را به ستم بگیرد، روز قیامت آن را تا هفت طبقهٔ زمین بر گردنش می‌اندازند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: مال هیچ مسلمانی جز با رضایت خاطرش حلال نیست. (مسند احمد)", "پیامبر ﷺ فرمود: هر حاکمی که رعیتش را فریب دهد و بمیرد، خدا بهشت را بر او حرام می‌کند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: چهار چیز اگر در تو باشد، از دنیا هرچه از دست دهی زیانی نداری: پاس‌داشتن امانت، راستگویی، اخلاق نیکو و پاکی در خوراک. (مسند احمد)", "پیامبر ﷺ فرمود: شش چیز را از خود ضمانت کنید تا بهشت را برایتان ضمانت کنم: چون سخن گویید راست بگویید، چون وعده دهید وفا کنید، چون امین شمرده شوید ادا کنید، دامن خود را پاک نگه دارید، چشم فرو بندید و دست از ستم بازدارید. (مسند احمد)", "در مکه کافران نیز امانت‌های خود را نزد پیامبر ﷺ می‌گذاشتند؛ و هنگام هجرت، علی رضی‌الله‌عنه را برای بازگرداندن آن‌ها به جا گذاشت. (سیرهٔ ابن هشام)", "پیامبر ﷺ فرمود: هر امتی امینی دارد و امین این امت ابوعبیدهٔ بن جراح است. (بخاری و مسلم)", "عمر بن خطاب: اگر شتری کنار فرات تلف شود، می‌ترسم خدا از من بازخواست کند. — مسئولیت‌پذیری یعنی امانت‌داری. (منسوب به عمر)", "پیامبر ﷺ فرمود: «پناه می‌برم به تو از خیانت، که بد همراهی است.» (ابوداود)", "پیامبر ﷺ فرمود: هر که کار مسلمانان را به عهده گیرد و در برابر نیاز آنان در را ببندد، خدا نیز در برابر نیاز او در را می‌بندد. (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: هر که با سوگند، حق مسلمانی را بربایید، خدا آتش را بر او واجب و بهشت را بر او حرام می‌کند. (مسلم)", "سه نفری که در غار گرفتار شدند، به اخلاص خود توسل جستند؛ یکی مزد کارگر را سال‌ها با سود نگه داشت و تمام آن را به او بازگرداند، و خدا گشایش داد. (بخاری و مسلم)", "پیامبر ﷺ فرمود: قدم‌های بنده در قیامت از جا برنمی‌خیزد تا بپرسند: عمرش را در چه گذراند، و مالش را از کجا آورد و در چه خرج کرد. (ترمذی)", "پیامبر ﷺ فرمود: خزانه‌دار امین مسلمانی که آنچه را فرمان یافته با رضایت و کامل می‌دهد، یکی از دو صدقه‌دهنده است. (بخاری و مسلم)", "عمر بن خطاب: خود را پیش از آنکه به حساب شما رسیدگی شود، حسابرسی کنید. (ترمذی، موقوف)", "پیامبر ﷺ فرمود: «عاریه باید بازگردانده شود.» (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: جان مؤمن به قرضش آویخته است تا ادا شود. (ترمذی و ابن ماجه)"], ["«وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ» — جز این فرمان نیافته‌اند که خدا را با اخلاص عبادت کنند. (بینه: ۵)", "«قُلْ إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ» — بگو: نماز و عبادت و زندگی و مرگ من برای خدا، پروردگار جهانیان است. (انعام: ۱۶۲)", "«فَاعْبُدِ اللَّهَ مُخْلِصًا لَّهُ الدِّينَ» — خدا را با اخلاص در دین بندگی کن. (زمر: ۲)", "«وَأَوْفُوا الْكَيْلَ إِذَا كِلْتُمْ وَزِنُوا بِالْقِسْطَاسِ الْمُسْتَقِيمِ» — چون پیمانه می‌کنید تمام بدهید و با ترازوی درست بسنجید. (اسراء: ۳۵)", "«وَلَا تَبْخَسُوا النَّاسَ أَشْيَاءَهُمْ» — از حق مردم نکاهید. (هود: ۸۵)", "«كُونُوا قَوَّامِينَ لِلَّهِ شُهَدَاءَ بِالْقِسْطِ» — برای خدا برپادارندهٔ عدالت و گواه به داد باشید. (مائده: ۸)", "«إِنَّ اللَّهَ يَأْمُرُ بِالْعَدْلِ وَالْإِحْسَانِ» — خدا به عدل و نیکوکاری فرمان می‌دهد. (نحل: ۹۰)", "«الَّذِينَ إِذَا اكْتَالُوا عَلَى النَّاسِ يَسْتَوْفُونَ * وَإِذَا كَالُوهُمْ أَو وَّزَنُوهُمْ يُخْسِرُونَ» — آنان که از مردم کامل می‌گیرند و به مردم کم می‌دهند. (مطففین: ۲-۳)", "«فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ» — هر که ذره‌ای نیکی کند، آن را می‌بیند. (زلزله: ۷)", "«يَعْلَمُ خَائِنَةَ الْأَعْيُنِ وَمَا تُخْفِي الصُّدُورُ» — خدا نگاه خیانتکار و آنچه دل‌ها نهان دارند می‌داند. (غافر: ۱۹)", "«لَا تُبْطِلُوا صَدَقَاتِكُم بِالْمَنِّ وَالْأَذَىٰ كَالَّذِي يُنفِقُ مَالَهُ رِئَاءَ النَّاسِ» — صدقه‌هایتان را با منت و آزار و ریا باطل نکنید. (بقره: ۲۶۴)", "«فَوَيْلٌ لِّلْمُصَلِّينَ * الَّذِينَ هُمْ عَن صَلَاتِهِمْ سَاهُونَ * الَّذِينَ هُمْ يُرَاءُونَ» — وای بر نمازگزارانی که نمازشان را به ریا می‌خوانند. (ماعون: ۴-۶)", "«أَلَا لِلَّهِ الدِّينُ الْخَالِصُ» — آگاه باشید که دین خالص از آنِ خداست. (زمر: ۳)", "«وَقُولُوا لِلنَّاسِ حُسْنًا» — با مردم نیکو سخن بگویید. (بقره: ۸۳)", "«يَوْمَ تُبْلَى السَّرَائِرُ» — روزی که رازهای نهان آشکار می‌شود. (طارق: ۹)", "پیامبر ﷺ فرمود: همانا اعمال به نیت‌هاست و برای هر کس همان است که نیت کرده است. (بخاری و مسلم)", "پیامبر ﷺ فرمود: «دین، خیرخواهی است.» برای خدا، کتاب او، پیامبر، پیشوایان مسلمانان و همهٔ مردم. (مسلم)", "پیامبر ﷺ فرمود: هر که ما را فریب دهد از ما نیست. (مسلم)", "پیامبر ﷺ فرمود: پیامبر ﷺ بر توده‌ای غله گذشت، دست در آن کرد و تری یافت؛ فرمود: چرا آن را بالای غله نگذاشتی تا مردم ببینند؟ هر که فریب دهد از من نیست. (مسلم)", "پیامبر ﷺ فرمود: خدا به صورت‌ها و مال‌های شما نمی‌نگرد، بلکه به دل‌ها و کردارتان می‌نگرد. (مسلم)", "پیامبر ﷺ فرمود: در بدن پاره‌گوشتی است که اگر درست باشد همهٔ بدن درست است و اگر تباه شود همهٔ بدن تباه می‌شود؛ آگاه باشید که آن دل است. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر کجا باشی از خدا پروا کن، پس از بدی نیکی را پی‌اش بیاور تا آن را بزداید، و با مردم خوش‌خلق باش. (ترمذی)", "پیامبر ﷺ فرمود: هیچ‌یک از شما ایمان نمی‌آورد تا برای برادرش همان را دوست بدارد که برای خود دوست دارد. (بخاری و مسلم)", "پیامبر ﷺ فرمود: مسلمان کسی است که مسلمانان از زبان و دستش در امان باشند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: خدا پاک است و جز پاک را نمی‌پذیرد. (مسلم)", "پیامبر ﷺ فرمود: خدا رحمت کند مردی را که در خرید و فروش و مطالبهٔ حق خود، آسان‌گیر باشد. (بخاری)", "پیامبر ﷺ فرمود: هر که مردم را سپاس نگوید، خدا را سپاس نگفته است. (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: همانا بهترین شما خوش‌اخلاق‌ترین شماست. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هیچ چیز در ترازوی مؤمن در قیامت سنگین‌تر از اخلاق نیکو نیست. (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: «سخن پاکیزه صدقه است.» (بخاری و مسلم)", "پیامبر ﷺ فرمود: لبخند تو در روی برادرت صدقه است. (ترمذی)", "پیامبر ﷺ فرمود: مَثَل همنشین نیک و بد، چون عطرفروش و آهنگر است؛ یکی بوی خوش می‌دهد و دیگری جامه‌ات را می‌سوزاند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: آسان بگیرید و سخت نگیرید. (بخاری و مسلم)", "پیامبر ﷺ فرمود: خدا بندهٔ پرهیزگار، بی‌نیاز و پنهان‌کار را دوست دارد. (مسلم)", "پیامبر ﷺ فرمود: هر که برای شهرت کاری کند، خدا او را رسوا می‌کند؛ و هر که ریا کند، خدا ریایش را آشکار می‌سازد. (بخاری و مسلم)", "پیامبر ﷺ فرمود: بیش از همه از شرک کوچک بر شما می‌ترسم: ریا. (مسند احمد)", "فضیل بن عیاض: ترک عمل برای مردم ریاست، عمل برای مردم شرک است، و اخلاص آن است که خدا تو را از هر دو برکنار دارد. (به نقل نووی در التبیان)", "امام شافعی: با هیچ‌کس مناظره نکردم جز آنکه دوست داشتم خدا حق را بر زبان او جاری کند. (حلیة الأولیاء)", "امام ابوحنیفه تاجری امین بود؛ نقل شده شریکش پارچهٔ معیوبی را بی‌آنکه عیبش را بگوید فروخت، و او همهٔ سود آن را صدقه داد. (مناقب ابوحنیفه)", "پیامبر ﷺ فرمود: خدا از کار جز آنچه خالص برای او و برای رضای او باشد نمی‌پذیرد. (نسائی)"], ["«وَأَوْفُوا بِالْعَهْدِ ۖ إِنَّ الْعَهْدَ كَانَ مَسْئُولًا» — به پیمان وفا کنید که دربارهٔ پیمان بازخواست می‌شود. (اسراء: ۳۴)", "«يَا أَيُّهَا الَّذِينَ آمَنُوا أَوْفُوا بِالْعُقُودِ» — ای مؤمنان! به پیمان‌ها وفا کنید. (مائده: ۱)", "«وَأَوْفُوا بِعَهْدِ اللَّهِ إِذَا عَاهَدتُّمْ وَلَا تَنقُضُوا الْأَيْمَانَ بَعْدَ تَوْكِيدِهَا» — چون پیمان بستید به آن وفا کنید و سوگندها را پس از محکم کردن نشکنید. (نحل: ۹۱)", "«بَلَىٰ مَنْ أَوْفَىٰ بِعَهْدِهِ وَاتَّقَىٰ فَإِنَّ اللَّهَ يُحِبُّ الْمُتَّقِينَ» — هر که به پیمانش وفا کند و پرهیزگار باشد، خدا پرهیزگاران را دوست دارد. (آل عمران: ۷۶)", "«وَالْمُوفُونَ بِعَهْدِهِمْ إِذَا عَاهَدُوا» — و آنان که چون پیمان بستند، به پیمان خود وفا می‌کنند. (بقره: ۱۷۷)", "«الَّذِينَ يُوفُونَ بِعَهْدِ اللَّهِ وَلَا يَنقُضُونَ الْمِيثَاقَ» — آنان که به پیمان خدا وفا می‌کنند و عهد را نمی‌شکنند. (رعد: ۲۰)", "«وَبِعَهْدِ اللَّهِ أَوْفُوا ۚ ذَٰلِكُمْ وَصَّاكُم بِهِ لَعَلَّكُمْ تَذَكَّرُونَ» — به پیمان خدا وفا کنید؛ این سفارش خداست، باشد که پند گیرید. (انعام: ۱۵۲)", "«وَمَنْ أَوْفَىٰ بِمَا عَاهَدَ عَلَيْهِ اللَّهَ فَسَيُؤْتِيهِ أَجْرًا عَظِيمًا» — هر که به پیمانش با خدا وفا کند، خدا پاداشی بزرگ به او می‌دهد. (فتح: ۱۰)", "«مِّنَ الْمُؤْمِنِينَ رِجَالٌ صَدَقُوا مَا عَاهَدُوا اللَّهَ عَلَيْهِ» — در میان مؤمنان مردانی هستند که بر آنچه با خدا پیمان بستند راست ایستادند. (احزاب: ۲۳)", "«وَاذْكُرْ فِي الْكِتَابِ إِسْمَاعِيلَ ۚ إِنَّهُ كَانَ صَادِقَ الْوَعْدِ» — اسماعیل علیه‌السلام در وعده راستگو بود. (مریم: ۵۴)", "«وَإِبْرَاهِيمَ الَّذِي وَفَّىٰ» — و ابراهیم که وفا کرد (و حق بندگی را تمام ادا کرد). (نجم: ۳۷)", "«لِمَ تَقُولُونَ مَا لَا تَفْعَلُونَ * كَبُرَ مَقْتًا عِندَ اللَّهِ أَن تَقُولُوا مَا لَا تَفْعَلُونَ» — چرا چیزی می‌گویید که انجام نمی‌دهید؟ نزد خدا سخت ناپسند است. (صف: ۲-۳)", "«وَلَا تَكُونُوا كَالَّتِي نَقَضَتْ غَزْلَهَا مِن بَعْدِ قُوَّةٍ أَنكَاثًا» — مانند زنی نباشید که تاب‌های رشتهٔ خود را پس از محکم‌کاری وا می‌کرد. (نحل: ۹۲)", "«إِنَّ الَّذِينَ يَشْتَرُونَ بِعَهْدِ اللَّهِ وَأَيْمَانِهِمْ ثَمَنًا قَلِيلًا» — آنان که پیمان خدا و سوگندهای خود را به بهای اندک می‌فروشند، در آخرت بهره‌ای ندارند. (آل عمران: ۷۷)", "«فَمَا اسْتَقَامُوا لَكُمْ فَاسْتَقِيمُوا لَهُمْ» — تا آنان بر پیمان استوارند، شما نیز استوار باشید. (توبه: ۷)", "«فَأَتِمُّوا إِلَيْهِمْ عَهْدَهُمْ إِلَىٰ مُدَّتِهِمْ» — پیمان آنان را تا پایان مدتش کامل کنید. (توبه: ۴)", "پیامبر ﷺ فرمود: نشانهٔ منافق سه چیز است: چون سخن گوید دروغ بگوید، چون وعده دهد خلاف کند، و چون امین شمرده شود خیانت ورزد. (بخاری و مسلم)", "پیامبر ﷺ فرمود: چهار خصلت است که هر که همه را داشته باشد منافق خالص است: ... و چون پیمان بندد پیمان‌شکنی کند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: برای هر پیمان‌شکن در قیامت پرچمی است که به اندازهٔ پیمان‌شکنی‌اش بالا برده می‌شود. (مسلم)", "پیامبر ﷺ فرمود: خدا فرمود: سه کس را روز قیامت دشمن‌اند: ... کسی که به نام من پیمان بست و سپس پیمان‌شکنی کرد. (بخاری)", "پیامبر ﷺ فرمود: «مسلمانان بر شرط‌های خود پای‌بندند.» (ابوداود)", "پیامبر ﷺ فرمود: هر که کسی را که با مسلمانان پیمان دارد بکشد، بوی بهشت را نمی‌یابد. (بخاری)", "حذیفه و پدرش هنگام آمدن به بدر، به مشرکان قول داده بودند که علیه پیامبر ﷺ نجنگند؛ پیامبر ﷺ فرمود: «برگردید؛ به پیمانشان وفا می‌کنیم و از خدا یاری می‌خواهیم.» (مسلم)", "در صلح حدیبیه، ابوجندل مسلمان با زنجیر نزد پیامبر ﷺ آمد؛ پیامبر ﷺ به پیمان وفا کرد و او را بازگرداند و گشایش را از خدا خواست. (بخاری)", "هرقل از ابوسفیان پرسید: «آیا پیمان می‌شکند؟» گفت: «نه.» هرقل گفت: «پیامبران چنین‌اند؛ پیمان نمی‌شکنند.» (بخاری)", "پیامبر ﷺ فرمود: هر که با گروهی پیمانی دارد، گره آن را نگشاید و محکم‌تر نکند تا مدتش به سر آید. (ابوداود و ترمذی)", "پیامبر ﷺ فرمود: هر که به کودکی بگوید «بیا، چیزی دارم» و ندهد، این دروغ است. (مسند احمد)", "پیامبر ﷺ فرمود: «نه پیمان می‌شکنم و نه فرستادگان را نگه می‌دارم.» (ابوداود و احمد)", "پیامبر ﷺ فرمود: درباره پیرزنی که پیش از او به خانه می‌آمد: «او در زمان خدیجه نزد ما می‌آمد، و نیکو پاس داشتن دوستی و پیمان‌ها از ایمان است.» (حاکم و بیهقی)", "عایشه: بر هیچ‌یک از همسران پیامبر ﷺ چنان حسادت نکردم که بر خدیجه؛ زیرا پیامبر ﷺ همیشه از وفاداری، گوسفندی ذبح می‌کرد و برای دوستان او می‌فرستاد. (بخاری و مسلم)", "پس از وفات پیامبر ﷺ ابوبکر اعلام کرد: هر که از پیامبر ﷺ طلب یا وعده‌ای دارد نزد ما بیاید؛ و به جابر وعدهٔ پیامبر ﷺ را ادا کرد. (بخاری و مسلم)", "عبدالله بن مسعود: دروغ نه در جدّ رواست نه در شوخی؛ و نه اینکه کسی به کودکش وعده دهد و وفا نکند. (مسند احمد)", "پیامبر ﷺ فرمود: پناهِ مسلمانان یکی است و کوچک‌ترینشان هم می‌تواند آن را بدهد؛ پس پیمان هیچ‌کس سبک نیست. (بخاری و مسلم)", "«الَّذِينَ يَنقُضُونَ عَهْدَ اللَّهِ مِن بَعْدِ مِيثَاقِهِ ... أُولَٰئِكَ هُمُ الْخَاسِرُونَ» — آنان که پیمان خدا را پس از بستنش می‌شکنند، زیانکارانند. (بقره: ۲۷)", "«وَكَانَ عَهْدُ اللَّهِ مَسْئُولًا» — دربارهٔ پیمان خدا بازخواست خواهد شد. (احزاب: ۱۵)", "پیامبر ﷺ فرمود: پیوند‌دهندهٔ واقعی کسی نیست که پاداش دهد، بلکه آن است که چون پیوندش را ببُرند، او ببندد. (بخاری)", "پیامبر ﷺ فرمود: محبوب‌ترین کارها نزد خدا آن است که پیوسته باشد، هرچند اندک. (بخاری و مسلم)", "پیامبر ﷺ فرمود: ای عبدالله! مانند فلانی مباش که شب‌خیز بود و شب‌خیزی را رها کرد. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که نذر کند که خدا را فرمان برد، باید فرمان ببرد. (بخاری)", "«وَلْيُوفُوا نُذُورَهُمْ» — و نذرهای خود را ادا کنند. (حج: ۲۹)"],["با نام خدا شروع کن؛ نیمی از راه رفته است.", "هر صبح فرصتی تازه است؛ قدرش را بدان.", "قدم کوچکِ پیوسته، از جهشِ بزرگِ ناپایدار بهتر است.", "خدا با صابران است؛ صبوری کن.", "امروز را با نماز اول وقت آغاز کن.", "هر سختی، آسانی‌ای در پی دارد.", "به تلاش خود دل ببند و نتیجه را به خدا بسپار.", "دیروز گذشت؛ امروز را دریاب.", "کار نیک را به فردا مینداز.", "شکرگزاری، در برکت را می‌گشاید.", "دل آرام، با یاد خداست.", "هر روز یک گام، تا قلهٔ آرزوها.", "ناامیدی راه ندارد؛ رحمت خدا بی‌کران است.", "با توکل بر خدا، کوه هم جابه‌جا می‌شود.", "صبر تلخ است، اما میوه‌اش شیرین.", "وقت، سرمایهٔ توست؛ با دقت خرجش کن.", "لبخند، صدقه‌ای رایگان است.", "آنچه در توان داری انجام بده؛ بقیه با خدا.", "شکست، پایان نیست؛ آموختن است.", "اول‌وقت بودن، نشان جدی گرفتن زندگی است.", "با هر نماز، دل را از غبار دنیا بشوی.", "درست‌کاری امروز، آرامش فردا را می‌سازد.", "راستگو باش؛ سبک‌ترین بار روی دوش است.", "هرگز از دعا خسته نشو.", "هر که بکوشد، می‌یابد.", "کار امروز را به فردا نسپار.", "خوش‌اخلاقی، بهترین سرمایه است.", "به خودت ایمان داشته باش؛ خدا با توست.", "گام اول را بردار، راه خودش پیدا می‌شود.", "با نیت پاک، کار کوچک هم بزرگ می‌شود.", "نماز، آرامش میان شلوغی روزهاست.", "امروز بهتر از دیروز باش؛ همین کافی است.", "هر نفس، نعمتی است؛ شکرگزار باش.", "مهربانی کن؛ دنیا به مهربانی نیاز دارد.", "قناعت، گنجی تمام‌نشدنی است.", "با صبر و پشتکار، هر دری باز می‌شود.", "خیر را به دیگران برسان؛ خیر به تو برمی‌گردد.", "نگران فردا نباش؛ روزی‌رسان خداست.", "در تاریکی هم به نور امید چشم بدوز.", "یک سجدهٔ آرام، گرهی از کار را باز می‌کند.", "کوتاهی نکن؛ نتیجه را خدا می‌داند.", "دلِ بزرگ داشته باش و ببخش.", "هر روز، فرصتی برای جبران گذشته است.", "با تلاش، آرزوها دست‌یافتنی‌اند.", "آرام و پیوسته برو؛ به مقصد می‌رسی.", "زبانت را به سخن نیک عادت بده.", "در دعا، از خدا بزرگ بخواه.", "به آنچه داری بنگر، نه آنچه نداری.", "هر آغاز تازه، با یک تصمیم شروع می‌شود.", "امیدت را زنده نگه دار؛ خدا بزرگ است.", "نظم، کلید موفقیت است.", "از امروز شروع کن؛ فردا شاید دیر باشد.", "شب را با توبه و صبح را با شکر آغاز کن.", "هر کار نیکی، صدقه است.", "اگر افتادی، دوباره برخیز.", "پشتکار، از استعداد ارزشمندتر است.", "نماز بخوان، دلت روشن می‌شود.", "آرامش را در یاد خدا بجو.", "خودت را با دیروز خودت مقایسه کن.", "خوبی کن و فراموشش کن.", "خدا را برای همین لحظه سپاس بگو.", "به وقت نماز، دنیا را کنار بگذار.", "بزرگی، با فروتنی آغاز می‌شود.", "هر روز کمی یاد بگیر.", "صبور باش؛ باغبان هم برای میوه صبر می‌کند.", "خیر و برکت در بامداد است؛ زود برخیز.", "با راستی و درستی، سربلند خواهی بود.", "هر مشکلی راه‌حلی دارد؛ بجوی.", "از خدا یاری بخواه و دست به کار شو.", "به قول و پیمانت وفادار بمان.", "مهربانی با خانواده، نیمی از خوشبختی است.", "دعای مادر، بزرگ‌ترین پشتوانه است.", "دستی را که می‌توانی بگیر.", "امروز، یک کار خوب برای خدا انجام بده.", "دل خوش دار؛ پایان شب، سپیده است.", "از اشتباهت بیاموز، نه اینکه ناامید شوی.", "یاد مرگ، زندگی را معنا می‌دهد.", "هدفت را روشن کن و آرام قدم بردار.", "تنبلی را رها کن؛ عمر کوتاه است.", "با نماز، دل را آرام کن.", "هر قطره‌ای که در راه خیر بدهی، دریا می‌شود.", "زندگی کوتاه است؛ مهربان باش.", "به هر که کمک کنی، خدا یاور توست.", "در سختی‌ها به خدا پناه ببر.", "ایمان، نیروی ادامه دادن است.", "امروز را با امید شروع کن و با شکر تمام کن.", "کوچک‌ترین نیکی را کوچک مشمار.", "با خدا باش و از هیچ‌چیز نترس.", "حرف نیک، مرهم دل‌هاست.", "هر کس به اندازهٔ همتش بالا می‌رود.", "خوشا به حال کسی که امروزش از دیروزش بهتر است.", "از امروز، کمی بیشتر مهربان باش.", "در پناه خدا، همه‌چیز درست می‌شود.", "شکر نعمت، نعمت را می‌افزاید.", "بایست و دوباره تلاش کن؛ پیروزی نزدیک است.", "نیت خوب، نیمی از کار است.", "دعا کن و تلاش کن؛ این دو، بال‌های موفقیت‌اند.", "رسیدن به آرزو، با صبر و ایمان ممکن است.", "بزرگ‌ترین پیروزی، پیروزی بر نفس است.", "خدا هرگز بندهٔ امیدوارش را تنها نمی‌گذارد."]];
    const OCC_MSG = {"1-1": ["سال نو هجری مبارک! هجرت پیامبر ﷺ سرآغاز تاریخ مسلمانان شد؛ سال تازه را با توبه، راستی و پای‌بندی به عهد آغاز کنیم.", "پیامبر ﷺ فرمود: برترین روزه پس از رمضان، روزه در ماه خدا، محرم است. (مسلم)"], "1-9": ["پیامبر ﷺ فرمود: «اگر تا سال آینده زنده بمانم، حتماً روز نهم را هم روزه می‌گیرم.» (مسلم) — روز تاسوعا؛ روزهٔ مستحب."], "1-10": ["پیامبر ﷺ فرمود: روزهٔ روز عاشورا را از خدا امید دارم گناهان سال گذشته را بپوشاند. (مسلم) — روزه روز نهم یا یازدهم همراه آن مستحب است."], "3-12": ["«لَقَدْ جَاءَكُمْ رَسُولٌ مِّنْ أَنفُسِكُمْ عَزِيزٌ عَلَيْهِ مَا عَنِتُّمْ حَرِيصٌ عَلَيْكُم بِالْمُؤْمِنِينَ رَءُوفٌ رَّحِيمٌ» — پیامبری از میان خودتان آمد که رنج شما بر او گران و بر هدایت شما حریص و بر مؤمنان مهربان است. (توبه: ۱۲۸) — میلاد پیامبر ﷺ مبارک", "«وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ» — و تو بر اخلاقی بزرگ هستی. (قلم: ۴) — اسوهٔ ما راستگویی، امانت‌داری و وفای او ﷺ است."], "3-13": ["«وَاعْتَصِمُوا بِحَبْلِ اللَّهِ جَمِيعًا وَلَا تَفَرَّقُوا» — همگی به ریسمان خدا چنگ زنید و پراکنده نشوید. (آل عمران: ۱۰۳) — هفتهٔ وحدت"], "3-14": ["پیامبر ﷺ فرمود: «مؤمن برای مؤمن چون ساختمانی است که اجزایش یکدیگر را محکم می‌کنند.» (بخاری و مسلم) — هفتهٔ وحدت"], "3-15": ["سعدی: «بنی‌آدم اعضای یکدیگرند / که در آفرینش ز یک گوهرند» — هفتهٔ وحدت"], "3-16": ["«إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ» — مؤمنان برادرند؛ میان برادران آشتی دهید. (حجرات: ۱۰) — هفتهٔ وحدت"], "3-17": ["پیامبر ﷺ فرمود: هر که برای برادرش پشت سر دعا کند، فرشته می‌گوید: «و برای تو نیز همان باد.» (مسلم) — هفتهٔ وحدت"], "7-27": ["«سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِّنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى» (اسراء: ۱) — در شب اسراء و معراج، نمازهای پنجگانه فریضه شد؛ پنج نماز در شمار و پنجاه در پاداش. (بخاری و مسلم) — این شب را قدر بدانیم."], "8-1": ["پیامبر ﷺ فرمود: هرگز ندیدم پیامبر ﷺ ماهی را کامل روزه بگیرد جز رمضان، و بیش از شعبان در ماهی دیگر روزه نمی‌گرفت. (بخاری و مسلم) — ماه شعبان"], "8-15": ["پیامبر ﷺ فرمود: «شعبان ماهی است که مردم میان رجب و رمضان از آن غافل‌اند؛ ماهی که اعمال به سوی پروردگار بالا می‌رود.» (نسائی) — ایام‌البیض شعبان؛ روزهٔ مستحب."], "9-1": ["«شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ» — ماه رمضان که قرآن در آن نازل شد. (بقره: ۱۸۵) — رمضان مبارک", "پیامبر ﷺ فرمود: چون رمضان آید، درهای بهشت گشوده و درهای دوزخ بسته می‌شود. (بخاری و مسلم)"], "9-21": ["پیامبر ﷺ فرمود: هر که شب قدر را با ایمان و امید پاداش به عبادت بایستد، گناهان گذشته‌اش آمرزیده می‌شود. (بخاری و مسلم) — دههٔ آخر؛ شب‌های فرد را دریابید."], "9-23": ["«تَحَرَّوْا لَيْلَةَ الْقَدْرِ فِي الْوِتْرِ مِنَ الْعَشْرِ الْأَوَاخِرِ» — شب قدر را در شب‌های فردِ ده شب آخر بجویید. (بخاری)"], "9-25": ["عایشه پرسید: اگر شب قدر را دریابم چه بگویم؟ فرمود: «اللّٰهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي.» (ترمذی)"], "9-27": ["«لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ» — شب قدر از هزار ماه بهتر است. (قدر: ۳) — «اللّٰهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي.»"], "9-29": ["پیامبر ﷺ فرمود: پیامبر ﷺ زکات فطر را پاکی روزه‌دار از بیهوده‌گویی و گفتار ناشایست و خوراک مستمندان قرار داد؛ پیش از نماز عید ادا شود. (ابوداود)"], "9-30": ["پیامبر ﷺ فرمود: پیامبر ﷺ زکات فطر را پاکی روزه‌دار از بیهوده‌گویی و گفتار ناشایست و خوراک مستمندان قرار داد؛ پیش از نماز عید ادا شود. (ابوداود)"], "10-1": ["«وَلِتُكْمِلُوا الْعِدَّةَ وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ وَلَعَلَّكُمْ تَشْكُرُونَ» — شمار روزها را کامل کنید و خدا را به خاطر هدایتش بزرگ دارید و سپاس گزارید. (بقره: ۱۸۵) — عید سعید فطر مبارک؛ «تَقَبَّلَ اللَّهُ مِنَّا وَمِنكُم»."], "10-2": ["عید فطر مبارک! «تَقَبَّلَ اللَّهُ مِنَّا وَمِنكُم» — خدا از ما و شما بپذیرد؛ این دعای صحابه در عید بود."], "10-3": ["پیامبر ﷺ فرمود: هر که رمضان را روزه بگیرد و شش روز از شوال را پی آن بگذارد، چون روزهٔ یک سال است. (مسلم) — روزهٔ شش‌روزهٔ شوال"], "12-9": ["پیامبر ﷺ فرمود: روزهٔ روز عرفه را از خدا امید دارم گناهان سال گذشته و سال آینده را بپوشاند. (مسلم)", "پیامبر ﷺ فرمود: بهترین دعا، دعای روز عرفه است. (ترمذی)"], "12-10": ["«فَصَلِّ لِرَبِّكَ وَانْحَرْ» (کوثر: ۲) — عید سعید قربان مبارک. «لَن يَنَالَ اللَّهَ لُحُومُهَا وَلَا دِمَاؤُهَا وَلَٰكِن يَنَالُهُ التَّقْوَىٰ مِنكُمْ» — گوشت و خون آن‌ها به خدا نمی‌رسد، آنچه می‌رسد تقوای شماست. (حج: ۳۷)"], "12-11": ["پیامبر ﷺ فرمود: «ایام تشریق، روزهای خوردن و نوشیدن و یاد خداست.» (مسلم)"], "12-12": ["پیامبر ﷺ فرمود: «ایام تشریق، روزهای خوردن و نوشیدن و یاد خداست.» (مسلم)"], "12-13": ["پیامبر ﷺ فرمود: «ایام تشریق، روزهای خوردن و نوشیدن و یاد خداست.» (مسلم)"]};
    const OCC_RANGES = [[9, 2, 20, ["«كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِن قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ» — روزه بر شما نوشته شد تا پرهیزگار شوید. (بقره: ۱۸۳)", "پیامبر ﷺ فرمود: هر که رمضان را با ایمان و امید پاداش روزه بگیرد، گناهان گذشته‌اش آمرزیده می‌شود. (بخاری و مسلم)", "پیامبر ﷺ فرمود: «روزه سپر است.» پس روزه‌دار بدگویی و جهالت نکند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: روزه‌دار دو شادی دارد: هنگام افطار و هنگام دیدار پروردگارش. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که سخن باطل و عمل بدان را رها نکند، خدا نیازی به گرسنگی و تشنگی او ندارد. (بخاری) — روزه با راستگویی کامل می‌شود.", "پیامبر ﷺ فرمود: سحری بخورید که در سحری برکت است. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که روزه‌داری را افطار دهد، همانند پاداش او را دارد، بی‌آنکه از پاداش روزه‌دار چیزی کاسته شود. (ترمذی)", "پیامبر ﷺ فرمود: در بهشت دری است به نام «ریّان» که روز قیامت جز روزه‌داران از آن وارد نمی‌شوند. (بخاری و مسلم)", "پیامبر ﷺ فرمود: هر که در رمضان شب‌ها را با ایمان و امید پاداش به عبادت بایستد، گناهان گذشته‌اش آمرزیده می‌شود. (بخاری و مسلم) — تراویح را قدر بدانیم."]], [9, 22, 29, ["پیامبر ﷺ فرمود: چون دههٔ آخر رمضان فرا می‌رسید، پیامبر ﷺ شب را زنده می‌داشت، خانواده را بیدار می‌کرد و کمر همت می‌بست. (بخاری و مسلم)"]], [12, 1, 8, ["پیامبر ﷺ فرمود: هیچ روزی نیست که عمل نیک در آن نزد خدا محبوب‌تر از این ده روز باشد. (بخاری) — دههٔ ذی‌الحجه؛ ذکر و تکبیر را زیاد کنیم."]]];
    const AYYAM_BID_MSG = "پیامبر ﷺ فرمود: «ای اباذر! اگر در ماه سه روز روزه گرفتی، روزهای سیزدهم، چهاردهم و پانزدهم را بگیر.» (ترمذی و نسائی) — ایام‌البیض؛ روزهٔ مستحب.";
    const FRIDAY_MSGS = ["«يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا نُودِيَ لِلصَّلَاةِ مِن يَوْمِ الْجُمُعَةِ فَاسْعَوْا إِلَىٰ ذِكْرِ اللَّهِ» — چون برای نماز جمعه ندا داده شد، به سوی یاد خدا بشتابید. (جمعه: ۹) — جمعه مبارک", "پیامبر ﷺ فرمود: بهترین روزی که خورشید بر آن طلوع کرده، روز جمعه است. (مسلم)", "پیامبر ﷺ فرمود: در جمعه ساعتی است که هر بندهٔ مسلمان در آن از خدا چیزی بخواهد، خدا به او می‌دهد. (بخاری و مسلم) — دعا را فراموش نکنیم.", "پیامبر ﷺ فرمود: بر من در روز جمعه بسیار صلوات بفرستید. (ابوداود) — «اللّٰهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ»", "پیامبر ﷺ فرمود: هر که در روز جمعه سورهٔ کهف بخواند، نوری میان دو جمعه برایش می‌درخشد. (حاکم و بیهقی)", "پیامبر ﷺ فرمود: هر که غسل جمعه کند و زود به مسجد رود و خطبه را خاموش بشنود، گناهان میان دو جمعه‌اش آمرزیده می‌شود. (بخاری و مسلم)"];
    const NOWRUZ_MSG = "سال نو مبارک! از خدا می‌خواهیم سال تازه را سرشار از راستگویی، امانت‌داری، صداقت و وفای به عهد کند و بر نماز اول وقت پایدار بداریم.";
    const _bankSaved = LS('owqat_bank_cfg', {});
    let bankCfg = Object.assign({ on: true, occ: true, cats: [1, 1, 1, 1, 1, 1], src: 'both', incW: true, incM: true }, _bankSaved);
    if (!_bankSaved.src) bankCfg.src = (_bankSaved.on === false) ? 'own' : 'both';
    const autoOn = () => bankCfg.src !== 'own', ownOn = () => bankCfg.src !== 'auto';
    const dailyMsgAllowed = () => state.view === 'weekly' ? bankCfg.incW !== false : state.view === 'monthly' ? bankCfg.incM !== false : true;
    if (!Array.isArray(bankCfg.cats)) bankCfg.cats = [1, 1, 1, 1, 1, 1]; while (bankCfg.cats.length < BANK_CATS.length) bankCfg.cats.push(1);
    const saveBank = () => LSset('owqat_bank_cfg', bankCfg);
    let msgOvr = LS('owqat_msg_ovr', {});
    const ov = t => (msgOvr[t] != null && String(msgOvr[t]).trim() !== '') ? msgOvr[t] : t;
    const dayOrd = d => {
      const p = String((d && d.miladi) || '').split('-');
      if (p.length === 3 && +p[0]) return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5);
      return ((d && d.shamsi) || 0) + state.monthIdx * 31 + 1000;
    };
    function viewDays() {
      const days = getMonthDays(MONTH_NAMES[state.monthIdx]) || [];
      if (state.view === 'daily') return [days[state.dayIdx] || days[0]].filter(Boolean);
      if (state.view === 'weekly') { const st = Math.min(state.dayIdx, Math.max(0, days.length - 7)); return days.slice(st, st + 7); }
      if (state.view === 'qmonth') return state.qList || [];
      return days;
    }
    function bankMsgFor(d) {
      const act = BANK.map((_, i) => i).filter(i => bankCfg.cats[i]);
      if (!act.length || !d) return '';
      const o = dayOrd(d), c = act[o % act.length], arr = BANK[c];
      return ov(arr[Math.floor(o / act.length) % arr.length]);
    }
    function occMsgsFor(d, mi) {
      const out = [], ord = dayOrd(d);
      const qm = d.q_month_num, qd = (d.q_day != null ? d.q_day + state.qOffset : null);
      if (qm && qd != null) {
        (OCC_MSG[qm + '-' + qd] || []).forEach(t => out.push({ t: ov(t), key: true }));
        OCC_RANGES.forEach(r => { if (r[0] === qm && qd >= r[1] && qd <= r[2]) out.push({ t: ov(r[3][(qd - r[1]) % r[3].length]), key: false, range: true }); });
        if (qd >= 13 && qd <= 15 && qm !== 9 && !(qm === 12 && qd === 13)) out.push({ t: ov(AYYAM_BID_MSG), key: false, range: true });
      }
      if (String(d.weekday || '').indexOf('جمعه') >= 0) out.push({ t: ov(FRIDAY_MSGS[Math.floor(ord / 7) % FRIDAY_MSGS.length]), key: false, fri: true });
      if (mi === 1 && d.shamsi >= 1 && d.shamsi <= 1 && (document.getElementById('includeOfficialEvents') || {}).checked) out.push({ t: ov(NOWRUZ_MSG), key: true });
      return out;
    }
    function bankHtml() {
      if (!['daily', 'weekly', 'monthly', 'qmonth'].includes(state.view)) return '';
      const days = viewDays(); if (!days.length) return '';
      const multi = state.view !== 'daily';
      let html = '';
      if (autoOn() && dailyMsgAllowed()) { const t = bankMsgFor(days[0]); if (t) html += `<div class="daily-msg bank-msg">${esc(t)}</div>`; }
      if (bankCfg.occ) {
        let rangeShown = false;
        days.forEach(d => {
          const mi = MONTH_NAMES.indexOf(d.monthName || MONTH_NAMES[state.monthIdx]) + 1;
          occMsgsFor(d, mi).forEach(m => {
            if ((state.view === 'monthly' || state.view === 'qmonth') && !m.key) return;
            if (state.view === 'weekly' && m.range) { if (rangeShown) return; rangeShown = true; }
            const pre = multi ? `<b class="occ-day">${toFa(d.shamsi)} ${esc(d.monthName || MONTH_NAMES[state.monthIdx])} · ${esc(d.weekday || '')}:</b> ` : '';
            html += `<div class="daily-msg occ-msg">${pre}${esc(m.t)}</div>`;
          });
        });
      }
      return html;
    }
    function renderBankUI() {
      const on = document.getElementById('bankOn'); if (!on) return;
      on.checked = autoOn();
      document.getElementById('msgSource').value = bankCfg.src;
      document.getElementById('msgInWeekly').checked = bankCfg.incW !== false;
      document.getElementById('msgInMonthly').checked = bankCfg.incM !== false;
      document.getElementById('bankOcc').checked = !!bankCfg.occ;
      document.getElementById('bankCats').innerHTML = BANK_CATS.map((n, i) => `<label><input type="checkbox" class="bank-cat" data-i="${i}"${bankCfg.cats[i] ? ' checked' : ''}> ${n}</label>`).join(' ');
    }
    document.getElementById('bankOn') && (() => {
      renderBankUI();
      const chg = () => { saveBank(); render(); };
      document.getElementById('msgSource').addEventListener('change', e => { bankCfg.src = e.target.value; bankCfg.on = autoOn(); chg(); });
      document.getElementById('msgInWeekly').addEventListener('change', e => { bankCfg.incW = e.target.checked; chg(); });
      document.getElementById('msgInMonthly').addEventListener('change', e => { bankCfg.incM = e.target.checked; chg(); });
      document.getElementById('bankOcc').addEventListener('change', e => { bankCfg.occ = e.target.checked; chg(); });
      document.getElementById('bankCats').addEventListener('change', e => { const c = e.target.closest('.bank-cat'); if (!c) return; bankCfg.cats[+c.dataset.i] = c.checked ? 1 : 0; chg(); });
      const OCC_TITLES = {1:'محرم',2:'صفر',3:'ربیع‌الاول',4:'ربیع‌الثانی',5:'جمادی‌الاول',6:'جمادی‌الثانی',7:'رجب',8:'شعبان',9:'رمضان',10:'شوال',11:'ذی‌القعده',12:'ذی‌الحجه'};
      function editableGroups() {
        const g = BANK.map((arr, ci) => ({ title: BANK_CATS[ci], items: arr.slice() }));
        const occ = [];
        Object.keys(OCC_MSG).forEach(k => OCC_MSG[k].forEach(t => occ.push(t)));
        OCC_RANGES.forEach(r => r[3].forEach(t => occ.push(t)));
        occ.push(AYYAM_BID_MSG); FRIDAY_MSGS.forEach(t => occ.push(t)); occ.push(NOWRUZ_MSG);
        g.push({ title: 'پیام مناسبت‌ها، جمعه‌ها، ایام‌البیض و نوروز', items: occ });
        return g;
      }
      let EDIT_FLAT = [], bankFilter = -1;
      function renderBankList() {
        const box = document.getElementById('bankList'); EDIT_FLAT = [];
        const groups = editableGroups();
        const tp = document.getElementById('bankTopics');
        if (tp) tp.innerHTML = `<button type="button" data-f="-1" class="${bankFilter < 0 ? 'on' : ''}">همه (${toFa(groups.reduce((s, g) => s + g.items.length, 0))})</button>` + groups.map((g, gi) => `<button type="button" data-f="${gi}" class="${bankFilter === gi ? 'on' : ''}">${g.title.length > 22 ? 'مناسبت‌ها و جمعه‌ها' : g.title} (${toFa(g.items.length)})</button>`).join('');
        box.innerHTML = groups.map((gr, gi) => (bankFilter >= 0 && bankFilter !== gi) ? '' : `<div class="item" id="bkg${gi}"><b>${gr.title} (${toFa(gr.items.length)})</b></div>` + gr.items.map((t, i) => {
          const idx = EDIT_FLAT.push(t) - 1, changed = msgOvr[t] != null && String(msgOvr[t]).trim() !== '' && msgOvr[t] !== t;
          return `<div class="item bk-item" data-ix="${idx}"><span>${toFa(i + 1)}. ${esc(ov(t))}${changed ? ' <em class="bk-chg">(ویرایش‌شده)</em>' : ''}</span><button type="button" class="edit-msg bk-edit" data-ix="${idx}">ویرایش</button>${changed ? `<button type="button" class="edit-msg bk-reset" data-ix="${idx}">بازگردانی</button>` : ''}</div>`;
        }).join('')).join('');
        box.dataset.open = '1';
      }
      const saveOvr = () => { LSset('owqat_msg_ovr', msgOvr); renderBankList(); render(); };
      document.getElementById('btnBankList').addEventListener('click', () => {
        const box = document.getElementById('bankList');
        if (box.dataset.open === '1') { box.innerHTML = ''; box.dataset.open = '0'; return; }
        renderBankList();
      });
      document.getElementById('bankTopics').addEventListener('click', e => {
        const b = e.target.closest('button[data-f]'); if (!b) return;
        bankFilter = +b.dataset.f; renderBankList();
        const t = document.getElementById('bankList'); const nv = (document.getElementById('sideNav') || {}).offsetHeight || 0;
        window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - nv - 70), behavior: 'smooth' });
      });
      document.getElementById('msgIndex').addEventListener('click', e => {
        const b = e.target.closest('button[data-jump]'); if (!b) return;
        const t = document.getElementById(b.dataset.jump); if (!t) return;
        if (b.dataset.jump === 'boxBank' && document.getElementById('bankList').dataset.open !== '1') renderBankList();
        const nv = (document.getElementById('sideNav') || {}).offsetHeight || 0;
        window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - nv - 8), behavior: 'smooth' });
      });
      document.getElementById('bankList').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        const ix = +b.dataset.ix, orig = EDIT_FLAT[ix];
        if (b.classList.contains('bk-edit')) {
          const row = b.closest('.bk-item');
          row.innerHTML = `<div style="flex:1;display:grid;gap:.35rem"><textarea class="bk-ta" style="width:100%;min-height:7rem">${esc(ov(orig))}</textarea><div class="row"><button type="button" class="btn btn-sm btn-primary bk-save" data-ix="${ix}">ذخیره</button><button type="button" class="btn btn-sm btn-outline bk-cancel">انصراف</button></div></div>`;
          const ta = row.querySelector('textarea'); ta.focus(); return;
        }
        if (b.classList.contains('bk-cancel')) { renderBankList(); return; }
        if (b.classList.contains('bk-save')) {
          const v = b.closest('.bk-item').querySelector('.bk-ta').value.trim();
          if (!v) { alert('متن پیام نمی‌تواند خالی باشد. برای برگرداندن متن اصلی «بازگردانی» را بزنید.'); return; }
          if (v === orig) delete msgOvr[orig]; else msgOvr[orig] = v;
          saveOvr(); return;
        }
        if (b.classList.contains('bk-reset')) { delete msgOvr[orig]; saveOvr(); }
      });
    })();

    const activeMosque = () => mosques.find(m => m.id === mosqueId && m.cityId === activeCityId) || null;
    /* نام و آرم مسجد در خروجی‌ها اختیاری است */
    const mosqueNameOn = () => LS('owqat_show_mosque_name', true) !== false;
    const mosqueLogoOn = () => LS('owqat_show_mosque_logo', true) !== false;
    const mosqueRealName = m => (m && m.name && !/^مسجد اصلی /.test(m.name)) ? m.name : '';
    const mosqueLogoOf = (m, c) => ((mosqueLogoOn() && m && m.logoDataUrl) || (c && c.logoDataUrl) || null);
    window.owqatLogo = () => { try { return mosqueLogoOf(activeMosque(), getActiveCity()); } catch (e) { return null; } };
    function ensureCityMosques(city) {
      if (!city) return;
      mosques.forEach(m => { if (!m.cityId) m.cityId = cities[0] && cities[0].id; });
      if (!mosques.some(m => m.cityId === city.id)) mosques.push({id:'m'+Date.now()+Math.random().toString(36).slice(2,5),cityId:city.id,name:'مسجد اصلی '+city.name,events:[],logoDataUrl:null});
      if (!mosques.some(m => m.id === mosqueId && m.cityId === city.id)) mosqueId = mosques.find(m => m.cityId === city.id).id;
    }
    function saveAll() { LSset('owqat_msgs', msgs); LSset('owqat_mosques', mosques); LSset('owqat_mosque_active', mosqueId); LSset('owqat_special_days', specialDays); LSset('owqat_selected_official_events', selectedOfficialEvents); LSset('owqat_calendar_events', calendarEvents); }
    function extrasHtml() {
      const m = activeMosque();
      const box = m && m.events.length ? `<div class="mosque-box"><div class="mosque-name">🕌 ${esc(m.name)}</div>${m.events.map(e => `<div class="ev">${esc(e)}</div>`).join('')}</div>` : '';
      const ms = (ownOn() && dailyMsgAllowed()) ? msgs.map(t => `<div class="daily-msg">${esc(t)}</div>`).join('') : '';
      const evs = specialDays.filter(x => x.month === MONTH_NAMES[state.monthIdx]).sort((a,b) => a.day-b.day);
      const sp = evs.length ? `<div class="special-days"><div class="special-days-title">مناسبت‌ها و روزهای خاص ${MONTH_NAMES[state.monthIdx]}</div>${evs.map(x => `<div class="special-day-row"><b>${toFa(x.day)}</b>${esc(x.title)}</div>`).join('')}</div>` : '';
      const official = document.getElementById('includeOfficialEvents')?.checked ? selectedOfficialEvents.filter(x => x.month === MONTH_NAMES[state.monthIdx]).sort((a,b)=>a.day-b.day) : [];
      const op = official.length ? `<div class="official-event-print"><b>مناسبت‌های تقویم رسمی:</b> ${official.map(x=>`${toFa(x.day)} ${esc(x.title)}`).join(' · ')}</div>` : '';
      const bk = bankHtml();
      return (box || ms || sp || op || bk) ? `<div class="extras">${sp}${op}${box}${bk}${ms}</div>` : '';
    }
    function renderLists() {
      const li = (arr, k) => arr.map((t, i) => `<div class="item"><span>${esc(t)}</span>${k === 'm' ? `<button type="button" class="edit-msg" data-k="m" data-i="${i}" title="ویرایش پیام">ویرایش</button>` : ''}<button type="button" class="rm" data-k="${k}" data-i="${i}" title="حذف">×</button></div>`).join('');
      document.getElementById('msgList').innerHTML = li(msgs, 'm');
      ensureCityMosques(getActiveCity());
      const m = activeMosque();
      document.getElementById('eventList').innerHTML = m ? li(m.events, 'e') : '';
      document.getElementById('specialList').innerHTML = specialDays.map((x,i) => `<div class="item"><span>${x.month} ${toFa(x.day)} — ${esc(x.title)}</span><button type="button" class="rm" data-k="s" data-i="${i}">×</button></div>`).join('');
      const cityMosques = mosques.filter(x => x.cityId === activeCityId);
      document.getElementById('mosqueSelect').innerHTML = cityMosques.map(x => `<option value="${x.id}"${x.id === mosqueId ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
    }
    const upd = () => { saveAll(); renderLists(); render(); };
    const specialMonthSel = document.getElementById('specialMonth');
    specialMonthSel.innerHTML = MONTH_NAMES.map(m => `<option value="${m}">${m}</option>`).join('');
    specialMonthSel.value = MONTH_NAMES[state.monthIdx];
    document.getElementById('btnAddSpecial').addEventListener('click', () => {
      const month = specialMonthSel.value, day = +document.getElementById('specialDay').value;
      const title = document.getElementById('specialTitle').value.trim();
      if (!day || day < 1 || day > 31 || !title) { alert('ماه، روز معتبر و عنوان مناسبت را وارد کنید.'); return; }
      specialDays.push({ month, day, title });
      document.getElementById('specialDay').value = ''; document.getElementById('specialTitle').value = ''; upd();
    });
    document.getElementById('btnAddMsg').addEventListener('click', () => {
      const t = document.getElementById('dailyMessage'); if (!t.value.trim()) return;
      msgs.push(t.value.trim()); t.value = ''; upd();
    });
    document.getElementById('btnAddMosque').addEventListener('click', async () => {
      const i = document.getElementById('mosqueName'), n = i.value.trim(); if (!n) return;
      let logoDataUrl = null; const lf = document.getElementById('mosqueLogoInput').files[0];
      if (lf) { try { logoDataUrl = await readLogoFile(lf); } catch(e) { alert('خواندن نشان مسجد ناموفق بود.'); } }
      const id = 'm' + Date.now(); mosques.push({ id, cityId: activeCityId, name: n, events: [], logoDataUrl }); mosqueId = id; i.value = ''; document.getElementById('mosqueLogoInput').value=''; upd();
    });
    document.getElementById('btnDelMosque').addEventListener('click', () => {
      const m = activeMosque(); if (!m || !confirm('مسجد «' + m.name + '» و نشان آن حذف شود؟')) return;
      const lg = m.logoDataUrl, c = getActiveCity();
      mosques = mosques.filter(x => x !== m); mosqueId = '';
      if (c && lg) { c.logoDataUrl = null; try { saveToStorage(); } catch (_) {} }
      upd();
    });
    document.getElementById('mosqueSelect').addEventListener('change', e => { mosqueId = e.target.value; upd(); });
    function clearAllLogos() {
      const c = getActiveCity(), m = activeMosque();
      const shown = [m && m.logoDataUrl, c && c.logoDataUrl].filter(Boolean);
      mosques.forEach(x => { if (x.cityId === activeCityId && x.logoDataUrl && (x === m || shown.includes(x.logoDataUrl))) x.logoDataUrl = null; });
      if (c) c.logoDataUrl = null;
      try { document.getElementById('logoInput').value = ''; document.getElementById('mosqueLogoChange').value = ''; } catch (_) {}
      saveToStorage(); upd();
    }
    document.getElementById('btnClearMosqueLogo').addEventListener('click', () => { if (confirm('آرم/نشان این شهر و مسجد حذف شود؟')) clearAllLogos(); });
    document.addEventListener('click', e => { if (e.target.closest('.logo-x') && confirm('آرم/نشان نمایش‌داده‌شده حذف شود؟')) clearAllLogos(); });
    document.getElementById('mosqueLogoChange').addEventListener('change', async e => {
      const m = activeMosque(), f = e.target.files[0]; if (!m || !f) return;
      try { m.logoDataUrl = await readLogoFile(f); } catch (_) { alert('خواندن نشان مسجد ناموفق بود.'); }
      e.target.value = ''; upd();
    });
    document.getElementById('btnClearCityLogo').addEventListener('click', () => { if (confirm('آرم/نشان این شهر و مسجد حذف شود؟')) clearAllLogos(); });
    document.getElementById('btnAddEvent').addEventListener('click', () => {
      const m = activeMosque(), t = document.getElementById('eventText');
      if (!m) { alert('ابتدا یک مسجد بسازید یا انتخاب کنید.'); return; }
      if (!t.value.trim()) return; m.events.push(t.value.trim()); t.value = ''; upd();
    });
    document.getElementById('msgList').addEventListener('click', e => {
      const edit = e.target.closest('.edit-msg');
      if (edit) {
        const i = Number(edit.dataset.i);
        const changed = prompt('متن جدید پیام را وارد کنید:', msgs[i] || '');
        if (changed === null) return;
        if (!changed.trim()) { alert('متن پیام نمی‌تواند خالی باشد.'); return; }
        msgs[i] = changed.trim(); upd(); return;
      }
      const b = e.target.closest('.rm'); if (!b) return;
      if (b.dataset.k === 'm') { if (confirm('این پیام حذف شود؟')) msgs.splice(+b.dataset.i, 1); else return; }
      upd();
    });
    document.getElementById('eventList').addEventListener('click', e => {
      const b = e.target.closest('.rm'); if (!b) return;
      if (activeMosque() && confirm('این مورد حذف شود؟')) activeMosque().events.splice(+b.dataset.i, 1);
      upd();
    });

    document.getElementById('specialList').addEventListener('click', e => {
      const b = e.target.closest('.rm'); if (!b) return;
      if (confirm('این مناسبت حذف شود؟')) { specialDays.splice(Number(b.dataset.i), 1); upd(); }
    });

    const ENG_MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const ZODIAC = {"فروردین": "حَمَل | قوچ - بره", "اردیبهشت": "ثَور | گاو نر", "خرداد": "جَوزا | دوپیکر", "تیر": "سَرَطان | خرچنگ", "مرداد": "اَسَد | شیر", "شهریور": "سُنبُله | خوشه", "مهر": "میزان | ترازو", "آبان": "عَقرَب | عقرب", "آذر": "قَوس | کمان - کماندار", "دی": "جَدی | بز", "بهمن": "دَلو | آبریز", "اسفند": "حوت | ماهی"};
    const gShort = d => { if (!d.miladi) return ''; const p = d.miladi.split('-'); return toFa(`${+p[2]} ${GREG_MONTHS_FA[+p[1]]}`); };
    function monthHeadHtml(days, monthName) {
      return `سال ${toFa(curYear())} شمسی - ${monthName} (${toFa(state.monthIdx + 1)})` + metaHtml(days);
    }
    /* ===== v3.8: precise qibla (WGS84 ellipsoid, Vincenty inverse) ===== */
    const KAABA_LAT = 21.4224779, KAABA_LON = 39.8261818;
    function qiblaGeo(la, lo) {
      const r = Math.PI / 180, a = 6378137, f = 1 / 298.257223563, b = (1 - f) * a;
      const U1 = Math.atan((1 - f) * Math.tan(la * r)), U2 = Math.atan((1 - f) * Math.tan(KAABA_LAT * r));
      const L = (KAABA_LON - lo) * r, sU1 = Math.sin(U1), cU1 = Math.cos(U1), sU2 = Math.sin(U2), cU2 = Math.cos(U2);
      let lam = L, sinS = 0, cosS = 0, sig = 0, cosAl2 = 0, c2 = 0, ok = false;
      for (let i = 0; i < 200; i++) {
        const sl = Math.sin(lam), cl = Math.cos(lam);
        sinS = Math.hypot(cU2 * sl, cU1 * sU2 - sU1 * cU2 * cl);
        if (sinS === 0) return { bearing: 0, km: 0 };
        cosS = sU1 * sU2 + cU1 * cU2 * cl; sig = Math.atan2(sinS, cosS);
        const sA = cU1 * cU2 * sl / sinS; cosAl2 = 1 - sA * sA;
        c2 = cosAl2 ? cosS - 2 * sU1 * sU2 / cosAl2 : 0;
        const C = f / 16 * cosAl2 * (4 + f * (4 - 3 * cosAl2)), lp = lam;
        lam = L + (1 - C) * f * sA * (sig + C * sinS * (c2 + C * cosS * (-1 + 2 * c2 * c2)));
        if (Math.abs(lam - lp) < 1e-12) { ok = true; break; }
      }
      if (!ok) { // near-antipodal fallback: spherical great circle
        const dl = (KAABA_LON - lo) * r, f1 = la * r, f2 = KAABA_LAT * r;
        const br = (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / r + 360) % 360;
        return { bearing: br, km: 0 };
      }
      const u2 = cosAl2 * (a * a - b * b) / (b * b);
      const A = 1 + u2 / 16384 * (4096 + u2 * (-768 + u2 * (320 - 175 * u2)));
      const B = u2 / 1024 * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
      const dS = B * sinS * (c2 + B / 4 * (cosS * (-1 + 2 * c2 * c2) - B / 6 * c2 * (-3 + 4 * sinS * sinS) * (-3 + 4 * c2 * c2)));
      const az = Math.atan2(cU2 * Math.sin(lam), cU1 * sU2 - sU1 * cU2 * Math.cos(lam));
      return { bearing: (az / r + 360) % 360, km: b * A * (sig - dS) / 1000 };
    }

    /* ===== v2.2: occasions, reminders, next prayer, qibla, save ===== */
    const OCC_S = { '1-1': ['نوروز', 1], '1-2': ['نوروز', 1], '1-3': ['نوروز', 1], '1-4': ['نوروز', 1], '1-12': ['روز جمهوری اسلامی', 1], '1-13': ['سیزده‌بدر', 1], '3-14': ['رحلت امام خمینی', 1], '3-15': ['قیام ۱۵ خرداد', 1], '11-22': ['پیروزی انقلاب اسلامی', 1], '12-29': ['ملی شدن صنعت نفت', 1] };
    const OCC_Q = { '1-1': ['آغاز سال هجری قمری', 0], '1-9': ['تاسوعا (تعطیل رسمی · روزه مستحب)', 1], '1-10': ['عاشورا (تعطیل رسمی · روزه مستحب)', 1], '3-12': ['آغاز هفتهٔ وحدت · میلاد پیامبر ﷺ به روایت اهل سنت', 0], '3-17': ['میلاد پیامبر ﷺ و امام جعفر صادق (ع) · تعطیل رسمی', 1], '7-27': ['تاریخ مشهور و غیرقطعیِ معراج (تعیین روز دقیق محل اختلاف)', 0], '8-15': ['نیمهٔ شعبان؛ دربارهٔ فضیلت ویژه و اعمال اختصاصی آن اختلاف حدیثی وجود دارد', 0], '9-1': ['آغاز ماه رمضان', 0], '9-27': ['شب بیست‌وهفتم رمضان؛ یکی از شب‌های محتمل قدر، نه تاریخ قطعی', 0], '10-1': ['عید سعید فطر', 1], '10-2': ['عید فطر', 1], '12-9': ['روز عرفه', 0], '12-18': ['عید سعید غدیر خم · تعطیل رسمی', 1], '12-10': ['عید سعید قربان', 1] };
    let reminders = LS('owqat_rem', []);
    let calendarEvents = LS('owqat_calendar_events', []);
    if (!Array.isArray(calendarEvents)) calendarEvents = [];
    function occFor(d, mi, all) {
      // national (Shamsi) occasions such as 22 Bahman appear in daily/weekly/monthly outputs only when "include calendar occasions" is ticked
      const _times = ['daily', 'weekly', 'monthly', 'qmonth'].includes(state.view), _on = !!(document.getElementById('includeOfficialEvents') || {}).checked;
      const out = [], s = (all || !_times || _on) ? OCC_S[`${mi}-${d.shamsi}`] : null; if (s) out.push({ t: s[0], h: !!s[1] });
      if (d.q_month_num) {
        const qd = d.q_day + state.qOffset, q = OCC_Q[`${d.q_month_num}-${qd}`]; if (q) out.push({ t: q[0], h: !!q[1] });
        if (qd >= 13 && qd <= 15 && d.q_month_num !== 9 && !(d.q_month_num === 12 && qd === 13)) out.push({ t: 'ایام‌البیض (روزه مستحب)', h: false });
      }
      reminders.filter(r => r.m === mi && r.d === d.shamsi).forEach(r => out.push({ t: '🔔 ' + r.t, h: false }));
      calendarEvents.filter(r => r.date === d.miladi).forEach(r => out.push({ t: (r.type === 'reminder' ? '🔔 ' : '📝 ') + (r.time ? r.time + ' — ' : '') + r.title, h: false }));
      return out;
    }
    function occList(days) {
      let l = ''; days.forEach(d => occFor(d, state.monthIdx + 1).forEach(o => { l += `<li class="${o.h ? 'h' : ''}"><b>${toFa(d.shamsi)}</b> ${esc(o.t)}</li>`; }));
      return l ? `<ul class="occ-list wide">${l}</ul>` : '';
    }
    document.getElementById('btnNotif').addEventListener('click', () => {
      if (!('Notification' in window)) { alert('این مرورگر از اعلان پشتیبانی نمی‌کند.'); return; }
      Notification.requestPermission().then(p => alert(p === 'granted' ? 'اعلان فعال شد؛ یادآوری‌های زمان‌دار هم اعلام می‌شوند.' : 'اجازه‌ی اعلان داده نشد.'));
    });
    const PRN = [['sobh', 'صبح'], ['toloo', 'طلوع'], ['zohr', 'ظهر'], ['asr', 'عصر'], ['maghreb', 'مغرب'], ['esha', 'عشاء']];
    const IQAMA_PRAYERS = [['sobh', 'صبح'], ['zohr', 'ظهر'], ['asr', 'عصر'], ['maghreb', 'مغرب'], ['esha', 'عشاء']];
    const IQAMA_DEFAULTS = { minutes: { sobh: 25, zohr: 10, asr: 10, maghreb: 10, esha: 10 }, adhanMode: 'off', iqamaBeeps: 2, iqamaEnabled: true, adhanTone: 'bell', iqamaTone: 'soft', adhanBeeps: 3, preIqama: 0, volume: 70 };
    const iqamaLoaded = LS('owqat_iqama_cfg', null);
    let iqamaSettings = { ...IQAMA_DEFAULTS, ...(iqamaLoaded || {}), minutes: { ...IQAMA_DEFAULTS.minutes, ...((iqamaLoaded && iqamaLoaded.minutes) || {}) } };
    let adhanAudioData = LS('owqat_adhan_audio', '');
    let audioContext = null;
    const to24 = (k, t) => { let [hh, mm] = String(t).split(':').map(Number); if (['asr', 'maghreb', 'esha'].includes(k) && hh < 12) hh += 12; return hh * 60 + mm; };
    const isoOf = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    function findDay(iso) {
      const c = getActiveCity(); if (!c) return null;
      for (let i = 0; i < 12; i++) { const d = (c.months[MONTH_NAMES[i]] || []).find(x => x.miladi === iso); if (d) return { d, mi: i + 1 }; }
      return null;
    }
    function saveIqamaSettings() {
      LSset('owqat_iqama_cfg', iqamaSettings);
      updateNext();
    }
    function renderIqamaControls() {
      document.getElementById('iqamaRows').innerHTML = IQAMA_PRAYERS.map(([key, name]) =>
        `<label class="iqama-row"><b>${name}</b><span>اذان تا اقامه:</span><input type="number" min="0" max="180" step="1" data-iqama-key="${key}" value="${Math.max(0, Math.min(180, Number(iqamaSettings.minutes[key]) || 0))}" /><span>دقیقه</span></label>`
      ).join('');
      { const v = iqamaSettings.adhanMode === 'audio' ? 'beep' : iqamaSettings.adhanMode; document.getElementById('adhanMode').value = ['off', 'beep'].includes(v) ? v : 'off'; }
      document.querySelectorAll('.tone-select').forEach(sel => { sel.innerHTML = Object.entries(TONES).map(([k, t]) => `<option value="${k}">${t.n}</option>`).join(''); });
      document.querySelectorAll('.count-select').forEach(sel => { sel.innerHTML = [1, 2, 3, 4, 5].map(n => `<option value="${n}">${toFa(n)}</option>`).join(''); });
      document.getElementById('adhanTone').value = TONES[iqamaSettings.adhanTone] ? iqamaSettings.adhanTone : 'bell';
      document.getElementById('iqamaTone').value = TONES[iqamaSettings.iqamaTone] ? iqamaSettings.iqamaTone : 'soft';
      document.getElementById('adhanBeeps').value = String(clampN(iqamaSettings.adhanBeeps, 1, 5, 3));
      document.getElementById('iqamaBeeps').value = String(clampN(iqamaSettings.iqamaBeeps, 1, 5, 2));
      document.getElementById('preIqama').value = String(iqamaSettings.preIqama || 0);
      document.getElementById('alertVolume').value = String(clampN(iqamaSettings.volume, 10, 100, 70));
      document.getElementById('iqamaAlertEnabled').checked = iqamaSettings.iqamaEnabled !== false;
    }
    const clampN = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : d; };
    const TONES = {
      soft:    { n: 'ملایم',           notes: [523], type: 'sine',     dur: .55, gap: .75, vol: .16 },
      bell:    { n: 'زنگ آرام',        notes: [784], type: 'sine',     dur: 1.3, gap: 1.0, vol: .17, harm: [2, 3] },
      chime:   { n: 'دو نُت (دینگ‌دانگ)', notes: [880, 659], type: 'triangle', dur: .6, gap: 1.1, vol: .14 },
      drop:    { n: 'قطره',            notes: [920], type: 'sine',     dur: .32, gap: .55, vol: .18, sweep: 430 },
      marimba: { n: 'ماریمبا',          notes: [660, 990], type: 'sine', dur: .35, gap: .7, vol: .16, step: .16 },
      classic: { n: 'بوق کلاسیک',      notes: [880], type: 'sine',     dur: .22, gap: .36, vol: .2 }
    };
    function playBeeps(count = 1, toneKey) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        if (!audioContext) audioContext = new AudioCtx();
        if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
        const tone = TONES[toneKey] || TONES[iqamaSettings.iqamaTone] || TONES.soft;
        const master = clampN(iqamaSettings.volume, 10, 100, 70) / 100;
        const note = (freq, at, vol) => {
          const osc = audioContext.createOscillator(), gain = audioContext.createGain();
          osc.type = tone.type; osc.frequency.setValueAtTime(freq, at);
          if (tone.sweep) osc.frequency.exponentialRampToValueAtTime(tone.sweep, at + tone.dur);
          gain.gain.setValueAtTime(.0001, at); gain.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * master), at + .03);
          gain.gain.exponentialRampToValueAtTime(.0001, at + tone.dur);
          osc.connect(gain); gain.connect(audioContext.destination); osc.start(at); osc.stop(at + tone.dur + .05);
        };
        let at = audioContext.currentTime + .03;
        const step = tone.step || tone.dur * .55;
        for (let i = 0; i < clampN(count, 1, 5, 1); i++) {
          tone.notes.forEach((f, j) => {
            note(f, at + j * step, tone.vol);
            (tone.harm || []).forEach(h => note(f * h, at + j * step, tone.vol * .25));
          });
          at += tone.gap + (tone.notes.length - 1) * step;
        }
        return true;
      } catch (_) { return false; }
    }
    function playAdhan(test = false) {
      if (iqamaSettings.adhanMode === 'audio' && adhanAudioData) {
        try { const a = new Audio(adhanAudioData); a.volume = clampN(iqamaSettings.volume, 10, 100, 70) / 100; a.play().catch(() => playBeeps(iqamaSettings.adhanBeeps, iqamaSettings.adhanTone)); return; } catch (_) {}
      }
      if (iqamaSettings.adhanMode === 'beep' || iqamaSettings.adhanMode === 'audio' || test) playBeeps(iqamaSettings.adhanBeeps, iqamaSettings.adhanTone);
    }
    function prayerScheduleAround(now) {
      const events = [];
      for (let dayOffset = -1; dayOffset <= 1; dayOffset++) {
        const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
        const date = isoOf(dayDate), found = findDay(date);
        if (!found) continue;
        IQAMA_PRAYERS.forEach(([key, name]) => {
          const [hh, mm] = String(found.d[key] || '').split(':').map(Number);
          if (!Number.isFinite(hh) || !Number.isFinite(mm)) return;
          const minuteOfDay = to24(key, found.d[key]);
          const adhanAt = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), Math.floor(minuteOfDay / 60), minuteOfDay % 60);
          const iqamaAt = new Date(adhanAt.getTime() + Math.max(0, Number(iqamaSettings.minutes[key]) || 0) * 60000);
          events.push({ type: 'adhan', key, name, date, at: adhanAt });
          events.push({ type: 'iqama', key, name, date, at: iqamaAt });
          const pre = clampN(iqamaSettings.preIqama, 0, 10, 0), gapMin = Math.max(0, Number(iqamaSettings.minutes[key]) || 0);
          if (pre > 0 && pre < gapMin) events.push({ type: 'pre', key, name, date, at: new Date(iqamaAt.getTime() - pre * 60000), pre });
        });
      }
      return events;
    }
    function countdownFa(ms) {
      const total = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
      return h ? `${toFa(h)}:${toFa(String(m).padStart(2, '0'))}:${toFa(String(s).padStart(2, '0'))}` : `${toFa(String(m).padStart(2, '0'))}:${toFa(String(s).padStart(2, '0'))}`;
    }
    function notifyUser(title, body) {
      try { if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body }); } catch (_) {}
    }
    function processDueAlerts(now, schedule) {
      const savedFired = LS('owqat_alerts_fired', []);
      const fired = new Set(Array.isArray(savedFired) ? savedFired : []), nowMs = now.getTime();
      let changed = false;
      schedule.forEach(ev => {
        const key = `${activeCityId}:${ev.date}:${ev.key}:${ev.type}`;
        if (nowMs >= ev.at.getTime() && nowMs - ev.at.getTime() < 90000 && !fired.has(key)) {
          fired.add(key); changed = true;
          if (ev.type === 'adhan' && iqamaSettings.adhanMode !== 'off') {
            playAdhan(); notifyUser('وقت اذان', `اذان ${ev.name}`);
          } else if (ev.type === 'iqama' && iqamaSettings.iqamaEnabled !== false) {
            playBeeps(iqamaSettings.iqamaBeeps, iqamaSettings.iqamaTone); notifyUser('وقت اقامه', `اقامهٔ نماز ${ev.name}`);
          } else if (ev.type === 'pre' && iqamaSettings.iqamaEnabled !== false) {
            playBeeps(1, iqamaSettings.iqamaTone); notifyUser('نزدیک اقامه', `${toFa(ev.pre)} دقیقه تا اقامهٔ نماز ${ev.name}`);
          }
        }
      });
      calendarEvents.filter(ev => ev.type === 'reminder' && ev.time && ev.date === isoOf(now)).forEach(ev => {
        const [hh, mm] = ev.time.split(':').map(Number);
        if (!Number.isFinite(hh) || !Number.isFinite(mm)) return;
        const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm);
        const key = `${activeCityId}:${ev.id}:calendar`;
        if (nowMs >= at.getTime() && nowMs - at.getTime() < 90000 && !fired.has(key)) {
          fired.add(key); changed = true; playBeeps(2, 'chime'); notifyUser('یادآوری', ev.title);
        }
      });
      if (changed) LSset('owqat_alerts_fired', [...fired].slice(-40));
    }
    let selectedCalendarDate = '';
    function dayShamsiKey(iso) { const d = flatDays.find(x => x.miladi === iso); return d ? { m: d.monthIdx + 1, d: d.shamsi } : null; }
    function renderCalendarDayEvents() {
      const list = calendarEvents.filter(ev => ev.date === selectedCalendarDate);
      const sk = dayShamsiKey(selectedCalendarDate);
      const yearly = sk ? reminders.map((r, i) => ({ r, i })).filter(x => x.r.m === sk.m && x.r.d === sk.d) : [];
      const yHtml = yearly.map(x => `<div class="day-event"><span><b>🔁 یادآوری سالانه</b><br>${esc(x.r.t)}</span><button type="button" class="btn btn-sm btn-danger" data-remove-yearly="${x.i}">حذف</button></div>`).join('');
      document.getElementById('calendarDayEvents').innerHTML = (list.length || yearly.length) ? yHtml + list.map(ev =>
        `<div class="day-event"><span><b>${ev.type === 'reminder' ? '🔔 یادآوری' : '📝 یادداشت'}</b>${ev.time ? `<small> · ${esc(ev.time)}</small>` : ''}<br>${esc(ev.title)}</span><button type="button" class="btn btn-sm btn-danger" data-remove-calendar-event="${esc(ev.id)}">حذف</button></div>`
      ).join('') : '<p class="hint">برای این روز هنوز چیزی ثبت نشده است.</p>';
    }
    function openCalendarDay(iso) {
      if (!iso) return;
      selectedCalendarDate = iso;
      const dayIndex = flatDays.findIndex(d => d.miladi === iso);
      if (dayIndex >= 0) {
        state.flatIdx = dayIndex; state.monthIdx = flatDays[dayIndex].monthIdx; state.dayIdx = flatDays[dayIndex].dayIdx;
        document.getElementById('monthSelect').value = state.monthIdx; fillDaySelect(); document.getElementById('daySelect').value = state.dayIdx;
        renderDashboard();
        const d = flatDays[dayIndex];
        document.getElementById('calendarDayTitle').textContent = `${d.weekday} · ${shamsiFull(d, d.monthName)}`;
      } else {
        document.getElementById('calendarDayTitle').textContent = toFa(iso);
      }
      document.getElementById('calendarEventTitle').value = '';
      document.getElementById('calendarEventTime').value = '';
      document.getElementById('calendarEventYearly').checked = false;
      renderCalendarDayEvents();
      document.getElementById('calendarDayModal').hidden = false;
      document.getElementById('calendarEventTitle').focus();
    }
    document.getElementById('cardBody').addEventListener('click', e => {
      const day = e.target.closest('[data-cal-date]');
      if (day) openCalendarDay(day.dataset.calDate);
    });
    document.getElementById('btnCloseDayModal').addEventListener('click', () => { document.getElementById('calendarDayModal').hidden = true; });
    document.getElementById('calendarDayModal').addEventListener('click', e => { if (e.target.id === 'calendarDayModal') e.currentTarget.hidden = true; });
    document.getElementById('btnSaveCalendarEvent').addEventListener('click', () => {
      const title = document.getElementById('calendarEventTitle').value.trim();
      if (!selectedCalendarDate || !title) { alert('عنوان یادداشت یا یادآوری را وارد کنید.'); return; }
      const sk = dayShamsiKey(selectedCalendarDate);
      if (document.getElementById('calendarEventYearly').checked && sk) {
        reminders.push({ m: sk.m, d: sk.d, t: title }); LSset('owqat_rem', reminders);
      } else {
        calendarEvents.push({ id: 'ce' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), date: selectedCalendarDate,
          type: document.getElementById('calendarEventType').value, time: document.getElementById('calendarEventTime').value, title });
        LSset('owqat_calendar_events', calendarEvents);
      }
      document.getElementById('calendarEventYearly').checked = false;
      renderCalendarDayEvents(); render(); updateNext();
      document.getElementById('calendarEventTitle').value = ''; document.getElementById('calendarEventTime').value = '';
    });
    document.getElementById('calendarDayEvents').addEventListener('click', e => {
      const y = e.target.closest('[data-remove-yearly]');
      if (y) { reminders.splice(+y.dataset.removeYearly, 1); LSset('owqat_rem', reminders); renderCalendarDayEvents(); render(); updateNext(); return; }
      const b = e.target.closest('[data-remove-calendar-event]'); if (!b) return;
      calendarEvents = calendarEvents.filter(ev => ev.id !== b.dataset.removeCalendarEvent);
      LSset('owqat_calendar_events', calendarEvents); renderCalendarDayEvents(); render(); updateNext();
    });
    document.getElementById('iqamaRows').addEventListener('input', e => {
      const key = e.target.dataset.iqamaKey; if (!key) return;
      iqamaSettings.minutes[key] = Math.max(0, Math.min(180, Number(e.target.value) || 0)); saveIqamaSettings();
    });
    document.getElementById('adhanMode').addEventListener('change', e => { iqamaSettings.adhanMode = e.target.value; saveIqamaSettings(); });
    document.getElementById('iqamaBeeps').addEventListener('change', e => { iqamaSettings.iqamaBeeps = clampN(e.target.value, 1, 5, 2); saveIqamaSettings(); });
    document.getElementById('adhanBeeps').addEventListener('change', e => { iqamaSettings.adhanBeeps = clampN(e.target.value, 1, 5, 3); saveIqamaSettings(); });
    document.getElementById('adhanTone').addEventListener('change', e => { iqamaSettings.adhanTone = e.target.value; saveIqamaSettings(); playBeeps(1, e.target.value); });
    document.getElementById('iqamaTone').addEventListener('change', e => { iqamaSettings.iqamaTone = e.target.value; saveIqamaSettings(); playBeeps(1, e.target.value); });
    document.getElementById('preIqama').addEventListener('change', e => { iqamaSettings.preIqama = clampN(e.target.value, 0, 10, 0); saveIqamaSettings(); });
    document.getElementById('alertVolume').addEventListener('change', e => { iqamaSettings.volume = clampN(e.target.value, 10, 100, 70); saveIqamaSettings(); playBeeps(1, iqamaSettings.iqamaTone); });
    function applyDesign(v) {
      const d = ['classic', 'soft', 'minimal'].includes(v) ? v : 'classic', pa = document.getElementById('printArea');
      pa.classList.remove('ds-classic', 'ds-soft', 'ds-minimal'); pa.classList.add('ds-' + d);
      document.getElementById('designSelect').value = d;
      try { localStorage.setItem('owqat_design', d); } catch (_) {}
    }
    state.dailyStyle = (() => { try { const s = localStorage.getItem('owqat_dstyle'); return ['cards','list','mehrab','night','tile'].includes(s) ? s : 'cards'; } catch (_) { return 'cards'; } })();
    document.getElementById('dailyStyle').value = state.dailyStyle;
    document.getElementById('dailyStyle').addEventListener('change', e => {
      state.dailyStyle = e.target.value; try { localStorage.setItem('owqat_dstyle', state.dailyStyle); } catch (_) {}
      state.view = 'daily'; document.getElementById('viewMode').value = 'daily'; applyPaperForView('daily'); updateViewVisibility(); render();
    });
    document.getElementById('designSelect').addEventListener('change', e => applyDesign(e.target.value));
    applyDesign((() => { try { return localStorage.getItem('owqat_design'); } catch (_) { return ''; } })());
    document.getElementById('iqamaAlertEnabled').addEventListener('change', e => { iqamaSettings.iqamaEnabled = e.target.checked; saveIqamaSettings(); });
    document.getElementById('btnTestAdhan').addEventListener('click', () => {
      if (iqamaSettings.adhanMode === 'audio' && !adhanAudioData) { alert('ابتدا فایل صوتی اذان را انتخاب کنید.'); return; }
      playAdhan(true);
    });
    document.getElementById('btnTestIqama').addEventListener('click', () => playBeeps(iqamaSettings.iqamaBeeps, iqamaSettings.iqamaTone));
    document.getElementById('adhanAudioFile').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0]; if (!file) return;
      if (!file.type.startsWith('audio/')) { alert('لطفاً فایل صوتی انتخاب کنید.'); e.target.value = ''; return; }
      if (file.size > 2 * 1024 * 1024) { alert('حجم فایل صوتی باید حداکثر ۲ مگابایت باشد.'); e.target.value = ''; return; }
      const reader = new FileReader();
      reader.onload = ev => {
        const data = String(ev.target.result || '');
        try { localStorage.setItem('owqat_adhan_audio', JSON.stringify(data)); adhanAudioData = data; alert('فایل اذان در همین مرورگر ذخیره شد.'); }
        catch (_) { alert('فضای ذخیره‌سازی مرورگر کافی نیست. فایل صوتی کوچک‌تری انتخاب کنید.'); }
      };
      reader.onerror = () => alert('خواندن فایل صوتی ناموفق بود.');
      reader.readAsDataURL(file);
    });
    function updateNext() {
      const el = document.getElementById('dashNext'); if (!el) return;
      const now = new Date(), t = findDay(isoOf(now)), parts = [];
      const schedule = prayerScheduleAround(now);
      processDueAlerts(now, schedule);
      const iqamaEl = document.getElementById('dashIqama');
      const nowMs = now.getTime(), advs = schedule.filter(ev => ev.type === 'adhan').sort((a, b) => a.at - b.at);
      const lastAd = advs.filter(ev => ev.at.getTime() <= nowMs).pop(), nextAd = advs.find(ev => ev.at.getTime() > nowMs);
      const lastIq = lastAd && schedule.find(ev => ev.type === 'iqama' && ev.key === lastAd.key && ev.date === lastAd.date);
      let phase = '';
      if (lastIq && lastIq.at.getTime() > nowMs) phase = `<span class="dchip iqama-chip">🕌 تا اقامهٔ ${lastIq.name}: ${countdownFa(lastIq.at.getTime() - nowMs)}</span>`;
      else if (nextAd) phase = `<span class="dchip iqama-chip">⏳ تا اذان ${nextAd.name}: ${countdownFa(nextAd.at.getTime() - nowMs)} مانده</span>`;
      if (iqamaEl) iqamaEl.innerHTML = phase;
      { const nxN = document.getElementById('nxName'); if (nxN) {
          const pad = x => String(x).padStart(2, '0');
          document.getElementById('nxName').textContent = nextAd ? nextAd.name : 'صبح فردا';
          document.getElementById('nxTime').textContent = nextAd ? toFa(pad(nextAd.at.getHours()) + ':' + pad(nextAd.at.getMinutes())) : '';
          document.getElementById('nxCount').textContent = nextAd ? countdownFa(nextAd.at.getTime() - nowMs) : '';
          const span = lastAd && nextAd ? nextAd.at.getTime() - lastAd.at.getTime() : 0;
          document.getElementById('nxBar').style.width = span > 0 ? Math.min(100, Math.max(0, (nowMs - lastAd.at.getTime()) / span * 100)) + '%' : '0%';
      } }
      if (t) {
        const cur = now.getHours() * 60 + now.getMinutes(), nx = PRN.map(([k, n]) => ({ k, n, m: to24(k, t.d[k]) })).find(x => x.m > cur);
        if (nx) { const df = nx.m - cur; parts.push(`⏳ ${nx.n} ${toFa(t.d[nx.k])} — ${df >= 60 ? toFa(Math.floor(df / 60)) + ' ساعت و ' : ''}${toFa(df % 60)} دقیقه مانده`); }
        else parts.push('⏳ نماز بعدی: صبح فردا');
      }
      const la = parseFloat(normFa(document.getElementById('lat').value).replace('/', '.')), lo = parseFloat(normFa(document.getElementById('lon').value).replace('/', '.'));
      if (!isNaN(la) && !isNaN(lo)) {
        parts.push(`🧭 قبله ${toFa(Math.round(qiblaGeo(la, lo).bearing))}°`);
      }
      const ev = [];
      [0, 1].forEach(k => { const f = findDay(isoOf(new Date(now.getTime() + k * 864e5))); if (f) occFor(f.d, f.mi, true).forEach(o => ev.push((k ? 'فردا: ' : 'امروز: ') + o.t)); });
      el.innerHTML = parts.map(p => `<span class="dchip">${p}</span>`).join('') + ev.map(e => `<span class="dchip ev">🔔 ${esc(e)}</span>`).join('');
      try { if (ev.length && 'Notification' in window && Notification.permission === 'granted' && LS('owqat_notified', '') !== isoOf(now)) { new Notification('یادآوری اوقات شرعی', { body: ev.join('\n') }); LSset('owqat_notified', isoOf(now)); } } catch (e) {}
    }
    const fab = document.getElementById('btnSave');
    const markDirty = () => { fab.classList.add('dirty'); fab.textContent = '💾 ذخیره تغییرات'; };
    const ctl = document.querySelector('.controls');
    ctl.addEventListener('input', markDirty); ctl.addEventListener('change', markDirty);
    ctl.addEventListener('click', e => { if (e.target.closest('.theme-dot,.pat-dot,.rm,.btn,.qa-btn')) markDirty(); });
    fab.addEventListener('click', () => {
      const th = document.querySelector('[data-theme]:not(.theme-dot)');
      LSset('owqat_settings', { theme: th ? th.getAttribute('data-theme') : '', footer: document.getElementById('footerText').value, qOffset: state.qOffset });
      saveAll(); LSset('owqat_rem', reminders);
      fab.classList.remove('dirty'); fab.textContent = '✅ ذخیره شد'; setTimeout(() => { if (!fab.classList.contains('dirty')) fab.textContent = '💾 ذخیره'; }, 2000);
    });
    function applySaved() {
      const s = LS('owqat_settings', null); if (!s) return;
      if (s.theme) { const dot = document.querySelector(`.theme-dot[data-t="${s.theme}"]`); if (dot) dot.click(); }
      if (s.footer != null) { const f = document.getElementById('footerText'); f.value = s.footer; f.dispatchEvent(new Event('input', { bubbles: true })); }
      if (typeof s.qOffset === 'number') { state.qOffset = 0; showOff(); render(); }
      fab.classList.remove('dirty'); fab.textContent = '💾 ذخیره';
    }
    function renderXlHead(days, monthName) {
      const el = document.getElementById('xlHead'); if (!el || !days || !days.length) return;
      const c = getActiveCity() || {}, lat = s => String(s || '').replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/[٫.]/, '/');
      const q = [], g = [], ge = [];
      days.forEach(d => {
        if (d.q_month) { const k = `${d.q_month} (${d.q_month_num})`; if (!q.includes(k)) q.push(k); }
        if (d.miladi) { const m = +d.miladi.split('-')[1]; if (!g.includes(GREG_MONTHS_FA[m])) { g.push(GREG_MONTHS_FA[m]); ge.push(`${ENG_MONTHS[m]}(${m})`); } }
      });
      const f = days[0], mi = state.monthIdx + 1, y = curYear(), coords = c.lat && c.lon ? ` (مختصات جغرافیایی: ${lat(c.lat)} شمالی و ${lat(c.lon)} شرقی)` : '';
      const vf = { daily: ' · روزانه', weekly: ' · هفتگی', calendar: ' · تقویم شمسی', annual: ' · تقویم سال' }[state.view] || '';
      const _am0 = (typeof activeMosque === 'function') ? activeMosque() : null, _lg0 = mosqueLogoOf(_am0, c);
      el.innerHTML = `<div class="xl-title">${_lg0 ? `<img src="${_lg0}" alt="">` : ''}<span>جدول اوقات شرعی نمازهای پنجگانه به افق ${esc(c.name || '')} و حومه${coords}</span></div>
        <div class="xl-row xl-r3"><div class="y-s">${y}</div><div class="y-q">${f.q_year || ''}</div><div class="y-g">${f.miladi ? f.miladi.slice(0, 4) : ''}</div></div>
        <div class="xl-note">سال ${y} شمسی - ${monthName} (${mi})</div>`;
    }
    function metaHtml(days) {
      const sh = [], q = [], g = [], yq = [], yg = [], en = [];
      days.forEach(d => {
        const mn = d.monthName || MONTH_NAMES[state.monthIdx], ks = `${mn} (${MONTH_NAMES.indexOf(mn) + 1})`; if (!sh.includes(ks)) sh.push(ks);
        if (d.q_month) { const k = `${d.q_month} (${d.q_month_num})`; if (!q.includes(k)) q.push(k); if (!yq.includes(d.q_year)) yq.push(d.q_year); }
        if (d.miladi) { const p = d.miladi.split('-'), k2 = `${GREG_MONTHS_FA[+p[1]]} (${+p[1]})`; if (!g.includes(k2)) g.push(k2); if (!yg.includes(p[0])) yg.push(p[0]);
          const ke = `${ENG_MONTHS[+p[1]]}(${+p[1]})`; if (!en.includes(ke)) en.push(ke); }
      });
      const zod = ZODIAC[(days[0] && days[0].monthName) || MONTH_NAMES[state.monthIdx]] || '';
      const box = (cls, lab, val, sub, ltr) => `<div class="mh-box ${cls}"><small>${lab}</small><b>${val}</b>${sub ? `<span${ltr ? ' dir="ltr"' : ''}>${sub}</span>` : ''}</div>`;
      return '<div class="mh-boxes">' + box('mh-s', 'ماه شمسی', toFa(sh.join(' / ')) + ' ' + toFa(curYear()), zod, false)
        + (q.length ? box('mh-q', 'ماه قمری', toFa(q.join(' / ')) + ' ' + toFa(yq.join('/')), '', false) : '')
        + box('mh-g', 'ماه میلادی', toFa(g.join(' / ')) + ' ' + toFa(yg.join('/')), en.join(' ') + ' ' + yg.join('/'), true) + '</div>';
    }
    function setView(v) {
      if (v === 'calendar') v = 'monthly';
      state.view = v; const sel = document.getElementById('viewMode');
      if ([...sel.options].some(o => o.value === v)) sel.value = v; else sel.selectedIndex = -1;
      applyPaperForView(v); updateViewVisibility(); render();
    }
    function calMove(dm) {
      state.monthIdx = (state.monthIdx + dm + 12) % 12; state.dayIdx = 0;
      document.getElementById('monthSelect').value = state.monthIdx; fillDaySelect(); syncFlat();
      if (!['calendar', 'annual'].includes(state.view)) state.view = 'calendar';
      document.getElementById('calMonthLbl').textContent = MONTH_NAMES[state.monthIdx]; render();
    }
    document.getElementById('btnCalMonth').addEventListener('click', () => { setView('calendar'); document.getElementById('calMonthLbl').textContent = MONTH_NAMES[state.monthIdx]; });
    document.getElementById('btnCalYear').addEventListener('click', () => setView('annual'));
    document.getElementById('calPrev').addEventListener('click', () => calMove(-1));
    document.getElementById('calNext').addEventListener('click', () => calMove(1));
    document.getElementById('btnOpenShamsiCalendar').addEventListener('click', () => {
      setView('calendar');
      document.getElementById('calMonthLbl').textContent = MONTH_NAMES[state.monthIdx];
      document.getElementById('printArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    const HS = { 'محرم': 'محرم', 'صفر': 'صفر', 'ربیع‌الاول': 'ربیع‌الاول', 'ربیع الاول': 'ربیع‌الاول', 'ربیع‌الثانی': 'ربیع‌الثانی', 'ربیع الثانی': 'ربیع‌الثانی', 'جمادی‌الاول': 'جمادی‌الاول', 'جمادی الاول': 'جمادی‌الاول', 'جمادی‌الثانی': 'جمادی‌الثانی', 'جمادی الثانی': 'جمادی‌الثانی', 'رجب': 'رجب', 'شعبان': 'شعبان', 'رمضان': 'رمضان', 'شوال': 'شوال', 'ذی‌القعده': 'ذی‌القعده', 'ذی القعده': 'ذی‌القعده', 'ذی‌الحجه': 'ذی‌الحجه', 'ذی الحجه': 'ذی‌الحجه' };
    const hjOf = d => `${toFa(Math.min(30, Math.max(1, (d.q_day || 1) + state.qOffset)))} ${HS[String(d.q_month || '').trim()] || String(d.q_month || '')}`;
    function buildCalendar(days, monthName, todayShamsi) {
      const heads = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
      const off = Math.max(0, heads.indexOf(days[0].weekday)), mi = state.monthIdx + 1;
      const cells = '<div class="cal-e"></div>'.repeat(off) + days.map(d => {
        const oc = occFor(d, mi);
        return `<button type="button" class="cal-d${d.weekday === 'جمعه' || oc.some(o => o.h) ? ' fri' : ''}${oc.length ? ' occ' : ''}${d.shamsi === todayShamsi ? ' is-today' : ''}${calendarEvents.some(e => e.date === d.miladi) ? ' user-event' : ''}" data-cal-date="${esc(d.miladi || '')}" title="برای ثبت یادداشت یا یادآوری انتخاب کنید"><span class="wn">${d.weekday}</span><b>${toFa(d.shamsi)}</b><span class="hj">${hjOf(d)}</span></button>`;
      }).join('');
      return `<div class="ornament">✦ تقویم شمسی ${monthName} ${toFa(curYear())} ✦</div><div class="month-wrap"><div class="cal-grid">${heads.map(x => `<div class="cal-h${x === 'جمعه' ? ' fri' : ''}">${x}</div>`).join('')}${cells}</div>
        <div class="cal-key">بالا: روز هفته · وسط: روز شمسی · پایین: روز و ماه قمری · نقطه: مناسبت</div></div>${occList(days)}`;
    }

    function isHoliday(d, mi) { return d.weekday === 'جمعه' || occFor(d, mi).some(o => o.h); }
    const BRAND_IMG = 'data:image/png;base64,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';
    function withTitle(body) {
      const c = getActiveCity() || {}, la = s => String(s || '').replace(/[۰-۹]/g, x => x.charCodeAt(0) - 1776).replace(/[٫.]/, '/');
      const co = c.lat && c.lon ? ` (مختصات جغرافیایی: ${la(c.lat)} شمالی و ${la(c.lon)} شرقی)` : '';
      const _am = (typeof activeMosque === 'function') ? activeMosque() : null, _logo = mosqueLogoOf(_am, c);
      const _showM = _am && mosqueRealName(_am) && mosqueNameOn() && ['daily', 'weekly', 'monthly', 'qmonth'].includes(state.view);
      const mosqueLine = _showM ? `<div class="mosque-line">🕌 ${esc(_am.name)}</div>` : '';
      const head = `<div class="xl-title2">${_logo ? `<img src="${_logo}" alt="">` : ''}<span class="t-main">جدول اوقات شرعی نمازهای پنجگانه</span><span class="t-city">به افق <b class="city-nm">${esc(c.name || '')}</b> و حومه</span>${co ? `<span class="t-co">${co.trim()}</span>` : ''}</div>` + mosqueLine;
      const badge = (['monthly', 'weekly', 'qmonth'].includes(state.view)) ? '' : '';
      return /<div class="ornament">/.test(body) ? head + body.replace(/<div class="ornament">.*?<\/div>/, m => m + badge) : head + badge + body;
    }
    function tick() {
      const n = new Date(), p = x => toFa(String(x).padStart(2, '0')), el = document.getElementById('dashClock');
      if (el) el.innerHTML = `${p(n.getHours())}<i>:</i>${p(n.getMinutes())}<i>:</i>${p(n.getSeconds())}`;
    }
    let pv = null;
    const pvSize = () => document.getElementById('paperSize').value;
    function pdfBlobOf(cv, size, full) {
      const sp = pdfSpec(size, cv), pdf = new window.jspdf.jsPDF({ unit: 'mm', format: sp.format, orientation: sp.orientation });
      const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), mg = (full || !sp.mg) ? 0 : 6, r = Math.min((W - 2 * mg) / cv.width, (H - 2 * mg) / cv.height), w = cv.width * r, hh = cv.height * r;
      pdf.addImage(cv.toDataURL('image/jpeg', 1), 'JPEG', (W - w) / 2, (H - hh) / 2, w, hh);
      return pdf.output('blob');
    }
    function dl(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
    [['btnPvDaily', 'daily'], ['btnPvWeekly', 'weekly'], ['btnPvMonthly', 'monthly']].forEach(([id, v]) => document.getElementById(id).addEventListener('click', e => busy(e.target, async say => {
      say('در حال ساخت…');
      const cv = await captureView(v), blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 1));
      if (!blob) throw new Error('ساخت تصویر ناموفق بود.');
      if (pv && pv.url) URL.revokeObjectURL(pv.url);
      pv = { cv, blob, url: URL.createObjectURL(blob), name: `${fileBase()}-${v}-${pvSize().toUpperCase()}` }; pvPrepare();
      document.getElementById('pvImg').src = pv.url; document.getElementById('pvTitle').textContent = 'پیش‌نمایش ' + VIEW_FA[v];
      document.getElementById('pvModal').hidden = false;
    })));
    document.getElementById('pvClose').addEventListener('click', () => { document.getElementById('pvModal').hidden = true; });
    document.getElementById('pvJpg').addEventListener('click', () => pv && dl(pv.blob, pv.name + '.jpg'));
    document.getElementById('pvPdf').addEventListener('click', () => pv && dl(pdfBlobOf(pv.cv, pvSize(), pv.full), pv.name + '.pdf'));
    function pvPrepare() {
      if (!pv) return;
      try {
        pv.jpgFile = new File([pv.blob], pv.name + '.jpg', { type: 'image/jpeg' });
        pv.pdfFile = new File([pdfBlobOf(pv.cv, pvSize(), pv.full)], pv.name + '.pdf', { type: 'application/pdf' });
      } catch (e) { pv.pdfFile = null; }
    }
    async function shareFilesNow(files) {
      // called straight from a tap with files already built, so the browser allows sharing without saving first
      if (navigator.canShare && navigator.canShare({ files })) {
        try { await navigator.share({ files, title: 'اوقات شرعی' }); return; } catch (e) { if (e.name === 'AbortError') return; }
      }
      files.forEach(f => dl(f, f.name));
      alert('این مرورگر اشتراک‌گذاری مستقیم فایل را پشتیبانی نمی‌کند؛ فایل دانلود شد و از گالری/فایل‌ها می‌توانید بفرستید.');
    }
    document.getElementById('pvShare').addEventListener('click', () => { if (pv && pv.jpgFile) shareFilesNow([pv.jpgFile]); });
    document.getElementById('pvSharePdf').addEventListener('click', () => { if (pv && pv.pdfFile) shareFilesNow([pv.pdfFile]); });
    async function sendOut() {
      try {
        const size = document.getElementById('paperSize').value, cv = await captureCard();
        const jpg = await new Promise(r => cv.toBlob(r, 'image/jpeg', 1));
        const sp = pdfSpec(size, cv), pdf = new window.jspdf.jsPDF({ unit: 'mm', format: sp.format, orientation: sp.orientation });
        const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), mg = sp.mg;
        const r = Math.min((W - 2 * mg) / cv.width, (H - 2 * mg) / cv.height), w = cv.width * r, hh = cv.height * r;
        pdf.addImage(cv.toDataURL('image/jpeg', 1), 'JPEG', (W - w) / 2, (H - hh) / 2, w, hh);
        const nm = `${fileBase()}-${state.view}-${size.toUpperCase()}`;
        const files = [new File([jpg], nm + '.jpg', { type: 'image/jpeg' }), new File([pdf.output('blob')], nm + '.pdf', { type: 'application/pdf' })];
        if (navigator.canShare && navigator.canShare({ files })) {
          try { await navigator.share({ files, title: 'اوقات شرعی' }); return; } catch (e) {
            if (e.name === 'AbortError') return;
            if (pv && pv.url) URL.revokeObjectURL(pv.url);
            pv = { cv, blob: jpg, url: URL.createObjectURL(jpg), full: false, name: nm }; pvPrepare();
            document.getElementById('pvImg').src = pv.url; document.getElementById('pvTitle').textContent = 'برای ارسال، یکی از دکمه‌ها را بزنید';
            document.getElementById('pvModal').hidden = false; return;
          }
        }
        for (const f of files) { const a = document.createElement('a'); a.download = f.name; a.href = URL.createObjectURL(f); a.click(); await wait(400); }
      } catch (err) { alert('خطا در تهیه عکس و PDF: ' + err.message); }
    }
    document.getElementById('btnSend').addEventListener('click', sendOut);
    document.getElementById('btnPrint').addEventListener('click', () => window.print());


    /* ===== v2.9: whole-year save (Shamsi / Hijri months) ===== */
    function qamariGroups() {
      const g = new Map();
      viewFlat.forEach(d => { if (!d.q_month_num) return; const k = d.q_year + '-' + String(d.q_month_num).padStart(2, '0'); if (!g.has(k)) g.set(k, { key: k, label: `${d.q_month} ${toFa(d.q_year)}`, days: [] }); g.get(k).days.push(d); });
      return [...g.values()].sort((a, b) => a.key < b.key ? -1 : 1);
    }
    function fillYearWhat() {
      const sel = document.getElementById('yrWhat'), mode = document.getElementById('yrMode').value, ySel = document.getElementById('yrQYear'), note = document.getElementById('yrNote');
      if (mode === 'qamari') {
        const gs = qamariGroups(), years = [...new Set(gs.map(g => g.days[0].q_year))], keep = ySel.value;
        ySel.style.display = ''; ySel.innerHTML = years.map(y => `<option value="${y}">سال قمری ${toFa(y)}</option>`).join('');
        if (years.map(String).includes(keep)) ySel.value = keep;
        const yg = gs.filter(g => String(g.days[0].q_year) === ySel.value);
        sel.innerHTML = '<option value="all">همهٔ ماه‌های این سال</option>' + yg.map(g => `<option value="${g.key}">${g.days[0].q_month}${g.days.length < 29 ? ` — ناقص: ${toFa(g.days.length)} روز` : ` (${toFa(g.days.length)} روز)`}</option>`).join('');
        note.textContent = yg.length < 12 ? `در اکسل سال شمسی ${toFa(curYear())} فقط ${toFa(yg.length)} ماه از این سال قمری هست.` : '';
      } else {
        ySel.style.display = 'none'; note.textContent = '';
        sel.innerHTML = '<option value="all">همهٔ ماه‌ها (کل سال)</option>' + MONTH_NAMES.map((m, i) => `<option value="${i}">${m}</option>`).join('');
      }
    }
    document.getElementById('yrQYear').addEventListener('change', fillYearWhat);
    document.getElementById('yrMode').addEventListener('change', fillYearWhat);
    async function captureQ(g) {
      state.view = 'qmonth'; state.qList = g.days; applyPaperForView('qmonth'); render(); await wait(250); return captureCard();
    }
    document.getElementById('btnYear').addEventListener('click', e => busy(e.target, async say => {
      const mode = document.getElementById('yrMode').value, what = document.getElementById('yrWhat').value, fmt = document.getElementById('yrFmt').value;
      let items = mode === 'qamari' ? qamariGroups().filter(g => String(g.days[0].q_year) === document.getElementById('yrQYear').value).map(g => ({ id: g.key, name: g.label, cap: () => captureQ(g) }))
        : MONTH_NAMES.map((m, i) => ({ id: String(i), name: m, cap: async () => { state.monthIdx = i; state.dayIdx = 0; fillDaySelect(); return captureView('monthly'); } }));
      if (what !== 'all') items = items.filter(x => x.id === what);
      if (!items.length) throw new Error('ماهی برای ذخیره پیدا نشد.');
      const base = `${fileBase()}-${mode === 'qamari' ? 'qamari' : 'shamsi'}`;
      let pdf = null;
      for (let i = 0; i < items.length; i++) {
        say(`${toFa(i + 1)}/${toFa(items.length)} ${items[i].name}…`);
        const cv = await items[i].cap(), nm = `${base}-${items[i].name.replace(/\s+/g, '-')}`;
        if (fmt === 'jpg') { const a = document.createElement('a'); a.download = nm + '.jpg'; a.href = cv.toDataURL('image/jpeg', 1); a.click(); await wait(500); }
        else if (fmt === 'each') { pdfAdd(null, cv).save(nm + '.pdf'); await wait(700); }
        else pdf = pdfAdd(pdf, cv);
      }
      if (pdf) pdf.save(what === 'all' ? `${base}-${mode === 'qamari' ? document.getElementById('yrQYear').value : 'full-year'}.pdf` : `${base}-${items[0].name.replace(/\s+/g, '-')}.pdf`);
    }));

    /* ===== v2.9: cities folder (read + save next to the app) ===== */
    const idb = (mode, fn) => new Promise((res, rej) => { const o = indexedDB.open('owqat_fs', 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); o.onerror = () => rej(o.error);
      o.onsuccess = () => { const r = fn(o.result.transaction('k', mode).objectStore('k')); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }; });
    let dirHandle = null;
    const dirMsg = s => { const el = document.getElementById('dirStatus'); if (el) el.innerHTML = s; };
    const cityKey = v => String(v || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\s]+/g, ' ').trim().toLowerCase();
    let autoLoading = false;
    function mergeCity(city) {
      city.name = String(city.name || '').trim() || 'شهر جدید'; city.months = city.months || {};
      const ck = cityCanon(city.name), dk = deletedCityKeys();
      if (dk.includes(ck)) { if (autoLoading) return null; setDeletedCityKeys(dk.filter(x => x !== ck)); }
      const ex = cities.find(c => sameCityRecord(c, city));
      if (ex && ex.isDefault) ex.name = city.name;
      if (ex) { if (Object.values(city.months).some(a => a && a.length)) { ex.months = city.months; delete ex._f2; } ex.year = city.year || ex.year; if (city.lat) ex.lat = city.lat; if (city.lon) ex.lon = city.lon; return ex; }
      cities.push(city); ensureCityMosques(city); return city;
    }
    async function ingestFiles(files, label) {
      const ok = [], bad = [];
      for (const f of files) { try { mergeCity(await parseExcelFile(f)); ok.push(f.name); } catch (err) { bad.push(f.name); } }
      if (ok.length) { renderCityUI(); switchCity(activeCityId); saveToStorage(); }
      dirMsg(`${ok.length ? '✅' : '⚠️'} ${label}: ${toFa(ok.length)} شهر خوانده شد${bad.length ? ' · ناموفق: ' + esc(bad.join('، ')) : ''}`);
      return ok.length;
    }
    const isNF = e => e && (e.name === 'NotFoundError' || /could not be found/i.test(String(e.message || '')));
    async function forgetDir() { dirHandle = null; try { if (window.indexedDB) await idb('readwrite', s => s.delete('dir')); } catch (_) {} }
    async function readDirCities(h) {
      let dir = h;
      if (h.name !== 'cities') {
        try { dir = await h.getDirectoryHandle('cities'); }
        catch (e) { try { dir = await h.getDirectoryHandle('cities', { create: true }); } catch (e2) { dir = h; } }
      }
      const files = [];
      try {
        for await (const [n, fh] of dir.entries()) {
          if (fh.kind === 'file' && /\.xlsx?$/i.test(n) && !n.startsWith('~$')) { try { files.push(await fh.getFile()); } catch (_) { /* فایل در همین لحظه جابه‌جا/حذف شده */ } }
        }
      } catch (e) {
        if (isNF(e)) { await forgetDir(); const n = await loadCitiesHttp('از پوشهٔ cities'); if (!n) dirMsg('پوشهٔ متصل‌شده دیگر پیدا نمی‌شود (جابه‌جا یا حذف شده). دوباره «اتصال به پوشهٔ برنامه» را بزنید.'); return n; }
        throw e;
      }
      if (!files.length) { dirMsg('پوشهٔ cities خالی است؛ اکسل شهرها را داخل آن کپی کنید.'); return 0; }
      return ingestFiles(files, 'از پوشه');
    }
    async function loadCitiesHttp(label) {
      if (!/^https?:/.test(location.protocol)) return 0;
      let names = [];
      try { const r = await fetch('cities/index.json', { cache: 'no-store' }); if (r.ok) names = await r.json(); } catch (_) {}
      if (!names.length) { try { const r = await fetch('cities/', { cache: 'no-store' }); if (r.ok) names = [...(await r.text()).matchAll(/href="([^"?#]+\.xlsx?)"/gi)].map(m => decodeURIComponent(m[1].split('/').pop())); } catch (_) {} }
      const files = [];
      for (const n of names) { try { const r = await fetch('cities/' + encodeURIComponent(n), { cache: 'no-store' }); if (r.ok) files.push(new File([await r.arrayBuffer()], n)); } catch (_) {} }
      return files.length ? ingestFiles(files, label) : 0;
    }
    async function writeIndex(dir) {
      const names = []; for await (const [n, fh] of dir.entries()) if (fh.kind === 'file' && /\.xlsx?$/i.test(n)) names.push(n);
      const w = await (await dir.getFileHandle('index.json', { create: true })).createWritable(); await w.write(JSON.stringify(names.sort(), null, 1)); await w.close();
    }
    const isElectronApp = /Electron\//.test(navigator.userAgent) && /^https?:$/.test(location.protocol);
    async function saveFileToFolder(f) {
      if (isElectronApp) {
        try {
          const r = await fetch('/__cities/save?name=' + encodeURIComponent(f.name), { method: 'POST', body: await f.arrayBuffer() });
          const j = await r.json();
          dirMsg(j.ok ? '💾 فایل «' + esc(f.name) + '» در پوشهٔ شهرها ذخیره شد.' : 'ذخیره در پوشه ناموفق بود: ' + esc(j.error || ''));
        } catch (err) { dirMsg('ذخیره در پوشه ناموفق بود: ' + esc(err.message || err)); }
        return;
      }
      try {
        if (!dirHandle || (await dirHandle.queryPermission({ mode: 'readwrite' })) !== 'granted') return;
        const dir = dirHandle.name === 'cities' ? dirHandle : await dirHandle.getDirectoryHandle('cities', { create: true });
        const w = await (await dir.getFileHandle(f.name, { create: true })).createWritable(); await w.write(f); await w.close(); await writeIndex(dir);
        dirMsg('💾 فایل «' + esc(f.name) + '» در پوشهٔ cities ذخیره شد.');
      } catch (err) { dirMsg('ذخیره در پوشه ناموفق بود: ' + esc(err.message || err)); }
    }
    async function connectDir() {
      if (isElectronApp) {
        try { const j = await (await fetch('/__cities/open', { method: 'POST' })).json(); dirMsg('📂 پوشهٔ شهرها: <code dir="ltr">' + esc(j.dir || '') + '</code> — اکسل‌ها را همان‌جا بگذارید و «خواندن اکسل‌های پوشه» را بزنید.'); }
        catch (err) { dirMsg('باز کردن پوشه ناموفق بود: ' + esc(err.message || err)); }
        return;
      }
      if (!window.showDirectoryPicker) { dirMsg('این مرورگر انتخاب پوشه‌ی دائمی را پشتیبانی نمی‌کند؛ از «پوشه‌ی شهرها» در بخش تنظیمات استفاده کنید (Chrome/Edge رایانه توصیه می‌شود).'); return; }
      try { dirHandle = await showDirectoryPicker({ mode: 'readwrite', id: 'owqat-app' }); await idb('readwrite', s => s.put(dirHandle, 'dir')); await readDirCities(dirHandle); }
      catch (err) { if (err.name !== 'AbortError') dirMsg(isNF(err) ? 'پوشه پیدا نشد؛ دوباره انتخاب کنید.' : 'خطا: ' + esc(err.message || err)); }
    }
    async function syncDir() {
      try {
        // ۱) اگر برنامه از روی سرور (مثل 127.0.0.1) باز شده، اول از خود پوشهٔ cities بخوان
        let n = 0;
        try { n = await loadCitiesHttp('از پوشهٔ cities'); } catch (_) {}
        if (n) return;
        // ۲) پوشهٔ متصل‌شده
        if (!dirHandle && window.indexedDB) { try { dirHandle = await idb('readonly', s => s.get('dir')); } catch (_) {} }
        if (!dirHandle) {
          if (window.showDirectoryPicker) { await connectDir(); return; }
          dirMsg('پوشهٔ cities کنار برنامه پیدا نشد و این مرورگر انتخاب پوشه را پشتیبانی نمی‌کند. اکسل شهرها را از بخش «افزودن شهر از اکسل» انتخاب کنید.');
          return;
        }
        if ((await dirHandle.queryPermission({ mode: 'readwrite' })) !== 'granted' && (await dirHandle.requestPermission({ mode: 'readwrite' })) !== 'granted') { dirMsg('اجازهٔ دسترسی به پوشه داده نشد.'); return; }
        await readDirCities(dirHandle);
      } catch (err) {
        if (isNF(err)) { await forgetDir(); dirMsg('پوشهٔ ذخیره‌شده پیدا نشد (جابه‌جا یا حذف شده). یک بار دیگر «اتصال به پوشهٔ برنامه» را بزنید و پوشهٔ اصلی برنامه را انتخاب کنید.'); }
        else dirMsg('خطا: ' + esc(err.message || err));
      }
    }
    if (isElectronApp) document.getElementById('btnConnectDir').textContent = 'باز کردن پوشهٔ شهرها';
    document.getElementById('btnConnectDir').addEventListener('click', connectDir);
    document.getElementById('btnSyncDir').addEventListener('click', syncDir);
    async function autoLoadCities() {
      autoLoading = true;
      try { await autoLoadCities0(); } finally { autoLoading = false; }
    }
    async function autoLoadCities0() {
      /* کتابخانهٔ اکسل حالا async است؛ قبل از خواندن فایل‌ها تا ۲۰ ثانیه منتظر می‌مانیم تا XLSX آماده شود */
      for (let i = 0; i < 200 && !window.XLSX; i++) await new Promise(r => setTimeout(r, 100));
      // 1) when served over http(s): cities/index.json or the folder listing
      try { await loadCitiesHttp('از پوشهٔ cities'); } catch (_) {}
      // 2) folder connected earlier (needs one click per session for permission)
      try {
        dirHandle = window.indexedDB ? await idb('readonly', s => s.get('dir')) : null;
        if (dirHandle) {
          if ((await dirHandle.queryPermission({ mode: 'readwrite' })) === 'granted') { try { await readDirCities(dirHandle); } catch (e) { if (isNF(e)) await forgetDir(); } }
          else dirMsg('پوشهٔ برنامه متصل است؛ برای خواندن اکسل‌های جدید روی «🔄 خواندن اکسل‌های پوشه» بزنید.');
        } else if (!/^https?:/.test(location.protocol)) dirMsg('برای خواندن خودکار اکسل‌های پوشه، یک بار «اتصال به پوشهٔ برنامه» را بزنید و پوشهٔ اصلی برنامه (که cities داخل آن است) را انتخاب کنید.');
      } catch (_) {}
    }


    /* ===== v3.3.1: live Hijri month display ===== */
    function fillQSel(keepKey) {
      const isQ = document.getElementById('dispMode').value === 'qamari';
      ['qYearLabel', 'qMonthLabel'].forEach(id => document.getElementById(id).style.display = isQ ? 'inline-flex' : 'none');
      document.getElementById('monthLabel').style.display = isQ ? 'none' : '';
      if (!isQ) return;
      const gs = qamariGroups(); if (!gs.length) return;
      const ysel = document.getElementById('qYearSel'), msel = document.getElementById('qMonthSel');
      let want = keepKey;
      if (!want) { const n = new Date(), iso = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'), tf = viewFlat.find(x => x.miladi === iso); if (tf && tf.q_month_num) want = tf.q_year + '-' + String(tf.q_month_num).padStart(2, '0'); }
      let g = gs.find(x => x.key === want) || gs[0];
      const ys = [...new Set(gs.map(x => String(x.days[0].q_year)))];
      ysel.innerHTML = ys.map(y => `<option value="${y}">${toFa(y)}</option>`).join(''); ysel.value = String(g.days[0].q_year);
      const yg = gs.filter(x => String(x.days[0].q_year) === ysel.value);
      msel.innerHTML = yg.map(x => `<option value="${x.key}">${x.days[0].q_month}${x.days.length < 29 ? ' (ناقص)' : ''}</option>`).join('');
      if (!yg.includes(g)) g = yg[0];
      msel.value = g.key; state.qList = g.days;
    }
    function applyDispMode(keep) {
      fillQSel(keep);
      const isQ = document.getElementById('dispMode').value === 'qamari';
      if (isQ && (state.view === 'monthly' || state.view === 'qmonth')) state.view = 'qmonth';
      else if (!isQ && state.view === 'qmonth') state.view = 'monthly';
      document.getElementById('viewMode').value = state.view === 'qmonth' ? 'monthly' : state.view;
      applyPaperForView(state.view); updateViewVisibility(); render();
    }
    document.getElementById('dispMode').addEventListener('change', () => applyDispMode());
    document.getElementById('qMonthSel').addEventListener('change', e => applyDispMode(e.target.value));
    document.getElementById('qYearSel').addEventListener('change', e => { const g = qamariGroups().find(x => String(x.days[0].q_year) === e.target.value); applyDispMode(g && g.key); });


    /* ===== v3.3.1: multi-year view (Shamsi year drives Hijri and Gregorian) ===== */
    function fillYearSel() {
      const c = getActiveCity(), sel = document.getElementById('viewYear'); if (!c) return;
      const by = baseYear(c);
      let fmt = null; try { fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { year: 'numeric', timeZone: 'UTC' }); } catch (e) {}
      const hy = (y, m, d) => { const [gy, gm, gd] = j2g(y, m, d); try { return LUN.of(`${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`).q_year; } catch (e) { return fmt ? parseInt(fmt.format(new Date(Date.UTC(gy, gm - 1, gd)))) : ''; } };
      let h = '';
      const nowJy = parseInt(new Intl.DateTimeFormat('en-u-ca-persian', { year: 'numeric' }).format(new Date()), 10) || by;
      for (let y = nowJy; y <= nowJy + 5; y++) {
        const g0 = j2g(y, 1, 1)[0], g1 = j2g(y, 12, 29)[0];
        h += `<option value="${y}">${toFa(y)} — قمری ${toFa(hy(y, 1, 1))}/${toFa(hy(y, 12, 29))} · میلادی ${toFa(g0)}/${toFa(g1)}</option>`;
      }
      sel.innerHTML = h; sel.value = String(state.viewYear || by);
      document.getElementById('yearNote').textContent = state.viewYear ? `اوقات این سال از فایل سال ${toFa(by)} همین شهر و محاسبهٔ نجومی اختلاف دو سال به‌دست آمده (دقت حدود یک دقیقه)؛ تاریخ قمری پیش‌بینی نجومی است و ممکن است با اعلام رسمی ±۱ روز فرق کند (با ± روز تنظیم کنید).` : '';
    }
    document.getElementById('viewYear').addEventListener('change', e => {
      const v = +e.target.value; state.viewYear = v === baseYear(getActiveCity()) ? null : v;
      buildFlat(); fillDaySelect(); fillYearSel(); fillYearWhat(); applyDispMode();
    });


    /* ===== v3.1.0: output studio, sun-arc (centred, never clipped) ===== */
    const $ = id => document.getElementById(id);
    const PCOL = { sobh: '#5f78cf', toloo: '#ee8f4d', zohr: '#cfa02a', asr: '#3aa49a', maghreb: '#d4617d', esha: '#8a66c0' };
    const ARC_KEYS = ['sobh', 'toloo', 'zohr', 'asr', 'maghreb', 'esha'];
    function fmt24(k, t) { const v = to24(k, t); return toFa(String(Math.floor(v / 60) % 24).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0')); }

    /* Sun arc: one fixed 560x410 design box (all coordinates inside it, labels placed with
       margins), scaled uniformly by s. Because the whole box is centred by its container and
       nothing is positioned outside the box, the picture can neither shift sideways nor clip. */
    function arcHtml(d, o = {}) {
      const s = o.s || 1, W = 560, H = 410, cx = 280, cy = 265, R = 150, f = n => n.toFixed(1);
      const m = k => to24(k, d[k]);
      if (ARC_KEYS.some(k => !isFinite(m(k)))) return '';
      const sr = m('toloo'), ss = m('maghreb'), span = Math.max(60, ss - sr);
      const ang = k => Math.PI * Math.max(-0.17, Math.min(1.17, (m(k) - sr) / span));
      const P = (a, r = R) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
      const tm = k => o.h24 ? fmt24(k, d[k]) : pTime(k, d[k]);
      let g = `<defs><linearGradient id='sd' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#e6d8a6' stop-opacity='.9'/><stop offset='1' stop-color='#e6d8a6' stop-opacity='0'/></linearGradient></defs>`;
      g += `<rect x='30' y='${cy}' width='500' height='125' fill='url(#sd)'/><line x1='30' y1='${cy}' x2='530' y2='${cy}' stroke='#8a7a4a' stroke-width='3'/>`;
      [['sobh', 'toloo'], ['toloo', 'zohr'], ['zohr', 'asr'], ['asr', 'maghreb'], ['maghreb', 'esha']].forEach(([a, b]) => {
        const [x1, y1] = P(ang(a)), [x2, y2] = P(ang(b));
        g += `<path d='M${f(x1)} ${f(y1)} A${R} ${R} 0 0 0 ${f(x2)} ${f(y2)}' stroke='${PCOL[a]}' stroke-width='18' stroke-linecap='round' fill='none'/>`;
      });
      const [sx, sy] = P(ang('zohr'));
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g += `<line x1='${f(sx + 30 * Math.cos(a))}' y1='${f(sy + 30 * Math.sin(a))}' x2='${f(sx + 42 * Math.cos(a))}' y2='${f(sy + 42 * Math.sin(a))}' stroke='#f2a516' stroke-width='4' stroke-linecap='round'/>`; }
      g += `<circle cx='${f(sx)}' cy='${f(sy)}' r='22' fill='#ffd44d' stroke='#f2a516' stroke-width='4'/>`;
      ARC_KEYS.forEach(k => { const [x, y] = P(ang(k)); g += `<circle cx='${f(x)}' cy='${f(y)}' r='11' fill='#fff' stroke='${PCOL[k]}' stroke-width='6'/>`; });
      const uri = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' width='${W * s}' height='${H * s}'>${g}</svg>`);
      const labels = ARC_KEYS.map(k => {
        const a = ang(k), up = Math.sin(a) > -0.02 && k !== 'sobh' && k !== 'esha';
        let x = cx + (R + 84) * Math.cos(a), y = cy - (R + 66) * Math.sin(a);
        y = up ? Math.min(y, cy - 36) : Math.max(y, cy + 40);
        x = Math.max(48, Math.min(W - 48, x));
        const nm = PRAYER_SHORT.find(p => p.key === k).name;
        return `<div class="arc-l" style="--c:${PCOL[k]};left:${(x - 46) * s}px;top:${(y - 27) * s}px;width:${92 * s}px"><span style="font-size:${19 * s}px">${nm}</span><b style="font-size:${27 * s}px">${tm(k)}</b></div>`;
      }).join('');
      const center = `<div class="arc-c" style="left:${(cx - 100) * s}px;top:${168 * s}px;width:${200 * s}px"><b class="u-dn" style="font-size:${50 * s}px;line-height:${56 * s}px">${toFa(d.shamsi)}</b><span style="font-size:${24 * s}px;line-height:${30 * s}px">${o.month || ''}</span></div>`;
      const len = `<div class="arc-len" style="left:${(cx - 170) * s}px;width:${340 * s}px;top:${(cy + 34) * s}px;font-size:${16 * s}px">طول روز: ${gapFa(ss - sr)}</div>`;
      return `<div class="arc"${o.s ? '' : ' data-fit="560"'} style="width:${W * s}px;height:${H * s}px"><img alt="" src="${uri}" width="${W * s}" height="${H * s}">${len}${labels}</div>`;
    }

    /* fit wide fixed-size pieces (arc 560px) to small screens - screen only, never while exporting */
    function fitAll() {
      const pa = $('printArea'), cap = pa.classList.contains('capturing');
      pa.style.zoom = '';
      document.querySelectorAll('[data-fit]').forEach(el => {
        el.style.zoom = ''; if (cap) return;
        const w = +el.dataset.fit, avail = el.parentElement.clientWidth - 8;
        if (avail > 0 && avail < w) el.style.zoom = (avail / w).toFixed(3);
      });
    }
    window.addEventListener('resize', fitAll);

    /* one preview/save button for whatever is selected (daily, weekly, monthly, calendar, year calendar) */
    $('btnPvCurrent').addEventListener('click', e => busy(e.target, async say => {
      say('در حال ساخت…');
      const v = state.view, sel = $('viewMode'), label = sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex].text : 'خروجی';
      const cv = await captureCard(), blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 1));
      if (!blob) throw new Error('ساخت تصویر ناموفق بود.');
      if (pv && pv.url) URL.revokeObjectURL(pv.url);
      pv = { cv, blob, url: URL.createObjectURL(blob), full: false, name: `${fileBase()}-${v}-${pvSize().toUpperCase()}` }; pvPrepare();
      $('pvImg').src = pv.url; $('pvTitle').textContent = 'پیش‌نمایش ' + label;
      $('pvModal').hidden = false;
    }));
    fitAll();

    (function init() {
      const embedded = window.__PRAYER_EMBEDDED__;
      if (!loadFromStorage() && embedded) {
        cities = [{
          id: uid(),
          name: 'بندر کنگان',
          lat: toFa((embedded.city && embedded.city.lat) || '27.83'),
          lon: toFa((embedded.city && embedded.city.lon) || '52.06'),
          logoDataUrl: null,
          year: (embedded.city && embedded.city.year) || 1405, months: embedded.months,
          isDefault: true
        }];
        activeCityId = cities[0].id;
      }
      if (!cities.length && embedded) {
        cities = [{
          id: uid(), name: 'بندر کنگان', lat: toFa('27.83'), lon: toFa('52.06'),
          logoDataUrl: null, year: (embedded.city && embedded.city.year) || 1405, months: embedded.months, isDefault: true
        }];
        activeCityId = cities[0].id;
      }
      const c = getActiveCity();
      if (c) {
        ensureCityMosques(c);
        document.getElementById('cityName').value = c.name;
        document.getElementById('lat').value = c.lat || '';
        document.getElementById('lon').value = c.lon || '';
      }
      autoRollYear(c);
      buildFlat(); fillMonthSelect();
      if (flatDays.length) {
        state.flatIdx = findTodayFlatIdx();
        const d = flatDays[state.flatIdx];
        state.monthIdx = d.monthIdx; state.dayIdx = d.dayIdx;
        document.getElementById('monthSelect').value = state.monthIdx;
      }
      state.view = 'daily'; document.getElementById('viewMode').value = 'daily'; /* v4.19.15: پیش‌فرض روزانه */
      fillDaySelect(); applyPaperForView(state.view); updateViewVisibility(); renderIqamaControls(); renderCityUI(); render(); initPat(); renderLists(); fillYearSel(); fillYearWhat();
      autoLoadCities();
    })();
  