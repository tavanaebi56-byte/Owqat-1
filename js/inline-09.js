
/* ===== v4.15.0: آلارم پیش از اذان، آلارم اذان/اقامه و سکوت خودکار پس از اقامه (APK/EXE) ===== */
(function () {
  const $ = id => document.getElementById(id), KEY = 'owqat_native_cfg';
  const PR = [['sobh', 'صبح'], ['zohr', 'ظهر'], ['asr', 'عصر'], ['maghreb', 'مغرب'], ['esha', 'عشاء']];
  const DEF = { on: false, preOn: true, preMin: 10, silOn: false, silMin: 10, silMode: 'silent', en: { sobh: true, zohr: true, asr: true, maghreb: true, esha: true }, bg: true };
  let cfg; try { const o = JSON.parse(localStorage.getItem(KEY) || 'null') || {}; cfg = { ...DEF, ...o, en: { ...DEF.en, ...(o.en || {}) } }; } catch (_) { cfg = { ...DEF, en: { ...DEF.en } }; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (_) {} };
  const clamp = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
  const fa = n => (typeof toFa === 'function' ? toFa(n) : String(n));

  /* پل بومی: اندروید = افزونهٔ OwqatNative ، ویندوز = owqatDesktop */
  function bridge() {
    if (window.owqatDesktop) return window.owqatDesktop;
    try { const c = window.Capacitor; if (c && c.Plugins && c.Plugins.OwqatNative && (!c.isNativePlatform || c.isNativePlatform())) return c.Plugins.OwqatNative; } catch (_) {}
    return null;
  }
  let status = null;
  async function refreshStatus() {
    const b = bridge(); if (!b) { status = null; return; }
    try { status = await b.getStatus(); } catch (_) { status = null; }
  }

  /* v6.0.12: حالت هر نماز: silent = بی‌صدا، default = پیش‌فرض (هشدار قبل و اقامه)، adhan = اذان (با هشدار در لحظهٔ اذان) */
  function pmGet(k) {
    const x = cfg.pm && cfg.pm[k];
    return { m: x && ['silent', 'default', 'adhan'].includes(x.m) ? x.m : (cfg.en[k] === false ? 'silent' : 'default'), pre: x && x.pre != null ? Number(x.pre) : (Number(cfg.preMin) || 10) };
  }
  window.owqatPmGet = pmGet;
  window.owqatNativeCfg = () => cfg;
  window.owqatSaveNative = () => { save(); sync(); };
  function buildEvents() {
    const ev = [], now = Date.now(), c = getActiveCity(); if (!c) return ev;
    const preMin = clamp(cfg.preMin, 0, 60, 10), silMin = clamp(cfg.silMin, 1, 180, 10);
    for (let off = 0; off < 30; off++) {
      const d0 = new Date(); const day = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + off);
      const f = findDay(isoOf(day)); if (!f) continue;
      PR.forEach(([k, name]) => {
        const pm = pmGet(k); if (pm.m === 'silent') return;
        const t = f.d[k]; if (!/^\d+:\d+$/.test(String(t || '').trim())) return;
        const m = to24(k, t), adhan = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(m / 60), m % 60).getTime();
        const gap = Math.max(0, Number(iqamaSettings.minutes[k]) || 0), iq = adhan + gap * 60000;
        const pre = clamp(pm.pre, 0, 60, preMin);
        if (cfg.preOn && pre > 0) ev.push({ at: adhan - pre * 60000, type: 'pre', title: 'نزدیک اذان', body: `${fa(pre)} دقیقه تا اذان ${name}` });
        if (iqamaSettings.adhanMode !== 'off' && pm.m === 'adhan') ev.push({ at: adhan, type: 'azan', title: 'وقت اذان', body: `اذان ${name}` });
        if (gap > 0 && iqamaSettings.iqamaEnabled !== false) ev.push({ at: iq, type: 'iqama', title: 'وقت اقامه', body: `اقامهٔ نماز ${name}` });
        if (cfg.silOn) {
          const until = iq + silMin * 60000;
          ev.push({ at: iq, type: 'silentOn', until, title: 'گوشی بی‌صدا شد', body: `نماز ${name}؛ ${fa(silMin)} دقیقه بی‌صدا می‌ماند` });
          ev.push({ at: until, type: 'silentOff', title: 'پایان سکوت', body: 'گوشی به حالت قبل برگشت' });
        }
      });
    }
    if (window.owqatDesktop) {
      const k = (typeof window.kahfCfg === 'function' ? window.kahfCfg() : { on: false, time: '07:30' });
      if (k.on) {
        const [hh, mm] = k.time.split(':').map(Number);
        for (let i = 0; i < 120; i++) {
          const d0 = new Date(); const day = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i);
          if (day.getDay() !== 5) continue;
          const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hh, mm).getTime();
          ev.push({ at, type: 'kahf', title: 'یادآوری سورهٔ کهف', body: 'امروز جمعه است؛ تلاوت سورهٔ کهف را فراموش نکنید' });
        }
      }
    }
    return ev.filter(e => e.at > now - 20 * 60000).sort((a, b) => a.at - b.at);
  }

  window.owqatSyncNative = (f) => sync(f);
  let lastSig = '';
  async function sync(force) {
    const b = bridge(); if (!b) return;
    const sig = JSON.stringify([cfg, typeof activeCityId !== 'undefined' ? activeCityId : '', iqamaSettings.minutes, iqamaSettings.adhanMode, iqamaSettings.iqamaEnabled, isoOf(new Date())]);
    if (!force && sig === lastSig) return;
    lastSig = sig;
    try {
      if (!cfg.on) { await b.cancelAll(); info(); return; }
      const events = buildEvents();
      const r = await b.setSchedule({ events, silentMode: cfg.silMode === 'vibrate' ? 'vibrate' : 'silent' });
      info(r && r.scheduled);
    } catch (e) { const el = $('nvInfo'); if (el) el.textContent = 'همگام‌سازی آلارم‌ها ناموفق بود: ' + (e && e.message || e); }
  }
  function info(n) {
    const el = $('nvInfo'); if (!el) return;
    if (!bridge()) { el.textContent = ''; return; }
    el.textContent = cfg.on ? `آلارم‌ها برای ${fa(30)} روز آینده تنظیم شد${n != null ? ' (' + fa(n) + ' رویداد)' : ''}. هر بار که برنامه باز شود دوباره تازه می‌شود؛ حداقل ماهی یک بار برنامه را باز کنید.` : 'آلارم‌ها خاموش است.';
  }

  function render() {
    $('nvOn').checked = !!cfg.on; $('nvPreOn').checked = !!cfg.preOn; $('nvPreMin').value = clamp(cfg.preMin, 1, 60, 10);
    $('nvSilOn').checked = !!cfg.silOn; $('nvSilMin').value = clamp(cfg.silMin, 1, 180, 10); $('nvSilMode').value = cfg.silMode === 'vibrate' ? 'vibrate' : 'silent';
    $('nvPrayers').innerHTML = PR.map(([k, n]) => `<label style="margin-inline-start:.6rem"><input type="checkbox" data-nv="${k}" ${cfg.en[k] ? 'checked' : ''}/> ${n}</label>`).join('');
    $('nvBg').checked = cfg.bg !== false;
  }
  async function paintStatus() {
    await refreshStatus();
    const el = $('nvStatus'), b = bridge(), p = status && status.platform;
    $('nvPerm').hidden = p !== 'android'; $('nvDesk').hidden = p !== 'windows';
    if (!b) return;
    const bits = [];
    if (p === 'android') {
      bits.push(status.notifications ? 'اعلان: مجاز' : 'اعلان: هنوز مجاز نشده');
      bits.push(status.dndAccess ? 'سکوت کامل: مجاز' : 'سکوت کامل: بدون اجازهٔ «مزاحم نشوید» فقط حالت لرزش انجام می‌شود');
      bits.push(status.exactAlarm ? 'آلارم دقیق: مجاز' : 'آلارم دقیق: اجازه داده نشده');
      $('nvPermDnd').hidden = !!status.dndAccess; $('nvPermNotif').hidden = !!status.notifications; $('nvPermExact').hidden = !!status.exactAlarm;
      $('nvPerm').hidden = !!(status.dndAccess && status.notifications && status.exactAlarm);
    } else if (p === 'windows') {
      bits.push('نسخهٔ ویندوز: با بستن پنجره، برنامه در سینی سیستم می‌ماند تا آلارم‌ها کار کند');
      try { $('nvAuto').checked = !!status.autoStart; } catch (_) {}
    }
    if (el) el.textContent = 'برنامهٔ ' + (p === 'android' ? 'اندروید' : 'ویندوز') + ' شناسایی شد. ' + bits.join(' · ') + '.';
  }

  function bind() {
    const chg = fn => e => { fn(e); save(); sync(); };
    $('nvOn').addEventListener('change', chg(e => { cfg.on = e.target.checked; if (cfg.on) { const b = bridge(); try { b && b.requestNotifications && b.requestNotifications(); } catch (_) {} try { if (!b && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (_) {} } }));
    $('nvPreOn').addEventListener('change', chg(e => { cfg.preOn = e.target.checked; }));
    $('nvPreMin').addEventListener('change', chg(e => { cfg.preMin = clamp(e.target.value, 1, 60, 10); e.target.value = cfg.preMin; }));
    $('nvPre5').addEventListener('click', chg(() => { cfg.preMin = 5; $('nvPreMin').value = 5; }));
    $('nvPre10').addEventListener('click', chg(() => { cfg.preMin = 10; $('nvPreMin').value = 10; }));
    $('nvSilOn').addEventListener('change', chg(e => { cfg.silOn = e.target.checked; }));
    $('nvSilMin').addEventListener('change', chg(e => { cfg.silMin = clamp(e.target.value, 1, 180, 10); e.target.value = cfg.silMin; }));
    $('nvSilMode').addEventListener('change', chg(e => { cfg.silMode = e.target.value; }));
    $('nvPrayers').addEventListener('change', chg(e => { const k = e.target.dataset.nv; if (k) cfg.en[k] = e.target.checked; }));
    $('nvPermNotif').addEventListener('click', async () => { const b = bridge(); try { await b.requestNotifications(); } catch (_) {} paintStatus(); });
    $('nvPermDnd').addEventListener('click', () => { const b = bridge(); try { b.openDndSettings(); } catch (_) {} });
    $('nvPermExact').addEventListener('click', () => { const b = bridge(); try { b.openExactAlarmSettings(); } catch (_) {} });
    $('nvAuto').addEventListener('change', e => { const b = bridge(); try { b.setAutoStart(e.target.checked); } catch (_) {} });
    $('nvBg').addEventListener('change', e => { cfg.bg = e.target.checked; save(); const b = bridge(); try { b.setRunInBackground && b.setRunInBackground(cfg.bg); } catch (_) {} });
    $('nvTest').addEventListener('click', async () => {
      const b = bridge();
      if (b) { try { await b.testAlarm({ title: 'آزمایش آلارم', body: 'اگر این را می‌بینید آلارم‌ها کار می‌کنند.' }); } catch (e) { alert('آزمایش ناموفق بود: ' + (e && e.message || e)); } return; }
      try { if ('Notification' in window && Notification.permission === 'granted') new Notification('آزمایش آلارم', { body: 'در مرورگر فقط وقتی صفحه باز است اعلان می‌آید.' }); else alert('در مرورگر برای اعلان ابتدا «فعال‌سازی اعلان یادآوری» را بزنید. آلارم پس‌زمینه فقط در APK/EXE کار می‌کند.'); } catch (_) {}
    });
  }
  function start() {
    if (!$('nvBox')) return;
    render(); bind(); paintStatus().then(() => { try { const b = bridge(); b && b.setRunInBackground && b.setRunInBackground(cfg.bg !== false); } catch (_) {} sync(true); });
    setInterval(() => sync(false), 10000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { paintStatus(); sync(true); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 400)); else setTimeout(start, 400);

  /* آلارم پیش از اذان در مرورگر (فقط وقتی صفحه باز است) */
  setInterval(() => {
    if (bridge() || !cfg.on || !cfg.preOn) return;
    try {
      const f = findDay(isoOf(new Date())); if (!f) return;
      const fired = JSON.parse(localStorage.getItem('owqat_nv_fired') || '[]'), now = Date.now(), L = [];
      PR.forEach(([k, name]) => {
        if (!cfg.en[k] || !/^\d+:\d+$/.test(String(f.d[k] || '').trim())) return;
        const m = to24(k, f.d[k]), d = new Date(); const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(m / 60), m % 60).getTime() - clamp(cfg.preMin, 1, 60, 10) * 60000;
        const id = isoOf(d) + ':' + k;
        if (now >= at && now - at < 60000 && !fired.includes(id)) {
          fired.push(id); L.push(name);
          try { playBeeps(1, iqamaSettings.iqamaTone); } catch (_) {}
          try { if ('Notification' in window && Notification.permission === 'granted') new Notification('نزدیک اذان', { body: `${fa(clamp(cfg.preMin, 1, 60, 10))} دقیقه تا اذان ${name}` }); } catch (_) {}
        }
      });
      if (L.length) localStorage.setItem('owqat_nv_fired', JSON.stringify(fired.slice(-30)));
    } catch (_) {}
  }, 15000);
})();
