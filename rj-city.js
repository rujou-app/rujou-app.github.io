/* رجوع — تحديد المدينة بدون إذن الموقع
   التطبيق المثبّت (APK) مفيهوش إذن موقع، فزرار «حدّد موقعي» كان بيفشل.
   هنا: بنجرّب الموقع الأول، ولو مافيش إذن أو فشل، بنفتح اختيار المدينة.
   الملف مستقل ومش بيلمس كود التطبيق الأصلي. */
(function () {
  'use strict';
  var D = document;
  var CITIES = [
    ['القاهرة', 30.0444, 31.2357], ['الجيزة', 30.0131, 31.2089], ['٦ أكتوبر', 29.9285, 30.9188],
    ['الإسكندرية', 31.2001, 29.9187], ['بورسعيد', 31.2653, 32.3019], ['السويس', 29.9668, 32.5498],
    ['الإسماعيلية', 30.5965, 32.2715], ['دمياط', 31.4165, 31.8133], ['المنصورة', 31.0409, 31.3785],
    ['الزقازيق', 30.5877, 31.5020], ['بنها', 30.4667, 31.1833], ['كفر الشيخ', 31.1107, 30.9388],
    ['طنطا', 30.7865, 31.0004], ['شبين الكوم', 30.5500, 31.0167], ['دمنهور', 31.0341, 30.4682],
    ['الفيوم', 29.3084, 30.8428], ['بني سويف', 29.0661, 31.0994], ['المنيا', 28.1099, 30.7503],
    ['أسيوط', 27.1809, 31.1837], ['سوهاج', 26.5591, 31.6957], ['قنا', 26.1551, 32.7160],
    ['الأقصر', 25.6872, 32.6396], ['أسوان', 24.0889, 32.8998], ['الغردقة', 27.2579, 33.8116],
    ['مرسى مطروح', 31.3543, 27.2373], ['العريش', 31.1316, 33.7984], ['شرم الشيخ', 27.9158, 34.3300],
    ['الخارجة', 25.4514, 30.5464],
    ['مكة المكرمة', 21.4225, 39.8262], ['المدينة المنورة', 24.5247, 39.5692], ['الرياض', 24.7136, 46.6753],
    ['جدة', 21.4858, 39.1925], ['دبي', 25.2048, 55.2708], ['أبوظبي', 24.4539, 54.3773],
    ['الدوحة', 25.2854, 51.5310], ['الكويت', 29.3759, 47.9774], ['المنامة', 26.2285, 50.5860],
    ['مسقط', 23.5880, 58.3829], ['عمّان', 31.9454, 35.9284], ['بيروت', 33.8938, 35.5018],
    ['دمشق', 33.5138, 36.2765], ['بغداد', 33.3152, 44.3661], ['الخرطوم', 15.5007, 32.5599],
    ['تونس', 36.8065, 10.1815], ['الجزائر', 36.7538, 3.0588], ['الرباط', 34.0209, -6.8416],
    ['طرابلس', 32.8872, 13.1913], ['صنعاء', 15.3694, 44.1910], ['إستانبول', 41.0082, 28.9784],
    ['لندن', 51.5074, -0.1278], ['برلين', 52.5200, 13.4050], ['باريس', 48.8566, 2.3522],
    ['نيويورك', 40.7128, -74.0060]
  ];

  function css() {
    if (D.getElementById('rjcity-css')) return;
    var st = D.createElement('style');
    st.id = 'rjcity-css';
    st.textContent = [
      '#rjcity{position:fixed;inset:0;z-index:78;background:rgba(10,17,32,.55);display:none;align-items:center;justify-content:center;padding:16px;font-family:Tajawal,system-ui,sans-serif}',
      '#rjcity.show{display:flex}',
      '#rjcity .c{background:#fbf3ea;color:#1b2a4a;border-radius:22px;width:100%;max-width:390px;max-height:82vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.28)}',
      '#rjcity h3{margin:0;padding:18px 18px 8px;font-family:"Aref Ruqaa",Amiri,serif;font-size:22px;color:#1b2a4a}',
      '#rjcity p{margin:0;padding:0 18px 10px;font-size:12.5px;line-height:1.8;color:#6f7284}',
      '#rjcity input{margin:0 18px 10px;padding:11px 13px;border:1px solid #e6d6bd;border-radius:12px;font:inherit;font-size:14px;background:#fff;color:#1b2a4a}',
      '#rjcity .list{overflow:auto;padding:0 10px 8px;flex:1}',
      '#rjcity .row{display:block;width:100%;text-align:right;background:none;border:0;border-bottom:1px solid rgba(20,30,60,.07);padding:13px 10px;font:inherit;font-size:15px;font-weight:700;color:#1b2a4a;cursor:pointer}',
      '#rjcity .row:active{background:#f3e3c8}',
      '#rjcity .f{display:flex;gap:8px;padding:10px 14px 14px;border-top:1px solid #e6d6bd}',
      '#rjcity .f button{flex:1;font:inherit;font-size:13.5px;font-weight:800;border-radius:999px;padding:12px;cursor:pointer}',
      '#rjcity .gps{background:#1b2a4a;color:#fbf3ea;border:0}',
      '#rjcity .x{background:transparent;color:#1b2a4a;border:1px solid #e6d6bd}'
    ].join('\n');
    D.head.appendChild(st);
  }

  var box = null, onPick = null;

  function build() {
    if (box) return box;
    css();
    box = D.createElement('div');
    box.id = 'rjcity';
    box.innerHTML = '<div class="c" role="dialog" aria-modal="true" aria-label="اختار مدينتك">' +
      '<h3>اختار مدينتك</h3>' +
      '<p>عشان نحسب مواقيت الصلاة بدقة. اختيارك بيتحفظ على جهازك، ومش بيتبعت لحد.</p>' +
      '<input id="rjcity-q" type="search" placeholder="اكتب اسم المدينة..." autocomplete="off">' +
      '<div class="list" id="rjcity-list"></div>' +
      '<div class="f"><button class="gps" type="button" id="rjcity-gps">جرّب موقعي تاني</button>' +
      '<button class="x" type="button" id="rjcity-x">إلغاء</button></div></div>';
    D.body.appendChild(box);
    var q = box.querySelector('#rjcity-q'), list = box.querySelector('#rjcity-list');
    function paint() {
      var s = (q.value || '').trim();
      list.innerHTML = CITIES.filter(function (c) { return !s || c[0].indexOf(s) >= 0; })
        .map(function (c, i) { return '<button class="row" type="button" data-ci="' + CITIES.indexOf(c) + '">' + c[0] + '</button>'; }).join('')
        || '<div class="row" style="font-weight:400;color:#6f7284">مفيش مدينة بالاسم ده</div>';
    }
    q.addEventListener('input', paint);
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ci]'); if (!b) return;
      var c = CITIES[+b.getAttribute('data-ci')];
      close();
      if (typeof onPick === 'function') onPick(c[1], c[2], c[0]);
    });
    box.querySelector('#rjcity-x').onclick = function () { close(); };
    box.querySelector('#rjcity-gps').onclick = function () { close(); tryGps(true); };
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    paint();
    return box;
  }

  function open(cb) {
    onPick = cb;
    build().classList.add('show');
    var q = D.getElementById('rjcity-q');
    if (q) { q.value = ''; q.dispatchEvent(new Event('input')); setTimeout(function () { try { q.focus(); } catch (e) {} }, 60); }
  }
  function close() { if (box) box.classList.remove('show'); }

  function save(lat, lon, name) {
    try { sv('loc', { lat: +(+lat).toFixed(3), lon: +(+lon).toFixed(3), n: name }); } catch (e) {}
    try { PT = null; } catch (e) {}
    try { fetchPT(render); } catch (e) {}
    try { render(); } catch (e) {}
    try { toast('المواقيت اتظبطت على ' + name); } catch (e) {}
    try {
      var els = D.querySelectorAll('div,p,span');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.children.length === 0 && /الافتراضي\s+القاهرة/.test(el.textContent || '')) el.textContent = 'مدينتك: ' + name + '. اضغط لتغييرها.';
      }
    } catch (e) {}
  }

  var busy = false;
  function tryGps(fromPicker) {
    if (busy) return;
    if (!navigator.geolocation) { open(save); return; }
    busy = true;
    var done = false;
    var t = setTimeout(function () { if (done) return; done = true; busy = false; open(save); }, 6000);
    try {
      navigator.geolocation.getCurrentPosition(function (p) {
        if (done) return; done = true; clearTimeout(t); busy = false;
        save(p.coords.latitude, p.coords.longitude, 'موقعي');
      }, function () {
        if (done) return; done = true; clearTimeout(t); busy = false;
        open(save);
      }, { enableHighAccuracy: false, timeout: 5000, maximumAge: 600000 });
    } catch (e) {
      clearTimeout(t); busy = false; open(save);
    }
  }

  window.getLoc = function () { tryGps(false); };
  window.RJCity = { open: open, save: save };
})();
