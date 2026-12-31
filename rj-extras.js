/* رجوع — إضافات: زرار «تنزيل التطبيق» + زرار «شارك التطبيق»
   ملف مستقل: مش بيلمس كود التطبيق الأصلي. */
(function () {
  'use strict';
  var SITE = 'https://rujou.web.app';
  var APK_BASE = 'https://cdn.jsdelivr.net/gh/rujou-app/rujou-app.github.io@main/download/rujoo-1.3.0.apk';
  /* كسر الكاش اليومي: الرابط بيتغير كل يوم فالملف بييجي آخر نسخة على طول */
  var APK = APK_BASE + '?d=' + new Date().toISOString().slice(0, 10);
  var SHARE_TEXT = '«رجوع» تطبيق إسلامي بيجمع مواقيت الصلاة والقرآن بالتفسير والأذكار وأسماء الله الحسنى.';
  var ua = navigator.userAgent || '';
  var isAndroid = /android/i.test(ua);
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* هل إحنا جوه التطبيق نفسه (APK/PWA) ولا في متصفح عادي؟ */
  function inApp() {
    try {
      var mq = window.matchMedia;
      if (mq) {
        if (mq('(display-mode: standalone)').matches) return true;
        if (mq('(display-mode: fullscreen)').matches) return true;
        if (mq('(display-mode: minimal-ui)').matches) return true;
      }
      if (navigator.standalone === true) return true;
      if (window.Android || window.AndroidBridge || window.RJApp || window.RJAndroid ||
          window.rujooApp || window.rujoo || window.ReactNativeWebView || window.__RJ_NATIVE__) return true;
      var u = navigator.userAgent || '';
      if (/;\s*wv\)/.test(u) || /rujooapp|rujoo-app|rujoo\/\d/i.test(u)) return true;
    } catch (e) {}
    return false;
  }
  var DL_KEY = 'rj_dl_off';

  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  var css = document.createElement('style');
  css.textContent = [
    '#rjdl{position:sticky;top:0;z-index:4;background:#1b2a4a;color:#fbf3ea;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding:9px 14px;font-family:Tajawal,system-ui,sans-serif;font-size:14px;font-weight:700;box-shadow:0 2px 8px rgba(27,42,74,.15)}',
    '#rjdl .rjdl-main{background:#fbf3ea;color:#1b2a4a;border-radius:999px;padding:8px 20px;text-decoration:none;font-weight:800;font-size:14px;display:inline-flex;align-items:center;gap:7px;border:0;cursor:pointer;font-family:inherit}',
    '#rjdl .rjdl-main svg{width:17px;height:17px}',
    '#rjdl .rjdl-alt{color:#e0b28f;text-decoration:none;font-weight:600;font-size:12px;background:none;border:0;cursor:pointer;font-family:inherit;padding:4px}',
    '#rjdl .rjdl-x{background:transparent;border:0;color:#e0b28f;font-size:19px;line-height:1;padding:2px 4px;cursor:pointer;font-family:inherit}',
    '#rjsh{position:fixed;inset:0;z-index:70;background:rgba(10,17,32,.62);display:none;align-items:center;justify-content:center;padding:20px}',
    '#rjsh.show{display:flex}',
    '#rjsh .c{background:#fbf3ea;color:#2b3350;border-radius:22px;padding:24px 22px;max-width:370px;width:100%;text-align:center;font-family:Tajawal,system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.25);position:relative}',
    '#rjsh h3{font-family:"Aref Ruqaa",Amiri,serif;color:#1b2a4a;font-size:23px;margin:0 0 10px;font-weight:700}',
    '#rjsh p{font-size:15px;line-height:1.95;margin:8px 0;color:#2b3350}',
    '#rjsh .small{font-size:13px;color:#6f7284}',
    '#rjsh img{width:168px;height:168px;margin:12px auto 4px;display:block;border-radius:14px;border:1px solid #eadfce}',
    '#rjsh .b{display:block;background:#1b2a4a;color:#fbf3ea;text-decoration:none;border-radius:999px;padding:13px;font-weight:800;margin-top:14px;font-size:15px;border:0;width:100%;cursor:pointer;font-family:inherit}',
    '#rjsh .g{background:transparent;border:1px solid #eadfce;color:#1b2a4a;border-radius:999px;padding:11px;width:100%;font-family:inherit;font-size:14px;font-weight:700;margin-top:9px;cursor:pointer}',
    '#rjsh .x{position:absolute;top:12px;left:12px;background:transparent;border:0;color:#1b2a4a;font-size:24px;line-height:1;cursor:pointer;padding:6px;opacity:.55}'
  ].join('\n');
  document.head.appendChild(css);

  var DL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5v11" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M7.6 10.4L12 14.8l4.4-4.4" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.8 18.6h14.4" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/></svg>';

  /* ---------- الشيت (نافذة الشرح) ---------- */
  var sheet = mk('div', null, '');
  sheet.id = 'rjsh';
  var card = mk('div', 'c', '');
  var xBtn = mk('button', 'x', '×');
  xBtn.setAttribute('aria-label', 'إغلاق');
  xBtn.onclick = function () { sheet.classList.remove('show'); };
  card.appendChild(xBtn);
  sheet.appendChild(card);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.classList.remove('show'); });

  function openSheet(html) {
    card.innerHTML = '';
    card.appendChild(xBtn);
    card.insertAdjacentHTML('beforeend', html);
    sheet.classList.add('show');
    var c = card.querySelector('.g,.b');
    if (c) c.addEventListener('click', function () { sheet.classList.remove('show'); });
  }

  function iosSheet() {
    openSheet('<h3>ثبّت التطبيق على الآيفون</h3>' +
      '<p>١. افتح الموقع بسفاري<br>٢. اضغط زر المشاركة<br>٣. اختار «أضف إلى الشاشة الرئيسية»</p>' +
      '<p class="small">كده التطبيق يبقى زي أي تطبيق على موبايلك.</p>' +
      '<button class="g">تمام</button>');
  }

  function desktopSheet() {
    openSheet('<h3>نزّل التطبيق على موبايلك</h3>' +
      '<p class="small">امسح الكود بكاميرا موبايلك، وهيفتح لك الموقع.</p>' +
      '<img src="/qr.png" alt="كود فتح موقع رجوع على الموبايل" width="168" height="168">' +
      '<a class="b" href="' + APK + '" rel="noopener">تنزيل لأندرويد</a>' +
      '<p class="small" style="margin-top:12px">آيفون؟ افتح <b>rujou.web.app</b> في سفاري وبعدين «أضف إلى الشاشة الرئيسية».</p>');
  }

  /* ---------- الزرار فوق ---------- */
  function buildBar() {
    if (document.getElementById('rjdl')) return;
    if (inApp()) return;
    try { if (localStorage.getItem(DL_KEY) === '1') return; } catch (e) {}
    var bar = mk('div', null, '');
    bar.id = 'rjdl';
    var main = mk('button', 'rjdl-main', DL_ICON + '<span>تنزيل التطبيق</span>');
    if (isAndroid) {
      main.onclick = function () { location.href = APK; };
      var alt = mk('button', 'rjdl-alt', 'استخدمه من المتصفح');
      alt.onclick = function () { bar.style.display = 'none'; };
      bar.appendChild(main);
      bar.appendChild(alt);
    } else if (isIOS) {
      main.onclick = iosSheet;
      bar.appendChild(main);
    } else {
      main.onclick = desktopSheet;
      bar.appendChild(main);
    }
    var x = mk('button', 'rjdl-x', '×');
    x.setAttribute('aria-label', 'إغلاق');
    x.onclick = function () { bar.style.display = 'none'; try { localStorage.setItem(DL_KEY, '1'); } catch (e) {} };
    bar.appendChild(x);

    var app = document.getElementById('app');
    if (app && app.parentNode) app.parentNode.insertBefore(bar, app);
    else document.body.insertBefore(bar, document.body.firstChild);
  }

  /* ---------- زرار المشاركة ---------- */
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { done(); }, function () { fallback(); });
    } else fallback();
    function done() { if (window.toast) { try { toast('تم نسخ اللينك'); } catch (e) {} } }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy');
        document.body.removeChild(ta); done();
      } catch (e) {}
    }
  }

  function shareApp() {
    var full = SHARE_TEXT + '\n' + SITE;
    if (navigator.share) {
      navigator.share({ title: 'رجوع', text: SHARE_TEXT, url: SITE }).catch(function () {});
      return;
    }
    copyText(full);
  }
  window.rjShareText = function () { return SHARE_TEXT + '\n' + SITE; };
  window.rjShare = shareApp;

  var SHARE_ICON = '<svg viewBox="0 0 24 24" class="ri" aria-hidden="true" focusable="false">' +
    '<path d="M12 15.2V4.2" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M8.2 7.6L12 3.8l3.8 3.8" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M5.6 12.4v6.4h12.8v-6.4" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';

  function addShareRow() {
    var app = document.getElementById('app');
    if (!app || document.getElementById('rjshare')) return;
    var first = app.querySelector('button[onclick^="goSub"]');
    if (!first || !first.parentNode) return;
    var row = document.createElement('button');
    row.id = 'rjshare';
    row.innerHTML = '<span>' + SHARE_ICON + '</span>شارك التطبيق';
    row.addEventListener('click', function (e) { e.preventDefault(); shareApp(); });
    first.parentNode.insertBefore(row, first.nextSibling);
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; addShareRow(); }, 120); }

  function boot() {
    buildBar();
    document.body.appendChild(sheet);
    addShareRow();
    var app = document.getElementById('app');
    if (app && window.MutationObserver) new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* Google Analytics 4 — رجوع */
(function(){try{var s=document.createElement("script");s.async=1;s.src="https://www.googletagmanager.com/gtag/js?id=G-6Y53TQF18L";document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config","G-6Y53TQF18L");}catch(e){}})();
