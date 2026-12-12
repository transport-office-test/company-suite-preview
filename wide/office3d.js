/* مكتب مسار 3D — Three.js (isometric) */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';

var S = { renderer: null, scene: null, camera: null, raf: 0, root: null, pickables: [], people: [], drag: null, az: 0.72, el: null, ro: null };

function mat(color, opts) { return new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.72, metalness: 0.05 }, opts || {})); }

function roundRect(x, a, b, w, h, r) {
  x.beginPath();
  x.moveTo(a + r, b); x.lineTo(a + w - r, b); x.quadraticCurveTo(a + w, b, a + w, b + r);
  x.lineTo(a + w, b + h - r); x.quadraticCurveTo(a + w, b + h, a + w - r, b + h);
  x.lineTo(a + r, b + h); x.quadraticCurveTo(a, b + h, a, b + h - r);
  x.lineTo(a, b + r); x.quadraticCurveTo(a, b, a + r, b);
  x.closePath();
}

/* شارة كل تخصص — مرسومة بالكود على canvas، بدون أي أصول خارجية */
function badge(kind, color) {
  var c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  var x = c.getContext('2d');
  x.clearRect(0, 0, 256, 256);
  x.fillStyle = 'rgba(9,16,27,.93)';
  roundRect(x, 14, 14, 228, 228, 56); x.fill();
  x.strokeStyle = color; x.lineWidth = 9; roundRect(x, 14, 14, 228, 228, 56); x.stroke();
  x.strokeStyle = color; x.fillStyle = color;
  x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round';
  if (kind === 'acc') {              // محاسب: آلة حاسبة
    roundRect(x, 74, 58, 108, 140, 16); x.stroke();
    x.fillRect(90, 74, 76, 20);
    for (var r0 = 0; r0 < 3; r0++) for (var c0 = 0; c0 < 3; c0++) {
      roundRect(x, 90 + c0 * 28, 110 + r0 * 28, 18, 18, 4); x.fill();
    }
  } else if (kind === 'pm') {        // مشاريع: مهام على خط زمني
    [0, 1, 2].forEach(function (i) {
      var w = [104, 132, 78][i], ox = [58, 74, 62][i];
      roundRect(x, ox, 68 + i * 44, w, 26, 13); x.fill();
    });
  } else if (kind === 'con') {       // عقود: ورقة بخاتم
    roundRect(x, 70, 52, 104, 152, 14); x.stroke();
    [0, 1, 2].forEach(function (i) { x.beginPath(); x.moveTo(92, 92 + i * 26); x.lineTo(152, 92 + i * 26); x.stroke(); });
    x.beginPath(); x.arc(150, 168, 22, 0, Math.PI * 2); x.fill();
  } else if (kind === 'cli') {       // عملاء: شخصان
    x.beginPath(); x.arc(104, 92, 26, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(104, 168, 46, Math.PI, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(166, 110, 19, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(166, 172, 34, Math.PI, Math.PI * 2); x.fill();
  } else if (kind === 'ops') {       // تشغيل: ترس
    x.beginPath(); x.arc(128, 128, 42, 0, Math.PI * 2); x.stroke();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      x.beginPath();
      x.moveTo(128 + Math.cos(a) * 56, 128 + Math.sin(a) * 56);
      x.lineTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
      x.stroke();
    }
    x.beginPath(); x.arc(128, 128, 12, 0, Math.PI * 2); x.fill();
  } else if (kind === 'gm') {         // المديرة العامة: نجمة
    x.beginPath();
    for (var k = 0; k < 10; k++) {
      var rr = (k % 2) ? 36 : 78, aa = -Math.PI / 2 + k * Math.PI / 5;
      var px = 128 + Math.cos(aa) * rr, py = 128 + Math.sin(aa) * rr;
      if (k) x.lineTo(px, py); else x.moveTo(px, py);
    }
    x.closePath(); x.fill();
  } else {                            // دعم فني: هيدسيت
    x.beginPath(); x.arc(128, 122, 58, Math.PI, Math.PI * 2); x.stroke();
    roundRect(x, 52, 112, 26, 56, 12); x.fill();
    roundRect(x, 178, 112, 26, 56, 12); x.fill();
    x.beginPath(); x.moveTo(196, 172); x.quadraticCurveTo(196, 196, 150, 196); x.stroke();
  }
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(0.42, 0.42, 1);
  return sp;
}

var SYSTEM_SHORT = {
  acc: 'الأسطول', pm: 'مسار', con: 'سجل الوردية', cli: 'طلبات النقل', ops: 'الخطوط', sup: 'دعم فني', gm: 'المديرة العامة'
};

function label(text, sub, color) {
  var c = document.createElement('canvas');
  c.width = 512; c.height = 210;
  var x = c.getContext('2d');
  x.clearRect(0, 0, 512, 210);
  x.fillStyle = 'rgba(8,16,28,.9)';
  roundRect(x, 8, 8, 496, 194, 44); x.fill();
  x.strokeStyle = color || '#2dd4bf'; x.lineWidth = 4; roundRect(x, 8, 8, 496, 194, 44); x.stroke();
  x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#f2f7fd'; x.font = '600 78px "IBM Plex Sans Arabic", system-ui, sans-serif';
  x.fillText(text, 256, 76);
  x.fillStyle = color || '#9fe8dd'; x.font = '600 60px "IBM Plex Sans Arabic", system-ui, sans-serif';
  x.fillText(sub || '', 256, 154);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
  sp.renderOrder = 20;
  sp.scale.set(2.45, 1.0, 1);
  return sp;
}

function person(color, opts) {
  opts = opts || {};
  var g = new THREE.Group();
  var skin = mat(opts.skin || 0xe3b493, { roughness: 0.86 });
  var shirtCol = opts.shirt || color || '#2dd4bf';
  var shirt = mat(shirtCol, { roughness: 0.66 });
  var trouser = mat(opts.trouser || 0x232f47, { roughness: 0.88 });
  var shoe = mat(0x14171d, { roughness: 0.55 });
  var hairCol = opts.hair || 0x191f2b;

  // ---- رجلين: فخد + ركبة + سمانة + جزمة ----
  [-1, 1].forEach(function (s) {
    var thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.26, 6, 14), trouser);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(s * 0.085, 0.50, -0.19); g.add(thigh);

    var knee = new THREE.Mesh(new THREE.SphereGeometry(0.077, 16, 12), trouser);
    knee.position.set(s * 0.085, 0.455, -0.335); g.add(knee);

    var shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.28, 6, 14), trouser);
    shin.position.set(s * 0.085, 0.25, -0.355); shin.rotation.x = 0.04; g.add(shin);

    var shoeM = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.075, 0.23), shoe);
    shoeM.position.set(s * 0.085, 0.045, -0.40); g.add(shoeM);
    var toe = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), shoe);
    toe.position.set(s * 0.085, 0.055, -0.505); toe.scale.set(0.9, 0.7, 1); g.add(toe);
  });

  // ---- حوض + حزام ----
  var hips = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.158, 0.2, 18), trouser);
  hips.position.y = 0.575; hips.scale.z = 0.82; g.add(hips);
  var belt = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.042, 18), mat(0x2a2018, { roughness: 0.6 }));
  belt.position.y = 0.665; belt.scale.z = 0.82; g.add(belt);
  var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.03, 0.016), mat(0xc9a227, { metalness: 0.6, roughness: 0.35 }));
  buckle.position.set(0, 0.665, -0.141); g.add(buckle);

  // ---- صدر (قميص) + كتفين ----
  var torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.172, 0.2, 8, 22), shirt);
  torso.position.y = 0.97; torso.scale.set(1, 1, 0.72); g.add(torso);

  // ياقة على شكل V
  [-1, 1].forEach(function (s) {
    var lapel = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.032, 0.018), mat(shirtCol, { roughness: 0.5 }));
    lapel.position.set(s * 0.043, 1.208, -0.082); lapel.rotation.z = s * 0.55; lapel.rotation.x = -0.22; g.add(lapel);
  });

  for (var b = 0; b < 4; b++) {
    var btn = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), mat(0xd9dfe8, { roughness: 0.3 }));
    btn.position.set(0, 1.075 - b * 0.072, -0.122); g.add(btn);
  }

  if (opts.tie) {
    var tie = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.22, 4), mat(0x1d3557, { roughness: 0.5 }));
    tie.position.set(0, 1.04, -0.128); tie.rotation.x = Math.PI; g.add(tie);
    var knot = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.038, 0.026), mat(0x1d3557, { roughness: 0.45 }));
    knot.position.set(0, 1.163, -0.126); g.add(knot);
  }

  // ---- دراعات: كتف + عضد + مرفق + ساعد + إيد ----
  [-1, 1].forEach(function (s) {
    var shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.054, 16, 12), shirt);
    shoulder.position.set(s * 0.172, 1.145, 0); g.add(shoulder);

    var upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.17, 6, 12), shirt);
    upper.position.set(s * 0.196, 1.01, -0.028); upper.rotation.x = 0.14; upper.rotation.z = s * 0.07; g.add(upper);

    var elbow = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), shirt);
    elbow.position.set(s * 0.206, 0.905, -0.06); g.add(elbow);

    var fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.19, 6, 12), shirt);
    fore.position.set(s * 0.21, 0.855, -0.175); fore.rotation.x = 1.16; g.add(fore);
    var cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 12), mat(shirtCol, { roughness: 0.5 }));
    cuff.position.set(s * 0.212, 0.815, -0.275); cuff.rotation.x = 1.16; g.add(cuff);

    var hand = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.032, 0.115), skin);
    hand.position.set(s * 0.214, 0.795, -0.315); hand.rotation.x = 0.08; g.add(hand);
    var thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.045, 4, 8), skin);
    thumb.position.set(s * 0.182, 0.795, -0.29); thumb.rotation.z = s * 0.9; g.add(thumb);
  });

  // ---- رقبة + راس + وش ----
  var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.056, 0.13, 14), skin);
  neck.position.y = 1.25; g.add(neck);

  var head = new THREE.Mesh(new THREE.SphereGeometry(0.133, 26, 20), skin);
  head.scale.set(0.92, 1.08, 0.96); head.position.y = 1.372; g.add(head);
  var jaw = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 16), skin);
  jaw.scale.set(0.86, 0.74, 0.92); jaw.position.set(0, 1.302, -0.012); g.add(jaw);

  [-1, 1].forEach(function (s) {
    var ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), skin);
    ear.position.set(s * 0.124, 1.366, 0.004); ear.scale.set(0.55, 1, 0.85); g.add(ear);
  });

  var eyeM = mat(0x201a17, { roughness: 0.35 });
  [-1, 1].forEach(function (s) {
    var eye = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 12, 10), eyeM);
    eye.position.set(s * 0.05, 1.373, -0.115); eye.scale.set(1.05, 0.75, 0.5); g.add(eye);
    var brow = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.0065, 0.008), mat(hairCol, { roughness: 0.9 }));
    brow.position.set(s * 0.05, 1.392, -0.113); brow.rotation.z = 0; g.add(brow);
  });
  var nose = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.03, 8), skin);
  nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.345, -0.12); g.add(nose);
  var mouth = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.008, 0.007), mat(0x8a5148, { roughness: 0.65 }));
  mouth.position.set(0, 1.302, -0.119); g.add(mouth);

  // ---- شعر ----
  var hairM = mat(hairCol, { roughness: 0.95 });
  var hair = new THREE.Mesh(new THREE.SphereGeometry(0.146, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.36), hairM);
  hair.position.set(0, 1.374, 0.004); hair.scale.set(0.97, 1.03, 1); g.add(hair);
  var hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.122, 22, 16), hairM);
  hairBack.position.set(0, 1.345, 0.045); hairBack.scale.set(1.0, 0.95, 0.92); g.add(hairBack);

  var shadow = new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; g.add(shadow);
  return g;
}

