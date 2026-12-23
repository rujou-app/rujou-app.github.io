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
          '<div class="card-tools">' +
            '<button class="fav-btn' + (favIds().indexOf(w.id) > -1 ? ' on' : '') + '" data-fav="' + esc(w.id) + '" type="button" aria-label="أضف للمفضلة" title="المفضلة">' + (favIds().indexOf(w.id) > -1 ? '★' : '☆') + '</button>' +
            '<label class="cmp-box"><input type="checkbox" data-cmp="' + esc(w.id) + '"' + (cmpIds().indexOf(w.id) > -1 ? ' checked' : '') + '> قارن</label>' +
          '</div>' +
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
    var state = { q: '', type: 'الكل', genre: 'الكل', rights: 'الكل', sort: '' };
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
      var sortSel = $('#sort');
      if (sortSel) {
        if (!sortSel.value && state.sort) sortSel.value = state.sort;
        state.sort = sortSel.value || '';
        sortSel.addEventListener('change', function () { state.sort = sortSel.value; render(); });
      }
      var saveBtn = $('#save-search');
      if (saveBtn) saveBtn.addEventListener('click', function () {
        LS.set('search', { q: state.q, type: state.type, genre: state.genre, rights: state.rights, sort: state.sort });
        toast('اتحفظ البحث، هنرجعك له تاني');
      });
      var clearBtn = $('#clear-search');
      if (clearBtn) clearBtn.addEventListener('click', function () { LS.set('search', null); toast('اتمسح البحث المحفوظ'); });

      function render() {
        var q = state.q.toLowerCase();
        var base = list.slice();
        if (state.sort === 'rights') base.sort(function (a, b) { return (b.rights || []).length - (a.rights || []).length; });
        if (state.sort === 'adapt') base.sort(function (a, b) { return Object.keys(b.adaptation || {}).length - Object.keys(a.adaptation || {}).length; });
        if (state.sort === 'title') base.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), 'ar'); });
        var out = base.filter(function (w) {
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
      var metaHTML = Object.keys(meta).filter(function (k) {
        return String(meta[k] == null ? '' : meta[k]).trim();
      }).map(function (k) {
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
              '<a class="btn btn-gold" style="width:100%" id="req-cta" href="' + reqHref(w) + '">اطلب الحقوق</a>' +
              '<p class="tiny" id="req-note" style="margin:10px 0 0;line-height:1.7">الطلب بيتم من حساب. سجّل دخول أو اعمل حساب في دقيقة، وبعدها نرجّعك لنفس الصفحة.</p>' +
              '<button class="btn btn-line" id="share" style="width:100%;margin-top:10px" type="button">شارك العمل</button>' +
              '<button class="btn btn-line no-print" id="print-work" style="width:100%;margin-top:10px" type="button">اطبع بطاقة العمل</button>' +
              '<button class="btn btn-line no-print" id="fav-work" style="width:100%;margin-top:10px" type="button">' + (favIds().indexOf(w.id) > -1 ? '★ في المفضلة' : '☆ أضف للمفضلة') + '</button>' +
              '<button class="btn btn-line no-print" id="sample-work" style="width:100%;margin-top:10px" type="button">اطلب عيّنة من النص</button>' +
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
        '</div>' +
        '<div class="cta-bar" id="cta-bar"><a class="btn btn-gold" id="cta-request" href="' + reqHref(w) + '">اطلب الحقوق</a></div>';

      document.body.classList.add('has-ctabar');
      function paintReq() {
        var href = reqHref(w);
        ['#req-cta', '#cta-request'].forEach(function (sel) {
          var el = $(sel);
          if (el) el.setAttribute('href', href);
        });
        var note = $('#req-note');
        if (note) note.hidden = signedIn();
      }
      paintReq();
      onAuth(function () { paintReq(); });

      var pw = $('#print-work');
      if (pw) pw.addEventListener('click', function () { window.print(); });
      var fw = $('#fav-work');
      if (fw) fw.addEventListener('click', function () {
        var on = toggleFav(w.id);
        fw.textContent = on ? '★ في المفضلة' : '☆ أضف للمفضلة';
        toast(on ? 'اتضاف للمفضلة' : 'اتشال من المفضلة');
      });
      var sw = $('#sample-work');
      if (sw) sw.addEventListener('click', function () {
        var msg = 'طلب عيّنة — ' + SITE + '\nالعمل: ' + w.title + '\nعايز أقرا مقتطف من أول فصل قبل ما أطلب الحقوق.';
        addOrder({ kind: 'عيّنة', work: w.title, at: new Date().toISOString(), text: msg });
        window.open(waLink(msg), '_blank', 'noopener');
        toast('اتسجل الطلب في «مفضلتي»');
      });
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
      add('اسم العمل', fieldValue(form, 'title'));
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
      var gate = $('#req-gate'), gateLink = $('#req-gate-link');
      function paintGate() {
        if (gate) gate.hidden = signedIn() || fbFailed;
        if (gateLink) gateLink.setAttribute('href', 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search));
      }
      paintGate();
      onAuth(function () { paintGate(); });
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
      if (kind === 'request' && !signedIn() && !fbFailed) {
        location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
        return;
      }
      var name = fieldValue(form, 'name');
      var contact = fieldValue(form, 'contact');
      if (!name || !contact) { toast('اكتب اسمك ووسيلة تواصل'); return; }
      var text = compose(form, kind, workTitle);
      addOrder({ kind: kind === 'request' ? 'طلب حقوق' : 'نشر عمل', work: workTitle || '—', at: new Date().toISOString(), text: text });
      if (kind === 'submit') { saveWork(form); } else { saveRequest(form, workTitle); }
      if (me()) {
        if (kind === 'request') {
          addNotif('request', 'طلبك على «' + (workTitle || 'عمل') + '» اتسجل', 'الرسالة اتجهزت وهتتبعت على واتساب. هنرجعلك أول ما الكاتب يوافق على المقتطف.', 'saved.html');
        } else {
          addNotif('platform', 'استلمنا عملك الجديد', 'عملك اتسجل وهو قيد المراجعة. هنرجعلك على وسيلة التواصل اللي كتبتها.', 'saved.html');
        }
      }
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
        ['التعديلات', 'بموافقة الكاتب على التغييرات الجوهرية'],
        ['توزيع المقابل', 'الكاتب ٨٠٪ — المنصة ٢٠٪']
      ];
      var valEl = $('#ts-value');
      var val = valEl ? parseFloat((valEl.value || '').replace(/[^0-9.]/g, '')) : NaN;
      if (!isNaN(val) && val > 0) {
        rows.push(['قيمة الصفقة التقديرية', val.toLocaleString('ar-EG')]);
        rows.push(['عمولة المنصة (٢٠٪)', (val * 0.2).toLocaleString('ar-EG')]);
        rows.push(['صافي الكاتب (٨٠٪)', (val * 0.8).toLocaleString('ar-EG')]);
      }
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

  /* ---------- تخزين محلي ---------- */
  var LS = {
    get: function (k, d) {
      try { var v = JSON.parse(localStorage.getItem('habka:' + k)); return v == null ? d : v; }
      catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem('habka:' + k, JSON.stringify(v)); } catch (e) {} }
  };
  function favIds() { var a = LS.get('fav', []); return Object.prototype.toString.call(a) === '[object Array]' ? a : []; }
  function cmpIds() { var a = LS.get('cmp', []); return Object.prototype.toString.call(a) === '[object Array]' ? a : []; }
  function toggleFav(id) {
    var a = favIds(), i = a.indexOf(id), on;
    if (i > -1) { a.splice(i, 1); on = false; } else { a.push(id); on = true; }
    if (typeof saveFavs === 'function') { saveFavs(a); } else { LS.set('fav', a); }
    paintCmpBar(); return on;
  }
  function toggleCmp(id, force) {
    var a = cmpIds(), i = a.indexOf(id);
    if (force === true && i === -1) { a.push(id); }
    else if (force === false && i > -1) { a.splice(i, 1); }
    else if (i > -1) { a.splice(i, 1); }
    else { if (a.length >= 3) a.shift(); a.push(id); }
    LS.set('cmp', a); paintCmpBar(); return a;
  }
  function addOrder(o) { var a = LS.get('orders', []); a.unshift(o); LS.set('orders', a.slice(0, 60)); }
  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleDateString('ar-EG') + ' — ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return iso; }
  }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);
    a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }

  /* ---------- أدوات عامة في كل صفحة ---------- */
  function paintCmpBar() {
    var bar = $('#cmp-bar');
    if (!bar) return;
    var n = cmpIds().length;
    bar.hidden = n === 0;
    document.body.classList.toggle('has-cmp', n > 0);
    if (n) {
      bar.innerHTML = '<span>اخترت ' + n + ' للمقارنة</span>' +
        '<a class="btn btn-sm btn-gold" href="compare.html">قارن الأعمال</a>' +
        '<button class="btn btn-sm btn-line" type="button" id="cmp-clear">امسح</button>';
      var c = $('#cmp-clear');
      if (c) c.addEventListener('click', function () { LS.set('cmp', []); paintCmpBar(); syncCmpBoxes(); });
    }
  }
  function syncCmpBoxes() {
    $$('[data-cmp]').forEach(function (b) { b.checked = cmpIds().indexOf(b.getAttribute('data-cmp')) > -1; });
    $$('[data-fav]').forEach(function (b) {
      var on = favIds().indexOf(b.getAttribute('data-fav')) > -1;
      b.classList.toggle('on', on); b.textContent = on ? '★' : '☆';
    });
  }
  function initGlobalTools() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute) return;
      var fav = t.getAttribute('data-fav');
      if (fav) {
        e.preventDefault();
        var on = toggleFav(fav);
        t.classList.toggle('on', on); t.textContent = on ? '★' : '☆';
        toast(on ? 'اتضاف للمفضلة' : 'اتشال من المفضلة');
      }
    });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-cmp')) { toggleCmp(t.getAttribute('data-cmp')); }
    });
    initAcct();
    paintCmpBar();
  }

  /* ---------- أدوات الكاتب ---------- */
  function textStats(t) {
    var words = (t.trim().match(/[^\s]+/g) || []).length;
    var chars = t.replace(/\s/g, '').length;
    var lines = t.split(/\n/).filter(function (l) { return l.trim(); });
    var dialogue = lines.filter(function (l) {
      return /^\s*[-–—]/.test(l) || /[«"]/.test(l) || /^\s*[\u0600-\u06FF\s]{0,14}:/.test(l);
    }).length;
    return {
      words: words,
      chars: chars,
      pages: Math.max(1, Math.ceil(words / 250)),
      read: Math.max(1, Math.ceil(words / 200)),
      dialogue: lines.length ? Math.round((dialogue / lines.length) * 100) : 0
    };
  }
  function initWriter() {
    var ta = $('#w-text');
    var stats = $('#w-stats');
    function paint() {
      var st = textStats(ta.value || '');
      stats.innerHTML = [
        ['كلمة', st.words], ['حرف', st.chars], ['صفحة (٢٥٠ كلمة)', st.pages],
        ['دقيقة قراءة', st.read], ['نسبة الحوار', st.dialogue + '٪']
      ].map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('');
    }
    ta.addEventListener('input', paint);
    paint();

    $('#w-print').addEventListener('click', function () {
      var text = (ta.value || '').trim();
      if (text.length < 40) { toast('الصق نص الأول'); return; }
      var title = ($('#w-title').value || '').trim() || 'بدون عنوان';
      var author = ($('#w-author').value || '').trim() || '—';
      var paras = text.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
      var pages = [], cur = [], count = 0;
      paras.forEach(function (p) {
        var w = (p.match(/[^\s]+/g) || []).length;
        if (count + w > 250 && cur.length) { pages.push(cur); cur = []; count = 0; }
        cur.push(p); count += w;
      });
      if (cur.length) pages.push(cur);
      var box = $('#w-pages');
      box.innerHTML = pages.map(function (ps, i) {
        return '<article class="ms-page">' +
          '<header><span>' + esc(title) + '</span><span>' + esc(author) + '</span></header>' +
          '<div class="ms-body">' + ps.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
          '<footer>' + (i + 1) + ' / ' + pages.length + '</footer></article>';
      }).join('');
      box.hidden = false;
      document.body.classList.add('printing-ms');
      window.print();
      setTimeout(function () { document.body.classList.remove('printing-ms'); }, 400);
    });

    $('#w-fp').addEventListener('click', function () {
      var text = (ta.value || '').trim();
      if (text.length < 40) { toast('الصق ٤٠ حرف على الأقل'); return; }
      var title = ($('#w-title').value || '').trim() || 'نص بدون عنوان';
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        var rec = { hash: hex, title: title, at: new Date().toISOString(), words: textStats(text).words };
        var all = LS.get('fps', []); all.unshift(rec); LS.set('fps', all.slice(0, 40));
        paintFps();
        toast('اتحسبت واتسجلت');
      }).catch(function () { toast('المتصفح مش داعم الحساب هنا'); });
    });
    $('#w-verify').addEventListener('click', function () {
      var text = (ta.value || '').trim();
      var hash = ($('#w-hash').value || '').trim().toLowerCase().replace(/\s/g, '');
      if (!text || !hash) { toast('الصق النص والبصمة'); return; }
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        var out = $('#w-verify-out');
        out.hidden = false;
        out.innerHTML = hex === hash
          ? '<div class="notice ok"><strong>مطابقة.</strong> النص ده هو نفسه اللي اتحسبت له البصمة، من غير أي تعديل.</div>'
          : '<div class="notice warn"><strong>مش مطابقة.</strong> النص اتغير عن النسخة اللي اتحسبت لها البصمة، أو البصمة لنص تاني.</div>';
      });
    });
    $('#w-fp-export').addEventListener('click', function () {
      var all = LS.get('fps', []);
      if (!all.length) { toast('مفيش بصمات محفوظة'); return; }
      download('habka-fingerprints.txt', all.map(function (r) {
        return r.title + ' | ' + r.hash + ' | ' + fmtDate(r.at) + ' | ' + r.words + ' كلمة';
      }).join('\n'));
    });
    function paintFps() {
      var all = LS.get('fps', []), box = $('#w-fps');
      if (!all.length) { box.innerHTML = '<p class="muted">لسه مفيش بصمات محفوظة على الجهاز ده.</p>'; return; }
      box.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>العمل</th><th>البصمة</th><th>التاريخ</th><th></th></tr></thead><tbody>' +
        all.map(function (r, i) {
          return '<tr><td>' + esc(r.title) + '</td><td class="mono">' + esc(r.hash.slice(0, 24)) + '…</td><td class="tiny">' + esc(fmtDate(r.at)) + '</td>' +
            '<td><button class="btn btn-line btn-xs" data-fp-del="' + i + '" type="button">حذف</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      $$('[data-fp-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          var all2 = LS.get('fps', []); all2.splice(parseInt(b.getAttribute('data-fp-del'), 10), 1);
          LS.set('fps', all2); paintFps();
        });
      });
    }
    paintFps();

    $('#w-card').addEventListener('click', function () {
      var name = ($('#w-author').value || '').trim() || ($('#w-title').value || '').trim();
      if (!name) { toast('اكتب الاسم الأول'); return; }
      var bio = ($('#w-bio').value || '').trim();
      var contact = ($('#w-contact').value || '').trim();
      var box = $('#w-card-out');
      box.hidden = false;
      box.innerHTML = '<div class="author-card"><div class="ac-head"><span class="ac-mark">حبكة</span><span>بطاقة كاتب</span></div>' +
        '<h3>' + esc(name) + '</h3>' + (bio ? '<p>' + esc(bio) + '</p>' : '') +
        (contact ? '<p class="tiny">' + esc(contact) + '</p>' : '') +
        '<div class="ac-foot">' + esc(SITE) + ' — منصة حقوق النصوص العربية</div></div>' +
        '<div class="actions no-print" style="margin-top:14px"><button class="btn btn-line btn-sm" id="w-card-print" type="button">اطبع البطاقة</button></div>';
      var p = $('#w-card-print');
      if (p) p.addEventListener('click', function () { window.print(); });
    });
  }

  /* ---------- مفضلتي وسجل الطلبات ---------- */
  function initSaved() {
    var favBox = $('#fav-list'), ordBox = $('#ord-list');
    loadWorks().then(function (list) {
      var ids = favIds();
      var mine = list.filter(function (w) { return ids.indexOf(w.id) > -1; });
      if (!mine.length) {
        favBox.innerHTML = '<div class="empty">مفيش أعمال في المفضلة. <a href="works.html" style="text-decoration:underline">اتفرج على الأعمال</a> وعلّم على اللي يعجبك.</div>';
      } else {
        favBox.innerHTML = mine.map(cardHTML).join('');
      }
      initReveal();
    });
    function paintOrders() {
      var all = LS.get('orders', []);
      if (!all.length) { ordBox.innerHTML = '<p class="muted">لسه مفيش طلبات مسجلة على الجهاز ده.</p>'; return; }
      ordBox.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>النوع</th><th>العمل</th><th>التاريخ</th><th>الرسالة</th></tr></thead><tbody>' +
        all.map(function (o) {
          return '<tr><td>' + esc(o.kind || '') + '</td><td>' + esc(o.work || '') + '</td><td class="tiny">' + esc(fmtDate(o.at)) + '</td>' +
            '<td><button class="btn btn-line btn-xs" data-ord="' + esc(o.at) + '" type="button">شوف</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      $$('[data-ord]').forEach(function (b) {
        b.addEventListener('click', function () {
          var o = LS.get('orders', []).filter(function (x) { return x.at === b.getAttribute('data-ord'); })[0];
          if (!o) return;
          var box = $('#ord-view');
          box.hidden = false;
          box.innerHTML = '<pre style="white-space:pre-wrap;font-family:inherit;font-size:.9rem;background:rgba(17,24,32,.05);padding:14px 16px;border-radius:2px">' + esc(o.text || '') + '</pre>' +
            '<div class="actions"><button class="btn btn-line btn-sm" id="ord-copy" type="button">انسخ</button>' +
            '<a class="btn btn-sm btn-gold" href="' + waLink(o.text || '') + '" target="_blank" rel="noopener">افتح واتساب</a></div>';
          var c = $('#ord-copy');
          if (c) c.addEventListener('click', function () { copy(o.text || '').then(function () { toast('اتنسخت'); }); });
        });
      });
    }
    paintOrders();
    $('#ord-export').addEventListener('click', function () {
      var all = LS.get('orders', []);
      if (!all.length) { toast('مفيش طلبات'); return; }
      download('habka-orders.csv', 'النوع,العمل,التاريخ\n' + all.map(function (o) {
        return '"' + (o.kind || '') + '","' + (o.work || '') + '","' + fmtDate(o.at) + '"';
      }).join('\n'));
    });
    $('#ord-print').addEventListener('click', function () { window.print(); });
  }

  /* ---------- مقارنة الأعمال ---------- */
  function initCompare() {
    var box = $('#cmp-out');
    var ids = cmpIds();
    loadWorks().then(function (list) {
      var sel = list.filter(function (w) { return ids.indexOf(w.id) > -1; });
      if (!sel.length) {
        box.innerHTML = '<div class="empty">اختار عملين أو تلاتة من <a href="works.html" style="text-decoration:underline">الأعمال</a> بعلامة «قارن»، وهتلاقيهم هنا جنب بعض.</div>';
        return;
      }
      var rows = [
        ['النوع', function (w) { return w.type; }],
        ['التصنيف', function (w) { return w.genre; }],
        ['حالة الحقوق', function (w) { return w.statusLabel || '—'; }],
        ['حجم العمل', function (w) { return w.size || '—'; }],
        ['الحقوق المتاحة', function (w) { return (w.rights || []).join(' · '); }],
        ['الجمهور', function (w) { return (w.details && w.details['الجمهور']) || '—'; }],
        ['اللغة', function (w) { return (w.details && w.details['اللغة']) || '—'; }],
        ['جاهزية الاقتباس', function (w) { return (w.adaptation && (w.adaptation['جاهز للاقتباس'] || w.adaptation['مستوى الإنتاج'])) || '—'; }],
        ['الكاتب', function (w) { return (w.author && w.author.name) || '—'; }]
      ];
      box.innerHTML = '<div class="tbl-wrap"><table class="tbl cmp"><thead><tr><th></th>' +
        sel.map(function (w) { return '<th><a href="work.html?id=' + encodeURIComponent(w.id) + '">' + esc(w.title) + '</a></th>'; }).join('') +
        '</tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><th>' + esc(r[0]) + '</th>' + sel.map(function (w) { return '<td>' + esc(r[1](w)) + '</td>'; }).join('') + '</tr>';
        }).join('') +
        '<tr><th>النبذة</th>' + sel.map(function (w) { return '<td class="tiny">' + esc(w.logline) + '</td>'; }).join('') + '</tr>' +
        '</tbody></table></div>' +
        '<div class="actions no-print" style="margin-top:18px"><button class="btn btn-line btn-sm" id="cmp-print" type="button">اطبع المقارنة</button>' +
        '<button class="btn btn-line btn-sm" id="cmp-reset" type="button">امسح الاختيار</button></div>';
      var p = $('#cmp-print'); if (p) p.addEventListener('click', function () { window.print(); });
      var r = $('#cmp-reset');
      if (r) r.addEventListener('click', function () { LS.set('cmp', []); location.reload(); });
    });
  }

  /* ---------- لوحة المنصة ---------- */
  /* ---------- لوحة الإدارة ---------- */
  function saveWork(form) {
    if (!fbUser || !fbDb) return;
    var title = (fieldValue(form, 'title') || '').trim();
    if (!title) return;
    fbDb.collection('works').add({
      title: title,
      logline: fieldValue(form, 'logline') || '',
      type: fieldValue(form, 'type') || '',
      genre: fieldValue(form, 'genre') || '',
      size: fieldValue(form, 'size') || '',
      published: fieldValue(form, 'published') || '',
      rights: fieldValue(form, 'rights') || '',
      notes: fieldValue(form, 'notes') || '',
      contact: fieldValue(form, 'contact') || '',
      authorName: fieldValue(form, 'name') || '',
      ownerId: fbUser.uid,
      status: 'pending',
      createdAt: new Date().toISOString()
    }).catch(function () {});
  }

  function saveRequest(form, workTitle) {
    if (!fbUser || !fbDb) return;
    var base = {
      work: workTitle || fieldValue(form, 'work') || '',
      name: fieldValue(form, 'name') || '',
      company: fieldValue(form, 'company') || '',
      project: fieldValue(form, 'project') || '',
      timeline: fieldValue(form, 'timeline') || '',
      contact: fieldValue(form, 'contact') || '',
      message: fieldValue(form, 'message') || '',
      requesterId: fbUser.uid,
      status: 'جديد',
      createdAt: new Date().toISOString()
    };
    if (!base.work) return;
    fbDb.collection('works').where('title', '==', base.work).limit(1).get().then(function (qs) {
      if (!qs.empty) base.ownerId = qs.docs[0].data().ownerId || '';
      return fbDb.collection('requests').add(base);
    }).catch(function () {});
  }

  function initAdminPanel() {
    var tabs = $$('.adm-tab'), panes = $$('.adm-pane');
    function openTab(name) {
      tabs.forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-tab') === name); });
      panes.forEach(function (p) { p.classList.toggle('on', p.id === 'pane-' + name); });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var n = t.getAttribute('data-tab');
        openTab(n);
        try { history.replaceState(null, '', '#' + n); } catch (e) {}
      });
    });
    var hh = (location.hash || '').replace('#', '');
    if (hh && document.getElementById('pane-' + hh)) openTab(hh);

    var who = $('#adm-who');
    function paintWho() {
      if (!who) return;
      if (fbUser) {
        var nm = (PROF && PROF.name) ? PROF.name : (fbUser.email || 'حسابك');
        who.innerHTML = 'مسجل دخول: <b>' + esc(nm) + '</b> · <a href="settings.html">إعدادات الحساب</a>';
      }
      else who.innerHTML = 'مش مسجل دخول · <a href="login.html?next=owner.html">سجّل دخول</a> عشان تشوفي الطلبات الواردة';
    }
    paintWho();

    var WORKS = [], REQS = [], filter = 'all', term = '';

    function fmtWhen(v) {
      if (!v) return '—';
      var d = (typeof v === 'string') ? new Date(v) : (v && v.toDate ? v.toDate() : new Date(v));
      if (isNaN(d.getTime())) return '—';
      try { return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return '—'; }
    }

    function workRow(w) {
      var st = (w.status === 'pending') ? '<span class="badge warn">بانتظار المراجعة</span>' : '<span class="badge ok">منشور</span>';
      var meta = [w.authorName || '—', [w.type, w.genre].filter(Boolean).join(' · '), fmtWhen(w.createdAt)].filter(Boolean);
      return '<div class="adm-row"><div>' +
        '<p class="t">' + esc(w.title || 'بدون عنوان') + '</p>' +
        '<p class="m">' + meta.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + st + '</p>' +
        '</div><div class="acts">' +
        '<button class="btn btn-line btn-xs" type="button" data-reply="' + esc(w.id || '') + '">رد جاهز</button>' +
        '<button class="btn btn-line btn-xs" type="button" data-copy="' + esc(w.id || '') + '">نسخ التفاصيل</button>' +
        '</div></div>';
    }

    function visibleWorks() {
      return WORKS.filter(function (w) {
        if (filter === 'pending' && w.status !== 'pending') return false;
        if (filter === 'live' && w.status === 'pending') return false;
        if (term) {
          var t = ((w.title || '') + ' ' + (w.authorName || '') + ' ' + (w.genre || '')).toLowerCase();
          if (t.indexOf(term) === -1) return false;
        }
        return true;
      });
    }

    function renderWorks() {
      var b = $('#adm-works'); if (!b) return;
      var list = visibleWorks();
      b.innerHTML = list.length ? list.map(workRow).join('') : '<p class="muted">مفيش أعمال في القسم ده لسه.</p>';
    }

    function renderLatest() {
      var b = $('#adm-latest'); if (!b) return;
      var list = WORKS.slice(0, 5);
      b.innerHTML = list.length ? list.map(workRow).join('') : '<p class="muted">مفيش أعمال وصلت لسه. أول ما حد ينشر عمل من حسابه هيظهر هنا.</p>';
    }

    function paintStats() {
      var b = $('#adm-stats'); if (!b) return;
      var pending = WORKS.filter(function (w) { return w.status === 'pending'; }).length;
      var deals = LS.get('deals', []), tot = 0;
      deals.forEach(function (d) { tot += Number(d.value) || 0; });
      var cards = [
        { k: 'بانتظار المراجعة', v: pending, i: 'أعمال مستنية قرارك' },
        { k: 'كل الأعمال', v: WORKS.length, i: 'مسجلة على المنصة' },
        { k: 'طلبات الحقوق', v: REQS.length, i: 'موجهة ليك' },
        { k: 'الصفقات المسجلة', v: deals.length, i: 'عمولة ٢٠٪: ' + Math.round(tot * 0.2).toLocaleString('ar-EG') }
      ];
      b.innerHTML = cards.map(function (c) {
        return '<div class="adm-stat"><span>' + c.k + '</span><b>' + Number(c.v).toLocaleString('ar-EG') + '</b><i>' + c.i + '</i></div>';
      }).join('');
    }

    function renderReqs() {
      var b = $('#adm-requests'); if (!b) return;
      var c = $('#adm-req-count'); if (c) c.textContent = Number(REQS.length).toLocaleString('ar-EG');
      if (!fbUser) { b.innerHTML = '<p class="muted">سجّل دخول عشان تشوفي الطلبات الموجهة ليك.</p>'; return; }
      if (!REQS.length) { b.innerHTML = '<p class="muted">مفيش طلبات حقوق موجهة ليك لحد دلوقتي.</p>'; return; }
      b.innerHTML = REQS.map(function (r) {
        var phone = String(r.contact || '').replace(/[^\d+]/g, '').replace(/^\+/, '');
        var meta = [r.name || '—', r.company || '', fmtWhen(r.createdAt)].filter(Boolean);
        return '<div class="adm-row"><div><p class="t">' + esc(r.work || 'عمل') + '</p>' +
          '<p class="m">' + meta.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') +
          '<span class="badge ink">' + esc(r.status || 'جديد') + '</span></p></div>' +
          '<div class="acts">' + (phone ? '<a class="btn btn-line btn-xs" href="https://wa.me/' + esc(phone) + '" target="_blank" rel="noopener">واتساب</a>' : '') + '</div></div>';
      }).join('');
    }

    function loadAll() {
      fbBoot().then(function () {
        paintWho();
        if (!fbDb) { var b = $('#adm-works'); if (b) b.innerHTML = '<p class="muted">مش قادر أوصل لقاعدة البيانات دلوقتي.</p>'; return; }
        fbDb.collection('works').orderBy('createdAt', 'desc').limit(100).get().then(function (qs) {
          WORKS = [];
          qs.forEach(function (d) { var o = d.data() || {}; o.id = d.id; WORKS.push(o); });
          paintStats(); renderWorks(); renderLatest();
        }).catch(function () {
          var b = $('#adm-works'); if (b) b.innerHTML = '<p class="muted">مش قادر أقرا الأعمال دلوقتي. جرّب تحديث الصفحة.</p>';
        });
        if (fbUser) {
          fbDb.collection('requests').where('ownerId', '==', fbUser.uid).limit(100).get().then(function (qs) {
            REQS = [];
            qs.forEach(function (d) { var o = d.data() || {}; o.id = d.id; REQS.push(o); });
            paintStats(); renderReqs();
          }).catch(function () { renderReqs(); });
        } else { REQS = []; paintStats(); renderReqs(); }
      });
    }

    function handleRowClick(e) {
      var b = e.target.closest('[data-reply],[data-copy]'); if (!b) return;
      var id = b.getAttribute('data-reply') || b.getAttribute('data-copy');
      var w = WORKS.filter(function (x) { return x.id === id; })[0]; if (!w) return;
      if (b.hasAttribute('data-reply')) {
        if ($('#o-work')) $('#o-work').value = w.title || '';
        if ($('#o-name')) $('#o-name').value = w.authorName || '';
        var sel = $('#o-tpl'); if (sel) sel.dispatchEvent(new Event('change', { bubbles: true }));
        openTab('tools');
        toast('الرد اتجهّز في تبويب الأدوات');
      } else {
        var txt = 'العمل: ' + (w.title || '') + '\nالكاتب: ' + (w.authorName || '') +
          '\nالنوع: ' + (w.type || '') + ' · ' + (w.genre || '') +
          '\nالحجم: ' + (w.size || '') +
          '\nالنبذة: ' + (w.logline || '') +
          '\nالتواصل: ' + (w.contact || '') +
          '\nالحقوق: ' + (w.rights || '');
        copy(txt).then(function () { toast('اتنسخت تفاصيل العمل'); });
      }
    }
    var wbox = $('#adm-works'); if (wbox) wbox.addEventListener('click', handleRowClick);
    var lbox = $('#adm-latest'); if (lbox) lbox.addEventListener('click', handleRowClick);

    $$('#adm-filter .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('#adm-filter .chip').forEach(function (x) { x.classList.toggle('on', x === c); });
        filter = c.getAttribute('data-f'); renderWorks();
      });
    });
    var search = $('#adm-search');
    if (search) search.addEventListener('input', function () { term = (search.value || '').trim().toLowerCase(); renderWorks(); });
    var rf = $('#adm-refresh');
    if (rf) rf.addEventListener('click', function () { toast('بيحدّث…'); loadAll(); });

    var seenAuth = false;
    onAuth(function () { paintWho(); if (seenAuth) loadAll(); seenAuth = true; });
    loadAll();
  }

  function initOwner() {
    var tpl = {
      accept: 'أهلاً {اسم}،\nشكرًا إنك بعت «{عمل}». قرينا النبذة وعايزين نكمل.\nهنبعتلك مقتطف من أول فصل، ولو مناسب ليك نتفق على النطاق والمدة والمقابل.\nتحياتي — حبكة',
      sample: 'أهلاً {اسم}،\nبنشكرك على عرض «{عمل}».\nقبل ما نبدأ، ممكن تبعتلنا مقتطف من أول فصل (٥–١٠ صفحات) عشان نعرضه على المنتجين المهتمين بنفس التصنيف؟\nتحياتي — حبكة',
      later: 'أهلاً {اسم}،\nوصلنا «{عمل}» وهو مسجل عندنا.\nمفيش طلب مناسب في الوقت الحالي، وهنرجعلك أول ما يظهر منتج مهتم.\nتحياتي — حبكة',
      no: 'أهلاً {اسم}،\nشكرًا على ثقتك وعرض «{عمل}».\nالنص مش مناسب لاحتياجاتنا الحالية، وده مش تقييم لقيمته. لو عندك عمل تاني يسعدنا نقراه.\nتحياتي — حبكة'
    };
    function paintTpl() {
      var t = tpl[$('#o-tpl').value] || '';
      t = t.replace(/\{اسم\}/g, ($('#o-name').value || '').trim() || 'الكاتب')
           .replace(/\{عمل\}/g, ($('#o-work').value || '').trim() || 'العمل');
      $('#o-tpl-out').value = t;
    }
    ['#o-tpl', '#o-name', '#o-work'].forEach(function (sel) {
      var el = $(sel); if (el) el.addEventListener('input', paintTpl); if (el) el.addEventListener('change', paintTpl);
    });
    paintTpl();
    $('#o-tpl-copy').addEventListener('click', function () {
      copy($('#o-tpl-out').value).then(function () { toast('اتنسخت'); });
    });
    $('#o-tpl-wa').addEventListener('click', function () {
      window.open(waLink($('#o-tpl-out').value), '_blank', 'noopener');
    });

    var checks = ['الملكية موثقة (العمل بتاعه أو مشترك بموافقة)', 'البصمة أو نسخة بتاريخ محفوظة', 'النبذة مكتوبة من غير حرق للنهاية', 'الحقوق المتاحة محددة بوضوح', 'الجهة اتأكدت إنها مش جهة وهمية', 'المقتطف جاهز للإرسال بعد الموافقة'];
    var done = LS.get('checklist', []);
    var cl = $('#o-check');
    cl.innerHTML = checks.map(function (c, i) {
      return '<label class="check-row"><input type="checkbox" data-check="' + i + '"' + (done.indexOf(i) > -1 ? ' checked' : '') + '><span>' + esc(c) + '</span></label>';
    }).join('');
    cl.addEventListener('change', function (e) {
      var i = parseInt(e.target.getAttribute('data-check'), 10);
      var d = LS.get('checklist', []);
      if (e.target.checked) { if (d.indexOf(i) === -1) d.push(i); } else { d = d.filter(function (x) { return x !== i; }); }
      LS.set('checklist', d);
    });

    function offerVal(i) {
      var fee = parseFloat(($('#of-fee-' + i).value || '0')) || 0;
      var share = parseFloat(($('#of-share-' + i).value || '0')) || 0;
      var rev = parseFloat(($('#of-rev').value || '0')) || 0;
      return fee + share * rev / 100;
    }
    function paintOffers() {
      var vals = [0, 1, 2].map(offerVal);
      var best = Math.max.apply(null, vals);
      var box = $('#of-out');
      box.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>العرض</th><th>مقدم</th><th>نسبة ٪</th><th>القيمة التقديرية</th><th></th></tr></thead><tbody>' +
        vals.map(function (v, i) {
          var fee = $('#of-fee-' + i).value || '—', sh = $('#of-share-' + i).value || '—';
          return '<tr><td>عرض ' + (i + 1) + '</td><td>' + esc(fee) + '</td><td>' + esc(sh) + '</td><td><b>' + (v ? v.toFixed(0) : '—') + '</b></td>' +
            '<td>' + (v && v === best ? '<span class="badge ok">الأعلى تقديرًا</span>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<p class="tiny" style="margin-top:12px">القيمة التقديرية = المقدم + (نسبة الكاتب × الإيراد المتوقع). ده رقم حسابي للمقارنة بس، مش تقييم سوقي.</p>';
    }
    $$('[data-offer]').forEach(function (el) { el.addEventListener('input', paintOffers); });
    paintOffers();

    var ob = $('#o-orders');
    function paintOrders() {
      var all = LS.get('orders', []);
      if (!all.length) { ob.innerHTML = '<p class="muted">مفيش طلبات متسجلة على الجهاز ده. الطلبات بتتسجل لما حد يجهّز رسالة من صفحات الموقع على نفس المتصفح.</p>'; return; }
      ob.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>النوع</th><th>العمل</th><th>التاريخ</th></tr></thead><tbody>' +
        all.map(function (o) { return '<tr><td>' + esc(o.kind || '') + '</td><td>' + esc(o.work || '') + '</td><td class="tiny">' + esc(fmtDate(o.at)) + '</td></tr>'; }).join('') +
        '</tbody></table></div>';
    }
    paintOrders();
    $('#o-orders-csv').addEventListener('click', function () {
      var all = LS.get('orders', []);
      if (!all.length) { toast('مفيش طلبات'); return; }
      download('habka-orders.csv', 'النوع,العمل,التاريخ\n' + all.map(function (o) {
        return '"' + (o.kind || '') + '","' + (o.work || '') + '","' + fmtDate(o.at) + '"';
      }).join('\n'));
    });
    $('#o-orders-print').addEventListener('click', function () { window.print(); });

    /* الصفقات والعمولة */
    function paintDeals() {
      var all = LS.get('deals', []);
      var tot = 0, comm = 0;
      all.forEach(function (d) { tot += Number(d.value) || 0; comm += (Number(d.value) || 0) * 0.2; });
      $('#d-tot').innerHTML = '<div><span>عدد الصفقات</span><b>' + all.length + '</b></div>' +
        '<div><span>إجمالي الصفقات</span><b>' + tot.toLocaleString('ar-EG') + '</b></div>' +
        '<div><span>العمولة المستحقة (٢٠٪)</span><b>' + comm.toLocaleString('ar-EG') + '</b></div>' +
        '<div><span>صافي الكتّاب (٨٠٪)</span><b>' + (tot - comm).toLocaleString('ar-EG') + '</b></div>';
      var box = $('#d-list');
      if (!all.length) { box.innerHTML = '<p class="muted">لسه مفيش صفقات مسجلة.</p>'; return; }
      box.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>العمل</th><th>القيمة</th><th>عمولة ٢٠٪</th><th>صافي الكاتب</th><th>التاريخ</th><th></th></tr></thead><tbody>' +
        all.map(function (d, i) {
          var v = Number(d.value) || 0;
          return '<tr><td>' + esc(d.work || '') + '</td><td>' + v.toLocaleString('ar-EG') + '</td><td>' + (v * 0.2).toLocaleString('ar-EG') + '</td>' +
            '<td>' + (v * 0.8).toLocaleString('ar-EG') + '</td><td class="tiny">' + esc(fmtDate(d.at)) + '</td>' +
            '<td><button class="btn btn-line btn-xs" data-deal-del="' + i + '" type="button">حذف</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      $$('[data-deal-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          var arr = LS.get('deals', []); arr.splice(parseInt(b.getAttribute('data-deal-del'), 10), 1);
          LS.set('deals', arr); paintDeals();
        });
      });
    }
    $('#d-add').addEventListener('click', function () {
      var work = ($('#d-work').value || '').trim();
      var value = parseFloat(($('#d-value').value || '').replace(/[^0-9.]/g, ''));
      if (!work || !value || value <= 0) { toast('اكتب اسم العمل وقيمة الصفقة'); return; }
      var all = LS.get('deals', []);
      all.unshift({ work: work, value: value, at: new Date().toISOString() });
      LS.set('deals', all);
      $('#d-work').value = ''; $('#d-value').value = '';
      paintDeals(); toast('اتسجلت الصفقة');
    });
    $('#d-csv').addEventListener('click', function () {
      var all = LS.get('deals', []);
      if (!all.length) { toast('مفيش صفقات'); return; }
      download('habka-deals.csv', 'العمل,القيمة,عمولة 20%,صافي الكاتب,التاريخ\n' + all.map(function (d) {
        var v = Number(d.value) || 0;
        return '"' + (d.work || '') + '",' + v + ',' + (v * 0.2) + ',' + (v * 0.8) + ',"' + fmtDate(d.at) + '"';
      }).join('\n'));
    });
    $('#d-print').addEventListener('click', function () { window.print(); });
    paintDeals();
  }


  /* ---------- قوالب الاتفاق ---------- */
  function initTemplates() {
    var build = $('#tp-build');
    if (!build) return;
    function val(id, d) { var el = $(id); var v = el ? (el.value || '').trim() : ''; return v || d; }
    function money(n) { return (Number(n) || 0).toLocaleString('ar-EG'); }
    build.addEventListener('click', function () {
      var kind = val('#tp-kind', 'option');
      var work = val('#tp-work', '[اسم العمل]');
      var writer = val('#tp-writer', '[اسم الكاتب]');
      var prod = val('#tp-prod', '[اسم الجهة]');
      var scope = val('#tp-scope', 'اقتباس سينمائي');
      var term = val('#tp-term', 'سنة');
      var value = (val('#tp-value', '0') || '0').replace(/[^0-9.]/g, '');
      var start = val('#tp-date', '');
      var v = Number(value) || 0;
      var comm = v * 0.2, net = v * 0.8;
      var head = kind === 'nda' ? 'اتفاق سرية' : (kind === 'purchase' ? 'اتفاق شراء حقوق اقتباس' : 'اتفاق خيار لشراء حقوق اقتباس');
      var paras = [];
      paras.push(head);
      paras.push('العمل: ' + work);
      paras.push('الكاتب: ' + writer);
      paras.push('الجهة: ' + prod);
      if (start) paras.push('تاريخ البداية: ' + start);
      paras.push('');
      if (kind === 'nda') {
        paras.push('١. الجهة تلتزم بالمحافظة على سرية النص والملفات اللي بتوصلها، ومش هتشاركها مع أي طرف تالت من غير موافقة كتابية من الكاتب.');
        paras.push('٢. السرية مستمرة لمدة ' + term + ' من تاريخ الاستلام، أو لحد ما النص يتنشر رسميًا، أيهما أقرب.');
        paras.push('٣. أي نسخ أو استخدام للنص بره نطاق التقييم بيمثل إخلال بالاتفاق.');
      } else if (kind === 'option') {
        paras.push('١. الكاتب بيمنح الجهة حق خيار لمدة ' + term + ' لشراء حقوق ' + scope + ' للعمل.');
        paras.push('٢. مقابل الخيار: ' + (v ? money(v) : '[المبلغ]') + '، بيتحسب ضمن قيمة الصفقة لو تم الشراء.');
        paras.push('٣. لو الجهة استخدمت الخيار: قيمة الصفقة ' + (v ? money(v) : '[المبلغ]') + '، الكاتب بياخد ' + (v ? money(net) : '٨٠٪') + ' والمنصة ' + (v ? money(comm) : '٢٠٪') + '.');
        paras.push('٤. لو الخيار انتهى من غير استخدام، الحقوق بترجع للكاتب كاملة.');
      } else {
        paras.push('١. الكاتب بيبيع للجهة حقوق ' + scope + ' للعمل، لمدة ' + term + '.');
        paras.push('٢. قيمة الصفقة: ' + (v ? money(v) : '[المبلغ]') + '. الكاتب بياخد ' + (v ? money(net) : '٨٠٪') + ' والمنصة ' + (v ? money(comm) : '٢٠٪') + '.');
        paras.push('٣. الدفع على دفعتين: ٥٠٪ عند التوقيع و٥٠٪ عند بداية الإنتاج.');
        paras.push('٤. الحقوق بترجع للكاتب بعد المدة، إلا لو اتفق الطرفان على تجديد كتابي.');
      }
      paras.push('');
      paras.push('البند المشترك — عمولة المنصة: ٢٠٪ من قيمة الصفقة الكلية (المقدم + أي نسبة متفق عليها)، والكاتب ٨٠٪. مفيش أي رسوم على الكاتب قبل إتمام الصفقة.');
      paras.push('حق الإسناد: اسم الكاتب على العمل والتترات وفي المواد الترويجية.');
      paras.push('التعديلات الجوهرية في الحكاية بموافقة كتابية من الكاتب.');
      paras.push('النص الكامل والمقتطفات ملك للكاتب لحد توقيع الاتفاق النهائي.');
      paras.push('');
      paras.push('ملاحظة: القالب ده نقطة بداية للنقاش، مش عقد نهائي ولا بديل عن محامي.');
      var text = paras.join('\n');
      var out = $('#tp-out');
      out.hidden = false;
      out.innerHTML = '<article class="doc-sheet"><pre class="doc-text">' + esc(text) + '</pre></article>';
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.__tplText = text;
      toast('القالب اتجهز');
    });
    $('#tp-print').addEventListener('click', function () {
      if (!window.__tplText) { toast('جهّز القالب الأول'); return; }
      window.print();
    });
    $('#tp-copy').addEventListener('click', function () {
      if (!window.__tplText) { toast('جهّز القالب الأول'); return; }
      copy(window.__tplText).then(function () { toast('اتنسخ'); });
    });
  }

  /* ================= الحساب (Firebase Auth + Firestore) ================= */
  var PKEY = 'nprefs';
  var FB = {
    apiKey: 'AIzaSyAzp-tHLEnNlRXsJnODdxkeFPglckaaQXw',
    authDomain: 'habka-rights-app.firebaseapp.com',
    projectId: 'habka-rights-app',
    storageBucket: 'habka-rights-app.firebasestorage.app',
    messagingSenderId: '450303534505',
    appId: '1:450303534505:web:375d742e54f32eb05c10b8'
  };
  var FBV = '10.12.1';
  var fbAuth = null, fbDb = null, fbUser = null, PROF = null, NOTIFS = [], notifUnsub = null;
  var authSubs = [], notifSubs = [], fbBootP = null, fbFailed = false;
  function nsvg(d) {
    return '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var NTYPES = {
    platform: { label: 'من المنصة', icon: nsvg('<path d="M8 1.8l1.5 4.1 4.1 1.5-4.1 1.5L8 13l-1.5-4.1L2.4 7.4l4.1-1.5z"/>') },
    request: { label: 'طلبات الحقوق', icon: nsvg('<path d="M3.2 12.8L12 4"/><path d="M6.4 3.6H12.4V9.6"/>') },
    status: { label: 'تحديثات الأعمال', icon: nsvg('<path d="M2.6 8a5.4 5.4 0 0 1 9.2-3.8"/><path d="M12 2.4v3.2H8.8"/><path d="M13.4 8a5.4 5.4 0 0 1-9.2 3.8"/><path d="M4 13.6v-3.2h3.2"/>') },
    newwork: { label: 'أعمال جديدة', icon: nsvg('<path d="M8 2.6v10.8"/><path d="M2.6 8h10.8"/>') },
    security: { label: 'الأمان', icon: nsvg('<path d="M8 1.9l4.9 1.9v4.1c0 3-2.2 4.8-4.9 5.5-2.7-.7-4.9-2.5-4.9-5.5V3.8z"/><path d="M6.1 7.9l1.4 1.4 2.5-2.6"/>') }
  };
  function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '')); }
  function passScore(p) {
    var s = 0; p = p || '';
    if (p.length >= 8) s++;
    if (p.length >= 12) s++;
    if (/[A-Za-z]/.test(p) && /[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    if (/[\u0600-\u06FF]/.test(p)) s++;
    return Math.min(s, 4);
  }
  function b64bytes(buf) {
    var b = new Uint8Array(buf), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }
  function hashPass(pass, saltB64, iter) {
    var rounds = iter || 150000;
    if (window.crypto && crypto.subtle && crypto.subtle.importKey) {
      var salt = new Uint8Array(atob(saltB64).split('').map(function (c) { return c.charCodeAt(0); }));
      return crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits'])
        .then(function (k) {
          return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: rounds, hash: 'SHA-256' }, k, 256);
        })
        .then(b64bytes);
    }
    var h = fallbackHash(saltB64 + '|' + pass), i;
    for (i = 1; i < 2000; i++) h = fallbackHash(h + saltB64 + pass);
    return Promise.resolve('x' + h);
  }
  function fbErr(err) {
    var c = (err && (err.code || err.message)) || '';
    if (c.indexOf('email-already-in-use') > -1) return 'البريد ده معمول بيه حساب قبل كده — سجّل دخول';
    if (c.indexOf('invalid-credential') > -1 || c.indexOf('wrong-password') > -1 || c.indexOf('user-not-found') > -1 || c.indexOf('invalid-email') > -1) return 'البريد أو كلمة السر مش مظبوطين';
    if (c.indexOf('weak-password') > -1) return 'كلمة السر ضعيفة — ٨ حروف على الأقل';
    if (c.indexOf('too-many-requests') > -1) return 'محاولات كتير — استنى شوية وجرّب تاني';
    if (c.indexOf('network') > -1) return 'النت واقف — جرّب تاني';
    if (c.indexOf('requires-recent-login') > -1) return 'لازم تسجّل دخول تاني الأول';
    if (c.indexOf('operation-not-allowed') > -1) return 'تسجيل الدخول بالإيميل مش مفعّل';
    if (c.indexOf('unauthorized-domain') > -1) return 'الدخول من العنوان ده مش مسموح — افتح الموقع من اللينك الرسمي';
    if (typeof err === 'string') return err;
    return 'حصلت مشكلة — جرّب تاني';
  }

  /* ---------- تحميل Firebase ---------- */
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('sdk')); };
      document.head.appendChild(s);
    });
  }
  function fbBoot() {
    if (fbBootP) return fbBootP;
    var base = 'https://www.gstatic.com/firebasejs/' + FBV + '/';
    fbBootP = loadScript(base + 'firebase-app-compat.js')
      .then(function () { return loadScript(base + 'firebase-auth-compat.js'); })
      .then(function () { return loadScript(base + 'firebase-firestore-compat.js'); })
      .then(function () {
        if (!window.firebase) throw new Error('sdk');
        if (!firebase.apps.length) firebase.initializeApp(FB);
        fbAuth = firebase.auth();
        fbDb = firebase.firestore();
        try { fbAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL); } catch (e) {}
        fbAuth.onAuthStateChanged(function (u) {
          fbUser = u || null;
          if (!u) { PROF = null; NOTIFS = []; emitAuth(); emitNotifs(); paintBell(); return; }
          syncProfile().then(function () { emitAuth(); });
        }, function () { fbFailed = true; emitAuth(); });
        return true;
      })
      .catch(function () { fbFailed = true; emitAuth(); });
    return fbBootP;
  }

  /* ---------- حالة ---------- */
  function emitAuth() { authSubs.forEach(function (cb) { try { cb(PROF); } catch (e) {} }); }
  function emitNotifs() { notifSubs.forEach(function (cb) { try { cb(NOTIFS); } catch (e) {} }); }
  function onAuth(cb) { authSubs.push(cb); cb(PROF); }
  function onNotifs(cb) { notifSubs.push(cb); cb(NOTIFS); }
  function acct() { return PROF && PROF.email ? PROF : null; }
  function me() { return (fbUser && PROF) ? PROF : null; }
  function userDoc() { return fbDb.collection('users').doc(fbUser.uid); }
  function signedIn() { return !!acct(); }
  function reqHref(w) {
    var to = 'request.html?work=' + encodeURIComponent(w.id);
    return signedIn() ? to : 'login.html?next=' + encodeURIComponent(to);
  }

  function syncProfile() {
    if (!fbUser) return Promise.resolve(null);
    var u = fbUser, ref = fbDb.collection('users').doc(u.uid);
    return ref.get().then(function (snap) {
      if (snap.exists) {
        PROF = Object.assign({ uid: u.uid }, snap.data());
      } else {
        PROF = Object.assign({
          uid: u.uid, email: u.email || '', name: u.displayName || '',
          persona: 'both', contact: '', createdAt: new Date().toISOString()
        }, PROF || {});
        return ref.set({
          uid: u.uid, email: PROF.email, name: PROF.name, persona: PROF.persona || 'both',
          contact: PROF.contact || '', createdAt: PROF.createdAt,
          prefs: nprefs(), favorites: favIds(), migrated: true
        }, { merge: true }).catch(function () {});
      }
    }).then(function () {
      LS.set('acctCache', PROF);
      listenNotifs(u.uid);
      return PROF;
    }).catch(function () { return PROF; });
  }
  function listenNotifs(uidv) {
    if (notifUnsub) { try { notifUnsub(); } catch (e) {} }
    notifUnsub = fbDb.collection('users').doc(uidv).collection('notifications')
      .orderBy('at', 'desc').limit(50)
      .onSnapshot(function (qs) {
        NOTIFS = qs.docs.map(function (d) { var o = d.data() || {}; o.id = d.id; return o; });
        emitNotifs(); paintBell();
      }, function () {});
  }

  /* ---------- إنشاء / دخول ---------- */
  function signUp(d) {
    var name = (d.name || '').trim(), email = (d.email || '').trim(), pass = d.password || '';
    if (name.length < 3) return Promise.reject('اكتب اسمك بالكامل');
    if (!validEmail(email)) return Promise.reject('اكتب بريد إلكتروني صحيح');
    if (pass.length < 8) return Promise.reject('كلمة السر ٨ حروف على الأقل');
    if (d.confirm != null && d.confirm !== pass) return Promise.reject('كلمة السر مش زي تأكيدها');
    return fbBoot().then(function () {
      if (!fbAuth) throw 'مفيش اتصال بالسيرفر — جرّب تاني';
      return fbAuth.createUserWithEmailAndPassword(email, pass);
    }).then(function (cred) {
      var u = cred.user, localFav = favIds(), localNotifs = LS.get('notifs', []) || [];
      fbUser = u;
      PROF = {
        uid: u.uid, email: email, name: name, persona: d.role || d.persona || 'both',
        contact: (d.contact || '').trim(), createdAt: new Date().toISOString()
      };
      return userDoc().set({
        uid: u.uid, email: email, name: name, persona: PROF.persona, contact: PROF.contact,
        createdAt: PROF.createdAt, prefs: nprefs(), favorites: localFav, migrated: false
      }, { merge: true }).then(function () {
        try { u.updateProfile({ displayName: name }); } catch (e) {}
        var tasks = [userDoc().collection('notifications').add({
          type: 'platform', title: 'أهلاً بيك في حبكة',
          body: 'حسابك جاهز. اعرض عملك أو اتصفح الأعمال، وأي طلب هتلاقيه هنا.',
          href: 'works.html', at: new Date().toISOString(), read: false
        }).catch(function () {})];
        localNotifs.slice(0, 10).forEach(function (n) {
          tasks.push(userDoc().collection('notifications').add({
            type: n.type || 'platform', title: n.title || '', body: n.body || '',
            href: n.href || '', at: n.at || new Date().toISOString(), read: !!n.read
          }).catch(function () {}));
        });
        return Promise.all(tasks);
      }).then(function () {
        LS.set('account', null);
        LS.set('acctCache', PROF);
        listenNotifs(u.uid);
        return PROF;
      });
    }).catch(function (e) { throw fbErr(e); });
  }

  function signIn(email, pass) {
    email = (email || '').trim();
    if (!validEmail(email)) return Promise.reject('اكتب بريد إلكتروني صحيح');
    if (!pass) return Promise.reject('اكتب كلمة السر');
    return fbBoot().then(function () {
      if (!fbAuth) throw 'مفيش اتصال بالسيرفر — جرّب تاني';
      return fbAuth.signInWithEmailAndPassword(email, pass).catch(function (err) {
        return migrateLocal(email, pass).catch(function () { throw err; });
      });
    }).then(function (cred) {
      if (cred && cred.user) fbUser = cred.user;
      return syncProfile();
    }).then(function () { emitAuth(); return PROF; }).catch(function (e) { throw fbErr(e); });
  }

  /* نقل الحساب المحلي القديم للسحابة عند أول دخول */
  function migrateLocal(email, pass) {
    var local = LS.get('account', null);
    if (!local || !local.email || local.email.toLowerCase() !== email.toLowerCase()) return Promise.reject('no-local');
    return hashPass(pass, local.salt, local.iter || 150000).then(function (h) {
      if (h !== local.hash) throw new Error('bad-local-pass');
      return fbAuth.createUserWithEmailAndPassword(email, pass);
    }).then(function (cred) {
      var u = cred.user, favs = favIds(), notifs = LS.get('notifs', []) || [], prefs = nprefs();
      fbUser = u;
      PROF = {
        uid: u.uid, email: email, name: local.name || '', persona: local.persona || local.role || 'both',
        contact: local.contact || '', createdAt: local.createdAt || new Date().toISOString()
      };
      return userDoc().set({
        uid: u.uid, email: email, name: PROF.name, persona: PROF.persona, contact: PROF.contact,
        createdAt: PROF.createdAt, prefs: prefs, favorites: favs, migrated: true
      }, { merge: true }).then(function () {
        var tasks = notifs.slice(0, 20).map(function (n) {
          return userDoc().collection('notifications').add({
            type: n.type || 'platform', title: n.title || '', body: n.body || '',
            href: n.href || '', at: n.at || new Date().toISOString(), read: !!n.read
          }).catch(function () {});
        });
        return Promise.all(tasks);
      }).then(function () {
        LS.set('account', null);
        LS.set('acctCache', PROF);
        listenNotifs(u.uid);
        toast('حسابك القديم اتنقل للسحابة');
        return PROF;
      });
    });
  }

  function signOut() {
    if (notifUnsub) { try { notifUnsub(); } catch (e) {} notifUnsub = null; }
    PROF = null; NOTIFS = [];
    LS.set('acctCache', null);
    emitAuth(); emitNotifs(); paintBell();
    if (fbAuth) return fbAuth.signOut().catch(function () {});
    return Promise.resolve();
  }

  function reauth(pass) {
    var u = fbAuth && fbAuth.currentUser;
    if (!u) return Promise.reject('سجّل دخول الأول');
    var cred = firebase.auth.EmailAuthProvider.credential(u.email, pass);
    return u.reauthenticateWithCredential(cred);
  }
  function updateProfile(d) {
    var a = me();
    if (!a) return Promise.reject('سجّل دخول الأول');
    var name = (d.name || '').trim(), email = (d.email || '').trim();
    if (name.length < 3) return Promise.reject('اكتب اسمك بالكامل');
    if (!validEmail(email)) return Promise.reject('اكتب بريد إلكتروني صحيح');
    var emailChanged = email.toLowerCase() !== (a.email || '').toLowerCase();
    var chain = Promise.resolve();
    if (emailChanged) {
      if (!d.password) return Promise.reject('اكتب كلمة السر عشان نغيّر البريد');
      chain = reauth(d.password).then(function () { return fbAuth.currentUser.updateEmail(email); });
    }
    return chain.then(function () {
      a.name = name; a.email = email;
      a.persona = d.role || d.persona || a.persona;
      a.contact = (d.contact || '').trim();
      a.updatedAt = new Date().toISOString();
      PROF = a; LS.set('acctCache', a);
      return userDoc().set({
        name: a.name, email: a.email, persona: a.persona, contact: a.contact, updatedAt: a.updatedAt
      }, { merge: true });
    }).then(function () {
      if (emailChanged) addNotif('security', 'بريد الحساب اتغير', 'البريد الجديد: ' + email, 'settings.html', true);
      emitAuth();
      return a;
    }).catch(function (e) { throw fbErr(e); });
  }
  function changePass(cur, next, confirm) {
    var a = me();
    if (!a) return Promise.reject('سجّل دخول الأول');
    if ((next || '').length < 8) return Promise.reject('كلمة السر الجديدة ٨ حروف على الأقل');
    if (next !== confirm) return Promise.reject('كلمة السر الجديدة مش زي تأكيدها');
    if (next === cur) return Promise.reject('اختار كلمة سر مختلفة عن القديمة');
    return reauth(cur).then(function () {
      return fbAuth.currentUser.updatePassword(next);
    }).then(function () {
      addNotif('security', 'كلمة السر اتغيرت', 'لو مش إنت اللي غيرتها، غيّرها تاني من الإعدادات على طول.', 'settings.html', true);
    }).catch(function (e) { throw fbErr(e); });
  }
  function deleteAccount(pass) {
    var a = me();
    if (!a) return Promise.reject('سجّل دخول الأول');
    var u = fbAuth.currentUser;
    return reauth(pass).then(function () {
      return fbDb.collection('users').doc(u.uid).collection('notifications').get().then(function (qs) {
        var batch = fbDb.batch();
        qs.docs.forEach(function (d) { batch.delete(d.ref); });
        return batch.commit().catch(function () {});
      });
    }).then(function () {
      return userDoc().delete().catch(function () {
        return userDoc().set({
          name: '', email: '', contact: '', favorites: [], deleted: true,
          deletedAt: new Date().toISOString()
        }, { merge: true }).catch(function () {});
      });
    }).then(function () {
      return u.delete();
    }).then(function () {
      PROF = null; NOTIFS = [];
      LS.set('acctCache', null);
      ['fav', 'cmp', 'orders', 'notifs', 'nprefs', 'seen', 'lock', 'account'].forEach(function (k) { LS.set(k, null); });
      emitAuth(); emitNotifs(); paintBell();
    }).catch(function (e) { throw fbErr(e); });
  }

  /* ================= الإشعارات ================= */
  function nprefs() {
    var d = { inSite: true, platform: true, request: true, status: true, newwork: true, security: true };
    var s = (PROF && PROF.prefs) || LS.get(PKEY, {}) || {};
    for (var k in s) { if (Object.prototype.hasOwnProperty.call(s, k) && Object.prototype.hasOwnProperty.call(d, k)) d[k] = !!s[k]; }
    return d;
  }
  function setPref(k, v) {
    var p = nprefs(); p[k] = !!v;
    LS.set(PKEY, p);
    if (PROF) PROF.prefs = p;
    if (fbUser && fbDb) userDoc().set({ prefs: p }, { merge: true }).catch(function () {});
    paintBell();
  }
  function notifList() { return NOTIFS; }
  function addNotif(type, title, body, href, force) {
    var p = nprefs();
    if (!force && !p.inSite) return null;
    if (!force && p[type] === false) return null;
    var n = { type: type, title: title, body: body || '', href: href || '', at: new Date().toISOString(), read: false };
    if (fbUser && fbDb) {
      userDoc().collection('notifications').add(n).catch(function () {});
      n.id = 'tmp' + uid();
      NOTIFS = [n].concat(NOTIFS).slice(0, 50);
      emitNotifs(); paintBell();
    }
    return true;
  }
  function unreadCount() { return notifList().filter(function (n) { return !n.read; }).length; }
  function markRead(id) {
    var n = notifList().filter(function (x) { return x.id === id; })[0];
    if (n) n.read = true;
    emitNotifs(); paintBell();
    if (fbUser && fbDb && id && id.indexOf('tmp') !== 0) {
      userDoc().collection('notifications').doc(id).update({ read: true }).catch(function () {});
    }
  }
  function markAllRead() {
    NOTIFS.forEach(function (n) { n.read = true; });
    emitNotifs(); paintBell();
    if (fbUser && fbDb) {
      var batch = fbDb.batch(), any = false;
      NOTIFS.forEach(function (n) {
        if (n.id && n.id.indexOf('tmp') !== 0) { batch.update(userDoc().collection('notifications').doc(n.id), { read: true }); any = true; }
      });
      if (any) batch.commit().catch(function () {});
    }
  }
  function fmtShort(iso) {
    var t = Date.now() - new Date(iso).getTime(), m = Math.floor(t / 60000), h, d;
    if (m < 1) return 'الآن';
    if (m < 60) return 'من ' + m + ' دقيقة';
    h = Math.floor(m / 60);
    if (h < 24) return 'من ' + h + ' ساعة';
    d = Math.floor(h / 24);
    if (d < 7) return 'من ' + d + ' يوم';
    try { return new Date(iso).toLocaleDateString('ar-EG'); } catch (e) { return ''; }
  }

  /* ---------- جرس الإشعارات ورقم الحساب في الهيدر ---------- */
  var BELL_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
  function injectAcct() {
    var bar = $('.topbar .bar');
    if (!bar || $('#acct')) return;
    var wrap = document.createElement('div');
    wrap.className = 'acct'; wrap.id = 'acct';
    wrap.innerHTML =
      '<div class="bellwrap">' +
        '<button class="bell" id="bell-btn" type="button" aria-label="الإشعارات" aria-expanded="false" title="الإشعارات">' + BELL_SVG + '<span class="bell-dot" id="bell-dot" hidden></span></button>' +
        '<div class="bell-pop" id="bell-pop" hidden></div>' +
      '</div>' +
      '<a class="who who-in" href="settings.html" title="دخول أو حساب جديد">دخول</a>';
    var burger = $('.burger', bar);
    bar.insertBefore(wrap, burger || null);
    var btn = $('#bell-btn');
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var pop = $('#bell-pop');
      if (!pop.hidden) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); return; }
      paintPop(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true');
    });
    document.addEventListener('click', function (e) {
      var pop = $('#bell-pop');
      if (!pop || pop.hidden) return;
      if (pop.contains(e.target) || btn.contains(e.target)) return;
      pop.hidden = true; btn.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { var p = $('#bell-pop'); if (p) p.hidden = true; }
    });
    paintWho(); paintBell();
  }
  function paintWho() {
    var wrap = $('#acct');
    if (!wrap) return;
    var a = me(), el = $('.who', wrap);
    if (!el) return;
    if (a) {
      el.className = 'who';
      el.innerHTML = '<span class="av">' + esc((a.name || '؟').trim().charAt(0)) + '</span>' +
        '<span class="who-name">' + esc((a.name || '').trim().split(/\s+/)[0]) + '</span>';
    } else {
      el.className = 'who who-in';
      el.innerHTML = 'دخول';
    }
    el.setAttribute('href', a ? 'settings.html' : 'login.html');
    el.setAttribute('title', a ? 'إعدادات الحساب' : 'دخول أو حساب جديد');
  }
  function paintBell() {
    paintWho();
    var dot = $('#bell-dot');
    if (!dot) return;
    var n = unreadCount();
    dot.hidden = n === 0;
    dot.textContent = n > 9 ? '٩+' : String(n);
    var pop = $('#bell-pop');
    if (pop && !pop.hidden) paintPop();
  }
  function paintPop() {
    var pop = $('#bell-pop');
    if (!pop) return;
    var list = notifList().slice(0, 4), un = unreadCount();
    if (!me()) {
      pop.innerHTML = '<div class="bell-empty">سجّل دخول عشان توصلك إشعارات.</div><a class="bell-all" href="settings.html">دخول / حساب جديد</a>';
      return;
    }
    if (!list.length) {
      pop.innerHTML = '<div class="bell-empty">مفيش إشعارات لسه.</div><a class="bell-all" href="notifications.html">صفحة الإشعارات</a>';
      return;
    }
    pop.innerHTML = '<div class="bell-head"><b>الإشعارات</b>' +
      (un ? '<button class="bell-mark" id="bell-mark" type="button">علّم الكل مقروء</button>' : '') + '</div>' +
      list.map(function (n) {
        var t = NTYPES[n.type] || NTYPES.platform;
        return '<a class="bell-item' + (n.read ? '' : ' unread') + '" href="' + esc(n.href || 'notifications.html') + '" data-nid="' + esc(n.id) + '">' +
          '<span class="bell-ico" title="' + esc(t.label) + '">' + t.icon + '</span>' +
          '<span class="bell-txt"><b>' + esc(n.title) + '</b><i>' + esc(fmtShort(n.at)) + '</i></span></a>';
      }).join('') +
      '<a class="bell-all" href="notifications.html">كل الإشعارات' + (un ? ' (' + un + ')' : '') + '</a>';
    var mk = $('#bell-mark');
    if (mk) mk.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); markAllRead(); paintPop(); });
    $$('.bell-item', pop).forEach(function (a) {
      a.addEventListener('click', function () { markRead(a.getAttribute('data-nid')); });
    });
  }

  /* ---------- إشعارات حقيقية من حركة الموقع ---------- */
  function checkWorkUpdates() {
    if (!me()) return;
    loadWorks().then(function (list) {
      var seen = LS.get('seen', null), favs = (PROF && PROF.favorites) || [], map = {}, genres = {}, fresh;
      list.forEach(function (w) { map[w.id] = { status: w.status, title: w.title, genre: w.genre }; });
      if (!seen) { LS.set('seen', map); return; }
      favs.forEach(function (id) {
        var old = seen[id], now = map[id];
        if (!old || !now) return;
        if (old.status !== now.status) {
          var lab = now.status === 'sold' ? 'متباعة' : (now.status === 'negotiating' ? 'تحت التفاوض' : 'متاحة للتفاوض');
          addNotif('status', '«' + now.title + '» بقت ' + lab, 'حالة الحقوق اتغيرت من آخر مرة شفتها. شوف التفاصيل قبل ما تبعت طلب.', 'work.html?id=' + encodeURIComponent(id));
        }
      });
      favs.forEach(function (id) {
        if (seen[id] && seen[id].genre) genres[seen[id].genre] = 1;
        if (map[id] && map[id].genre) genres[map[id].genre] = 1;
      });
      fresh = list.filter(function (w) { return !seen[w.id] && genres[w.genre]; });
      if (fresh.length) {
        addNotif('newwork', 'عمل جديد في تصنيف بتحبه', fresh.map(function (w) { return '«' + w.title + '» — ' + w.genre; }).join(' · '), 'works.html');
      }
      LS.set('seen', map);
    });
  }
  function prefillForms() {
    var a = me();
    if (!a) return;
    var f = $('#form');
    if (!f) return;
    var n = f.elements['name'], c = f.elements['contact'];
    if (n && !n.value) n.value = a.name;
    if (c && !c.value) c.value = a.contact || a.email;
  }
  function initAcct() {
    injectAcct();
    fbBoot().then(function () {
      paintWho(); paintBell();
      onAuth(function () { paintWho(); paintBell(); checkWorkUpdates(); prefillForms(); });
    });
  }
  /* ---------- مفضلة على السحابة ---------- */
  function favIds() { return (PROF && PROF.favorites) || LS.get('fav', []) || []; }
  function saveFavs(arr) {
    LS.set('fav', arr);
    if (PROF) PROF.favorites = arr;
    if (fbUser && fbDb) userDoc().set({ favorites: arr }, { merge: true }).catch(function () {});
  }

  /* ---------- تفاصيل مفاتيح الإشعارات (واجهة) ---------- */
  var PREF_ROWS = [
    ['inSite', 'إشعارات جوه الموقع', 'جرس الإشعارات وصفحة الإشعارات. لو قفلته مش هتوصلك أي إشعار هنا.'],
    ['request', 'طلبات الحقوق', 'لما تبعت طلب حقوق على عمل، ولما الطلب يتسجل.'],
    ['status', 'تحديثات الأعمال', 'لما حالة عمل في مفضلتك تتغير (تحت التفاوض أو اتباع).'],
    ['newwork', 'أعمال جديدة', 'لما ينزل عمل جديد في تصنيف من تصنيفات مفضلتك.'],
    ['platform', 'رسائل المنصة', 'ردود المنصة على أعمالك ورسايل عامة.']
  ];
  function prefHTML() {
    var p = nprefs();
    return '<div class="pref-list">' + PREF_ROWS.map(function (r) {
      var off = r[0] !== 'inSite' && !p.inSite;
      return '<div class="pref-row' + (off ? ' off' : '') + '">' +
        '<div><b>' + esc(r[1]) + '</b><span class="tiny">' + esc(r[2]) + '</span></div>' +
        '<label class="sw"><input type="checkbox" data-pref="' + r[0] + '"' + (p[r[0]] ? ' checked' : '') + '><i></i></label>' +
        '</div>';
    }).join('') + '</div>';
  }
  function wirePrefs(root) {
    $$('[data-pref]', root).forEach(function (cb) {
      cb.addEventListener('change', function () {
        setPref(cb.getAttribute('data-pref'), cb.checked);
        var list = cb.closest('.pref-list');
        if (list) { var html = prefHTML(); list.parentNode.innerHTML = html; wirePrefs(list.parentNode); }
        toast(cb.checked ? 'اتحفظ' : 'اتقفل');
      });
    });
  }

  /* ---------- صفحة الدخول ---------- */
  function nextUrl() {
    var q = '';
    try { q = new URLSearchParams(location.search).get('next') || ''; } catch (e) {}
    if (q) return q;
    try {
      var r = document.referrer;
      if (r && r.indexOf(location.origin) === 0 && r.indexOf('login.html') === -1) return r;
    } catch (e) {}
    return 'index.html';
  }
  function celebrate(then) {
    var card = $('#login-card'), chk = $('#lcheck');
    if (card) card.classList.add('done');
    if (chk) { chk.hidden = false; }
    setTimeout(then, 950);
  }
  function busyBtn(btn, on, label) {
    if (!btn) return;
    if (on) { if (!btn._t) btn._t = btn.textContent; btn.disabled = true; btn.textContent = label || 'لحظة…'; }
    else { btn.disabled = false; if (btn._t) { btn.textContent = btn._t; btn._t = ''; } }
  }
  function resetPass(email) {
    email = (email || '').trim();
    if (!validEmail(email)) return Promise.reject('اكتب بريد إلكتروني صحيح');
    return fbBoot().then(function () {
      if (!fbAuth) throw 'مفيش اتصال بالسيرفر — جرّب تاني';
      return fbAuth.sendPasswordResetEmail(email);
    }).catch(function (e) { throw fbErr(e); });
  }
  function initLogin() {
    try {
      var nx = new URLSearchParams(location.search).get('next') || '';
      var note = $('#login-next-note');
      if (note && nx) {
        note.textContent = nx.indexOf('request') > -1
          ? 'سجّل دخول أو اعمل حساب عشان نبعت طلب حقوق العمل ونجهّز بياناتك، وبعدها نرجّعك لنفس الصفحة.'
          : 'سجّل دخول عشان تكمّل اللي بدأته، وبعدها نرجّعك لنفس الصفحة.';
        note.hidden = false;
      }
    } catch (e) {}
    var tl = $('#tab-login'), ts = $('#tab-signup'), ink = $('#ltab-ink');
    var f = { login: $('#lf-login'), signup: $('#lf-signup'), reset: $('#lf-reset') };
    function show(k) {
      ['login', 'signup', 'reset'].forEach(function (n) {
        if (!f[n]) return;
        var on = n === k;
        f[n].classList.toggle('on', on);
        f[n].hidden = !on;
      });
      var isL = k === 'login', isS = k === 'signup';
      tl.classList.toggle('on', isL); ts.classList.toggle('on', isS);
      tl.setAttribute('aria-selected', isL ? 'true' : 'false');
      ts.setAttribute('aria-selected', isS ? 'true' : 'false');
      if (ink) ink.style.transform = isS ? 'translateX(-100%)' : 'none';
    }
    tl.addEventListener('click', function () { show('login'); });
    ts.addEventListener('click', function () { show('signup'); });
    var b1 = $('#to-signup'); if (b1) b1.addEventListener('click', function () { show('signup'); var n = $('#su-name'); if (n) n.focus(); });
    var b2 = $('#to-login'); if (b2) b2.addEventListener('click', function () { show('login'); });
    var b3 = $('#to-login2'); if (b3) b3.addEventListener('click', function () { show('login'); });
    var b4 = $('#to-reset'); if (b4) b4.addEventListener('click', function () {
      show('reset');
      var e = $('#rs-email'), li = $('#li-email');
      if (e && li && li.value) e.value = li.value;
      if (e) e.focus();
    });

    $$('[data-eye]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var inp = document.getElementById(btn.getAttribute('data-eye'));
        if (!inp) return;
        var showPw = inp.type === 'password';
        inp.type = showPw ? 'text' : 'password';
        btn.textContent = showPw ? 'إخفاء' : 'إظهار';
        btn.setAttribute('aria-label', showPw ? 'إخفاء كلمة السر' : 'إظهار كلمة السر');
      });
    });

    var bar = $('#su-bar'), rules = $('#su-rules'), sp = $('#su-pass');
    function paintStrength(v) {
      var s = passScore(v);
      if (bar) bar.setAttribute('data-s', String(s));
      if (rules) {
        var checks = {
          len: v.length >= 8,
          mix: /[A-Za-z\u0600-\u06FF]/.test(v) && /[0-9]/.test(v),
          sym: /[^A-Za-z0-9\u0600-\u06FF]/.test(v),
          long: v.length >= 12
        };
        $$('li', rules).forEach(function (li) {
          var k = li.getAttribute('data-r');
          li.classList.toggle('ok', !!checks[k]);
        });
      }
    }
    if (sp) sp.addEventListener('input', function () { paintStrength(sp.value); });

    function err(id, msg) { var el = $(id); if (!el) return; el.className = 'form-err'; el.textContent = msg || ''; el.hidden = !msg; }
    function ok(id, msg) { var el = $(id); if (!el) return; el.className = 'login-ok'; el.textContent = msg; el.hidden = false; }

    if (f.login) f.login.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = f.login.elements['email'].value, pw = f.login.elements['password'].value;
      err('#lf-login-err', '');
      if (!validEmail(em)) { err('#lf-login-err', 'اكتب بريد إلكتروني صحيح'); return; }
      if (!pw) { err('#lf-login-err', 'اكتب كلمة السر'); return; }
      var b = $('#lf-login-btn'); busyBtn(b, true, 'بيدخل…');
      fbBoot().then(function () {
        var rem = $('#li-remember');
        if (fbAuth && rem) {
          return fbAuth.setPersistence(rem.checked ? firebase.auth.Auth.Persistence.LOCAL : firebase.auth.Auth.Persistence.SESSION);
        }
      }).catch(function () {})
        .then(function () { return signIn(em, pw); })
        .then(function () {
          busyBtn(b, false, 'تم ✓');
          celebrate(function () { location.replace(nextUrl()); });
        }).catch(function (msg) { busyBtn(b, false); err('#lf-login-err', msg); });
    });

    if (f.signup) f.signup.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = {
        name: f.signup.elements['name'].value, email: f.signup.elements['email'].value,
        password: f.signup.elements['password'].value, confirm: f.signup.elements['confirm'].value,
        role: f.signup.elements['role'].value, contact: f.signup.elements['contact'].value
      };
      err('#lf-signup-err', '');
      if (d.name.trim().length < 3) { err('#lf-signup-err', 'اكتب اسمك بالكامل'); return; }
      if (!validEmail(d.email)) { err('#lf-signup-err', 'اكتب بريد إلكتروني صحيح'); return; }
      if (d.password.length < 8) { err('#lf-signup-err', 'كلمة السر ٨ حروف على الأقل'); return; }
      if (d.password !== d.confirm) { err('#lf-signup-err', 'كلمة السر مش زي تأكيدها'); return; }
      var b = $('#lf-signup-btn'); busyBtn(b, true, 'بيعمل الحساب…');
      signUp(d).then(function () {
        busyBtn(b, false, 'تم ✓');
        celebrate(function () { location.replace(nextUrl()); });
      }).catch(function (msg) { busyBtn(b, false); err('#lf-signup-err', msg); });
    });

    if (f.reset) f.reset.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = f.reset.elements['email'].value;
      err('#lf-reset-err', '');
      var b = $('#lf-reset-btn'); busyBtn(b, true, 'بيبعت…');
      resetPass(em).then(function () {
        busyBtn(b, false);
        ok('#lf-reset-err', 'بعتنالك لينك على ' + em.trim() + ' — افتحه واعمل كلمة سر جديدة.');
        f.reset.elements['email'].value = '';
      }).catch(function (msg) { busyBtn(b, false); err('#lf-reset-err', msg); });
    });

    var back = '';
    try { back = new URLSearchParams(location.search).get('tab') || ''; } catch (e) {}
    show(back === 'signup' ? 'signup' : 'login');
  }

  /* ---------- صفحة الإعدادات ---------- */
  function initSettings() {
    var guest = $('#auth-guest'), box = $('#auth-in');
    function err(el, msg) { if (!el) return; el.textContent = msg || ''; el.hidden = !msg; }
    function paint() {
      var a = me(), any = acct();
      guest.hidden = !!a;
      box.hidden = !a;
      if (!a) {
        var note = $('#guest-note');
        if (note) note.textContent = any ? 'فيه حساب على الجهاز ده (' + any.email + ') — سجّل دخول.' : 'لسه مفيش حساب. اعمل حساب في أقل من دقيقة.';
        paintBell();
        return;
      }
      $('#a-name').value = a.name || '';
      $('#a-email').value = a.email || '';
      $('#a-role').value = a.persona || a.role || 'both';
      $('#a-contact').value = a.contact || '';
      $('#a-since').textContent = fmtDate(a.createdAt);
      $('#a-init').textContent = (a.name || '؟').trim().charAt(0);
      var who = $('#a-who'); if (who) who.textContent = (a.name || '').trim().split(/\s+/)[0];
      var p = $('#pref-box');
      if (p) { p.innerHTML = prefHTML(); wirePrefs(p); }
      paintBell();
    }
    var loginForm = $('#login-form');
    if (loginForm) loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = $('#login-btn'); b.disabled = true;
      err($('#login-err'), '');
      signIn(loginForm.elements['email'].value, loginForm.elements['password'].value).then(function () {
        b.disabled = false;
        loginForm.reset();
        paint();
        toast('أهلاً بيك تاني');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }).catch(function (m) { b.disabled = false; err($('#login-err'), m); });
    });
    var signForm = $('#signup-form');
    if (signForm) {
      var meter = $('#signup-meter');
      var pass = signForm.elements['password'];
      if (pass && meter) pass.addEventListener('input', function () {
        var s = passScore(pass.value);
        meter.setAttribute('data-s', String(s));
        meter.textContent = ['ضعيفة', 'ضعيفة', 'مقبولة', 'قوية', 'قوية جدًا'][s];
      });
      signForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var b = $('#signup-btn'); b.disabled = true;
        err($('#signup-err'), '');
        signUp({
          name: signForm.elements['name'].value, email: signForm.elements['email'].value,
          password: pass.value, confirm: signForm.elements['confirm'].value,
          role: signForm.elements['role'].value, contact: signForm.elements['contact'].value
        }).then(function () {
          b.disabled = false; signForm.reset();
          paint();
          toast('الحساب اتعمل');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }).catch(function (m) { b.disabled = false; err($('#signup-err'), m); });
      });
    }
    var acctForm = $('#acct-form');
    if (acctForm) acctForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = $('#acct-btn'); b.disabled = true;
      err($('#acct-err'), '');
      updateProfile({
        name: acctForm.elements['name'].value, email: acctForm.elements['email'].value,
        role: acctForm.elements['role'].value, contact: acctForm.elements['contact'].value,
        password: acctForm.elements['password'] ? acctForm.elements['password'].value : ''
      }).then(function () {
        b.disabled = false; paint(); toast('البيانات اتحفظت');
      }).catch(function (m) { b.disabled = false; err($('#acct-err'), m); });
    });
    var emailIn = $('#a-email'), passWrap = $('#a-pass-wrap');
    if (emailIn && passWrap) emailIn.addEventListener('input', function () {
      var a = me();
      var changed = a && emailIn.value.trim().toLowerCase() !== (a.email || '').toLowerCase();
      passWrap.hidden = !changed;
    });
    var passForm = $('#pass-form');
    if (passForm) passForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = $('#pass-btn'); b.disabled = true;
      err($('#pass-err'), '');
      changePass(passForm.elements['cur'].value, passForm.elements['next'].value, passForm.elements['confirm'].value).then(function () {
        b.disabled = false; passForm.reset();
        var m = $('#pass-meter'); if (m) { m.textContent = ''; m.setAttribute('data-s', '0'); }
        toast('كلمة السر اتغيرت');
      }).catch(function (m) { b.disabled = false; err($('#pass-err'), m); });
    });
    var out = $('#signout-btn');
    if (out) out.addEventListener('click', function () {
      signOut(); paint(); toast('خرجت من الحساب');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    var exp = $('#export-btn');
    if (exp) exp.addEventListener('click', function () {
      var a = me();
      if (!a) return;
      var data = {
        الحساب: { الاسم: a.name, البريد: a.email, النوع: a.role, التواصل: a.contact, الانضمام: a.createdAt },
        المفضلة: favIds(), المقارنة: cmpIds(), الطلبات: LS.get('orders', []),
        الإشعارات: notifList(), التفضيلات: nprefs()
      };
      download('habka-data.json', JSON.stringify(data, null, 2));
      toast('اتنزّل ملف بياناتك');
    });
    var delOpen = $('#delete-open'), delBox = $('#delete-box');
    if (delOpen && delBox) delOpen.addEventListener('click', function () {
      delBox.hidden = false; delOpen.hidden = true;
      var f = $('#del-pass'); if (f) f.focus();
    });
    var delCancel = $('#delete-cancel');
    if (delCancel) delCancel.addEventListener('click', function () {
      delBox.hidden = true; delOpen.hidden = false;
      err($('#delete-err'), '');
    });
    onAuth(function () { paint(); });
    var delBtn = $('#delete-btn');
    if (delBtn) delBtn.addEventListener('click', function () {
      var b = delBtn; b.disabled = true;
      err($('#delete-err'), '');
      deleteAccount($('#del-pass').value).then(function () {
        b.disabled = false;
        toast('الحساب اتحذف وكل بياناته');
        paint();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }).catch(function (m) { b.disabled = false; err($('#delete-err'), m); });
    });
    paint();
  }

  /* ---------- صفحة الإشعارات ---------- */
  function initNotifs() {
    var listBox = $('#n-list'), emptyBox = $('#n-empty'), countBox = $('#n-count');
    var filter = 'all';
    function row(n) {
      var t = NTYPES[n.type] || NTYPES.platform;
      return '<a class="n-item' + (n.read ? '' : ' unread') + '" href="' + esc(n.href || '#') + '" data-nid="' + esc(n.id) + '">' +
        '<span class="n-ico" data-t="' + esc(n.type) + '">' + t.icon + '</span>' +
        '<span class="n-body"><span class="n-top"><b>' + esc(n.title) + '</b><i>' + esc(fmtShort(n.at)) + '</i></span>' +
        '<span class="n-text">' + esc(n.body) + '</span>' +
        '<span class="n-type">' + esc(t.label) + '</span></span></a>';
    }
    function paint() {
      var all = notifList();
      var un = all.filter(function (n) { return !n.read; }).length;
      var list = all.filter(function (n) {
        if (filter === 'unread') return !n.read;
        if (filter === 'all') return true;
        return n.type === filter;
      });
      if (countBox) countBox.textContent = un ? un + ' غير مقروء' : 'كله مقروء';
      listBox.innerHTML = list.map(row).join('');
      emptyBox.hidden = list.length > 0;
      listBox.hidden = list.length === 0;
      $$('.n-item', listBox).forEach(function (a) {
        a.addEventListener('click', function () { markRead(a.getAttribute('data-nid')); });
      });
      $$('[data-filter]').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-filter') === filter);
      });
    }
    $$('[data-filter]').forEach(function (b) {
      b.addEventListener('click', function () { filter = b.getAttribute('data-filter'); paint(); });
    });
    var markAll = $('#n-markall');
    if (markAll) markAll.addEventListener('click', function () { markAllRead(); paint(); toast('كله اتعلّم مقروء'); });
    onNotifs(function () { paint(); });
    var gh = $('#n-guest');
    if (gh) gh.hidden = !!me();
    var pb = $('#np-box');
    if (pb) { pb.innerHTML = prefHTML(); wirePrefs(pb); }
    paint();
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
    if (page === 'writer') initWriter();
    if (page === 'saved') initSaved();
    if (page === 'compare') initCompare();
    if (page === 'owner') { initOwner(); initAdminPanel(); }
    if (page === 'templates') initTemplates();
    if (page === 'login') initLogin();
    if (page === 'settings') initSettings();
    if (page === 'notifications') initNotifs();
    initGlobalTools();
    var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  });
})();

