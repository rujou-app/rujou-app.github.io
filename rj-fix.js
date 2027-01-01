/* رجوع — إصلاحات: شريط التنزيل، شاشة البداية */
(function () {
  'use strict';
  var D = document;

  /* ١) شريط التنزيل: ما يغطّيش عنوان الصفحة، ولما يتقفل ميسيبش أثر مكانه */
  var st = D.createElement('style');
  st.textContent =
    '#rjdl{position:static!important;box-shadow:none!important;border-bottom:1px solid #e6d9c6}' +
    '#rjdl:empty{display:none!important}' +
    '.splash.off{display:none!important}';
  D.head.appendChild(st);

  function killBar() {
    var b = D.getElementById('rjdl');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#rjdl .rjdl-x') || t.closest('#rjdl .rjdl-alt')) setTimeout(killBar, 30);
  }, true);

  /* ٢) شاشة البداية: تتشال من الصفحة خالص بعد الإقلاع */
  function dropSplash() {
    var sp = D.getElementById('sp');
    if (!sp || !sp.parentNode) return;
    if (sp.classList.contains('off')) { sp.parentNode.removeChild(sp); return; }
    var mo = new MutationObserver(function () {
      if (sp.classList.contains('off')) {
        mo.disconnect();
        setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 420);
      }
    });
    try { mo.observe(sp, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
    setTimeout(function () {
      if (sp && sp.parentNode && sp.classList.contains('off')) sp.parentNode.removeChild(sp);
    }, 8000);
  }

  function boot() { dropSplash(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(dropSplash, 1500);
})();
