/* رجوع — أقسام إضافية: أحكام النساء، سيرة النبي ﷺ، وِرد اليوم، قسم الأطفال */
(function () {
  'use strict';
  var D = document;
  function ar(n) { return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); }
  function dur(m) { return m >= 60 ? ar(Math.floor(m / 60)) + ' س ' + (m % 60 ? ar(m % 60) + ' د' : '') : ar(m) + ' دقيقة'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var V = {
    women: [
      ['_7kIpUvNO3M', 'حقوق المرأة عندك — د. عمر عبد الكافي', 16],
      ['9bMC8jfT318', 'أحكام الزوج والمعاشرة الزوجية — ابن عثيمين', 33],
      ['-LDwoID_b30', 'أهم أحكام الحيض والنفاس — د. عبدالسلام الشويعر', 19],
      ['ay29NVmsEYA', 'حكم النقاب: واجب أم سنة — ابن عثيمين وابن باز', 6]
    ],
    sira: [
      ['RZEeGyUR6es', 'السيرة النبوية كاملة — مصطفى حسني', 831],
      ['6rpTf7I5AfY', 'كل ما تحتاج أن تعرفه عن السيرة', 180],
      ['03ApyrCXSgg', 'السيرة النبوية — د. علي الصلابي', 191],
      ['idTab0GsxRM', 'من نبيك؟ حبيب القلوب محمد ﷺ', 140],
      ['xWA-k8SG1jA', 'مجلس سيرة النبي ﷺ — عثمان الخميس', 92],
      ['X_zBEKVBaAo', 'محمد ﷺ كما لم تعرفه من قبل', 121]
    ],
    kids: [
      ['حروف الهجاء', [
        ['LyzupN62MGA', 'تعلّم الحروف بالحركات الثلاث', 10],
        ['OQs8g1DN55o', 'أغنية الحروف الأبجدية بدون موسيقى', 10],
        ['nVpVji-hY6M', 'حروف الهجاء بالحركات القصيرة', 10],
        ['9_cPlqV0GPQ', 'حروف الهجاء بالحركات الطويلة', 8]
      ]],
      ['قصار السور', [
        ['7CLccP_tElk', '١٠ من قصار السور (١)', 20],
        ['RT1HxhVnp68', '١٠ من قصار السور (٢)', 29],
        ['thCqASvRGmc', 'حفظ ١٠ من قصار السور', 43],
        ['aWRt--oYlsc', 'داوود يعلمني قصار السور', 17]
      ]],
      ['أذكار وأدعية', [
        ['SfkiBOJP51o', 'تعليم الأدعية والأذكار', 10],
        ['W1LE7eglStk', 'أذكار الصباح والمساء', 7],
        ['zlt5-ZYmHEk', 'حصن المسلم الصغير', 5],
        ['yRydlWbD2dY', '٢٥ دعاء سهل الحفظ', 12]
      ]],
      ['قصص للأطفال', [
        ['XNM9DztMd_A', 'قصص من القرآن: أصحاب الفيل وبقرة بني إسرائيل', 22],
        ['zci8etgyad8', 'قصة سيدنا موسى للأطفال', 10],
        ['acUvFh6A2qI', 'قصة مولد النبي ﷺ للأطفال', 14]
      ]]
    ]
  };

  var SIRA = [
    ['٥٧١ م', 'مولده ﷺ في مكة، في عام الفيل، بعد وفاة أبيه.'],
    ['٥٧٧ م', 'وفاة أمه آمنة، وانتقاله إلى جده عبد المطلب ثم إلى عمه أبي طالب.'],
    ['٥٩٥ م', 'شهوده حرب الفجار، ثم حلف الفضول لنصرة المظلوم.'],
    ['٦٠٥ م', 'زواجه من خديجة رضي الله عنها بعد رحلة التجارة إلى الشام.'],
    ['٦١٠ م', 'نزول الوحي عليه في غار حراء وهو في الأربعين، بأول آيات سورة العلق.'],
    ['٦١٣ م', 'بدء الدعوة الجهرية بعد «فاصدع بما تؤمر»، وصعوده على الصفا.'],
    ['٦١٥ م', 'هجرة المسلمين الأول إلى الحبشة فرارًا بدينهم من أذى قريش.'],
    ['٦١٩ م', 'عام الحزن: وفاة أبي طالب وخديجة، ورحلة الطائف.'],
    ['٦٢٠ م', 'الإسراء والمعراج، وفرض الصلوات الخمس.'],
    ['٦٢٢ م', 'الهجرة إلى المدينة، وبناء المسجد، والمؤاخاة بين المهاجرين والأنصار.'],
    ['٦٢٤ م', 'غزوة بدر الكبرى، وأول انتصار للمسلمين.'],
    ['٦٢٥ م', 'غزوة أحد، وفيها ابتلاء عظيم ثم ثبات.'],
    ['٦٢٧ م', 'غزوة الخندق، وحصار المدينة، ورد الله الأحزاب.'],
    ['٦٢٨ م', 'صلح الحديبية، وفتح خيبر بعده.'],
    ['٦٣٠ م', 'فتح مكة، ودخول الناس في دين الله أفواجًا.'],
    ['٦٣٢ م', 'حجة الوداع، وخطبة عرفة، ثم وفاته ﷺ في ربيع الأول.']
  ];

  var AYAT = [[2, 286], [3, 159], [13, 28], [39, 53], [65, 3], [94, 5], [2, 152], [40, 60], [7, 199], [17, 80], [25, 74], [49, 13], [24, 35], [55, 13]];
  var ADHKAR = [
    ['سبحان الله وبحمده، سبحان الله العظيم', 33],
    ['أستغفر الله وأتوب إليه', 33],
    ['لا حول ولا قوة إلا بالله', 33],
    ['اللهم صلّ على محمد', 33],
    ['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 10]
  ];

  function dayIdx() { return Math.floor(Date.now() / 86400000); }

  function card(v) {
    return '<div class="card story" style="margin-top:10px">' +
      '<div id="v_' + v[0] + '" onclick="playV(\'' + v[0] + '\')" style="cursor:pointer;position:relative;background:var(--navy);aspect-ratio:16/9">' +
        '<img src="https://i.ytimg.com/vi/' + v[0] + '/hqdefault.jpg" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;opacity:.85" onerror="this.style.display=\'none\'">' +
        '<div style="position:absolute;inset:0;display:grid;place-items:center"><span style="width:54px;height:54px;border-radius:50%;background:var(--gold);display:grid;place-items:center;color:#fff">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span></div></div>' +
      '<div class="bd"><b style="font-size:14.5px;line-height:1.6;display:block">' + esc(v[1]) + '</b>' +
      '<span class="mut" style="font-size:11.5px">' + dur(v[2]) + '</span></div></div>';
  }
  function grid(list) {
    var h = '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;align-items:start">';
    list.forEach(function (v) { h += card(v); });
    return h + '</div>';
  }
  function backRow() {
    return '<div style="margin:2px 0 6px"><button class="chip" onclick="RJLback()" style="font-size:12px">رجوع</button></div>';
  }

  function womenPage() {
    var h = backRow() + '<h2 class="hi">أحكام النساء</h2>' +
      '<div class="mut" style="text-align:right;line-height:1.9">حقوقك، والعشرة، والطهارة، والحجاب — على لسان أهل العلم. الحكم هنا على لسان الشيخ في الفيديو، ولو عندك حالة خاصة اسألي أهل العلم.</div>';
    h += grid(V.women);
    h += '<div class="card" style="margin-top:12px"><div class="bd"><b style="font-size:14px;display:block;margin-bottom:6px;text-align:right">قاعدة تريحك</b>' +
      '<p style="margin:0;font-size:13.5px;line-height:2;text-align:right">الحقوق بين الزوجين مش منّة من حد على حد، هي واجبات متبادلة. والتفاصيل اللي بتختلف من حالة لحالة (طلاق، عدة، نفقة، رضاعة) محتاجة فتوى من عالم تثقين فيه، مش فيديو عام.</p></div></div>';
    return h;
  }

  function siraPage() {
    var h = backRow() + '<h2 class="hi">سيرة النبي ﷺ</h2>' +
      '<div class="mut" style="text-align:right;line-height:1.9">من المولد للوداع، في خط زمني تقرأه في دقيقة، وتحته سيرة كاملة تتفرج عليها.</div><div style="margin-top:12px">';
    SIRA.forEach(function (s) {
      h += '<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid rgba(20,30,60,.07)">' +
        '<span style="flex:0 0 auto;font-size:12px;font-weight:800;color:var(--gold);min-width:52px;text-align:left">' + esc(s[0]) + '</span>' +
        '<span style="flex:1;font-size:13.5px;line-height:1.9;text-align:right">' + esc(s[1]) + '</span></div>';
    });
    h += '</div><div class="label" style="margin-top:18px;padding-top:12px;border-top:1px solid rgba(20,30,60,.07);font-weight:800;font-size:15px;text-align:right">اسمع السيرة كاملة</div>';
    return h + grid(V.sira);
  }

  function dailyPage() {
    var i = dayIdx(), ay = AYAT[i % AYAT.length], dh = ADHKAR[i % ADHKAR.length], streak = 0;
    try { streak = +(localStorage.getItem('rj_wird_streak') || 0); } catch (e) {}
    var h = backRow() + '<h2 class="hi">وِرد اليوم</h2>';
    h += '<div class="card" style="margin-top:10px"><div class="bd">' +
      '<div class="mut" style="font-size:11.5px;text-align:right">آية اليوم</div>' +
      '<div id="rj-ayah" style="font-size:17px;line-height:2.2;text-align:right;margin:8px 0;font-family:\'Amiri Quran\',serif">…</div>' +
      '<div id="rj-ayah-ref" class="mut" style="font-size:11.5px;text-align:right">سورة رقم ' + ar(ay[0]) + ' · آية ' + ar(ay[1]) + '</div></div></div>';
    h += '<div class="card" style="margin-top:10px"><div class="bd">' +
      '<div class="mut" style="font-size:11.5px;text-align:right">ذِكر النهارده · ' + ar(dh[1]) + ' مرة</div>' +
      '<div style="font-size:16px;line-height:2;text-align:right;margin:8px 0">' + esc(dh[0]) + '</div>' +
      '<button class="chip" onclick="RJMdone()" style="font-size:12.5px">خلصته</button>' +
      '<span class="mut" style="font-size:11.5px;margin-inline-start:8px">وِردك: ' + ar(streak) + ' يوم</span></div></div>';
    if (new Date().getDay() === 5) {
      h += '<div class="card" style="margin-top:10px;border:1px solid rgba(180,84,58,.35)"><div class="bd">' +
        '<b style="font-size:15px;display:block;margin-bottom:6px;text-align:right">النهارده الجمعة</b>' +
        '<p style="margin:0 0 8px;font-size:13.5px;line-height:1.9;text-align:right">اقرأ سورة الكهف، وصلّي على النبي ﷺ، ولو لسه ما سمعتش خطبة النهارده اسمع واحدة.</p>' +
        '<button class="chip" onclick="RJLgo(\'khutab\')" style="font-size:12px">خطب الجمعة</button></div></div>';
    }
    setTimeout(loadAyah, 60);
    return h;
  }

  function loadAyah() {
    var el = D.getElementById('rj-ayah');
    if (!el) return;
    var ay = AYAT[dayIdx() % AYAT.length];
    fetch('/quran-uthmani.json').then(function (r) { return r.json(); }).then(function (d) {
      var s = (d.surahs || []).filter(function (x) { return x.n === ay[0]; })[0];
      if (!s || !s.a || !s.a[ay[1] - 1]) throw new Error('no ayah');
      el.textContent = s.a[ay[1] - 1];
      var rf = D.getElementById('rj-ayah-ref');
      if (rf) rf.textContent = 'سورة ' + (s.name || '') + ' · آية ' + ar(ay[1]);
    }).catch(function () {
      el.textContent = 'الآية مش بتحمّل دلوقتي. جرّب تفتح الصفحة تاني ومعاك نت.';
    });
  }

  window.RJMdone = function () {
    var today = new Date().toDateString();
    try {
      var last = localStorage.getItem('rj_wird_last'), s = +(localStorage.getItem('rj_wird_streak') || 0);
      if (last !== today) {
        s = (last === new Date(Date.now() - 86400000).toDateString()) ? s + 1 : 1;
        localStorage.setItem('rj_wird_streak', String(s));
        localStorage.setItem('rj_wird_last', today);
      }
    } catch (e) {}
    render(); window.scrollTo(0, 0);
  };

  function kidsPage() {
    var h = backRow() + '<h2 class="hi">قسم الأطفال</h2>' +
      '<div class="mut" style="text-align:right;line-height:1.9">حروف، وقصار السور، وأذكار، وقصص — كلها بحركة وصوت واضح للأطفال.</div>';
    V.kids.forEach(function (g) {
      h += '<div class="label" style="margin-top:18px;padding-top:12px;border-top:1px solid rgba(20,30,60,.07);font-weight:800;font-size:15px;text-align:right">' + esc(g[0]) + '</div>';
      h += grid(g[1]);
    });
    return h;
  }

  var PAGES = { women: womenPage, sira: siraPage, daily: dailyPage, kids: kidsPage };
  window.RJMgo = function (k) { if (!window.S) return; S.tab = 'more'; S.sub = k; render(); window.scrollTo(0, 0); };

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var out = R.apply(this, arguments);
      try { if (window.S && S.sub && PAGES[S.sub]) D.getElementById('app').innerHTML = PAGES[S.sub](); } catch (e) {}
      return out;
    };
  }

  var ENTRIES = [['women', 'أحكام النساء'], ['sira', 'سيرة النبي ﷺ'], ['daily', 'وِرد اليوم'], ['kids', 'قسم الأطفال']];
  function entry() {
    var app = D.getElementById('app');
    if (!app || !(window.S && S.tab === 'more') || S.sub) return;
    var host = app.querySelector('button[onclick*="goSub"]');
    if (!host || !host.parentNode) return;
    ENTRIES.forEach(function (e) {
      var id = 'rjm-' + e[0];
      if (D.getElementById(id)) return;
      var b = D.createElement('button');
      b.id = id; b.className = host.className;
      b.innerHTML = '<span style="display:grid;place-items:center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h14v15H5z"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/></svg></span>' + esc(e[1]);
      b.onclick = function () { window.RJMgo(e[0]); };
      host.parentNode.insertBefore(b, host);
    });
  }
  setInterval(function () { try { entry(); } catch (e) {} }, 1200);

  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    if (!PAGES[h] || !window.S) return;
    S.tab = 'more'; S.sub = h; render();
  }
  setTimeout(fromHash, 600);
})();
