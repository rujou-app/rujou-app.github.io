/* رجوع — قسم الفيديوهات الموسّع
   ملف مستقل: مش بيلمس كود التطبيق الأصلي. كل فيديو اتأكدنا إنه موجود ومتاح
   (شغلنا oEmbed على كل ID وطلع منه العنوان واسم القناة). */
(function () {
  'use strict';
  var D = document;

  var V = [
    { k: 'az', n: 'الشيخ أحمد العزب', s: [
      { n: 'سلسلة «أحلى حياة»', v: [
        ['XZ02_xtP17Y', 'الهداية', 61]
      ]},
      { n: 'سلسلة «الداعية المحترف»', v: [
        ['z2s9_dhn4XI', 'حدد هدفك ولا تهتم بالنتائج', 62]
      ]},
      { n: 'خطب الجمعة', v: [
        ['gs5Kfg9sg88', 'جنة الحياة: الرضا باختيار الله', 40],
        ['GmEf8iW5vxU', 'كيف تكون من أهل القرآن', 42],
        ['5uhnsJMN_BA', 'غفلة الإنسان: تشخيص وعلاج', 46],
        ['Yrml3wnLwkc', 'يدبر الأمر', 34],
        ['hPaU6O94NrE', 'حسن الظن بالله: شرح حديث يا عبادي', 29],
        ['IhQsetSBd4k', 'من عجائب الاستغفار', 34],
        ['bFdVmOc-dd8', 'الفرج بعد الشدة في رمضان', 45]
      ]},
      { n: 'محاضرات', v: [
        ['Ix7pMjR42xM', 'ماذا يحدث لك لو أحبك الله؟', 58],
        ['3cv3ESMmQys', 'علاج الفتور وتجديد الإيمان', 55]
      ]},
      { n: 'قصص', v: [
        ['fR6bQgFqOfA', 'قصة حاتم والفلوس', 11]
      ]}
    ]},
    { k: 'amgad', n: 'الشيخ أمجد سمير', s: [
      { n: 'تدبر القرآن', v: [
        ['dYZT9fWN3sI', 'سؤال المعنى: تدبر صدر سورة الإنسان', 76],
        ['hIok9sT3Zck', 'ما أجهلك: تأملات في سورة البروج', 71],
        ['nXyyaUk68ZY', 'دين ودنيا: تأملات في سورة الحديد', 74],
        ['avh5JegXOKE', 'الصلاة: اهدنا — تدبر سورة الفاتحة', 62]
      ]},
      { n: 'محاضرات', v: [
        ['HeQwk6yWdLk', 'الرجاء', 71],
        ['H-Sqw_HV6eQ', 'إني عبدك', 45]
      ]},
      { n: 'قصص', v: [
        ['0HN-lJIH0d8', 'الحريق', 81],
        ['yYOuiBaNMrQ', 'الصخرة', 80]
      ]}
    ]},
    { k: 'sha', n: 'الشيخ محمد متولي الشعراوي', s: [
      { n: 'تفسير السور كاملة', v: [
        ['xNhaH27w2xY', 'تفسير سورة يس كاملة', 715],
        ['jNo0Jb0lzB4', 'تفسير سورة الرحمن كاملة', 199],
        ['U1hBTCgiR2M', 'تفسير سورة الحشر كاملة', 177],
        ['O84qzzW08dw', 'تفسير سورة الفاتحة', 48]
      ]},
      { n: 'تفسير آيات', v: [
        ['3z7iAHJcabs', 'وما كان لنفس أن تؤمن إلا بإذن الله', 28],
        ['x8aJqqJ_c2s', 'الفرق بين الشيطان والنفس الأمارة بالسوء', 45],
        ['XtNzvoe2HcQ', 'إن ربك فعال لما يريد', 45],
        ['ka5TSddgeyA', 'فاستقم كما أمرت', 45]
      ]},
      { n: 'خواطر وقصص', v: [
        ['OmqkX9fpzfs', 'من لحظات اليأس إلى بداية الفرج', 46],
        ['BcJDQi48Rxk', 'قصة عن اليقين بالله', 11]
      ]}
    ]},
    { k: 'hassan', n: 'الشيخ محمد حسان', s: [
      { n: 'محاضرات', v: [
        ['YVHrQsLKYfE', 'صفات المسارعين إلى الخيرات', 48],
        ['zk8cY0YIfgk', 'ومن يتق الله يجعل له مخرجًا', 42],
        ['MzVQVbURScQ', 'الحياة الطيبة', 26],
        ['xGj0S1PMHbE', 'علوّ الهمة وصدق الإرادة', 35],
        ['dZHLsqfCEBI', 'الخوف والرجاء', 44],
        ['VxptgQjNa54', 'أيها المبتلى لست وحدك', 30]
      ]},
      { n: 'خطب الجمعة', v: [
        ['anBQBlYFBVU', 'ففروا إلى الله', 50],
        ['bRviimtG-v4', 'جهاد الشيطان', 28]
      ]}
    ]},
    { k: 'kafi', n: 'د. عمر عبد الكافي', s: [
      { n: 'محاضرات المغرب', v: [
        ['Enr7x4BkIJM', 'كرم الله فوق ما تتخيل', 46],
        ['QMvZ-a2GKis', 'أسرار أربعة لتعيش بلا قلق', 40],
        ['F1JTkXrcgcY', 'كيف ترضى بما كتبه الله لك؟', 54]
      ]},
      { n: 'دروس ومحاضرات', v: [
        ['u2VWrByzjyY', 'المال', 65],
        ['FTgUmcDwVW4', 'بين الشرع والطبع', 54],
        ['ggpPLhKhzvc', 'اصنع سعادتك', 62]
      ]}
    ]},
    { k: 'hosny', n: 'مصطفى حسني', s: [
      { n: 'ندوات ومحاضرات', v: [
        ['4gnQXObEMkc', 'بناء الإنسان الواعي', 74],
        ['T_4HwhWCzJ4', 'ثمن سكينة الحال', 78],
        ['awEA6TTwuLY', 'التعامل مع المتغيرات', 71],
        ['2uCJvyvZ6UI', 'أثر الوصل بالله على استقرار النفسية', 57],
        ['WYfjjZBFfr0', 'ثلاث حصون تحمي قلبك من القسوة', 58]
      ]},
      { n: 'رمضان', v: [
        ['zCh7ApILAmE', 'البحث عن معية الله في رمضان', 69]
      ]}
    ]}
  ];

  function total() { var t = 0; V.forEach(function (sh) { sh.s.forEach(function (sr) { t += sr.v.length; }); }); return t; }
  function countOf(sh) { var t = 0; sh.s.forEach(function (sr) { t += sr.v.length; }); return t; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); }
  function dur(m) { return m >= 60 ? ar(Math.floor(m / 60)) + ' س ' + (m % 60 ? ar(m % 60) + ' د' : '') : ar(m) + ' دقيقة'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var FILTER = 'all';

  function card(id, title, mins) {
    var fav = false;
    try { fav = (favs().v || []).some(function (x) { return x.id === id; }); } catch (e) {}
    return '<div class="card story">' +
      '<div id="v_' + id + '" onclick="playV(\'' + id + '\')" style="cursor:pointer;position:relative;background:var(--navy);aspect-ratio:16/9">' +
        '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" style="width:100%;height:100%;object-fit:cover;opacity:.85" onerror="this.style.display=\'none\'">' +
        '<div style="position:absolute;inset:0;display:grid;place-items:center">' +
          '<span style="width:54px;height:54px;border-radius:50%;background:var(--gold);display:grid;place-items:center;color:#fff">' +
            '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>' +
          '</span>' +
        '</div>' +
      '</div>' +
      '<div class="bd row" style="justify-content:space-between;align-items:center">' +
        '<div style="flex:1"><b style="font-size:14.5px;line-height:1.6;display:block">' + esc(title) + '</b><span class="mut" style="font-size:11.5px">' + dur(mins) + '</span></div>' +
        '<button class="chip" id="fv_' + id + '" onclick="togV(\'' + id + '\',this.dataset.t)" data-t="' + esc(title) + '" style="font-size:16px">' + (fav ? '♥' : '♡') + '</button>' +
      '</div></div>';
  }

  function page() {
    var h = '<h2 class="hi">فيديوهات</h2>' +
      '<div class="mut" style="margin-bottom:4px">' + ar(total()) + ' فيديو لدروس وخطب وتفسير، بتشتغل جوه التطبيق. محتاجة إنترنت.</div>';

    h += '<div class="mshaf-chips" style="display:flex;gap:6px;overflow-x:auto;margin:10px 0 4px;padding-bottom:2px">';
    h += '<button class="chip' + (FILTER === 'all' ? ' on' : '') + '" onclick="RJVset(\'all\')">الكل</button>';
    V.forEach(function (sh) {
      h += '<button class="chip' + (FILTER === sh.k ? ' on' : '') + '" onclick="RJVset(\'' + sh.k + '\')">' + esc(sh.n.replace('الشيخ ', '')) + '</button>';
    });
    h += '</div>';

    V.forEach(function (sh) {
      if (FILTER !== 'all' && FILTER !== sh.k) return;
      h += '<div class="label" style="margin-top:18px;font-size:15px;color:var(--ink);font-weight:800">' + esc(sh.n) +
        ' <span style="color:var(--mut);font-weight:400;font-size:12px">· ' + ar(countOf(sh)) + ' فيديو</span></div>';
      h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;align-items:start">';
      sh.s.forEach(function (sr) {
        h += '<div class="mut" style="grid-column:1/-1;margin:8px 0 0;color:var(--gold);font-weight:700;font-size:12.5px">' + esc(sr.n) + '</div>';
        sr.v.forEach(function (v) { h += card(v[0], v[1], v[2]); });
      });
      h += '</div>';
    });
    return h;
  }

  window.RJVset = function (k) { FILTER = k; render(); window.scrollTo(0, 0); };
  window.RJVIDEOS = V;


  // «أقسام رجوع» (بلوك السيو) يظهر في صفحة «المزيد» بس
  function seo() {
    var el = D.getElementById('rj-seo');
    if (!el) return;
    var more = (window.S && S.tab === 'more');
    el.style.display = more ? '' : 'none';
  }
  var RND = window.render;
  if (typeof RND === 'function') {
    window.render = function () { var o = RND.apply(this, arguments); try { seo(); } catch (e) {} return o; };
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', seo); else seo();
  setTimeout(seo, 900);
  try { new MutationObserver(seo).observe(D.getElementById('app') || D.body, { childList: true }); } catch (e) {}

  var R = window.videos;
  if (typeof R === 'function') window.videos = function () { return page(); };
})();


/* v54: شيوخ جدد */
(function () {
  var A = window.RJVIDEOS || [];
  [
{ k: 'hazem', n: 'د. حازم شومان', s: [
      { n: 'محاضرات', v: [
          ['CevNdfVqdq4', 'نافذة على جهنم', 70],
          ['YEPrxtu2Vkk', 'قواعد المعركة الأخيرة', 64],
          ['eMEa1IHp_ws', 'حينما تصبح قيمتك في الحياة صفر', 62],
          ['tPiER-BrshU', 'وأزلفت الجنة للمتقين', 71],
          ['Bakius-Mo98', 'استرجل !', 55],
          ['8LYSwY8qPmk', 'شباب عادوا إلى الله', 75],
          ['GIORCm71jFE', 'ثورة في منتصف الليل', 36],
          ['b0Y15ZvnLTo', 'القوانين الربانية لحل جميع مشاكل حياتك', 41]
      ]},
      { n: 'خطب الجمعة', v: [
          ['vmPOpq9Cxvs', 'و لا تسوى !', 53],
          ['CZyjS2E1zGc', 'كره الله انبعاثهم فثبطهم فكر النفاق', 62],
          ['zeYV74z2OUA', 'هل أنت مستعد للقاء الله ؟! " كفى بالموت واعظًا "', 48],
          ['mJso5-skPmg', 'نفسي أرتاح " أسباب الراحة في الحياة "', 51],
          ['2kDR9T2ZT6A', 'يدبر الأمر من السماء', 48]
      ]}
    ]},
    ,{ k: 'ghaliz', n: 'الشيخ محمد الغليظ', s: [
      { n: 'فضفضة الأحد', v: [
          ['YCMpysvuLMk', 'سر الخلوات - محمد الغليظ', 77],
          ['zVj2KSM99GA', 'صفحة جديدة مع الله - فضفضة الأحد - محمد الغليظ', 32],
          ['-tsK-nfOAsY', 'المره دي بجد - محمد الغليظ', 58],
          ['TekUXbQ-BS8', 'أوصفهالك - محمد الغليظ', 84],
          ['ZfVz1-2drvo', 'لابد من ألم فضفضة - محمد الغليظ', 33],
          ['43RrFPosOuw', 'ابدأ العبادة .. رمضان قرّب فضفضة - محمد الغليظ', 36],
          ['t8hahBt2mAU', 'إجابة سؤال ((من أين أبدأ؟)) - فضفضة الأحد - محمد الغليظ', 29],
          ['OohSOex986o', 'جدول عبادتك لله - فضفضة الأحد - محمد الغليظ', 50],
          ['rKMjDTnRc2g', 'كيف تواظب على قيام الليل؟ - فضفضة الأحد - محمد الغليظ', 56]
      ]},
      { n: 'سلسلة كلمات', v: [
          ['SwQhgvS5y-s', 'أحسن إخلاص - محمد الغليظ', 60],
          ['y5sJMPqFrBY', '(14) هل نتحاكم للقرآن؟ سلسلة كلمات - محمد الغليظ', 74],
          ['1Wr20jAg2O8', '(37) اسأل الله سلسلة كلمات - محمد الغليظ', 71],
          ['BbybpUKhAgg', '(38) سؤال الناس سلسلة كلمات - محمد الغليظ', 74]
      ]}
    ]},
    ,{ k: 'arabi', n: 'د. أحمد العربي', s: [
      { n: 'محاضرات ودروس', v: [
          ['0fHcxwQq3PQ', 'الفتور الإيماني كيف تتعامل معه على سنة النبي ﷺ؟', 63],
          ['JUWqmii9Fjw', 'أعوذ بك من العجز والكسل علاج العجز والكسل من دعاء النبي ﷺ', 73],
          ['qO_DGVtUsnE', 'يا ليت قومي يعلمون - محاضرة د أحمد العربي والشيخ أحمد النفيس', 49],
          ['lkX6mcCD3CI', '"أنا صاحِبُك القرآن" كيف يكون القرآن صاحبي؟ مع د. أحمد العربي', 90],
          ['63_AOCldyXo', 'فاهم 36 تذوق العبادات - (1) الصلاة مع د. أحمد العربي', 132],
          ['nkil1U1GxdA', 'فاهم 42 تذوق العبادات - (4) الذكر مع د. أحمد العربي', 102]
      ]}
    ]},
    ,{ k: 'amgad2', n: 'الشيخ أمجد سمير — جديد', s: [
      { n: 'محاضرات', v: [
          ['agFMbV32JIc', 'فاهم 54 لازم تتحرر - (1) التحرر من الغفلة مع الشيخ/ أمجد سمير', 99],
          ['Bd30hrorNVI', 'رسالة ليك قبل ما يفوت الأوان لازم تسمعها الشيخ أمجد سمير', 31],
          ['1EuUzHjantk', 'إصلاح النفس والقلب الشيخ أمجد سمير', 25],
          ['KUkU7aqDsLo', 'رحلة تغيير للأفكار و الشخصية ! من آين تبدأ ؟ الشيخ أمجد سمير', 67],
          ['CDAH-O-zo2E', '4 أعمال تقرّبك من الله في رجب وتُهيئ قلبك لرمضان \ الشيخ امجد سمير', 56]
      ]}
    ]},
    ,{ k: 'azza', n: 'م. عزة الغامدي', s: [
      { n: 'علاقات وزواج', v: [
          ['Zorlm4o_E48', 'كيف نبني زواجاً ناجحاً؟ م.عزة الغامدي', 64],
          ['EswT5U5_L-k', 'من الحبُ إلى النضج العاطفي” – بودكاست جلسة م. عزة الغامدي', 47],
          ['bYmpd39Lx0Q', 'سر العلاقات الناجحة: الذكاء العاطفي والاحتواء بين الزوجين - بودكاست ريلب مع…', 119]
      ]},
      { n: 'نضج وتطوير', v: [
          ['AHS_lF1csgc', 'بين التخلي والتخطي - بودكاست جلسة م.عزة الغامدي', 101],
          ['NFDAdUN1mAI', 'الألم: ما هو؟ أسبابه؟ وحلوله، وكيفية التعايش معه. -بودكاست ريلب م.عزة الغامدي', 74],
          ['j1anvXM63Y4', 'كيف تصبح شخص مثقف ؟ درس سيغيرك تفكيرك .. عزة الغامدي', 45]
      ]}
    ]}
  ].forEach(function (o) { A.push(o); });
})();