var USE_AVATAR = true; // أفاتار إنساني حقيقي (Quaternius - CC0) — واقف ورا مكتبه

/* فرق بسيط بين كل موظف: لون الجاكيت، الشعر، البشرة، والطول */
var LOOK = {
  acc: { coat: 0x2f7a6a, hair: 0x2b2118, skin: 0xd7a87e, h: 1.00 },
  pm:  { coat: 0x3f6fc4, hair: 0x17171c, skin: 0xe8bd97, h: 1.00 },
  con: { coat: 0xb07a3a, hair: 0x3b2a1c, skin: 0xcf9d72, h: 1.00 },
  cli: { coat: 0x7a5cc4, hair: 0x4a2f1d, skin: 0xf0c9a4, h: 1.00 },
  ops: { coat: 0x4f9a5e, hair: 0x241a12, skin: 0xd3a077, h: 1.00 },
  sup: { coat: 0xb85c7a, hair: 0x2a1b14, skin: 0xecc39c, h: 0.96 },
  gm:  { coat: 0x1b2b46, hair: 0x241a14, skin: 0xecc39c, h: 1.11 }
};

function tintAvatar(obj, member) {
  var L = LOOK[member.id] || LOOK.acc;
  obj.traverse(function (o) {
    if (!o.isMesh) return;
    var nm = String(o.name || '');
    function fix(m) {
      var c = m.clone();
      if (nm.indexOf('Suit_Legs') === 0) c.color = new THREE.Color(0x22304a);       // بنطلون
      else if (nm.indexOf('Suit_Feet') === 0) c.color = new THREE.Color(0x14171d);  // جزمة
      else if (nm.indexOf('Suit_Body_1') === 0) c.color = new THREE.Color(L.coat);  // جاكيت بلون الموظف
      else if (nm.indexOf('Suit_Body_2') === 0) c.color = new THREE.Color(0xf3f7fc); // قميص أبيض
      else if (nm.indexOf('Suit_Body_3') === 0) c.color = new THREE.Color(member.id === 'gm' ? 0xb9913f : (member.id === 'acc' ? 0x1d3557 : 0x263445)); // كرافتة (نرمين ذهبي)
      else if (nm.indexOf('Suit_Body_4') === 0) c.color = new THREE.Color(L.skin);
      else if (nm.indexOf('Suit_Head_1') === 0) c.color = new THREE.Color(L.skin);
      else if (nm.indexOf('Suit_Head_2') === 0) c.color = new THREE.Color(L.hair);
      else if (nm.indexOf('Suit_Head_3') === 0) c.color = new THREE.Color(L.hair);
      return c;
    }
    o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material);
    o.frustumCulled = false;
  });
}

