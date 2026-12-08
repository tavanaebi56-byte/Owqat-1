
/* ===== astro.js — محاسبات نجومی (خورشید، ماه، تولد ماه) — v4.16 ===== */
const AS = (function () {
  const R = Math.PI / 180, D2 = 180 / Math.PI, DT = 69.5 / 86400;   // ΔT ≈ ۶۹٫۵ ثانیه (۲۰۲۶–۲۰۳۲)
  const norm = x => ((x % 360) + 360) % 360;
  const jdUT = (y, m, d, h) => { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + (h || 0) / 24 + B - 1524.5; };
  const jdToDate = jd => new Date(Math.round((jd - 2440587.5) * 864e5));   // UTC
  const dateToJd = dt => dt.getTime() / 864e5 + 2440587.5;
  function obliq(T) { return 23.439291 - 0.0130042 * T; }
  /* خورشید: طول ظاهری، میل، معادلهٔ زمان (دقیقه) */
  function sun(jd) {
    const T = (jd - 2451545) / 36525;
    const L0 = norm(280.46646 + T * (36000.76983 + T * 0.0003032)), M = 357.52911 + T * (35999.05029 - 0.0001537 * T), e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T), Mr = M * R;
    const C = Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) + Math.sin(3 * Mr) * 0.000289;
    const om = 125.04 - 1934.136 * T, lam = L0 + C - 0.00569 - 0.00478 * Math.sin(om * R);
    const eps = obliq(T) + 0.00256 * Math.cos(om * R);
    const dec = Math.asin(Math.sin(eps * R) * Math.sin(lam * R)) * D2, ra = Math.atan2(Math.cos(eps * R) * Math.sin(lam * R), Math.cos(lam * R)) * D2;
    const y = Math.tan(eps * R / 2) ** 2, L0r = L0 * R;
    const eot = 4 * D2 * (y * Math.sin(2 * L0r) - 2 * e * Math.sin(Mr) + 4 * e * y * Math.sin(Mr) * Math.cos(2 * L0r) - 0.5 * y * y * Math.sin(4 * L0r) - 1.25 * e * e * Math.sin(2 * Mr));
    return { lon: norm(lam), ra: norm(ra), dec, eot };
  }
  /* ماه (روش شلایتر؛ دقت ≈ چند دقیقهٔ قوسی): طول/عرض دایرةالبروجی و فاصله */
  function moon(jd) {
    const d = jd + DT - 2451543.5, S = x => Math.sin(x * R), Cc = x => Math.cos(x * R);
    const N = norm(125.1228 - 0.0529538083 * d), w = norm(318.0634 + 0.1643573223 * d), M = norm(115.3654 + 13.0649929509 * d);
    const Ms = norm(356.047 + 0.9856002585 * d), ws = 282.9404 + 4.70935e-5 * d, Ls = norm(Ms + ws), Lm = norm(M + w + N), Dd = norm(Lm - Ls), F = norm(Lm - N);
    const a = 60.2666, ecc = 0.0549, i = 5.1454;
    let E = M + D2 * ecc * S(M) * (1 + ecc * Cc(M));
    for (let k = 0; k < 5; k++) E = E - (E - D2 * ecc * S(E) - M) / (1 - ecc * Cc(E));
    const xv = a * (Cc(E) - ecc), yv = a * Math.sqrt(1 - ecc * ecc) * S(E), v = Math.atan2(yv, xv) * D2, r = Math.hypot(xv, yv);
    const xh = r * (Cc(N) * Cc(v + w) - S(N) * S(v + w) * Cc(i)), yh = r * (S(N) * Cc(v + w) + Cc(N) * S(v + w) * Cc(i)), zh = r * S(v + w) * S(i);
    let lon = Math.atan2(yh, xh) * D2, lat = Math.atan2(zh, Math.hypot(xh, yh)) * D2, dist = Math.hypot(xh, yh, zh);
    lon += -1.274 * S(M - 2 * Dd) + 0.658 * S(2 * Dd) - 0.186 * S(Ms) - 0.059 * S(2 * M - 2 * Dd) - 0.057 * S(M - 2 * Dd + Ms) + 0.053 * S(M + 2 * Dd) + 0.046 * S(2 * Dd - Ms) + 0.041 * S(M - Ms) - 0.035 * S(Dd) - 0.031 * S(M + Ms) - 0.015 * S(2 * F - 2 * Dd) + 0.011 * S(M - 4 * Dd);
    lat += -0.173 * S(F - 2 * Dd) - 0.055 * S(M - F - 2 * Dd) - 0.046 * S(M + F - 2 * Dd) + 0.033 * S(F + 2 * Dd) + 0.017 * S(2 * M + F);
    dist += -0.58 * Cc(M - 2 * Dd) - 0.46 * Cc(2 * Dd);
    return { lon: norm(lon), lat, dist };
  }
  function eclToEq(lon, lat, T) { const e = obliq(T) * R, l = lon * R, b = lat * R; return { ra: norm(Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)) * D2), dec: Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) * D2 }; }
  const gmst = jd => { const T = (jd - 2451545) / 36525; return norm(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T); };
  function moonEq(jd) { const m = moon(jd), T = (jd - 2451545) / 36525, q = eclToEq(m.lon, m.lat, T); return { ...q, dist: m.dist, lon: m.lon, lat: m.lat }; }
  /* ارتفاع جسم از افق (درجه) */
  function alt(body, jd, lat, lon) {
    const q = body === 'sun' ? sun(jd) : moonEq(jd), H = (gmst(jd) + lon - q.ra) * R;
    return Math.asin(Math.sin(lat * R) * Math.sin(q.dec * R) + Math.cos(lat * R) * Math.cos(q.dec * R) * Math.cos(H)) * D2;
  }
  /* ارتفاع «مرزی» برای طلوع/غروب (با شکست نور و اختلاف منظر) */
  function h0(body, jd) { if (body === 'sun') return -0.833; const p = Math.asin(1 / moonEq(jd).dist) * D2; return 0.7275 * p - 0.5667; }
  /* همهٔ طلوع/غروب‌های یک بازهٔ UT: [{t, rise:boolean}] — جستجوی گام ۱۰ دقیقه + نصف‌کردن */
  function events(body, jdStart, jdEnd, lat, lon) {
    const out = [], step = 10 / 1440, f = jd => alt(body, jd, lat, lon) - h0(body, jd);
    let a = jdStart, fa = f(a);
    while (a < jdEnd) {
      const b = Math.min(a + step, jdEnd), fb = f(b);
      if ((fa < 0) !== (fb < 0)) { let lo = a, hi = b, flo = fa; for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2, fm = f(mid); if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid; } out.push({ t: (lo + hi) / 2, rise: fb > fa }); }
      a = b; fa = fb;
    }
    return out;
  }
  /* تولد ماه (اقتران) k-ام از ۲۰۰۰/۰۱/۰۶ — Meeus فصل ۴۹؛ خروجی JD به وقت جهانی */
  function newMoon(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
    const E = 1 - 0.002516 * T - 0.0000074 * T2, S = x => Math.sin(x * R);
    const M = norm(2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3), Mp = norm(201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4), F = norm(160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4), Om = norm(124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3);
    let c = -0.4072 * S(Mp) + 0.17241 * E * S(M) + 0.01608 * S(2 * Mp) + 0.01039 * S(2 * F) + 0.00739 * E * S(Mp - M) - 0.00514 * E * S(Mp + M) + 0.00208 * E * E * S(2 * M) - 0.00111 * S(Mp - 2 * F) - 0.00057 * S(Mp + 2 * F) + 0.00056 * E * S(2 * Mp + M) - 0.00042 * S(3 * Mp) + 0.00042 * E * S(M + 2 * F) + 0.00038 * E * S(M - 2 * F) - 0.00024 * E * S(2 * Mp - M) - 0.00017 * S(Om) - 0.00007 * S(Mp + 2 * M) + 0.00004 * S(2 * Mp - 2 * F) + 0.00004 * S(3 * M) + 0.00003 * S(Mp + M - 2 * F) + 0.00003 * S(2 * Mp + 2 * F) - 0.00003 * S(Mp + M + 2 * F) + 0.00003 * S(Mp - M + 2 * F) - 0.00002 * S(Mp - M - 2 * F) - 0.00002 * S(3 * Mp + M) + 0.00002 * S(4 * Mp);
    const A = [[299.77 + 0.107408 * k - 0.009173 * T2, 0.000325], [251.88 + 0.016321 * k, 0.000165], [251.83 + 26.651886 * k, 0.000164], [349.42 + 36.412478 * k, 0.000126], [84.66 + 18.206239 * k, 0.00011], [141.74 + 53.303771 * k, 0.000062], [207.14 + 2.453732 * k, 0.00006], [154.84 + 7.30686 * k, 0.000056], [34.52 + 27.261239 * k, 0.000047], [207.19 + 0.121824 * k, 0.000042], [291.34 + 1.844379 * k, 0.00004], [161.72 + 24.198154 * k, 0.000037], [239.56 + 25.513099 * k, 0.000035], [331.55 + 3.592518 * k, 0.000023]];
    A.forEach(([a, w]) => c += w * S(a));
    return jde + c - DT;
  }
  /* همهٔ اقتران‌های بین دو JD */
  function newMoonsBetween(j1, j2) { const out = []; let k = Math.floor((j1 - 2451550.09766) / 29.530588861) - 1; for (; ; k++) { const t = newMoon(k); if (t > j2) break; if (t >= j1) out.push(t); } return out; }
  /* ارتفاع و آزیموت (از شمال، ساعت‌گرد). topo=true: اصلاح اختلاف منظر ماه */
  function azalt(body, jd, lat, lon, topo) {
    const q = body === 'sun' ? sun(jd) : moonEq(jd), H = (gmst(jd) + lon - q.ra) * R, la = lat * R, de = q.dec * R;
    let a = Math.asin(Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(H)) * D2;
    if (topo && body !== 'sun') a -= Math.asin(Math.sin(Math.asin(1 / q.dist)) * Math.cos(a * R)) * D2;
    const az = norm(Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(la) - Math.tan(de) * Math.cos(la)) * D2 + 180);
    return { alt: a, az };
  }
  return { sun, moon, moonEq, alt, azalt, h0, events, newMoon, newMoonsBetween, jdUT, jdToDate, dateToJd, gmst, norm };
})();


