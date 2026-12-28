/* رجوع — مكتبة الأقسام: خطب، بودكاست، قصص القرآن، موضوعات، قصة السورة، للبنات
   ملف مستقل: بيقرأ البيانات من rj-lib-data.js ومش بيلمس كود التطبيق الأصلي. */
(function () {
  'use strict';
  var D = document, L = window.RJLIB || {};

  function ar(n) { return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); }
  function dur(m) { return m >= 60 ? ar(Math.floor(m / 60)) + ' س ' + (m % 60 ? ar(m % 60) + ' د' : '') : ar(m) + ' دقيقة'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var SEC = {
    khutab: { t: 'خطب الجمعة', d: 'خطب كاملة بالصوت والصورة، بتشتغل جوه التطبيق. محتاجة إنترنت.' },
    podcast: { t: 'بودكاست', d: 'حلقات طويلة تسمعها في الطريق أو قبل النوم.' },
    qasas: { t: 'قصص القرآن', d: 'قصص الأنبياء وأخبار الأمم وتفسير السور كاملة.' },
    salah: { t: 'الصلاة', d: 'مكانة الصلاة وإزاي تتذوقها، وكلام يرجّعك لها.' },
    tawba: { t: 'التوبة', d: 'باب الرجوع مفتوح، وعلاج الفتور وضعف الإيمان.' },
    love: { t: 'الحب', d: 'الحب في الله، والحب قبل الزواج وإزاي تعرف الحقيقي من غيره.' },
    marriage: { t: 'الخطوبة والجواز', d: 'الاختيار، والخطوبة، وأول سنين الجواز.' },
    season: { t: 'المواسم', d: 'رجب وشعبان ورمضان: إزاي تستعد من بدري.' },
    parents: { t: 'الوالدين والأخلاق', d: 'بر الوالدين وحسن الخلق.' },
    surah: { t: 'قصة السورة', d: 'حكاية كل سورة: ليه نزلت وإيه اللي حصل قبلها. مع المصدر تحت كل قصة.' },
    girls: { t: 'للبنات', d: 'محاضرات ونصائح عن الحب والاختيار والزواج والثقة بالنفس.' }
  };
  var ORDER = ['khutab', 'podcast', 'qasas', 'salah', 'tawba', 'love', 'marriage', 'season', 'parents', 'surah'];

  function card(v) {
    var fav = false;
    try { fav = (favs().v || []).some(function (x) { return x.id === v.id; }); } catch (e) {}
    return '<div class="card story">' +
      '<div id="v_' + v.id + '" onclick="playV(\'' + v.id + '\')" style="cursor:pointer;position:relative;background:var(--navy);aspect-ratio:16/9">' +
        '<img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;opacity:.85" onerror="this.style.display=\'none\'">' +
        '<div style="position:absolute;inset:0;display:grid;place-items:center">' +
          '<span style="width:54px;height:54px;border-radius:50%;background:var(--gold);display:grid;place-items:center;color:#fff">' +
            '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>' +
          '</span>' +
        '</div>' +
      '</div>' +
      '<div class="bd row" style="justify-content:space-between;align-items:center">' +
        '<div style="flex:1"><b style="font-size:14.5px;line-height:1.6;display:block">' + esc(v.t) + '</b><span class="mut" style="font-size:11.5px">' + dur(v.m) + '</span></div>' +
        '<button class="chip" id="fv_' + v.id + '" onclick="togV(\'' + v.id + '\',this.dataset.t)" data-t="' + esc(v.t) + '" style="font-size:16px">' + (fav ? '♥' : '♡') + '</button>' +
      '</div></div>';
  }

  function groupsHTML(list) {
    var h = '';
    list.forEach(function (g) {
      h += '<div class="label" style="margin-top:20px;padding-top:12px;border-top:1px solid rgba(20,30,60,.07);font-size:15px;color:var(--ink);font-weight:800;text-align:right">' + esc(g.n) +
        ' <span style="color:var(--mut);font-weight:400;font-size:12px">· ' + ar(g.v.length) + ' فيديو</span></div>';
      h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;align-items:start">';
      g.v.forEach(function (v) { h += card(v); });
      h += '</div>';
    });
    return h;
  }

  function bar(cur) {
    var h = '<div style="position:relative;margin:10px 0 6px">';
    h += '<div class="mshaf-chips" style="display:flex;gap:6px;overflow-x:auto;padding:0 16px 4px">';
    h += '<button class="chip' + (cur ? '' : ' on') + '" onclick="RJLback()">الدروس</button>';
    ORDER.forEach(function (k) {
      h += '<button class="chip' + (cur === k ? ' on' : '') + '" onclick="RJLgo(\'' + k + '\')">' + esc(SEC[k].t) + '</button>';
    });
    h += '</div>';
    h += '<div style="position:absolute;top:0;bottom:4px;left:0;width:26px;background:linear-gradient(to right,var(--bg) 35%,rgba(251,243,234,0));pointer-events:none"></div>';
    h += '</div>';
    return h;
  }

  function countOf(k) {
    var t = 0; (L[k] || []).forEach(function (g) { t += g.v.length; }); return t;
  }

  function backRow() {
    return '<div style="margin:2px 0 6px"><button class="chip" onclick="RJLback()" style="font-size:12px;display:inline-flex;align-items:center;gap:4px">' +
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>رجوع</button></div>';
  }

  function videosPage(k) {
    var h = backRow() + '<h2 class="hi">' + esc(SEC[k].t) + '</h2>' +
      '<div class="mut" style="margin-bottom:4px;text-align:right;line-height:1.8">' + (countOf(k) ? ar(countOf(k)) + ' فيديو · ' : '') + esc(SEC[k].d) + '</div>';
    h += bar(k);
    h += groupsHTML(L[k] || []);
    return h;
  }

  function surahPage() {
    var list = L.surah || [];
    var h = backRow() + '<h2 class="hi">قصة السورة</h2><div class="mut">' + ar(list.length) + ' سورة · ' + esc(SEC.surah.d) + '</div>';
    h += bar('surah');
    list.forEach(function (s) {
      h += '<div class="card" style="margin-top:10px"><div class="bd">' +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">' +
        '<b style="font-size:16px">سورة ' + esc(s.n) + '</b>' +
        '<span class="mut" style="font-size:11.5px">رقم ' + ar(s.no) + '</span></div>' +
        '<p style="margin:8px 0 10px;font-size:14px;line-height:2;text-align:right">' + esc(s.t) + '</p>' +
        '<div style="font-size:11.5px;color:var(--gold);font-weight:700">المصدر: ' + esc(s.s) + '</div>' +
        '</div></div>';
    });
    return h;
  }

  function girlsPage() {
    var h = backRow() + '<h2 class="hi">للبنات</h2><div class="mut" style="text-align:right;line-height:1.8">' + esc(SEC.girls.d) + '</div>';
    h += groupsHTML(L.girls || []);
    h += '<div class="label" style="margin-top:22px;padding-top:12px;border-top:1px solid rgba(20,30,60,.07);font-size:15px;color:var(--ink);font-weight:800;text-align:right">نصائح قصيرة</div>';
    (L.tips || []).forEach(function (t) {
      h += '<div class="card" style="margin-top:10px"><div class="bd">' +
        '<b style="font-size:15px;display:block;margin-bottom:6px;text-align:right">' + esc(t.t) + '</b>' +
        '<p style="margin:0;font-size:14px;line-height:2;text-align:right">' + esc(t.d) + '</p></div></div>';
    });
    return h;
  }

  function pageFor(k) { return k === 'surah' ? surahPage() : k === 'girls' ? girlsPage() : videosPage(k); }

  window.RJLback = function () {
    if (!window.S) return;
    var wasGirls = (S.sub === 'girls');
    S.sub = null;
    S.tab = wasGirls ? 'home' : 'more';
    render();
    window.scrollTo(0, 0);
  };

  window.RJLgo = function (k) {
    if (!window.S) return;
    S.tab = (k === 'girls') ? 'more' : 'videos';
    S.sub = k;
    render();
    window.scrollTo(0, 0);
  };

  /* شريط الأقسام فوق صفحة الفيديوهات القديمة (بيتلف بعد ما الملفات التانية تحمّل) */
  function wrapVideos() {
    if (window.__rjlVD) return;
    var f = window.videos;
    if (typeof f !== 'function') return;
    window.__rjlVD = true;
    window.videos = function () { return bar(null) + f.apply(this, arguments); };
  }
  wrapVideos();
  window.addEventListener('load', wrapVideos);
  setTimeout(wrapVideos, 300);
  setTimeout(wrapVideos, 1500);

  /* أزرار الدخول في صفحة «المزيد» */
  function injectMore() {
    var app = D.getElementById('app');
    if (!app || !(window.S && S.tab === 'more') || S.sub) return;
    var host = app.querySelector('button[onclick*="goSub"]');
    if (!host || !host.parentNode) return;
    ['khutab', 'podcast', 'surah', 'girls'].forEach(function (k) {
      var id = 'rjl-' + k;
      if (D.getElementById(id)) return;
      var b = D.createElement('button');
      b.id = id;
      b.className = host.className;
      b.innerHTML = '<span style="display:grid;place-items:center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h16v13H4z"/><path d="M10 9.5l5 2.5-5 2.5z"/></svg></span>' + esc(SEC[k].t);
      b.onclick = function () { window.RJLgo(k); };
      host.parentNode.insertBefore(b, host);
    });
  }

  /* تاب «للبنات» في الشريط السفلي */
  function injectNav() {
    var n = D.getElementById('nav');
    if (!n || !n.children.length) return;
    var on = !!(window.S && S.sub === 'girls');
    var b = D.getElementById('rjl-nav-girls');
    if (!b) {
      b = D.createElement('button');
      b.id = 'rjl-nav-girls';
      b.style.cssText = 'white-space:nowrap;font-size:10.5px';
      b.innerHTML = '<span><svg viewBox="0 0 24 24" class="ri" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 13.5a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Z"/><path d="M12 13.8V20"/><path d="M9.2 17.4h5.6"/><path d="M4.6 20.4c1.2-3 4-4.6 7.4-4.6s6.2 1.6 7.4 4.6"/></svg></span>للبنات';
      b.onclick = function () { window.RJLgo('girls'); };
      n.appendChild(b);
    }
    try { n.style.gridTemplateColumns = 'repeat(' + n.children.length + ',1fr)'; } catch (e) {}
    if (on) { Array.prototype.forEach.call(n.children, function (c) { if (c !== b) c.classList.remove('on'); }); b.classList.add('on'); }
    else { b.classList.remove('on'); }
  }

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var out = R.apply(this, arguments);
      try {
        var app = D.getElementById('app');
        if (app && window.S && S.sub && SEC[S.sub]) app.innerHTML = pageFor(S.sub);
      } catch (e) {}
      try { injectMore(); } catch (e) {}
      try { injectNav(); } catch (e) {}
      setTimeout(navTick, 60); setTimeout(navTick, 400);
      return out;
    };
  }
  function navTick() { try { injectNav(); } catch (e) {} }
  try { new MutationObserver(navTick).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
  setInterval(navTick, 1200);

  /* روابط مباشرة: #khutab #podcast #qasas #topics #surah #girls */
  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h === 'more' && window.S) { S.tab = 'more'; S.sub = null; render(); return; }
    if (h === 'videos' && window.S) { S.tab = 'videos'; S.sub = null; render(); return; }
    if (!h || !SEC[h] || !window.S) return;
    S.tab = (h === 'girls') ? 'more' : 'videos';
    S.sub = h;
    render();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(fromHash, 400); });
  else setTimeout(fromHash, 400);
})();