function avatarBuffer() {
  var b64 = window.__AVATAR_GLB_GZ__ || '';
  if (!b64 || !window.DecompressionStream) return Promise.reject(new Error('avatar data missing'));
  var raw = atob(b64), bytes = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

function buildAvatar(gltf, rec, i, root, pickables) {
  var obj = skClone(gltf.scene);
  obj.rotation.y = (rec.faceYaw === undefined ? Math.PI : rec.faceYaw);
  var L = LOOK[rec.m.id] || LOOK.acc;
  obj.scale.setScalar(L.h || 1);
  tintAvatar(obj, rec.m);
  var g = new THREE.Group();
  g.position.set(rec.slot.x, rec.base || 0, rec.slot.z + (rec.dz === undefined ? 0.62 : rec.dz));
  g.userData.memberId = rec.memberId;
  g.add(obj);
  root.add(g);
  root.updateMatrixWorld(true);
  if (rec.group && rec.group.parent) rec.group.parent.remove(rec.group);
  rec.body = g;
  rec.avatar = obj;
  rec.rig = rigOf(obj);
  var pk = PROP_KIND[rec.m.id];
  if (pk) {
    if (rec.rig.elbowR) rec.rig.elbowR.rotation.x = -1.0;   // الساعد يطلع قدام شوية: الحاجة تبقى مقفولة في الكف
    rec.prop = makeProp(pk); g.add(rec.prop); placeProp(rec);
  }
  pickables[i] = g;
  if (!S.avatarDebug) S.avatarDebug = obj;
}

function loadAvatars(people, root, pickables) {
  avatarBuffer().then(function (buf) {
    new GLTFLoader().parse(buf, '', function (gltf) {
      try {
        people.forEach(function (rec, i) { buildAvatar(gltf, rec, i, root, pickables); });
        S.avatarReady = true;
        window.__avatarErr = 'ok';
      } catch (e) {
        window.__avatarErr = 'build: ' + (e && e.message ? e.message : e);
      }
    }, function (e) { window.__avatarErr = 'parse: ' + (e && e.message ? e.message : e); });
  }).catch(function (e) { window.__avatarErr = 'data: ' + (e && e.message ? e.message : e); });
}


function namePlate(name, role) {
  var c = document.createElement('canvas'); c.width = 512; c.height = 176;
  var g = c.getContext('2d');
  g.clearRect(0, 0, 512, 176);
  var r = 26;
  g.beginPath();
  g.moveTo(8 + r, 8); g.lineTo(504 - r, 8); g.quadraticCurveTo(504, 8, 504, 8 + r);
  g.lineTo(504, 168 - r); g.quadraticCurveTo(504, 168, 504 - r, 168);
  g.lineTo(8 + r, 168); g.quadraticCurveTo(8, 168, 8, 168 - r);
  g.lineTo(8, 8 + r); g.quadraticCurveTo(8, 8, 8 + r, 8); g.closePath();
  var grad = g.createLinearGradient(0, 0, 0, 176);
  grad.addColorStop(0, '#16233a'); grad.addColorStop(1, '#0b1524');
  g.fillStyle = grad; g.fill();
  g.strokeStyle = 'rgba(45,212,191,0.55)'; g.lineWidth = 4; g.stroke();
  g.textAlign = 'center'; g.direction = 'rtl';
  g.fillStyle = '#eef5ff'; g.font = '700 62px "Segoe UI", Tahoma, Arial, sans-serif';
  g.fillText(name, 256, 82);
  g.fillStyle = '#8fa8c4'; g.font = '500 36px "Segoe UI", Tahoma, Arial, sans-serif';
  g.fillText(role || '', 256, 136);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  var m = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.35), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  return m;
}

function desk(screenColor) {
  var g = new THREE.Group();
  var top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 1.0), mat(0xe7edf5, { roughness: 0.42, metalness: 0.08 }));
  top.position.y = 0.75; g.add(top);
  // حرف معدني رفيع تحت السطح: شكل أنضف من البلوك الأبيض
  var edge = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.035, 0.96), mat(0x8f9db2, { roughness: 0.35, metalness: 0.55 }));
  edge.position.y = 0.705; g.add(edge);
  var steel = mat(0x39445a, { roughness: 0.45, metalness: 0.5 });
  [[-0.84, -0.40], [0.84, -0.40], [-0.84, 0.40], [0.84, 0.40]].forEach(function (p) {
    var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.71, 10), steel);
    leg.position.set(p[0], 0.355, p[1]); g.add(leg);
  });
  var rail = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.05, 0.05), steel);
  rail.position.set(0, 0.12, 0.40); g.add(rail);
  var rail2 = rail.clone(); rail2.position.z = -0.40; g.add(rail2);
  var monitor = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.48, 0.05), mat(0x141c2b));
  monitor.position.set(0, 1.06, -0.24); monitor.rotation.x = -0.1; g.add(monitor);
  var screen = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), new THREE.MeshBasicMaterial({ color: (screenColor || 0x2dd4bf) }));
  screen.position.set(0, 1.06, -0.21); screen.rotation.x = -0.1; g.add(screen);
  var stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.18, 8), mat(0x2a3546));
  stand.position.set(0, 0.83, -0.24); g.add(stand);
  var kb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.18), mat(0x2a3546));
  kb.position.set(0, 0.79, 0.12); g.add(kb);
  return g;
}

function plant() {
  var g = new THREE.Group();
  var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 12), mat(0xc2745a, { roughness: 0.9 }));
  pot.position.y = 0.17; g.add(pot);
  var leaf = mat(0x2f8f5b, { roughness: 0.85 });
  [[0, 0.62, 0, 0.3], [0.13, 0.52, 0.1, 0.22], [-0.12, 0.55, -0.08, 0.2], [0.05, 0.78, -0.1, 0.18]].forEach(function (p) {
    var b = new THREE.Mesh(new THREE.SphereGeometry(p[3], 12, 10), leaf);
    b.position.set(p[0], p[1], p[2]); g.add(b);
  });
  return g;
}

function chair() {
  var g = new THREE.Group();
  var uph = mat(0x2f3b52, { roughness: 0.85 });
  var seat = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.09, 16), uph);
  seat.position.y = 0.45; g.add(seat);
  var back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.46, 0.07), uph);
  back.position.set(0, 0.72, 0.23); back.rotation.x = 0.12; g.add(back);
  var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.40, 10), mat(0x2b3446, { metalness: 0.5, roughness: 0.4 }));
  pole.position.y = 0.24; g.add(pole);
  var base = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.06, 10), mat(0x2b3446, { metalness: 0.5, roughness: 0.4 }));
  base.position.y = 0.05; g.add(base);
  for (var a = 0; a < 5; a++) {
    var arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.05), mat(0x2b3446, { metalness: 0.5, roughness: 0.45 }));
    var th = a * Math.PI * 2 / 5;
    arm.position.set(Math.cos(th) * 0.13, 0.05, Math.sin(th) * 0.13);
    arm.rotation.y = -th; g.add(arm);
  }
  return g;
}

