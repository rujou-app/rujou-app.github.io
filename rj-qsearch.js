/* رجوع — البحث في القرآن (بيشتغل من غير إنترنت)
   ملف مستقل: مش بيلمس كود التطبيق الأصلي.
   بيدور في نفس ملف القرآن المحفوظ جوه التطبيق (quran-uthmani.json). */
(function () {
  'use strict';
  var D = document;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var LIMIT = 30;

  function ar(n) { return String(n).replace(/[0-9]/g, function (c) { return AR[+c]; }); }
  function latin(s) {
    return String(s)
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); });
  }
  function chBase(c) {
    if (/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/.test(c)) return '';
    if (/[\u0623\u0625\u0622\u0671\u0672\u0673\u0675]/.test(c)) return '\u0627';
    if (/[\u0649\u06CC]/.test(c)) return '\u064A';
    if (c === '\u0629') return '\u0647';
    if (c === '\u0624') return '\u0648';
    if (c === '\u0626') return '\u064A';
    if (c === '\u0621') return '';
    return c;
  }
  function norm(s) {
    var out = '', i, b, k;
    s = String(s || '');
    for (i = 0; i < s.length; i++) { b = chBase(s[i]); for (k = 0; k < b.length; k++) out += b[k]; }
    return out.replace(/[^\u0621-\u064A]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  /* هيكل الكلمة: بدون حروف المد — عشان «الصلاة» تلاقي «ٱلصَّلَوٰة» بالرسم العثماني */
  function skel(s) { return String(s).replace(/[\u0627\u0648\u064A\u0649]/g, ''); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function plainName(s) { return String(s || '').replace(/^سُورَةُ\s*/, '').replace(/^سورة\s*/, ''); }

  /* ---------- بيانات القرآن: من الكاش لو مفيش نت ---------- */
  var DATA = null, LOADING = false, WAIT = [];
  function withData(cb, onFail) {
    if (DATA) { cb(DATA); return; }
    WAIT.push(cb);
    if (LOADING) return;
    LOADING = true;
    var ok = function (raw) {
      var d = buildData(raw);
      DATA = d;
      LOADING = false;
      var q = WAIT; WAIT = [];
      q.forEach(function (f) { try { f(d); } catch (e) {} });
    };
    var bad = function () {
      LOADING = false; WAIT = [];
      if (onFail) onFail();
    };
    var fromCache = function () {
      try {
        if (window.caches) {
          caches.match('quran-uthmani.json').then(function (m) {
            if (m) return m.json().then(ok);
            bad();
          }).catch(bad);
        } else bad();
      } catch (e) { bad(); }
    };
    try {
      fetch('quran-uthmani.json').then(function (r) {
        if (!r || !r.ok) throw 0;
        return r.json();
      }).then(ok).catch(fromCache);
    } catch (e) { fromCache(); }
  }
  function buildData(raw) {
    var out = [], i, j, s, list = (raw && raw.surahs) || [];
    for (i = 0; i < list.length; i++) {
      s = list[i];
      var ay = s.a || s.ayahs || [], vs = [];
      for (j = 0; j < ay.length; j++) {
        var t = typeof ay[j] === 'string' ? ay[j] : (ay[j].text || '');
        vs.push({ v: j + 1, t: t, n: norm(t), k: skel(norm(t)) });
      }
      out.push({ n: s.n, name: s.name, short: norm(s.name).replace(/^سوره /, ''), en: String(s.en || '').toLowerCase(), type: s.type, count: vs.length, a: vs });
    }
    return out;
  }

  /* ---------- البحث ---------- */
  function surahHits(data, q, raw) {
    var strong = [], weak = [], i, s, nm, en;
    var low = String(raw || '').toLowerCase();
    for (i = 0; i < data.length; i++) {
      s = data[i]; nm = s.short; en = s.en;
      if (!q) {
        if (en && low.length > 1 && en.indexOf(low) >= 0) strong.push(s);
        continue;
      }
      if (nm === q || (q.length > 1 && nm.indexOf(q) === 0)) strong.push(s);
      else if (q.length > 2 && nm.indexOf(q) > 0) weak.push(s);
    }
    return strong.concat(weak).slice(0, 8);
  }
  function verseHits(data, tokens, loose) {
    var out = [], total = 0, i, j, k, vs, ok, hay;
    for (i = 0; i < data.length; i++) {
      vs = data[i].a;
      for (j = 0; j < vs.length; j++) {
        ok = true;
        for (k = 0; k < tokens.length; k++) {
          hay = loose ? vs[j].k : vs[j].n;
          if (hay.indexOf(tokens[k]) < 0) { ok = false; break; }
        }
        if (!ok) continue;
        total++;
        if (out.length < LIMIT + 1) out.push({ s: data[i], v: vs[j] });
      }
    }
    return { list: out, total: total };
  }

  /* ---------- مقتطف حوالين الكلمة ---------- */
  function snippet(text, tokens) {
    var words = String(text).split(/\s+/), wn = [], i, j, at = -1, hit;
    for (i = 0; i < words.length; i++) wn.push(norm(words[i]));
    for (i = 0; i < words.length && at < 0; i++) {
      for (j = 0; j < tokens.length; j++) {
        if (wn[i] && wn[i].indexOf(tokens[j]) >= 0) { at = i; break; }
      }
    }
    if (at < 0) at = 0;
    var start = Math.max(0, at - 4), end = Math.min(words.length, at + 9), html = '';
    for (i = start; i < end; i++) {
      hit = false;
      for (j = 0; j < tokens.length; j++) if (wn[i] && wn[i].indexOf(tokens[j]) >= 0) { hit = true; break; }
      html += (i > start ? ' ' : '') + (hit ? '<b class="rjq-hit">' + esc(words[i]) + '</b>' : esc(words[i]));
    }
    return (start > 0 ? '… ' : '') + html + (end < words.length ? ' …' : '');
  }

  /* ---------- عناصر الشاشة ---------- */
  var inputEl = null, outEl = null, clearEl = null;
  var lastQ = '', timer = 0, seq = 0;

  function paint(html, isNote) {
    if (!outEl) return;
    outEl.innerHTML = html;
    outEl.className = isNote ? 'rjq-out rjq-empty' : 'rjq-out';
  }
  function rowSurah(s) {
    var kind = s.type === 'Meccan' ? 'مكية' : 'مدنية';
    return '<div class="rjq-row" data-k="s" data-s="' + s.n + '">' +
      '<div class="rjq-h"><b>سورة ' + esc(plainName(s.name)) + '</b>' +
      '<span>' + kind + ' · ' + ar(s.count) + ' آية</span></div></div>';
  }
  function rowVerse(it, tokens) {
    return '<div class="rjq-row" data-k="v" data-s="' + it.s.n + '" data-v="' + it.v.v + '">' +
      '<div class="rjq-h"><b>سورة ' + esc(plainName(it.s.name)) + '</b>' +
      '<span>آية ' + ar(it.v.v) + '</span></div>' +
      '<div class="rjq-t">' + snippet(it.v.t, tokens) + '</div></div>';
  }
  function showList(on) {
    var l = D.getElementById('slist');
    if (!l) return;
    var card = l.closest ? l.closest('.card') : l.parentNode;
    if (card) card.style.display = on ? '' : 'none';
  }
  function reset() {
    lastQ = ''; seq++;
    if (inputEl) inputEl.value = '';
    if (clearEl) clearEl.style.display = 'none';
    if (outEl) outEl.innerHTML = '';
  }
  function goTo(n, v) {
    reset();
    jump(n, v);
  }

  function run(qRaw) {
    var raw = String(qRaw || '').trim();
    lastQ = raw;
    if (clearEl) clearEl.style.display = raw ? 'inline-block' : 'none';
    if (!raw) { paint(''); showList(true); return; }
    showList(false);
    var low = latin(raw).trim();
    var pair = low.match(/^(\d{1,3})\s*[:\-\/]\s*(\d{1,3})$/);
    if (pair) { goTo(+pair[1], +pair[2]); return; }
    var byName = low.match(/^(.+?)\s*[:\-]\s*(\d{1,3})$/) || low.match(/^(.+?)\s+(\d{1,3})$/);
    if (byName && norm(byName[1])) {
      var qn = norm(byName[1]).replace(/^سوره /, '');
      paint('<div class="rjq-note">بيدوّر…</div>', true);
      withData(function (data) {
        var hit = surahHits(data, qn, byName[1]);
        if (hit.length) goTo(hit[0].n, +byName[2]);
      }, function () { paint('<div class="rjq-note">مقدرتش أحمّل نص القرآن. افتح التطبيق مرة واحدة والنت شغال.</div>', true); });
      return;
    }
    var q = norm(raw).replace(/^سوره /, '');
    var my = ++seq;
    paint('<div class="rjq-note">بيدوّر…</div>', true);
    withData(function (data) {
      if (my !== seq) return;
      if (/^\d{1,3}$/.test(low)) {
        var num = +low;
        if (num >= 1 && num <= 114) {
          paint('<div class="rjq-note">سورة رقم ' + ar(num) + '</div>' + rowSurah(data[num - 1]));
          return;
        }
      }
      var surahs = surahHits(data, q, raw);
      var tokens = q ? q.split(' ').filter(function (t) { return t.length > 1 || /[\u0621-\u064A]/.test(t); }) : [];
      var vs = tokens.length ? verseHits(data, tokens, false) : { list: [], total: 0 };
      if (!vs.total && tokens.length) {
        var loose = tokens.map(skel).filter(function (t) { return t.length > 2; });
        if (loose.length === tokens.length) vs = verseHits(data, loose, true);
      }
      if (!surahs.length && !vs.total) {
        paint('<div class="rjq-note">مفيش نتيجة. جرّب كلمة تانية، أو اسم سورة، أو رقم زي ٢:٢٥٥.</div>', true);
        return;
      }
      var h = '';
      if (surahs.length) h += '<div class="rjq-sec">السور</div>' + surahs.map(rowSurah).join('');
      if (vs.total) {
        h += '<div class="rjq-sec">الآيات · ' + ar(vs.total) + ' نتيجة</div>';
        h += vs.list.slice(0, LIMIT).map(function (it) { return rowVerse(it, tokens); }).join('');
        if (vs.total > LIMIT) h += '<div class="rjq-more">فيه ' + ar(vs.total - LIMIT) + ' نتيجة كمان — قرّب الكلمة أكتر.</div>';
      }
      paint(h);
    }, function () {
      if (my !== seq) return;
      paint('<div class="rjq-note">مقدرتش أحمّل نص القرآن. افتح التطبيق مرة واحدة والنت شغال.</div>', true);
    });
  }

  /* ---------- الروحانة لآية معينة ---------- */
  function findVerse(v) {
    var i, tx = D.querySelectorAll('.mshaf-tx .an svg text');
    var want = ar(v);
    for (i = 0; i < tx.length; i++) if ((tx[i].textContent || '').trim() === want) return tx[i].parentNode.parentNode;
    var q = D.getElementById('qbody');
    if (q) {
      var sp = q.querySelectorAll('.q span');
      for (i = 0; i < sp.length; i++) {
        var t = (sp[i].textContent || '').replace(/\uFEFF/g, '').trim();
        if (t === '﴿' + v + '﴾') return sp[i];
      }
    }
    return null;
  }
  var tgtV = 0, tgtTimer = 0;
  function markTarget() {
    if (!tgtV) return null;
    var el = findVerse(tgtV);
    if (!el) return null;
    if (!el.classList.contains('rjq-target')) el.classList.add('rjq-target');
    return el;
  }
  function focusVerse(el) {
    try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
    markTarget();
    clearInterval(tgtTimer);
    var until = Date.now() + 6000;
    tgtTimer = setInterval(function () {
      if (Date.now() > until) {
        clearInterval(tgtTimer);
        var e = findVerse(tgtV);
        if (e) e.classList.remove('rjq-target');
        tgtV = 0;
        return;
      }
      var t = markTarget();
      if (t) {
        var r = t.getBoundingClientRect();
        if (r.bottom < 40 || r.top > (window.innerHeight - 40)) {
          try { t.scrollIntoView({ block: 'center' }); } catch (e3) {}
        }
      }
    }, 450);
  }
  function jump(n, v) {
    if (!(v >= 1) || v > 300 || n < 1 || n > 114) { try { window.toast('رقم الآية مش مظبوط'); } catch (e) {} return; }
    if (typeof window.openS !== 'function') return;
    tgtV = v;
    try { window.openS(n); } catch (e) { return; }
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var el = findVerse(v);
      if (el) { clearInterval(iv); focusVerse(el); }
      else if (tries > 40) { clearInterval(iv); tgtV = 0; try { window.toast('مفيش آية بالرقم ده في السورة'); } catch (e) {} }
    }, 120);
  }

  /* ---------- الشكل ---------- */
  function css() {
    if (D.getElementById('rjq-css')) return;
    var st = D.createElement('style');
    st.id = 'rjq-css';
    st.textContent = [
      '#rjq{margin:14px 0}',
      '#rjq .rjq-lbl{font-size:13px;color:var(--gold);font-weight:700;margin-bottom:8px}',
      '#rjq .rjq-in{position:relative}',
      '#rjq input{width:100%;padding:12px 44px 12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--input,#fffaf3);color:var(--txt);font:inherit;font-size:15px;margin:0;box-sizing:border-box}',
      '#rjq input::placeholder{color:var(--mut);opacity:.85}',
      '#rjq .rjq-x{position:absolute;top:50%;left:6px;transform:translateY(-50%);display:none;border:0;background:0 0;color:var(--mut);font:inherit;font-size:12px;font-weight:700;padding:8px 9px;cursor:pointer}',
      '#rjq .rjq-out{margin-top:2px}',
      '#rjq .rjq-out.rjq-empty{margin-top:10px}',
      '#rjq .rjq-note{font-size:13px;color:var(--mut);line-height:1.9;padding:4px 0}',
      '#rjq .rjq-sec{font-size:11.5px;font-weight:700;color:var(--mut);letter-spacing:.3px;margin:14px 0 0;padding-top:11px;border-top:1px solid var(--line)}',
      '#rjq .rjq-row{padding:10px 0;border-bottom:1px solid var(--line);cursor:pointer;-webkit-tap-highlight-color:transparent}',
      '#rjq .rjq-row:last-child{border-bottom:0}',
      '#rjq .rjq-row:active{opacity:.6}',
      '#rjq .rjq-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px}',
      '#rjq .rjq-h b{font-size:14px;color:var(--ink);font-weight:800}',
      '#rjq .rjq-h span{font-size:12px;color:var(--mut);flex:none}',
      '#rjq .rjq-t{font-family:"AmiriQuranRJ",Amiri,"Noto Naskh Arabic",serif;font-size:16px;line-height:2.1;color:var(--txt);margin-top:3px}',
      '#rjq .rjq-hit{color:var(--gold);font-weight:700}',
      '#rjq .rjq-more{font-size:12px;color:var(--mut);padding:10px 0 2px;line-height:1.8}',
      '.rjq-target{background:rgba(181,87,59,.2);border-radius:6px;transition:background .3s}'
    ].join('\n');
    D.head.appendChild(st);
  }

  function isQuranList() {
    try { return window.S && window.S.tab === 'quran' && !window.S.sur; } catch (e) { return false; }
  }

  function buildUI() {
    var app = D.getElementById('app');
    if (!app) return;
    var old = D.getElementById('rjq');
    var focused = D.activeElement && D.activeElement.id === 'rjq-i';
    if (old && old.parentNode) old.parentNode.removeChild(old);
    css();
    var host = D.createElement('div');
    host.id = 'rjq';
    host.className = 'card';
    host.innerHTML = '<div class="rjq-lbl">ابحث في القرآن</div>' +
      '<div class="rjq-in"><input id="rjq-i" type="text" inputmode="search" autocomplete="off" ' +
      'placeholder="كلمة، أو اسم سورة، أو ٢:٢٥٥" aria-label="ابحث في القرآن">' +
      '<button class="rjq-x" id="rjq-x" type="button">مسح</button></div>' +
      '<div class="rjq-out" id="rjq-o"></div>';
    var first = app.querySelector('.card');
    if (first && first.parentNode) first.parentNode.insertBefore(host, first); else app.appendChild(host);
    inputEl = D.getElementById('rjq-i');
    outEl = D.getElementById('rjq-o');
    clearEl = D.getElementById('rjq-x');
    if (!inputEl || !outEl) return;
    if (lastQ) inputEl.value = lastQ;
    inputEl.addEventListener('input', function () {
      clearTimeout(timer);
      var v = inputEl.value;
      if (clearEl) clearEl.style.display = v.trim() ? 'inline-block' : 'none';
      timer = setTimeout(function () { run(v); }, 230);
    });
    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); run(inputEl.value); }
    });
    if (clearEl) clearEl.addEventListener('click', function () {
      clearTimeout(timer); reset(); showList(true); try { inputEl.focus(); } catch (e) {}
    });
    outEl.addEventListener('click', function (e) {
      var r = e.target.closest ? e.target.closest('.rjq-row') : null;
      if (!r) return;
      var s = +r.getAttribute('data-s'), v = +r.getAttribute('data-v');
      if (r.getAttribute('data-k') === 'v' && v) goTo(s, v);
      else if (s && typeof window.openS === 'function') { reset(); window.openS(s); }
    });
    if (lastQ) { run(lastQ); if (focused) { try { inputEl.focus(); } catch (e) {} } }
    else showList(true);
  }

  var t = 0;
  function schedule() {
    if (t) return;
    t = setTimeout(function () {
      t = 0;
      try {
        if (!isQuranList()) {
          var h = D.getElementById('rjq');
          if (h && h.parentNode) h.parentNode.removeChild(h);
          inputEl = outEl = clearEl = null;
          showList(true);
          return;
        }
        if (D.getElementById('rjq')) return;
        buildUI();
      } catch (e) {}
    }, 70);
  }

  var seenSur = null, userMoved = false;
  ['wheel', 'touchmove', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function () { userMoved = true; }, { passive: true });
  });

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var before = seenSur;
      var r = R.apply(window, arguments);
      try { seenSur = window.S ? window.S.sur : null; } catch (e) { seenSur = null; }
      try {
        if (before && !seenSur) {
          userMoved = false;
          var top = function () {
            if (userMoved) return;
            try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) {} }
          };
          setTimeout(top, 40); setTimeout(top, 450); setTimeout(top, 1000);
        }
      } catch (e) {}
      schedule();
      return r;
    };
  }
  function boot() {
    var app = D.getElementById('app');
    if (app && window.MutationObserver) new MutationObserver(schedule).observe(app, { childList: true });
    schedule();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
