/* رجوع — الإشعارات: تذكير الصلاة والوِرد والجمعة، وإشعارات شغالة على أندرويد
   ملف مستقل: مش بيلمس كود التطبيق الأصلي. */
(function () {
  'use strict';
  var D = document;
  var KEY = 'rj_rem';

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  }
  function rem() {
    var raw = null;
    try { raw = JSON.parse(ls(KEY) || 'null'); } catch (e) {}
    var o = { fri: true, wird: true };
    if (raw) { if (raw.fri !== undefined) o.fri = !!raw.fri; if (raw.wird !== undefined) o.wird = !!raw.wird; }
    return o;
  }
  function saveRem(o) { ls(KEY, JSON.stringify(o)); }

  function perm() { try { return ('Notification' in window) ? Notification.permission : 'unsupported'; } catch (e) { return 'unsupported'; } }
  function swReady(cb) {
    try {
      if (!navigator.serviceWorker) return cb(null);
      navigator.serviceWorker.ready.then(function (r) { cb(r); }).catch(function () { cb(null); });
    } catch (e) { cb(null); }
  }
  function push(title, body, tag) {
    var opts = { body: body, icon: 'icon-192.png', badge: 'icon-192.png', tag: tag || 'rujou', renotify: true, data: { url: './' } };
    swReady(function (reg) {
      if (reg && reg.showNotification) { try { reg.showNotification(title, opts); return; } catch (e) {} }
      try { var n = new Notification(title, opts); n.onclick = function () { try { window.focus(); } catch (e) {} }; } catch (e) {}
    });
  }

  /* أندرويد مش بيسمح بـ new Notification من الصفحة، لازم عن طريق الـ Service Worker.
     التطبيق الأصلي بيستخدم new Notification، فبنحوّله للطريقة الصح. */
  try {
    var NN = window.Notification;
    if (NN && navigator.serviceWorker) {
      var RJN = function (title, opts) {
        opts = opts || {};
        var o = {
          body: opts.body || '', icon: opts.icon || 'icon-192.png', badge: opts.badge || 'icon-192.png',
          tag: opts.tag || 'rujou', renotify: !!opts.renotify, data: { url: './' }
        };
        swReady(function (reg) {
          if (reg && reg.showNotification) { try { reg.showNotification(title, o); return; } catch (e) {} }
          try { new NN(title, o); } catch (e) {}
        });
      };
      try { Object.defineProperty(RJN, 'permission', { get: function () { return NN.permission; } }); } catch (e) { RJN.permission = NN.permission; }
      RJN.requestPermission = function (cb) {
        try { return NN.requestPermission(cb); } catch (e) { if (cb) cb('denied'); }
      };
      RJN.maxActions = NN.maxActions;
      window.Notification = RJN;
    }
  } catch (e) {}

  /* ---------- التذكيرات ---------- */
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function fired(k) { return ls('rj_fired_' + k) === dayKey(); }
  function markFired(k) { ls('rj_fired_' + k, dayKey()); }

  function wirdDone() {
    try {
      var s = (typeof window.st === 'function') ? window.st() : null;
      if (!s || !s.wird) return false;
      var w = s.wird, t = dayKey();
      if (w.days && w.days[t]) return true;
      if (w[t]) return true;
      if (w.last === t) return true;
      if (w.d && w.d === t) return true;
      return false;
    } catch (e) { return false; }
  }

  function tick() {
    if (perm() !== 'granted') return;
    var r = rem(), now = new Date(), h = now.getHours();
    if (r.fri && now.getDay() === 5 && h >= 8 && !fired('fri')) {
      markFired('fri');
      push('النهارده جمعة', 'متنساش صلاة الجمعة، واقرأ سورة الكهف. ربنا يتقبل 🤍', 'fri');
    }
    if (r.wird && h >= 19 && !fired('wird') && !wirdDone()) {
      markFired('wird');
      push('وِرد اليوم مستنيك', 'لسه ما قرأتش وِرد النهارده. دقيقتين وتبقى خلصت.', 'wird');
    }
  }

  /* ---------- كارت في الإعدادات ---------- */
  function stateText() {
    var p = perm();
    if (p === 'granted') return '<span style="color:var(--ok);font-weight:700">الإشعارات مفعّلة</span> · هتوصلك على الصلاة والوِرد والجمعة';
    if (p === 'denied') return '<span style="color:var(--gold);font-weight:700">الإشعارات مقفولة من المتصفح</span> · افتحها من إعدادات الموقع في كروم';
    if (p === 'unsupported') return '<span style="color:var(--gold);font-weight:700">المتصفح ده مش بيدعم الإشعارات</span>';
    return '<span style="color:var(--gold);font-weight:700">الإشعارات لسه ما اتفعّلتش</span> · دوس «فعّل الإشعارات»';
  }

  function card() {
    var r = rem(), p = perm();
    var h = '<div class="card" id="rjrem-card"><div class="label">الإشعارات والتذكيرات</div>' +
      '<div class="mut" id="rjrem-state">' + stateText() + '</div>' +
      '<div class="srow"><div><div class="t">تذكير الجمعة</div><div class="d">كل جمعة الصبح</div></div>' +
        '<button class="sw ' + (r.fri ? 'on' : '') + '" data-rjrem="fri" aria-label="تذكير الجمعة"><i></i></button></div>' +
      '<div class="srow"><div><div class="t">تذكير الوِرد اليومي</div><div class="d">كل يوم الساعة ٧ بالليل لو ما قرأتش</div></div>' +
        '<button class="sw ' + (r.wird ? 'on' : '') + '" data-rjrem="wird" aria-label="تذكير الوِرد"><i></i></button></div>' +
      (p === 'granted' ? '' : '<button class="btn ghost" data-rjrem="ask" style="margin-top:12px">فعّل الإشعارات</button>') +
      '<button class="btn ghost" data-rjrem="test" style="margin-top:8px">جرّب إشعار</button>' +
      '<div class="note">التنبيهات بتوصل والتطبيق مفتوح أو في الخلفية. لو قفلتيه خالص، المتصفح بيوقف الموقع؛ سيبيه في الخلفية عشان يوصلك.</div>' +
      '</div>';
    return h;
  }

  function paint() {
    if (!(window.S && S.tab === 'more' && S.sub === 'set')) return;
    var app = D.getElementById('app');
    if (!app || D.getElementById('rjrem-card')) return;
    var first = app.querySelector('.card');
    if (!first || !first.parentNode) return;
    var w = D.createElement('div');
    w.innerHTML = card();
    first.parentNode.insertBefore(w.firstChild, first);
  }

  D.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var b = t.closest('[data-rjrem]');
    if (!b) return;
    var k = b.getAttribute('data-rjrem');
    ev.preventDefault();
    if (k === 'fri' || k === 'wird') {
      var r = rem();
      r[k] = !r[k];
      saveRem(r);
      b.className = 'sw ' + (r[k] ? 'on' : '');
      return;
    }
    if (k === 'ask') {
      try {
        var res = Notification.requestPermission(function () { refresh(); });
        if (res && res.then) res.then(function () { refresh(); }).catch(function () {});
      } catch (e) {}
      return;
    }
    if (k === 'test') {
      push('رجوع', 'الإشعارات شغالة يا هيام 🤍', 'rj-test');
      try { if (window.toast) toast('بعتنالك إشعار تجربة'); } catch (e) {}
      return;
    }
  }, true);

  function refresh() {
    var s = D.getElementById('rjrem-state');
    if (s) s.innerHTML = stateText();
    if (window.S && S.tab === 'more' && S.sub === 'set' && typeof window.render === 'function') {
      var c = D.getElementById('rjrem-card');
      if (c) c.parentNode.removeChild(c);
      paint();
    }
  }

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var out = R.apply(this, arguments);
      try { var old = D.getElementById('rjrem-card'); if (old) old.parentNode.removeChild(old); paint(); } catch (e) {}
      return out;
    };
  }

  window.RJremTick = function () { try { tick(); } catch (e) {} };
  window.RJremTest = function () { push('رجوع', 'الإشعارات شغالة يا هيام 🤍', 'rj-test'); };
  window.RJremAsk = function () { try { Notification.requestPermission(); } catch (e) {} };

  setInterval(tick, 60000);
  setTimeout(tick, 4000);
  setTimeout(function () { try { paint(); } catch (e) {} }, 900);
})();