/* ---------- صقل: حقول عايمة + مكوّن كود تحقق زجاجي (جاهز للاستخدام لاحقًا) ---------- */
(function () {
  'use strict';

  function syncField(f) {
    var c = f.querySelector('input,select,textarea');
    if (!c) return;
    var has = (c.tagName === 'SELECT') ? true : String(c.value || '').length > 0;
    f.classList.toggle('has-val', has);
  }
  function initFields() {
    var fs = [].slice.call(document.querySelectorAll('.login-panel .field'));
    fs.forEach(function (f) {
      syncField(f);
      ['input', 'change', 'blur'].forEach(function (ev) { f.addEventListener(ev, function () { syncField(f); }); });
      f.addEventListener('focusin', function () { f.classList.add('focus'); });
      f.addEventListener('focusout', function () { f.classList.remove('focus'); syncField(f); });
      var c = f.querySelector('input,select,textarea');
      if (c) c.addEventListener('focus', function () { setTimeout(function () { syncField(f); }, 0); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initFields);
  else initFields();

  /* خانات كود التحقق: زجاجية، تركيز تلقائي، انتقال بين الخانات، لصق كود كامل */
  function mount(host, opts) {
    if (!host) return null;
    opts = opts || {};
    var len = Math.max(4, Math.min(8, opts.length || 6));
    var onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : null;
    host.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'otp';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', opts.label || 'كود التحقق');
    var cells = [];
    for (var i = 0; i < len; i++) {
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.inputMode = 'numeric';
      inp.autocomplete = i === 0 ? 'one-time-code' : 'off';
      inp.maxLength = 1;
      inp.setAttribute('aria-label', 'خانة ' + (i + 1) + ' من ' + len);
      box.appendChild(inp);
      cells.push(inp);
    }
    host.appendChild(box);

    function val() { return cells.map(function (c) { return c.value || ''; }).join(''); }
    function paint() {
      cells.forEach(function (c) { c.classList.toggle('filled', !!c.value); });
      box.classList.toggle('done', val().length === len);
    }
    function go(i) { var t = cells[Math.max(0, Math.min(len - 1, i))]; if (t) { t.focus(); t.select && t.select(); } }
    function maybeDone() {
      paint();
      if (val().length === len && onComplete) onComplete(val());
    }
    cells.forEach(function (c, idx) {
      c.addEventListener('input', function () {
        var d = String(c.value || '').replace(/\D/g, '');
        c.value = d.slice(-1);
        paint();
        if (c.value && idx < len - 1) go(idx + 1);
        maybeDone();
      });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace') {
          if (c.value) { c.value = ''; paint(); }
          else { go(idx - 1); if (cells[idx - 1]) { cells[idx - 1].value = ''; } paint(); }
          e.preventDefault();
        } else if (e.key === 'ArrowLeft') { go(idx - 1); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { go(idx + 1); e.preventDefault(); }
      });
      c.addEventListener('paste', function (e) {
        var t = (e.clipboardData || window.clipboardData).getData('text') || '';
        t = t.replace(/\D/g, '').slice(0, len);
        if (!t) return;
        e.preventDefault();
        for (var k = 0; k < len; k++) cells[k].value = t[k] || '';
        paint();
        go(Math.min(t.length, len - 1));
        maybeDone();
      });
      c.addEventListener('focus', function () { c.select && c.select(); });
    });

    if (opts.autoFocus !== false) setTimeout(function () { go(0); }, 60);

    return {
      el: box,
      value: val,
      clear: function () { cells.forEach(function (c) { c.value = ''; }); paint(); go(0); },
      focus: function () { go(0); },
      shake: function () { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
    };
  }

  window.HabkaOTP = { mount: mount };
})();
