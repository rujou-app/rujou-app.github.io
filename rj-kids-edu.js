/* رجوع — تعليم دين للأطفال: أركان الإسلام والإيمان، الوضوء، الصلاة، أسماء الله، آداب النبي ﷺ */
(function () {
  'use strict';
  var D = document;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); }

  var LESSONS = [
    { t: 'أركان الإسلام', s: 'خمسة، زي سلم بيتك',
      l: ['الشهادة: أقول «أشهد أن لا إله إلا الله، وأشهد أن محمدًا رسول الله».',
          'الصلاة: أصلي خمس مرات في اليوم.',
          'الزكاة: أساعد اللي محتاج من فلوسي.',
          'الصوم: أصوم رمضان.',
          'الحج: أزور الكعبة لو قدرت.'],
      v: 'vC43yxyjIEE', m: 4, vt: 'أركان الإسلام للأطفال' },
    { t: 'أركان الإيمان', s: 'ستة، أعرف ربنا وأؤمن بيه',
      l: ['أؤمن بالله وحده، هو اللي خلقني.',
          'أؤمن بالملائكة، عباد طيبين بيشتغلوا بأمر الله.',
          'أؤمن بالكتب، زي القرآن.',
          'أؤمن بالرسل، زي نوح وإبراهيم وموسى وعيسى ومحمد ﷺ.',
          'أؤمن باليوم الآخر، فيه حساب وجنة.',
          'أؤمن بالقدر، كل حاجة تحصل بقدر الله، وأنا أجتهد.'],
      v: 'd57fme5hxmU', m: 4, vt: 'أركان الإيمان للأطفال' },
    { t: 'الوضوء خطوة خطوة', s: 'قبل الصلاة بننضف إيدينا',
      l: ['أقول بسم الله وأنوي الوضوء.',
          'أغسل كفيا ٣ مرات.',
          'أتمضمض وأستنشق وأغسل أنفي ٣ مرات.',
          'أغسل وجهي ٣ مرات.',
          'أغسل إيدي للمرفق ٣ مرات، اليمين الأول.',
          'أمسح راسي مرة واحدة.',
          'أغسل رجليا للمكعب ٣ مرات، اليمين الأول.',
          'أقول: أشهد أن لا إله إلا الله وأشهد أن محمدًا عبده ورسوله.'],
      v: 'eUQb1HqXtls', m: 5, vt: 'الوضوء للأطفال' },
    { t: 'الصلاة خطوة خطوة', s: 'الفجر ٢، الظهر ٤، العصر ٤، المغرب ٣، العشاء ٤',
      l: ['أتوضى وأستقبل القبلة وأقف.',
          'أقول «الله أكبر» وأرفع إيديا.',
          'أقرأ الفاتحة وسورة قصيرة.',
          'أركع وأقول «سبحان ربي العظيم» ٣ مرات.',
          'أقوم، ثم أسجد وأقول «سبحان ربي الأعلى» ٣ مرات.',
          'أقعد وأقرأ التشهد، وأسلّم يمين وشمال.'],
      v: 'edL3W38ODd4', m: 7, vt: 'تعلم الصلاة مع زكريا' },
    { t: 'أسماء الله الحسنى', s: 'أعرف ربنا بأسمائه',
      l: ['الرحمن الرحيم: بيرحمني وبيسامحني.',
          'السميع: بيسمع دعائي لو قلت في سري.',
          'البصير: بيشوفني في أي مكان.',
          'الغفور: بيسامحني لو غلطت ورجعت.',
          'الرزاق: بيرزقني ويرزق كل مخلوق.',
          'الحفيظ: بيحفظني من كل سوء.'],
      v: '9c5Ke32kMuo', m: 3, vt: 'أسماء الله الحسنى' },
    { t: 'آداب النبي ﷺ', s: 'أعملها كل يوم',
      l: ['أبتسم في وش الناس.',
          'آكل بيميني وأقول بسم الله.',
          'أسلّم على اللي أعرفه واللي ما أعرفه.',
          'أستأذن قبل ما أدخل.',
          'أحترم الكبير وأرحم الصغير.',
          'أساعد ماما وبابا من غير ما يطلبوا.',
          'أقول الحق حتى لو صعب.'],
      v: 'o-6QyMirHsY', m: 6, vt: 'آداب وسلوك للأطفال' }
  ];

  var OPEN = {};
  function card(l, i) {
    var open = !!OPEN[i];
    var h = '<div class="card" style="margin-top:10px"><div class="bd">' +
      '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">' +
      '<b style="font-size:15.5px">' + esc(l.t) + '</b>' +
      '<span class="mut" style="font-size:11px">' + esc(l.s) + '</span></div>';
    if (open) {
      h += '<ol style="margin:10px 0 4px;padding-inline-start:18px;font-size:14px;line-height:2;text-align:right">';
      l.l.forEach(function (x) { h += '<li style="margin-bottom:6px">' + esc(x) + '</li>'; });
      h += '</ol>';
      h += '<div class="card story" style="margin-top:10px">' +
        '<div id="v_' + l.v + '" onclick="playV(\'' + l.v + '\')" style="cursor:pointer;position:relative;background:var(--navy);aspect-ratio:16/9">' +
          '<img src="https://i.ytimg.com/vi/' + l.v + '/hqdefault.jpg" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;opacity:.85" onerror="this.style.display=\'none\'">' +
          '<div style="position:absolute;inset:0;display:grid;place-items:center"><span style="width:54px;height:54px;border-radius:50%;background:var(--gold);display:grid;place-items:center;color:#fff">' +
          '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span></div></div>' +
        '<div class="bd"><b style="font-size:13.5px">' + esc(l.vt) + '</b><div class="mut" style="font-size:11.5px">' + ar(l.m) + ' دقيقة</div></div></div>';
    }
    h += '<button class="chip" onclick="RKEDU(' + i + ')" style="font-size:12px;margin-top:' + (open ? '10px' : '4px') + '">' + (open ? 'اقفل الدرس' : 'افتح الدرس') + '</button>';
    return h + '</div></div>';
  }

  function block() {
    var h = '<div id="rjkedu" style="margin-top:16px">' +
      '<div class="label" style="font-weight:800;font-size:16px;text-align:right">تعلّم دينك</div>' +
      '<div class="mut" style="text-align:right;line-height:1.8">ستة دروس صغيرة بكلام سهل، وكل درس وراه فيديو.</div>';
    LESSONS.forEach(function (l, i) { h += card(l, i); });
    return h + '</div>';
  }

  window.RKEDU = function (i) { OPEN[i] = !OPEN[i]; render(); };

  var R = window.render;
  if (typeof R === 'function') {
    window.render = function () {
      var out = R.apply(this, arguments);
      try {
        if (window.S && S.sub === 'kids') {
          var app = D.getElementById('app');
          if (app && !D.getElementById('rjkedu')) {
            var host = app.children[1];
            if (host) host.insertAdjacentHTML('beforebegin', block());
            else app.insertAdjacentHTML('afterbegin', block());
          }
        }
      } catch (e) {}
      return out;
    };
  }
})();
