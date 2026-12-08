
(function () {
  const KEY = 'owqat_kahf';
  function load() { try { return Object.assign({ on: false, time: '07:30' }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { on: false, time: '07:30' }; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  window.kahfCfg = function () { return load(); };
  const on = document.getElementById('kahfOn'), tm = document.getElementById('kahfTime'), banner = document.getElementById('kahfBanner'), done = document.getElementById('kahfDone'), info = document.getElementById('kahfInfo');
  if (!on || !tm) return;
  const cfg = load(); on.checked = !!cfg.on; tm.value = cfg.time || '07:30';
  const todayKey = () => 'owqat_kahf_done_' + new Date().toISOString().slice(0, 10);
  function text(v) { return v.on ? ('یادآوری هر جمعه ساعت ' + v.time + ' فعال است.') : 'یادآوری غیرفعال است.'; }
  function changed() {
    const v = { on: on.checked, time: tm.value || '07:30' }; save(v);
    if (window.owqatSyncNative) window.owqatSyncNative(true);
    if (info) info.textContent = text(v);
    check();
  }
  function check() {
    if (!banner) return;
    const v = load(), now = new Date();
    const [hh, mm] = (v.time || '07:30').split(':').map(Number);
    const after = now.getHours() * 60 + now.getMinutes() >= hh * 60 + mm;
    banner.hidden = !(v.on && now.getDay() === 5 && after && !localStorage.getItem(todayKey()));
  }
  on.addEventListener('change', changed); tm.addEventListener('change', changed);
  if (done) done.addEventListener('click', () => { try { localStorage.setItem(todayKey(), '1'); } catch (e) {} check(); });
  if (info) info.textContent = text(cfg);
  check(); setInterval(check, 30000);
})();
