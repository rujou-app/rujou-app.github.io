/* رجوع — سجل الصلاة وشجرة التقدم
   ملف مستقل: البيانات على الجهاز بس (localStorage)، مفيش أي حاجة بتطلع برة. */
(function () {
  'use strict';
  var D = document;
  var KEY = 'rj_salah_v1';
  var P = [['f', 'الفجر'], ['d', 'الظهر'], ['a', 'العصر'], ['m', 'المغرب'], ['i', 'العشاء']];
  var ST = [['ontime', 'في وقتها'], ['late', 'متأخرة'], ['missed', 'فاتت']];

  function ar(n) { return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function todayKey(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    /* نكتب كمان في سجل التطبيق الأساسي عشان الإنجازات والسلسلة تشوف الصلوات */
    try {
      var st = JSON.parse(localStorage.getItem('rj_st') || '{}') || {};
      st.pr = st.pr || {};
      Object.keys(o).forEach(function (d) {
        var rec = o[d] || {}, m = {};
        Object.keys(rec).forEach(function (k) { if (rec[k] && rec[k] !== 'missed') m[k] = 1; });
        if (Object.keys(m).length) st.pr[d] = m;
      });
      localStorage.setItem('rj_st', JSON.stringify(st));
    } catch (e) {}
  }

  /* يوم «محفوظ» = الخمس صلوات متسجلة ومفيش ولا واحدة فاتت */
  function dayDone(rec) {
    if (!rec) return false;
    for (var i = 0; i < P.length; i++) { var v = rec[P[i][0]]; if (!v || v === 'missed') return false; }
    return true;
  }
  function dateKeyBack(n) { var d = new Date(); d.setDate(d.getDate() - n); return todayKey(d); }

  function streak(data) {
    var n = 0, i = dayDone(data[todayKey()]) ? 0 : 1;
    for (; i < 400; i++) { if (dayDone(data[dateKeyBack(i)])) n++; else break; }
    return n;
  }
  /* رقم اليوم بالتوقيت العالمي — عشان فرق الساعة (التوقيت الصيفي) ميكسرش السلسلة */
  function dayNum(k) { var p = k.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000; }
  function longest(data) {
    var keys = Object.keys(data).sort(), best = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      if (!dayDone(data[k])) { run = 0; prev = null; return; }
      run = (prev !== null && dayNum(k) - dayNum(prev) === 1) ? run + 1 : 1;
      if (run > best) best = run;
      prev = k;
    });
    return best;
  }
  function rate(data, days) {
    var on = 0, recorded = 0;
    for (var i = 0; i < days; i++) {
      var r = data[dateKeyBack(i)];
      if (!r) continue;
      recorded++;
      P.forEach(function (p) { if (r[p[0]] === 'ontime') on++; });
    }
    if (!recorded) return null;
    return Math.round(on / (recorded * 5) * 100);
  }

  /* ---------- شجرة التقدم ---------- */
  function stage(n) {
    if (n >= 100) return { n: 'شجرة وارفة', i: 4 };
    if (n >= 60) return { n: 'شجرة كاملة', i: 3 };
    if (n >= 30) return { n: 'شجرة صغيرة', i: 2 };
    if (n >= 7) return { n: 'برعم', i: 1 };
    return { n: 'بذرة', i: 0 };
  }
  function tree(n) {
    var lv = stage(n).i;
    if (window.rjTreeSVG) return window.rjTreeSVG(lv);
    return '';
  }

  /* ---------- الصفحة ---------- */
  var S2 = { day: null };
  function btn(pk, val, cur) {
    var on = cur === val;
    var bg = on ? (val === 'ontime' ? 'var(--navy)' : val === 'late' ? 'var(--gold)' : '#b4543a') : 'transparent';
    var fg = on ? '#fbf3ea' : 'var(--ink)';
    var bd = on ? 'transparent' : 'var(--line)';
    return '<button data-rjp="' + pk + '|' + val + '" style="flex:1;font:inherit;font-size:11.5px;font-weight:700;padding:7px 4px;border-radius:9px;border:1px solid ' + bd + ';background:' + bg + ';color:' + fg + ';cursor:pointer">' + ST.filter(function (s) { return s[0] === val; })[0][1] + '</button>';
  }

  function page() {
    var data = load();
    var tk = todayKey();
    var rec = data[tk] || {};
    var st = streak(data), lg = longest(data), sg = stage(st);
    var wr = rate(data, 7), mr = rate(data, 30);
    var done = P.filter(function (p) { return rec[p[0]]; }).length;

    var h = '<h2 class="hi">سجل الصلاة</h2>';
    h += '<div class="mut" style="margin-bottom:12px">سجّل صلواتك كل يوم، والشجرة بتكبر مع كل يوم بتحافظ عليه. كل حاجة محفوظة على جهازك.</div>';

    /* الشجرة */
    h += '<div class="card" style="text-align:center">' +
      '<div class="label" style="text-align:right">شجرة التقدم</div>' +
      '<div style="display:grid;place-items:center;margin:2px 0 0;padding:4px 0">' + tree(st) + '</div>' +
      '<div style="font-weight:800;font-size:15px;color:var(--ink)">' + sg.n + '</div>' +
      '<div class="mut" style="font-size:12.5px;margin-top:4px">' +
      (st ? 'محافظ على ' + ar(st) + ' يوم ورا بعض' : 'لسه مفيش أيام كاملة. سجّل الخمس صلوات النهارده وابدأ.') + '</div>';
    var nextAt = st < 7 ? 7 : st < 30 ? 30 : st < 60 ? 60 : st < 100 ? 100 : 0;
    if (nextAt) h += '<div class="mut" style="font-size:11.5px;margin-top:6px">فاضل ' + ar(nextAt - st) + ' يوم للمرحلة اللي بعدها</div>';
    h += '</div>';

    /* كارت النهارده */
    h += '<div class="card"><div class="label">النهارده · ' + ar(done) + ' من ' + ar(5) + '</div>' +
      '<div class="mut" style="font-size:11.5px;margin-top:4px">كل صلاة في وقتها بتسقي الشجرة.</div>';
    P.forEach(function (p) {
      var cur = rec[p[0]] || '';
      h += '<div style="display:flex;align-items:center;gap:8px;margin:10px 0">' +
        '<div style="width:56px;font-weight:800;font-size:13.5px">' + p[1] + '</div>' +
        '<div style="display:flex;gap:6px;flex:1">' + btn(p[0], 'ontime', cur) + btn(p[0], 'late', cur) + btn(p[0], 'missed', cur) + '</div>' +
        '</div>';
    });
    h += '<div class="mut" style="font-size:11.5px;margin-top:6px">تقدر تعدّل النهارده بس. الأيام اللي فاتت مقفولة.</div></div>';

    /* إحصائيات */
    h += '<div class="card"><div class="label">إحصائياتك</div><div class="row" style="gap:8px;text-align:center">';
    [[wr, 'التزام الأسبوع'], [mr, 'التزام الشهر'], [lg, 'أطول سلسلة']].forEach(function (x) {
      var v = x[0] === null ? '—' : (typeof x[0] === 'number' && x[1].indexOf('التزام') === 0 ? ar(x[0]) + '٪' : ar(x[0]) + ' يوم');
      h += '<div style="flex:1;background:var(--sand,#f3e3c8);border-radius:14px;padding:12px 6px">' +
        '<div style="font-weight:800;font-size:19px;color:var(--ink)">' + v + '</div>' +
        '<div class="mut" style="font-size:11px;margin-top:2px">' + x[1] + '</div></div>';
    });
    h += '</div><div class="mut" style="font-size:11px;margin-top:8px">النسبة محسوبة على الأيام اللي سجلتها.</div></div>';

    /* آخر ٧ أيام */
    h += '<div class="card"><div class="label">آخر ٧ أيام</div>';
    for (var i = 0; i < 7; i++) {
      var k = dateKeyBack(i), r = data[k] || {};
      var dd = new Date(k + 'T00:00:00');
      var nm = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][dd.getDay()];
      var cells = P.map(function (p) {
        var v = r[p[0]];
        var c = v === 'ontime' ? 'var(--navy)' : v === 'late' ? 'var(--gold)' : v === 'missed' ? '#b4543a' : '#e6d6bd';
        return '<span style="width:14px;height:14px;border-radius:5px;background:' + c + ';display:inline-block"></span>';
      }).join('');
      h += '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)">' +
        '<div style="font-size:12.5px;font-weight:700">' + (i === 0 ? 'النهارده' : nm) + '</div>' +
        '<div style="display:flex;gap:5px">' + cells + '</div></div>';
    }
    h += '<div class="mut" style="font-size:11px;margin-top:8px">كل مربع = صلاة، من الفجر للعشاء.</div></div>';
    return h;
  }

  window.RJSlog = function (pk, val) {
    var data = load(), tk = todayKey();
    var rec = data[tk] || {};
    rec[pk] = rec[pk] === val ? '' : val;
    if (!rec[pk]) delete rec[pk];
    data[tk] = rec;
    save(data);
    render();
    window.scrollTo(0, 0);
  };
  window.RJSlogData = function () { return load(); };

  /* زر الدخول في صفحة «المزيد» */
  function inject() {
    var app = D.getElementById('app');
    if (!app || D.getElementById('rjs-entry')) return;
    if (!(window.S && S.tab === 'more')) return;
    var host = app.querySelector('button[onclick*="goSub"]');
    if (!host || !host.parentNode) return;
    var b = D.createElement('button');
    b.id = 'rjs-entry';
    b.className = host.className;
    b.innerHTML = '<span style="display:grid;place-items:center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V9"/><path d="M12 12C9 12 7 10 7 7c3 0 5 2 5 5Z"/><path d="M12 10c0-3 2-5 5-5 0 3-2 5-5 5Z"/><path d="M8 21h8"/></svg></span>شجرة الصلاة';
    b.onclick = function () { S.tab = 'more'; S.sub = 'rjlog'; render(); window.scrollTo(0, 0); };
    host.parentNode.insertBefore(b, host);
  }

  D.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-rjp]') : null;
    if (!b) return;
    var parts = (b.getAttribute('data-rjp') || '').split('|');
    if (parts.length !== 2) return;
    ev.preventDefault();
    window.RJSlog(parts[0], parts[1]);
  }, true);

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var out = R.apply(this, arguments);
      try { if (window.S && S.sub === 'rjlog') { D.getElementById('app').innerHTML = page(); } } catch (e) {}
      try { inject(); } catch (e) {}
      return out;
    };
  }
  try { new MutationObserver(inject).observe(D.getElementById('app') || D.body, { childList: true }); } catch (e) {}
})();
