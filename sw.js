/* رجوع — عامل الخدمة: يخلي التطبيق يفتح من غير إنترنت بعد أول فتح */
var V = 'roujou-v79';
var AUDIO = 'rujou-audio';
var QDATA = './quran-uthmani.json';
var SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './og-image.jpg', './apple-touch-icon.png', './quran-uthmani.json', './amiri-quran.woff2', './rj-qsearch.js', './rj-notif.js', './rj-videos.js', './rj-salah.js', './rj-tree.js', './rj-lib-data.js', './rj-library.js', './rj-stories.js', './rj-more.js', './rj-kids-edu.js', './rj-offline.js', './rj-badges.js', './rj-sections.js', './rj-city.js', './rj-fix.js', './rj-reminders.js', './rj-vplayer.js'];

function save(cacheName, req, res) {
  try { caches.open(cacheName).then(function (c) { c.put(req, res.clone()); }); } catch (e) {}
}

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(V).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () {
      return caches.open(AUDIO).then(function (a) {
        return Promise.all(['./1-a1.mp3', './2-a2.mp3', './3-a3.mp3'].map(function (u) {
          return a.match(u).then(function (m) { return m || a.add(new Request(u, { cache: 'reload' })).catch(function () {}); });
        }));
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== V && k !== 'roujou-data' && k !== AUDIO && k !== 'roujou-img') return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});


// نص القرآن (عثماني، من مشروع تنزيل) محفوظ جوه التطبيق
var qPromise = null;
function qData() {
  if (!qPromise) {
    qPromise = caches.match(QDATA).then(function (m) {
      return m || fetch(QDATA).then(function (res) { if (res && res.ok) save(V, QDATA, res); return res; });
    }).then(function (res) { return res.json(); }).catch(function (err) { qPromise = null; throw err; });
  }
  return qPromise;
}
function jres(obj) {
  return new Response(JSON.stringify(obj), { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
function quranApi(u) {
  var m = u.pathname.match(/^\/v1\/surah(?:\/(\d+)\/quran-uthmani)?\/?$/);
  if (!m) return null;
  return qData().then(function (d) {
    if (!m[1]) {
      return jres({ code: 200, status: 'OK', data: d.surahs.map(function (s) {
        return { number: s.n, name: s.name, englishName: s.en, englishNameTranslation: s.tr, numberOfAyahs: s.a.length, revelationType: s.type };
      }) });
    }
    var n = +m[1], base = 0, s = null;
    for (var i = 0; i < d.surahs.length; i++) {
      if (d.surahs[i].n === n) { s = d.surahs[i]; break; }
      base += d.surahs[i].a.length;
    }
    if (!s) throw new Error('nosurah');
    return jres({ code: 200, status: 'OK', data: {
      number: s.n, name: s.name, englishName: s.en, englishNameTranslation: s.tr, revelationType: s.type, numberOfAyahs: s.a.length,
      ayahs: s.a.map(function (t, k) { return { number: base + k + 1, text: t, numberInSurah: k + 1 }; })
    } });
  });
}

// تلاوة مشاري العفاسي المحمّلة: بنخدمها من الكاش (مع دعم التقديم والتأخير)
var AUDIO_RE = /^\/audio\/[a-z0-9\-]+\/r1\/\d{3}\.mp3$/;
function audioFromCache(r, u) {
  return caches.open(AUDIO).then(function (c) {
    return c.match(u.href).then(function (m) {
      if (!m) return fetch(r);
      var range = r.headers.get('range');
      return m.blob().then(function (b) {
        var size = b.size;
        var h = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes' };
        if (!range) { h['Content-Length'] = size; return new Response(b, { status: 200, headers: h }); }
        var mm = /bytes=(\d*)-(\d*)/.exec(range);
        var start = mm && mm[1] ? +mm[1] : 0;
        var end = mm && mm[2] ? Math.min(+mm[2], size - 1) : size - 1;
        if (start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
        h['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
        h['Content-Length'] = end - start + 1;
        return new Response(b.slice(start, end + 1), { status: 206, headers: h });
      });
    });
  });
}

function slow(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u;
  try { u = new URL(r.url); } catch (err) { return; }

  // المواقع الفرعية على نفس النطاق (/sanad/، /courses/، /harfa/، /athar/) مالهاش علاقة بعامل الخدمة ده — نسيها للشبكة
  if (u.origin === location.origin && /^\/(sanad|courses|harfa|athar)\//.test(u.pathname)) return;

  if (u.hostname === 'cdn.mp3quran.net' && AUDIO_RE.test(u.pathname)) {
    e.respondWith(audioFromCache(r, u));
    return;
  }
  if (u.hostname === 'i.ytimg.com') {
    e.respondWith(caches.open('roujou-img').then(function (c) {
      return c.match(r).then(function (m) {
        if (m) return m;
        return fetch(r).then(function (res) { if (res && res.ok) c.put(r, res.clone()); return res; });
      });
    }));
    return;
  }
  if (u.hostname === 'api.alquran.cloud') {
    var qp = quranApi(u);
    if (qp) {
      e.respondWith(qp.catch(function () { return fetch(r); }));
      return;
    }
  }

  // صوت الأذان: من الكاش الأول (يشتغل من غير نت)
  if (u.origin === location.origin && (u.pathname.indexOf('/audio/adhan/') === 0 || /^\/a[123]\.mp3$/.test(u.pathname))) {
    // أي مسار قديم لملفات الأذان بيتحوّل لملف في الجذر
    var am = u.pathname.match(/\/a([123])\.mp3$/);
    var target = am ? new URL('/' + am[1] + '-a' + am[1] + '.mp3', u.origin).href : u.href;
    var areq = new Request(target, { mode: 'same-origin' });
    e.respondWith(caches.open(AUDIO).then(function (c) {
      return c.match(areq).then(function (m) {
        if (m) return m;
        return fetch(areq).then(function (res) { if (res && res.ok) save(AUDIO, areq, res); return res; });
      });
    }));
    return;
  }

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
            if (res && res.ok && (u.pathname === '/' || u.pathname === '/index.html')) save(V, './index.html', res);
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
      Promise.race([fetch(r), slow(2500).then(function () { throw new Error('slow'); })]).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) save('roujou-data', r, res);
        return res;
      }).catch(function () { return caches.match(r); })
    );
  }
});



/* الضغط على الإشعار يفتح التطبيق */
self.addEventListener('notificationclick', function (e) {
  try { e.notification.close(); } catch (err) {}
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if ('focus' in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});

/* ---------- Web Push: إشعار وقت الصلاة ---------- */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  var title = d.title || 'رجوع — وقت الصلاة';
  var body = d.body || 'حان الآن وقت الصلاة.';
  e.waitUntil(self.registration.showNotification(title, {
    body: body, icon: './icon-192.png', badge: './icon-192.png',
    tag: d.tag || 'rj-prayer', renotify: true, dir: 'rtl', lang: 'ar',
    data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (list[i].url.indexOf(location.origin) === 0) return list[i].focus(); }
    return clients.openWindow(url);
  }));
});