/* شاشة العرض: شعار السويدي مرسوم على كانفس بدقة عالية — نضيف في أي زووم */
function screenTexture() {
  var c = document.createElement('canvas');
  c.width = 1280; c.height = 720;
  var g = c.getContext('2d');
  var bg = g.createLinearGradient(0, 0, 0, c.height);
  bg.addColorStop(0, '#10233b'); bg.addColorStop(0.55, '#0c1a2d'); bg.addColorStop(1, '#0a1424');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  var gl = g.createRadialGradient(c.width / 2, c.height * 0.42, 40, c.width / 2, c.height * 0.42, c.width * 0.62);
  gl.addColorStop(0, 'rgba(120,180,255,0.20)'); gl.addColorStop(1, 'rgba(120,180,255,0)');
  g.fillStyle = gl; g.fillRect(0, 0, c.width, c.height);
  // شريط علوي رفيع بلون العلامة
  g.fillStyle = '#c8102e'; g.fillRect(0, 0, c.width, 10);
  // الشعار: مربع أحمر + الاسم اللاتيني + العربي
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffffff';
  g.font = '700 128px Arial, Helvetica, sans-serif';
  if ('letterSpacing' in g) g.letterSpacing = '14px';
  g.fillText('ELSEWEDY', c.width / 2, c.height * 0.40);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.fillStyle = '#e6eefb';
  g.font = '700 92px "Segoe UI", Tahoma, Arial, sans-serif';
  g.fillText('السويدي', c.width / 2, c.height * 0.60);
  // خط فاصل + سطر صغير
  g.fillStyle = 'rgba(200,16,46,0.9)'; g.fillRect(c.width / 2 - 120, c.height * 0.705, 240, 5);
  g.fillStyle = 'rgba(214,228,245,0.72)';
  g.font = '500 38px "Segoe UI", Tahoma, Arial, sans-serif';
  g.fillText('مكتب مسار — نقل وحركة وأنظمة', c.width / 2, c.height * 0.80);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function glowTexture() {
  var c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  var g = c.getContext('2d');
  var rg = g.createRadialGradient(128, 128, 10, 128, 128, 126);
  rg.addColorStop(0, 'rgba(150,200,255,0.55)');
  rg.addColorStop(0.45, 'rgba(120,175,255,0.18)');
  rg.addColorStop(1, 'rgba(120,175,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ظل ناعم تحت المكتب والكرسي: بيثبتهم على الأرض بدل ما يبانوا طايرة */
var _shadowTex = null;
function shadowTexture() {
  if (_shadowTex) return _shadowTex;
  var c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  var g = c.getContext('2d');
  var rg = g.createRadialGradient(128, 128, 6, 128, 128, 124);
  rg.addColorStop(0, 'rgba(4,9,18,0.55)');
  rg.addColorStop(0.55, 'rgba(4,9,18,0.22)');
  rg.addColorStop(1, 'rgba(4,9,18,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  _shadowTex = new THREE.CanvasTexture(c);
  return _shadowTex;
}
function contactShadow(w, d) {
  var m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.9 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.015;
  m.renderOrder = 2;
  return m;
}

function build(members) {
  PLATES = [];
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1220);
  scene.fog = new THREE.Fog(0x0a1220, 26, 46);

  scene.add(new THREE.HemisphereLight(0xdfefff, 0x1a2436, 1.15));
  var d1 = new THREE.DirectionalLight(0xfff4e6, 1.35); d1.position.set(7, 13, 9);
  d1.castShadow = true;
  d1.shadow.mapSize.set(1024, 1024);
  d1.shadow.camera.left = -9; d1.shadow.camera.right = 9;
  d1.shadow.camera.top = 9; d1.shadow.camera.bottom = -9;
  d1.shadow.camera.near = 1; d1.shadow.camera.far = 40;
  d1.shadow.bias = -0.0016; d1.shadow.radius = 3;
  scene.add(d1);
  var fill = new THREE.DirectionalLight(0x9fc0ff, 0.35); fill.position.set(-6, 5, 7); scene.add(fill);
  var d2 = new THREE.DirectionalLight(0x2dd4bf, 0.55); d2.position.set(-8, 6, -6); scene.add(d2);
  // إضاءة دافئة خفيفة فوق نص الغرفة: بترفع الإحساس وتفصل الأشخاص عن الأرض
  var warm = new THREE.PointLight(0xffe6c4, 0.45, 12, 2); warm.position.set(0.5, 4.6, 1.2); scene.add(warm);

  var root = new THREE.Group(); root.rotation.y = 0.44; scene.add(root);

  var floor = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.3, 10.0), mat(0x17233a, { roughness: 0.95 }));
  floor.position.y = -0.15; root.add(floor);

  var rug = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.04, 4.6), mat(0x1f3350, { roughness: 1 }));
  rug.position.set(0, 0.02, 1.5); root.add(rug);

  var wallMat = mat(0x121d31, { roughness: 0.95 });
  var back = new THREE.Mesh(new THREE.BoxGeometry(15.0, 5, 0.3), wallMat);
  back.position.set(0, 2.5, -4.95); root.add(back);
  var side = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5, 10.0), wallMat);
  side.position.set(7.35, 2.5, 0); root.add(side);

  /* ---- شاشة العرض على الحيطة: إطار + شعار السويدي (رسم متجهي نضيف) + إضاءة خفيفة ---- */
  var scrTex = screenTexture();
  var bezel = new THREE.Mesh(new THREE.BoxGeometry(4.62, 2.66, 0.1), mat(0x0b1420, { roughness: 0.6, metalness: 0.35 }));
  bezel.position.set(0, 3.0, -4.74); root.add(bezel);
  var panel = new THREE.Mesh(new THREE.PlaneGeometry(4.42, 2.48), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }));
  panel.position.set(0, 3.0, -4.68); root.add(panel);
  var spillTex = glowTexture();
  var spill = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 4.4), new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.position.set(0, 3.0, -4.79); root.add(spill);
  var scrLight = new THREE.PointLight(0x9fd0ff, 0.55, 7, 2);
  scrLight.position.set(0, 2.95, -4.05); root.add(scrLight);

  var pickables = [], people = [];
  var slots = [
    { x: -6.45, z: -2.5 }, { x: -4.30, z: -2.5 }, { x: -2.15, z: -2.5 },
    { x: 2.15, z: -2.5 }, { x: 4.30, z: -2.5 }, { x: 6.45, z: -2.5 }
  ];
  members.forEach(function (m, i) {
    if (m.id === 'gm') {
      var GMX = 0, GMZ = -2.9, GY = 0.34;
      var plat = new THREE.Mesh(new THREE.BoxGeometry(2.05, GY, 1.25), mat(0x1b2434, { roughness: 0.85 }));
      plat.position.set(GMX, GY / 2, GMZ); root.add(plat);
      var trim = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.05, 1.35), mat(0xb9913f, { roughness: 0.4, metalness: 0.6 }));
      trim.position.set(GMX, GY + 0.02, GMZ); root.add(trim);
      var rug = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.03, 1.6), mat(0x2b3552, { roughness: 1 }));
      rug.position.set(GMX, 0.03, GMZ - 0.05); root.add(rug);
      var step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.45), mat(0x22304a, { roughness: 0.9 }));
      step.position.set(GMX, 0.06, GMZ + 0.95); root.add(step);
      var gb = badge('gm', m.color); gb.scale.set(0.34, 0.34, 1); gb.position.set(GMX + 1.02, GY + 0.86, GMZ - 0.10); root.add(gb);
      var gp = person(m.color, { shirt: '#f4f7fb', tie: true });
      gp.position.set(GMX, GY, GMZ); gp.rotation.y = Math.PI;
      gp.userData.memberId = m.id; root.add(gp);
      var glb = null;
      pickables.push(gp);
      people.push({ group: gp, base: GY, baseY: GY, phase: 0.4, memberId: m.id, label: glb, row: 'front', slot: { x: GMX, z: GMZ }, dz: 0, faceYaw: Math.PI, gm: true, homeX: GMX, homeZ: GMZ, homeYaw: Math.PI, mode: 'idle', nextWalk: 6, yaw: Math.PI, pi: 0, path: [], m: m });
      return;
    }
    var s = slots[i] || { x: 0, z: 0 };
    var d = desk(m.color); d.position.set(s.x, 0, s.z); d.scale.setScalar(0.94); root.add(d);
    var shD = contactShadow(2.5, 1.6); shD.position.set(s.x, 0.015, s.z); root.add(shD);
    var np = namePlate(m.name, m.role);
    np.position.set(s.x + 0.80, 0.90, s.z + 0.34);
    np.rotation.set(-0.16, 0, 0);
    np.renderOrder = 5;
    root.add(np);
    var bd = badge(m.id, m.color);
    bd.position.set(s.x + 0.72, 1.0, s.z + 0.3);
    root.add(bd);
    var ch = chair(); ch.position.set(s.x, 0, s.z + 0.92); root.add(ch);
    var shC = contactShadow(1.0, 1.0); shC.position.set(s.x, 0.016, s.z + 0.92); root.add(shC);
    var p = person(m.color || '#2dd4bf', { shirt: m.id === 'acc' ? '#f4f7fb' : m.color, tie: m.id === 'acc' });
    p.position.set(s.x, 0, s.z + 0.72);
    p.rotation.y = Math.PI;
    p.userData.memberId = m.id;
    root.add(p);
    var lb = null; // اللافتات بقت DOM فوق الكانفس عشان متتراكبش
    pickables.push(p);
    people.push({ group: p, base: p.position.y, baseY: 0, phase: i * 1.3, memberId: m.id, label: lb, row: 'back', slot: s, dz: 0.62, homeX: s.x, homeZ: s.z + 0.62, homeYaw: Math.PI, mode: 'idle', nextWalk: 3 + i * 1.6, yaw: Math.PI, pi: 0, path: [], m: m });
  });

  [[-6.9, 4.3], [6.9, 4.3], [-6.9, -4.4], [6.9, -4.4]].forEach(function (p) {
    var pl = plant(); pl.position.set(p[0], 0, p[1]); root.add(pl);
  });

  var tbl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.1), mat(0xe7edf5, { roughness: 0.42, metalness: 0.08 }));
  tbl.position.set(0, 0.42, 2.6); root.add(tbl);
  var tblEdge = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.035, 1.06), mat(0x8f9db2, { roughness: 0.35, metalness: 0.55 }));
  tblEdge.position.set(0, 0.375, 2.6); root.add(tblEdge);
  [[-1.1, 2.35], [1.1, 2.35], [-1.1, 2.85], [1.1, 2.85]].forEach(function (q) {
    var lg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.38, 10), mat(0x39445a, { roughness: 0.45, metalness: 0.5 }));
    lg.position.set(q[0], 0.19, q[1]); root.add(lg);
  });
  var shT = contactShadow(3.1, 1.6); shT.position.set(0, 0.014, 2.6); root.add(shT);
  [[-2.0, 3.6], [2.0, 3.6]].forEach(function (q) {
    var pf = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.42, 16), mat(0x2f3b52, { roughness: 0.9 }));
    pf.position.set(q[0], 0.21, q[1]); root.add(pf);
    var sh = contactShadow(1.2, 1.2); sh.position.set(q[0], 0.014, q[1]); root.add(sh);
  });
  var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), new THREE.MeshBasicMaterial({ color: 0xffe6b0 }));
  lamp.position.set(0, 3.9, 1.4); root.add(lamp);
  var wire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), mat(0x2a3546));
  wire.position.set(0, 4.4, 0); root.add(wire);

  if (USE_AVATAR) loadAvatars(people, root, pickables);
  return { scene: scene, pickables: pickables, people: people, root: root };
}

