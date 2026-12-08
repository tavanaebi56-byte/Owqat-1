
/* ===== v4.12.0 : حذف/بازگردانی طرح‌ها + تذکر بی‌صدا کردن گوشی از اذان تا اقامه ===== */
(function () {
  const $ = id => document.getElementById(id);

  /* ---- ۱) حذف و بازگردانی طرح‌ها ---- */
  (function () {
    const sel = $('dailyStyle'), nm = $('dsName'), KEY = 'owqat_ds_hidden';
    if (!sel || !nm) return;
    const ALL = [...sel.options].map(o => ({ v: o.value, t: o.textContent }));
    let hidden = LS(KEY, []); if (!Array.isArray(hidden)) hidden = [];
    hidden = hidden.filter(v => ALL.some(o => o.v === v));
    if (hidden.length >= ALL.length) hidden = [];
    const save = () => LSset(KEY, hidden);
    const visible = () => ALL.filter(o => !hidden.includes(o.v));
    function rebuild(keep) {
      const vis = visible(), cur = keep || sel.value;
      sel.innerHTML = vis.map(o => `<option value="${o.v}">${o.t}</option>`).join('');
      sel.value = vis.some(o => o.v === cur) ? cur : vis[0].v;
    }
    function label() {
      const o = sel.options[sel.selectedIndex];
      nm.textContent = o ? `${o.textContent} (${toFa(sel.selectedIndex + 1)}/${toFa(sel.options.length)})` : '';
      const r = $('dsRestore'), x = $('dsHide');
      if (r) { r.disabled = !hidden.length; r.textContent = hidden.length ? `بازگردانی طرح‌ها (${toFa(hidden.length)})` : 'بازگردانی طرح‌ها'; }
      if (x) x.disabled = sel.options.length <= 1;
    }
    function panel() {
      const p = $('dsHiddenPanel'); if (!p) return;
      if (!hidden.length) { p.hidden = true; p.innerHTML = ''; return; }
      p.innerHTML = '<span>طرح‌های حذف‌شده:</span>' + hidden.map(v => { const o = ALL.find(a => a.v === v); return `<button type="button" class="btn btn-sm btn-outline" data-restore="${v}">بازگردانی «${o.t}»</button>`; }).join('') + '<button type="button" class="btn btn-sm btn-primary" data-restore="*">بازگردانی همه</button>';
    }
    // دکمه‌های ◀ ▶ را با نسخهٔ تازه جایگزین می‌کنیم تا فقط طرح‌های باقی‌مانده را بچرخانند
    ['dsPrev', 'dsNext'].forEach(id => { const b = $(id); const c = b.cloneNode(true); b.replaceWith(c); });
    const step = k => { const n = sel.options.length; sel.selectedIndex = (sel.selectedIndex + k + n) % n; sel.dispatchEvent(new Event('change', { bubbles: true })); label(); };
    $('dsPrev').addEventListener('click', e => { e.preventDefault(); step(-1); });
    $('dsNext').addEventListener('click', e => { e.preventDefault(); step(1); });
    $('dsHide').addEventListener('click', () => {
      if (sel.options.length <= 1) { alert('دست‌کم یک طرح باید در فهرست بماند.'); return; }
      const o = sel.options[sel.selectedIndex];
      if (!confirm(`طرح «${o.textContent}» از فهرست طرح‌ها حذف شود؟\nبا دکمهٔ «بازگردانی طرح‌ها» دوباره برمی‌گردد.`)) return;
      hidden.push(o.value); save();
      const i = sel.selectedIndex; rebuild(); sel.selectedIndex = Math.min(i, sel.options.length - 1);
      sel.dispatchEvent(new Event('change', { bubbles: true })); panel(); label();
    });
    $('dsRestore').addEventListener('click', () => { const p = $('dsHiddenPanel'); if (!hidden.length) return; p.hidden = !p.hidden; if (!p.hidden) panel(); });
    $('dsHiddenPanel').addEventListener('click', e => {
      const b = e.target.closest('[data-restore]'); if (!b) return;
      const cur = sel.value;
      hidden = b.dataset.restore === '*' ? [] : hidden.filter(v => v !== b.dataset.restore); save();
      rebuild(cur); panel(); label(); if (!hidden.length) $('dsHiddenPanel').hidden = true;
    });
    window.__dsUpdate = label; sel.addEventListener('change', label);
    // اگر طرح ذخیره‌شده حذف شده بود، به اولین طرح موجود برمی‌گردیم
    const startVal = sel.value; rebuild(startVal);
    if (sel.value !== startVal) sel.dispatchEvent(new Event('change', { bubbles: true }));
    label();
  })();

  /* ---- ۲) تذکر بی‌صدا کردن گوشی از اذان تا اقامه ---- */
  (function () {
    const KEY = 'owqat_azan_remind_cfg', PR = [['sobh', 'صبح'], ['zohr', 'ظهر'], ['asr', 'عصر'], ['maghreb', 'مغرب'], ['esha', 'عشاء']];
    const DEF = { on: false, count: 3, tone: 'bell', bell: true, vib: true, en: { sobh: true, zohr: true, asr: true, maghreb: true, esha: true } };
    const ld = LS(KEY, null) || {};
    const cfg = { ...DEF, ...ld, en: { ...DEF.en, ...(ld.en || {}) } };
    const save = () => LSset(KEY, cfg);
    const P2 = n => String(n).padStart(2, '0');
    const hm = d => toFa(P2(d.getHours()) + ':' + P2(d.getMinutes()));
    const ics = d => `${d.getFullYear()}${P2(d.getMonth() + 1)}${P2(d.getDate())}T${P2(d.getHours())}${P2(d.getMinutes())}00`;

    // پنجرهٔ هر نماز (اذان تا اقامه) و زمان تذکرها
    function windowsOn(dayDate) {
      const iso = isoOf(dayDate), f = findDay(iso), out = []; if (!f) return out;
      PR.forEach(([key, name]) => {
        if (!/^\d+:\d+$/.test(String(f.d[key] || '').trim())) return;
        const m = to24(key, f.d[key]); if (!Number.isFinite(m)) return;
        const adhan = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), Math.floor(m / 60), m % 60);
        const iq = new Date(adhan.getTime() + Math.max(0, Number(iqamaSettings.minutes[key]) || 0) * 60000);
        const span = iq - adhan, n = span < 60000 ? 1 : Math.max(1, Math.min(10, Number(cfg.count) || 3));
        const times = [];
        for (let i = 0; i < n; i++) times.push(new Date(adhan.getTime() + (i === 0 ? Math.min(10000, span / 4) : (span / n) * i)));
        out.push({ id: `${iso}:${key}`, key, name, iso, adhan, iq, times, on: cfg.en[key] !== false });
      });
      return out;
    }
    const around = now => [-1, 0, 1].flatMap(o => windowsOn(new Date(now.getFullYear(), now.getMonth(), now.getDate() + o)));

    const vib = () => { try { cfg.vib && navigator.vibrate && navigator.vibrate([600, 200, 600, 200, 600, 200, 600]); } catch (_) {} };
    const bell = () => { try { cfg.bell && playBeeps(3, cfg.tone); } catch (_) {} };
    const bn = $('slBanner');
    const _today = new Date(), _keep = [-1, 0, 1].map(o => isoOf(new Date(_today.getFullYear(), _today.getMonth(), _today.getDate() + o)));
    let dismissed = {}; (function () { const o = LS('owqat_azan_remind_ok', {}) || {}; Object.keys(o).forEach(k => { if (_keep.includes(k.split(':')[0])) dismissed[k] = true; }); })();
    const saveDismissed = () => LSset('owqat_azan_remind_ok', dismissed);
    let hideTimer = null;
    const fired = new Set((LS('owqat_azan_remind_fired', []) || []).slice(-80));
    const saveFired = () => LSset('owqat_azan_remind_fired', [...fired].slice(-80));

    function remind(w, i, n, silentTest) {
      bn.className = 'sl-banner';
      bn.innerHTML = `<div class="sb-item"><b>زمان نماز ${esc(w.name)} · تذکر ${toFa(i + 1)} از ${toFa(n)}</b><p>لطفاً گوشی خود را بی‌صدا کنید.${w.iq > w.adhan ? `<br>اقامه ساعت ${hm(w.iq)}` : ''}</p><div class="sb-btns"><button type="button" class="sb-close" id="slOk">بی‌صدا کردم</button></div></div>`;
      bn.hidden = false;
      $('slOk').addEventListener('click', () => { if (w.id !== 'test') { dismissed[w.id] = true; saveDismissed(); } bn.hidden = true; clearTimeout(hideTimer); try { navigator.vibrate && navigator.vibrate(0); } catch (_) {} });
      clearTimeout(hideTimer); hideTimer = setTimeout(() => { bn.hidden = true; }, 30000);
      bell(); vib();
      notifyUser('زمان نماز ' + w.name, 'لطفاً گوشی خود را بی‌صدا کنید.');
    }
    function tick() {
      if (!cfg.on) return;
      const now = new Date(), t = now.getTime();
      around(now).forEach(w => {
        if (!w.on || dismissed[w.id]) return;
        const n = w.times.length;
        for (let i = n - 1; i >= 0; i--) {
          const at = w.times[i].getTime(), k = `${w.id}:${i}`;
          if (t >= at && t - at < 60000) {
            if (!fired.has(k)) { fired.add(k); saveFired(); remind(w, i, n); }
            break;
          }
        }
      });
    }
    setInterval(tick, 1000);

    // جدول امروز
    let lastHtml = '';
    function renderToday() {
      const ws = windowsOn(new Date());
      const html = ws.length ? `<h4>زمان‌بندی تذکرهای امروز</h4><table><thead><tr><th>نماز</th><th>اذان</th><th>اقامه</th><th>زمان تذکرها</th></tr></thead><tbody>${ws.map(w => `<tr class="${w.on ? '' : 'off'}"><td>${w.name}</td><td>${hm(w.adhan)}</td><td>${hm(w.iq)}</td><td>${w.times.map(hm).join('، ')}</td></tr>`).join('')}</tbody></table>` : '';
      if (html !== lastHtml) { $('slToday').innerHTML = html; lastHtml = html; }
    }
    // کنترل‌ها
    $('slCount').innerHTML = [1, 2, 3, 4, 5, 6, 8, 10].map(n => `<option value="${n}">${toFa(n)} بار</option>`).join('');
    $('slTone').innerHTML = Object.entries(TONES).map(([k, t]) => `<option value="${k}">${t.n}</option>`).join('');
    $('slRows').innerHTML = PR.map(([k, n]) => `<label class="iqama-row"><input type="checkbox" data-sl-en="${k}" ${cfg.en[k] !== false ? 'checked' : ''}><b>${n}</b><span>تذکر از اذان تا اقامه</span></label>`).join('');
    $('slOn').checked = !!cfg.on; $('slCount').value = String(cfg.count); $('slTone').value = TONES[cfg.tone] ? cfg.tone : 'bell';
    $('slBell').checked = cfg.bell !== false; $('slVib').checked = cfg.vib !== false;
    const changed = () => { save(); renderToday(); };
    $('slOn').addEventListener('change', e => {
      cfg.on = e.target.checked; changed();
      try { if (cfg.on && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (_) {}
    });
    $('slCount').addEventListener('change', e => { cfg.count = Number(e.target.value) || 3; changed(); });
    $('slTone').addEventListener('change', e => { cfg.tone = e.target.value; save(); try { playBeeps(1, cfg.tone); } catch (_) {} });
    $('slBell').addEventListener('change', e => { cfg.bell = e.target.checked; save(); });
    $('slVib').addEventListener('change', e => { cfg.vib = e.target.checked; save(); if (cfg.vib) vib(); });
    $('slRows').addEventListener('change', e => { const k = e.target.dataset.slEn; if (!k) return; cfg.en[k] = e.target.checked; changed(); });
    $('slTest').addEventListener('click', () => {
      const n = new Date(), w = { id: 'test', name: 'آزمایشی', adhan: n, iq: new Date(n.getTime() + 60000) };
      remind(w, 0, Number(cfg.count) || 3);
    });
    // فایل تقویم برای زمانی که برنامه بسته است: هر تذکر یک رویداد کوتاه با هشدار
    $('slIcs').addEventListener('click', () => {
      const base = new Date(), stamp = ics(base), L = [];
      for (let i = 0; i < 30; i++) {
        windowsOn(new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)).forEach(w => {
          if (!w.on) return;
          w.times.forEach((t, j) => {
            const txt = `گوشی را بی‌صدا کنید — نماز ${w.name} (${toFa(j + 1)} از ${toFa(w.times.length)})`;
            L.push('BEGIN:VEVENT', `UID:owqat-rm-${w.id}-${j}@local`, `DTSTAMP:${stamp}`, `DTSTART:${ics(t)}`, `DTEND:${ics(new Date(t.getTime() + 60000))}`,
              `SUMMARY:${txt}`, 'BEGIN:VALARM', 'ACTION:AUDIO', 'TRIGGER:PT0S', 'END:VALARM', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${txt}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT');
          });
        });
      }
      if (!L.length) { alert('اوقات ۳۰ روز آینده در جدول شهر نیست.'); return; }
      const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//owqat//v6.0.15//FA', 'CALSCALE:GREGORIAN', ...L, 'END:VCALENDAR'].join('\r\n');
      dl(new Blob([txt], { type: 'text/calendar;charset=utf-8' }), 'owqat-prayer-reminders.ics');
    });
    renderToday(); setInterval(renderToday, 30000); tick();
  })();

  /* ---- ارسال اوقات به‌صورت متن ---- */
  (function () {
    const hm24 = (k, v) => { if (!/^\d+:\d+$/.test(String(v || '').trim())) return ''; const t = h24Of(k, v); if (!t) return ''; const pad = n => String(n).padStart(2, '0'); if (clockMode() === '24') return toFa(pad(t.h) + ':' + pad(t.m)); return toFa(pad(t.h % 12 || 12) + ':' + pad(t.m)) + ' ' + (t.h < 12 ? 'ص' : 'ع'); };
    const ROWS = [['sobh', '🌅 اذان صبح'], ['toloo', '🌄 طلوع آفتاب'], ['zohr', '☀️ اذان ظهر'], ['asr', '🌤 اذان عصر'], ['maghreb', '🌇 اذان مغرب'], ['esha', '🌙 اذان عشاء']];
    const dayAt = off => { const n = new Date(); return findDay(isoOf(new Date(n.getFullYear(), n.getMonth(), n.getDate() + off))); };
    function build(range) {
      const c = getActiveCity() || {}, city = c.name || '';
      const am = (typeof activeMosque === 'function') ? activeMosque() : null, mn = $('txtMosqueName').checked ? mosqueRealName(am) : '';
      const head = `🕌 اوقات شرعی${city ? ' — ' + city : ''}` + (mn ? `\n🕌 ${mn}` : '');
      const f = dayAt(range === 1 ? 1 : 0); if (!f) return 'اوقات این روز در جدول شهر نیست.';
      const d = f.d;
      const L = [head, `📅 ${toFa(d.weekday)} ${toFa(d.shamsi)} ${MONTH_NAMES[f.mi - 1]} ${toFa(curYear())}`, `🌙 قمری: ${qamariFull(d)}`, `🗓 میلادی: ${miladiFull(d)}`, '────────────────'];
      ROWS.forEach(([k, n]) => { const t = hm24(k, d[k]); if (!t) return; L.push(`${n}: ${t}`); });
      L.push('────────────────', clockMode() === '24' ? 'ساعت‌ها به‌صورت ۲۴ ساعته است.' : 'ساعت‌ها ۱۲ ساعته است (ص: قبل از ظهر، ع: بعد از ظهر).', '🤲 نمازتان قبول');
      return L.join('\n');
    }
    const out = document.getElementById('txtOut'), sel = document.getElementById('txtRange');
    const refresh = () => { try { out.value = build(Number(sel.value)); } catch (e) { out.value = 'ساخت متن ممکن نشد.'; } };
    ['txtMosqueName', 'txtMosqueLogo'].forEach(id => { const el = $(id), k = 'owqat_' + id; try { el.checked = localStorage.getItem(k) === '1'; } catch (_) {} el.addEventListener('change', () => { try { localStorage.setItem(k, el.checked ? '1' : '0'); } catch (_) {} refresh(); }); });
    async function logoFile() {
      const am = activeMosque(), u = am && am.logoDataUrl; if (!u) return null;
      try { const b = await (await fetch(u)).blob(); const ext = (b.type.split('/')[1] || 'png').replace('jpeg', 'jpg'); return new File([b], 'mosque-logo.' + ext, { type: b.type || 'image/png' }); } catch (_) { return null; }
    }
    sel.addEventListener('change', refresh); refresh();
    // با عوض‌شدن شهر یا بازگشت به بخش خروجی دوباره ساخته شود
    document.addEventListener('click', e => { if (e.target.closest('[data-go="out"], [data-go="times"]')) refresh(); });
    setInterval(refresh, 60000);
    document.getElementById('txtShare').addEventListener('click', async () => {
      refresh(); const t = out.value;
      if ($('txtMosqueLogo').checked && navigator.share) {
        const f = await logoFile();
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: t }).catch(() => {}); return; }
        if (!f) alert('مسجد فعال آرم ندارد؛ متن بدون آرم ارسال می‌شود.');
      }
      if (navigator.share) navigator.share({ text: t }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => alert('متن کپی شد.'));
      else { out.select(); document.execCommand('copy'); alert('متن کپی شد.'); }
    });
    document.getElementById('txtWa').addEventListener('click', () => { refresh(); window.open('https://wa.me/?text=' + encodeURIComponent(out.value), '_blank'); });
    document.getElementById('txtTg').addEventListener('click', () => { refresh(); window.open('https://t.me/share/url?url=%20&text=' + encodeURIComponent(out.value), '_blank'); });
    document.getElementById('txtCopy').addEventListener('click', () => { refresh(); (navigator.clipboard ? navigator.clipboard.writeText(out.value) : Promise.reject()).then(() => alert('متن کپی شد.'), () => { out.removeAttribute('readonly'); out.select(); document.execCommand('copy'); out.setAttribute('readonly', ''); alert('متن کپی شد.'); }); });
  })();
})();
