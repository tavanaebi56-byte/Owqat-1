
/* ===== v4.17.4: مبنای واحد اوقات برای کل برنامه (داشبورد، خروجی‌ها، اوقات شهرها) ===== */
(function () {
  const TZ = 3.5, R = Math.PI / 180, D = 180 / Math.PI, K = 'owqat_calc', pad = n => String(n).padStart(2, '0');
  const O = { mode: 'file', method: 'UQ', asr: 'S', ang: 17, fajr: 18, uqMin: 90, ish: true, auto: { dh: 0, mg: 1 }, file: { dh: 0, mg: 0 } };
  try { const o = JSON.parse(localStorage.getItem(K) || 'null'); if (o) { Object.assign(O, o); O.auto = Object.assign({ dh: 0, mg: 1 }, o.auto); O.file = Object.assign({ dh: 0, mg: 0 }, o.file); } } catch (e) {}
  const cl = v => { v = parseFloat(v); return isFinite(v) ? Math.max(-30, Math.min(30, v)) : 0; };
  const hm = (la, de, a) => { const x = (Math.sin(a * R) - Math.sin(la * R) * Math.sin(de * R)) / (Math.cos(la * R) * Math.cos(de * R)); return Math.abs(x) > 1 ? NaN : Math.acos(x) * D / 15; };
  function day(n, c) {
    const mO = cl(O.auto.mg) / 60, dO = cl(O.auto.dh) / 60, ip = O.ish ? mO : 0, ang = (+O.ang) || 17, fjr = (+O.fajr) || 18;
    const jd = n + 2440587.5 + 0.5 - c.lon / 360, s = AS.sun(jd), t = 12 - c.lon / 15 - s.eot / 60 + (c.tz || TZ);
    const ev = (g, sg) => { let h = hm(c.lat, s.dec, g); if (!isFinite(h)) return NaN; h = hm(c.lat, AS.sun(jd + sg * h / 24).dec, g); return isFinite(h) ? t + sg * h : NaN; };
    const asrA = k => Math.atan(1 / (k + Math.tan(Math.abs(c.lat - s.dec) * R))) * D, ss = ev(-0.833, 1);
    return { fajr: ev(-fjr, -1), sunrise: ev(-0.833, -1), dhuhr: t + dO, asr: ev(asrA(1), 1), asrH: ev(asrA(2), 1), maghrib: ss + mO, UQ: ss + ((+O.uqMin) || 90) / 60 + ip, MWL: ev(-ang, 1) + ip };
  }
  const f24 = h => { const m = Math.round(h * 60); return pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60); };
  const f12 = h => { const m = Math.round(h * 60); let H = Math.floor(m / 60) % 24; if (H > 12) H -= 12; if (H === 0) H = 12; return pad(H) + ':' + pad(m % 60); };
  function add(str, off, pm) { const m = /(\d+):(\d+)/.exec(str || ''); if (!m) return str; const t = (+m[1]) * 60 + (+m[2]) + cl(off); const h = (h => ((h % 24) + 24) % 24)(Math.floor(t / 60)); const mm = ((t % 60) + 60) % 60; if (!pm) return pad(h) + ':' + pad(mm); let H = h; if (H > 12) H -= 12; if (H === 0) H = 12; return pad(H) + ':' + pad(mm); }
  const saved = new WeakMap();
  function apply(force) {
    if (typeof getActiveCity !== 'function' || typeof AS === 'undefined') return;
    const c = getActiveCity(); if (!c || !c.months) return;
    const src = c.virtual ? 'auto' : ((c.srcMode || O.mode) === 'auto' ? 'auto' : 'file'), key = c.id + '|' + JSON.stringify([src, O.method, O.asr, O.ang, O.ish, O.auto, O.file]);
    if (!force && saved.get(c) === key) return;
    const la = cityCoordKey(c.lat), lo = cityCoordKey(c.lon), of = O.file;
    if (!c._f2) { try { fillDates(c.months, c.year || 1405); c._f2 = true; } catch (e) {} }
    Object.keys(c.months).forEach(mn => (c.months[mn] || []).forEach(d => {
      if (!d || !d.miladi) return;
      if (!d._o) d._o = { s: d.sobh, t: d.toloo, z: d.zohr, a: d.asr, m: d.maghreb, e: d.esha };
      const o = d._o;
      if ((src === 'auto' || c.virtual) && la != null && lo != null) {
        const r = day(LUN.day(d.miladi), { lat: la, lon: lo, tz: c.tz }), g = (h, pm) => isFinite(h) ? (pm ? f12(h) : f24(h)) : null;
        d.sobh = g(r.fajr) || o.s; d.toloo = g(r.sunrise) || o.t; d.zohr = g(r.dhuhr) || o.z; d.asr = g(O.asr === 'H' ? r.asrH : r.asr, 1) || o.a; d.maghreb = g(r.maghrib, 1) || o.m; d.esha = g(O.method === 'MWL' ? r.MWL : r.UQ, 1) || o.e;
      } else { const rr = (la != null && lo != null) ? day(LUN.day(d.miladi), { lat: la, lon: lo, tz: c.tz }) : null, ga = rr && isFinite(O.asr === 'H' ? rr.asrH : rr.asr) ? f12(O.asr === 'H' ? rr.asrH : rr.asr) : null; d.sobh = o.s; d.toloo = o.t; d.zohr = add(o.z, of.dh, false); d.asr = ga || o.a; d.maghreb = add(o.m, of.mg, true); d.esha = O.ish ? add(o.e, of.mg, true) : o.e; }
    }));
    delete c._vy; delete c._ptc; saved.set(c, key);
    try { buildFlat(); render(); } catch (e) {}
  }
  window.CALC = { O, day, apply, srcOf: c => c.virtual ? 'auto' : (c.srcMode || O.mode), save() { try { localStorage.setItem(K, JSON.stringify(O)); } catch (e) {} } };
  setInterval(() => { try { apply(); } catch (e) {} }, 1000);
  document.addEventListener('click', e => { if (e.target.closest('#btnCalcSet')) { const b = document.querySelector('nav.side [data-go="times"]'); if (b) b.click(); } });
})();