function sizeOf(el) {
  var w = el.clientWidth || 360, h = el.clientHeight || 320;
  return { w: w, h: h };
}

function fitCamera() {
  if (!S.camera || !S.el || S.locked) return;
  var s = sizeOf(S.el);
  var aspect = s.w / s.h;
  S.renderer.setSize(s.w, s.h, false);
  placeCamera();
  S.camera.updateMatrixWorld(true);
  var halfH = Math.max(4.6, 5.9 / aspect), halfW = halfH * aspect, cx = 0, cy = 0;
  var box = null;
  try { box = new THREE.Box3().setFromObject(S.root || S.scene); } catch (e) { box = null; }
  if (box && isFinite(box.min.x) && !box.isEmpty()) {
    var inv = new THREE.Matrix4().copy(S.camera.matrixWorld).invert();
    var mn = box.min, mx = box.max, v = new THREE.Vector3();
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (var i = 0; i < 8; i++) {
      v.set(i & 1 ? mx.x : mn.x, i & 2 ? mx.y : mn.y, i & 4 ? mx.z : mn.z);
      v.applyMatrix4(inv);
      if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
      if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    }
    cx = (minX + maxX) / 2; cy = (minY + maxY) / 2;
    var rw = (maxX - minX) / 2, rh = (maxY - minY) / 2;
    var need = Math.max(rh, rw / aspect);   // مفيش قص لأي جزء من المكتب
    halfH = Math.max(2.2, need / 0.9);      // المكتب يملا ~90% من المحور الأضيق
    halfW = halfH * aspect;
  }
  S.camera.left = cx - halfW; S.camera.right = cx + halfW;
  S.camera.top = cy + halfH; S.camera.bottom = cy - halfH;
  S.camera.updateProjectionMatrix();
}

function placeCamera() {
  var t = S.camTarget || { x: 0, y: 1.25, z: 0.1 };
  var r = S.camTarget ? 4.6 : 14.0, y = S.camTarget ? 3.0 : 19.5;
  S.camera.position.set(t.x + Math.sin(S.az) * r, y, t.z + Math.cos(S.az) * r);
  S.camera.lookAt(t.x, t.y, t.z);
}

/* ---------- حركة الموظفين في المكتب ---------- */
var CORR = -0.35;
var WALK_SPEED = 0.8;
var PLATES = [];
var WALK_MAX = 0;   // المشهد ساكن دلوقتي: مفيش حد يسيب مكتبه
S.walkers = 0;
S.lastT = 0;

var ARM_DOWN = 3.25;   // الإيد تنزل جنب الجسم طبيعي (مش T-pose)
function rigOf(obj) {
  var r = { legL: null, legR: null, armL: null, armR: null, head: null };
  obj.traverse(function (o) {
    if (!o.isBone) return;
    if (/^UpperLeg[._]?L$/i.test(o.name)) r.legL = o;
    else if (/^UpperLeg[._]?R$/i.test(o.name)) r.legR = o;
    else if (/^UpperArm[._]?L$/i.test(o.name)) { if (!r.armL) r.armL = o; }
    else if (/^UpperArm[._]?R$/i.test(o.name)) { if (!r.armR) r.armR = o; }
    else if (o.name === 'Head') r.head = o;
    else if (o.name === 'WristR') r.wrist = o;
    else if (/^LowerArm[._]?R$/i.test(o.name)) r.elbowR = o;
    else if (/^LowerArm[._]?L$/i.test(o.name)) r.elbowL = o;
    else if (/^(Index|Middle|Ring|Pinky|Thumb)[123][LR]$/.test(o.name)) { r.fingers = r.fingers || []; r.fingers.push(o); }
  });
  if (!r.armL || !r.armR) {
    obj.traverse(function (o) {
      if (!o.isBone) return;
      if (!r.armL && /^(Arm|Shoulder)[._]?L$/i.test(o.name)) r.armL = o;
      if (!r.armR && /^(Arm|Shoulder)[._]?R$/i.test(o.name)) r.armR = o;
    });
  }
  if (r.armL) { r.armL.rotation.z = ARM_DOWN; r.armLBase = ARM_DOWN; }
  if (r.armR) { r.armR.rotation.z = -ARM_DOWN; r.armRBase = -ARM_DOWN; }
  if (r.fingers) r.fingers.forEach(function (f) { f.rotation.z = (f.name.indexOf('L') > -1 ? -0.55 : 0.55); });
  return r;
}

