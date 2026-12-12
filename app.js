/* ===== نظام الشركة — العملاء والفواتير والعقود ===== */
(function () {
  'use strict';

  var KEY = 'instinct_company_suite_v1';
  var state = null;

  /* ---------- أدوات ---------- */
  function uid(p) { return (p || 'id') + '_' + Math.random().toString(36).slice(2, 9); }
  function money(n) {
    var v = Math.round((Number(n) || 0) * 100) / 100;
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(v);
  }
  function int(n) { return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(n) || 0); }
  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  function shortDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function addDays(iso, n) {
    var d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function cur() { return state.company.currency || 'ج.م'; }

  /* ---------- البيانات التجريبية ---------- */
  function seed() {
    var y = new Date().getFullYear();
    var clients = [
      { id: 'c1', name: 'شركة النيل للصناعات الغذائية', contact: 'م. أحمد سامي', phone: '01001234567', email: 'ahmed@nilefoods.com', taxId: '412-889-330', address: 'المنطقة الصناعية، العاشر من رمضان', note: 'عميل منذ 2023 — دفعات على 30 يوم' },
      { id: 'c2', name: 'مصنع الدلتا للبلاستيك', contact: 'أ. هبة منصور', phone: '01122334455', email: 'heba@deltaplast.com', taxId: '335-120-887', address: 'طريق مصر إسكندرية الزراعي، قليوب', note: '' },
      { id: 'c3', name: 'مؤسسة الأمل للمقاولات', contact: 'م. كريم عبد الله', phone: '01233445566', email: 'karim@amal-cont.com', taxId: '778-455-012', address: 'مدينة نصر، القاهرة', note: 'يطلب دائمًا عرض سعر قبل الفاتورة' },
      { id: 'c4', name: 'مجموعة القاهرة الطبية', contact: 'د. منى شريف', phone: '01099887766', email: 'mona@cairomed.eg', taxId: '901-332-776', address: 'المعادي، القاهرة', note: '' },
      { id: 'c5', name: 'شركة سمارت تيك للأنظمة', contact: 'أ. يوسف فتحي', phone: '01155667788', email: 'youssef@smartech.dev', taxId: '223-778-990', address: 'القرية الذكية، الجيزة', note: 'تعامل بالدولار في بعض المشاريع' },
      { id: 'c6', name: 'مخابز الصفا', contact: 'أ. سيد رجب', phone: '01277889900', email: 'said@alsafa-bakery.com', taxId: '554-901-223', address: 'شبرا الخيمة، القليوبية', note: '' },
      { id: 'c7', name: 'شركة البحر الأحمر للشحن', contact: 'كابتن عمرو زكي', phone: '01066778899', email: 'amr@redsea-ship.com', taxId: '667-233-445', address: 'السويس', note: '' },
      { id: 'c8', name: 'استوديو نور للتصميم', contact: 'أ. نور الهدى', phone: '01188990011', email: 'nour@nourstudio.design', taxId: '889-667-112', address: 'الزمالك، القاهرة', note: '' }
    ];

    function inv(num, clientId, date, due, items, status, note) {
      return { id: 'i' + num, number: 'INV-' + y + '-' + String(num).padStart(3, '0'), clientId: clientId, date: date, dueDate: due, items: items, vatRate: 14, discount: 0, status: status, note: note || '' };
    }
    var invoices = [
      inv(1, 'c1', y + '-07-04', y + '-08-03', [{ desc: 'توريد 200 عبوة تغليف مطبوع', qty: 200, price: 145 }, { desc: 'أعمال تصميم العبوة', qty: 1, price: 6500 }], 'paid'),
      inv(2, 'c3', y + '-07-18', y + '-08-17', [{ desc: 'توريد مواد بناء — المرحلة الأولى', qty: 1, price: 48000 }], 'paid'),
      inv(3, 'c4', y + '-08-02', y + '-09-01', [{ desc: 'أجهزة تعقيم — 6 وحدات', qty: 6, price: 4200 }, { desc: 'تركيب وتشغيل', qty: 1, price: 3500 }], 'paid'),
      inv(4, 'c2', y + '-08-21', y + '-09-20', [{ desc: 'خط إنتاج — صيانة ربع سنوية', qty: 1, price: 18500 }], 'paid'),
      inv(5, 'c5', y + '-09-09', y + '-10-09', [{ desc: 'تطوير لوحة تحكم داخلية', qty: 1, price: 62000 }, { desc: 'تدريب الفريق (3 أيام)', qty: 3, price: 4500 }], 'paid'),
      inv(6, 'c7', y + '-09-27', y + '-10-27', [{ desc: 'خدمات شحن — 4 رحلات', qty: 4, price: 12500 }], 'paid'),
      inv(7, 'c1', y + '-10-06', y + '-11-05', [{ desc: 'توريد 500 عبوة تغليف مطبوع', qty: 500, price: 152 }], 'paid'),
      inv(8, 'c6', y + '-10-19', y + '-11-18', [{ desc: 'توريد معدات مخبز — دفعة أولى', qty: 1, price: 74000 }], 'overdue', 'متأخرة 12 يومًا — تم الإرسال مرتين' ),
      inv(9, 'c8', y + '-11-02', y + '-12-02', [{ desc: 'هوية بصرية كاملة', qty: 1, price: 28000 }], 'due'),
      inv(10, 'c4', y + '-11-15', y + '-12-15', [{ desc: 'عقد صيانة سنوي — أجهزة المعمل', qty: 1, price: 36000 }], 'due'),
      inv(11, 'c3', y + '-11-24', y + '-12-24', [{ desc: 'توريد مواد بناء — المرحلة الثانية', qty: 1, price: 39500 }, { desc: 'نقل ومناولة', qty: 1, price: 4000 }], 'due'),
      inv(12, 'c5', y + '-12-01', y + '-12-31', [{ desc: 'اشتراك دعم فني شهري', qty: 3, price: 6000 }], 'due')
    ];

    var contractBody = [
      'أُبرم هذا العقد في ' + fmtDate(y + '-12-01') + ' بين:',
      'الطرف الأول: {{company}} — س.ت {{tax}} — العنوان: {{caddress}}',
      'الطرف الثاني: {{client}} — س.ت {{clienttax}} — العنوان: {{address}}',
      '',
      'المادة (1) — موضوع العقد',
      '{{subject}}',
      '',
      'المادة (2) — مدة العقد',
      'يبدأ العمل من {{start}} وينتهي في {{end}}، ويجوز تجديده بموافقة كتابية من الطرفين قبل انتهائه بـ 30 يومًا.',
      '',
      'المادة (3) — القيمة المالية',
      'قيمة العقد {{value}} {{cur}} تُسدد على دفعات شهرية متساوية خلال 7 أيام من تاريخ كل فاتورة، وتُضاف ضريبة القيمة المضافة المقررة قانونًا.',
      '',
      'المادة (4) — التزامات الطرف الأول',
      'تقديم الخدمات المتفق عليها بالمستوى المتفق عليه، والالتزام بمواعيد التسليم المعلنة، وإبلاغ الطرف الثاني بأي تأخير محتمل قبل حدوثه.',
      '',
      'المادة (5) — التزامات الطرف الثاني',
      'سداد المستحقات في مواعيدها، وتسهيل وصول فريق الطرف الأول إلى مواقع العمل، وتحديد مسؤول واحد للتواصل.',
      '',
      'المادة (6) — السرية',
      'يلتزم الطرفان بالحفاظ على سرية البيانات والمعلومات التي يطلع عليها أي منهما بسبب تنفيذ هذا العقد، ولا يجوز الإفصاح عنها للغير إلا بحكم قضائي.',
      '',
      'المادة (7) — إنهاء العقد',
      'يجوز لأي من الطرفين إنهاء العقد بإخطار كتابي قبل 30 يومًا، مع سداد المستحقات حتى تاريخ الإنهاء.',
      '',
      'المادة (8) — تسوية المنازعات',
      'تختص محاكم {{city}} بأي نزاع ينشأ عن تفسير أو تنفيذ هذا العقد.',
      '',
      'حُرر هذا العقد من نسختين بيد كل طرف نسخة للعمل بها.'
    ].join('\n');

    var contracts = [
      { id: 'k1', number: 'CON-' + y + '-001', clientId: 'c1', title: 'عقد توريد وتغليف سنوي', start: y + '-08-01', end: (y + 1) + '-07-31', value: 480000, status: 'active', body: contractBody },
      { id: 'k2', number: 'CON-' + y + '-002', clientId: 'c5', title: 'عقد دعم فني وتطوير أنظمة', start: y + '-09-15', end: (y + 1) + '-03-14', value: 216000, status: 'active', body: contractBody },
      { id: 'k3', number: 'CON-' + y + '-003', clientId: 'c4', title: 'عقد صيانة أجهزة المعمل', start: y + '-11-01', end: (y + 1) + '-10-31', value: 360000, status: 'active', body: contractBody },
      { id: 'k4', number: 'CON-' + y + '-004', clientId: 'c3', title: 'عقد توريد مواد بناء — المرحلة الأولى', start: (y - 1) + '-06-01', end: y + '-05-31', value: 950000, status: 'ended', body: contractBody },
      { id: 'k5', number: 'CON-' + y + '-005', clientId: 'c7', title: 'عقد خدمات شحن سنوي', start: y + '-10-01', end: (y + 1) + '-09-30', value: 600000, status: 'draft', body: contractBody }
    ];

    return {
      company: {
        name: 'مسار', activity: 'نقل وحركة وأنظمة', taxId: '000-000-000',
        address: 'القاهرة، مصر', city: 'القاهرة', phone: '0100 000 0000', email: 'info@example.com',
        vatRate: 14, currency: 'ج.م', theme: 'navy'
      },
      clients: clients, invoices: invoices, contracts: contracts,
      ui: { tab: 'dash', clientQuery: '', invoiceFilter: 'all', contractFilter: 'all' }
    };
  }

  /* ---------- التخزين ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { state = JSON.parse(raw); if (!state.ui) state.ui = { tab: 'dash' }; return; }
    } catch (e) {}
    state = seed(); save();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- حسابات ---------- */
  function totals(inv) {
    var sub = (inv.items || []).reduce(function (s, it) { return s + (Number(it.qty) || 0) * (Number(it.price) || 0); }, 0);
    var disc = Number(inv.discount) || 0;
    var base = Math.max(0, sub - disc);
    var vat = base * ((Number(inv.vatRate) || 0) / 100);
    return { sub: sub, disc: disc, base: base, vat: vat, total: base + vat };
  }
  function clientById(id) { return state.clients.filter(function (c) { return c.id === id; })[0] || null; }
  function invoicesOf(id) { return state.invoices.filter(function (i) { return i.clientId === id; }); }
  function contractsOf(id) { return state.contracts.filter(function (k) { return k.clientId === id; }); }
  function billedOf(id) { return invoicesOf(id).reduce(function (s, i) { return s + totals(i).total; }, 0); }
  function statusOf(inv) {
    if (inv.status === 'paid') return { key: 'paid', label: 'مدفوعة', cls: 'ok' };
    if (inv.status === 'draft') return { key: 'draft', label: 'مسودة', cls: 'mut' };
    if (inv.status === 'overdue') return { key: 'overdue', label: 'متأخرة', cls: 'bad' };
    if (inv.dueDate && inv.dueDate < today()) return { key: 'overdue', label: 'متأخرة', cls: 'bad' };
    return { key: 'due', label: 'مستحقة', cls: 'warn' };
  }
  function sum(arr, f) { return arr.reduce(function (s, x) { return s + f(x); }, 0); }
  function monthKey(iso) { return (iso || '').slice(0, 7); }
  function monthLabel(key) {
    var d = new Date(key + '-01T00:00:00');
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'short' }).format(d);
  }
  function lastMonths(n) {
    var out = [], d = new Date();
    d.setDate(1);
    for (var i = n - 1; i >= 0; i--) {
      var x = new Date(d.getFullYear(), d.getMonth() - i, 1);
      out.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'));
    }
    return out;
  }
  function revenueByMonth(n) {
    var keys = lastMonths(n);
    return keys.map(function (k) {
      var v = sum(state.invoices.filter(function (i) { return monthKey(i.date) === k; }), function (i) { return totals(i).total; });
      return { key: k, label: monthLabel(k), value: v };
    });
  }

  /* ---------- توست ---------- */
  function toast(msg) {
    var root = document.getElementById('toastRoot');
    var el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }

  /* ---------- مودال ---------- */
  var modalRoot = null;
  function openModal(html, opts) {
    modalRoot = document.getElementById('modalRoot');
    modalRoot.innerHTML = '<div class="sheet-back" data-back="1"><div class="sheet" role="dialog" aria-modal="true">' +
      '<div class="sheet-grab"></div>' + html + '</div></div>';
    document.body.style.overflow = 'hidden';
    var back = modalRoot.querySelector('.sheet-back');
    back.addEventListener('click', function (e) { if (e.target === back) closeModal(); });
    if (opts && opts.after) opts.after();
  }
  function closeModal() {
    document.getElementById('modalRoot').innerHTML = '';
    document.body.style.overflow = '';
  }
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ---------- رسوم SVG ---------- */
  function barChart(points, w, h) {
    var pad = { t: 14, r: 4, b: 20, l: 4 };
    var max = Math.max.apply(null, points.map(function (p) { return p.value; }).concat([1]));
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var slot = iw / points.length, bw = Math.min(30, slot * 0.52);
    var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" role="img" aria-label="إيرادات آخر 6 أشهر">';
    s += '<defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--accent)" stop-opacity="1"/>' +
      '<stop offset="100%" stop-color="var(--accent)" stop-opacity=".35"/></linearGradient></defs>';
    for (var g = 0; g <= 3; g++) {
      var y = pad.t + (ih / 3) * g;
      s += '<line x1="' + pad.l + '" y1="' + y + '" x2="' + (w - pad.r) + '" y2="' + y + '" stroke="rgba(255,255,255,.07)" stroke-width="1"/>';
    }
    points.forEach(function (p, i) {
      var bh = max ? Math.max(3, (p.value / max) * ih) : 3;
      var x = pad.l + slot * i + (slot - bw) / 2;
      var yy = pad.t + ih - bh;
      s += '<rect x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="' + (bw / 2.4).toFixed(1) + '" fill="url(#bg1)"/>';
      s += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="10" fill="rgba(255,255,255,.5)" font-family="inherit">' + p.label + '</text>';
    });
    s += '</svg>';
    return s;
  }

  function donut(parts, size) {
    var total = sum(parts, function (p) { return p.value; }) || 1;
    var r = size / 2 - 9, c = 2 * Math.PI * r, off = 0;
    var s = '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" role="img" aria-label="حالة الفواتير">';
    s += '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="11"/>';
    parts.forEach(function (p) {
      var len = (p.value / total) * c;
      if (!len) return;
      s += '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="11" ' +
        'stroke-dasharray="' + (len - 2.5).toFixed(1) + ' ' + (c - len + 2.5).toFixed(1) + '" ' +
        'stroke-dashoffset="' + (-off).toFixed(1) + '" stroke-linecap="round" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>';
      off += len;
    });
    s += '<text x="' + size / 2 + '" y="' + (size / 2 - 1) + '" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor" font-family="inherit">' + int(total) + '</text>';
    s += '<text x="' + size / 2 + '" y="' + (size / 2 + 15) + '" text-anchor="middle" font-size="9.5" fill="rgba(255,255,255,.55)" font-family="inherit">فاتورة</text>';
    s += '</svg>';
    return s;
  }

  function sparkline(values) {
    var w = 54, h = 22, max = Math.max.apply(null, values.concat([1])), min = Math.min.apply(null, values);
    var pts = values.map(function (v, i) {
      var x = (i / Math.max(1, values.length - 1)) * w;
      var y = h - ((v - min) / Math.max(1, max - min)) * (h - 4) - 2;
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><polyline points="' + pts + '" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/></svg>';
  }

  /* ---------- الهيكل ---------- */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', (state.company && state.company.theme) || 'navy');
  }
  function paintHeader() {
    var c = state.company;
    document.getElementById('logoMark').textContent = (c.name || 'ش').trim().charAt(0);
    document.getElementById('brandName').textContent = c.name || 'شركة';
    document.getElementById('brandSub').textContent = (c.activity || '') + ' · ' + int(state.clients.length) + ' عميل';
  }
  function paintTabs() {
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-tab') === state.ui.tab);
    });
  }
  function go(tab) {
    state.ui.tab = tab; save(); render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function render() {
    applyTheme(); paintHeader(); paintTabs();
    var v = document.getElementById('view');
    if (state.ui.tab === 'clients') v.innerHTML = viewClients();
    else if (state.ui.tab === 'invoices') v.innerHTML = viewInvoices();
    else if (state.ui.tab === 'contracts') v.innerHTML = viewContracts();
    else v.innerHTML = viewDash();
  }

  /* ---------- لوحة الأرقام ---------- */
  function viewDash() {
    var invs = state.invoices;
    var totalBilled = sum(invs, function (i) { return totals(i).total; });
    var collected = sum(invs.filter(function (i) { return statusOf(i).key === 'paid'; }), function (i) { return totals(i).total; });
    var outstanding = sum(invs.filter(function (i) { return statusOf(i).key !== 'paid' && statusOf(i).key !== 'draft'; }), function (i) { return totals(i).total; });
    var overdue = sum(invs.filter(function (i) { return statusOf(i).key === 'overdue'; }), function (i) { return totals(i).total; });
    var activeContracts = state.contracts.filter(function (k) { return k.status === 'active'; });
    var series = revenueByMonth(6);
    var seriesTotal = sum(series, function (p) { return p.value; });
    var paidN = invs.filter(function (i) { return statusOf(i).key === 'paid'; }).length;
    var dueN = invs.filter(function (i) { return statusOf(i).key === 'due'; }).length;
    var overN = invs.filter(function (i) { return statusOf(i).key === 'overdue'; }).length;
    var donutParts = [
      { label: 'مدفوعة', value: paidN, color: 'var(--ok)' },
      { label: 'مستحقة', value: dueN, color: 'var(--warn)' },
      { label: 'متأخرة', value: overN, color: 'var(--bad)' }
    ];

    var top = state.clients.map(function (c) { return { c: c, v: billedOf(c.id) }; })
      .sort(function (a, b) { return b.v - a.v; }).slice(0, 4);

    var recent = invs.slice().sort(function (a, b) { return (b.date > a.date) ? 1 : -1; }).slice(0, 4);

    var h = '';
    h += '<div class="hero"><h1>أهلاً بك في نظام شركتك</h1>' +
      '<p>كل عملائك وفواتيرك وعقودك في مكان واحد — الأرقام محدّثة لحظيًا من بيانات النسخة التجريبية.</p>' +
      '<div class="stripe"></div></div>';

    h += '<div class="kpis">';
    h += kpi('إجمالي المُفوتر', money(totalBilled), cur(), 'من ' + int(invs.length) + ' فاتورة', sparkline(series.map(function (p) { return p.value; })), '');
    h += kpi('المحصّل', money(collected), cur(), int(Math.round((collected / (totalBilled || 1)) * 100)) + '% من الإجمالي', '', 'is-accent');
    h += kpi('المستحق', money(outstanding), cur(), int(dueN + overN) + ' فاتورة مفتوحة', '', '');
    h += kpi('متأخر', money(overdue), cur(), overN ? overN + ' فاتورة تحتاج متابعة' : 'لا يوجد متأخر', '', '');
    h += '</div>';

    h += '<div class="split">';
    h += '<div class="card chart-card">' +
      '<div class="chart-head"><div><h3>الإيرادات — آخر ٦ أشهر</h3><div class="sum">' + money(seriesTotal) + ' <small>' + cur() + '</small></div></div>' +
      '<span class="pill ok">' + state.contracts.filter(function (k) { return k.status === 'active'; }).length + ' عقد ساري</span></div>' +
      barChart(series, 320, 130) +
      '<div class="legend"><span><i style="background:var(--accent)"></i>إجمالي الفواتير الشهرية</span></div>' +
      '</div>';

    h += '<div class="card chart-card"><div class="chart-head"><div><h3>حالة الفواتير</h3><div class="sum">' + int(invs.length) + ' <small>فاتورة</small></div></div></div>' +
      '<div class="donut-wrap">' + donut(donutParts, 108) +
      '<div class="gap" style="flex:1">' + donutParts.map(function (p) {
        return '<div class="row-between tiny"><span class="muted"><i style="display:inline-block;width:8px;height:8px;border-radius:3px;background:' + p.color + ';margin-inline-end:6px"></i>' + p.label + '</span><b>' + int(p.value) + '</b></div>';
      }).join('') + '</div></div></div>';
    h += '</div>';

    h += '<div class="section-head"><h2>أكبر العملاء</h2><button class="chip" type="button" data-act="go-clients">الكل ←</button></div>';
    h += '<div class="list">' + top.map(function (t, i) {
      return '<button class="item" type="button" data-act="open-client" data-id="' + t.c.id + '">' +
        '<div class="av ' + ['', 'alt', 'alt2', ''][i % 4] + '">' + esc(t.c.name.trim().charAt(0)) + '</div>' +
        '<div class="item-body"><div class="item-title">' + esc(t.c.name) + '</div><div class="item-sub">' + esc(t.c.contact || '') + '</div></div>' +
        '<div class="item-end"><div class="amt">' + money(t.v) + ' <small>' + cur() + '</small></div><span class="pill mut">' + invoicesOf(t.c.id).length + ' فاتورة</span></div>' +
        '</button>';
    }).join('') + '</div>';

    h += '<div class="section-head"><h2>أحدث الفواتير</h2><button class="chip" type="button" data-act="go-invoices">الكل ←</button></div>';
    h += '<div class="list">' + recent.map(invoiceRow).join('') + '</div>';

    h += '<div class="section-head"><h2>عقود سارية</h2><span class="count">' + activeContracts.length + '</span></div>';
    h += '<div class="list">' + activeContracts.slice(0, 3).map(contractRow).join('') + '</div>';
    return h;
  }

  function kpi(label, val, unit, sub, spark, cls) {
    return '<div class="kpi ' + (cls || '') + '">' +
      '<div class="k-label">' + label + '</div>' +
      '<div class="k-val">' + val + ' <small>' + unit + '</small></div>' +
      '<div class="k-sub">' + sub + '</div>' +
      (spark ? '<div class="spark">' + spark + '</div>' : '') +
      '</div>';
  }

  /* ---------- العملاء ---------- */
  function viewClients() {
    var q = (state.ui.clientQuery || '').trim();
    var list = state.clients.filter(function (c) {
      if (!q) return true;
      var hay = (c.name + ' ' + c.contact + ' ' + c.phone + ' ' + c.email + ' ' + (c.note || '')).toLowerCase();
      return hay.indexOf(q.toLowerCase()) >= 0;
    });
    var h = '<div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input id="clientSearch" type="text" placeholder="ابحث بالاسم أو المسؤول أو الرقم…" value="' + esc(q) + '" autocomplete="off"></div>';
    h += '<div class="section-head"><h2>العملاء</h2><span class="count">' + int(list.length) + ' من ' + int(state.clients.length) + '</span></div>';
    h += '<button class="btn block" type="button" data-act="new-client" style="margin-bottom:12px">+ عميل جديد</button>';
    if (!list.length) {
      h += '<div class="card" style="padding:26px;text-align:center"><div class="muted">مفيش نتائج للبحث ده.</div></div>';
      return h;
    }
    h += '<div class="list two">' + list.map(function (c) {
      var billed = billedOf(c.id), openN = invoicesOf(c.id).filter(function (i) { return statusOf(i).key !== 'paid'; }).length;
      return '<button class="item" type="button" data-act="open-client" data-id="' + c.id + '">' +
        '<div class="av">' + esc(c.name.trim().charAt(0)) + '</div>' +
        '<div class="item-body"><div class="item-title">' + esc(c.name) + '</div>' +
        '<div class="item-sub">' + esc(c.contact || c.phone || '') + '</div></div>' +
        '<div class="item-end"><div class="amt">' + money(billed) + ' <small>' + cur() + '</small></div>' +
        (openN ? '<span class="pill warn">' + openN + ' مفتوحة</span>' : '<span class="pill ok">مسدد</span>') + '</div>' +
        '</button>';
    }).join('') + '</div>';
    return h;
  }

  function clientSheet(id) {
    var c = clientById(id);
    if (!c) return;
    var invs = invoicesOf(id).sort(function (a, b) { return b.date > a.date ? 1 : -1; });
    var cons = contractsOf(id);
    var h = '<div class="sheet-head"><div><h3>' + esc(c.name) + '</h3><p>' + esc(c.contact || '') + ' · ' + esc(c.phone || '') + '</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="kpis" style="margin-top:0">' +
      kpi('إجمالي التعامل', money(billedOf(id)), cur(), invs.length + ' فاتورة', '', 'is-accent') +
      kpi('العقود', String(cons.length), 'عقد', cons.filter(function (k) { return k.status === 'active'; }).length + ' ساري', '', '') +
      '</div>';
    h += '<div class="card" style="padding:12px;margin-top:12px">' +
      infoLine('المسؤول', c.contact) + infoLine('الموبايل', c.phone) + infoLine('الإيميل', c.email) +
      infoLine('السجل الضريبي', c.taxId) + infoLine('العنوان', c.address) +
      (c.note ? infoLine('ملاحظة', c.note) : '') + '</div>';
    h += '<div class="btn-row" style="margin-top:12px">' +
      '<button class="btn sm" type="button" data-act="new-invoice-for" data-id="' + c.id + '">فاتورة جديدة</button>' +
      '<button class="btn ghost sm" type="button" data-act="edit-client" data-id="' + c.id + '">تعديل</button>' +
      '<button class="btn ghost sm" type="button" data-act="new-contract-for" data-id="' + c.id + '">عقد جديد</button>' +
      '<button class="btn danger sm" type="button" data-act="del-client" data-id="' + c.id + '">حذف</button>' +
      '</div>';
    h += '<div class="section-head"><h2>فواتير العميل</h2><span class="count">' + invs.length + '</span></div>';
    h += invs.length ? '<div class="list">' + invs.map(invoiceRow).join('') + '</div>' : '<div class="muted tiny">لا توجد فواتير بعد.</div>';
    h += '<div class="section-head"><h2>عقود العميل</h2><span class="count">' + cons.length + '</span></div>';
    h += cons.length ? '<div class="list">' + cons.map(contractRow).join('') + '</div>' : '<div class="muted tiny">لا توجد عقود بعد.</div>';
    openModal(h);
  }
  function infoLine(k, v) {
    if (!v) return '';
    return '<div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="muted tiny">' + esc(k) + '</span><b style="font-size:13px;font-weight:500;text-align:end">' + esc(v) + '</b></div>';
  }

  function clientForm(id) {
    var c = id ? clientById(id) : { name: '', contact: '', phone: '', email: '', taxId: '', address: '', note: '' };
    var h = '<div class="sheet-head"><div><h3>' + (id ? 'تعديل عميل' : 'عميل جديد') + '</h3><p>البيانات دي بتظهر في الفواتير والعقود</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="field"><label>اسم العميل / الشركة</label><input id="f_name" value="' + esc(c.name) + '" placeholder="مثال: شركة النيل للصناعات الغذائية"></div>';
    h += '<div class="grid2"><div class="field"><label>الشخص المسؤول</label><input id="f_contact" value="' + esc(c.contact) + '" placeholder="م. أحمد سامي"></div>' +
      '<div class="field"><label>الموبايل</label><input id="f_phone" value="' + esc(c.phone) + '" inputmode="tel" placeholder="01001234567"></div></div>';
    h += '<div class="field"><label>الإيميل</label><input id="f_email" value="' + esc(c.email) + '" inputmode="email" placeholder="name@company.com"></div>';
    h += '<div class="field"><label>السجل الضريبي / الرقم الضريبي</label><input id="f_tax" value="' + esc(c.taxId) + '" placeholder="000-000-000"></div>';
    h += '<div class="field"><label>العنوان</label><input id="f_address" value="' + esc(c.address) + '" placeholder="المدينة، الشارع"></div>';
    h += '<div class="field"><label>ملاحظة</label><textarea id="f_note" placeholder="أي تفاصيل عن طريقة التعامل…">' + esc(c.note) + '</textarea></div>';
    h += '<button class="btn block" type="button" data-act="save-client" data-id="' + (id || '') + '">حفظ</button>';
    openModal(h);
  }

  /* ---------- الفواتير ---------- */
  function invoiceRow(inv) {
    var c = clientById(inv.clientId);
    var st = statusOf(inv);
    var t = totals(inv);
    return '<button class="item" type="button" data-act="open-invoice" data-id="' + inv.id + '">' +
      '<div class="av ' + (st.key === 'paid' ? '' : st.key === 'overdue' ? 'alt2' : 'alt') + '">' +
      '<svg viewBox="0 0 24 24" style="width:19px;height:19px"><path d="M6 2h9l4 4v16l-2.5-1.6L14 22l-2-1.6L10 22l-2.5-1.6L5 22V4a2 2 0 0 1 1-2Z"/></svg></div>' +
      '<div class="item-body"><div class="item-title">' + esc(c ? c.name : 'عميل محذوف') + '</div>' +
      '<div class="item-sub">' + esc(inv.number) + ' · ' + shortDate(inv.date) + '</div></div>' +
      '<div class="item-end"><div class="amt">' + money(t.total) + ' <small>' + cur() + '</small></div>' +
      '<span class="pill ' + st.cls + '">' + st.label + '</span></div></button>';
  }

  function viewInvoices() {
    var f = state.ui.invoiceFilter || 'all';
    var all = state.invoices.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var list = all.filter(function (i) { return f === 'all' ? true : statusOf(i).key === f; });
    var sumOpen = sum(all.filter(function (i) { return statusOf(i).key !== 'paid'; }), function (i) { return totals(i).total; });
    var h = '<div class="card" style="padding:14px;margin-bottom:12px"><div class="row-between">' +
      '<div><div class="tiny muted">إجمالي غير محصّل</div><div style="font-size:21px;font-weight:700">' + money(sumOpen) + ' <small style="font-size:12px;color:var(--muted)">' + cur() + '</small></div></div>' +
      '<button class="btn sm" type="button" data-act="new-invoice">+ فاتورة</button></div>' +
      '<div class="stripe" style="margin-top:11px"></div></div>';
    var chips = [['all', 'الكل'], ['due', 'مستحقة'], ['overdue', 'متأخرة'], ['paid', 'مدفوعة'], ['draft', 'مسودات']];
    h += '<div class="chips">' + chips.map(function (c) {
      return '<button class="chip ' + (f === c[0] ? 'is-on' : '') + '" type="button" data-act="filter-inv" data-f="' + c[0] + '">' + c[1] +
        ' (' + all.filter(function (i) { return c[0] === 'all' ? true : statusOf(i).key === c[0]; }).length + ')</button>';
    }).join('') + '</div>';
    h += '<div class="section-head"><h2>الفواتير</h2><span class="count">' + list.length + '</span></div>';
    h += list.length ? '<div class="list two">' + list.map(invoiceRow).join('') + '</div>'
      : '<div class="card" style="padding:26px;text-align:center"><div class="muted">مفيش فواتير في الفلتر ده.</div></div>';
    return h;
  }

  function invoiceSheet(id) {
    var inv = state.invoices.filter(function (i) { return i.id === id; })[0];
    if (!inv) return;
    var c = clientById(inv.clientId) || { name: '—' };
    var st = statusOf(inv);
    var h = '<div class="sheet-head"><div><h3>' + esc(inv.number) + '</h3><p>' + esc(c.name) + ' · ' + fmtDate(inv.date) + '</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += paperInvoice(inv, c, true);
    h += '<div class="btn-row" style="margin-top:14px">' +
      '<button class="btn" type="button" data-act="print-invoice" data-id="' + inv.id + '">طباعة / PDF</button>' +
      '<button class="btn ghost sm" type="button" data-act="edit-invoice" data-id="' + inv.id + '">تعديل</button>' +
      '<button class="btn soft sm" type="button" data-act="toggle-paid" data-id="' + inv.id + '">' + (st.key === 'paid' ? 'إرجاع غير مدفوعة' : 'تسجيل مدفوعة') + '</button>' +
      '<button class="btn danger sm" type="button" data-act="del-invoice" data-id="' + inv.id + '">حذف</button>' +
      '</div>';
    openModal(h);
  }

  function paperInvoice(inv, c, stamp) {
    var t = totals(inv);
    var st = statusOf(inv);
    var co = state.company;
    var h = '<div class="paper rel">';
    h += '<div class="p-top"><div class="p-co"><div class="p-logo">' + esc((co.name || 'ش').trim().charAt(0)) + '</div>' +
      '<div><b>' + esc(co.name) + '</b><span>' + esc(co.activity || '') + '</span><span>' + esc(co.address || '') + ' · ' + esc(co.phone || '') + '</span></div></div>' +
      '<div class="p-doc"><b>فاتورة ضريبية</b><span>' + esc(inv.number) + '</span><span>' + shortDate(inv.date) + '</span></div></div>';
    h += '<div class="p-grid"><div class="p-box"><i>فاتورة إلى</i><b>' + esc(c.name) + '</b>' +
      (c.contact ? '<div style="font-size:11px;color:#5b6b7c">' + esc(c.contact) + '</div>' : '') +
      (c.address ? '<div style="font-size:11px;color:#5b6b7c">' + esc(c.address) + '</div>' : '') +
      (c.taxId ? '<div style="font-size:11px;color:#5b6b7c">س.ت: ' + esc(c.taxId) + '</div>' : '') + '</div>' +
      '<div class="p-box"><i>بيانات السداد</i><b>تاريخ الاستحقاق: ' + shortDate(inv.dueDate) + '</b>' +
      '<div style="font-size:11px;color:#5b6b7c">س.ت المورد: ' + esc(co.taxId || '—') + '</div>' +
      '<div style="font-size:11px;color:#5b6b7c">الحالة: ' + st.label + '</div></div></div>';
    h += '<table><thead><tr><th style="width:52%">البند</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>';
    (inv.items || []).forEach(function (it) {
      h += '<tr><td>' + esc(it.desc) + '</td><td class="num">' + int(it.qty) + '</td><td class="num">' + money(it.price) + '</td><td class="num">' + money((Number(it.qty) || 0) * (Number(it.price) || 0)) + '</td></tr>';
    });
    h += '</tbody></table>';
    h += '<div class="p-sums">';
    h += '<div><span>الإجمالي قبل الضريبة</span><span>' + money(t.sub) + ' ' + cur() + '</span></div>';
    if (t.disc) h += '<div><span>خصم</span><span>- ' + money(t.disc) + ' ' + cur() + '</span></div>';
    h += '<div><span>ض.ق.م (' + int(inv.vatRate) + '%)</span><span>' + money(t.vat) + ' ' + cur() + '</span></div>';
    h += '<div class="big"><span>الإجمالي المستحق</span><span>' + money(t.total) + ' ' + cur() + '</span></div></div>';
    if (inv.note) h += '<div style="margin-top:10px;font-size:11px;color:#5b6b7c">ملاحظة: ' + esc(inv.note) + '</div>';
    h += '<div class="p-foot"><span>' + esc(co.name) + ' · ' + esc(co.email || '') + '</span><span>شكرًا لتعاملكم معنا</span></div>';
    if (stamp && st.key === 'paid') h += '<div class="p-stamp">مدفوعة</div>';
    h += '</div>';
    return h;
  }

  function invoiceForm(id, presetClient) {
    var inv = id ? state.invoices.filter(function (i) { return i.id === id; })[0] : null;
    if (!inv) {
      var n = state.invoices.length + 1;
      inv = {
        id: '', number: 'INV-' + new Date().getFullYear() + '-' + String(n).padStart(3, '0'),
        clientId: presetClient || (state.clients[0] && state.clients[0].id) || '',
        date: today(), dueDate: addDays(today(), 30),
        items: [{ desc: '', qty: 1, price: 0 }], vatRate: state.company.vatRate || 14, discount: 0, status: 'due', note: ''
      };
    }
    var h = '<div class="sheet-head"><div><h3>' + (id ? 'تعديل فاتورة' : 'فاتورة جديدة') + '</h3><p>' + esc(inv.number) + '</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="field"><label>العميل</label><select id="f_client">' + state.clients.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === inv.clientId ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('') + '</select></div>';
    h += '<div class="grid2"><div class="field"><label>تاريخ الفاتورة</label><input id="f_date" type="date" value="' + inv.date + '"></div>' +
      '<div class="field"><label>تاريخ الاستحقاق</label><input id="f_due" type="date" value="' + inv.dueDate + '"></div></div>';
    h += '<div class="items-head"><h4>بنود الفاتورة</h4><button class="btn soft sm" type="button" data-act="add-item">+ بند</button></div>';
    h += '<div id="itemsBox"></div>';
    h += '<div class="grid2"><div class="field"><label>نسبة الضريبة %</label><input id="f_vat" type="number" inputmode="decimal" min="0" step="1" value="' + (inv.vatRate || 0) + '"></div>' +
      '<div class="field"><label>خصم (' + cur() + ')</label><input id="f_disc" type="number" inputmode="decimal" min="0" step="1" value="' + (inv.discount || 0) + '"></div></div>';
    h += '<div class="field"><label>ملاحظة على الفاتورة</label><input id="f_note" value="' + esc(inv.note || '') + '" placeholder="اختياري"></div>';
    h += '<div class="totals" id="formTotals"></div>';
    h += '<button class="btn block" type="button" style="margin-top:12px" data-act="save-invoice" data-id="' + (id || '') + '">حفظ الفاتورة</button>';
    openModal(h, {
      after: function () {
        renderItems(inv.items);
        recalcForm();
      }
    });
  }

  function renderItems(items) {
    var box = document.getElementById('itemsBox');
    if (!box) return;
    box.innerHTML = items.map(function (it, i) {
      return '<div class="line-item" data-i="' + i + '">' +
        '<input class="li-desc" placeholder="وصف البند" value="' + esc(it.desc) + '">' +
        '<input class="li-qty" type="number" inputmode="decimal" min="0" step="1" placeholder="كمية" value="' + (it.qty || 1) + '">' +
        '<input class="li-price" type="number" inputmode="decimal" min="0" step="1" placeholder="السعر" value="' + (it.price || 0) + '">' +
        '<button class="del" type="button" data-act="del-item" data-i="' + i + '">×</button></div>';
    }).join('');
  }
  function readItems() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('#itemsBox .line-item'), function (row) {
      out.push({
        desc: row.querySelector('.li-desc').value,
        qty: Number(row.querySelector('.li-qty').value) || 0,
        price: Number(row.querySelector('.li-price').value) || 0
      });
    });
    return out;
  }
  function recalcForm() {
    var box = document.getElementById('formTotals');
    if (!box) return;
    var items = readItems();
    var vat = Number((document.getElementById('f_vat') || {}).value) || 0;
    var disc = Number((document.getElementById('f_disc') || {}).value) || 0;
    var t = totals({ items: items, vatRate: vat, discount: disc });
    box.innerHTML =
      '<div><span>الإجمالي قبل الضريبة</span><span>' + money(t.sub) + ' ' + cur() + '</span></div>' +
      (disc ? '<div><span>خصم</span><span>- ' + money(disc) + ' ' + cur() + '</span></div>' : '') +
      '<div><span>ض.ق.م (' + int(vat) + '%)</span><span>' + money(t.vat) + ' ' + cur() + '</span></div>' +
      '<div class="grand"><span>الإجمالي</span><span>' + money(t.total) + ' ' + cur() + '</span></div>';
  }

  /* ---------- العقود ---------- */
  function contractRow(k) {
    var c = clientById(k.clientId);
    var map = { active: ['ساري', 'ok'], ended: ['منتهي', 'mut'], draft: ['مسودة', 'warn'] };
    var st = map[k.status] || map.draft;
    return '<button class="item" type="button" data-act="open-contract" data-id="' + k.id + '">' +
      '<div class="av alt">' + '<svg viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M7 3h7l4 4v14H7V3Z"/></svg></div>' +
      '<div class="item-body"><div class="item-title">' + esc(k.title) + '</div>' +
      '<div class="item-sub">' + esc(c ? c.name : '—') + ' · ' + shortDate(k.start) + ' ← ' + shortDate(k.end) + '</div></div>' +
      '<div class="item-end"><div class="amt">' + money(k.value) + ' <small>' + cur() + '</small></div>' +
      '<span class="pill ' + st[1] + '">' + st[0] + '</span></div></button>';
  }

  function viewContracts() {
    var f = state.ui.contractFilter || 'all';
    var all = state.contracts.slice().sort(function (a, b) { return a.start < b.start ? 1 : -1; });
    var list = all.filter(function (k) { return f === 'all' ? true : k.status === f; });
    var activeVal = sum(all.filter(function (k) { return k.status === 'active'; }), function (k) { return k.value; });
    var h = '<div class="card" style="padding:14px;margin-bottom:12px"><div class="row-between">' +
      '<div><div class="tiny muted">قيمة العقود السارية</div><div style="font-size:21px;font-weight:700">' + money(activeVal) + ' <small style="font-size:12px;color:var(--muted)">' + cur() + '</small></div></div>' +
      '<button class="btn sm" type="button" data-act="new-contract">+ عقد</button></div>' +
      '<div class="stripe" style="margin-top:11px"></div></div>';
    var chips = [['all', 'الكل'], ['active', 'سارية'], ['draft', 'مسودات'], ['ended', 'منتهية']];
    h += '<div class="chips">' + chips.map(function (c) {
      return '<button class="chip ' + (f === c[0] ? 'is-on' : '') + '" type="button" data-act="filter-con" data-f="' + c[0] + '">' + c[1] + '</button>';
    }).join('') + '</div>';
    h += '<div class="section-head"><h2>العقود</h2><span class="count">' + list.length + '</span></div>';
    h += list.length ? '<div class="list two">' + list.map(contractRow).join('') + '</div>'
      : '<div class="card" style="padding:26px;text-align:center"><div class="muted">لا توجد عقود في هذا الفلتر.</div></div>';
    return h;
  }

  function contractSheet(id) {
    var k = state.contracts.filter(function (x) { return x.id === id; })[0];
    if (!k) return;
    var c = clientById(k.clientId) || { name: '—' };
    var h = '<div class="sheet-head"><div><h3>' + esc(k.title) + '</h3><p>' + esc(k.number) + ' · ' + esc(c.name) + '</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += paperContract(k, c);
    h += '<div class="btn-row" style="margin-top:14px">' +
      '<button class="btn" type="button" data-act="print-contract" data-id="' + k.id + '">طباعة / PDF</button>' +
      '<button class="btn ghost sm" type="button" data-act="edit-contract" data-id="' + k.id + '">تعديل</button>' +
      '<button class="btn danger sm" type="button" data-act="del-contract" data-id="' + k.id + '">حذف</button></div>';
    openModal(h);
  }

  function paperContract(k, c) {
    var co = state.company;
    var body = (k.body || '').replace(/\{\{company\}\}/g, co.name || '')
      .replace(/\{\{tax\}\}/g, co.taxId || '')
      .replace(/\{\{caddress\}\}/g, co.address || '')
      .replace(/\{\{client\}\}/g, c.name || '')
      .replace(/\{\{clienttax\}\}/g, c.taxId || '')
      .replace(/\{\{address\}\}/g, c.address || '')
      .replace(/\{\{subject\}\}/g, k.title || '')
      .replace(/\{\{start\}\}/g, fmtDate(k.start))
      .replace(/\{\{end\}\}/g, fmtDate(k.end))
      .replace(/\{\{value\}\}/g, money(k.value))
      .replace(/\{\{cur\}\}/g, cur())
      .replace(/\{\{city\}\}/g, co.city || 'القاهرة');
    var h = '<div class="paper">';
    h += '<div class="p-top"><div class="p-co"><div class="p-logo">' + esc((co.name || 'ش').trim().charAt(0)) + '</div>' +
      '<div><b>' + esc(co.name) + '</b><span>' + esc(co.activity || '') + '</span></div></div>' +
      '<div class="p-doc"><b>عقد</b><span>' + esc(k.number) + '</span><span>' + shortDate(k.start) + '</span></div></div>';
    h += '<h4 class="c-title" style="margin-top:12px;font-size:14px">' + esc(k.title) + '</h4>';
    h += '<div class="c-body">' + esc(body) + '</div>';
    h += '<div class="c-sign"><div>الطرف الأول — ' + esc(co.name) + '</div><div>الطرف الثاني — ' + esc(c.name) + '</div></div>';
    h += '<div class="p-foot"><span>' + esc(k.number) + ' · قيمة العقد ' + money(k.value) + ' ' + cur() + '</span><span>' + esc(co.email || '') + '</span></div>';
    h += '</div>';
    return h;
  }

  function contractForm(id, presetClient) {
    var k = id ? state.contracts.filter(function (x) { return x.id === id; })[0] : null;
    if (!k) {
      k = {
        id: '', number: 'CON-' + new Date().getFullYear() + '-' + String(state.contracts.length + 1).padStart(3, '0'),
        clientId: presetClient || (state.clients[0] && state.clients[0].id) || '', title: '',
        start: today(), end: addDays(today(), 365), value: 0, status: 'draft', body: defaultContractBody()
      };
    }
    var h = '<div class="sheet-head"><div><h3>' + (id ? 'تعديل عقد' : 'عقد جديد') + '</h3><p>' + esc(k.number) + '</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="field"><label>العميل</label><select id="k_client">' + state.clients.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === k.clientId ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('') + '</select></div>';
    h += '<div class="field"><label>عنوان العقد</label><input id="k_title" value="' + esc(k.title) + '" placeholder="عقد توريد سنوي"></div>';
    h += '<div class="grid2"><div class="field"><label>من تاريخ</label><input id="k_start" type="date" value="' + k.start + '"></div>' +
      '<div class="field"><label>إلى تاريخ</label><input id="k_end" type="date" value="' + k.end + '"></div></div>';
    h += '<div class="grid2"><div class="field"><label>قيمة العقد (' + cur() + ')</label><input id="k_value" type="number" inputmode="decimal" min="0" step="1000" value="' + (k.value || 0) + '"></div>' +
      '<div class="field"><label>الحالة</label><select id="k_status">' +
      '<option value="draft"' + (k.status === 'draft' ? ' selected' : '') + '>مسودة</option>' +
      '<option value="active"' + (k.status === 'active' ? ' selected' : '') + '>ساري</option>' +
      '<option value="ended"' + (k.status === 'ended' ? ' selected' : '') + '>منتهي</option></select></div></div>';
    h += '<div class="field"><label>نص العقد</label><textarea id="k_body" style="min-height:200px;font-size:12.5px;line-height:1.8">' + esc(k.body || '') + '</textarea>' +
      '<div class="hint">المتغيرات بتتعبأ لوحدها: {{client}} {{company}} {{value}} {{start}} {{end}}</div></div>';
    h += '<button class="btn block" type="button" data-act="save-contract" data-id="' + (id || '') + '">حفظ العقد</button>';
    openModal(h);
  }

  function defaultContractBody() {
    return ['أُبرم هذا العقد بين:',
      'الطرف الأول: {{company}} — س.ت {{tax}} — {{caddress}}',
      'الطرف الثاني: {{client}} — س.ت {{clienttax}} — {{address}}',
      '',
      'المادة (1) — موضوع العقد',
      '{{subject}}',
      '',
      'المادة (2) — المدة',
      'من {{start}} إلى {{end}}، ويجوز تجديده باتفاق مكتوب قبل الانتهاء بـ 30 يومًا.',
      '',
      'المادة (3) — القيمة',
      'قيمة العقد {{value}} {{cur}} تُسدد على دفعات حسب الفواتير الشهرية، وتُضاف ضريبة القيمة المضافة المقررة.',
      '',
      'المادة (4) — السرية',
      'يلتزم الطرفان بالحفاظ على سرية البيانات والمعلومات التي يطلع عليها أي منهما بسبب تنفيذ العقد.',
      '',
      'المادة (5) — إنهاء العقد',
      'يجوز لأي طرف إنهاء العقد بإخطار كتابي قبل 30 يومًا، مع سداد المستحقات حتى تاريخ الإنهاء.',
      '',
      'المادة (6) — تسوية المنازعات',
      'تختص محاكم {{city}} بأي نزاع ينشأ عن تنفيذ هذا العقد.'].join('\n');
  }

  /* ---------- الإعدادات ---------- */
  function settingsSheet() {
    var co = state.company;
    var h = '<div class="sheet-head"><div><h3>إعدادات الشركة</h3><p>البيانات دي بتظهر على الفواتير والعقود</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="field"><label>اسم الشركة</label><input id="s_name" value="' + esc(co.name) + '"></div>';
    h += '<div class="field"><label>النشاط</label><input id="s_activity" value="' + esc(co.activity) + '"></div>';
    h += '<div class="grid2"><div class="field"><label>السجل الضريبي</label><input id="s_tax" value="' + esc(co.taxId) + '"></div>' +
      '<div class="field"><label>نسبة الضريبة %</label><input id="s_vat" type="number" min="0" step="1" value="' + (co.vatRate || 0) + '"></div></div>';
    h += '<div class="field"><label>العنوان</label><input id="s_address" value="' + esc(co.address) + '"></div>';
    h += '<div class="grid2"><div class="field"><label>المدينة</label><input id="s_city" value="' + esc(co.city) + '"></div>' +
      '<div class="field"><label>الموبايل</label><input id="s_phone" value="' + esc(co.phone) + '"></div></div>';
    h += '<div class="field"><label>إيميل الشركة</label><input id="s_email" value="' + esc(co.email) + '"></div>';
    h += '<div class="field"><label>الشكل والألوان</label><div class="chips" style="padding-top:2px">' +
      [['navy', 'نيلي'], ['emerald', 'زمردي'], ['violet', 'بنفسجي']].map(function (t) {
        return '<button class="chip ' + (co.theme === t[0] ? 'is-on' : '') + '" type="button" data-act="theme" data-t="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div></div>';
    h += '<button class="btn block" type="button" data-act="save-settings" style="margin-top:6px">حفظ الإعدادات</button>';
    h += '<button class="btn ghost block" type="button" data-act="reset-data" style="margin-top:8px">إرجاع البيانات التجريبية</button>';
    h += '<p class="hint center" style="margin-top:12px">النسخة دي تجريبية — البيانات محفوظة على المتصفح بس.</p>';
    openModal(h);
  }

  /* ---------- الطباعة ---------- */
  function printPaper(html) {
    document.getElementById('printRoot').innerHTML = html;
    setTimeout(function () { window.print(); }, 60);
  }

  /* ---------- الأحداث ---------- */
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }

  document.addEventListener('click', function (e) {
    var tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) { go(tabBtn.getAttribute('data-tab')); return; }
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    var i;

    switch (act) {
      case 'close': closeModal(); break;
      case 'go-clients': go('clients'); break;
      case 'go-invoices': go('invoices'); break;
      case 'open-settings': settingsSheet(); break;

      case 'open-client': clientSheet(id); break;
      case 'new-client': clientForm(null); break;
      case 'edit-client': closeModal(); clientForm(id); break;
      case 'save-client': {
        var name = val('f_name');
        if (!name) { toast('اكتب اسم العميل الأول'); return; }
        var obj = {
          name: name, contact: val('f_contact'), phone: val('f_phone'), email: val('f_email'),
          taxId: val('f_tax'), address: val('f_address'), note: val('f_note')
        };
        if (id) { var c0 = clientById(id); Object.keys(obj).forEach(function (k) { c0[k] = obj[k]; }); toast('تم تعديل العميل'); }
        else { obj.id = uid('c'); state.clients.unshift(obj); toast('تم إضافة العميل'); }
        save(); closeModal(); render(); break;
      }
      case 'del-client': {
        if (!confirm('حذف العميل؟')) return;
        state.clients = state.clients.filter(function (c) { return c.id !== id; });
        state.invoices = state.invoices.filter(function (x) { return x.clientId !== id; });
        state.contracts = state.contracts.filter(function (x) { return x.clientId !== id; });
        save(); closeModal(); render(); toast('تم حذف العميل وفواتيره وعقوده'); break;
      }

      case 'filter-inv': state.ui.invoiceFilter = el.getAttribute('data-f'); save(); render(); break;
      case 'filter-con': state.ui.contractFilter = el.getAttribute('data-f'); save(); render(); break;

      case 'open-invoice': invoiceSheet(id); break;
      case 'new-invoice': invoiceForm(null, null); break;
      case 'new-invoice-for': closeModal(); invoiceForm(null, id); break;
      case 'edit-invoice': closeModal(); invoiceForm(id); break;
      case 'add-item': {
        var items = readItems(); items.push({ desc: '', qty: 1, price: 0 }); renderItems(items); recalcForm(); break;
      }
      case 'del-item': {
        var it = readItems(); it.splice(Number(el.getAttribute('data-i')), 1);
        if (!it.length) it = [{ desc: '', qty: 1, price: 0 }];
        renderItems(it); recalcForm(); break;
      }
      case 'save-invoice': {
        var items2 = readItems().filter(function (x) { return x.desc || x.price; });
        if (!items2.length) { toast('ضيف بند واحد على الأقل'); return; }
        var data = {
          clientId: val('f_client'), date: val('f_date'), dueDate: val('f_due'),
          items: items2, vatRate: Number(val('f_vat')) || 0, discount: Number(val('f_disc')) || 0,
          note: val('f_note')
        };
        if (id) {
          var inv0 = state.invoices.filter(function (x) { return x.id === id; })[0];
          Object.keys(data).forEach(function (k) { inv0[k] = data[k]; });
          toast('تم تعديل الفاتورة');
        } else {
          data.id = uid('i');
          data.number = 'INV-' + new Date().getFullYear() + '-' + String(state.invoices.length + 1).padStart(3, '0');
          data.status = 'due';
          state.invoices.unshift(data);
          toast('تم إنشاء الفاتورة ' + data.number);
        }
        save(); closeModal(); render(); break;
      }
      case 'toggle-paid': {
        var inv1 = state.invoices.filter(function (x) { return x.id === id; })[0];
        if (!inv1) return;
        inv1.status = inv1.status === 'paid' ? 'due' : 'paid';
        save(); closeModal(); render(); toast(inv1.status === 'paid' ? 'تم تسجيل الفاتورة مدفوعة' : 'رجعت الفاتورة غير مدفوعة'); break;
      }
      case 'del-invoice': {
        if (!confirm('حذف الفاتورة؟')) return;
        state.invoices = state.invoices.filter(function (x) { return x.id !== id; });
        save(); closeModal(); render(); toast('تم حذف الفاتورة'); break;
      }
      case 'print-invoice': {
        var inv2 = state.invoices.filter(function (x) { return x.id === id; })[0];
        if (!inv2) return;
        printPaper(paperInvoice(inv2, clientById(inv2.clientId) || { name: '—' }, false));
        break;
      }

      case 'open-contract': contractSheet(id); break;
      case 'new-contract': contractForm(null, null); break;
      case 'new-contract-for': closeModal(); contractForm(null, id); break;
      case 'edit-contract': closeModal(); contractForm(id); break;
      case 'save-contract': {
        var title = val('k_title');
        if (!title) { toast('اكتب عنوان العقد'); return; }
        var kd = {
          clientId: val('k_client'), title: title, start: val('k_start'), end: val('k_end'),
          value: Number(val('k_value')) || 0, status: val('k_status'), body: (document.getElementById('k_body') || {}).value || ''
        };
        if (id) {
          var k0 = state.contracts.filter(function (x) { return x.id === id; })[0];
          Object.keys(kd).forEach(function (k) { k0[k] = kd[k]; });
          toast('تم تعديل العقد');
        } else {
          kd.id = uid('k');
          kd.number = 'CON-' + new Date().getFullYear() + '-' + String(state.contracts.length + 1).padStart(3, '0');
          state.contracts.unshift(kd);
          toast('تم إنشاء العقد');
        }
        save(); closeModal(); render(); break;
      }
      case 'del-contract': {
        if (!confirm('حذف العقد؟')) return;
        state.contracts = state.contracts.filter(function (x) { return x.id !== id; });
        save(); closeModal(); render(); toast('تم حذف العقد'); break;
      }
      case 'print-contract': {
        var k2 = state.contracts.filter(function (x) { return x.id === id; })[0];
        if (!k2) return;
        printPaper(paperContract(k2, clientById(k2.clientId) || { name: '—' }));
        break;
      }

      case 'save-settings': {
        var co = state.company;
        co.name = val('s_name') || co.name;
        co.activity = val('s_activity');
        co.taxId = val('s_tax');
        co.vatRate = Number(val('s_vat')) || 0;
        co.address = val('s_address');
        co.city = val('s_city');
        co.phone = val('s_phone');
        co.email = val('s_email');
        save(); closeModal(); render(); toast('تم حفظ إعدادات الشركة'); break;
      }
      case 'theme': {
        state.company.theme = el.getAttribute('data-t');
        save(); applyTheme(); settingsSheet(); break;
      }
      case 'reset-data': {
        if (!confirm('إرجاع كل البيانات التجريبية من الأول؟')) return;
        var theme = state.company.theme;
        state = seed(); state.company.theme = theme;
        save(); closeModal(); render(); toast('رجعت البيانات التجريبية'); break;
      }
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'clientSearch') {
      state.ui.clientQuery = e.target.value;
      var v = document.getElementById('view');
      v.innerHTML = viewClients();
      var inp = document.getElementById('clientSearch');
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
      return;
    }
    if (e.target.closest('#itemsBox') || e.target.id === 'f_vat' || e.target.id === 'f_disc') recalcForm();
  });

  /* ---------- التشغيل ---------- */
  load();
  if (!state.ui.tab) state.ui.tab = 'dash';
  render();
})();
