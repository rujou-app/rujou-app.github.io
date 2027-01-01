/* رجوع — «المزيد» منظمة في أقسام واضحة: عبادة، قصص، فيديوهات، تعلّم، أنا، التطبيق */
(function () {
  'use strict';
  var D = document;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var I = {
    daily: '<path d="M4 5.5h7v14H4z"/><path d="M13 5.5h7v14h-7z"/>',
    tree: '<path d="M12 21V9"/><path d="M12 12C9 12 7 10 7 7c3 0 5 2 5 5Z"/><path d="M12 10c0-3 2-5 5-5 0 3-2 5-5 5Z"/><path d="M8 21h8"/>',
    names: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/>',
    taj: '<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/>',
    bell: '<path d="M12 4a5 5 0 0 0-5 5v4l-2 3h14l-2-3V9a5 5 0 0 0-5-5Z"/><path d="M10 19h4"/>',
    qasas: '<path d="M12 6.6C10 5.1 7.6 4.5 5 4.5v13c2.6 0 5 .6 7 2.1 2-1.5 4.4-2.1 7-2.1v-13c-2.6 0-5 .6-7 2.1Z"/>',
    surah: '<path d="M6 4.5h11a1.5 1.5 0 0 1 1.5 1.5v14H7.5A1.5 1.5 0 0 1 6 18.5z"/><path d="M6 16.5h12.5"/><path d="M10 8h5M10 11h5"/>',
    stories: '<path d="M4 6h16v12H4z"/><path d="M8 10h8M8 14h5"/>',
    anbiya: '<path d="M12 3l2.5 5 5.5.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.5-.8z"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.2v5.6l4.6-2.8z"/>',
    mic: '<rect x="9" y="4" width="6" height="10" rx="3"/><path d="M6 12a6 6 0 0 0 12 0"/><path d="M12 18v3"/>',
    film: '<path d="M4 5h16v14H4z"/><path d="M8 5v14M16 5v14M4 9h4M16 9h4M4 15h4M16 15h4"/>',
    women: '<circle cx="12" cy="9" r="4"/><path d="M12 13v7M9 17h6"/>',
    sira: '<path d="M5 4.5h14v15H5z"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>',
    kids: '<circle cx="12" cy="8" r="3.4"/><path d="M6 20c1.2-3.6 3.4-5.4 6-5.4s4.8 1.8 6 5.4"/>',
    badge: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5L8 21l4-2 4 2-1-7.5"/>',
    heart: '<path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z"/>',
    journal: '<path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    sadaqa: '<path d="M4 12h16"/><path d="M12 4v16"/><circle cx="12" cy="12" r="8"/>',
    chal: '<path d="M5 4h14v16l-7-4-7 4z"/>',
    down: '<path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
    share: '<path d="M12 16V4"/><path d="M8 8l4-4 4 4"/><path d="M5 14v5h14v-5"/>'
  };
  function icon(k) {
    return '<span style="flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:#f3e7d4;color:var(--navy)">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[k] || '') + '</svg></span>';
  }
  var CHEV = '<span style="flex:none;color:var(--mut)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg></span>';

  /* كل صف: أيقونة + اسم + سهم، وبيفتح الصفحة اللي هو بيشاور عليها */
  var SECTIONS = [
    { t: 'العبادة اليومية', rows: [
      { k: 'daily', n: 'وِرد اليوم', f: function () { window.RJMgo('daily'); } },
      { k: 'tree', n: 'شجرة الصلاة', f: function () { S.tab = 'more'; S.sub = 'rjlog'; render(); window.scrollTo(0, 0); } },
      { k: 'names', n: 'أسماء الله', f: function () { S.tab = 'more'; S.sub = 'names'; render(); window.scrollTo(0, 0); } },
      { k: 'taj', n: 'التجويد', f: function () { S.tab = 'more'; S.sub = 'taj'; render(); window.scrollTo(0, 0); } },
      { k: 'bell', n: 'تذكير', f: function () { S.tab = 'more'; S.sub = 'rem'; render(); window.scrollTo(0, 0); } }
    ]},
    { t: 'القصص', rows: [
      { k: 'stories', n: 'القصص المؤثرة', f: function () { S.tab = 'more'; S.sub = 'stories'; render(); window.scrollTo(0, 0); } },
      { k: 'surah', n: 'قصة السورة', f: function () { window.RJLgo('surah'); } },
      { k: 'anbiya', n: 'قصص الأنبياء', f: function () { window.goSub ? goSub('ps') : null; } }
    ]},
    { t: 'الفيديوهات', rows: [
      { k: 'play', n: 'خطب الجمعة', f: function () { window.RJLgo('khutab'); } },
      { k: 'mic', n: 'بودكاست', f: function () { window.RJLgo('podcast'); } },
      { k: 'qasas', n: 'قصص القرآن', f: function () { window.RJLgo('qasas'); } },
      { k: 'film', n: 'كل الفيديوهات', f: function () { S.tab = 'more'; S.sub = 'videos'; render(); window.scrollTo(0, 0); } }
    ]},
    { t: 'التعلّم', rows: [
      { k: 'women', n: 'أحكام النساء', f: function () { window.RJMgo('women'); } },
      { k: 'sira', n: 'سيرة النبي ﷺ', f: function () { window.RJMgo('sira'); } },
      { k: 'kids', n: 'قسم الأطفال', f: function () { window.RJMgo('kids'); } }
    ]},
    { t: 'أنا', rows: [
      { k: 'badge', n: 'إنجازاتي', f: function () { S.tab = 'more'; S.sub = 'badges'; render(); window.scrollTo(0, 0); } },
      { k: 'heart', n: 'قلبي', f: function () { S.tab = 'more'; S.sub = 'heart'; render(); window.scrollTo(0, 0); } },
      { k: 'journal', n: 'يوميات الشكر', f: function () { S.tab = 'more'; S.sub = 'journal'; render(); window.scrollTo(0, 0); } },
      { k: 'chal', n: 'تحدي ٣٠ يوم', f: function () { window.goSub ? goSub('ch') : null; } },
      { k: 'sadaqa', n: 'سجل الصدقة', f: function () { window.goSub ? goSub('sd') : null; } },
      { k: 'heart', n: 'المفضلة', f: function () { S.tab = 'more'; S.sub = 'fav'; render(); window.scrollTo(0, 0); } },
      { k: 'down', n: 'اللي نزّلته', f: function () { window.RJOgo ? RJOgo() : null; } }
    ]},
  ];

  function share() {
    var url = 'https://rujou.web.app';
    var txt = 'رجوع — تطبيق يرجّعك لربنا بهدوء: قرآن وأذكار وصلوات وقصص.\n' + url;
    try {
      if (navigator.share) { navigator.share({ title: 'رجوع', text: txt, url: url }); return; }
    } catch (e) {}
    try {
      navigator.clipboard.writeText(txt);
      alert('اتنسخ اللينك. ابعته لأي حد تحبه.');
    } catch (e) { alert(url); }
  }

  function row(r, last) {
    return '<button data-mrow="' + esc(r.n) + '" style="display:flex;align-items:center;gap:11px;width:100%;padding:12px 0;background:none;border:0;' + (last ? '' : 'border-bottom:1px solid var(--line);') + 'font:inherit;color:var(--ink);text-align:right;cursor:pointer">' +
      icon(r.k) +
      '<span style="flex:1;font-size:14px;font-weight:700">' + esc(r.n) + '</span>' + CHEV +
    '</button>';
  }

  var SECICON = {
    'العبادة اليومية': '<path d="M15.6 4.2a7.6 7.6 0 1 0 3.9 13.9 6.1 6.1 0 0 1-3.9-13.9Z"/><path d="M18.6 4.6l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z"/>',
    'القصص': '<path d="M12 6.6C10 5.1 7.6 4.5 5 4.5v13c2.6 0 5 .6 7 2.1 2-1.5 4.4-2.1 7-2.1v-13c-2.6 0-5 .6-7 2.1Z"/><path d="M12 6.6v13"/>',
    'الفيديوهات': '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.2v5.6l4.6-2.8z"/>',
    'التعلّم': '<path d="M3.5 9.2L12 5.4l8.5 3.8L12 13z"/><path d="M7 11.4V16c0 1.5 2.2 2.6 5 2.6s5-1.1 5-2.6v-4.6"/>',
    'أنا': '<circle cx="12" cy="8.6" r="3.6"/><path d="M5.5 20c1.2-3.7 3.6-5.6 6.5-5.6s5.3 1.9 6.5 5.6"/>',
    'التطبيق': '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>'
  };
  function secIcon(t) {
    return '<span style="flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:#f3e7d4;color:var(--navy)"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SECICON[t] || '') + '</svg></span>';
  }

  var GEARSVG = '<svg viewBox="0 0 24 24" class="ri" aria-hidden="true" focusable="false" style="vertical-align:-3px"><circle class="a2" cx="12" cy="12" r="7.2"></circle><circle cx="12" cy="12" r="7.2"></circle><circle cx="12" cy="12" r="3.1"></circle><path d="M12 3.2v1.6M12 19.2v1.6M3.2 12h1.6M19.2 12h1.6M5.8 5.8l1.1 1.1M17.1 17.1l1.1 1.1M18.2 5.8l-1.1 1.1M6.9 17.1l-1.1 1.1"></path></svg>';

  function topIconBtn(attr, path, label) {
    return '<button ' + attr + ' aria-label="' + label + '" title="' + label + '" style="width:44px;height:44px;border-radius:14px;border:1px solid var(--line);background:#fff;color:var(--navy);display:grid;place-items:center;cursor:pointer;box-shadow:0 1px 2px rgba(27,42,74,.04)">' +
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg></button>';
  }

  function topBar() {
    return '<div style="display:flex;gap:10px;justify-content:flex-end;margin:0 0 10px">' +
      topIconBtn('data-mshare="1"', I.share, 'شارك التطبيق') +
      topIconBtn('data-mset="1"', '<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 8.9 19a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 5 8.9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>', 'الإعدادات') +
      '</div>';
  }

  function foot() {
    return '<div class="foot">رجوع<br>تطبيق وِرد يومي وقصص وتحدّي لطيف يقرّبك من ربنا<br>للأحكام والفتاوى راجع أهل العلم الثقات' +
      '<a class="dev nuya-entry" href="javascript:void(0)" data-mnuya="1">عن التطبيق ونويا</a></div>';
  }

  function page() {
    var h = topBar() +
      '<h2 class="hi" style="margin:2px 0 4px">المزيد</h2>' +
      '<div class="mut" style="margin:0 0 14px">اختار قسم يفتحلك اللي جواه.</div>' +
      '<div class="feel" style="grid-template-columns:1fr;gap:10px">';
    SECTIONS.forEach(function (s, i) {
      h += '<button data-msec="' + i + '" style="display:flex;align-items:center;gap:12px;width:100%;min-height:66px;padding:11px 14px;text-align:right">' +
        secIcon(s.t) + '<span style="flex:1;font-size:15px;font-weight:800;color:var(--ink)">' + esc(s.t) + '</span>' + CHEV + '</button>';
    });
    return h + '</div>' + foot();
  }

  function secPage() {
    var i = (window.S && typeof S.sec === 'number') ? S.sec : 0;
    var s = SECTIONS[i] || SECTIONS[0];
    var h = '<div style="margin:2px 0 6px"><button class="chip" data-mback="1" style="font-size:12px">رجوع</button></div>' +
      '<h2 class="hi">' + esc(s.t) + '</h2>' +
      '<div class="card" style="padding:2px 14px;margin-top:10px">' +
      s.rows.map(function (r, j) { return row(r, j === s.rows.length - 1); }).join('') +
      '</div>';
    return h;
  }

  var MAP = {};
  SECTIONS.forEach(function (s) { s.rows.forEach(function (r) { MAP[r.n] = r.f; }); });

  /* فتح قسم من «المزيد» بالاسم — بتستخدمه روابط صفحات الهبوط (?tab=more&sub=...) */
  function _norm(x) {
    return String(x).replace(/[\u0625\u0623\u0622\u0627]/g, 'ا').replace(/\u0629/g, 'ه')
      .replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, '').replace(/ال/g, '').trim();
  }
  window.RJSgoto = function (label) {
    var want = _norm(label), k;
    if (MAP[label]) { MAP[label](); return true; }
    for (k in MAP) { if (_norm(k) === want) { MAP[k](); return true; } }
    for (k in MAP) { var nk = _norm(k); if (nk.indexOf(want) >= 0 || want.indexOf(nk) >= 0) { MAP[k](); return true; } }
    return false;
  };

  D.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var back = t.closest('[data-mback]');
    if (back) { S.sub = null; render(); window.scrollTo(0, 0); return; }
    if (t.closest('[data-mshare]')) { ev.preventDefault(); share(); return; }
    if (t.closest('[data-mset]')) { ev.preventDefault(); try { if (window.goSet) goSet(); } catch (e) {} return; }
    if (t.closest('[data-mnuya]')) { ev.preventDefault(); try { if (window.openNuya) openNuya(); } catch (e) {} return; }
    var sec = t.closest('[data-msec]');
    if (sec && window.S) {
      ev.preventDefault();
      S.tab = 'more'; S.sub = 'rjsec'; S.sec = +sec.getAttribute('data-msec');
      render(); window.scrollTo(0, 0);
      return;
    }
    var b = t.closest('[data-mrow]');
    if (!b) return;
    var n = b.getAttribute('data-mrow');
    var f = MAP[n];
    if (!f) return;
    ev.preventDefault();
    try { f(); } catch (e) {}
  }, true);

  try {
    var st = D.createElement('style');
    st.textContent = '#rjsec-wrap .feel button,#rjsec-wrap .hi,#rjsec-wrap .top{animation:none!important}#rjsec-wrap{min-height:60vh}';
    (D.head || D.documentElement).appendChild(st);
  } catch (e) {}

  function mount(html, kind, val) {
    var app = D.getElementById('app');
    if (!app) return;
    var old = D.getElementById('rjsec-wrap');
    if (old) old.parentNode.removeChild(old);
    var top = app.querySelector('.top');
    if (top) {
      var n = top.nextElementSibling;
      while (n) { var nx = n.nextElementSibling; n.parentNode.removeChild(n); n = nx; }
    } else {
      app.innerHTML = '';
    }
    var w = D.createElement('div');
    w.id = 'rjsec-wrap';
    w.innerHTML = html;
    app.appendChild(w);
    app.setAttribute(kind, val);
    app.removeAttribute(kind === 'data-rjmore' ? 'data-rjsec' : 'data-rjmore');
  }

  function paint() {
    if (!(window.S && S.tab === 'more')) return;
    var app = D.getElementById('app');
    if (!app) return;
    if (S.sub === 'rjsec') {
      if (app.getAttribute('data-rjsec') === String(S.sec) && D.getElementById('rjsec-wrap')) return;
      mount(secPage(), 'data-rjsec', String(S.sec));
      return;
    }
    if (S.sub) return;
    if (app.getAttribute('data-rjmore') === '1' && D.getElementById('rjsec-wrap')) return;
    mount(page(), 'data-rjmore', '1');
  }

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var out = R.apply(this, arguments);
      try {
        var app = D.getElementById('app');
        if (app) { app.removeAttribute('data-rjmore'); app.removeAttribute('data-rjsec'); }
        paint();
      } catch (e) {}
      return out;
    };
  }
  var busy = false;
  try {
    new MutationObserver(function () {
      if (busy) return;
      if (!(window.S && S.tab === 'more')) return;
      var app = D.getElementById('app');
      if (!app) return;
      var want = (S.sub === 'rjsec') ? ('sec' + S.sec) : 'more';
      var have = app.getAttribute('data-rjsec') ? ('sec' + app.getAttribute('data-rjsec')) : (app.getAttribute('data-rjmore') === '1' ? 'more' : '');
      if (want === have) return;
      busy = true;
      try { paint(); } catch (e) {}
      busy = false;
    }).observe(D.body, { childList: true, subtree: true });
  } catch (e) {}
  try { paint(); } catch (e) {}
  setTimeout(function () { try { paint(); } catch (e) {} }, 400);
  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (!window.S) return;
    var m = /^sec(\d)$/.exec(h);
    if (m) { S.tab = 'more'; S.sub = 'rjsec'; S.sec = +m[1]; render(); return; }
    if (h !== 'more') return;
    S.tab = 'more'; S.sub = null; render();
  }
  setTimeout(fromHash, 700);
})();

