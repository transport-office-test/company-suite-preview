/* ===== نظام الشركة — العملاء والفواتير والعقود ===== */
(function () {
  'use strict';

  var KEY = 'instinct_company_suite_v2';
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
      { id: 'c1', name: 'السويدي إيجيتك', contact: 'م. إبراهيم عبد المنعم', phone: '01001234567', email: 'ibrahim.badawy@elsewedy.com', taxId: '412-889-330', address: 'المنطقة الصناعية، العاشر من رمضان', note: 'صاحب أنظمة خطوط السير وطلبات النقل' },
      { id: 'c2', name: 'مكتب الثعلب', contact: 'أ. سيد رجب', phone: '01122334455', email: 'office@foxfleet.eg', taxId: '335-120-887', address: 'مدينة نصر، القاهرة', note: 'أسطول عربيات ومكتب إداري' },
      { id: 'c3', name: 'السويدي للأسلاك و BEAD WIRE', contact: 'أ. هبة منصور', phone: '01233445566', email: 'heba@elsewedy-wire.com', taxId: '778-455-012', address: 'السويس، المنطقة الصناعية', note: '' }
    ];

    var projects = [
      { id: 'p1', name: 'خطوط السير', url: 'https://elsewedy-lines.onrender.com', status: 'live', clientId: 'c1', icon: 'bus', color: '#2dd4bf', started: '2026-11-27', desc: 'موقع تسجيل الموظفين على خطوط السير: 74 خط و1080 موظف، بصلاحيات أدمن ومشرف ولوحة متابعة.' },
      { id: 'p2', name: 'طلبات النقل', url: 'https://transport-system-pgpi.onrender.com', status: 'live', clientId: 'c1', icon: 'car', color: '#60a5fa', started: '2026-11-25', desc: 'نظام طلبات النقل بين المكاتب: طلب، موافقة، جدولة، وإشعارات داخل الموقع.' },
      { id: 'p3', name: 'أسطول مكتب الثعلب', url: 'https://fleet-system-o5f4.onrender.com', status: 'live', clientId: 'c2', icon: 'truck', color: '#f5b84a', started: '2026-12-03', desc: 'إدارة الأسطول: العربيات والسواقين والرخص والمستندات، بلوجو الثعلب ولوحة مؤشرات.' },
      { id: 'p4', name: 'الأسلاك و BEAD WIRE', url: 'https://cables-bead-wire-lines.onrender.com', status: 'paused', clientId: 'c3', icon: 'cable', color: '#a78bfa', started: '2026-12-05', desc: 'خطوط السير بكود الموظف ومكان العمل لمصنع الأسلاك و BEAD WIRE. متوقف من ٦ ديسمبر والبيانات محفوظة.' },
      { id: 'p5', name: 'سجل خروج العربيات', url: 'https://cars-shift-log.onrender.com', status: 'trial', clientId: 'c1', icon: 'clock', color: '#f87171', started: '2026-12-05', desc: 'تجربة: تسجيل خروج كل عربية في الوردية بضغطة، مع لوحة مدير وتصدير Excel وطباعة A4.' }
    ];

    function inv(num, projectId, date, due, items, status, note) {
      var p = projects.filter(function (x) { return x.id === projectId; })[0] || {};
      return {
        id: 'i' + num, number: 'INV-' + y + '-' + String(num).padStart(3, '0'),
        projectId: projectId, clientId: p.clientId, date: date, dueDate: due,
        items: items, vatRate: 14, discount: 0, status: status, note: note || ''
      };
    }
    var invoices = [
      inv(1, 'p2', y + '-11-25', y + '-12-25', [{ desc: 'تطوير نظام طلبات النقل — المرحلة الأولى', qty: 1, price: 45000 }], 'paid'),
      inv(2, 'p2', y + '-12-05', y + (y + 1).toString().slice(2) + '-01-05', [{ desc: 'إضافات: إشعارات داخل الموقع + تصدير Excel', qty: 1, price: 12000 }], 'due'),
      inv(3, 'p1', y + '-11-27', y + '-12-27', [{ desc: 'تسليم موقع خطوط السير — 74 خط و1080 موظف', qty: 1, price: 60000 }], 'paid'),
      inv(4, 'p1', y + '-12-08', y + (y + 1).toString().slice(2) + '-01-08', [{ desc: 'تطوير لوحة المشرفين + مشهد 3D للعربية', qty: 1, price: 18000 }], 'due'),
      inv(5, 'p3', y + '-12-03', y + (y + 1).toString().slice(2) + '-01-03', [{ desc: 'تسليم نظام الأسطول — 54 عربية', qty: 1, price: 55000 }], 'due'),
      inv(6, 'p3', y + '-12-10', y + (y + 1).toString().slice(2) + '-01-10', [{ desc: 'إضافة رفع مستندات العربيات (6 مستندات لكل عربية)', qty: 1, price: 9000 }], 'due'),
      inv(7, 'p4', y + '-12-05', y + (y + 1).toString().slice(2) + '-01-05', [{ desc: 'موقع خطوط الأسلاك و BEAD WIRE — تسليم أول', qty: 1, price: 30000 }], 'overdue', 'متأخرة — الموقع متوقف مؤقتًا بطلب العميل' ),
      inv(8, 'p5', y + '-12-05', y + '-12-19', [{ desc: 'تجربة سجل خروج العربيات — إعداد واختبار', qty: 1, price: 8000 }], 'paid'),
      inv(9, 'p1', y + '-12-11', y + (y + 1).toString().slice(2) + '-01-11', [{ desc: 'دعم فني وصيانة شهرية', qty: 1, price: 7000 }], 'due'),
      inv(10, 'p3', y + '-12-11', y + (y + 1).toString().slice(2) + '-01-11', [{ desc: 'دعم فني وصيانة شهرية', qty: 1, price: 6000 }], 'due')
    ];

    function contractBody() {
      return ['أُبرم هذا العقد في {{date}} بين:',
        'الطرف الأول: {{company}} — س.ت {{tax}} — {{caddress}}',
        'الطرف الثاني: {{client}} — س.ت {{clienttax}} — {{address}}',
        '',
        'المادة (1) — نطاق العمل',
        '{{scope}}',
        '',
        'المادة (2) — مدة التنفيذ',
        'يبدأ العمل من {{start}} وينتهي في {{end}}، ويجوز تجديده بموافقة كتابية قبل انتهائه بـ 30 يومًا.',
        '',
        'المادة (3) — القيمة والدفعات',
        'قيمة العقد {{value}} {{cur}} تُسدد على الدفعات المتفق عليها في جدول الدفعات المرفق، وتُضاف ضريبة القيمة المضافة المقررة قانونًا.',
        '',
        'المادة (4) — التزامات الطرف الأول',
        'تقديم العمل بالمستوى المتفق عليه، والالتزام بمواعيد التسليم، وإبلاغ الطرف الثاني بأي تأخير محتمل قبل حدوثه.',
        '',
        'المادة (5) — التزامات الطرف الثاني',
        'سداد الدفعات في مواعيدها، وتسهيل وصول فريق الطرف الأول للبيانات والأنظمة، وتحديد مسؤول واحد للتواصل.',
        '',
        'المادة (6) — الملكية والسرية',
        'يلتزم الطرفان بالحفاظ على سرية البيانات، وتؤول ملكية الكود والملفات للطرف الثاني بعد سداد كامل قيمة العقد.',
        '',
        'المادة (7) — إنهاء العقد',
        'يجوز لأي من الطرفين إنهاء العقد بإخطار كتابي قبل 30 يومًا، مع سداد المستحقات حتى تاريخ الإنهاء.',
        '',
        'المادة (8) — تسوية المنازعات',
        'تختص محاكم {{city}} بأي نزاع ينشأ عن تفسير أو تنفيذ هذا العقد.'].join('\n');
    }

    var contracts = [
      {
        id: 'k1', number: 'CON-' + y + '-001', projectId: 'p1', clientId: 'c1', title: 'عقد تشغيل وصيانة نظام خطوط السير',
        start: y + '-11-27', end: (y + 1) + '-11-26', value: 480000, status: 'active',
        scope: 'تشغيل وصيانة موقع تسجيل الموظفين على خطوط السير، تحديث الخطوط والمحطات، دعم المشرفين، ونسخ احتياطي يومي للبيانات.',
        payments: [
          { label: 'دفعة التعاقد', amount: 120000, due: y + '-11-27', paid: true },
          { label: 'دفعة الربع الأول', amount: 120000, due: y + '-12-27', paid: false },
          { label: 'دفعة الربع الثاني', amount: 120000, due: (y + 1) + '-03-27', paid: false },
          { label: 'دفعة الربع الثالث', amount: 120000, due: (y + 1) + '-06-27', paid: false }
        ], body: contractBody()
      },
      {
        id: 'k2', number: 'CON-' + y + '-002', projectId: 'p3', clientId: 'c2', title: 'عقد تطوير وإدارة نظام الأسطول',
        start: y + '-12-03', end: (y + 1) + '-12-02', value: 240000, status: 'active',
        scope: 'تطوير نظام أسطول مكتب الثعلب (54 عربية)، إدارة السواقين والرخص والمستندات، صيانة وتحديثات شهرية.',
        payments: [
          { label: 'دفعة التسليم', amount: 60000, due: y + '-12-03', paid: false },
          { label: 'دفعة يناير', amount: 60000, due: (y + 1) + '-01-03', paid: false },
          { label: 'دفعة فبراير', amount: 60000, due: (y + 1) + '-02-03', paid: false },
          { label: 'دفعة مارس', amount: 60000, due: (y + 1) + '-03-03', paid: false }
        ], body: contractBody()
      },
      {
        id: 'k3', number: 'CON-' + y + '-003', projectId: 'p2', clientId: 'c1', title: 'عقد نظام طلبات النقل بين المكاتب',
        start: y + '-11-25', end: (y + 1) + '-05-24', value: 150000, status: 'active',
        scope: 'تطوير وتشغيل نظام طلبات النقل بين المكاتب: إنشاء الطلب، الموافقات، الجدولة، والإشعارات داخل الموقع.',
        payments: [
          { label: 'دفعة أولى', amount: 75000, due: y + '-11-25', paid: true },
          { label: 'دفعة التسليم النهائي', amount: 75000, due: (y + 1) + '-01-25', paid: false }
        ], body: contractBody()
      },
      {
        id: 'k4', number: 'CON-' + y + '-004', projectId: 'p4', clientId: 'c3', title: 'عقد موقع خطوط الأسلاك و BEAD WIRE',
        start: y + '-12-05', end: (y + 1) + '-06-04', value: 180000, status: 'active',
        scope: 'موقع تسجيل خطوط السير بكود الموظف ومكان العمل لمصنع الأسلاك و BEAD WIRE، مع لوحة تقارير للمشرفين.',
        payments: [
          { label: 'دفعة أولى', amount: 60000, due: y + '-12-05', paid: false },
          { label: 'دفعة التشغيل', amount: 60000, due: (y + 1) + '-02-05', paid: false },
          { label: 'دفعة التسليم النهائي', amount: 60000, due: (y + 1) + '-04-05', paid: false }
        ], body: contractBody()
      },
      {
        id: 'k5', number: 'CON-' + y + '-005', projectId: 'p5', clientId: 'c1', title: 'تجربة سجل خروج العربيات في الوردية',
        start: y + '-12-05', end: y + '-12-19', value: 24000, status: 'draft',
        scope: 'نسخة تجريبية لتسجيل خروج كل عربية في الوردية بضغطة، مع لوحة مدير وتصدير Excel وطباعة A4.',
        payments: [
          { label: 'دفعة التجربة', amount: 8000, due: y + '-12-05', paid: true },
          { label: 'دفعة التشغيل الرسمي', amount: 16000, due: y + '-12-19', paid: false }
        ], body: contractBody()
      }
    ];

    return {
      company: {
        name: 'مسار', activity: 'نقل وحركة وأنظمة', taxId: '000-000-000',
        address: 'القاهرة، مصر', city: 'القاهرة', phone: '0100 000 0000', email: 'info@masaar.eg',
        vatRate: 14, currency: 'ج.م', theme: 'navy'
      },
      projects: projects, clients: clients, invoices: invoices, contracts: contracts,
      ui: { tab: 'office', clientQuery: '', invoiceFilter: 'all', contractFilter: 'all' }
    };
  }

  /* ---------- التخزين ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        state = JSON.parse(raw);
        if (!state.ui) state.ui = { tab: 'office' };
        if (!state.projects) throw new Error('old data');
        var okTabs = ['office', 'projects', 'team', 'invoices', 'contracts', 'clients'];
        if (okTabs.indexOf(state.ui.tab) < 0) state.ui.tab = 'office';
        return;
      }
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
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Enter' && document.getElementById('chatInput') && document.activeElement === document.getElementById('chatInput')) {
      var b = document.querySelector('[data-act="chat-send"]');
      if (b) b.click();
    }
  });

  /* ---------- رسوم SVG ---------- */
  function barChart(points, w, h) {
    var pad = { t: 14, r: 4, b: 20, l: 4 };
    var max = Math.max.apply(null, points.map(function (p) { return p.value; }).concat([1]));
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var slot = iw / points.length, bw = Math.min(30, slot * 0.52);
    var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" role="img" aria-label="إيرادات آخر 6 أشهر">';

    for (var g = 0; g <= 3; g++) {
      var y = pad.t + (ih / 3) * g;
      s += '<line x1="' + pad.l + '" y1="' + y + '" x2="' + (w - pad.r) + '" y2="' + y + '" stroke="rgba(255,255,255,.07)" stroke-width="1"/>';
    }
    points.forEach(function (p, i) {
      var bh = max ? Math.max(3, (p.value / max) * ih) : 3;
      var x = pad.l + slot * i + (slot - bw) / 2;
      var yy = pad.t + ih - bh;
      s += '<rect x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="' + (bw / 2.4).toFixed(1) + '" fill="var(--accent)" opacity=".9"/>';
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
    if (window.Office3D) { try { window.Office3D.unmount(); } catch (e) {} }
    var v = document.getElementById('view');
    if (state.ui.tab === 'office') { v.innerHTML = viewOffice(); setTimeout(mountOffice, 30); }
    else if (state.ui.tab === 'projects') v.innerHTML = viewProjects();
    else if (state.ui.tab === 'team') v.innerHTML = viewTeam();
    else if (state.ui.tab === 'clients') v.innerHTML = viewClients();
    else if (state.ui.tab === 'invoices') v.innerHTML = viewInvoices();
    else if (state.ui.tab === 'contracts') v.innerHTML = viewContracts();
    else v.innerHTML = viewProjects();
  }

  /* ---------- المكتب 3D ---------- */
  function viewOffice() {
    var h = '<div class="hero"><h1>مكتب مسار</h1>' +
      '<p>اسحب لتدوير الغرفة، ودوس على أي موظف تفتح معاه شات يجاوبك من بيانات النظام.</p>' +
      '<div class="stripe"></div></div>';
    h += '<div class="office-wrap" style="margin-top:14px"><div id="officeCanvas" class="office-canvas"></div>' +
      '<div class="office-hint">اسحب ← → لتدوير الغرفة · دوس على الموظف</div></div>';
    h += '<div class="section-head"><h2>فريق مسار</h2><span class="count">' + TEAM.length + '</span></div>';
    h += '<div class="list">' + TEAM.map(function (t) {
      return '<button class="item" type="button" data-act="open-chat" data-id="' + t.id + '">' +
        '<div class="av" style="background:linear-gradient(135deg,' + t.color + ',color-mix(in srgb,' + t.color + ' 45%, #000))">' + esc(t.name.charAt(0)) + '</div>' +
        '<div class="item-body"><div class="item-title">' + esc(t.name) + ' — ' + esc(t.role) + '</div>' +
        '<div class="item-sub">' + esc(t.about) + '</div></div>' +
        '<div class="item-end"><span class="pill ok">اسأله</span></div></button>';
    }).join('') + '</div>';
    return h;
  }

  function mountOffice() {
    var box = document.getElementById('officeCanvas');
    if (!box) return;
    if (!window.Office3D) {
      box.innerHTML = '<div class="office-load">جاري تحميل المكتب…</div>';
      setTimeout(function () { if (document.getElementById('officeCanvas') === box) mountOffice(); }, 600);
      return;
    }
    box.innerHTML = '';
    try {
      window.Office3D.mount(box, TEAM, function (id) { openChat(id); });
    } catch (err) {
      box.innerHTML = '<div class="office-load">المكتب 3D مش متاح على المتصفح ده — استخدم قائمة الفريق تحت.</div>';
    }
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
    h += '<div class="hero"><h1>أهلاً بك في ' + esc(state.company.name) + '</h1>' +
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

  /* ---------- المشاريع ---------- */
  function projectById(id) { return state.projects.filter(function (p) { return p.id === id; })[0] || null; }
  function invoicesOfProject(id) { return state.invoices.filter(function (i) { return i.projectId === id; }); }
  function contractsOfProject(id) { return state.contracts.filter(function (k) { return k.projectId === id; }); }
  function projectsOfClient(id) { return state.projects.filter(function (p) { return p.clientId === id; }); }
  function projectAgreed(id) { return sum(contractsOfProject(id), function (k) { return Number(k.value) || 0; }); }
  function projectCollected(id) {
    return sum(invoicesOfProject(id).filter(function (i) { return statusOf(i).key === 'paid'; }), function (i) { return totals(i).total; });
  }
  function projectRemaining(id) { return Math.max(0, projectAgreed(id) - projectCollected(id)); }

  var P_STATUS = {
    live: { label: 'شغال', cls: 'ok' },
    paused: { label: 'متوقف', cls: 'mut' },
    trial: { label: 'تجريبي', cls: 'warn' }
  };

  function projectIcon(kind) {
    var p = {
      bus: '<path d="M5 4h14a1 1 0 0 1 1 1v9H4V5a1 1 0 0 1 1-1Z"/><path d="M4 9h16"/><circle cx="7.5" cy="17" r="1.6"/><circle cx="16.5" cy="17" r="1.6"/><path d="M6 14v1M18 14v1"/>',
      car: '<path d="M4 12l2-5h12l2 5v5H4z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/><path d="M6 12h12"/>',
      truck: '<path d="M3 7h9v9H3z"/><path d="M12 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/>',
      cable: '<path d="M3 8c3 0 3 8 6 8s3-8 6-8 3 8 6 8"/>',
      clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 1.8"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px">' + (p[kind] || p.car) + '</svg>';
  }

  function projectCard(p) {
    var c = clientById(p.clientId);
    var st = P_STATUS[p.status] || P_STATUS.trial;
    var agreed = projectAgreed(p.id), paid = projectCollected(p.id), rem = projectRemaining(p.id);
    var pct = agreed ? Math.min(100, Math.round((paid / agreed) * 100)) : 0;
    return '<button class="proj" type="button" data-act="open-project" data-id="' + p.id + '">' +
      '<div class="proj-top">' +
        '<div class="proj-ico" style="background:linear-gradient(135deg,' + p.color + ',color-mix(in srgb,' + p.color + ' 45%, #000))">' + projectIcon(p.icon) + '</div>' +
        '<div class="proj-head"><div class="proj-name">' + esc(p.name) + '</div>' +
        '<div class="proj-client">' + esc(c ? c.name : '—') + '</div></div>' +
        '<span class="pill ' + st.cls + '">' + st.label + '</span>' +
      '</div>' +
      '<div class="proj-desc">' + esc(p.desc) + '</div>' +
      '<div class="proj-bar"><i style="width:' + pct + '%;background:' + p.color + '"></i></div>' +
      '<div class="proj-foot">' +
        '<span><b>' + money(agreed) + '</b> ' + cur() + ' متفق عليه</span>' +
        '<span class="muted">محصّل ' + money(paid) + ' · متبقي ' + money(rem) + '</span>' +
      '</div></button>';
  }

  function viewProjects() {
    var list = state.projects;
    var agreed = sum(list, function (p) { return projectAgreed(p.id); });
    var paid = sum(list, function (p) { return projectCollected(p.id); });
    var live = list.filter(function (p) { return p.status === 'live'; }).length;
    var h = '<div class="hero"><h1>مشاريع مسار</h1>' +
      '<p>' + list.length + ' مشروع — ' + live + ' شغال دلوقتي. كل مشروع له عقده وفواتيره ومدفوعاته في مكان واحد.</p>' +
      '<div class="stripe"></div></div>';
    h += '<div class="kpis">' +
      kpi('المشاريع', String(list.length), 'مشروع', live + ' شغال · ' + (list.length - live) + ' غير شغال', '', 'is-accent') +
      kpi('المتفق عليه', money(agreed), cur(), 'من عقود المشاريع', '', '') +
      kpi('المحصّل', money(paid), cur(), int(agreed ? Math.round((paid / agreed) * 100) : 0) + '% من المتفق', '', '') +
      kpi('المتبقي', money(Math.max(0, agreed - paid)), cur(), 'لسه متحصّلش', '', '') +
      '</div>';
    var series = revenueByMonth(6);
    var paidN = state.invoices.filter(function (i) { return statusOf(i).key === 'paid'; }).length;
    var dueN = state.invoices.filter(function (i) { return statusOf(i).key === 'due'; }).length;
    var overN = state.invoices.filter(function (i) { return statusOf(i).key === 'overdue'; }).length;
    var parts = [
      { label: 'مدفوعة', value: paidN, color: 'var(--ok)' },
      { label: 'مستحقة', value: dueN, color: 'var(--warn)' },
      { label: 'متأخرة', value: overN, color: 'var(--bad)' }
    ];
    h += '<div class="split" style="margin-top:14px">';
    h += '<div class="card chart-card"><div class="chart-head"><div><h3>الإيرادات — آخر ٦ أشهر</h3>' +
      '<div class="sum">' + money(sum(series, function (x) { return x.value; })) + ' <small>' + cur() + '</small></div></div>' +
      '<span class="pill ok">' + state.contracts.filter(function (k) { return k.status === 'active'; }).length + ' عقد ساري</span></div>' +
      barChart(series, 320, 124) +
      '<div class="legend"><span><i style="background:var(--accent)"></i>إجمالي الفواتير الشهرية</span></div></div>';
    h += '<div class="card chart-card"><div class="chart-head"><div><h3>حالة الفواتير</h3>' +
      '<div class="sum">' + int(state.invoices.length) + ' <small>فاتورة</small></div></div></div>' +
      '<div class="donut-wrap">' + donut(parts, 104) +
      '<div class="gap" style="flex:1">' + parts.map(function (p) {
        return '<div class="row-between tiny"><span class="muted"><i style="display:inline-block;width:8px;height:8px;border-radius:3px;background:' + p.color + ';margin-inline-end:6px"></i>' + p.label + '</span><b>' + int(p.value) + '</b></div>';
      }).join('') + '</div></div></div>';
    h += '</div>';
    h += '<div class="section-head"><h2>كل المشاريع</h2><span class="count">' + list.length + '</span></div>';
    h += '<div class="list two proj-list">' + list.map(projectCard).join('') + '</div>';
    return h;
  }

  function projectSheet(id) {
    var p = projectById(id);
    if (!p) return;
    var c = clientById(p.clientId);
    var st = P_STATUS[p.status] || P_STATUS.trial;
    var invs = invoicesOfProject(id).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var cons = contractsOfProject(id);
    var agreed = projectAgreed(id), paid = projectCollected(id), rem = projectRemaining(id);
    var h = '<div class="sheet-head"><div><h3>' + esc(p.name) + '</h3><p>' + esc(c ? c.name : '') + ' · ' + st.label + '</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="proj-hero"><div class="proj-ico big" style="background:linear-gradient(135deg,' + p.color + ',color-mix(in srgb,' + p.color + ' 45%, #000))">' + projectIcon(p.icon) + '</div>' +
      '<div><div class="proj-name">' + esc(p.name) + '</div><div class="proj-client">' + esc(p.desc) + '</div></div></div>';
    h += '<div class="kpis" style="margin-top:12px">' +
      kpi('المتفق عليه', money(agreed), cur(), cons.length + ' عقد', '', 'is-accent') +
      kpi('المحصّل', money(paid), cur(), int(agreed ? Math.round((paid / agreed) * 100) : 0) + '%', '', '') +
      kpi('المتبقي', money(rem), cur(), 'متبقي من العقود', '', '') +
      kpi('الفواتير', String(invs.length), 'فاتورة', invs.filter(function (i) { return statusOf(i).key !== 'paid'; }).length + ' مفتوحة', '', '') +
      '</div>';
    h += '<div class="btn-row" style="margin-top:12px">' +
      '<a class="btn" href="' + esc(p.url) + '" target="_blank" rel="noopener">افتح المشروع ↗</a>' +
      '<button class="btn ghost sm" type="button" data-act="new-invoice-for-project" data-id="' + p.id + '">فاتورة</button>' +
      '<button class="btn ghost sm" type="button" data-act="new-contract-for-project" data-id="' + p.id + '">عقد</button>' +
      '<button class="btn ghost sm" type="button" data-act="edit-project" data-id="' + p.id + '">تعديل</button>' +
      '</div>';
    h += '<div class="section-head"><h2>عقود المشروع</h2><span class="count">' + cons.length + '</span></div>';
    h += cons.length ? '<div class="list">' + cons.map(contractRow).join('') + '</div>' : '<div class="muted tiny">لا توجد عقود بعد.</div>';
    h += '<div class="section-head"><h2>فواتير المشروع</h2><span class="count">' + invs.length + '</span></div>';
    h += invs.length ? '<div class="list">' + invs.map(invoiceRow).join('') + '</div>' : '<div class="muted tiny">لا توجد فواتير بعد.</div>';
    openModal(h);
  }

  function projectForm(id) {
    var p = id ? projectById(id) : { name: '', url: '', status: 'trial', clientId: state.clients[0].id, icon: 'car', color: '#2dd4bf', desc: '', started: today() };
    var icons = [['bus', 'أتوبيس'], ['car', 'عربية'], ['truck', 'شاحنة'], ['cable', 'كابل'], ['clock', 'ساعة']];
    var h = '<div class="sheet-head"><div><h3>' + (id ? 'تعديل مشروع' : 'مشروع جديد') + '</h3><p>البيانات دي بتظهر في كارت المشروع وصفحته</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="field"><label>اسم المشروع</label><input id="p_name" value="' + esc(p.name) + '" placeholder="مثال: خطوط السير"></div>';
    h += '<div class="field"><label>لينك المشروع</label><input id="p_url" value="' + esc(p.url) + '" inputmode="url" placeholder="https://..."></div>';
    h += '<div class="grid2"><div class="field"><label>العميل</label><select id="p_client">' + state.clients.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === p.clientId ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('') + '</select></div>' +
      '<div class="field"><label>الحالة</label><select id="p_status">' +
      '<option value="live"' + (p.status === 'live' ? ' selected' : '') + '>شغال</option>' +
      '<option value="trial"' + (p.status === 'trial' ? ' selected' : '') + '>تجريبي</option>' +
      '<option value="paused"' + (p.status === 'paused' ? ' selected' : '') + '>متوقف</option></select></div></div>';
    h += '<div class="field"><label>الوصف</label><textarea id="p_desc" placeholder="المشروع بيعمل إيه…">' + esc(p.desc) + '</textarea></div>';
    h += '<input type="hidden" id="p_icon" value="' + esc(p.icon) + '"><input type="hidden" id="p_color" value="' + esc(p.color) + '">';
    h += '<div class="field"><label>الأيقونة</label><div class="chips">' + icons.map(function (ic) {
      return '<button class="chip ' + (p.icon === ic[0] ? 'is-on' : '') + '" type="button" data-act="proj-icon" data-t="' + ic[0] + '">' + ic[1] + '</button>';
    }).join('') + '</div></div>';
    h += '<div class="field"><label>اللون</label><div class="chips">' + ['#2dd4bf', '#60a5fa', '#f5b84a', '#a78bfa', '#f87171', '#34d399'].map(function (col) {
      return '<button class="chip ' + (p.color === col ? 'is-on' : '') + '" type="button" data-act="proj-color" data-t="' + col + '"><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + col + ';margin-inline-end:5px"></i>' + col + '</button>';
    }).join('') + '</div></div>';
    h += '<button class="btn block" type="button" data-act="save-project" data-id="' + (id || '') + '">حفظ المشروع</button>';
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
      '<div class="item-sub">' + esc(inv.number) + ' · ' + esc((projectById(inv.projectId) || {}).name || '') + ' · ' + shortDate(inv.date) + '</div></div>' +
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
    var h = '<div class="sheet-head"><div><h3>' + esc(inv.number) + '</h3><p>' + esc((projectById(inv.projectId) || {}).name || '') + ' · ' + esc(c.name) + ' · ' + fmtDate(inv.date) + '</p></div>' +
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

  function invoiceForm(id, presetClient, presetProject) {
    var inv = id ? state.invoices.filter(function (i) { return i.id === id; })[0] : null;
    if (!inv) {
      var n = state.invoices.length + 1;
      inv = {
        id: '', number: 'INV-' + new Date().getFullYear() + '-' + String(n).padStart(3, '0'),
        projectId: presetProject || (state.projects[0] && state.projects[0].id) || '',
        clientId: presetClient || (state.clients[0] && state.clients[0].id) || '',
        date: today(), dueDate: addDays(today(), 30),
        items: [{ desc: '', qty: 1, price: 0 }], vatRate: state.company.vatRate || 14, discount: 0, status: 'due', note: ''
      };
    }
    var h = '<div class="sheet-head"><div><h3>' + (id ? 'تعديل فاتورة' : 'فاتورة جديدة') + '</h3><p>' + esc(inv.number) + '</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="field"><label>المشروع</label><select id="f_project">' + state.projects.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === inv.projectId ? ' selected' : '') + '>' + esc(p.name) + ' — ' + esc((clientById(p.clientId) || {}).name || '') + '</option>';
    }).join('') + '</select></div>';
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
  function contractById(id) { return state.contracts.filter(function (k) { return k.id === id; })[0] || null; }
  function contractPaid(k) { return sum(k.payments || [], function (p) { return p.paid ? Number(p.amount) || 0 : 0; }); }
  function contractRest(k) { return Math.max(0, (Number(k.value) || 0) - contractPaid(k)); }
  function nextPayment(k) {
    var open = (k.payments || []).filter(function (p) { return !p.paid; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    return open[0] || null;
  }
  function daysLeft(iso) {
    if (!iso) return null;
    var d = new Date(iso + 'T00:00:00'), n = new Date(today() + 'T00:00:00');
    return Math.round((d - n) / 86400000);
  }

  function contractRow(k) {
    var c = clientById(k.clientId), p = projectById(k.projectId);
    var map = { active: ['ساري', 'ok'], ended: ['منتهي', 'mut'], draft: ['مسودة', 'warn'] };
    var st = map[k.status] || map.draft;
    return '<button class="item" type="button" data-act="open-contract" data-id="' + k.id + '">' +
      '<div class="av alt"><svg viewBox="0 0 24 24" style="width:18px;height:18px" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M10 12h5M10 16h4" stroke-linecap="round"/></svg></div>' +
      '<div class="item-body"><div class="item-title">' + esc(k.title) + '</div>' +
      '<div class="item-sub">' + esc(p ? p.name : '—') + ' · ' + esc(c ? c.name : '') + ' · ينتهي ' + shortDate(k.end) + '</div></div>' +
      '<div class="item-end"><div class="amt">' + money(k.value) + ' <small>' + cur() + '</small></div>' +
      '<span class="pill ' + st[1] + '">' + st[0] + '</span></div></button>';
  }

  function viewContracts() {
    var f = state.ui.contractFilter || 'all';
    var all = state.contracts.slice().sort(function (a, b) { return a.start < b.start ? 1 : -1; });
    var list = all.filter(function (k) { return f === 'all' ? true : k.status === f; });
    var activeVal = sum(all.filter(function (k) { return k.status === 'active'; }), function (k) { return k.value; });
    var rest = sum(all.filter(function (k) { return k.status === 'active'; }), function (k) { return contractRest(k); });
    var h = '<div class="card" style="padding:14px;margin-bottom:12px"><div class="row-between">' +
      '<div><div class="tiny muted">قيمة العقود السارية</div><div style="font-size:21px;font-weight:700">' + money(activeVal) + ' <small style="font-size:12px;color:var(--muted)">' + cur() + '</small></div>' +
      '<div class="tiny muted">المتبقي ' + money(rest) + ' ' + cur() + '</div></div>' +
      '<button class="btn sm" type="button" data-act="new-contract">+ عقد</button></div>' +
      '<div class="stripe" style="margin-top:11px"></div></div>';
    var chips = [['all', 'الكل'], ['active', 'سارية'], ['draft', 'مسودات'], ['ended', 'منتهية']];
    h += '<div class="chips">' + chips.map(function (c) {
      return '<button class="chip ' + (f === c[0] ? 'is-on' : '') + '" type="button" data-act="filter-con" data-f="' + c[0] + '">' + c[1] + '</button>';
    }).join('') + '</div>';
    h += '<div class="section-head"><h2>عقود المشاريع</h2><span class="count">' + list.length + '</span></div>';
    h += list.length ? '<div class="list two">' + list.map(contractRow).join('') + '</div>'
      : '<div class="card" style="padding:26px;text-align:center"><div class="muted">لا توجد عقود في هذا الفلتر.</div></div>';
    return h;
  }

  function contractSheet(id) {
    var k = contractById(id);
    if (!k) return;
    var c = clientById(k.clientId) || { name: '—' };
    var p = projectById(k.projectId);
    var h = '<div class="sheet-head"><div><h3>' + esc(k.title) + '</h3><p>' + esc(k.number) + ' · ' + esc(p ? p.name : '') + '</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="kpis" style="margin-top:0">' +
      kpi('قيمة العقد', money(k.value), cur(), shortDate(k.start) + ' ← ' + shortDate(k.end), '', 'is-accent') +
      kpi('المدفوع', money(contractPaid(k)), cur(), (k.payments || []).filter(function (x) { return x.paid; }).length + ' دفعة', '', '') +
      kpi('المتبقي', money(contractRest(k)), cur(), (k.payments || []).filter(function (x) { return !x.paid; }).length + ' دفعة مفتوحة', '', '') +
      kpi('أقرب دفعة', nextPayment(k) ? money(nextPayment(k).amount) : '—', nextPayment(k) ? cur() : '', nextPayment(k) ? shortDate(nextPayment(k).due) : 'كل الدفعات مدفوعة', '', '') +
      '</div>';
    h += paperContract(k, c, p);
    h += '<div class="btn-row" style="margin-top:14px">' +
      '<button class="btn" type="button" data-act="print-contract" data-id="' + k.id + '">طباعة / PDF</button>' +
      '<button class="btn ghost sm" type="button" data-act="edit-contract" data-id="' + k.id + '">تعديل</button>' +
      '<button class="btn danger sm" type="button" data-act="del-contract" data-id="' + k.id + '">حذف</button></div>';
    openModal(h);
  }

  function paperContract(k, c, p) {
    var co = state.company;
    var body = (k.body || '').replace(/\{\{company\}\}/g, co.name || '')
      .replace(/\{\{tax\}\}/g, co.taxId || '')
      .replace(/\{\{caddress\}\}/g, co.address || '')
      .replace(/\{\{client\}\}/g, c.name || '')
      .replace(/\{\{clienttax\}\}/g, c.taxId || '')
      .replace(/\{\{address\}\}/g, c.address || '')
      .replace(/\{\{scope\}\}/g, k.scope || '')
      .replace(/\{\{date\}\}/g, fmtDate(k.start))
      .replace(/\{\{start\}\}/g, fmtDate(k.start))
      .replace(/\{\{end\}\}/g, fmtDate(k.end))
      .replace(/\{\{value\}\}/g, money(k.value))
      .replace(/\{\{cur\}\}/g, cur())
      .replace(/\{\{city\}\}/g, co.city || 'القاهرة');
    var h = '<div class="paper">';
    h += '<div class="p-top"><div class="p-co"><div class="p-logo">' + esc((co.name || 'ش').trim().charAt(0)) + '</div>' +
      '<div><b>' + esc(co.name) + '</b><span>' + esc(co.activity || '') + '</span><span>' + (p ? 'مشروع: ' + esc(p.name) : '') + '</span></div></div>' +
      '<div class="p-doc"><b>عقد مشروع</b><span>' + esc(k.number) + '</span><span>' + shortDate(k.start) + '</span></div></div>';
    h += '<h4 class="c-title" style="margin-top:12px;font-size:14px">' + esc(k.title) + '</h4>';
    h += '<div class="c-body">' + esc(body) + '</div>';
    h += '<h4 class="c-title">جدول الدفعات</h4>';
    h += '<table><thead><tr><th>الدفعة</th><th>الاستحقاق</th><th>القيمة</th><th>الحالة</th></tr></thead><tbody>';
    (k.payments || []).forEach(function (x) {
      h += '<tr><td>' + esc(x.label) + '</td><td>' + shortDate(x.due) + '</td><td class="num">' + money(x.amount) + ' ' + cur() + '</td><td>' + (x.paid ? 'مدفوعة' : 'غير مدفوعة') + '</td></tr>';
    });
    h += '</tbody></table>';
    h += '<div class="c-sign"><div>الطرف الأول — ' + esc(co.name) + '</div><div>الطرف الثاني — ' + esc(c.name) + '</div></div>';
    h += '<div class="p-foot"><span>' + esc(k.number) + ' · قيمة العقد ' + money(k.value) + ' ' + cur() + '</span><span>' + esc(co.email || '') + '</span></div>';
    h += '</div>';
    return h;
  }

  function renderPayRows(pays) {
    var box = document.getElementById('payBox');
    if (!box) return;
    box.innerHTML = (pays || []).map(function (x, i) {
      return '<div class="line-item pay-row" data-i="' + i + '" style="grid-template-columns:1fr 88px 104px 30px">' +
        '<input class="py-label" placeholder="اسم الدفعة" value="' + esc(x.label || '') + '">' +
        '<input class="py-amount" type="number" inputmode="decimal" min="0" placeholder="القيمة" value="' + (x.amount || 0) + '">' +
        '<input class="py-due" type="date" value="' + (x.due || today()) + '">' +
        '<button class="del" type="button" data-act="del-pay" data-i="' + i + '">×</button></div>';
    }).join('') || '<div class="muted tiny">مفيش دفعات — دوس «+ دفعة».</div>';
  }
  function readPays() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('#payBox .pay-row'), function (row) {
      out.push({
        label: row.querySelector('.py-label').value,
        amount: Number(row.querySelector('.py-amount').value) || 0,
        due: row.querySelector('.py-due').value,
        paid: false
      });
    });
    return out;
  }

  function contractForm(id, presetProject) {
    var k = id ? contractById(id) : null;
    if (!k) {
      k = {
        id: '', number: 'CON-' + new Date().getFullYear() + '-' + String(state.contracts.length + 1).padStart(3, '0'),
        projectId: presetProject || (state.projects[0] && state.projects[0].id) || '', clientId: '',
        title: '', start: today(), end: addDays(today(), 365), value: 0, status: 'draft',
        scope: '', payments: [{ label: 'دفعة أولى', amount: 0, due: today(), paid: false }], body: defaultContractBody()
      };
    }
    var h = '<div class="sheet-head"><div><h3>' + (id ? 'تعديل عقد' : 'عقد مشروع جديد') + '</h3><p>' + esc(k.number) + '</p></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="field"><label>المشروع</label><select id="k_project">' + state.projects.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === k.projectId ? ' selected' : '') + '>' + esc(p.name) + ' — ' + esc((clientById(p.clientId) || {}).name || '') + '</option>';
    }).join('') + '</select></div>';
    h += '<div class="field"><label>عنوان العقد</label><input id="k_title" value="' + esc(k.title) + '" placeholder="عقد تشغيل وصيانة نظام…"></div>';
    h += '<div class="grid2"><div class="field"><label>من تاريخ</label><input id="k_start" type="date" value="' + k.start + '"></div>' +
      '<div class="field"><label>إلى تاريخ</label><input id="k_end" type="date" value="' + k.end + '"></div></div>';
    h += '<div class="grid2"><div class="field"><label>قيمة العقد (' + cur() + ')</label><input id="k_value" type="number" inputmode="decimal" min="0" step="1000" value="' + (k.value || 0) + '"></div>' +
      '<div class="field"><label>الحالة</label><select id="k_status">' +
      '<option value="draft"' + (k.status === 'draft' ? ' selected' : '') + '>مسودة</option>' +
      '<option value="active"' + (k.status === 'active' ? ' selected' : '') + '>ساري</option>' +
      '<option value="ended"' + (k.status === 'ended' ? ' selected' : '') + '>منتهي</option></select></div></div>';
    h += '<div class="field"><label>نطاق العمل</label><textarea id="k_scope" placeholder="المشروع بيسلم إيه بالظبط…">' + esc(k.scope || '') + '</textarea></div>';
    h += '<div class="items-head"><h4>الدفعات</h4><button class="btn soft sm" type="button" data-act="add-pay">+ دفعة</button></div>';
    h += '<div id="payBox"></div>';
    h += '<div class="field" style="margin-top:10px"><label>نص العقد</label><textarea id="k_body" style="min-height:170px;font-size:12.5px;line-height:1.8">' + esc(k.body || '') + '</textarea>' +
      '<div class="hint">المتغيرات بتتعبأ لوحدها: {{client}} {{company}} {{scope}} {{value}} {{start}} {{end}}</div></div>';
    h += '<button class="btn block" type="button" data-act="save-contract" data-id="' + (id || '') + '">حفظ العقد</button>';
    openModal(h, { after: function () { renderPayRows(k.payments || []); } });
  }

  function defaultContractBody() {
    return ['أُبرم هذا العقد في {{date}} بين:',
      'الطرف الأول: {{company}} — س.ت {{tax}} — {{caddress}}',
      'الطرف الثاني: {{client}} — س.ت {{clienttax}} — {{address}}',
      '',
      'المادة (1) — نطاق العمل',
      '{{scope}}',
      '',
      'المادة (2) — المدة',
      'من {{start}} إلى {{end}}، ويجوز تجديده باتفاق مكتوب قبل الانتهاء بـ 30 يومًا.',
      '',
      'المادة (3) — القيمة والدفعات',
      'قيمة العقد {{value}} {{cur}} تُسدد على الدفعات المتفق عليها في جدول الدفعات، وتُضاف ضريبة القيمة المضافة المقررة.',
      '',
      'المادة (4) — الملكية والسرية',
      'يلتزم الطرفان بالحفاظ على سرية البيانات، وتؤول ملكية الكود والملفات للطرف الثاني بعد سداد كامل قيمة العقد.',
      '',
      'المادة (5) — إنهاء العقد',
      'يجوز لأي طرف إنهاء العقد بإخطار كتابي قبل 30 يومًا، مع سداد المستحقات حتى تاريخ الإنهاء.'].join('\n');
  }

  /* ---------- الفريق ---------- */
  var TEAM = [
    { id: 'acc', name: 'محمود', role: 'المحاسب', color: '#2dd4bf', about: 'الفواتير والمستحق والمتأخر ومين مدين بكام',
      sugs: ['مين مدين بكام؟', 'إجمالي المتأخر', 'فواتير الشهر ده', 'أكبر عميل عندنا'] },
    { id: 'pm', name: 'سلمى', role: 'مسؤول المشاريع', color: '#60a5fa', about: 'حالة كل مشروع، إيه الناقص، وآخر تحديث',
      sugs: ['حالة المشاريع', 'إيه الناقص؟', 'آخر تحديث', 'المشاريع المتوقفة'] },
    { id: 'con', name: 'طارق', role: 'مسؤول العقود', color: '#f5b84a', about: 'العقد بيخلص إمتى، الدفعات، والفاضل',
      sugs: ['العقود بتخلص إمتى؟', 'الدفعات الجاية', 'الفاضل في العقود', 'عقود مسودة'] },
    { id: 'cli', name: 'نهى', role: 'مسؤول العملاء', color: '#a78bfa', about: 'تعامل العميل، إجماليه، وفواتيره',
      sugs: ['أكبر 3 عملاء', 'تعامل السويدي إيجيتك', 'مين عنده فواتير مفتوحة؟', 'عملاء مكتب الثعلب'] }
  ];
  function teamById(id) { return TEAM.filter(function (t) { return t.id === id; })[0] || TEAM[0]; }

  function outstandingByClient() {
    var map = {};
    state.invoices.forEach(function (i) {
      var st = statusOf(i);
      if (st.key === 'paid' || st.key === 'draft') return;
      var c = clientById(i.clientId);
      var k = i.clientId;
      if (!map[k]) map[k] = { name: c ? c.name : '—', amount: 0, count: 0 };
      map[k].amount += totals(i).total; map[k].count++;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.amount - a.amount; });
  }
  function overdueInvoices() {
    return state.invoices.filter(function (i) { return statusOf(i).key === 'overdue'; })
      .sort(function (a, b) { return a.dueDate < b.dueDate ? -1 : 1; });
  }
  function upcomingPayments() {
    var out = [];
    state.contracts.forEach(function (k) {
      (k.payments || []).forEach(function (p) {
        if (!p.paid) out.push({ k: k, p: p });
      });
    });
    return out.sort(function (a, b) { return a.p.due < b.p.due ? -1 : 1; });
  }

  function teamAnswer(id, q) {
    var t = (q || '').trim();
    var has = function (words) { return words.some(function (w) { return t.indexOf(w) >= 0; }); };

    if (id === 'acc') {
      var out = outstandingByClient();
      var outTotal = sum(out, function (x) { return x.amount; });
      if (has(['مدين', 'مين', 'مستحق', 'متبقي', 'مش دافع'])) {
        if (!out.length) return 'مفيش أي مستحقات مفتوحة دلوقتي. كل الفواتير مدفوعة.';
        return 'المستحق على العملاء دلوقتي ' + money(outTotal) + ' ' + cur() + ':\n' +
          out.map(function (x, i) { return (i + 1) + '. ' + x.name + ' — ' + money(x.amount) + ' ' + cur() + ' (' + x.count + ' فاتورة)'; }).join('\n') +
          '\n\nأكبر مديونية عند ' + out[0].name + '.';
      }
      if (has(['متأخر', 'متأخرة', 'تأخير'])) {
        var ov = overdueInvoices();
        if (!ov.length) return 'مفيش فواتير متأخرة. كل اللي مستحق لسه في ميعاده.';
        return 'فيه ' + ov.length + ' فاتورة متأخرة بإجمالي ' + money(sum(ov, function (i) { return totals(i).total; })) + ' ' + cur() + ':\n' +
          ov.map(function (i) {
            var c = clientById(i.clientId);
            var late = -daysLeft(i.dueDate);
            return '• ' + i.number + ' — ' + (c ? c.name : '') + ' — ' + money(totals(i).total) + ' ' + cur() + ' — متأخرة ' + late + ' يوم';
          }).join('\n');
      }
      if (has(['شهر', 'الشهر'])) {
        var mk = today().slice(0, 7);
        var mi = state.invoices.filter(function (i) { return monthKey(i.date) === mk; });
        return 'فواتير الشهر ده: ' + mi.length + ' فاتورة بإجمالي ' + money(sum(mi, function (i) { return totals(i).total; })) + ' ' + cur() +
          '، منها ' + money(sum(mi.filter(function (i) { return statusOf(i).key === 'paid'; }), function (i) { return totals(i).total; })) + ' ' + cur() + ' اتحصّلوا.' +
          (mi.length ? '\nآخر فاتورة: ' + mi[0].number + ' — ' + money(totals(mi[0]).total) + ' ' + cur() : '');
      }
      if (has(['أكبر', 'اكبر', 'أفضل'])) {
        var top = state.clients.map(function (c) { return { c: c, v: billedOf(c.id) }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 3);
        return 'أكبر 3 عملاء بالفواتير:\n' + top.map(function (x, i) { return (i + 1) + '. ' + x.c.name + ' — ' + money(x.v) + ' ' + cur(); }).join('\n');
      }
      return 'أنا محاسب مسار. أرقام اليوم:\n• إجمالي مُفوتر: ' + money(sum(state.invoices, function (i) { return totals(i).total; })) + ' ' + cur() +
        '\n• محصّل: ' + money(sum(state.invoices.filter(function (i) { return statusOf(i).key === 'paid'; }), function (i) { return totals(i).total; })) + ' ' + cur() +
        '\n• مستحق: ' + money(outTotal) + ' ' + cur() +
        '\nاسألني: مين مدين بكام؟ / إجمالي المتأخر / فواتير الشهر ده.';
    }

    if (id === 'pm') {
      if (has(['ناقص', 'مش مكتمل', 'لسه'])) {
        var gaps = [];
        state.projects.forEach(function (p) {
          var noC = contractsOfProject(p.id).length === 0;
          var noI = invoicesOfProject(p.id).length === 0;
          var rest = projectRemaining(p.id);
          if (noC) gaps.push('• ' + p.name + ': مفيش عقد مسجل');
          else if (noI) gaps.push('• ' + p.name + ': عقد موجود بدون أي فاتورة');
          else if (rest > 0) gaps.push('• ' + p.name + ': متبقي ' + money(rest) + ' ' + cur() + ' من قيمة العقد');
        });
        return gaps.length ? 'الناقص على المشاريع:\n' + gaps.join('\n') : 'كل المشاريع عندها عقود وفواتير ومفيش متبقي. تمام.';
      }
      if (has(['متوقف', 'متوقفة', 'واقف'])) {
        var off = state.projects.filter(function (p) { return p.status !== 'live'; });
        return off.length ? 'المشاريع اللي مش شغالة:\n' + off.map(function (p) {
          return '• ' + p.name + ' — ' + (P_STATUS[p.status] || {}).label + ' (من ' + shortDate(p.started) + ')';
        }).join('\n') : 'كل المشاريع شغالة.';
      }
      if (has(['آخر', 'اخر', 'تحديث'])) {
        var acts = [];
        state.invoices.forEach(function (i) { acts.push({ d: i.date, t: 'فاتورة ' + i.number + ' على ' + (projectById(i.projectId) || {}).name }); });
        state.contracts.forEach(function (k) { acts.push({ d: k.start, t: 'عقد ' + k.title }); });
        acts.sort(function (a, b) { return a.d < b.d ? 1 : -1; });
        return 'آخر حركة في النظام:\n' + acts.slice(0, 4).map(function (a) { return '• ' + shortDate(a.d) + ' — ' + a.t; }).join('\n');
      }
      var live = state.projects.filter(function (p) { return p.status === 'live'; }).length;
      return 'عندنا ' + state.projects.length + ' مشروع، منهم ' + live + ' شغال:\n' + state.projects.map(function (p) {
        var st = P_STATUS[p.status] || P_STATUS.trial;
        return '• ' + p.name + ' — ' + st.label + ' — متبقي ' + money(projectRemaining(p.id)) + ' ' + cur();
      }).join('\n');
    }

    if (id === 'con') {
      if (has(['بيخلص', 'تنتهي', 'ينتهي', 'مدة'])) {
        var list = state.contracts.filter(function (k) { return k.status === 'active'; })
          .sort(function (a, b) { return a.end < b.end ? -1 : 1; });
        return list.length ? 'العقود السارية ومواعيد انتهائها:\n' + list.map(function (k) {
          var d = daysLeft(k.end);
          return '• ' + k.title + ' — ينتهي ' + shortDate(k.end) + ' (' + (d >= 0 ? 'باقي ' + d + ' يوم' : 'منتهي من ' + (-d) + ' يوم') + ')';
        }).join('\n') : 'مفيش عقود سارية.';
      }
      if (has(['دفع', 'دفعات', 'جاية'])) {
        var up = upcomingPayments().slice(0, 5);
        return up.length ? 'الدفعات الجاية:\n' + up.map(function (x) {
          var d = daysLeft(x.p.due);
          return '• ' + x.p.label + ' — ' + money(x.p.amount) + ' ' + cur() + ' — ' + shortDate(x.p.due) + ' (' + (d >= 0 ? 'باقي ' + d + ' يوم' : 'متأخرة ' + (-d) + ' يوم') + ')';
        }).join('\n') : 'كل الدفعات مدفوعة.';
      }
      if (has(['فاضل', 'متبقي', 'الباقي'])) {
        var rest = state.contracts.map(function (k) { return { k: k, r: contractRest(k) }; }).filter(function (x) { return x.r > 0; });
        return rest.length ? 'الفاضل في العقود ' + money(sum(rest, function (x) { return x.r; })) + ' ' + cur() + ':\n' +
          rest.map(function (x) { return '• ' + x.k.title + ' — ' + money(x.r) + ' ' + cur(); }).join('\n') : 'مفيش فاضل، كل العقود اتسددت.';
      }
      if (has(['مسودة', 'مسودات'])) {
        var dr = state.contracts.filter(function (k) { return k.status === 'draft'; });
        return dr.length ? 'عقود لسه مسودة:\n' + dr.map(function (k) { return '• ' + k.title + ' — ' + money(k.value) + ' ' + cur(); }).join('\n') : 'مفيش عقود مسودة.';
      }
      return 'أنا مسؤول العقود. عندنا ' + state.contracts.length + ' عقد بقيمة ' + money(sum(state.contracts, function (k) { return Number(k.value) || 0; })) + ' ' + cur() +
        '، والفاضل ' + money(sum(state.contracts, function (k) { return contractRest(k); })) + ' ' + cur() + '.\nاسألني: العقود بتخلص إمتى؟ / الدفعات الجاية / الفاضل في العقود.';
    }

    // مسؤول العملاء
    var hit = null;
    state.clients.forEach(function (c) {
      var parts = c.name.split(' ');
      if (t.indexOf(c.name) >= 0 || parts.some(function (w) { return w.length > 3 && t.indexOf(w) >= 0; })) hit = c;
    });
    if (hit) {
      var invs = invoicesOf(hit.id), cons = contractsOf(hit.id), prjs = projectsOfClient(hit.id);
      var open = invs.filter(function (i) { return statusOf(i).key !== 'paid' && statusOf(i).key !== 'draft'; });
      return 'تعامل ' + hit.name + ':\n' +
        '• إجمالي الفواتير: ' + money(billedOf(hit.id)) + ' ' + cur() + ' (' + invs.length + ' فاتورة)\n' +
        '• مفتوح عليه: ' + money(sum(open, function (i) { return totals(i).total; })) + ' ' + cur() + '\n' +
        '• المشاريع: ' + (prjs.length ? prjs.map(function (p) { return p.name; }).join('، ') : 'مفيش') + '\n' +
        '• العقود: ' + (cons.length ? cons.map(function (k) { return k.title; }).join('، ') : 'مفيش') +
        (hit.contact ? '\n• المسؤول: ' + hit.contact + (hit.phone ? ' — ' + hit.phone : '') : '');
    }
    if (has(['أكبر', 'اكبر', 'أفضل'])) {
      var top3 = state.clients.map(function (c) { return { c: c, v: billedOf(c.id) }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 3);
      return 'أكبر 3 عملاء:\n' + top3.map(function (x, i) { return (i + 1) + '. ' + x.c.name + ' — ' + money(x.v) + ' ' + cur(); }).join('\n');
    }
    if (has(['مفتوح', 'مدين', 'فواتير'])) {
      var o = outstandingByClient();
      return o.length ? 'عملاء عليهم فواتير مفتوحة:\n' + o.map(function (x) { return '• ' + x.name + ' — ' + money(x.amount) + ' ' + cur() + ' (' + x.count + ')'; }).join('\n')
        : 'مفيش عملاء عليهم فواتير مفتوحة.';
    }
    return 'أنا مسؤول العملاء. عندنا ' + state.clients.length + ' عميل و' + state.projects.length + ' مشروع.\n' +
      state.clients.map(function (c) {
        return '• ' + c.name + ' — ' + money(billedOf(c.id)) + ' ' + cur() + ' · ' + projectsOfClient(c.id).length + ' مشروع';
      }).join('\n');
  }

  /* ---------- واجهة الفريق ---------- */
  function chatThread(id) {
    if (!state.ui.chats) state.ui.chats = {};
    if (!state.ui.chats[id]) {
      var t = teamById(id);
      state.ui.chats[id] = [{ who: 'agent', text: 'أهلاً، أنا ' + t.name + '، ' + t.role + ' في مسار. اسألني أي حاجة عن ' + t.about + ' وأنا أجاوبك من بيانات النظام نفسها.', ts: Date.now() }];
    }
    return state.ui.chats[id];
  }
  function clockOf(ts) {
    var d = new Date(ts);
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function viewTeam() {
    var h = '<div class="hero"><h1>فريق مسار</h1>' +
      '<p>كل واحد مسؤول عن مجال، وكل واحد عنده شات بيجاوب من بيانات النظام الحقيقية — مش كلام ثابت.</p>' +
      '<div class="stripe"></div></div>';
    h += '<div class="list" style="margin-top:14px">' + TEAM.map(function (t) {
      var th = chatThread(t.id);
      var last = th[th.length - 1];
      return '<button class="item" type="button" data-act="open-chat" data-id="' + t.id + '">' +
        '<div class="av" style="background:linear-gradient(135deg,' + t.color + ',color-mix(in srgb,' + t.color + ' 45%, #000))">' + esc(t.name.charAt(0)) + '</div>' +
        '<div class="item-body"><div class="item-title">' + esc(t.name) + ' — ' + esc(t.role) + '</div>' +
        '<div class="item-sub">' + esc(last ? last.text.slice(0, 70) : t.about) + '</div></div>' +
        '<div class="item-end"><span class="pill ok">متاح</span></div></button>';
    }).join('') + '</div>';
    h += '<div class="card" style="padding:14px;margin-top:14px"><div class="tiny muted">أمثلة على اللي ممكن تسأله</div>' +
      '<div class="chips" style="padding-top:8px">' + TEAM[0].sugs.concat(TEAM[1].sugs.slice(0, 2)).map(function (s) {
        return '<span class="chip">' + esc(s) + '</span>';
      }).join('') + '</div></div>';
    return h;
  }

  function openChat(id) {
    var t = teamById(id);
    chatThread(id);
    var h = '<div class="chat-head">' +
      '<div class="av" style="background:linear-gradient(135deg,' + t.color + ',color-mix(in srgb,' + t.color + ' 45%, #000))">' + esc(t.name.charAt(0)) + '</div>' +
      '<div style="flex:1"><div class="item-title">' + esc(t.name) + '</div><div class="item-sub">' + esc(t.role) + ' · بجاوب من بيانات النظام</div></div>' +
      '<button class="close-x" type="button" data-act="close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="chat-body" id="chatBody"></div>' +
      '<div class="chat-sugs" id="chatSugs"></div>' +
      '<div class="chat-input"><input id="chatInput" type="text" placeholder="اكتب سؤالك لـ' + esc(t.name) + '…" autocomplete="off">' +
      '<button class="btn sm" type="button" data-act="chat-send" data-id="' + t.id + '">إرسال</button></div>';
    openModal(h, { after: function () { paintChat(id); } });
  }

  function paintChat(id) {
    var t = teamById(id), th = chatThread(id);
    var body = document.getElementById('chatBody');
    if (!body) return;
    body.innerHTML = th.map(function (m) {
      return '<div class="msg ' + (m.who === 'me' ? 'me' : 'agent') + '">' +
        '<div class="bubble">' + esc(m.text).replace(/\n/g, '<br>') + '</div>' +
        '<div class="t">' + clockOf(m.ts) + '</div></div>';
    }).join('') + (state.ui.typing === id ? '<div class="msg agent"><div class="bubble typing"><i></i><i></i><i></i></div></div>' : '');
    var sugs = document.getElementById('chatSugs');
    if (sugs) sugs.innerHTML = t.sugs.map(function (s) {
      return '<button class="chip" type="button" data-act="chat-sug" data-id="' + t.id + '" data-t="' + esc(s) + '">' + esc(s) + '</button>';
    }).join('');
    body.scrollTop = body.scrollHeight;
  }

  function sendChat(id, text) {
    text = (text || '').trim();
    if (!text) return;
    var th = chatThread(id);
    th.push({ who: 'me', text: text, ts: Date.now() });
    state.ui.typing = id;
    save(); paintChat(id);
    setTimeout(function () {
      var ans = teamAnswer(id, text);
      th.push({ who: 'agent', text: ans, ts: Date.now() });
      state.ui.typing = null;
      save(); paintChat(id);
    }, 550);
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
      case 'open-project': projectSheet(id); break;
      case 'new-project': projectForm(null); break;
      case 'edit-project': closeModal(); projectForm(id); break;
      case 'proj-icon':
      case 'proj-color': {
        var which = act === 'proj-icon' ? 'p_icon' : 'p_color';
        var inp = document.getElementById(which);
        if (inp) inp.value = el.getAttribute('data-t');
        Array.prototype.forEach.call(document.querySelectorAll('[data-act="' + act + '"]'), function (b) {
          b.classList.toggle('is-on', b.getAttribute('data-t') === el.getAttribute('data-t'));
        });
        break;
      }
      case 'save-project': {
        var pname = val('p_name');
        if (!pname) { toast('اكتب اسم المشروع'); return; }
        var pd = { name: pname, url: val('p_url'), clientId: val('p_client'), status: val('p_status'), desc: val('p_desc'), icon: val('p_icon') || 'car', color: val('p_color') || '#2dd4bf' };
        if (id) { var p0 = projectById(id); Object.keys(pd).forEach(function (k) { p0[k] = pd[k]; }); toast('تم تعديل المشروع'); }
        else { pd.id = uid('p'); pd.started = today(); state.projects.unshift(pd); toast('تم إضافة المشروع'); }
        save(); closeModal(); render(); break;
      }
      case 'new-invoice-for-project': closeModal(); invoiceForm(null, null, id); break;
      case 'new-contract-for-project': closeModal(); contractForm(null, id); break;
      case 'open-chat': openChat(id); break;
      case 'chat-send': {
        var inp2 = document.getElementById('chatInput');
        sendChat(id, inp2 ? inp2.value : '');
        if (inp2) { inp2.value = ''; inp2.focus(); }
        break;
      }
      case 'chat-sug': sendChat(id, el.getAttribute('data-t')); break;
      case 'add-pay': {
        var pays = readPays(); pays.push({ label: 'دفعة', amount: 0, due: today(), paid: false }); renderPayRows(pays); break;
      }
      case 'del-pay': {
        var pays2 = readPays(); pays2.splice(Number(el.getAttribute('data-i')), 1); renderPayRows(pays2); break;
      }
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
        var pj = projectById(val('f_project'));
        var data = {
          projectId: val('f_project'), clientId: (pj && pj.clientId) || val('f_client'), date: val('f_date'), dueDate: val('f_due'),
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
        var proj = projectById(val('k_project'));
        var paysNew = readPays();
        var oldC = id ? contractById(id) : null;
        if (oldC) {
          paysNew.forEach(function (p, idx) {
            var op = (oldC.payments || [])[idx];
            p.paid = op ? !!op.paid : false;
          });
        }
        var kd = {
          projectId: val('k_project'), clientId: proj ? proj.clientId : '',
          title: title, start: val('k_start'), end: val('k_end'),
          value: Number(val('k_value')) || 0, status: val('k_status'),
          scope: val('k_scope'), payments: paysNew,
          body: (document.getElementById('k_body') || {}).value || ''
        };
        if (oldC) {
          Object.keys(kd).forEach(function (k) { oldC[k] = kd[k]; });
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
  if (!state.ui.tab) state.ui.tab = 'office';
  render();
})();
