/* شجرة التقدم — رسم نباتي يدوي (SVG) */
(function () {
  function mk(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), 1 | t);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function n1(v) { return Math.round(v * 10) / 10; }

  function limb(p0, p1, p2, w0, w1, steps) {
    steps = steps || 14;
    var L = [], R = [], i, t, mt, x, y, dx, dy, len, w;
    for (i = 0; i <= steps; i++) {
      t = i / steps; mt = 1 - t;
      x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0];
      y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1];
      dx = 2 * mt * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
      dy = 2 * mt * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
      len = Math.sqrt(dx * dx + dy * dy) || 1; dx /= len; dy /= len;
      w = (w0 + (w1 - w0) * Math.pow(t, 0.6)) / 2;
      L.push([x - dy * w, y + dx * w]);
      R.push([x + dy * w, y - dx * w]);
    }
    var d = 'M' + n1(L[0][0]) + ' ' + n1(L[0][1]);
    for (i = 1; i < L.length; i++) d += 'L' + n1(L[i][0]) + ' ' + n1(L[i][1]);
    d += 'A' + n1(w1 / 2) + ' ' + n1(w1 / 2) + ' 0 0 1 ' + n1(R[R.length - 1][0]) + ' ' + n1(R[R.length - 1][1]);
    for (i = R.length - 2; i >= 0; i--) d += 'L' + n1(R[i][0]) + ' ' + n1(R[i][1]);
    return d + 'Z';
  }

  var LEAF = 'M0 0C0.26 -0.32 0.74 -0.3 1 0C0.74 0.3 0.26 0.32 0 0Z';
  var LEAF2 = 'M0 0C0.34 -0.22 0.68 -0.22 1 0.04C0.66 0.28 0.28 0.24 0 0Z';

  function leaf(x, y, ang, len, tone, rib) {
    var tr = 'translate(' + n1(x) + ' ' + n1(y) + ') rotate(' + n1(ang) + ') scale(' + n1(len) + ')';
    if (!rib) return '<path d="' + (tone === 4 ? LEAF2 : LEAF) + '" transform="' + tr + '" fill="url(#lf' + tone + ')"/>';
    return '<path d="' + (tone === 4 ? LEAF2 : LEAF) + '" transform="' + tr + '" fill="url(#lf' + tone + ')" stroke="#33502f" stroke-opacity=".2" stroke-width=".7" vector-effect="non-scaling-stroke"/>' +
      '<path d="M0.12 0L0.88 0" transform="' + tr + '" stroke="#2b4129" stroke-opacity=".15" stroke-width=".8" vector-effect="non-scaling-stroke" fill="none"/>';
  }

  function petal(cx, cy, r, ang, tone) {
    return '<path d="M0 0C0.36 -0.46 0.92 -0.3 1 0C0.92 0.3 0.36 0.46 0 0Z" transform="translate(' + n1(cx) + ' ' + n1(cy) + ') rotate(' + n1(ang) + ') scale(' + n1(r) + ')" fill="url(#pt' + tone + ')"/>';
  }

  function flower(cx, cy, r, rnd, tone) {
    var h = '', k, a;
    tone = tone || 0;
    for (k = 0; k < 5; k++) {
      a = -90 + k * 72 + (rnd() - 0.5) * 26;
      h += petal(cx, cy, r * (0.8 + rnd() * 0.4), a, tone);
    }
    h += '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r * 0.26) + '" fill="#dfba7e"/>';
    h += '<circle cx="' + n1(cx - r * 0.07) + '" cy="' + n1(cy - r * 0.07) + '" r="' + n1(r * 0.11) + '" fill="#f4dfb4"/>';
    return h;
  }

  function bud(cx, cy, r, tone) {
    return '<ellipse cx="' + n1(cx) + '" cy="' + n1(cy) + '" rx="' + n1(r * 0.55) + '" ry="' + n1(r * 0.72) + '" fill="' + (tone ? '#c98b74' : '#b5573b') + '"/>' +
      '<ellipse cx="' + n1(cx - r * 0.18) + '" cy="' + n1(cy - r * 0.2) + '" rx="' + n1(r * 0.22) + '" ry="' + n1(r * 0.3) + '" fill="#e6b79c" opacity=".8"/>';
  }

  function grass(x, y, rnd, tone) {
    var h = '', i, dir, len, lean;
    for (i = 0; i < 3; i++) {
      dir = (rnd() - 0.5) * 2;
      len = 6 + rnd() * 10;
      lean = dir * len * 0.45;
      h += '<path d="M' + n1(x + dir * 1.6) + ' ' + n1(y) + 'Q' + n1(x + lean * 0.35) + ' ' + n1(y - len * 0.6) + ' ' + n1(x + lean) + ' ' + n1(y - len) + 'Q' + n1(x + lean * 0.25 + dir) + ' ' + n1(y - len * 0.45) + ' ' + n1(x + dir * 1.4) + ' ' + n1(y + 1) + 'Z" fill="' + tone + '" opacity="' + (0.5 + rnd() * 0.35).toFixed(2) + '"/>';
    }
    return h;
  }

  var DEFS = '<defs>' +
    '<linearGradient id="lf0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b6cb88"/><stop offset=".5" stop-color="#8caa66"/><stop offset="1" stop-color="#5f8150"/></linearGradient>' +
    '<linearGradient id="lf1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a5be78"/><stop offset=".5" stop-color="#7a9a5d"/><stop offset="1" stop-color="#4e6c44"/></linearGradient>' +
    '<linearGradient id="lf2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#90ad6b"/><stop offset=".5" stop-color="#658652"/><stop offset="1" stop-color="#3f5a3a"/></linearGradient>' +
    '<linearGradient id="lf3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#749056"/><stop offset=".5" stop-color="#516f46"/><stop offset="1" stop-color="#324a30"/></linearGradient>' +
    '<linearGradient id="lf4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d2dc9e"/><stop offset=".55" stop-color="#a9c17e"/><stop offset="1" stop-color="#7a9a5d"/></linearGradient>' +
    '<linearGradient id="bk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b58157"/><stop offset=".26" stop-color="#96653f"/><stop offset=".68" stop-color="#75492d"/><stop offset="1" stop-color="#4a2f1f"/></linearGradient>' +
    '<linearGradient id="bk2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a3b"/><stop offset="1" stop-color="#482e1d"/></linearGradient>' +
    '<radialGradient id="pt0" cx=".34" cy=".28" r=".9"><stop offset="0" stop-color="#e5b4a3"/><stop offset=".6" stop-color="#cb8b74"/><stop offset="1" stop-color="#a95a42"/></radialGradient>' +
    '<radialGradient id="pt1" cx=".34" cy=".28" r=".9"><stop offset="0" stop-color="#eec9a8"/><stop offset=".58" stop-color="#d9a173"/><stop offset="1" stop-color="#b97048"/></radialGradient>' +
    '<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4d8" stop-opacity=".55"/><stop offset=".6" stop-color="#fbe9c4" stop-opacity=".2"/><stop offset="1" stop-color="#fbe9c4" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="halo" cx=".5" cy=".44" r=".66"><stop offset="0" stop-color="#fdf6e9"/><stop offset=".74" stop-color="#f8efdc"/><stop offset="1" stop-color="#f2e5cc"/></radialGradient>' +
    '<filter id="f2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>' +
    '<filter id="f3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '</defs>';

  function ground(wide) {
    return '<ellipse cx="150" cy="300" rx="' + (wide ? 80 : 50) + '" ry="10" fill="#b89a70" opacity=".26" filter="url(#f3)"/>';
  }

  /* --- توليد هيكل الشجرة --- */
  function skeleton(level, rnd) {
    var twig = [], nodes = [], tips = [], mids = [];
    var cfg = level === 1 ? { len: 30, spread: 0.56, maxD: 2 }
      : level === 2 ? { len: 40, spread: 0.6, maxD: 3 }
        : level === 3 ? { len: 50, spread: 0.62, maxD: 4 }
          : { len: 62, spread: 0.64, maxD: 5 };

    function grow(x, y, ang, len, w, d) {
      var bend = (rnd() - 0.5) * 0.42;
      var x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      var cx = x + Math.cos(ang + bend * 0.5) * len * 0.55, cy = y + Math.sin(ang + bend * 0.5) * len * 0.55;
      twig.push([limb([x, y], [cx, cy], [x2, y2], w, Math.max(1.5, w * 0.66), 10), d]);
      if (d < cfg.maxD) nodes.push([x2, y2, Math.max(1.5, w * 0.66) * 0.5]);
      if (d === cfg.maxD) { tips.push([x2, y2, ang, d]); return; }
      if (d === cfg.maxD - 1) mids.push([x2, y2, ang, d]);
      var kids = d === 0 ? 3 : (rnd() < 0.4 ? 3 : 2);
      for (var k = 0; k < kids; k++) {
        var off = (k - (kids - 1) / 2) * cfg.spread * (0.85 + rnd() * 0.4);
        grow(x2, y2, ang + off + (rnd() - 0.5) * 0.18, len * (0.72 + rnd() * 0.1), Math.max(1.5, w * 0.66), d + 1);
      }
    }
    var topY = level === 1 ? 250 : level === 2 ? 244 : 240;
    var trunkW = level === 1 ? 7 : level === 2 ? 13 : level >= 4 ? 21 : 17;
    grow(149, topY, -Math.PI / 2, cfg.len, trunkW * 0.52, 0);
    return { twig: twig, nodes: nodes, tips: tips, mids: mids, topY: topY, trunkW: trunkW };
  }

  function cluster(x, y, n, rx, ry, lmin, lmax, rnd, h) {
    var k, a, rr, px, py, ang, len, tone, up;
    h += '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(rx * 0.95) + '" ry="' + n1(ry * 0.95) + '" fill="#3f5c39" opacity=".42" filter="url(#f2)"/>';
    for (k = 0; k < n; k++) {
      a = rnd() * Math.PI * 2;
      rr = Math.pow(rnd(), 0.5);
      px = x + Math.cos(a) * rx * rr;
      py = y + Math.sin(a) * ry * rr;
      ang = (rnd() < 0.5 ? a * 180 / Math.PI : rnd() * 360) + (rnd() - 0.5) * 70;
      len = lmin + rnd() * (lmax - lmin);
      up = (168 - py) / 190 + (px < 150 ? 0.16 : -0.12) + (rnd() - 0.5) * 0.75;
      tone = up > 0.62 ? 0 : up > 0.24 ? 1 : up > -0.16 ? 2 : 3;
      if (up > 0.95 && rnd() > 0.55) tone = 4;
      h += leaf(px, py, ang, len, tone, rnd() > 0.42);
    }
    return h;
  }

  function foliageAt(sk, level, rnd) {
    var h = '', i, minX = 999, maxX = -999, minY = 999, maxY = -999;
    sk.tips.forEach(function (t) {
      minX = Math.min(minX, t[0]); maxX = Math.max(maxX, t[0]);
      minY = Math.min(minY, t[1]); maxY = Math.max(maxY, t[1]);
    });
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    var rx = (maxX - minX) / 2 + 16, ry = (maxY - minY) / 2 + 16;

    /* الحشو الداخلي: بيملا قلب التاج */
    var fill = level === 1 ? 6 : level === 2 ? 14 : level === 3 ? 28 : 48;
    for (i = 0; i < fill; i++) {
      var a = rnd() * Math.PI * 2, rr = Math.pow(rnd(), 0.62);
      var px = cx + Math.cos(a) * rx * rr * 0.92;
      var py = cy + Math.sin(a) * ry * rr * 0.86;
      if (py > cy + ry * 0.78 && Math.abs(px - 150) < 26) continue;
      h = cluster(px, py, 13, 16, 13, 7, 11, rnd, h);
    }
    if (level >= 3) {
      h = cluster(cx - rx * 0.26, cy + ry * 0.62, 14, 20, 15, 7, 11, rnd, h);
      h = cluster(cx + rx * 0.28, cy + ry * 0.58, 14, 20, 15, 7, 11, rnd, h);
      h = cluster(cx, cy + ry * 0.72, 12, 18, 13, 7, 11, rnd, h);
    }
    for (i = 0; i < sk.mids.length; i++) h = cluster(sk.mids[i][0], sk.mids[i][1], 10, 14, 12, 7, 11, rnd, h);
    for (i = 0; i < sk.tips.length; i++) h = cluster(sk.tips[i][0], sk.tips[i][1], 18, 17, 14, 7.5, 12, rnd, h);
    return h;
  }

  function tree(level) {
    var rnd = mk(11 + level * 37);
    var h = '<svg viewBox="0 0 300 318" style="width:100%;max-width:330px;height:auto;display:block" role="img" aria-label="شجرة التقدم">';
    h += DEFS;
    h += '<rect x="2" y="2" width="296" height="314" rx="26" fill="url(#halo)"/>';
    h += ground(level >= 3);
    h += '<path d="M' + n1(150 - 26) + ' 300q26 -5 52 0" stroke="#a8875e" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/>';

    if (level === 0) {
      h += '<ellipse cx="150" cy="289" rx="16" ry="11" fill="#7a4d31"/>';
      h += '<ellipse cx="150" cy="287" rx="16" ry="11" fill="url(#bk)"/>';
      h += '<path d="M138 285q12-6 24 0" stroke="#6b4229" stroke-width="1.2" fill="none" opacity=".5"/>';
      h += '<path d="M150 278v-10" stroke="#6f8a52" stroke-width="2" stroke-linecap="round"/>';
      h += leaf(150, 267, -58, 11, 1) + leaf(151, 266, 34, 10, 2) + leaf(148, 271, -4, 9, 0);
      h += grass(138, 297, rnd, '#7d9c5f') + grass(163, 298, rnd, '#5d7f4e');
      return h + '</svg>';
    }

    if (level === 1) {
      /* برعم: ساق رفيع وورقتين وبرعم */
      var by = 300;
      h += '<path d="M150 ' + by + 'C150 ' + (by - 22) + ',148 ' + (by - 34) + ',152 ' + (by - 46) + '" stroke="#7a8f55" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
      h += '<path d="M150 ' + (by - 26) + 'C142 ' + (by - 34) + ',133 ' + (by - 40) + ',127 ' + (by - 52) + '" stroke="#7a8f55" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      h += '<path d="M151 ' + (by - 34) + 'C160 ' + (by - 42) + ',168 ' + (by - 48) + ',173 ' + (by - 60) + '" stroke="#7a8f55" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      h += leaf(128, by - 54, -124, 13, 1, 1) + leaf(129, by - 50, -46, 11, 2, 1);
      h += leaf(174, by - 62, -64, 13, 0, 1) + leaf(173, by - 58, 16, 11, 1, 1);
      h += leaf(152, by - 46, -96, 12, 0, 1) + leaf(149, by - 44, -12, 10, 2, 1);
      h += '<ellipse cx="152" cy="' + (by - 56) + '" rx="4" ry="5.6" fill="#c98b74"/>';
      h += '<ellipse cx="151" cy="' + (by - 58) + '" rx="1.6" ry="2.4" fill="#e6b79c" opacity=".8"/>';
      h += grass(132, 299, rnd, '#7d9c5f') + grass(168, 299, rnd, '#5d7f4e') + grass(150, 301, rnd, '#6d8f56');
      return h + '</svg>';
    }

    var sk = skeleton(level, rnd);
    var baseY = 300, topY = sk.topY, trunkW = sk.trunkW;

    h += '<ellipse cx="152" cy="296" rx="' + (level >= 3 ? 56 : 30) + '" ry="9" fill="#8b6a44" opacity=".15" filter="url(#f3)"/>';

    /* الجذع */
    var tw = trunkW, tTop = topY - 12, midY = (baseY + tTop) / 2;
    h += '<path d="M' + n1(150 - tw / 2) + ' ' + (baseY - 2) +
      'C' + n1(150 - tw / 2 - 1) + ' ' + n1(baseY - 16) + ',' + n1(150 - tw * 0.34) + ' ' + n1(midY) + ',' + n1(148 - tw * 0.24) + ' ' + tTop +
      'L' + n1(148 + tw * 0.24) + ' ' + tTop +
      'C' + n1(150 + tw * 0.34) + ' ' + n1(midY) + ',' + n1(150 + tw / 2 + 1) + ' ' + n1(baseY - 16) + ',' + n1(150 + tw / 2) + ' ' + (baseY - 2) + 'Q150 ' + (baseY + 1) + ' ' + n1(150 - tw / 2) + ' ' + (baseY - 2) + 'Z" fill="url(#bk)"/>';
    if (level >= 2) {
      h += '<path d="M' + n1(150 - tw * 0.42) + ' ' + (baseY - 18) + 'q-11 6 -15 16q11-1 17-7Z" fill="#7a4d31"/>';
      h += '<path d="M' + n1(150 + tw * 0.42) + ' ' + (baseY - 18) + 'q11 6 15 16q-11-1 -17-7Z" fill="#57371f"/>';
    }
    var i, y, sx;
    for (i = 0; i < 7; i++) {
      y = tTop + 8 + i * ((baseY - tTop - 24) / 7);
      sx = 148 - tw * 0.3 + (i % 3) * tw * 0.3;
      h += '<path d="M' + n1(sx) + ' ' + n1(y) + 'q' + (i % 2 ? -2 : 2) + ' 4 ' + (i % 2 ? -1.2 : 1.2) + ' 9" stroke="#3f2718" stroke-width="' + (0.6 + (i % 2) * 0.4) + '" fill="none" opacity=".38" stroke-linecap="round"/>';
    }
    h += '<path d="M' + n1(148 - tw * 0.3) + ' ' + n1(tTop + 10) + 'C' + n1(148 - tw * 0.36) + ' ' + n1(midY) + ',' + n1(149 - tw * 0.42) + ' ' + n1(baseY - 42) + ',' + n1(149 - tw * 0.38) + ' ' + n1(baseY - 18) + '" stroke="#a97650" stroke-width="1.2" fill="none" opacity=".3"/>';

    /* الفروع */
    sk.twig.forEach(function (t) {
      h += '<path d="' + t[0] + '" fill="' + (t[1] <= 1 ? 'url(#bk2)' : '#5c3b26') + '"/>';
    });
    sk.nodes.forEach(function (nd) {
      h += '<circle cx="' + n1(nd[0]) + '" cy="' + n1(nd[1]) + '" r="' + n1(nd[2]) + '" fill="#5c3b26"/>';
    });

    /* الورق */
    h += foliageAt(sk, level, rnd);
    /* ضوء دافي من فوق شمال */
    h += '<ellipse cx="118" cy="96" rx="96" ry="74" fill="url(#sun)" opacity=".5"/>';

    /* ورد على أطراف الأغصان */
    var fs = level === 1 ? 2 : level === 2 ? 3 : level === 3 ? 5 : 8;
    var picked = [], tries = 0;
    while (picked.length < fs && tries < 200) {
      tries++;
      var t2 = sk.tips[Math.floor(rnd() * sk.tips.length)];
      if (picked.some(function (p) { return Math.abs(p[0] - t2[0]) < 26 && Math.abs(p[1] - t2[1]) < 26; })) continue;
      picked.push(t2);
    }
    picked.forEach(function (p, k) {
      var sz = 4.6 + rnd() * 2.6;
      h += flower(p[0] + (rnd() - 0.5) * 8, p[1] + (rnd() - 0.5) * 8, sz, rnd, k % 2);
      if (k % 2 === 0) h += bud(p[0] + 7, p[1] + 5, sz * 0.6, k % 3 ? 1 : 0);
      else h += flower(p[0] - 8, p[1] + 6, sz * 0.6, rnd, 1 - (k % 2));
    });

    h += grass(132, 298, rnd, '#7d9c5f') + grass(170, 298, rnd, '#5d7f4e') + grass(150, 301, rnd, '#6d8f56') + grass(116, 300, rnd, '#88a363') + grass(186, 300, rnd, '#4c6a42');
    return h + '</svg>';
  }

  window.rjTreeSVG = tree;
})();
