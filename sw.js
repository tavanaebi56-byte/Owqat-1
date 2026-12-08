/* sw.js — کش آفلاین «اوقات شرعی» (v6.0.3)
   - پوستهٔ اصلی و داده‌های پایه در نصب ذخیره می‌شوند.
   - index.html: اول شبکه با مهلت کوتاه؛ اگر کند بود یا نبود، از کش.
   - فایل‌های ثابت هم‌مبدأ (فونت، آیکون، JS، CSS): شبکه با مهلت، و در نبودِ شبکه از کش.
   - کتابخانه‌های CDN (خروجی PDF/اکسل): بار اول از شبکه و سپس همیشه از کش، تا خروجی آفلاین هم کار کند. */
const CACHE = 'owqat-v6.1.2-ui18';
const LIB_CACHE = 'owqat-libs-v1';
const NET_TIMEOUT_MS = 3000;
const CORE = [
  './js/features-6018.js', './js/nav-6019.js',
  './', './index.html', './manifest.webmanifest',
  './native-bridge.js', './icons/icon-192.png', './icons/icon-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png', './fonts/UthmanTN1_Ver10.woff2',
  './fonts/UthmanTaha.ttf', './fonts/B-Nazanin.ttf', './fonts/B-Titr-Bold.ttf',
  './fonts/vazirmatn/vazirmatn.css', './fonts/vazirmatn/Vazirmatn-FD-Light.woff2', './fonts/vazirmatn/Vazirmatn-FD-Regular.woff2',
  './fonts/vazirmatn/Vazirmatn-FD-Medium.woff2', './fonts/vazirmatn/Vazirmatn-FD-SemiBold.woff2', './fonts/vazirmatn/Vazirmatn-FD-Bold.woff2',
  './fonts/vazirmatn/Vazirmatn-FD-ExtraBold.woff2', './fonts/vazirmatn/Vazirmatn-FD-Black.woff2', './quran/meta.js',
  './quran/cards.js', './quran/adhkar.js', './quran/pages.js',
  './quran/s001.js', './css/app.css', './js/inline-01.js',
  './js/inline-02.js', './js/inline-03.js', './js/inline-04.js',
  './js/inline-05.js', './js/inline-06.js', './js/inline-07.js',
  './js/inline-08.js', './js/inline-09.js', './js/inline-10.js',
  './js/inline-11.js', './js/inline-12.js', './js/inline-13.js',
  './js/inline-14.js', './js/inline-15.js', './js/inline-16.js',
  './js/inline-17.js', './js/inline-18.js', './js/inline-19.js',
  './js/inline-20.js', './js/inline-21.js', './js/inline-22.js',
  './js/inline-23.js', './js/inline-24.js', './js/inline-25.js',
  './js/inline-26.js', './js/inline-27.js', './js/inline-28.js',
  './js/inline-29.js', './js/inline-30.js', './js/inline-31.js',
  './js/inline-32.js', './js/inline-33.js', './js/inline-34.js',
  './js/inline-35.js', './js/inline-36.js', './js/inline-37.js',
  './js/inline-38.js', './js/inline-39.js', './js/inline-40.js',
];
const LIB_HOSTS = ['cdnjs.cloudflare.com'];

self.addEventListener('install', event => {
  event.waitUntil(
    // هر فایل جدا ذخیره می‌شود؛ یک فایل گم‌شده نصب کل سرویس را خراب نمی‌کند
    caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('owqat-') && k !== CACHE && k !== LIB_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
  });
}

function putIfCacheable(cacheName, req, res) {
  if (res && (res.ok || res.type === 'opaque')) {
    const copy = res.clone();
    caches.open(cacheName).then(c => c.put(req, copy)).catch(() => {});
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // کتابخانه‌های خروجی: کش‌محور
  if (url.origin !== self.location.origin) {
    if (!LIB_HOSTS.includes(url.hostname)) return;   // فونت و بقیه: بدون مداخله
    event.respondWith(
      caches.open(LIB_CACHE).then(c => c.match(req).then(hit => {
        if (hit) return hit;
        return fetch(req).then(res => { putIfCacheable(LIB_CACHE, req, res); return res; });
      }))
    );
    return;
  }

  // صفحهٔ اصلی و ناوبری: شبکه با مهلت، سپس کش
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname === '/') {
    event.respondWith(
      withTimeout(fetch(req), NET_TIMEOUT_MS)
        .then(res => { putIfCacheable(CACHE, req, res); return res; })
        .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  // بقیهٔ فایل‌های هم‌مبدأ (JS/CSS/فونت): اول شبکه با مهلت، سپس کش.
  // اگر کش اول بود، پس از هر به‌روزرسانی برنامه نسخهٔ قدیمی (JS و CSS ناهمخوان) تا ورود مجدد نشان داده می‌شد.
  event.respondWith(
    withTimeout(fetch(req), NET_TIMEOUT_MS)
      .then(res => { putIfCacheable(CACHE, req, res); return res; })
      .catch(() => caches.match(req).then(hit => hit || Response.error()))
  );
});
