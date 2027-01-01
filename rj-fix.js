/* رجوع — شاشة البداية: تتشال من الصفحة خالص بعد الإقلاع */
(function () {
  'use strict';
  var D = document;
  var st = D.createElement('style');
  st.textContent = '.splash.off{display:none!important}';
  D.head.appendChild(st);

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
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', dropSplash);
  else dropSplash();
  setTimeout(dropSplash, 1200);
})();
