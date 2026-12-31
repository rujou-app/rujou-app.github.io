/* رجوع — طلب تفعيل الإشعارات أول ما التطبيق يفتح
   ملف مستقل: مش بيلمس كود التطبيق الأصلي. */
(function () {
  'use strict';
  var D = document;
  var ASKED = 'rj_notif_asked';
  var SHOWN = 'rj_notif_shown_at';

  function perm() {
    try { return ('Notification' in window) ? Notification.permission : 'unsupported'; } catch (e) { return 'unsupported'; }
  }
  function isIOS() {
    try {
      var ua = navigator.userAgent || '';
      if (/iPad|iPhone|iPod/.test(ua)) return true;
      return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    } catch (e) { return false; }
  }
  /* جوه تطبيق أندرويد (WebView) الإذن بيتطلب من النظام، مش من صفحة الويب */
  function inApp() {
    try {
      if (window.RujooNative && window.RujooNative.isNative && window.RujooNative.isNative()) return true;
      if (window.Android || window.AndroidBridge) return true;
      if (/;\s*wv\)/.test(navigator.userAgent || '')) return true;
    } catch (e) {}
    return false;
  }
  function asked() { try { return localStorage.getItem(ASKED) === '1'; } catch (e) { return false; } }
  function markAsked() { try { localStorage.setItem(ASKED, '1'); } catch (e) {} }

  function css() {
    if (D.getElementById('rjnf-css')) return;
    var st = D.createElement('style');
    st.id = 'rjnf-css';
    st.textContent = [
      '#rjnf{position:fixed;inset:0;z-index:75;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(10,17,32,.55)}',
      '#rjnf.show{display:flex;animation:rjnfIn .22s ease}',
      '@keyframes rjnfIn{from{opacity:0}to{opacity:1}}',
      '#rjnf .rjnf-c{background:var(--card,#fffaf3);color:var(--txt,#1b2a4a);border:1px solid var(--line,#e6d6bd);border-radius:22px;padding:26px 22px 20px;max-width:380px;width:100%;text-align:center;box-sizing:border-box}',
      '#rjnf .rjnf-i{width:56px;height:56px;border-radius:16px;background:var(--sand,#f3e3c8);display:grid;place-items:center;margin:0 auto 14px;color:var(--navy,#1b2a4a)}',
      '#rjnf .rjnf-i svg{width:27px;height:27px}',
      '#rjnf h3{font-family:"Aref Ruqaa",Amiri,serif;font-size:25px;line-height:1.4;margin:0 0 8px;color:var(--ink,#1b2a4a);font-weight:700}',
      '#rjnf p{font-size:14.5px;line-height:1.95;color:var(--txt,#1b2a4a);margin:0 0 4px}',
      '#rjnf .rjnf-f{font-size:12px;line-height:1.8;color:var(--mut,#6f7284);margin-top:10px}',
      '#rjnf button{width:100%;font:inherit;cursor:pointer;border-radius:999px;padding:14px;font-size:15px;font-weight:800;margin-top:10px}',
      '#rjnf .rjnf-y{background:var(--navy,#1b2a4a);color:#fbf3ea;border:0}',
      '#rjnf .rjnf-n{background:transparent;color:var(--ink,#1b2a4a);border:1px solid var(--line,#e6d6bd);font-weight:700}'
    ].join('\n');
    D.head.appendChild(st);
  }

  var box = null;
  function build() {
    if (box) return box;
    css();
    box = D.createElement('div');
    box.id = 'rjnf';
    box.innerHTML =
      '<div class="rjnf-c" role="dialog" aria-modal="true" aria-labelledby="rjnf-t">' +
        '<div class="rjnf-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 3.4a5.6 5.6 0 0 0-5.6 5.6c0 3.1-.7 4.6-1.6 5.7-.4.5 0 1.2.6 1.2h13.2c.6 0 1-.7.6-1.2-.9-1.1-1.6-2.6-1.6-5.7A5.6 5.6 0 0 0 12 3.4Z"/>' +
          '<path d="M9.7 19.2a2.4 2.4 0 0 0 4.6 0"/></svg></div>' +
        '<h3 id="rjnf-t">فعّل إشعارات رجوع</h3>' +
        '<p>هنبعتلك تنبيه بوقت كل صلاة، وتذكير لو فاتتك.</p>' +
        '<button class="rjnf-y" type="button" id="rjnf-yes">سماح</button>' +
        '<button class="rjnf-n" type="button" id="rjnf-no">مش دلوقتي</button>' +
      '</div>';
    D.body.appendChild(box);
    D.getElementById('rjnf-no').onclick = function () { close(); };
    D.getElementById('rjnf-yes').onclick = function () { ask(); };
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    return box;
  }
  function open() { build(); box.classList.add('show'); }
  function close() { if (box) box.classList.remove('show'); markAsked(); }

  function ask() {
    markAsked();
    var done = function (p) {
      close();
      try {
        if (p === 'granted') { if (window.toast) toast('الإشعارات اتفعّلت ✓'); }
        else if (p === 'denied') { if (window.toast) toast('الإشعارات مقفولة. تقدر تفتحها من إعدادات المتصفح.'); }
      } catch (e) {}
      try { if (typeof window.render === 'function') window.render(); } catch (e) {}
    };
    try {
      if (!('Notification' in window)) { close(); return; }
      var r = Notification.requestPermission(function (p) { done(p); });
      if (r && typeof r.then === 'function') r.then(done).catch(function () { done(Notification.permission); });
    } catch (e) { close(); }
  }

  function start() {
    if (!('Notification' in window)) return;
    if (perm() !== 'default') return;
    if (asked()) return;
    if (inApp()) return;              /* جوه تطبيق أندرويد الإذن بيتطلب من النظام */
    if (location.protocol === 'file:') return;
    var tries = [2600, 9000, 24000];
    tries.forEach(function (ms, i) {
      setTimeout(function () {
        if (perm() !== 'default' || asked()) return;
        var home = true;
        try { home = !(window.S && window.S.tab && window.S.tab !== 'home'); } catch (e) {}
        if (!home && i < tries.length - 1) return;
        open();
        try { localStorage.setItem(SHOWN, String(Date.now())); } catch (e) {}
      }, ms);
    });
  }

  window.RJnotifAsk = function () { open(); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();

/* تحميل ملفات الإضافات (التذكيرات + مشغل الفيديو) */
(function () {
  try {
    ['/rj-reminders.js', '/rj-vplayer.js'].forEach(function (src) {
      if (document.querySelector('script[src="' + src + '"]')) return;
      var s = document.createElement('script');
      s.src = src;
      s.defer = true;
      (document.head || document.documentElement).appendChild(s);
    });
  } catch (e) {}
})();