/* ===== luna.js — تقویم قمری پیش‌بینی‌شده، اوقات سال‌های آینده، دادهٔ تب ماه — v4.16 ===== */
const LUN = (function () {
  const TZ = 3.5, REF = { lat: 32.0, lon: 53.0 }, EL_MIN = 10.0;   // آستانهٔ کشیدگی ماه (درجه) برای تاریخ‌های خارج از جدول رسمی OFFICIAL_STARTS؛ در بازهٔ جدول اثری ندارد
  const ANCHOR = { k: null, month: 10, year: 1448, iso: '2027-03-10' };   // ۱ شوال ۱۴۴۸ (طبق فایل اوقات ۱۴۰۵)
  const day = iso => { const p = iso.split('-').map(Number); return Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5); };   // روز از 1970
  const iso = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const localDay = jd => Math.floor((jd + TZ / 24 - 2440587.5));   // روز محلی ایران از 1970
  function sunsetUT(dayN, lat, lon) {   // غروب خورشید در روز محلی dayN
    const j0 = 2440587.5 + dayN - TZ / 24;
    const ev = AS.events('sun', j0 + 0.35, j0 + 0.95, lat, lon).filter(e => !e.rise)[0];
    return ev ? ev.t : j0 + 0.7;
  }
  function elong(jd) { const m = AS.moon(jd), s = AS.sun(jd); return Math.abs(((m.lon - s.lon + 540) % 360) - 180); }
  const kOf = jd => Math.round((jd - 2451550.09766) / 29.530588861);
  ANCHOR.k = kOf(AS.newMoon(Math.round((AS.jdUT(2027, 3, 8, 12) - 2451550.09766) / 29.530588861)) );
  /* v5.1.40: شروع ماه‌های رسمی (فایل اوقات رسمی کنگان ۱۴۰۵؛ ستون قمری «۱ ...») — جایگزین محاسبهٔ تقریبی می‌شود.
     محرم ۱۴۴۸ = ۱۶ ژوئن ۲۰۲۶ (تاسوعا ۲۴ و عاشورا ۲۵ ژوئن ۲۰۲۶) */
  const OFFICIAL_STARTS = ['2026-03-21', '2026-04-19', '2026-05-18', '2026-06-16', '2026-07-16', '2026-08-14', '2026-09-13', '2026-10-12', '2026-11-11', '2026-12-11', '2027-01-10', '2027-02-08', '2027-03-10'];
  const OVR = {};
  OFFICIAL_STARTS.forEach(s => { OVR[kOf(day(s) + 2440587.5)] = day(s); });
  const cache = new Map();
  /* ابتدای ماه قمری که از اقتران k شروع می‌شود (روز محلی) */
  function startOf(k) {
    if (OVR[k] != null) return OVR[k];
    if (cache.has(k)) return cache.get(k);
    const t = AS.newMoon(k); let e = localDay(t), res = null;
    for (let i = 0; i < 4; i++, e++) {
      const ss = sunsetUT(e, REF.lat, REF.lon);
      if (t > ss) continue;
      if (elong(ss) >= EL_MIN) { res = e + 1; break; }
    }
    if (res == null) res = e + 1;
    cache.set(k, res); return res;
  }
  function startsRaw(k) {   // طول ماه همیشه ۲۹ یا ۳۰ (محاسبهٔ طبیعی)
    let s = startOf(k); const p = startOf(k - 1);
    if (s - p > 30) s = p + 30; if (s - p < 29) s = p + 29; return s;
  }
  /* v4.19.1: تعدیل طول ماه قمری — هر ماه می‌تواند ۲۹ یا ۳۰ روز شود؛ ماه‌های بعد به همان اندازه جابه‌جا می‌شوند */
  const QLEN = (() => { try { return JSON.parse(localStorage.getItem('owqat_qlen') || '{}') || {}; } catch (e) { return {}; } })();
  function shiftOf(k) { let c = 0; Object.keys(QLEN).forEach(key => { const j = +key; if (j < k) c += QLEN[j] - (startsRaw(j + 1) - startsRaw(j)); }); return c; }
  function startsClamped(k) { return startsRaw(k) + shiftOf(k); }
  function setLen(k, len) { if (len === 29 || len === 30) QLEN[k] = len; else delete QLEN[k]; try { localStorage.setItem('owqat_qlen', JSON.stringify(QLEN)); } catch (e) {} }
  function clearLen() { Object.keys(QLEN).forEach(k => delete QLEN[k]); try { localStorage.removeItem('owqat_qlen'); } catch (e) {} }
  function listMonths(back, ahead) {
    const k0 = of(iso(Math.floor(Date.now() / 864e5))).k, out = [];
    for (let k = k0 - back; k <= k0 + ahead; k++) { const s = startsClamped(k), e = startsClamped(k + 1), mi = monthInfo(k); out.push({ k, num: mi.num, year: mi.year, start: iso(s), len: e - s, adj: QLEN[k] !== undefined }); }
    return out;
  }
  function monthInfo(k) { const n = k - ANCHOR.k, m0 = 9 + n, mm = ((m0 % 12) + 12) % 12; return { num: mm + 1, year: 1448 + Math.floor(m0 / 12) }; }
  /* تاریخ قمری یک روز میلادی (YYYY-MM-DD) */
  function of(isoDate) {
    const d = day(isoDate); let k = kOf(d + 2440587.5) + 1;
    for (let g = 0; g < 4 && startsClamped(k) > d; g++) k--;
    for (let g = 0; g < 4 && startsClamped(k + 1) <= d; g++) k++;
    const s = startsClamped(k), mi = monthInfo(k);
    return { q_day: d - s + 1, q_month_num: mi.num, q_year: mi.year, k, start: iso(s) };
  }
  return { of, startsClamped, startOf, monthInfo, ANCHOR, sunsetUT, elong, localDay, iso, day, TZ, EL_MIN, setLen, clearLen, QLEN, listMonths };
})();

