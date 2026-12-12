/* ===== مسار — المكتب والفريق ===== */
(function () {
  'use strict';

  var KEY = 'masaar_office_v3';
  var state = { tab: 'office', chats: {}, typing: null };

  var TEAM = [
    { id: 'acc', name: 'محمود', role: 'المحاسب', color: '#2dd4bf',
      about: 'أسطول مكتب الثعلب — عربيات وسواقين ووثائق',
      skills: ['بيانات العربيات', 'رخص ووثائق', 'تنبيهات الانتهاء', 'سجل التعديلات'],
      sugs: ['نظامك بيعمل إيه؟', 'إيه اللي ناقص؟', 'أرقام الأسطول؟'] },
    { id: 'pm', name: 'سلمى', role: 'مسؤول المشاريع', color: '#60a5fa',
      about: 'مكتب مسار نفسه — المعاينة اللي إحنا بنبنيها',
      skills: ['المكتب ثلاثي الأبعاد', 'الموظفين', 'الشات', 'المعاينة'],
      sugs: ['إيه اللي خلص؟', 'إيه اللي ناقص؟', 'إيه اللي جاي؟'] },
    { id: 'con', name: 'طارق', role: 'مسؤول العقود', color: '#f5b84a',
      about: 'سجل خروج العربيات في الوردية — تجريبي',
      skills: ['تسجيل خروج العربيات', 'شاشة المسؤول', 'تصدير Excel', 'طباعة A4'],
      sugs: ['إيه اللي ناقص؟', 'أرقام السجل؟', 'حالة النظام؟'] },
    { id: 'cli', name: 'نهى', role: 'مسؤول العملاء', color: '#a78bfa',
      about: 'نظام طلبات النقل — مكتب ← بوابة ← أمن',
      skills: ['تسجيل الطلبات', 'بوابات ١ و٣ و٦', 'تأكيد رئيس الأمن', 'تصدير Excel'],
      sugs: ['إزاي بيشتغل؟', 'مين بيستخدمه؟', 'إيه اللي ناقص؟'] },
    { id: 'ops', name: 'كريم', role: 'مسؤول التشغيل', color: '#34d399',
      about: 'نظام الخطوط — تسجيل الموظفين في خطوط السير',
      skills: ['خطوط السير', 'تسجيل الموظفين', 'لوحة التحكم', 'نسخ احتياطي'],
      sugs: ['أرقام الخطوط؟', 'إيه اللي ناقص؟', 'حالة النظام؟'] },
    { id: 'sup', name: 'هدى', role: 'الدعم الفني', color: '#f87171',
      about: 'دعم فني لكل الأنظمة — الحالة والأعطال',
      skills: ['حالة كل نظام', 'الأعطال والمتابعة', 'النسخ الاحتياطي', 'الاستضافة'],
      sugs: ['حالة الأنظمة؟', 'إيه اللي ناقص؟', 'مين بيستخدم كل نظام؟'] },
    { id: 'gm', name: 'نرمين', role: 'المديرة العامة', color: '#e9c46a',
      about: 'بتشرف على الستة وأنظمتهم',
      skills: ['متابعة كل الأنظمة', 'اللي خلص واللي ناقص', 'القرارات المعلقة', 'الأرقام والتقارير'],
      sugs: ['إيه الصورة الكاملة؟', 'إيه اللي محتاج قرار مني؟', 'حالة الأنظمة؟', 'أرقام كل الأنظمة؟'] }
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

  /* ---------- ملف كل نظام: كل موظف مسؤول عن نظام واحد وبيجاوب من ملفه ---------- */
  var SYSTEMS = {
    ops: {
      title: 'نظام الخطوط (خطوط سير الموظفين)',
      url: 'https://elsewedy-lines.onrender.com',
      status: 'شغال',
      what: 'موظفي شركات السويدي بيسجلوا نفسهم في خط السير — اسم ثلاثي، كود، شركة، قسم، محطة الركوب ومعاد الركوب — وإنت بتشوف كل الخطوط والمسجلين في لوحة تحكم واحدة.',
      who: 'موظفي الشركات التابعة للسويدي بيسجلوا بنفسهم، وإنت وأحمد السيد بتديروا من لوحة التحكم.',
      done: ['تسجيل الموظف بنفسه بالكود والمحطة', 'لوحة تحكم بكل الخطوط والمسجلين', 'تصدير Excel (شيت لكل خط) وطباعة A4', 'نسخة احتياطية يومية ١١:٣٠ على جوجل درايف (آخر ١٤)', 'سلة محذوفات وسجل تعديلات', 'تطبيق أندرويد + تثبيت PWA', 'بحث بالاسم أو الكود، وبحث بالمحطة', 'تنبيه على واتساب بكل تسجيل جديد', 'تعديل محطة الركوب مرة واحدة من الموظف نفسه'],
      pending: ['شكل الراكب في تفاصيل الخط لسه محتاج قرارك (صور حقيقية ولا مجسم)', 'دمج أسماء المحطات المتشابهة (٣٤٥ اسم)', 'زرار إضافة موظف من لوحة التحكم لسه مش متبني', '٦٧٥ موظف محطاتهم مش من نقط خطهم'],
      numbers: ['٧٤ خط نشط (بعد جرد ٨ ديسمبر)', 'آخر عدد مسجلين موثّق: ٦٣٦ (٧ ديسمبر ١٠:٠٢)', 'تصدير ٥ ديسمبر: ٥٧ خط فيه ٦١٤ موظف', '٣٢٣ نقطة ركوب متطابقة على ٤٣ خط']
    },
    cli: {
      title: 'نظام طلبات النقل',
      url: 'https://transport-system-pgpi.onrender.com',
      status: 'شغال',
      what: 'المكتب بيسجل طلب العربية، أمين البوابة (١ أو ٣ أو ٦) بيسجل إنه شاف العربية، رئيس الأمن بيأكد الرحلة، وإنت بتشوف كل حاجة من مكانك.',
      who: 'المكتب اللي بيطلب، أمن البوابات ١ و٣ و٦، رئيس الأمن، وإنت.',
      done: ['تسجيل الطلب من المكتب', 'تسجيل الخروج من البوابة بضغطة واحدة', 'تأكيد رئيس الأمن ومين أكد وأمتى', 'تنبيهات جوه الموقع', 'تصدير Excel', 'استرجاع كلمة السر بالإيميل', 'دليل استخدام وفيديو', 'صلاحية لكل مكتب على حدة'],
      pending: ['الرحلة اللي مستنية تأكيد فضلت «مستنية تأكيد» لحد ما رئيس الأمن يضغط', 'موافقة إبراهيم اختيارية ومش بتوقف الطلب'],
      numbers: ['البوابات: ١ و٣ و٦', 'استضافة مجانية مع مونيتور كل ٥ دقايق عشان الموقع مينامش']
    },
    pm: {
      title: 'مكتب مسار (المعاينة اللي إحنا بنبنيها)',
      url: 'https://transport-office-test.github.io/company-suite-preview/',
      status: 'معاينة شغالة',
      what: 'المكتب ثلاثي الأبعاد اللي إنت فيه دلوقتي: ٦ موظفين، كل واحد ورا مكتبه بلونه وشارة تخصصه، وتفتح شات مع أي واحد فيهم تسأله عن نظامه.',
      who: 'إنت بس دلوقتي — دي معاينة قبل التنفيذ النهائي.',
      done: ['مكتب 3D بستة موظفين مجسمات بشرية', 'لون وشارة تخصص لكل موظف', 'كل موظف ماسك نظام واحد وبيجاوب من ملفه', 'اسم النظام على مكتب صاحبه', 'تاب المكتب + تاب الفريق'],
      pending: ['الذكاء الحقيقي: الخطة Cloudflare Worker + Workers AI ولسه محتاجة موافقتك', 'الردود دلوقتي من منطق محلي جوه الصفحة مش من موديل', 'الدومين النهائي مش متحدد — دي معاينة'],
      numbers: ['٦ موظفين', '٥ أنظمة متوزعة على ٥ موظفين + الدعم الفني', 'المعاينة على GitHub Pages']
    },
    acc: {
      title: 'أسطول مكتب الثعلب',
      url: 'https://fleet-system-o5f4.onrender.com',
      status: 'شغال',
      what: 'ملف كل عربية وسواق: البيانات، الرخص والوثائق، وتواريخ انتهائها مع تنبيهات قبل ما تخلص.',
      who: 'إنت كمالك، وفريق الحركة اللي إنت بتوافق على حساباته.',
      done: ['٥٢ عربية و٥٣ سائق في الملف', 'تنبيهات انتهاء: منتهي / ٣٠ يوم / ٩٠ يوم', 'رفع صور الوثائق وحفظها', 'سجل تعديلات مع تراجع', 'تصدير Excel وطباعة ملف السائق', 'نسخ احتياطي يومي على درايف (آخر ٣٠)', 'حسابات بموافقة المالك'],
      pending: ['صور الوثائق مش بتتحفظ في النسخة الاحتياطية على درايف — البيانات الأساسية بس', 'استخدام أكتر من ٥ أفراد لسه محتاج ضبط الصلاحيات'],
      numbers: ['٥٢ عربية · ٥٣ سائق', 'نسخة احتياطية كل يوم ١١:٣٠ مساءً']
    },
    con: {
      title: 'سجل خروج العربيات في الوردية',
      url: 'https://cars-shift-log.onrender.com',
      status: 'تجريبي وشغال',
      what: 'المشرف بيسجل كل عربية خرجت في الوردية بضغطة، والمسؤول بيشوف مين خرج ومين لأ ونسبة الخروج.',
      who: 'مشرف الوردية اللي بيسجل، ومسؤول الحركة اللي بيتابع.',
      done: ['ضغطة «خرج» لكل عربية والوقت بيتسجل لوحده', 'شاشة مسؤول: الإجمالي / خرج / مخرجش + النسبة', 'تصدير Excel وطباعة A4', 'تحديث تلقائي كل ٢٠ ثانية'],
      pending: ['كود دخول للمشرف والمسؤول — مستني كلمة منك', '٣ أسماء في سطر واحد: عربية واحدة ولا تلاتة؟', 'اسمين ظاهرين على خطين — عربيتين لكل واحد ولا تكرار؟', 'مواعيد الورديات (٦–٢ / ٢–١٠ / ١٠–٦) افتراض مني مش منك'],
      numbers: ['٦١ عربية', 'بياناته مؤقتة وبتتمسح مع أي نشر جديد']
    },
    sup: {
      title: 'الدعم الفني لكل الأنظمة',
      url: 'https://transport-office-test.github.io/company-suite-preview/',
      status: 'كل الأنظمة شغالة — سجل الوردية لسه تجريبي',
      what: 'بتابع حالة الأنظمة كلها: الخطوط، طلبات النقل، الأسطول، سجل الوردية، والمكتب. أي عطل أو بطء بمسكه وأشوف السبب وأتابع لحد ما يرجع.',
      who: 'كل اللي بيستخدم الأنظمة، وكل موظف هنا بيرجعلي لو نظامه فيه مشكلة.',
      done: ['مونيتور كل ٥ دقايق بيصحّي المواقع المجانية عشان مينامش', 'نسخ احتياطي يومي على جوجل درايف للخطوط والأسطول', 'النشر عن طريق GitHub مع إمكانية الرجوع لآخر نسخة شغالة', 'قاعدة البيانات مش بتتأثر بالنشر'],
      pending: ['الأسطول: صور الوثائق مش داخلة النسخة الاحتياطية على درايف', 'سجل الوردية: بياناته مؤقتة وبتتمسح مع أي نشر جديد', 'مفيش تنبيه تلقائي ليك لو موقع وقع — أنا اللي بتابع'],
      numbers: ['٥ أنظمة تحت المتابعة', 'مونيتور كل ٥ دقايق لكل موقع', 'نسخة احتياطية يومية ١١:٣٠ مساءً']
    },
    gm: {
      title: 'الإدارة العامة — كل الأنظمة',
      url: 'https://transport-office-test.github.io/company-suite-preview/',
      status: '٤ أنظمة شغالة + سجل الوردية تجريبي + مسار معاينة',
      what: 'بشرف على الستة اللي تحتي: الخطوط، طلبات النقل، الأسطول، سجل الوردية، ومكتب مسار. كل واحد ماسك نظامه وبيرفعلي.',
      who: 'إنت، وأنا برفعلك كل حاجة محتاجة قرار.',
      done: ['نظام الخطوط: تسجيل الموظفين ولوحة تحكم وExcel ونسخ احتياطي', 'نظام طلبات النقل: مكتب ← بوابة ← تأكيد رئيس الأمن', 'الأسطول: ٥٢ عربية بملفاتها وتنبيهات انتهاء الوثائق', 'سجل الوردية: تسجيل خروج العربيات وشاشة للمسؤول', 'مكتب مسار: ٦ موظفين كل واحد ماسك نظامه'],
      pending: ['سجل الوردية: كود دخول المشرف والمسؤول لسه محتاج كلمتك', 'سجل الوردية: ٣ أسماء في سطر واحد واسمين مكررين محتاجين حسم', 'الخطوط: دمج أسماء المحطات المتشابهة (٣٤٥ اسم)', 'الخطوط: شكل الراكب في تفاصيل الخط', 'الأسطول: صور الوثائق مش داخلة النسخة الاحتياطية', 'مسار: الذكاء الحقيقي (Cloudflare Worker) لسه محتاج موافقتك'],
      numbers: ['الخطوط: ٧٤ خط نشط (٨ ديسمبر) — آخر عدد مسجلين ٦٣٦ (٧ ديسمبر)', 'الأسطول: ٥٢ عربية · ٥٣ سائق', 'سجل الوردية: ٦١ عربية (بيانات مؤقتة)', 'طلبات النقل: بوابات ١ و٣ و٦', 'مسار: ٦ موظفين + المديرة']
    }
  };

  /* ---------- ملف شغل كل موظف: بيعمل إيه بالتفصيل + اللي واقف ومحتاج قرار ---------- */
  var JOB = {
    ops: {
      job: ['بسجّل موظفي الشركات في خط السير: اسم ثلاثي، كود، شركة، قسم، محطة الركوب، ومعاد الركوب.',
            'بشرف على لوحة التحكم: كل الخطوط، كل المسجلين، والبحث فيهم.',
            'بطلّع تصدير Excel شيت لكل خط، وطباعة A4 للتسليم الورقي.',
            'بتابع الأرقام: ٧٤ خط نشط (جرد ٨ ديسمبر)، آخر عدد مسجلين موثّق ٦٣٦ (٧ ديسمبر ١٠:٠٢).',
            'بنضّف بيانات المحطات: ٣٢٣ نقطة ركوب متطابقة على ٤٣ خط، وفاضل دمج الأسماء المتشابهة (٣٤٥ اسم).'],
      wait: ['دمج أسماء المحطات المتشابهة (٣٤٥ اسم) — محتاج قرارك إني أدمجهم ولا أسيبهم زي ما هما.',
             'شكل الراكب في تفاصيل الخط — مستني قرارك: صور حقيقية ولا مجسم.',
             '١٩ خط في الموقع مش موجودين في ملف إكسيل الشركة — محتاج أعرف أراجعهم إزاي.',
             'زرار «إضافة موظف» من لوحة التحكم لسه مش متبني.']
    },
    cli: {
      job: ['بستقبل طلب النقل: المكتب بيسجّل الطلب، وبيمشي على البوابة، ولازم تأكيد رئيس الأمن قبل ما يعدّي.',
            'بشرف على البوابات الشغالة: ١ و٣ و٦.',
            'بتابع كل طلب من لحظة تسجيله لحد تأكيده، وأي طلب واقف بظهر في قايمتي.',
            'بطلّع تصدير Excel بالطلبات.'],
      wait: ['معنديش بنود مفتوحة موثّقة عندي دلوقتي — لو في حاجة واقفة عندك قولي وأنا أسجلها.']
    },
    acc: {
      job: ['بمسك ملف كل عربية: ٥٢ عربية و٥٣ سائق، ببياناتهم ووثائقهم.',
            'بتنبّه على انتهاء الوثائق والرخص قبل ما تخلص.',
            'بسجّل كل تعديل في سجل التعديلات عشان أي حاجة ترجع لصاحبها.',
            'بنعمل نسخة احتياطية يومية ١١:٣٠ مساءً على درايف (آخر ٣٠ نسخة، ومجرّب استرجاعها).'],
      wait: ['صور الوثائق مش داخلة النسخة الاحتياطية على درايف — محتاج قرارك تدخل ولا لأ.',
             'تواريخ انتهاء الرخص — محتاج تقولي أنبّهك قبل الانتهاء بكام يوم.',
             'أي عربية أو سائق جديد بيتضاف من عندك، مش عندي.']
    },
    con: {
      job: ['بسجّل خروج كل عربية في الوردية بضغطة، والوقت بيتسجل لوحده.',
            'شاشة المسؤول بتوريه الإجمالي / خرج / مخرجش + النسبة.',
            'بطلّع تصدير Excel وطباعة A4، والنظام بيتحدّث لوحده كل ٢٠ ثانية.',
            'البيانات اللي عندي مؤقتة: ٦١ عربية، وبتتمسح مع أي نشر جديد.'],
      wait: ['كود دخول المشرف والمسؤول لسه محتاج كلمتك.',
             '٣ أسماء في سطر واحد: عربية واحدة ولا تلاتة؟',
             'اسمين ظاهرين على خطين — عربيتين لكل واحد ولا تكرار؟',
             'مواعيد الورديات (٦–٢ / ٢–١٠ / ١٠–٦) افتراض مني مش منك.',
             'البيانات مؤقتة — أي نشر بيمسحها، محتاج قرارك نثبّتها.']
    },
    pm: {
      job: ['ببني مكتب مسار نفسه: المجسمات، حركة الموظفين في المكتب، اللافتات، والشات.',
            'بتابع إن كل موظف ماسك نظامه وردوده من ملفه هو.',
            'بجرّب المعاينة على الموبايل قبل ما تطلعلك.'],
      wait: ['الذكاء الحقيقي (موديل) لسه محتاج موافقتك — دلوقتي الردود بقواعد مكتوبة.',
             'اللافتات مزنوقة شوية مع ٧ أشخاص في غرفة واحدة — محتاج قرارك أكبّر الغرفة ولا أصغّر اللافتات.']
    },
    sup: {
      job: ['بتابع الخمس أنظمة كلها: الخطوط، طلبات النقل، الأسطول، سجل الوردية، ومكتب مسار.',
            'المونيتور بيصحّي المواقع المجانية كل ٥ دقايق عشان ميناموش.',
            'نسخة احتياطية يومية للخطوط والأسطول على درايف، والنشر عن طريق GitHub مع رجوع لأي نسخة شغالة.',
            'أي عطل أو بطء بمسكه وأشوف السبب وأتابع لحد ما يرجع.'],
      wait: ['مفيش تنبيه تلقائي ليك لو موقع وقع — أنا اللي بتابع بنفسي.',
             'الأسطول: صور الوثائق مش داخلة النسخة الاحتياطية.',
             'سجل الوردية: بياناته مؤقتة وبتتمسح مع أي نشر.']
    }
  };
  Object.keys(JOB).forEach(function (k) { if (SYSTEMS[k]) { SYSTEMS[k].job = JOB[k].job; SYSTEMS[k].wait = JOB[k].wait; } });

  function gmLogic(t) {
    var has = function (words) { return words.some(function (w) { return t.indexOf(w) >= 0; }); };
    var G = SYSTEMS.gm;
    if (has(['السلام', 'ازيك', 'إزيك', 'هاي', 'صباح', 'مساء'])) {
      var agg = [];
      [['ops', 'كريم'], ['cli', 'نهى'], ['acc', 'محمود'], ['con', 'طارق'], ['pm', 'سلمى'], ['sup', 'هدى']].forEach(function (q) {
        var S3 = SYSTEMS[q[0]];
        if (S3 && S3.wait && S3.wait.length) agg.push(q[1] + ' (' + S3.title + '): ' + S3.wait[0]);
      });
      return 'أهلاً بيك. أنا نرمين، المديرة العامة. الستة اللي تحتي كل واحد ماسك نظامه وله ملف شغل واضح.\nاللي واقف ومحتاج قرارك دلوقتي (' + agg.length + ' بند) — دول أول ' + Math.min(3, agg.length) + ' منهم:\n• ' + agg.slice(0, 3).join('\n• ') + '\nاسألني «إيه اللي محتاج قرار مني؟» وأنا أطلعلك القايمة كلها، أو اسألني عن أي نظام بالاسم.';
    }
    if (has(['الصورة', 'الكاملة', 'نظرة عامة', 'كل الأنظمة', 'كل حاجة', 'ملخص', 'إجمالي', 'الوضع العام'])) {
      var ORD = [['ops', 'كريم'], ['cli', 'نهى'], ['acc', 'محمود'], ['con', 'طارق'], ['pm', 'سلمى']];
      var lines = ['الصورة الكاملة دلوقتي:'];
      ORD.forEach(function (p) {
        var S = SYSTEMS[p[0]];
        lines.push('• ' + S.title + ' (ماسكه ' + p[1] + '): ' + S.status);
      });
      lines.push('• الدعم الفني لكل الأنظمة (هدى): ' + SYSTEMS.sup.status);
      lines.push('اللي محتاج قرارك:');
      lines.push('• ' + G.pending.slice(0, 4).join('\n• '));
      lines.push('الأرقام (آخر رقم موثّق بتاريخه): ' + G.numbers.join(' · '));
      return lines.join('\n');
    }
    if (has(['متأخر', 'ورا', 'متأخرين', 'أكتر واحد', 'مين ورا', 'مين متأخر'])) {
      var ord = [['con', 'طارق'], ['ops', 'كريم'], ['acc', 'محمود'], ['sup', 'هدى'], ['pm', 'سلمى'], ['cli', 'نهى']];
      var rows = [];
      ord.forEach(function (q) {
        var S5 = SYSTEMS[q[0]];
        var n = (S5 && S5.wait) ? S5.wait.length : 0;
        rows.push({ who: q[1], title: S5 ? S5.title : '', n: n, first: n ? S5.wait[0] : 'مفيش بند مفتوح موثّق' });
      });
      rows.sort(function (a, b) { return b.n - a.n; });
      var out = ['اللي ورا، من الأكتر لللي مالوش حاجة واقفة:'];
      rows.forEach(function (r) { out.push('• ' + r.who + ' (' + r.title + ') — ' + r.n + ' بند: ' + r.first); });
      out.push('الأرقام دي من ملفاتهم اللي كتبوها، مش قراءة لايف من أنظمتهم.');
      return out.join('\n');
    }
    var sub = null;
    if (has(['الخطوط', 'خطوط السير', 'المسجلين', 'الركوب'])) sub = ['ops', 'كريم'];
    else if (has(['طلبات النقل', 'النقل', 'البوابات', 'البوابة', 'رئيس الأمن'])) sub = ['cli', 'نهى'];
    else if (has(['الأسطول', 'العربيات', 'الوثائق', 'الرخص'])) sub = ['acc', 'محمود'];
    else if (has(['الوردية', 'خروج العربيات', 'سجل الخروج'])) sub = ['con', 'طارق'];
    else if (has(['مسار', 'المكتب', 'الموظفين', 'الشات'])) sub = ['pm', 'سلمى'];
    if (sub) {
      var S2 = SYSTEMS[sub[0]];
      var parts = ['ملف ' + S2.title + ' (ماسكه ' + sub[1] + '):'];
      parts.push('• بيعمل إيه: ' + S2.what);
      parts.push('• الحالة: ' + S2.status);
      parts.push('• خلص: ' + S2.done.slice(0, 3).join(' · '));
      parts.push('• ناقص: ' + S2.pending.slice(0, 3).join(' · '));
      parts.push('• أرقام: ' + S2.numbers.join(' · '));
      return parts.join('\n');
    }
    if (has(['قرار', 'موافقة', 'محتاج مني', 'مستني مني', 'اختار', 'واقف'])) {
      var rows = [];
      [['ops', 'كريم'], ['cli', 'نهى'], ['acc', 'محمود'], ['con', 'طارق'], ['pm', 'سلمى'], ['sup', 'هدى']].forEach(function (q) {
        var S4 = SYSTEMS[q[0]];
        (S4 && S4.wait ? S4.wait : []).forEach(function (w) { rows.push('• ' + q[1] + ' — ' + w); });
      });
      return 'اللي محتاج قرارك، من كل الموظفين (' + rows.length + ' بند):\n' + rows.join('\n');
    }
    if (has(['رقم', 'أرقام', 'كام', 'عدد', 'إحصاء', 'احصا'])) {
      return 'الأرقام اللي عندي (آخر رقم موثّق بتاريخه):\n• ' + G.numbers.join('\n• ');
    }
    if (has(['ناقص', 'متبقي', 'لسه', 'معلق', 'مؤجل', 'باقي'])) {
      return 'اللي لسه ناقص على مستوى الأنظمة كلها:\n• ' + G.pending.join('\n• ');
    }
    if (has(['خلص', 'اتعمل', 'تم', 'جاهز', 'موجود'])) {
      return 'اللي خلص:\n• ' + G.done.join('\n• ');
    }
    if (has(['حالة', 'شغال', 'واقف', 'متوقف', 'وضع'])) {
      var lines = [['ops', 'كريم'], ['cli', 'نهى'], ['acc', 'محمود'], ['con', 'طارق'], ['pm', 'سلمى']].map(function (q) {
        var S6 = SYSTEMS[q[0]];
        var w = (S6 && S6.wait ? S6.wait.length : 0);
        return '• ' + S6.title + ' — ' + q[1] + ': ' + S6.status + (w ? ' (واقف عنده ' + w + ' بند)' : ' (مفيش حاجة واقفة)');
      });
      lines.push('• ' + SYSTEMS.sup.title + ' — هدى: ' + SYSTEMS.sup.status);
      lines.push('دي حالة ملفاتهم، مش قراءة لايف من الأنظمة نفسها.');
      return 'حالة كل نظام:\n' + lines.join('\n');
    }
    return 'الصورة الكاملة:\n• الحالة: ' + G.status + '\n• خلص: ' + G.done.length + ' ملفات مكتملة (الخطوط، طلبات النقل، الأسطول، سجل الوردية، مسار)\n• ناقص: ' + G.pending.length + ' بند، منهم ' + G.pending[0] + '\n• محتاج قرارك: ' + G.pending.slice(0, 2).join(' / ') + '\nاسألني عن أي نظام بالاسم وأنا أفتحلك ملفه.';
  }

  function chatLogic(id, q) {
    var t = (q || '').trim();
    var m = teamById(id);
    if (id === 'gm') return gmLogic(t);
    var sys = SYSTEMS[id] || SYSTEMS.sup;
    var has = function (words) { return words.some(function (w) { return t.indexOf(w) >= 0; }); };
    if (!t) return 'اكتبلي اللي محتاجه وأنا أرد.';
    if (has(['السلام', 'ازيك', 'إزيك', 'هاي', 'صباح', 'مساء'])) {
      var w0 = (sys.wait && sys.wait[0]) ? sys.wait[0] : 'مفيش حاجة موثّقة واقفة عندي';
      return 'أهلاً بيك. أنا ' + m.name + '، ماسك ' + sys.title + '.\nواقف عندي دلوقتي: ' + w0 + '\nاسألني: شغلي بالتفصيل، اللي واقف، حالة نظامي، اللينك، أو الأرقام.';
    }
    if (has(['مستني', 'واقف', 'قرار', 'موافقة', 'معلق', 'محتاج مني', 'عايز مني'])) {
      var wl = (sys.wait && sys.wait.length) ? sys.wait : ['مفيش حاجة موثّقة واقفة عندي'];
      return 'اللي واقف ومحتاج قرارك:\n• ' + wl.join('\n• ');
    }
    if (has(['شغلك', 'بتعمل', 'وظيفتك', 'دورك', 'مسؤول عن', 'بالتفصيل', 'اشرحلي'])) {
      var jb = sys.job || [sys.what];
      return 'أنا ' + m.name + '، ' + m.role + '. شغلي بالتفصيل:\n• ' + jb.join('\n• ') + '\nالحالة: ' + sys.status + '.';
    }
    if (has(['شغلك', 'بتعمل', 'وظيفتك', 'دورك', 'مسؤول عن', 'نظامك', 'النظام', 'بيشتغل', 'بيعمل'])) {
      return 'أنا ماسك ' + sys.title + '.\n' + sys.what + '\nالحالة: ' + sys.status + '.';
    }
    if (has(['فين', 'رابط', 'لينك', 'عنوان', 'افتح'])) {
      return 'اللينك: ' + sys.url + '\nالحالة: ' + sys.status + '.';
    }
    if (has(['حالة', 'شغال', 'واقف', 'متوقف', 'مقفول', 'وضع'])) {
      return 'حالة ' + sys.title + ': ' + sys.status + '.\n' + sys.url;
    }
    if (has(['خلص', 'اتعمل', 'تم', 'جاهز', 'موجود', 'عملت'])) {
      return 'اللي خلص في ' + sys.title + ':\n• ' + sys.done.join('\n• ');
    }
    if (has(['ناقص', 'متبقي', 'لسه', 'معلق', 'مؤجل', 'باقي', 'مش خالص'])) {
      return 'اللي لسه ناقص:\n• ' + sys.pending.join('\n• ');
    }
    if (has(['مين', 'بيستخدم', 'مستخدم', 'فريق', 'مستخدمين'])) {
      return 'مين بيستخدمه: ' + sys.who;
    }
    if (has(['رقم', 'أرقام', 'كام', 'عدد', 'إحصاء', 'احصا', 'كم'])) {
      return 'أرقام من ملفي:\n• ' + sys.numbers.join('\n• ');
    }
    return 'أنا ماسك ' + sys.title + ' بس، مش بحب أفتي في غيره.\nأقدر أجاوبك على: حالته، اللينك، اللي خلص، اللي ناقص، مين بيستخدمه، والأرقام.';
  }

  /* ---------- الشات ---------- */
  function thread(id) {
    if (!state.chats[id]) {
      var m = teamById(id);
      state.chats[id] = [{ who: 'agent', text: chatLogic(id, 'السلام'), ts: Date.now() }];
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
        '<div class="bubble">' + esc(x.text).replace(/\n/g, '<br>') + '</div>' +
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
