
/* کش و محدودیت نرخ برای جست‌وجوی نام موقعیت (سرویس عمومی OSM؛ حدود یک درخواست در ثانیه) */
window.owqatCachedFetch = (function () {
  var KEY = 'owqatGeoCache', mem = {}, last = 0, chain = Promise.resolve();
  try { mem = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { mem = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  return function (url, opts) {
    var key = String(url).replace(/[?&]lat=([^&]+)&lon=([^&]+)/, function (m, a, b) {
      return '|' + (+a).toFixed(3) + ',' + (+b).toFixed(3);
    });
    if (mem[key]) return Promise.resolve({ json: function () { return Promise.resolve(mem[key]); } });
    var job = chain.then(function () {
      var wait = Math.max(0, last + 1100 - Date.now());
      return new Promise(function (r) { setTimeout(r, wait); });
    }).then(function () {
      last = Date.now();
      return fetch(url, opts);
    }).then(function (r) {
      return r.clone().json().then(function (j) { if (j && j.address) { mem[key] = j; save(); } return r; }, function () { return r; });
    });
    chain = job.catch(function () {});
    return job;
  };
})();