/* تحميل ملف الإصلاحات */
(function(){try{if(!document.querySelector('script[src="/rj-fix.js"]')){var s=document.createElement('script');s.src='/rj-fix.js';s.defer=1;document.head.appendChild(s);}}catch(e){}})();

/* ===== تحسينات: فهرس السور، بحث الأسماء، حجم الخط، رسالة تحديد الموقع ===== */
/* رجوع — تحسينات: فهرس السور، بحث أسماء الله، حجم الخط، رسالة فشل تحديد الموقع */
(function () {
  'use strict';
  var D = document;
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function ar(s) { return String(s).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); }
  function norm(s) {
    return String(s || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[\u0625\u0623\u0622\u0671]/g, 'ا').replace(/\u0649/g, 'ي').replace(/\u0629/g, 'ه')
      .replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim();
  }

  var st = D.createElement('style');
  st.textContent = [
    '.rjx-fab{position:fixed;bottom:96px;left:14px;z-index:30;background:#1b2a4a;color:#fbf3ea;border:0;border-radius:999px;padding:11px 16px;font:700 13px Tajawal,system-ui,sans-serif;box-shadow:0 6px 18px rgba(27,42,74,.28);display:flex;align-items:center;gap:7px;cursor:pointer}',
    '.rjx-ov{position:fixed;inset:0;z-index:80;background:rgba(10,17,32,.55);display:none;padding:14px;overflow:auto}',
    '.rjx-ov.on{display:block}',
    '.rjx-sheet{background:#fbf3ea;border-radius:20px;max-width:520px;margin:14px auto 0;max-height:84vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.3)}',
    '.rjx-hd{padding:14px 16px 6px;display:flex;align-items:center;gap:10px}',
    '.rjx-hd b{font:800 16px Tajawal,system-ui,sans-serif;color:#1b2a4a}',
    '.rjx-x{margin-inline-start:auto;background:none;border:0;font-size:24px;line-height:1;color:#1b2a4a;opacity:.55;cursor:pointer;padding:4px 8px}',
    '.rjx-pad{padding:0 14px 10px}',
    '.rjx-in{width:100%;border:1px solid #e6d9c6;border-radius:12px;padding:11px 13px;font:600 14px Tajawal,system-ui,sans-serif;background:#fff;color:#1b2a4a;outline:none}',
    '.rjx-list{overflow:auto;padding:0 10px 16px}',
    '.rjx-it{display:flex;align-items:center;gap:10px;width:100%;text-align:right;background:#fff;border:1px solid #eee2cf;border-radius:12px;padding:11px 13px;margin:6px 0;font:700 14px Tajawal,system-ui,sans-serif;color:#1b2a4a;cursor:pointer}',
    '.rjx-it small{color:#8a8d9b;font-weight:600;font-size:11.5px;margin-inline-start:auto}',
    '.rjx-card{margin:12px 0 0;background:#fffdf8;border:1px solid #e6d9c6;border-radius:16px;padding:14px}',
    '.rjx-card b{display:block;font:800 14px Tajawal,system-ui,sans-serif;color:#1b2a4a;margin-bottom:10px}',
    '.rjx-row{display:flex;gap:8px;flex-wrap:wrap}',
    '.rjx-chip{background:#f3ead9;border:1px solid #e6d9c6;color:#1b2a4a;border-radius:999px;padding:9px 15px;font:700 13px Tajawal,system-ui,sans-serif;cursor:pointer}',
    '.rjx-chip.on{background:#1b2a4a;color:#fbf3ea;border-color:#1b2a4a}',
    '.rjx-err{margin:12px 0 0;background:#fff6f2;border:1px solid #efc7b7;border-radius:16px;padding:14px;font:600 13.5px Tajawal,system-ui,sans-serif;color:#7a2f1b;line-height:1.9}',
    '.rjx-err b{display:block;font-weight:800;margin-bottom:6px}',
    '.rjx-note{font:600 12px Tajawal,system-ui,sans-serif;color:#8a8d9b;margin-top:8px;line-height:1.8}'
  ].join('');
  D.head.appendChild(st);

  /* ---------- ١٢) حجم الخط ---------- */
  var FS = 'rj_fs';
  function fsGet() { try { return localStorage.getItem(FS) || '1'; } catch (e) { return '1'; } }
  function fsApply(v) { try { D.documentElement.style.zoom = v; } catch (e) {} }
  fsApply(fsGet());
  function fsCard() {
    var cur = fsGet();
    var c = el('div', 'rjx-card');
    c.innerHTML = '<b>حجم الخط</b><div class="rjx-row">' +
      [['0.92', 'صغير'], ['1', 'عادي'], ['1.12', 'كبير'], ['1.24', 'أكبر']].map(function (o) {
        return '<button class="rjx-chip' + (cur === o[0] ? ' on' : '') + '" data-rjxfs="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div><div class="rjx-note">بيتطبّق على التطبيق كله ويفضل محفوظ.</div>';
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-rjxfs]'); if (!b) return;
      var v = b.getAttribute('data-rjxfs');
      try { localStorage.setItem(FS, v); } catch (e) {}
      fsApply(v);
      [].forEach.call(c.querySelectorAll('[data-rjxfs]'), function (x) { x.classList.toggle('on', x.getAttribute('data-rjxfs') === v); });
    });
    return c;
  }

  /* ---------- ٨) فهرس السور ---------- */
  var SUR = null;
  function loadSur() {
    if (SUR) return Promise.resolve(SUR);
    return fetch('/quran-uthmani.json', { cache: 'force-cache' })
      .then(function (r) { return r.json(); })
      .then(function (j) { SUR = (j.surahs || []).map(function (s) { return { n: s.n, name: norm(s.name).replace(/^سوره /, ''), full: s.name }; }); return SUR; })
      .catch(function () { SUR = []; return SUR; });
  }
  function openSurah(n) {
    try {
      if (typeof window.quran === 'function') { window.S.tab = 'quran'; window.S.sur = n; render(); }
    } catch (e) {}
    closeOv();
    window.scrollTo(0, 0);
  }
  function surOverlay() {
    var ov = el('div', 'rjx-ov');
    ov.innerHTML = '<div class="rjx-sheet"><div class="rjx-hd"><b>فهرس السور</b><button class="rjx-x" aria-label="إغلاق">×</button></div>' +
      '<div class="rjx-pad"><input class="rjx-in" placeholder="اكتب اسم السورة أو رقمها…" inputmode="search"></div>' +
      '<div class="rjx-list"></div></div>';
    var list = ov.querySelector('.rjx-list'), inp = ov.querySelector('.rjx-in');
    function paint(q) {
      var nq = norm(q);
      var items = (SUR || []).filter(function (s) {
        if (!nq) return true;
        return s.name.indexOf(nq) >= 0 || String(s.n) === nq.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); });
      });
      list.innerHTML = items.map(function (s) {
        return '<button class="rjx-it" data-sur="' + s.n + '">' + s.name + '<small>' + ar(s.n) + '</small></button>';
      }).join('') || '<div class="rjx-note">مفيش سورة بالاسم ده.</div>';
    }
    ov.addEventListener('click', function (ev) {
      if (ev.target === ov || ev.target.closest('.rjx-x')) { closeOv(); return; }
      var it = ev.target.closest('[data-sur]');
      if (it) openSurah(+it.getAttribute('data-sur'));
    });
    inp.addEventListener('input', function () { paint(inp.value); });
    D.body.appendChild(ov);
    ov.classList.add('on');
    loadSur().then(function () { paint(''); });
    setTimeout(function () { inp.focus(); }, 120);
    return ov;
  }
  function closeOv() { [].forEach.call(D.querySelectorAll('.rjx-ov'), function (o) { o.remove(); }); }

  /* ---------- ٩) بحث أسماء الله ---------- */
  function namesSearch() {
    var app = D.getElementById('app'); if (!app) return;
    if (app.querySelector('.rjx-nsearch')) return;
    var cards = [].slice.call(app.querySelectorAll('.card')).filter(function (c) { return c.textContent.trim().length > 12; });
    if (cards.length < 10) return;
    var box = el('div', 'rjx-card rjx-nsearch');
    box.innerHTML = '<b>دوّر على اسم</b><input class="rjx-in" placeholder="اكتب الاسم… مثال: الرحيم" inputmode="search"><div class="rjx-note"></div>';
    var inp = box.querySelector('input'), note = box.querySelector('.rjx-note');
    cards[0].parentNode.insertBefore(box, cards[0]);
    function paint() {
      var q = norm(inp.value), shown = 0;
      cards.forEach(function (c) {
        var ok = !q || norm(c.textContent).indexOf(q) >= 0;
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      note.textContent = q ? (ar(shown) + ' اسم ظاهر') : '';
    }
    inp.addEventListener('input', paint);
  }

  /* ---------- ٥) فشل تحديد الموقع ---------- */
  var CITIES = [
    ['القاهرة', 30.0444, 31.2357], ['الجيزة', 30.0131, 31.2089], ['الإسكندرية', 31.2001, 29.9187],
    ['المنصورة', 31.0409, 31.3785], ['طنطا', 30.7865, 31.0004], ['الزقازيق', 30.5877, 31.5020],
    ['دمياط', 31.4165, 31.8133], ['بورسعيد', 31.2653, 32.3019], ['السويس', 29.9668, 32.5498],
    ['الإسماعيلية', 30.5965, 32.2715], ['أسيوط', 27.1809, 31.1837], ['سوهاج', 26.5591, 31.6957],
    ['المنيا', 28.1099, 30.7503], ['بني سويف', 29.0661, 31.0994], ['الفيوم', 29.3084, 30.8428],
    ['قنا', 26.1551, 32.7160], ['الأقصر', 25.6872, 32.6396], ['أسوان', 24.0889, 32.8998],
    ['الغردقة', 27.2579, 33.8116], ['شرم الشيخ', 27.9158, 34.3300], ['مرسى مطروح', 31.3543, 27.2373]
  ];
  function setCity(name, lat, lon) {
    try {
      localStorage.setItem('rj_loc', JSON.stringify({ lat: lat, lon: lon, n: name }));
      localStorage.removeItem('rj_pt');
    } catch (e) {}
    location.reload();
  }
  function locCard(msg) {
    var app = D.getElementById('app'); if (!app) return;
    if (app.querySelector('.rjx-err')) return;
    var c = el('div', 'rjx-err');
    c.innerHTML = '<b>معرفناش نحدّد موقعك</b>' + (msg || 'المتصفح رفض إذن الموقع أو الشبكة مش مساعدة.') +
      '<div class="rjx-row" style="margin-top:10px"><button class="rjx-chip" data-rjxretry="1">جرّب تاني</button>' +
      '<button class="rjx-chip" data-rjxman="1">أدخل مدينتك</button></div>' +
      '<div class="rjx-man" style="display:none;margin-top:10px">' +
        '<input class="rjx-in" placeholder="اكتب اسم المدينة…" inputmode="search">' +
        '<div class="rjx-row rjx-cities" style="margin-top:8px"></div></div>';
    var top = app.querySelector('.top') || app.firstChild;
    if (top && top.nextSibling) app.insertBefore(c, top.nextSibling); else app.appendChild(c);
    var inp = c.querySelector('input'), cities = c.querySelector('.rjx-cities');
    function paintCities() {
      var q = norm(inp.value);
      cities.innerHTML = CITIES.filter(function (x) { return !q || norm(x[0]).indexOf(q) >= 0; }).slice(0, 8)
        .map(function (x) { return '<button class="rjx-chip" data-rjxcity="' + x[0] + '">' + x[0] + '</button>'; }).join('');
    }
    c.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-rjxretry]')) { c.remove(); try { window.getLoc(); } catch (e) {} return; }
      if (ev.target.closest('[data-rjxman]')) { c.querySelector('.rjx-man').style.display = 'block'; paintCities(); inp.focus(); return; }
      var b = ev.target.closest('[data-rjxcity]');
      if (b) {
        var nm = b.getAttribute('data-rjxcity');
        var hit = CITIES.filter(function (x) { return x[0] === nm; })[0];
        if (hit) setCity(hit[0], hit[1], hit[2]);
      }
    });
    inp.addEventListener('input', paintCities);
    paintCities();
  }
  (function hookGeo() {
    var g = navigator.geolocation; if (!g || g.__rjx) return;
    var orig = g.getCurrentPosition.bind(g);
    g.getCurrentPosition = function (ok, err, opts) {
      return orig(function (p) { var c = D.querySelector('.rjx-err'); if (c) c.remove(); ok(p); },
        function (e) {
          var why = (e && e.code === 1) ? 'المتصفح رفض إذن الموقع. من إعدادات الموقع اسمح بالموقع وجرّب تاني.'
            : (e && e.code === 3) ? 'خد وقت أطول من المسموح في تحديد الموقع.'
            : 'معرفناش نحدّد موقعك دلوقتي.';
          locCard(why);
          if (err) err(e);
        }, opts);
    };
    g.__rjx = 1;
  })();

  /* ---------- الحقن حسب الصفحة ---------- */
  var lastKey = '';
  function tick() {
    var S = window.S; if (!S || typeof window.render !== 'function') return;
    var key = (S.tab || '') + '|' + (S.sub || '') + '|' + (S.sur || '') + '|' + (S.view || '');
    if (key === lastKey) return;
    lastKey = key;
    [].forEach.call(D.querySelectorAll('.rjx-fab'), function (b) { b.remove(); });
    var app = D.getElementById('app'); if (!app) return;

    if (S.tab === 'quran' && !S.view) {
      var fab = el('button', 'rjx-fab', 'فهرس السور');
      fab.onclick = function () { surOverlay(); };
      D.body.appendChild(fab);
    }
    if (S.tab === 'more' && S.sub === 'names') setTimeout(namesSearch, 250);
    if (S.tab === 'more' && !S.sub) {
      if (!app.querySelector('.rjx-fscard')) {
        var card = fsCard(); card.classList.add('rjx-fscard');
        var hd = app.querySelector('.top') || app.firstElementChild;
        if (hd && hd.parentNode === app && hd.nextSibling) app.insertBefore(card, hd.nextSibling);
        else app.appendChild(card);
      }
    }
  }
  setInterval(tick, 700);
  var R = window.render;
  if (typeof R === 'function') window.render = function () { var o = R.apply(this, arguments); try { lastKey = ''; tick(); } catch (e) {} return o; };
})();
