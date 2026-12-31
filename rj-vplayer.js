/* رجوع — مشغل الفيديو: بعرض الصفحة + زرار ملء الشاشة */
(function () {
  'use strict';
  var D = document;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function block(id, title) {
    return '<div class="rjvp" data-id="' + esc(id) + '" style="width:100%">' +
      '<div class="rjvp-box" style="position:relative;width:100%;aspect-ratio:16/9;background:#0f1524;border-radius:14px;overflow:hidden">' +
        '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) + '?rel=0&playsinline=1&autoplay=1" ' +
          'style="position:absolute;inset:0;width:100%;height:100%;border:0" ' +
          'allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen ' +
          'referrerpolicy="strict-origin-when-cross-origin" title="' + esc(title || 'فيديو') + '"></iframe>' +
      '</div>' +
      '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;align-items:center">' +
        '<button class="chip" data-rjfs="1" style="font-size:13px">ملء الشاشة</button>' +
        '<a class="chip" href="https://www.youtube.com/watch?v=' + esc(id) + '" target="_blank" rel="noopener" style="font-size:13px;text-decoration:none">افتح على يوتيوب</a>' +
      '</div>' +
    '</div>';
  }

  function play(card, id, title) {
    var box = D.getElementById('v_' + id);
    if (!box) return;
    var host = box.parentNode;
    if (!host) return;
    try { host.style.gridColumn = '1 / -1'; } catch (e) {}
    box.outerHTML = block(id, title);
    var b = D.querySelector('.rjvp[data-id="' + id + '"] .rjvp-box');
    if (b) {
      try { b.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
    }
  }

  D.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var fs = t.closest('[data-rjfs]');
    if (fs) {
      ev.preventDefault();
      var box = fs.closest('.rjvp').querySelector('.rjvp-box');
      try {
        if (D.fullscreenElement) { D.exitFullscreen(); return; }
        if (box.requestFullscreen) box.requestFullscreen();
        else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen();
      } catch (e) {}
      return;
    }
    var el = t.closest('[id^="v_"]');
    if (!el) return;
    var id = el.id.slice(2);
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return;
    var titleEl = el.parentNode ? el.parentNode.querySelector('b') : null;
    ev.preventDefault();
    ev.stopPropagation();
    play(el.parentNode, id, titleEl ? titleEl.textContent : '');
  }, true);

  /* على الموبايل: الفيديوهات تبقى عمود واحد بعرض الصفحة */
  function oneCol() {
    try {
      if (window.innerWidth > 600) return;
      var gs = D.querySelectorAll('#app div[style*="minmax(250px"]');
      for (var i = 0; i < gs.length; i++) gs[i].style.gridTemplateColumns = '1fr';
    } catch (e) {}
  }
  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () { var o = R.apply(this, arguments); try { setTimeout(oneCol, 60); } catch (e) {} return o; };
  }
  try { new MutationObserver(function () { oneCol(); }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
  setTimeout(oneCol, 900);
})();
