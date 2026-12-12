/* ===== مسار — المكتب والفريق ===== */
(function () {
  'use strict';

  var KEY = 'masaar_office_v1';
  var state = { tab: 'office', chats: {}, typing: null };

  var TEAM = [
    { id: 'acc', name: 'محمود', role: 'المحاسب', color: '#2dd4bf',
      about: 'الفواتير والمستحقات والمتأخرات',
      skills: ['فواتير العملاء', 'متابعة المتأخرات', 'تقارير شهرية', 'تسجيل المدفوعات'],
      sugs: ['شغلك إيه بالظبط؟', 'ساعدني في فاتورة عميل', 'إزاي تتابع المتأخر؟'] },
    { id: 'pm', name: 'سلمى', role: 'مسؤول المشاريع', color: '#60a5fa',
      about: 'متابعة المشاريع وتسليمها',
      skills: ['خطة المشروع', 'متابعة التسليم', 'توزيع المهام', 'تقارير التقدم'],
      sugs: ['شغلك إيه بالظبط؟', 'إزاي تخطط مشروع جديد؟', 'إيه أهم حاجة تتابعها؟'] },
    { id: 'con', name: 'طارق', role: 'مسؤول العقود', color: '#f5b84a',
      about: 'العقود والدفعات ومواعيد التجديد',
      skills: ['صياغة العقود', 'جدول الدفعات', 'مواعيد التجديد', 'متابعة الالتزامات'],
      sugs: ['شغلك إيه بالظبط؟', 'اكتبلي بنود عقد توريد', 'إمتى تذكّرني بتجديد عقد؟'] },
    { id: 'cli', name: 'نهى', role: 'مسؤول العملاء', color: '#a78bfa',
      about: 'علاقة العميل ومتابعته',
      skills: ['استقبال الطلبات', 'متابعة الشكاوى', 'ملف كل عميل', 'عروض الأسعار'],
      sugs: ['شغلك إيه بالظبط؟', 'عميل زعلان أعمل إيه؟', 'إزاي تجهزي عرض سعر؟'] },
    { id: 'ops', name: 'كريم', role: 'مسؤول التشغيل', color: '#34d399',
      about: 'الحركة اليومية والورديات',
      skills: ['جدول الورديات', 'توزيع العربيات', 'أعطال ومتابعتها', 'تسليم المهام'],
      sugs: ['شغلك إيه بالظبط؟', 'إزاي توزّع عربيات الصبح؟', 'لو عربية عطلت؟'] },
    { id: 'sup', name: 'هدى', role: 'الدعم الفني', color: '#f87171',
      about: 'مشاكل الأنظمة والموقع',
      skills: ['استقبال المشاكل', 'تشخيص الأعطال', 'متابعة الإصلاح', 'شرح الاستخدام'],
      sugs: ['شغلك إيه بالظبط؟', 'الموقع واقف اعمل إيه؟', 'إزاي تشرح نظام لحد جديد؟'] }
  ];

  function teamById(id) { return TEAM.filter(function (t) { return t.id === id; })[0] || TEAM[0]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.chats) state.chats = s.chats;
        if (s && s.tab) state.tab = s.tab;
      }
    } catch (e) {}
    if (state.tab !== 'team') state.tab = 'office';
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ chats: state.chats, tab: state.tab })); } catch (e) {}
  }

  function toast(msg) {
    var root = document.getElementById('toastRoot');
    var el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 2400);
  }

  /* ---------- منطق الردود ----------
     طبقة واحدة واضحة: أي موديل ذكي يتوصل هنا بدل chatLogic.
     المدخل: (memberId, نص الرسالة) — والمخرج: نص الرد. */
  function chatLogic(id, q) {
    var t = (q || '').trim();
    var m = teamById(id);
    var has = function (words) { return words.some(function (w) { return t.indexOf(w) >= 0; }); };

    if (!t) return 'اكتبلي اللي محتاجه وأنا أرد.';
    if (has(['السلام', 'ازيك', 'إزيك', 'هاي', 'صباح', 'مساء'])) {
      return 'أهلاً بيك. أنا ' + m.name + '، ' + m.role + ' في مسار. أقدر أساعدك في: ' + m.skills.slice(0, 3).join('، ') + '.';
    }
    if (has(['شغلك', 'بتعمل', 'وظيفتك', 'دورك', 'مسؤول عن'])) {
      return 'شغلي: ' + m.about + '.\\nبشتغل على: ' + m.skills.join(' · ') + '.\\nقوللي اللي محتاجه وأنا أبدأ فيه.';
    }
    if (id === 'acc') {
      if (has(['فاتورة', 'فاتوره'])) return 'تمام. الفاتورة بتحتاج: اسم العميل، البنود، نسبة الضريبة، وتاريخ الاستحقاق. ابعتلي التفاصيل وأنا أجهزهالك.';
      if (has(['متأخر', 'مدين', 'مستحق'])) return 'بتابع المتأخر كده: فاتورة فاتورة، بعد كام يوم، وبعدها تنبيه للعميل. قوللي اسم العميل وأنا أقولك اللي عليه.';
      if (has(['تقرير', 'شهري'])) return 'التقرير الشهري فيه: إجمالي المفوتر، المحصّل، المستحق، وأكبر ٣ عملاء. تحبه أسبوعي ولا شهري؟';
      return 'أنا المحاسب. أقدر أساعدك في: ' + m.skills.join('، ') + '. ابدأ بأي واحدة.';
    }
    if (id === 'pm') {
      if (has(['مشروع', 'خطة'])) return 'أي مشروع بقسمه ٣ مراحل: تجهيز، تنفيذ، تسليم. كل مرحلة ليها مسؤول وميعاد. عندك مشروع دلوقتي؟';
      if (has(['ناقص', 'متأخر', 'تأخير'])) return 'لو حاجة اتأخرت، بحدد السبب (بيانات ناقصة/شغل زيادة/اعتماد متأخر) وأظبط الميعاد مع العميل قبل ما يكتشفه.';
      return 'أنا مسؤول المشاريع. بشتغل على: ' + m.skills.join('، ') + '.';
    }
    if (id === 'con') {
      if (has(['عقد', 'بنود'])) return 'العقد بيقوم على: نطاق العمل، المدة، القيمة، جدول الدفعات، والسرية. قوللي نوع الشغل وأنا أكتبلك البنود.';
      if (has(['دفعة', 'دفعات'])) return 'الدفعات بتتقسم على مراحل التسليم، وكل دفعة ليها ميعاد واضح. تحبها ٢ دفعات ولا ٤؟';
      if (has(['تجديد', 'بيخلص'])) return 'بفكّرك قبل انتهاء أي عقد بـ ٣٠ يوم، ومعايا جدول كل العقود ومواعيدها.';
      return 'أنا مسؤول العقود. أقدر أساعدك في: ' + m.skills.join('، ') + '.';
    }
    if (id === 'cli') {
      if (has(['عميل', 'زعلان', 'شكوى'])) return 'أول حاجة: أسمع للعميل من غير ما أدافع، وبعدها أرد بموعد واضح للتصليح. الزعل بيتحل بالوضوح مش بالوعود.';
      if (has(['سعر', 'عرض'])) return 'عرض السعر بيتجهز في نفس اليوم: نطاق واضح، سعر واحد، ومدة تنفيذ. مفيش أرقام مخفية.';
      return 'أنا مسؤول العملاء. بشتغل على: ' + m.skills.join('، ') + '.';
    }
    if (id === 'ops') {
      if (has(['عربية', 'عربيات', 'توزيع', 'وردية'])) return 'الصبح ببدأ بالعربيات الجاهزة، وبوزع على الورديات حسب الأولوية، وبسيب احتياطي للطوارئ.';
      if (has(['عطل', 'عطلت', 'واقف'])) return 'لو عربية عطلت: بنقل الحمل على أقرب عربية، ببلّغ العميل بالتأخير فورًا، وبفتح بلاغ صيانة.';
      return 'أنا مسؤول التشغيل. بشتغل على: ' + m.skills.join('، ') + '.';
    }
    if (id === 'sup') {
      if (has(['واقف', 'مش شغال', 'مشكلة', 'عطل'])) return 'قوللي المشكلة بتحصل إمتى وبأي خطوة، وأنا أحدد السبب. لو الموقع كله واقف، بشوف الاستضافة الأول.';
      if (has(['شرح', 'جديد', 'تدريب'])) return 'بشرح النظام خطوة خطوة على شاشة المستخدم نفسه، وبسيبله دليل قصير بعد الشرح.';
      return 'أنا الدعم الفني. بشتغل على: ' + m.skills.join('، ') + '.';
    }
    return 'سامعك. قوللي أكتر عن اللي محتاجه وأنا أساعدك.';
  }

  /* ---------- الشات ---------- */
  function thread(id) {
    if (!state.chats[id]) {
      var m = teamById(id);
      state.chats[id] = [{ who: 'agent', text: 'أهلاً. أنا ' + m.name + '، ' + m.role + '. ' + m.about + '. اسألني أي حاجة.', ts: Date.now() }];
    }
    return state.chats[id];
  }
  function clock(ts) {
    var d = new Date(ts);
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function openChat(id) {
    var m = teamById(id);
    thread(id);
    var h = '<div class="chat-head">' +
      '<div class="av" style="background:linear-gradient(135deg,' + m.color + ',color-mix(in srgb,' + m.color + ' 45%, #000))">' + esc(m.name.charAt(0)) + '</div>' +
      '<div style="flex:1;min-width:0"><div class="item-title">' + esc(m.name) + '</div><div class="item-sub">' + esc(m.role) + '</div></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="chat-body" id="chatBody"></div>' +
      '<div class="chat-sugs" id="chatSugs"></div>' +
      '<div class="chat-note">ردود مبدئية من منطق بسيط — التوصيل بموديل ذكي في الخطوة الجاية.</div>' +
      '<div class="chat-input"><input id="chatInput" type="text" placeholder="اكتب لـ' + esc(m.name) + '…" autocomplete="off">' +
      '<button class="btn sm" type="button" data-act="chat-send" data-id="' + m.id + '">إرسال</button></div>';
    document.getElementById('modalRoot').innerHTML = '<div class="sheet-back"><div class="sheet sheet-chat">' + h + '</div></div>';
    document.body.style.overflow = 'hidden';
    var back = document.querySelector('.sheet-back');
    back.addEventListener('click', function (e) { if (e.target === back) closeChat(); });
    paintChat(id);
  }
  function closeChat() {
    document.getElementById('modalRoot').innerHTML = '';
    document.body.style.overflow = '';
  }
  function paintChat(id) {
    var m = teamById(id), th = thread(id);
    var body = document.getElementById('chatBody');
    if (!body) return;
    body.innerHTML = th.map(function (x) {
      return '<div class="msg ' + (x.who === 'me' ? 'me' : 'agent') + '">' +
        '<div class="bubble">' + esc(x.text).replace(/\\n/g, '<br>') + '</div>' +
        '<div class="t">' + clock(x.ts) + '</div></div>';
    }).join('') + (state.typing === id ? '<div class="msg agent"><div class="bubble typing"><i></i><i></i><i></i></div></div>' : '');
    var sugs = document.getElementById('chatSugs');
    if (sugs) sugs.innerHTML = m.sugs.map(function (s) {
      return '<button class="chip" type="button" data-act="chat-sug" data-id="' + m.id + '" data-t="' + esc(s) + '">' + esc(s) + '</button>';
    }).join('');
    body.scrollTop = body.scrollHeight;
  }
  function sendChat(id, text) {
    text = (text || '').trim();
    if (!text) return;
    var th = thread(id);
    th.push({ who: 'me', text: text, ts: Date.now() });
    state.typing = id; save(); paintChat(id);
    setTimeout(function () {
      th.push({ who: 'agent', text: chatLogic(id, text), ts: Date.now() });
      state.typing = null; save(); paintChat(id);
    }, 500);
  }

  /* ---------- الشاشات ---------- */
  function viewOffice() {
    return '<section class="office-screen">' +
      '<div id="officeCanvas" class="office-canvas"></div>' +
      '<div class="office-hint">اسحب لتدوير الغرفة · دوس على أي موظف تكلمه</div>' +
      '<div class="office-chips">' + TEAM.map(function (m) {
        return '<button class="chip chip-person" type="button" data-act="open-chat" data-id="' + m.id + '">' +
          '<i style="background:' + m.color + '"></i>' + esc(m.name) + ' · ' + esc(m.role) + '</button>';
      }).join('') + '</div></section>';
  }

  function viewTeam() {
    var h = '<div class="hero"><h1>فريق مسار</h1><p>' + TEAM.length + ' موظفين، كل واحد مسؤول عن مجال. دوس على أي واحد تفتح معاه شات.</p><div class="stripe"></div></div>';
    h += '<div class="list" style="margin-top:14px">' + TEAM.map(function (m) {
      return '<button class="item" type="button" data-act="open-chat" data-id="' + m.id + '">' +
        '<div class="av" style="background:linear-gradient(135deg,' + m.color + ',color-mix(in srgb,' + m.color + ' 45%, #000))">' + esc(m.name.charAt(0)) + '</div>' +
        '<div class="item-body"><div class="item-title">' + esc(m.name) + ' — ' + esc(m.role) + '</div>' +
        '<div class="item-sub">' + esc(m.about) + '</div></div>' +
        '<div class="item-end"><span class="pill ok">كلمه</span></div></button>';
    }).join('') + '</div>';
    return h;
  }

  function render() {
    var v = document.getElementById('view');
    if (window.Office3D) { try { window.Office3D.unmount(); } catch (e) {} }
    document.body.classList.toggle('office-mode', state.tab === 'office');
    if (state.tab === 'team') v.innerHTML = viewTeam();
    else { v.innerHTML = viewOffice(); setTimeout(mountOffice, 30); }
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-tab') === state.tab);
    });
  }

  function mountOffice() {
    var box = document.getElementById('officeCanvas');
    if (!box) return;
    if (!window.Office3D) {
      box.innerHTML = '<div class="office-load">جاري تجهيز المكتب…</div>';
      setTimeout(function () { if (document.getElementById('officeCanvas') === box) mountOffice(); }, 600);
      return;
    }
    box.innerHTML = '';
    try { window.Office3D.mount(box, TEAM, function (id) { openChat(id); }); }
    catch (e) { box.innerHTML = '<div class="office-load">المكتب 3D محتاج متصفح حديث — استخدم تاب «الفريق».</div>'; }
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-tab]');
    if (tab) { state.tab = tab.getAttribute('data-tab'); save(); render(); return; }
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    if (act === 'close') closeChat();
    else if (act === 'open-chat') openChat(id);
    else if (act === 'chat-send') {
      var inp = document.getElementById('chatInput');
      sendChat(id, inp ? inp.value : '');
      if (inp) { inp.value = ''; inp.focus(); }
    } else if (act === 'chat-sug') sendChat(id, el.getAttribute('data-t'));
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeChat();
    if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'chatInput') {
      var b = document.querySelector('[data-act="chat-send"]');
      if (b) b.click();
    }
  });

  load();
  render();
  window.__chatLogic = chatLogic;
})();
