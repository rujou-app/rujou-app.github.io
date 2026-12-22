/* ============ حبكة — منطق الموقع ============ */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var WA = '201152080027';            // رقم استقبال الطلبات
  var SITE = 'حبكة';

  /* ---------- أدوات ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return Promise.resolve();
  }
  function waLink(text) {
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
  }

  /* ---------- الهيدر ---------- */
  function initHeader() {
    var burger = $('#burger'), nav = $('#nav');
    if (burger && nav) {
      burger.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      $$('a', nav).forEach(function (a) {
        a.addEventListener('click', function () { nav.classList.remove('open'); });
      });
    }
    var path = location.pathname.split('/').pop() || 'index.html';
    $$('#nav a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('?')[0];
      if (href === path) a.classList.add('on');
    });
  }

  /* ---------- ظهور تدريجي ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    els.forEach(function (e) { io.observe(e); });
    // شبكة أمان: لو المتصفح ما شغّلش الملاحظة لأي سبب، المحتوى يظهر بعد لحظة
    setTimeout(function () { els.forEach(function (e) { e.classList.add('in'); }); }, 1400);
  }

  /* ---------- البيانات ---------- */
  var worksPromise = null;
  function loadWorks() {
    if (worksPromise) return worksPromise;
    worksPromise = fetch('works.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('works'); return r.json(); })
      .then(function (d) { return (d.works || []).map(normalize); })
      .catch(function () { return []; });
    return worksPromise;
  }
  function normalize(w) {
    var o = Object.assign({}, w);
    o.statusLabel = o.status === 'sold' ? 'اتبيع' : (o.status === 'negotiating' ? 'تحت التفاوض' : 'متاح للتفاوض');
    o.statusClass = o.status === 'sold' ? 'ink' : (o.status === 'negotiating' ? 'warn' : 'ok');
    return o;
  }

  /* ---------- الكروت ---------- */
  function coverStyle(c) {
    var from = (c && c.from) || '#1b2731', to = (c && c.to) || '#0d1116';
    var motif = (c && c.motif) || 'linear-gradient(135deg, rgba(255,255,255,.12), transparent 60%)';
    return 'background-image:' + motif + ', linear-gradient(160deg,' + from + ',' + to + ');--motif:' + motif + ';';
  }
  function cardHTML(w) {
    var hasImg = !!w.coverImage;
    var media = hasImg
      ? '<img class="cv-img" src="' + esc(w.coverImage) + '" alt="غلاف ' + esc(w.title) + '" loading="lazy" decoding="async">'
      : '<h3 class="cv-title">' + esc(w.title) + '</h3>';
    return '' +
      '<article class="card">' +
        '<a class="cover' + (hasImg ? ' has-img' : '') + '" style="' + coverStyle(w.cover) + '" href="work.html?id=' + encodeURIComponent(w.id) + '" aria-label="' + esc(w.title) + '">' +
          '<span class="cv-type">' + esc(w.type) + '</span>' + media +
        '</a>' +
        '<div class="card-body">' +
          '<h3 class="card-title"><a href="work.html?id=' + encodeURIComponent(w.id) + '">' + esc(w.title) + '</a></h3>' +
          '<div class="chips"><span class="tag">' + esc(w.genre) + '</span><span class="badge ' + w.statusClass + '">' + esc(w.statusLabel) + '</span></div>' +
          '<p class="logline">' + esc(w.logline) + '</p>' +
          '<div class="card-foot"><span>' + esc(w.author && w.author.name || '') + '</span>' +
            '<a class="btn btn-line btn-sm" href="work.html?id=' + encodeURIComponent(w.id) + '">التفاصيل</a></div>' +
        '</div>' +
      '</article>';
  }
  function ctaTile() {
    return '<a class="card reveal" href="submit.html" style="justify-content:center;align-items:center;text-align:center;padding:34px 26px;background:linear-gradient(160deg,#fdfaf3,#f2e9d8);border-style:dashed">' +
      '<div style="font-family:Amiri,serif;font-size:1.5rem;line-height:1.4;margin-bottom:8px">مكانك هنا</div>' +
      '<p class="muted" style="font-size:.92rem;margin-bottom:16px">لو عندك رواية أو سيناريو، اعرض حقوقه من غير ما تنشر النص كامل.</p>' +
      '<span class="btn btn-sm">انشر عملك</span></a>';
  }

  /* ---------- الصفحة الرئيسية ---------- */
  function initHome() {
    var grid = $('#featured');
    if (!grid) return;
    loadWorks().then(function (list) {
      grid.innerHTML = list.slice(0, 3).map(cardHTML).join('') + ctaTile();
      initReveal();
    });
    var form = $('#hero-search');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var q = ($('#hero-q').value || '').trim();
        location.href = 'works.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      });
    }
  }

  /* ---------- صفحة الأعمال ---------- */
  function initWorks() {
    var grid = $('#works-grid');
    if (!grid) return;
    var state = { q: '', type: 'الكل', genre: 'الكل', rights: 'الكل' };
    var params = new URLSearchParams(location.search);
    if (params.get('q')) state.q = params.get('q');
    if (params.get('type')) state.type = params.get('type');

    loadWorks().then(function (list) {
      var types = ['الكل'].concat(uniq(list.map(function (w) { return w.type; })));
      var genres = ['الكل'].concat(uniq(list.map(function (w) { return w.genre; })));
      var rights = ['الكل'].concat(uniq([].concat.apply([], list.map(function (w) { return w.rights || []; }))));

      buildChips('#f-type', types, state.type, function (v) { state.type = v; render(); });
      buildChips('#f-genre', genres, state.genre, function (v) { state.genre = v; render(); });
      buildChips('#f-rights', rights, state.rights, function (v) { state.rights = v; render(); });

      var qInput = $('#q');
      if (qInput) {
        qInput.value = state.q;
        qInput.addEventListener('input', function () { state.q = qInput.value.trim(); render(); });
      }
      var count = $('#count');

      function render() {
        var q = state.q.toLowerCase();
        var out = list.filter(function (w) {
          if (state.type !== 'الكل' && w.type !== state.type) return false;
          if (state.genre !== 'الكل' && w.genre !== state.genre) return false;
          if (state.rights !== 'الكل' && (w.rights || []).indexOf(state.rights) === -1) return false;
          if (!q) return true;
          var hay = [w.title, w.logline, w.synopsis, w.genre, w.type, (w.author && w.author.name) || ''].join(' ').toLowerCase();
          return hay.indexOf(q) !== -1;
        });
        grid.innerHTML = out.length ? out.map(cardHTML).join('') : '<div class="empty">مفيش أعمال مطابقة للبحث. جرّب كلمة تانية، أو <a href="submit.html" style="text-decoration:underline">اعرض عملك</a>.</div>';
        if (count) count.textContent = out.length ? (out.length + ' عمل') : '';
        initReveal();
      }
      render();
    });

    function buildChips(sel, values, current, onPick) {
      var box = $(sel); if (!box) return;
      box.innerHTML = values.map(function (v) {
        return '<button type="button" class="chip' + (v === current ? ' on' : '') + '" data-v="' + esc(v) + '">' + esc(v) + '</button>';
      }).join('');
      $$('.chip', box).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.chip', box).forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
          onPick(b.getAttribute('data-v'));
        });
      });
    }
    function uniq(arr) {
      var seen = {}, out = [];
      arr.forEach(function (v) { if (v && !seen[v]) { seen[v] = 1; out.push(v); } });
      return out;
    }
  }

  /* ---------- صفحة العمل ---------- */
  function initWork() {
    var root = $('#work');
    if (!root) return;
    var id = new URLSearchParams(location.search).get('id');
    loadWorks().then(function (list) {
      var w = list.filter(function (x) { return x.id === id; })[0];
      if (!w) {
        root.innerHTML = '<div class="empty">العمل ده مش موجود أو اتشال. <a href="works.html" style="text-decoration:underline">ارجع للأعمال</a>.</div>';
        return;
      }
      document.title = w.title + ' — ' + SITE;
      var meta = w.details || {};
      var metaHTML = Object.keys(meta).map(function (k) {
        return '<div><dt>' + esc(k) + '</dt><dd>' + esc(meta[k]) + '</dd></div>';
      }).join('');
      var rightsHTML = (w.rights || []).map(function (r) { return '<span class="chip">' + esc(r) + '</span>'; }).join('');
      var existingHTML = (w.existing || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');

      root.innerHTML = '' +
        '<div class="work-hero">' +
          '<div>' +
            '<div class="work-cover' + (w.coverImage ? ' has-img' : '') + '" style="' + coverStyle(w.cover) + '">' +
              (w.coverImage ? '<img class="cv-img" src="' + esc(w.coverImage) + '" alt="غلاف ' + esc(w.title) + '" decoding="async">' : '<h1 class="cv-title">' + esc(w.title) + '</h1>') + '</div>' +
            '<div class="sticky-cta" style="margin-top:22px">' +
              '<a class="btn btn-gold" style="width:100%" href="request.html?work=' + encodeURIComponent(w.id) + '">اطلب الحقوق</a>' +
              '<button class="btn btn-line" id="share" style="width:100%;margin-top:10px" type="button">شارك العمل</button>' +
              '<button class="btn btn-line no-print" id="print-work" style="width:100%;margin-top:10px" type="button">اطبع بطاقة العمل</button>' +
              '<p class="tiny" style="margin:14px 0 0;line-height:1.7">المقتطف الكامل من أول فصل بيتبعت للمنتج بعد طلب مبدئي، مش بيتنشر على الموقع.</p>' +
            '</div>' +
          '</div>' +
          '<div class="work-head">' +
            '<p class="kicker">' + esc(w.type) + ' · ' + esc(w.genre) + '</p>' +
            '<h1>' + esc(w.title) + '</h1>' +
            '<p class="logline">' + esc(w.logline) + '</p>' +
            '<div class="chips"><span class="badge ' + w.statusClass + '">' + esc(w.statusLabel) + '</span>' +
              (w.size ? '<span class="tag">' + esc(w.size) + '</span>' : '') + '</div>' +
            '<dl class="meta-grid">' + metaHTML + '</dl>' +
            '<h3>الحقوق المتاحة</h3><div class="chips" style="margin-bottom:26px">' + rightsHTML + '</div>' +
            (existingHTML ? '<h3>الحكاية موجودة بالفعل في</h3><ul class="price-list" style="margin-bottom:26px">' + existingHTML + '</ul>' : '') +
            (w.adaptation ? '<h3>بطاقة الاقتباس</h3><dl class="meta-grid">' + Object.keys(w.adaptation).map(function (k) { return '<div><dt>' + esc(k) + '</dt><dd>' + esc(w.adaptation[k]) + '</dd></div>'; }).join('') + '</dl>' : '') +
            '<h3>النبذة</h3><p class="prose">' + esc(w.synopsis) + '</p>' +
            '<div class="author" style="margin-top:26px">' +
              '<div class="ava">' + esc((w.author && w.author.name || '؟').trim().charAt(0)) + '</div>' +
              '<div><strong>' + esc(w.author && w.author.name || '') + '</strong><div class="tiny">' + esc(w.author && w.author.bio || '') + '</div></div>' +
            '</div>' +
            '<div class="notice" style="margin-top:22px">' +
              '<strong>إزاي الاتفاق بيمشي:</strong> المنتج يطلب، الكاتب يوافق على المقتطف، وبعدها بيتفقوا على النطاق (سينما / تلفزيون / مسرح)، المدة، والمقابل. المنصة بتسهّل الوصول، والعقد بين الطرفين.' +
            '</div>' +
          '</div>' +
        '</div>';

      var pw = $('#print-work');
      if (pw) pw.addEventListener('click', function () { window.print(); });
      var share = $('#share');
      if (share) {
        share.addEventListener('click', function () {
          var url = location.href;
          if (navigator.share) {
            navigator.share({ title: w.title + ' — ' + SITE, url: url }).catch(function () {});
          } else {
            copy(url).then(function () { toast('اتنسخ لينك العمل'); });
          }
        });
      }
      initReveal();
    });
  }

  /* ---------- النماذج ---------- */
  function fieldValue(form, name) {
    var els = form.querySelectorAll('[name="' + name + '"]');
    if (!els.length) return '';
    if (els.length === 1 && els[0].type !== 'checkbox') return (els[0].value || '').trim();
    var vals = [];
    Array.prototype.forEach.call(els, function (el) {
      if (el.type === 'checkbox' && !el.checked) return;
      var v = (el.value || '').trim();
      if (v) vals.push(v);
    });
    return vals.join('، ');
  }
  function compose(form, kind, workTitle) {
    var lines = [];
    function add(label, value) { if (value) lines.push(label + ': ' + value); }
    if (kind === 'submit') {
      lines.push('طلب نشر عمل — ' + SITE);
      add('الاسم', fieldValue(form, 'name'));
      add('نوع العمل', fieldValue(form, 'type'));
      add('التصنيف', fieldValue(form, 'genre'));
      add('حجم العمل', fieldValue(form, 'size'));
      add('النبذة', fieldValue(form, 'logline'));
      add('الحقوق المطلوب بيعها', fieldValue(form, 'rights'));
      add('نُشر قبل كده', fieldValue(form, 'published'));
      add('التواصل', fieldValue(form, 'contact'));
      add('ملاحظات', fieldValue(form, 'notes'));
      lines.push('');
      if (window.__fingerprint) { lines.push(''); lines.push('بصمة النص: ' + window.__fingerprint); }
      lines.push('(هبعت ملف العمل هنا في نفس المحادثة)');
    } else {
      lines.push('طلب حقوق — ' + SITE);
      add('العمل', workTitle || fieldValue(form, 'work'));
      add('الاسم', fieldValue(form, 'name'));
      add('الجهة / الشركة', fieldValue(form, 'company'));
      add('نوع المشروع', fieldValue(form, 'project'));
      add('التوقيت المتوقع', fieldValue(form, 'timeline'));
      add('التواصل', fieldValue(form, 'contact'));
      add('الرسالة', fieldValue(form, 'message'));
      if (window.__termSheet) { lines.push(''); lines.push('شروط مبدئية:'); lines.push(window.__termSheet); }
    }
    return lines.join('\n').trim();
  }
  function initForm(kind) {
    var form = $('#form');
    if (!form) return;
    var workTitle = '';
    if (kind === 'request') {
      var id = new URLSearchParams(location.search).get('work');
      var slot = $('#work-name');
      if (id) {
        loadWorks().then(function (list) {
          var w = list.filter(function (x) { return x.id === id; })[0];
          if (w) {
            workTitle = w.title;
            if (slot) slot.textContent = w.title;
            var hidden = form.elements['work'];
            if (hidden) hidden.value = w.title;
          }
        });
      }
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = fieldValue(form, 'name');
      var contact = fieldValue(form, 'contact');
      if (!name || !contact) { toast('اكتب اسمك ووسيلة تواصل'); return; }
      var text = compose(form, kind, workTitle);
      var box = $('#result');
      if (box) {
        box.hidden = false;
        box.innerHTML = '<div class="panel" style="margin-top:6px">' +
          '<h3 style="margin-bottom:6px">الرسالة جاهزة</h3>' +
          '<p class="muted" style="font-size:.9rem">افتح واتساب وابعت الرسالة زي ما هي. لو حبيت تعدّل حاجة، عدّلها قبل الإرسال.</p>' +
          '<pre style="white-space:pre-wrap;font-family:inherit;font-size:.9rem;background:rgba(17,24,32,.05);padding:14px 16px;border-radius:2px;margin:0 0 16px">' + esc(text) + '</pre>' +
          '<div class="actions">' +
            '<a class="btn btn-gold" href="' + waLink(text) + '" target="_blank" rel="noopener">افتح واتساب وابعت</a>' +
            '<button class="btn btn-line" type="button" id="copy-msg">انسخ الرسالة</button>' +
          '</div></div>';
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var cp = $('#copy-msg');
        if (cp) cp.addEventListener('click', function () { copy(text).then(function () { toast('اتنسخت'); }); });
      } else {
        window.open(waLink(text), '_blank', 'noopener');
      }
    });
  }


  /* ---------- سبوت لايت الصفحة الرئيسية ---------- */
  function initSpotlight() {
    var box = $('#spotlight');
    if (!box) return;
    loadWorks().then(function (list) {
      var w = list[0];
      if (!w) return;
      box.innerHTML = '' +
        '<div class="spot">' +
          '<div class="spot-cover">' + (w.coverImage ? '<img src="' + esc(w.coverImage) + '" alt="غلاف ' + esc(w.title) + '" loading="lazy">' : '') + '</div>' +
          '<div class="spot-body">' +
            '<p class="kicker">العمل المميّز</p>' +
            '<h2>' + esc(w.title) + '</h2>' +
            '<p class="lead">' + esc(w.logline) + '</p>' +
            '<div class="spot-meta"><span>' + esc(w.type) + '</span><span>' + esc(w.genre) + '</span><span>' + esc(w.statusLabel) + '</span></div>' +
            '<div class="spot-actions">' +
              '<a class="btn btn-gold" href="work.html?id=' + encodeURIComponent(w.id) + '">شوف العمل</a>' +
              '<a class="btn btn-line" href="request.html?work=' + encodeURIComponent(w.id) + '" style="color:#f4ede1;border-color:rgba(244,237,225,.32)">اطلب الحقوق</a>' +
            '</div>' +
          '</div>' +
        '</div>';
    });
  }

  /* ---------- بصمة العمل ---------- */
  function initFingerprint() {
    var btn = $('#fp-run');
    if (!btn) return;
    var input = $('#fp-text'), out = $('#fp-out'), copyBtn = $('#fp-copy');
    btn.addEventListener('click', function () {
      var text = (input.value || '').trim();
      if (text.length < 40) { toast('الصق جزء من النص الأول (٤٠ حرف على الأقل)'); return; }
      var now = new Date();
      var stamp = now.toLocaleDateString('ar-EG') + ' — ' + now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
      var done = function (hex) {
        var code = hex;
        window.__fingerprint = code + ' — ' + stamp;
        out.hidden = false;
        out.innerHTML = '<div class="stamp" style="word-break:break-all">' + esc(code) + '</div>' +
          '<p class="tiny" style="margin:10px 0 0">اتحسبت في ' + esc(stamp) + ' من غير ما النص يتبعت لأي سيرفر. سجّل البصمة دي عندك: لو حد نازع في أولوية النص، هي دليلك.</p>';
        if (copyBtn) copyBtn.hidden = false;
        toast('البصمة اتجهزت');
      };
      if (window.crypto && crypto.subtle) {
        crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
          done(Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''));
        }).catch(function () { done(fallbackHash(text)); });
      } else { done(fallbackHash(text)); }
    });
    if (copyBtn) copyBtn.addEventListener('click', function () {
      if (window.__fingerprint) copy(window.__fingerprint).then(function () { toast('اتنسخت'); });
    });
  }
  function fallbackHash(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return ('0000000' + (h2 >>> 0).toString(16)).slice(-8) + ('0000000' + (h1 >>> 0).toString(16)).slice(-8);
  }

  /* ---------- ورقة اتفاق مبدئي ---------- */
  function initTermSheet() {
    var btn = $('#ts-run');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var scope = $('#ts-scope').value, term = $('#ts-term').value, pay = $('#ts-pay').value,
          share = ($('#ts-share').value || '').trim(), credit = $('#ts-credit').checked;
      var rows = [
        ['نطاق الحقوق', scope],
        ['المدة', term],
        ['المقابل', pay + (share && pay !== 'مبلغ مقطوع' ? ' — نسبة الكاتب ' + share + '٪' : '')],
        ['حق الإسناد', credit ? 'اسم الكاتب على العمل والتترات' : 'يُتفق عليه لاحقًا'],
        ['التعديلات', 'بموافقة الكاتب على التغييرات الجوهرية']
      ];
      var text = rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
      window.__termSheet = text;
      var box = $('#ts-out');
      box.hidden = false;
      box.innerHTML = '<div class="sheet">' +
        '<h4>ورقة اتفاق مبدئي</h4>' +
        '<p class="tiny" style="margin:0">حبكة — نقطة بداية للنقاش، مش عقد نهائي.</p>' +
        '<div class="rows">' + rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>' +
        '<div class="actions no-print" style="margin-top:18px">' +
          '<button class="btn btn-line btn-sm" type="button" id="ts-print">اطبع / احفظ PDF</button>' +
          '<button class="btn btn-line btn-sm" type="button" id="ts-copy">انسخ الشروط</button>' +
        '</div></div>';
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var p = $('#ts-print'), c = $('#ts-copy');
      if (p) p.addEventListener('click', function () { window.print(); });
      if (c) c.addEventListener('click', function () { copy(text).then(function () { toast('اتنسخت'); }); });
      toast('الورقة اتجهزت وهتتبعت مع الطلب');
    });
  }

  /* ---------- تشغيل ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    initReveal();
    var page = document.body.getAttribute('data-page');
    if (page === 'home') { initHome(); initSpotlight(); }
    if (page === 'works') initWorks();
    if (page === 'work') initWork();
    if (page === 'submit') { initForm('submit'); initFingerprint(); }
    if (page === 'request') { initForm('request'); initTermSheet(); }
    var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  });
})();
