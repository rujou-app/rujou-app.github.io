/* رجوع — عامل الخدمة: يخلي التطبيق يفتح من غير إنترنت بعد أول فتح */
var V = 'rujou-v12';
var SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './og-image.jpg', './apple-touch-icon.png'];

function save(cacheName, req, res) {
  try { caches.open(cacheName).then(function (c) { c.put(req, res.clone()); }); } catch (e) {}
}

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(V).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== V && k !== 'rujou-data') return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function slow(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u;
  try { u = new URL(r.url); } catch (err) { return; }

  // الصوت والفيديو مش بيتحفظوا
  if (/\.(mp3|mp4|m4a|webm|ogg)$/i.test(u.pathname)) return;
  if (/youtube|ytimg|googlevideo|mp3quran|gstatic\/.*video/i.test(u.hostname)) return;

  if (u.origin === location.origin && /dash-[0-9a-f]+\.html$/.test(u.pathname)) return;

  if (u.origin === location.origin) {
    var accept = r.headers.get('accept') || '';
    var isNav = r.mode === 'navigate' || accept.indexOf('text/html') >= 0;

    if (isNav) {
      e.respondWith(
        Promise.race([fetch(r), slow(3500).then(function () { throw new Error('slow'); })])
          .then(function (res) {
            if (res && res.ok) save(V, './index.html', res);
            return res;
          })
          .catch(function () {
            return caches.match('./index.html').then(function (m) {
              return m || caches.match('./') || caches.match(r);
            });
          })
      );
      return;
    }

    e.respondWith(
      caches.match(r).then(function (m) {
        var net = fetch(r).then(function (res) {
          if (res && res.ok) save(V, r, res);
          return res;
        }).catch(function () { return m; });
        return m || net;
      })
    );
    return;
  }

  // ملفات الخطوط: ثابتة، بنجيبها من الكاش الأول
  if (/fonts\.gstatic\.com$/.test(u.hostname)) {
    e.respondWith(
      caches.match(r).then(function (m) {
        return m || fetch(r).then(function (res) {
          if (res && (res.ok || res.type === 'opaque')) save('rujou-data', r, res);
          return res;
        });
      })
    );
    return;
  }

  // بيانات القرآن والمواقيت: من الشبكة لو موجودة، وإلا آخر نسخة محفوظة
  if (/alquran\.cloud|aladhan\.com|fonts\.googleapis\.com|quran\.api|api\.quran/.test(u.hostname)) {
    e.respondWith(
      fetch(r).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) save('rujou-data', r, res);
        return res;
      }).catch(function () { return caches.match(r); })
    );
  }
});