function easeAngle(a, b, k) {
  var d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}

function pathTo(from, to, fromFront, toFront) {
  var pts = [];
  if (fromFront) { pts.push({ x: 0, z: from.z }); pts.push({ x: 0, z: CORR }); }
  else { pts.push({ x: from.x, z: CORR }); }
  if (toFront) {
    pts.push({ x: 0, z: to.z });
    pts.push({ x: to.x - 0.95, z: to.z });
  } else {
    pts.push({ x: to.x + 0.95, z: CORR });
    pts.push({ x: to.x + 0.95, z: to.z });
  }
  return pts;
}

function startWalk(p, t) {
  if (WALK_MAX < 1) return;
  var pool = S.people.filter(function (q) { return q !== p && !q.gm; });
  var to = pool[Math.floor(Math.random() * pool.length)];
  var out = pathTo({ x: p.homeX, z: p.homeZ }, { x: to.homeX, z: to.homeZ }, p.row === 'front', to.row === 'front');
  var back = out.slice().reverse();
  back.push({ x: p.homeX, z: p.homeZ });
  p.path = out; p.backPath = back; p.pi = 0; p.mode = 'walk'; p.phase = 'out';
  p.talkTo = to; p.counted = true; p.yaw = p.homeYaw;
  S.walkers++;
}

function startPace(p, t) {
  var side = (p.paceDir = -(p.paceDir || 1));
  p.path = [{ x: p.homeX + 0.62 * side, z: p.homeZ - 0.12 * side }];
  p.backPath = [{ x: p.homeX, z: p.homeZ }];
  p.pi = 0; p.mode = 'walk'; p.phase = 'out'; p.talkTo = null; p.counted = false;
}

function arrive(p, t) {
  var bg = p.body || p.group;
  if (p.phase === 'out' && p.talkTo) {
    p.mode = 'talk';
    p.talkUntil = t + 3.2 + Math.random() * 3.0;
    var dx = p.talkTo.homeX - bg.position.x, dz = p.talkTo.homeZ - bg.position.z;
    p.talkYaw = Math.atan2(-dx, -dz);
    p.talkTo = null;
    return;
  }
  p.mode = 'idle';
  bg.position.x = p.homeX; bg.position.z = p.homeZ;
  p.yaw = p.homeYaw;
  p.nextWalk = t + 6 + Math.random() * 9;
  if (p.counted) { p.counted = false; S.walkers = Math.max(0, S.walkers - 1); }
}

function holdArms(p, az, k) {
  var r = p.rig; if (!r) return;
  if (r.armL) {
    var zl = (r.armLBase === undefined ? ARM_DOWN : r.armLBase) - (az || 0);
    r.armL.rotation.z += (zl - r.armL.rotation.z) * k;
  }
  if (r.armR) {
    var zr = (r.armRBase === undefined ? -ARM_DOWN : r.armRBase) + (az || 0) * 0.35;
    r.armR.rotation.z += (zr - r.armR.rotation.z) * k;
  }
}

function setLimb(p, legL, legR, armL, armR, k) {
  var r = p.rig; if (!r) return;
  if (r.legL) r.legL.rotation.x += (legL - r.legL.rotation.x) * k;
  if (r.legR) r.legR.rotation.x += (legR - r.legR.rotation.x) * k;
  if (r.armL) r.armL.rotation.x += (armL - r.armL.rotation.x) * k;
  if (r.armR) r.armR.rotation.x += (armR - r.armR.rotation.x) * k;
}

function stepPerson(p, t, dt) {
  var bg = p.body || p.group;
  if (!bg) return;
  var base = p.body ? (p.baseY || 0) : p.base;

  if (p.mode === 'walk') {
    var wp = p.path[p.pi];
    if (!wp) { arrive(p, t); }
    else {
      var dx = wp.x - bg.position.x, dz = wp.z - bg.position.z;
      var dist = Math.sqrt(dx * dx + dz * dz);
      var step = WALK_SPEED * dt * (p.gm ? 0.22 : 1);
      if (dist <= step || dist < 0.03) {
        bg.position.x = wp.x; bg.position.z = wp.z;
        p.pi++;
        if (p.pi >= p.path.length) arrive(p, t);
      } else {
        bg.position.x += (dx / dist) * step;
        bg.position.z += (dz / dist) * step;
        p.yaw = easeAngle(p.yaw, Math.atan2(-dx, -dz), Math.min(1, dt * 9));
      }
      p.anim = (p.anim || 0) + dt * (p.gm ? 4.6 : 8.2);
      var sw = Math.sin(p.anim) * (p.gm ? 0.3 : 0.62);
      setLimb(p, sw, -sw, -sw * 0.55, sw * 0.55, Math.min(1, dt * 14));
      holdArms(p, 0, Math.min(1, dt * 10));
      bg.rotation.y = p.yaw;
      bg.position.y = base + Math.abs(Math.sin(p.anim)) * 0.035;
    }
  } else if (p.mode === 'talk') {
    setLimb(p, 0, 0, 0, 0, Math.min(1, dt * 6));
    holdArms(p, 0, Math.min(1, dt * 6));
    bg.rotation.y = easeAngle(bg.rotation.y, (p.talkYaw || p.homeYaw) + Math.sin(t * 1.1 + p.phase) * 0.07, Math.min(1, dt * 4));
    bg.position.y = base + Math.sin(t * 1.7 + p.phase) * 0.012;
    if (p.rig && p.rig.head) p.rig.head.rotation.y = Math.sin(t * 1.5 + p.phase) * 0.16;
    if (t > p.talkUntil) { p.path = p.backPath; p.pi = 0; p.mode = 'walk'; p.phase = 'back'; }
  } else {
    if (!p.idleUntil || t > p.idleUntil) {
      var kinds = ['papers', 'turn', 'shift', 'papers2', 'turn'];
      p.idleKind = kinds[Math.floor(Math.random() * kinds.length)];
      p.idleUntil = t + 5 + Math.random() * 5;
    }
    var kind = p.idleKind || 'turn';
    var ax = 0, az = 0, headX = 0, sway = 0.09, lean = 0;
    if (kind === 'papers') { headX = 0.2; ax = -0.3; az = 0.1; sway = 0.05; }
    else if (kind === 'papers2') { headX = 0.12; ax = -0.18; az = 0.05; sway = 0.06; }
    else if (kind === 'shift') { lean = Math.sin(t * 1.1 + p.phase) * 0.04; sway = 0.035; }
    var kk = Math.min(1, dt * 3.2);
    setLimb(p, 0, 0, ax, 0, kk);
    holdArms(p, az, kk);
    if (p.rig && p.rig.head) {
      p.rig.head.rotation.x += (headX - p.rig.head.rotation.x) * kk;
      p.rig.head.rotation.y = Math.sin(t * 0.5 + p.phase * 1.7) * 0.26;
    }
    bg.rotation.y = easeAngle(bg.rotation.y, p.homeYaw + Math.sin(t * 0.45 + p.phase) * sway, Math.min(1, dt * 2.5));
    bg.rotation.z = lean;
    bg.position.y = base + Math.sin(t * 1.4 + p.phase) * 0.02;
  }
  if (p.prop) placeProp(p);
}

