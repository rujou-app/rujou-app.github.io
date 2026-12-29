/* رجوع — إنجازاتي: كل شارة بتتحسب من بياناتك الحقيقية، والضغط عليها بيوضّح إزاي تفتحها */
(function () {
  'use strict';
  var D = document;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); }
  function js(k, d) { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } }
  function dayKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function daysBetween(a) {
    var x = new Date(a + 'T00:00:00'), y = new Date();
    return Math.floor((new Date(y.getFullYear(), y.getMonth(), y.getDate()) - new Date(x.getFullYear(), x.getMonth(), x.getDate())) / 86400000);
  }
  var P = ['f', 'd', 'a', 'm', 'i'];

  function data() {
    var st = js('rj_st', {}) || {};
    var log = js('rj_salah_v1', {}) || {};
    var pr = st.pr || {};
    var full = {}, any = {};
    Object.keys(pr).forEach(function (d) {
      var n = Object.keys(pr[d] || {}).length;
      if (n > 0) any[d] = 1;
      if (n >= 5) full[d] = 1;
    });
    Object.keys(log).forEach(function (d) {
      var rec = log[d] || {}, n = 0, ok = true;
      P.forEach(function (k) { var v = rec[k]; if (v) { if (v === 'missed') ok = false; else n++; } else ok = false; });
      if (n > 0) any[d] = 1;
      if (n >= 5 && ok) full[d] = 1;
    });
    var streak = 0, i = 0, today = dayKey(new Date());
    var d0 = new Date();
    if (!full[dayKey(d0)]) { d0.setDate(d0.getDate() - 1); i = 1; }
    while (full[dayKey(d0)]) { streak++; d0.setDate(d0.getDate() - 1); }
    return {
      fullDays: Object.keys(full).length,
      anyDays: Object.keys(any).length,
      streak: streak,
      tot: +(st.tot || 0),
      clean: st.clean ? Math.max(0, daysBetween(String(st.clean).slice(0, 10))) : 0,
      chStart: st.ch && st.ch.start ? String(st.ch.start) : '',
      chDays: Object.keys(st.done || {}).length,
      qd: Object.keys(st.qd || {}).length
    };
  }

  function list(x) {
    return [
      { i: 'pray', n: 'أول صلاة', g: 1, v: x.anyDays, d: 'سجّل صلاة واحدة في «شجرة الصلاة». أي صلاة، النهارده.' },
      { i: 'day', n: 'يوم كامل', g: 1, v: x.fullDays, d: 'سجّل الخمس صلوات في يوم واحد من غير ولا «فاتت».' },
      { i: 's3', n: '٣ أيام متتالية', g: 3, v: x.streak, d: 'ثلاث أيام ورا بعض، كل يوم فيه الخمس صلوات.' },
      { i: 's7', n: '٧ أيام متتالية', g: 7, v: x.streak, d: 'سبعة أيام ورا بعض بالخمس صلوات.' },
      { i: 's30', n: '٣٠ يوم متتالي', g: 30, v: x.streak, d: 'شهر كامل من غير ما يوم يفوتك.' },
      { i: 'c1', n: 'أول تحدي', g: 1, v: x.chStart ? 1 : 0, d: 'ابدأ «تحدي ٣٠ يوم» من الرئيسية.' },
      { i: 'c7', n: '٧ أيام في التحدي', g: 7, v: x.chDays, d: 'سبعة أيام من التحدي اليومي متسجلين.' },
      { i: 'z100', n: '١٠٠ ذكر', g: 100, v: x.tot, d: 'عدّ ١٠٠ ذكر بالسبحة أو «عملته» في تحدي النهارده.' },
      { i: 'z1000', n: '١٠٠٠ ذكر', g: 1000, v: x.tot, d: 'ألف ذكر متسجلين على السبحة.' },
      { i: 'k7', n: '٧ أيام نظيفة', g: 7, v: x.clean, d: 'سبعة أيام من يوم ما بدأتِ «أيام نظيفة».' },
      { i: 'k40', n: '٤٠ يوم نظيف', g: 40, v: x.clean, d: 'أربعين يوم من غير رجوع.' },
      { i: 'q1', n: 'أنهيت سورة', g: 1, v: x.qd, d: 'اقرأ سورة كاملة من المصحف لحد آخر آية.' }
    ];
  }

  var ICON = {
    pray: '<path d="M12 21V9"/><path d="M12 12C9 12 7 10 7 7c3 0 5 2 5 5Z"/><path d="M12 10c0-3 2-5 5-5 0 3-2 5-5 5Z"/><path d="M8 21h8"/>',
    day: '<circle cx="12" cy="12" r="7"/><path d="M12 8v4l3 2"/>',
    s3: '<path d="M4 18h4v-4H4zM10 18h4v-8h-4zM16 18h4V6h-4z"/>',
    s7: '<path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/>',
    s30: '<circle cx="12" cy="12" r="8"/><path d="M12 4v8l6 3"/>',
    c1: '<path d="M5 4h14v16l-7-4-7 4z"/>',
    c7: '<path d="M4 6h16v14H4z"/><path d="M8 3v4M16 3v4M4 11h16"/>',
    z100: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>',
    z1000: '<path d="M4 14c2-4 4-6 8-6s6 2 8 6"/><path d="M7 18h10"/>',
    k7: '<path d="M12 3l7 3v6c0 5-3 7-7 9-4-2-7-4-7-9V6z"/>',
    k40: '<path d="M12 3l7 3v6c0 5-3 7-7 9-4-2-7-4-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
    q1: '<path d="M4 5.5h7v14H4z"/><path d="M13 5.5h7v14h-7z"/><path d="M11 5.5v14"/>'
  };
  function icon(k) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[k] || '') + '</svg>';
  }

  var OPEN = {};
  function prog(b) {
    var p = Math.min(100, Math.round(b.v / b.g * 100));
    return '<div style="height:6px;border-radius:99px;background:var(--line);margin:8px 0 4px;overflow:hidden">' +
      '<div style="height:100%;width:' + Math.max(3, p) + '%;background:var(--navy)"></div></div>' +
      '<div class="mut" style="font-size:11px">' + ar(Math.min(b.v, b.g)) + ' من ' + ar(b.g) + '</div>';
  }

  function card(b) {
    var on = b.v >= b.g, open = !!OPEN[b.n];
    var h = '<button data-badge="' + esc(b.n) + '" style="text-align:right;font:inherit;width:100%;cursor:pointer;border:1px solid ' + (on ? 'var(--navy)' : 'var(--line)') + ';background:' + (on ? '#f6efe4' : 'var(--card)') + ';border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:4px;' + (on ? '' : 'opacity:.62') + '">' +
      '<span style="display:flex;align-items:center;gap:8px;color:' + (on ? 'var(--navy)' : 'var(--mut)') + '">' + icon(b.i) +
        '<b style="font-size:13.5px">' + esc(b.n) + '</b>' +
        (on ? '<span style="margin-inline-start:auto;font-size:11px;color:var(--navy)">تم</span>' : '') +
      '</span>';
    if (open) {
      h += '<span class="mut" style="font-size:11.5px;line-height:1.7;display:block;margin-top:4px">' + esc(b.d) + '</span>' + prog(b);
    } else {
      h += '<span class="mut" style="font-size:11px">' + (on ? 'اتفتحت' : ar(Math.min(b.v, b.g)) + ' من ' + ar(b.g)) + '</span>';
    }
    return h + '</button>';
  }

  function page() {
    var x = data(), L = list(x);
    var got = L.filter(function (b) { return b.v >= b.g; }).length;
    var h = '<div style="margin:2px 0 6px"><button class="chip" data-bback="1" style="font-size:12px">رجوع</button></div>' +
      '<h2 class="hi">إنجازاتي</h2>' +
      '<div class="mut" style="margin-bottom:4px">كل شارة بتتحسب من اللي سجلته بنفسك. دوس على أي شارة تعرف إزاي تفتحها.</div>';
    h += '<div class="card" style="text-align:center"><div style="font-weight:800;font-size:22px;color:var(--navy)">' + ar(got) + ' من ' + ar(L.length) + '</div>' +
      '<div class="mut" style="font-size:12px;margin-top:2px">شارة اتفتحت</div>' +
      '<div style="height:8px;border-radius:99px;background:var(--line);margin:10px 0 0;overflow:hidden"><div style="height:100%;width:' + Math.max(2, Math.round(got / L.length * 100)) + '%;background:var(--navy)"></div></div></div>';
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;align-items:start">' + L.map(card).join('') + '</div>';
    return h;
  }

  function paint() {
    if (!(window.S && S.sub === 'badges')) return;
    var app = D.getElementById('app');
    if (app) app.innerHTML = page();
  }

  D.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var back = t.closest('[data-bback]');
    if (back && window.S && S.sub === 'badges') { S.sub = null; render(); window.scrollTo(0, 0); return; }
    var b = t.closest('[data-badge]');
    if (!b || !(window.S && S.sub === 'badges')) return;
    var n = b.getAttribute('data-badge');
    OPEN[n] = !OPEN[n];
    paint();
  }, true);

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var out = R.apply(this, arguments);
      try { paint(); } catch (e) {}
      return out;
    };
  }
  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h !== 'badges' || !window.S) return;
    S.tab = 'more'; S.sub = 'badges'; render();
  }
  setTimeout(function () { try { paint(); } catch (e) {} }, 800);
  setTimeout(fromHash, 700);
})();
