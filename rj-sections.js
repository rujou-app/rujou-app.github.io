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