/* ---------- لافتات DOM فوق الكانفس: مفيش تراكب ---------- */
var _v = null;
function makeLabels(el) {
  var layer = document.createElement('div');
  layer.className = 'o3d-labels';
  el.appendChild(layer);
  S.labelLayer = layer;
  S.hoverId = null;
  S.people.forEach(function (p) {
    var d = document.createElement('div');
    d.className = 'o3d-label';
    d.dir = 'rtl';
    d.style.borderColor = p.m.color;
    d.innerHTML = '<b>' + p.m.name + '</b><i>' + (p.gm ? 'المديرة العامة' : (p.m.role || '')) + '</i>';
    layer.appendChild(d);
    d.style.display = 'none';
    p.dom = d;
    d.classList.add('full');
    p.wFull = d.offsetWidth || 96; p.hFull = d.offsetHeight || 34;
    d.classList.remove('full'); d.classList.add('mini');
    p.wMini = d.offsetWidth || 54; p.hMini = d.offsetHeight || 20;
    d.classList.remove('mini');
  });
  var cvs = S.renderer.domElement;
  cvs.addEventListener('pointermove', function (e) {
    var id = pick(e.clientX, e.clientY);
    S.hoverId = id;
  });
  cvs.addEventListener('pointerleave', function () { S.hoverId = null; });
}

function updateLabels() {
  if (!S.labelLayer || !S.camera || !S.people.length) return;
  if (S.labelsHidden) { S.people.forEach(function (p) { if (p.dom) p.dom.style.display = 'none'; }); return; }
  if (!_v) _v = new THREE.Vector3();
  var w = S.el.clientWidth || 360, h = S.el.clientHeight || 320;
  var list = [];
  for (var i = 0; i < S.people.length; i++) {
    var p = S.people[i], bg = p.body || p.group;
    if (!bg) continue;
    var sx0 = (p.slot ? p.slot.x : 0), sz0 = (p.slot ? p.slot.z : 0);
    var sgn = sx0 >= 0 ? 1 : -1;
    var ax = sx0 + sgn * (p.gm ? 1.12 : 0.96);
    var az2 = sz0 + (p.gm ? 0.58 : 0.50);
    _v.set(ax, (p.baseY || 0) + 0.86, az2);
    if (S.root) S.root.localToWorld(_v); else bg.localToWorld(_v);
    _v.project(S.camera);
    if (_v.z > 1 || _v.z < -1) { if (p.dom) p.dom.style.display = 'none'; continue; }
    var sx = (_v.x * 0.5 + 0.5) * w, sy = (-_v.y * 0.5 + 0.5) * h;
    if (sx < -40 || sx > w + 40 || sy < -30 || sy > h + 40) { if (p.dom) p.dom.style.display = 'none'; continue; }
    list.push({ p: p, x: sx, y: sy, z: _v.z });
  }
  list.sort(function (a, b) { return a.z - b.z; });   // الأقرب للكاميرا الأول
  var placed = [];
  function hits(x, y, lw, lh) {
    var r = { x1: x - lw / 2 - 3, x2: x + lw / 2 + 3, y1: y - lh - 3, y2: y + 3 };
    for (var k = 0; k < placed.length; k++) {
      var q = placed[k];
      if (r.x1 < q.x2 && r.x2 > q.x1 && r.y1 < q.y2 && r.y2 > q.y1) return true;
    }
    return false;
  }
  for (var j = 0; j < list.length; j++) {
    var it = list[j], p2 = it.p, d = p2.dom;
    if (!d) continue;
    var full = true;
    var lw = full ? p2.wFull : p2.wMini, lh = full ? p2.hFull : p2.hMini;
    if (full) { d.classList.add('full'); d.classList.remove('mini'); }
    else { d.classList.add('mini'); d.classList.remove('full'); }
    var x = Math.min(w - lw / 2 - 4, Math.max(lw / 2 + 4, it.x));
    var y = it.y;
    var tries = 0;
    while (hits(x, y, lw, lh) && tries < 7) { y -= (lh + 5); tries++; }
    if (y - lh < 2 || hits(x, y, lw, lh)) {
      if (full && j > 1) { lw = p2.wMini; lh = p2.hMini; d.classList.add('mini'); d.classList.remove('full'); y = it.y; tries = 0; while (hits(x, y, lw, lh) && tries < 7) { y -= (lh + 5); tries++; } }
      if (y - lh < 2 || hits(x, y, lw, lh)) { d.style.display = 'none'; continue; }
    }
    d.style.display = 'block';
    d.style.transform = 'translate(-50%,-100%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    placed.push({ x1: x - lw / 2 - 3, x2: x + lw / 2 + 3, y1: y - lh - 3, y2: y + 3 });
  }
}

/* ---------- حاجة في الإيد ---------- */
var PROP_KIND = { con: 'clipboard', cli: 'folder', acc: 'tablet', ops: 'papers', sup: 'notebook', pm: 'slimfolder', gm: 'slimfolder' };
function makeProp(kind) {
  var g = new THREE.Group();
  var dark = mat(0x1b2434, { roughness: 0.7 });
  var white = mat(0xf3f7fc, { roughness: 0.9 });
  var card = mat(0xd8e2ee, { roughness: 0.9 });
  if (kind === 'clipboard') {
    var b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.012), mat(0x8b6a44, { roughness: 0.85 })); g.add(b);
    var pp = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.26, 0.006), white); pp.position.z = 0.010; g.add(pp);
    var cl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.018), mat(0x9aa7b8, { roughness: 0.35, metalness: 0.5 })); cl.position.set(0, 0.145, 0.012); g.add(cl);
  } else if (kind === 'folder') {
    var f = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.02), mat(0x2f6fd0, { roughness: 0.75 })); g.add(f);
    var tab = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.021), card); tab.position.set(0.06, 0.165, 0); g.add(tab);
  } else if (kind === 'slimfolder') {
    var sf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.012), mat(0x8a6f2f, { roughness: 0.6 })); g.add(sf);
  } else if (kind === 'tablet') {
    var t = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.29, 0.014), dark); g.add(t);
    var scr = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.25, 0.004), new THREE.MeshBasicMaterial({ color: 0x2f6f8f })); scr.position.z = 0.009; g.add(scr);
  } else if (kind === 'notebook') {
    var n = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.03), mat(0x7a2f3a, { roughness: 0.8 })); g.add(n);
    var pg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.23, 0.004), white); pg.position.z = 0.017; g.add(pg);
  } else {
    var a1 = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.27, 0.006), white); g.add(a1);
    var a2 = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.26, 0.005), card); a2.position.set(0.006, -0.004, 0.008); g.add(a2);
    var a3 = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.25, 0.005), white); a3.position.set(-0.005, 0.003, 0.015); g.add(a3);
  }
  g.rotation.x = -0.08;
  g.scale.setScalar(0.82);
  return g;
}

var _w = null;
function placeProp(p) {
  if (!p.prop || !p.rig || !p.rig.wrist || !p.body) return;
  if (!_w) _w = new THREE.Vector3();
  p.rig.wrist.getWorldPosition(_w);
  p.body.worldToLocal(_w);
  p.prop.position.set(_w.x, _w.y + 0.02, _w.z - 0.02);
}

function tick() {
  S.raf = requestAnimationFrame(tick);
  var t = performance.now() / 1000;
  var dt = S.lastT ? Math.min(0.05, t - S.lastT) : 0.016;
  S.lastT = t;
  for (var i = 0; i < S.people.length; i++) { stepPerson(S.people[i], t, dt); placeProp(S.people[i]); }
  if (!S.nextVisit) S.nextVisit = t + 10;
  if (t > S.nextVisit && S.walkers === 0) {
    var pool = S.people.filter(function (q) { return !q.gm && q.mode === 'idle' && q.body; });
    if (pool.length) startWalk(pool[Math.floor(Math.random() * pool.length)], t);
    S.nextVisit = t + 18 + Math.random() * 14;
  } else if (t > S.nextVisit) { S.nextVisit = t + 4; }
  var vw = (S.el && S.el.clientWidth) || 360;
  var k = vw < 560 ? 2.05 : (vw < 820 ? 1.4 : 1);
  for (var pi = 0; pi < PLATES.length; pi++) {
    PLATES[pi].rotation.y = S.az - Math.PI / 2;
    PLATES[pi].scale.setScalar(k);
  }
  S.renderer.render(S.scene, S.camera);
  updateLabels();
}

