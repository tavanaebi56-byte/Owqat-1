
  (function () {
    const c = document.querySelector('.controls'), h2 = c.querySelector('h2'), nav = document.getElementById('sideNav');
    { const tpgEl = document.getElementById('timesPage'); if (tpgEl && tpgEl.parentNode && c.nextElementSibling !== tpgEl) tpgEl.parentNode.insertBefore(c, tpgEl); }
    const T = { times: 'اوقات شهرها', moon: 'ماه و رؤیت هلال', quran: 'قرآن و اذکار', msg: 'پیام و مسجد', out: 'خروجی: نمایش، تقویم و ذخیره', set: 'تنظیمات', cal: 'تقویم شمسی', pray: 'اذان و تذکر', kahf: 'سوره کهف' };
    function go(s, scroll) {
      document.body.dataset.sec = s;
      if (s === 'view' || s === 'cal' || s === 'out') s = 'times';
      const sk = s === 'times' ? 'out' : s;
      const enteringTimes = s === 'times' && window.__lastNav !== 'times'; window.__lastNav = s;
      nav.querySelectorAll('button').forEach(b => { const on = b.dataset.go === s; b.classList.toggle('active', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      c.hidden = s === 'home' || s === 'qibla' || s === 'help' || s === 'moon' || s === 'kahf' || s === 'quran';
      const ap = document.querySelector('.app'); ap.classList.toggle('hide-times', sk !== 'out'); ap.classList.toggle('hide-dash', s !== 'home'); ap.dataset.sec = sk;
      const qp = document.getElementById('qiblaPage'); if (qp) qp.hidden = s !== 'qibla';
      const hp = document.getElementById('helpPage'); if (hp) hp.hidden = s !== 'help';
      const qpg = document.getElementById('quranPage'); if (qpg) { qpg.hidden = s !== 'quran'; if (s === 'quran' && window.qrOpen) { try { window.qrOpen(); } catch (e) {} } const sbq = document.getElementById('btnSave'); if (sbq) sbq.style.display = s === 'quran' ? 'none' : ''; }
      const tpg = document.getElementById('timesPage'); if (tpg) { tpg.hidden = s !== 'times'; if (s === 'times' && window.timesRefresh) { try { window.timesRefresh(); } catch (e) { console.error(e); } } }
      const mpg = document.getElementById('moonPage'); if (mpg) { mpg.hidden = s !== 'moon'; if (s === 'moon' && window.moonRefresh) { try { window.moonRefresh(); } catch (e) { console.error(e); } } }
      if (s === 'qibla' && window.qiblaRefresh) { try { window.qiblaRefresh(); } catch (e) {} }
      if (s === 'qibla' && window.qiblaSyncCity) { try { window.qiblaSyncCity(); } catch (e) {} }
      if (enteringTimes && window.tpResetPer) { try { window.tpResetPer(); } catch (e) {} }
      c.querySelectorAll('[data-sec]').forEach(el => { el.hidden = el.dataset.sec !== sk; });
      if (T[s]) h2.textContent = T[s];
      try { localStorage.setItem('owqat_sec', s); } catch (e) {}
      if (s === 'out' || s === 'times') setTimeout(() => { const tr = document.querySelector('.times-table tr.is-today, .week-row.is-today'); if (tr) { try { tr.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} } }, 450);
      if (scroll) { const t = (s === 'home' ? document.body : (s === 'qibla' ? document.getElementById('qiblaPage') : (s === 'help' ? document.getElementById('helpPage') : (s === 'moon' ? document.getElementById('moonPage') : (s === 'times' ? document.getElementById('timesPage') : c))))); const nv = nav.offsetHeight || 0; window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - nv - 6), behavior: 'smooth' }); }
    }
    nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { go(b.dataset.go, true); try { b.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (x) {} } });
    document.getElementById('helpPage').addEventListener('click', e => { const b = e.target.closest('[data-hp-go]'); if (b) go(b.dataset.hpGo, true); });
    document.getElementById('hcPrev').addEventListener('click', () => document.getElementById('btnPrevDay').click());
    document.getElementById('hcNext').addEventListener('click', () => document.getElementById('btnNextDay').click());
    document.querySelectorAll('.dash-shortcuts [data-dsc]').forEach(b => b.addEventListener('click', () => {
      const t = [...document.querySelectorAll('[data-go]')].find(x => x.dataset.go === b.dataset.dsc && !x.closest('.dashboard'));
      if (t) t.click();
    }));
    go('home', false);
    applySaved(); tick(); setInterval(tick, 1000); updateNext(); setInterval(updateNext, 1000);
  })();

  /* ===== v4.2.1: logo size, mosque name, scheduled send reminder ===== */
  (function () {
    const $ = id => document.getElementById(id);
    // logo size
    function applyLogoSize(v) { document.documentElement.style.setProperty('--logo-size', v + 'px'); const l = $('logoSizeVal'); if (l) l.textContent = toFa(v); }
    const savedSize = Number(LS('owqat_logo_size', 76)) || 76;
    $('logoSize').value = savedSize; applyLogoSize(savedSize);
    $('logoSize').addEventListener('input', e => { applyLogoSize(e.target.value); LSset('owqat_logo_size', Number(e.target.value)); });
    // mosque name toggle
    $('showMosqueName').checked = LS('owqat_show_mosque_name', true) !== false;
    $('showMosqueName').addEventListener('change', e => { LSset('owqat_show_mosque_name', e.target.checked); render(); });
    $('showMosqueLogo').checked = LS('owqat_show_mosque_logo', true) !== false;
    $('showMosqueLogo').addEventListener('change', e => { LSset('owqat_show_mosque_logo', e.target.checked); render(); });

    // ---- reminder config per mosque ----
    const cfgOf = m => (m && m.sendRem) || { on: false, time: '20:00', days: 1 };
    function loadSrUI() {
      const m = activeMosque(), c = cfgOf(m);
      $('srOn').checked = !!c.on; $('srTime').value = c.time || '20:00'; $('srDays').value = String(c.days == null ? 1 : c.days);
    }
    function saveSrUI() {
      const m = activeMosque(); if (!m) return;
      m.sendRem = { on: $('srOn').checked, time: $('srTime').value || '20:00', days: Number($('srDays').value) };
      saveAll(); check(true);
    }
    ['srOn', 'srTime', 'srDays'].forEach(id => $(id).addEventListener('change', saveSrUI));
    $('mosqueSelect').addEventListener('change', () => setTimeout(loadSrUI, 0));
    const _renderLists = renderLists;
    renderLists = function () { _renderLists(); loadSrUI(); };
    loadSrUI();

    // ---- due check ----
    const doneKey = (m, iso) => `${m.id}:${iso}`;
    const getDone = () => { const a = LS('owqat_sendrem_done', []); return new Set(Array.isArray(a) ? a : []); };
    const setDone = set => LSset('owqat_sendrem_done', [...set].slice(-120));
    let snoozed = {};            // key -> ms timestamp
    let shown = {};              // key -> true while banner visible
    function targetOf(m, now) {
      const c = cfgOf(m), t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (Number(c.days) || 0));
      return isoOf(t);
    }
    function dayInfo(m, iso) {
      const city = cities.find(x => x.id === m.cityId); if (!city) return null;
      for (let i = 0; i < 12; i++) { const arr = city.months[MONTH_NAMES[i]] || []; const k = arr.findIndex(x => x.miladi === iso); if (k >= 0) return { d: arr[k], mi: i, k }; }
      return null;
    }
    function bannerItem(m, iso) {
      const info = dayInfo(m, iso), cname = (cities.find(x => x.id === m.cityId) || {}).name || '';
      const label = info ? `${info.d.weekday} ${toFa(info.d.shamsi)} ${MONTH_NAMES[info.mi]}` : iso;
      const key = doneKey(m, iso);
      const div = document.createElement('div'); div.className = 'sb-item'; div.dataset.key = key;
      div.innerHTML = `<b>📤 وقت ارسال اوقات شرعی</b><p>اوقات ${esc(label)} — ${esc(m.name)}${cname ? ' (' + esc(cname) + ')' : ''} آمادهٔ ارسال است.</p><div class="sb-btns"><button type="button" class="sb-send">📤 ارسال اکنون</button><button type="button" class="sb-snooze">۳۰ دقیقه بعد</button><button type="button" class="sb-close">امروز نه</button></div>`;
      div.querySelector('.sb-send').addEventListener('click', async () => { await sendFor(m, iso); finish(key, div); });
      div.querySelector('.sb-snooze').addEventListener('click', () => { snoozed[key] = Date.now() + 30 * 60000; drop(key, div); });
      div.querySelector('.sb-close').addEventListener('click', () => finish(key, div));
      return div;
    }
    function drop(key, div) { delete shown[key]; div.remove(); if (!$('sendBanner').children.length) $('sendBanner').hidden = true; }
    function finish(key, div) { const d = getDone(); d.add(key); setDone(d); drop(key, div); }
    function fire(m, iso, silent) {
      const key = doneKey(m, iso); if (shown[key]) return;
      shown[key] = true;
      $('sendBanner').appendChild(bannerItem(m, iso)); $('sendBanner').hidden = false;
      if (!silent) { try { playBeeps(2, 'chime'); } catch (_) {} notifyUser('وقت ارسال اوقات شرعی', `اوقات ${m.name} را ارسال کنید`); }
    }
    function check(force) {
      const now = new Date(), done = getDone();
      mosques.forEach(m => {
        const c = cfgOf(m); if (!c.on) return;
        const [hh, mm] = String(c.time || '20:00').split(':').map(Number); if (!Number.isFinite(hh) || !Number.isFinite(mm)) return;
        const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm);
        const iso = targetOf(m, now), key = doneKey(m, iso);
        if (now < at || done.has(key) || shown[key]) return;
        if (snoozed[key] && Date.now() < snoozed[key]) return;
        if (!dayInfo(m, iso)) return;
        const late = now - at > 120000; // app opened after the time: show banner without sound
        fire(m, iso, late && !force);
      });
    }
    setInterval(check, 15000); setTimeout(check, 1500);

    // ---- send tomorrow's daily card for a given mosque ----
    async function sendFor(m, iso) {
      const snap = { v: state.view, m: state.monthIdx, d: state.dayIdx, c: activeCityId, mo: mosqueId };
      try {
        if (activeCityId !== m.cityId) switchCity(m.cityId);
        mosqueId = m.id;
        const info = dayInfo(m, iso); if (!info) { alert('اوقات این روز در جدول شهر نیست.'); return; }
        state.monthIdx = info.mi; state.dayIdx = info.k; state.view = 'daily';
        $('monthSelect').value = info.mi; fillDaySelect(); $('daySelect').value = info.k;
        $('viewMode').value = 'daily'; applyPaperForView('daily'); updateViewVisibility(); syncFlat(); renderLists(); render();
        await wait(250); await sendOut();
      } finally {
        if (activeCityId !== snap.c) switchCity(snap.c);
        mosqueId = snap.mo; state.monthIdx = snap.m; state.dayIdx = snap.d; state.view = snap.v;
        $('monthSelect').value = snap.m; fillDaySelect(); $('daySelect').value = snap.d; $('viewMode').value = snap.v;
        syncFlat(); updateViewVisibility(); renderLists(); render();
      }
    }
    // ---- test ----
    $('srTest').addEventListener('click', () => {
      const m = activeMosque(); if (!m) { alert('ابتدا یک مسجد انتخاب کنید.'); return; }
      const iso = targetOf(m, new Date());
      if (!dayInfo(m, iso)) { alert('اوقات روز هدف در جدول این شهر نیست.'); return; }
      const key = doneKey(m, iso); delete shown[key]; const d = getDone(); d.delete(key); setDone(d);
      fire(m, iso, false);
    });
    // ---- calendar (.ics) for background reminders ----
    $('srIcs').addEventListener('click', () => {
      const m = activeMosque(); if (!m) { alert('ابتدا یک مسجد انتخاب کنید.'); return; }
      const c = cfgOf(m), [hh, mm] = String(c.time || '20:00').split(':').map(Number), n = new Date();
      const P = x => String(x).padStart(2, '0'), stamp = `${n.getFullYear()}${P(n.getMonth() + 1)}${P(n.getDate())}T${P(hh)}${P(mm)}00`;
      const when = Number(c.days) === 0 ? 'امروز' : Number(c.days) === 2 ? 'پس‌فردا' : 'فردا';
      const title = `ارسال اوقات شرعی ${when} — ${m.name}`;
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//owqat//v6.0.15//FA', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
        `UID:owqat-${m.id}@local`, `DTSTAMP:${stamp}`, `DTSTART:${stamp}`, `DTEND:${n.getFullYear()}${P(n.getMonth() + 1)}${P(n.getDate())}T${P(hh)}${P((mm + 10) % 60)}00`,
        'RRULE:FREQ=DAILY', `SUMMARY:${title}`, 'DESCRIPTION:برنامه اوقات شرعی را باز کنید و دکمه ارسال را بزنید.',
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      dl(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), `owqat-send-reminder-${P(hh)}${P(mm)}.ics`);
    });
  })();
