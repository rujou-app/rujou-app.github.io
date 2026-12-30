/* رجوع — تنظيم «المزيد»: القصص والفيديوهات كأقسام، وإزالة تكرار «البنات» */
(function () {
  'use strict';
  var D = document;

  var GROUPS = {
    stories: { t: 'القصص', names: ['قصة السورة', 'القصص المؤثرة', 'قصص مؤثرة', 'قصص الأنبياء'] },
    videos: { t: 'الفيديوهات', names: ['خطب الجمعة', 'بودكاست', 'فيديوهات'] }
  };
  var HIDE = ['للبنات'];
  var STORE = { stories: [], videos: [] };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var ICON = {
    stories: '<path d="M4 5.5h6.5v14H4z"/><path d="M13.5 5.5H20v14h-6.5z"/><path d="M10.5 5.5v14"/>',
    videos: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.2v5.6l4.6-2.8z"/>'
  };
  function icon(k) {
    return '<span style="display:grid;place-items:center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg></span>';
  }

  function text(b) { return (b.textContent || '').trim(); }

  /* نلمّ الأزرار من صفحة «المزيد» ونسيب مكانها قسمين */
  function grab() {
    var app = D.getElementById('app');
    if (!app || !(window.S && S.tab === 'more') || S.sub) return;
    var grid = app.querySelector('.feel');
    if (!grid) return;

    var btns = Array.prototype.slice.call(grid.querySelectorAll('button'));

    HIDE.forEach(function (n) {
      btns.filter(function (b) { return text(b) === n; }).forEach(function (b) {
        if (b.parentNode) b.parentNode.removeChild(b);
      });
    });

    Object.keys(GROUPS).forEach(function (k) {
      GROUPS[k].names.forEach(function (n) {
        btns.filter(function (b) { return text(b) === n; }).forEach(function (b) {
          if (STORE[k].indexOf(b) < 0) {
            STORE[k].push(b);
            if (b.parentNode) b.parentNode.removeChild(b);
          } else if (b.parentNode) {
            b.parentNode.removeChild(b);
          }
        });
      });
    });

    Object.keys(GROUPS).forEach(function (k) {
      var id = 'rjsx-' + k;
      if (D.getElementById(id)) return;
      if (!STORE[k].length) return;
      var ref = grid.firstElementChild;
      var b = D.createElement('button');
      b.id = id;
      b.className = ref ? ref.className : '';
      b.innerHTML = icon(k) + esc(GROUPS[k].t);
      b.onclick = function () {
        if (!window.S) return;
        S.tab = 'more'; S.sub = 'rjsections'; S.grp = k;
        render(); window.scrollTo(0, 0);
      };
      grid.insertBefore(b, grid.firstChild);
    });
  }

  /* أي زرار تاني بيتحشر في الصفحة دي (زي «شجرة الصلاة») بيتشال */
  function prune() {
    var grid = D.getElementById('rjsx-grid');
    if (!grid) return;
    var keep = STORE[(window.S && S.grp) || 'stories'] || [];
    Array.prototype.slice.call(grid.children).forEach(function (c) {
      if (keep.indexOf(c) < 0) grid.removeChild(c);
    });
  }

  function subPage() {
    var k = (window.S && S.grp) || 'stories';
    var g = GROUPS[k] || GROUPS.stories;
    var h = '<div style="margin:2px 0 6px"><button class="chip" id="rjsx-back" style="font-size:12px">رجوع</button></div>' +
      '<h2 class="hi">' + esc(g.t) + '</h2>' +
      '<div class="mut" style="margin-bottom:10px">' + (k === 'stories' ? 'كل القصص في مكان واحد.' : 'كل الفيديوهات في مكان واحد.') + '</div>' +
      '<div class="feel" id="rjsx-grid"></div>';
    var app = D.getElementById('app');
    if (!app) return;
    app.innerHTML = h;
    var grid = D.getElementById('rjsx-grid');
    var back = D.getElementById('rjsx-back');
    if (back) back.onclick = function () { S.sub = null; render(); window.scrollTo(0, 0); };
    (STORE[k] || []).forEach(function (b) { grid.appendChild(b); });
    prune();
    try {
      if (window.__rjsxObs) window.__rjsxObs.disconnect();
      window.__rjsxObs = new MutationObserver(function () { prune(); });
      window.__rjsxObs.observe(grid, { childList: true });
    } catch (e) {}
    if (!grid.children.length) grid.innerHTML = '<div class="mut" style="font-size:13px">مفيش حاجة هنا لسه.</div>';
  }

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var out = R.apply(this, arguments);
      try {
        if (window.S && S.sub === 'rjsections') subPage();
        else grab();
      } catch (e) {}
      return out;
    };
  }
  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h.indexOf('rjsections') !== 0 || !window.S) return;
    var k = /videos/.test(h) ? 'videos' : 'stories';
    S.tab = 'more'; S.sub = null; render();
    setTimeout(function () { S.sub = 'rjsections'; S.grp = k; render(); window.scrollTo(0, 0); }, 900);
  }
  setInterval(function () { try { if (window.S && S.sub === 'rjsections') prune(); else grab(); } catch (e) {} }, 1200);
  setTimeout(fromHash, 700);
  setTimeout(function () { try { grab(); } catch (e) {} }, 700);
})();
