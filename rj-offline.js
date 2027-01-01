/* رجوع — «اللي نزّلته»: الملفات اللي على الجهاز، مساحتها، وتشغيلها من غير نت */
(function () {
  'use strict';
  var D = document, AC = 'rujou-audio', VC = 'roujou-video';
  var REC = {
    'muhammad-minshawi': 'المنشاوي',
    'abdulrahman-sudais': 'السديس',
    'maher-muaiqly': 'المعيقلي',
    'mahmoud-husary': 'الحصري',
    'mishary-alafasy': 'العفاسي',
    'saud-shuraim': 'الشريم'
  };
  var NAMES = {};

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); }
  function fmt(b) {
    b = b || 0;
    if (!b) return '٠';
    if (b >= 1073741824) return (b / 1073741824).toFixed(1) + ' جيجا';
    if (b >= 1048576) return (b / 1048576).toFixed(b >= 10485760 ? 0 : 1) + ' ميجا';
    return Math.max(1, Math.round(b / 1024)) + ' كيلو';
  }
  function clean(n) {
    return String(n).replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '').replace(/\u0671/g, 'ا').replace(/^سورة\s*/, '').trim();
  }
  function nameOf(n) { return NAMES[n] || ('سورة ' + ar(n)); }

  function loadNames() {
    if (Object.keys(NAMES).length) return Promise.resolve();
    return fetch('/quran-uthmani.json').then(function (r) { return r.json(); }).then(function (d) {
      (d.surahs || []).forEach(function (s) { NAMES[s.n] = clean(s.name); });
    }).catch(function () {});
  }

  function keys(cacheName) {
    if (!window.caches) return Promise.resolve([]);
    return caches.open(cacheName).then(function (c) { return c.keys(); }).then(function (reqs) {
      return Promise.all(reqs.map(function (r) {
        return caches.open(cacheName).then(function (c) { return c.match(r); }).then(function (res) {
          return res ? { url: r.url, size: +(res.headers.get('content-length') || 0) } : null;
        }).catch(function () { return { url: r.url, size: 0 }; });
      }));
    }).catch(function () { return []; });
  }

  function audioRows() {
    return keys(AC).then(function (list) {
      var out = [];
      list.forEach(function (x) {
        var m = /cdn\.mp3quran\.net\/audio\/([^\/]+)\/r1\/(\d{3})\.mp3/.exec(x.url);
        if (!m) return;
        out.push({ kind: 'audio', url: x.url, size: x.size, rec: REC[m[1]] || '', n: +m[2], title: nameOf(+m[2]) });
      });
      out.sort(function (a, b) { return a.n - b.n; });
      return out;
    });
  }
  function videoRows() {
    return keys(VC).then(function (list) {
      return list.map(function (x) {
        var f = decodeURIComponent(x.url.split('/').pop() || 'فيديو');
        return { kind: 'video', url: x.url, size: x.size, title: f.replace(/\.(mp4|webm|m4v)$/i, '') };
      });
    });
  }

  function storage() {
    if (!navigator.storage || !navigator.storage.estimate) return Promise.resolve(null);
    return navigator.storage.estimate().then(function (e) { return { usage: e.usage || 0, quota: e.quota || 0 }; }).catch(function () { return null; });
  }
  function persisted() {
    if (!navigator.storage || !navigator.storage.persisted) return Promise.resolve(false);
    return navigator.storage.persisted().catch(function () { return false; });
  }

  var STATE = { rows: [], st: null, kept: false, busy: false };

  function rowHtml(r) {
    var sub = (r.kind === 'audio' ? (r.rec ? 'تلاوة ' + esc(r.rec) : 'تلاوة') : 'فيديو') + ' · ' + fmt(r.size);
    return '<div class="rjof-row" data-u="' + esc(r.url) + '" style="display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)">' +
      '<div style="flex:1;min-width:0">' +
        '<b style="font-size:14px;display:block;line-height:1.5">' + esc(r.title) + '</b>' +
        '<span class="mut" style="font-size:11.5px">' + sub + '</span>' +
      '</div>' +
      '<button class="chip" data-act="play" style="font-size:12px">شغّل</button>' +
      '<button class="chip" data-act="del" style="font-size:12px">امسح</button>' +
    '</div>';
  }

  function pageHtml() {
    var rows = STATE.rows, total = 0;
    rows.forEach(function (r) { total += r.size; });
    var h = '<div style="margin:2px 0 6px"><button class="chip" onclick="RJLback()" style="font-size:12px">رجوع</button></div>' +
      '<h2 class="hi">اللي نزّلته</h2>' +
      '<div class="mut" style="margin-bottom:4px">الملفات اللي حفظتها على جهازك، بتشتغل من غير نت.</div>';

    var st = STATE.st, rawPct = st && st.quota ? (st.usage / st.quota * 100) : 0, pct = Math.max(0.35, Math.min(100, +rawPct.toFixed(2)));
    h += '<div class="card"><b style="font-size:14px">مساحة الجهاز</b>' +
      '<div class="mut" style="font-size:12.5px;margin-top:4px">' +
        (st ? ('التطبيق واخد ' + fmt(st.usage) + ' من ' + fmt(st.quota) + ' متاحة للموقع') : 'مش عارفين نقيس المساحة على المتصفح ده') +
      '</div>' +
      (st ? ('<div style="height:8px;border-radius:99px;background:var(--line);margin:10px 0 6px;overflow:hidden"><div style="height:100%;width:' + pct + '%;background:var(--navy);border-radius:99px"></div></div>' +
        '<div class="mut" style="font-size:11.5px">' + (rawPct < 1 ? 'أقل من ١٪ من المساحة المتاحة' : ar(Math.round(rawPct)) + '٪ من المساحة المتاحة') + '</div>') : '') +
      '<div class="mut" style="font-size:12px">منهم تلاوات محفوظة: ' + fmt(total) + ' · ' + ar(rows.length) + ' ملف</div>' +
      (STATE.kept ? '<div class="mut" style="font-size:12px;margin-top:6px">المساحة مثبّتة: المتصفح مش هيمسح الملفات دي لوحده.</div>'
        : '<button class="chip" data-act="keep" style="margin-top:10px;font-size:12px">ثبّت المساحة</button>' +
          '<div class="mut" style="font-size:11.5px;margin-top:6px">التثبيت بيمنع المتصفح إنه يمسح اللي نزّلته لما المساحة تقل.</div>') +
    '</div>';

    if (!rows.length) {
      h += '<div class="card"><div class="mut">لسه مفيش حاجة محفوظة. افتح القرآن، اختار سورة، واضغط «حمّل السورة للاستماع بدون نت».</div></div>';
    } else {
      h += '<div class="card"><b style="font-size:14px">التلاوات</b><div id="rjof-list">' +
        rows.map(rowHtml).join('') + '</div>' +
        '<button class="chip" data-act="all" style="margin-top:12px;font-size:12px">امسح كل التلاوات</button></div>';
    }

    h += '<div class="card"><b style="font-size:14px">الفيديوهات</b>' +
      '<div class="mut" style="font-size:12.5px;margin-top:4px">الفيديوهات بتيجي من يوتيوب، فبتتفرّج عليها بإنترنت. اللي بيتحفظ على الجهاز هو التلاوات والدروس المكتوبة والأذكار.</div></div>';
    return h;
  }

  function paint() {
    if (!(window.S && S.sub === 'saved')) return;
    var app = D.getElementById('app');
    if (app) app.innerHTML = pageHtml();
  }

  function refresh() {
    return Promise.all([audioRows(), videoRows(), storage(), persisted()]).then(function (r) {
      STATE.rows = r[0].concat(r[1]);
      STATE.st = r[2];
      STATE.kept = !!r[3];
      paint();
    }).catch(function () {});
  }

  function play(url, btn) {
    var holder = btn.closest('.rjof-row');
    var old = holder.nextElementSibling;
    if (old && old.className === 'rjof-player') old.remove();
    var box = D.createElement('div');
    box.className = 'rjof-player';
    box.style.cssText = 'padding:0 0 10px';
    box.innerHTML = '<audio controls autoplay style="width:100%"></audio>';
    holder.parentNode.insertBefore(box, holder.nextSibling);
    var a = box.querySelector('audio');
    caches.open(AC).then(function (c) { return c.match(url); }).then(function (res) {
      if (!res) throw 0;
      return res.blob();
    }).then(function (b) {
      a.src = URL.createObjectURL(b);
    }).catch(function () {
      box.innerHTML = '<div class="mut" style="font-size:12px">الملف مش موجود في الكاش. نزّله تاني من صفحة السورة.</div>';
    });
  }

  function del(url) {
    var c = /cdn\.mp3quran/.test(url) ? AC : VC;
    return caches.open(c).then(function (k) { return k.delete(url); }).then(function () { return refresh(); });
  }
  function delAll() {
    return caches.open(AC).then(function (c) {
      return c.keys().then(function (ks) {
        return Promise.all(ks.map(function (k) { return c.delete(k); }));
      });
    }).then(function () { return refresh(); });
  }

  D.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!b || !(window.S && S.sub === 'saved')) return;
    var act = b.getAttribute('data-act');
    if (act === 'play') { var r = b.closest('.rjof-row'); if (r) play(r.getAttribute('data-u'), b); }
    else if (act === 'del') { var r2 = b.closest('.rjof-row'); if (r2) del(r2.getAttribute('data-u')); }
    else if (act === 'all') { if (confirm('تمسح كل التلاوات المحفوظة؟')) delAll(); }
    else if (act === 'keep') {
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().then(function (ok) { STATE.kept = !!ok; paint(); });
      }
    }
  }, true);

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var out = R.apply(this, arguments);
      try {
        if (window.S && S.sub === 'saved') {
          if (!STATE.busy) { STATE.busy = true; refresh().then(function () { STATE.busy = false; }); }
          else paint();
        }
      } catch (e) {}
      return out;
    };
  }

  window.RJOgo = function () {
    if (!window.S) return;
    S.tab = 'more'; S.sub = 'saved'; render(); window.scrollTo(0, 0);
    loadNames().then(refresh);
  };

  function entry() {
    var app = D.getElementById('app');
    if (!app || !(window.S && S.tab === 'more') || S.sub) return;
    if (D.getElementById('rjo-saved')) return;
    var host = app.querySelector('button[onclick*="goSub"]') || D.getElementById('rjm-kids');
    if (!host || !host.parentNode) return;
    var b = D.createElement('button');
    b.id = 'rjo-saved'; b.className = host.className;
    b.innerHTML = '<span style="display:grid;place-items:center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg></span>اللي نزّلته';
    b.onclick = function () { window.RJOgo(); };
    host.parentNode.insertBefore(b, host);
  }
  setInterval(function () { try { entry(); } catch (e) {} }, 1200);

  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h !== 'saved' || !window.S) return;
    S.tab = 'more'; S.sub = 'saved'; render();
    loadNames().then(refresh);
  }
  setTimeout(fromHash, 700);
  loadNames();
})();