var RAY = null;
function pick(clientX, clientY) {
  var r = S.renderer.domElement.getBoundingClientRect();
  var nx = ((clientX - r.left) / r.width) * 2 - 1;
  var ny = -((clientY - r.top) / r.height) * 2 + 1;
  if (!RAY) RAY = new THREE.Raycaster();
  RAY.setFromCamera({ x: nx, y: ny }, S.camera);
  var hits = RAY.intersectObjects(S.pickables, true);
  for (var i = 0; i < hits.length; i++) {
    var o = hits[i].object;
    while (o && !o.userData.memberId) o = o.parent;
    if (o && o.userData.memberId) return o.userData.memberId;
  }
  return null;
}

window.Office3D = {
  mount: function (el, members, onPick) {
    this.unmount();
    S.el = el;
    var built = build(members);
    S.scene = built.scene; S.pickables = built.pickables; S.people = built.people; S.root = built.root; S.root = built.root;
    S.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    S.renderer.shadowMap.enabled = true;
    S.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    S.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    S.renderer.toneMappingExposure = 1.05;
    S.scene.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    S.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    S.renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(S.renderer.domElement);
    S.camera = new THREE.OrthographicCamera(-8, 8, 6, -6, 0.1, 100);
    fitCamera(); placeCamera();
    makeLabels(el);

    var canvas = S.renderer.domElement;
    canvas.style.width = '100%'; canvas.style.height = '100%'; canvas.style.display = 'block';
    canvas.style.touchAction = 'pan-y';
    canvas.style.cursor = 'grab';

    var moved = false, last = null;
    function down(e) { S.drag = true; moved = false; last = { x: e.clientX, y: e.clientY }; canvas.style.cursor = 'grabbing'; }
    function move(e) {
      if (!S.drag || !last) return;
      var dx = e.clientX - last.x;
      if (Math.abs(dx) > 4) moved = true;
      S.az -= dx * 0.006;
      S.az = Math.max(-0.15, Math.min(1.55, S.az));
      last = { x: e.clientX, y: e.clientY };
      placeCamera();
    }
    function up(e) {
      S.drag = false; canvas.style.cursor = 'grab';
      if (!moved) {
        var id = pick(e.clientX, e.clientY);
        if (id && onPick) onPick(id);
      }
      last = null;
    }
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    S.cleanup = function () { window.removeEventListener('pointerup', up); };

    S.ro = new ResizeObserver(function () { fitCamera(); });
    S.ro.observe(el);
    tick();
  },
  focus: function (id, h) {
    if (!S.camera || !S.el) return false;
    var p = null;
    for (var i = 0; i < S.people.length; i++) if (S.people[i].memberId === id) p = S.people[i];
    if (!p) return false;
    var v = new THREE.Vector3();
    p.group.getWorldPosition(v);
    var s = sizeOf(S.el), aspect = s.w / s.h;
    S.az = p.row === 'back' ? 1.45 : 0.72;
    var halfH = h || 0.46;
    if (halfH < 0.3) halfH = 0.3;
    var halfW = halfH * aspect;
    S.locked = true;
    S.camera.left = -halfW; S.camera.right = halfW; S.camera.top = halfH; S.camera.bottom = -halfH;
    S.camera.updateProjectionMatrix();
    S.labelsHidden = true;
    S.camTarget = { x: v.x, y: halfH > 0.8 ? 0.85 : 1.16, z: v.z };
    S.renderer.setSize(s.w, s.h, false);
    placeCamera();
    return true;
  },
  setAz: function (a) { S.az = a; placeCamera(); },
  focusMember: function (id) {
    var p = null;
    S.people.forEach(function (q) { if (q.m.id === id) p = q; });
    if (!p) return 'no-person';
    var bx = (p.body || p.group).position;
    S.camTarget = { x: bx.x, y: (p.baseY || 0) + 0.95, z: bx.z };
    S.locked = true;
    placeCamera();
    S.camera.updateProjectionMatrix();
    return 'ok';
  },
  unfocus: function () { S.camTarget = null; S.locked = false; fitCamera(); placeCamera(); return 'ok'; },
  enableAvatar: function () { if (!S.root) return 'no-root'; loadAvatars(S.people, S.root, S.pickables); return 'started'; },
  align: function () { var n = 0; S.people.forEach(function (p) { if (p.avatar) n++; }); return n; },
  walkNow: function (n) { var k = 0; S.people.forEach(function (p) { if (k < (n || 2) && !p.gm && p.mode === 'idle' && p.body) { startWalk(p, performance.now() / 1000); k++; } }); return k; },
  bones: function () { if (!S.avatarDebug) return []; var out = []; S.avatarDebug.traverse(function (o) { if (o.isBone) out.push(o.name); }); return out; },
  rigTest: function (id, zl, zr) {
    var p = null;
    S.people.forEach(function (q) { if (q.m.id === id) p = q; });
    if (!p || !p.rig) return 'no-rig';
    if (typeof zl === 'number' && p.rig.armL) { p.rig.armL.rotation.z = zl; p.rig.armLBase = zl; }
    if (typeof zr === 'number' && p.rig.armR) { p.rig.armR.rotation.z = zr; p.rig.armRBase = zr; }
    return 'ok';
  },
  rigInfo: function (id) {
    var p = null;
    S.people.forEach(function (q) { if (q.m.id === id) p = q; });
    if (!p) return 'no-person';
    var r = p.rig || {};
    return JSON.stringify({
      armL: r.armL ? r.armL.name : null, armR: r.armR ? r.armR.name : null,
      zl: r.armL ? r.armL.rotation.z : null, zr: r.armR ? r.armR.rotation.z : null,
      xl: r.armL ? r.armL.rotation.x : null, xr: r.armR ? r.armR.rotation.x : null
    });
  },
  bone: function (n, x, z) { if (!S.avatarDebug) return false; var b = null; S.avatarDebug.traverse(function (o) { if (o.isBone && o.name === n) b = o; }); if (!b) return false; if (typeof x === 'number') b.rotation.x = x; if (typeof z === 'number') b.rotation.z = z; return true; },
  reset: function () { S.az = 0.72; S.locked = false; S.camTarget = null; S.labelsHidden = false; fitCamera(); placeCamera(); },
  unmount: function () {
    if (S.raf) cancelAnimationFrame(S.raf);
    S.raf = 0;
    if (S.cleanup) { S.cleanup(); S.cleanup = null; }
    if (S.ro) { S.ro.disconnect(); S.ro = null; }
    if (S.renderer) {
      S.renderer.dispose();
      if (S.renderer.domElement && S.renderer.domElement.parentNode) S.renderer.domElement.parentNode.removeChild(S.renderer.domElement);
      S.renderer = null;
    }
    if (S.labelLayer && S.labelLayer.parentNode) S.labelLayer.parentNode.removeChild(S.labelLayer);
    S.labelLayer = null;
    S.scene = null; S.camera = null; S.el = null; S.people = []; S.pickables = [];
  }
};
window.Office3DReady = true;