/* ===== اوقات سال‌های آینده: «اوقات فایل سال پایه + اختلاف نجومی دو تاریخ» ===== */
const PT = (function () {
  const R = Math.PI / 180, TZ = 3.5, KEYS = ['sobh', 'toloo', 'zohr', 'asr', 'maghreb'];
  function Hm(lat, dec, alt) { const c = (Math.sin(alt * R) - Math.sin(lat * R) * Math.sin(dec * R)) / (Math.cos(lat * R) * Math.cos(dec * R)); return Math.acos(Math.max(-1, Math.min(1, c))) / R * 4; }
  function model(y, m, d, lat, lon) {
    const s = AS.sun(AS.jdUT(y, m, d, 12 - TZ)), noon = 720 - 4 * lon - s.eot + TZ * 60;
    const aAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat - s.dec) * R))) / R;
    return { sobh: noon - Hm(lat, s.dec, -18), toloo: noon - Hm(lat, s.dec, -0.833), zohr: noon, asr: noon + Hm(lat, s.dec, aAlt), maghreb: noon + Hm(lat, s.dec, -0.833) };
  }
  const to24 = (k, t) => { let [h, m] = String(t).replace(/[۰-۹]/g, x => '۰۱۲۳۴۵۶۷۸۹'.indexOf(x)).split(':').map(Number); if ((k === 'asr' || k === 'maghreb' || k === 'esha') && h < 12) h += 12; return h * 60 + m; };
  const fmt = (k, v) => { v = Math.round(v); let h = Math.floor(v / 60) % 24; const m = ((v % 60) + 60) % 60; if ((k === 'asr' || k === 'maghreb' || k === 'esha') && h >= 12) h -= 12; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };
  const parseIso = s => s.split('-').map(Number);
  /* سری روزهای سال پایه را پاک‌سازی می‌کند: مقدار پرت (غلط تایپی فایل) با مدل + باقی‌ماندهٔ هموار جایگزین می‌شود */
  function cleanBase(flat, lat, lon) {
    const M = flat.map(d => { const [y, m, dd] = parseIso(d.miladi); return model(y, m, dd, lat, lon); });
    const out = flat.map(() => ({})), fixed = [];
    KEYS.forEach(k => {
      const r = flat.map((d, i) => to24(k, d[k]) - M[i][k]);
      flat.forEach((d, i) => {
        const w = r.slice(Math.max(0, i - 7), i + 8).sort((a, b) => a - b), med = w[w.length >> 1], v = to24(k, d[k]);
        if (Math.abs(r[i] - med) > 3) { out[i][k] = M[i][k] + med; fixed.push({ date: d.miladi, key: k, was: d[k] }); } else out[i][k] = v;
      });
    });
    flat.forEach((d, i) => out[i].esha = to24('esha', d.esha) + (out[i].maghreb - to24('maghreb', d.maghreb)));
    return { base: out, fixed };
  }
  /* اوقات روز (target) از روی روز پایه */
  function shift(baseDay, baseCleaned, tIso, lat, lon) {
    const [by, bm, bd] = parseIso(baseDay.miladi), [ty, tm, td] = parseIso(tIso);
    const a = model(by, bm, bd, lat, lon), b = model(ty, tm, td, lat, lon), o = {};
    KEYS.forEach(k => o[k] = fmt(k, baseCleaned[k] + (b[k] - a[k])));
    o.esha = fmt('esha', baseCleaned.esha + (b.maghreb - a.maghreb));
    return o;
  }
  return { model, cleanBase, shift, to24, fmt };
})();


