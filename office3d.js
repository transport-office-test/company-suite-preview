/* مكتب مسار 3D — Three.js (isometric) */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';

var S = { renderer: null, scene: null, camera: null, raf: 0, root: null, pickables: [], people: [], drag: null, az: 0.72, el: null, ro: null };

function mat(color, opts) { return new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.72, metalness: 0.05 }, opts || {})); }

function label(text, sub) {
  var c = document.createElement('canvas');
  c.width = 512; c.height = 160;
  var x = c.getContext('2d');
  x.clearRect(0, 0, 512, 160);
  x.fillStyle = 'rgba(8,16,28,.82)';
  x.beginPath();
  var r = 34;
  x.moveTo(r, 6); x.lineTo(512 - r, 6); x.quadraticCurveTo(506, 6, 506, 6 + r);
  x.lineTo(506, 124 - r); x.quadraticCurveTo(506, 124, 512 - r, 124);
  x.lineTo(r, 124); x.quadraticCurveTo(6, 124, 6, 124 - r);
  x.lineTo(6, 6 + r); x.quadraticCurveTo(6, 6, r, 6);
  x.closePath(); x.fill();
  x.direction = 'rtl'; x.textAlign = 'center';
  x.fillStyle = '#eaf1f8'; x.font = '600 58px "IBM Plex Sans Arabic", system-ui, sans-serif';
  x.fillText(text, 256, 66);
  x.fillStyle = '#c3d2e4'; x.font = '400 38px "IBM Plex Sans Arabic", system-ui, sans-serif';
  x.fillText(sub, 256, 116);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(2.9, 0.9, 1);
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

var AVATAR_B64 = 'window.__AVATAR_GLB_GZ__';
var USE_AVATAR = false; // الأفاتار الحقيقي لسه بيتظبط (القعدة والمقاس) — شغّله لما يخلص
var SHIRTS = { acc: 0xf4f8fd, pm: 0xd9e6f7, con: 0xf7e6d2, cli: 0xe4efe1, ops: 0xe6e2f7, sup: 0xf9e2e8 };

function tintAvatar(obj, member) {
  var shirt = new THREE.Color(SHIRTS[member.id] || 0xf4f8fd);
  obj.traverse(function (o) {
    if (!o.isMesh) return;
    function fix(m) {
      var c = m.clone();
      if (c.name === 'White') { c.color = shirt; }
      else if (c.name === 'Suit' || c.name === 'Black') { c.color = new THREE.Color(0x232d3d); }
      else if (c.name === 'Tie') { c.color = new THREE.Color(member.id === 'acc' ? 0x1d3557 : 0x2f3d52); }
      return c;
    }
    o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material);
    o.frustumCulled = false;
  });
}

function seatAvatar(obj) {
  function rot(n, x, z) {
    var b = boneOf(obj, n);
    if (!b) return;
    if (typeof x === 'number') b.rotation.x = x;
    if (typeof z === 'number') b.rotation.z = z;
  }
  rot('UpperLeg.L', -1.45, 0.05); rot('UpperLeg.R', -1.45, -0.05);
  rot('LowerLeg.L', 1.5); rot('LowerLeg.R', 1.5);
  rot('Foot.L', -0.08); rot('Foot.R', -0.08);
  rot('UpperArm.L', -0.62, 0.12); rot('UpperArm.R', -0.62, -0.12);
  rot('LowerArm.L', -0.55); rot('LowerArm.R', -0.55);
}

function normName(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

function boneOf(obj, name) {
  var want = normName(name), b = null;
  obj.traverse(function (o) { if (!b && (o.isBone || o.type === 'Bone') && normName(o.name) === want) b = o; });
  return b;
}
function wp(o) { var v = new THREE.Vector3(); o.getWorldPosition(v); return v; }

function fitAvatar(obj, group) {
  var head = boneOf(obj, 'Head'), hips = boneOf(obj, 'Hips');
  var footL = boneOf(obj, 'Foot.L'), footR = boneOf(obj, 'Foot.R');
  if (!head || !hips || !footL) return false;
  obj.updateMatrixWorld(true);
  var d = Math.abs(wp(head).y - wp(footL).y);
  if (!d) return false;
  obj.scale.multiplyScalar(0.92 / d);
  obj.updateMatrixWorld(true);
  var fy = Math.min(wp(footL).y, footR ? wp(footR).y : Infinity);
  obj.position.y += (group.position.y - fy);
  obj.updateMatrixWorld(true);
  obj.position.z += (group.position.z + 0.2 - wp(hips).z);
  obj.updateMatrixWorld(true);
  return true;
}

function avatarBuffer() {
  var b64 = window.__AVATAR_GLB_GZ__ || '';
  if (!b64 || !window.DecompressionStream) return Promise.reject(new Error('avatar data missing'));
  var raw = atob(b64), bytes = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

function alignAvatar(obj, g) {
  obj.updateMatrixWorld(true);
  var footL = boneOf(obj, 'Foot.L'), hips = boneOf(obj, 'Hips');
  if (!footL || !hips) return false;
  obj.position.y -= (wp(footL).y - 0);
  obj.updateMatrixWorld(true);
  obj.position.z -= (wp(hips).z - (g.position.z + 0.2));
  obj.updateMatrixWorld(true);
  return true;
}

function buildAvatar(gltf, rec, i, root, pickables) {
  var obj = skClone(gltf.scene);
  obj.rotation.y = Math.PI;
  tintAvatar(obj, rec.m);
  var g = new THREE.Group();
  g.position.set(rec.slot.x, 0, rec.slot.z + 0.72);
  g.userData.memberId = rec.memberId;
  g.add(obj);
  root.add(g);
  root.updateMatrixWorld(true);
  obj.updateMatrixWorld(true);

  var head = boneOf(obj, 'Head'), hips = boneOf(obj, 'Hips'), footL = boneOf(obj, 'Foot.L');
  if (!head || !hips || !footL) throw new Error('bones missing');

  var d = Math.abs(wp(head).y - wp(footL).y);
  if (!d || !isFinite(d)) throw new Error('bad measure ' + d);
  obj.scale.multiplyScalar(0.92 / d);
  obj.updateMatrixWorld(true);

  seatAvatar(obj);
  alignAvatar(obj, g);

  if (rec.group && rec.group.parent) rec.group.parent.remove(rec.group);
  rec.body = g;
  rec.avatar = obj;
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

function desk() {
  var g = new THREE.Group();
  var top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 1.0), mat(0xd9e2ec, { roughness: 0.5 }));
  top.position.y = 0.74; g.add(top);
  var wood = mat(0x8a6a4f, { roughness: 0.8 });
  [[-0.86, -0.42], [0.86, -0.42], [-0.86, 0.42], [0.86, 0.42]].forEach(function (p) {
    var leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.74, 0.09), wood);
    leg.position.set(p[0], 0.37, p[1]); g.add(leg);
  });
  var monitor = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.48, 0.05), mat(0x141c2b));
  monitor.position.set(0, 1.06, -0.24); monitor.rotation.x = -0.1; g.add(monitor);
  var screen = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), new THREE.MeshBasicMaterial({ color: 0x2dd4bf }));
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
  var seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.5), mat(0x2a3546));
  seat.position.y = 0.45; g.add(seat);
  var back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.07), mat(0x33415a));
  back.position.set(0, 0.7, 0.24); g.add(back);
  var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 8), mat(0x1b2434));
  pole.position.y = 0.22; g.add(pole);
  var base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12), mat(0x1b2434));
  base.position.y = 0.03; g.add(base);
  return g;
}

function build(members) {
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1220);
  scene.fog = new THREE.Fog(0x0a1220, 26, 46);

  scene.add(new THREE.HemisphereLight(0xdfefff, 0x1a2436, 1.15));
  var d1 = new THREE.DirectionalLight(0xffffff, 1.5); d1.position.set(7, 12, 8); scene.add(d1);
  var d2 = new THREE.DirectionalLight(0x2dd4bf, 0.55); d2.position.set(-8, 6, -6); scene.add(d2);

  var root = new THREE.Group(); root.rotation.y = Math.PI / 2; scene.add(root);

  var floor = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.3, 8.6), mat(0x17233a, { roughness: 0.95 }));
  floor.position.y = -0.15; root.add(floor);

  var rug = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.04, 4.4), mat(0x1f3350, { roughness: 1 }));
  rug.position.set(0, 0.02, 0.4); root.add(rug);

  var wallMat = mat(0x121d31, { roughness: 0.95 });
  var back = new THREE.Mesh(new THREE.BoxGeometry(11.5, 5, 0.3), wallMat);
  back.position.set(0, 2.5, -4.2); root.add(back);
  var side = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5, 8.6), wallMat);
  side.position.set(-5.6, 2.5, 0); root.add(side);

  var win = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9), new THREE.MeshBasicMaterial({ color: 0x2b5f8f }));
  win.position.set(1.4, 3.1, -4.03); root.add(win);
  var winFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.1, 0.08), mat(0x0e1726));
  winFrame.position.set(1.4, 3.1, -4.1); root.add(winFrame);

  var pickables = [], people = [];
  var slots = [
    { x: -3.5, z: -2.4 }, { x: -1.17, z: -2.4 }, { x: 1.17, z: -2.4 }, { x: 3.5, z: -2.4 },
    { x: -1.7, z: 1.7 }, { x: 1.7, z: 1.7 }
  ];
  members.forEach(function (m, i) {
    var s = slots[i] || { x: 0, z: 0 };
    var d = desk(); d.position.set(s.x, 0, s.z); root.add(d);
    var ch = chair(); ch.position.set(s.x, 0, s.z + 0.92); root.add(ch);
    var p = person(m.color || '#2dd4bf', { shirt: m.id === 'acc' ? '#f4f7fb' : m.color, tie: m.id === 'acc' });
    p.position.set(s.x, 0, s.z + 0.72);
    p.rotation.y = Math.PI;
    p.userData.memberId = m.id;
    root.add(p);
    var lb = label(m.name, m.role);
    lb.position.set(s.x, 2.15, s.z + 0.6);
    root.add(lb);
    pickables.push(p);
    people.push({ group: p, base: p.position.y, phase: i * 1.3, memberId: m.id, label: lb, row: i < 4 ? 'back' : 'front', slot: s, m: m });
  });

  [[-5.0, 3.4], [5.0, 3.4], [5.2, -3.6], [-5.2, -3.6]].forEach(function (p) {
    var pl = plant(); pl.position.set(p[0], 0, p[1]); root.add(pl);
  });

  var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), new THREE.MeshBasicMaterial({ color: 0xffe6b0 }));
  lamp.position.set(0, 3.9, 0); root.add(lamp);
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
  var halfW = 4.75, halfH = halfW / aspect;
  S.camera.left = -halfW; S.camera.right = halfW;
  S.camera.top = halfH; S.camera.bottom = -halfH;
  S.camera.updateProjectionMatrix();
  S.renderer.setSize(s.w, s.h, false);
}

function placeCamera() {
  var t = S.camTarget || { x: 0, y: 1.25, z: 0.1 };
  var r = S.camTarget ? 4.6 : 17, y = S.camTarget ? 3.0 : 17;
  S.camera.position.set(t.x + Math.sin(S.az) * r, y, t.z + Math.cos(S.az) * r);
  S.camera.lookAt(t.x, t.y, t.z);
}

function tick() {
  S.raf = requestAnimationFrame(tick);
  var t = performance.now() / 1000;
  S.people.forEach(function (p) {
    var bg = p.body || p.group;
    bg.position.y = (p.body ? 0 : p.base) + Math.sin(t * 1.4 + p.phase) * 0.02;
  });
  S.renderer.render(S.scene, S.camera);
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
    S.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    S.renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(S.renderer.domElement);
    S.camera = new THREE.OrthographicCamera(-8, 8, 6, -6, 0.1, 100);
    fitCamera(); placeCamera();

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
    S.people.forEach(function (q) { if (q.label) q.label.visible = false; });
    S.camTarget = { x: v.x, y: halfH > 0.8 ? 0.85 : 1.16, z: v.z };
    S.renderer.setSize(s.w, s.h, false);
    placeCamera();
    return true;
  },
  setAz: function (a) { S.az = a; placeCamera(); },
  enableAvatar: function () { if (!S.root) return 'no-root'; loadAvatars(S.people, S.root, S.pickables); return 'started'; },
  align: function () { var n = 0; S.people.forEach(function (p) { if (p.avatar && p.body && alignAvatar(p.avatar, p.body)) n++; }); return n; },
  bones: function () { if (!S.avatarDebug) return []; var out = []; S.avatarDebug.traverse(function (o) { if (o.isBone) out.push(o.name); }); return out; },
  bone: function (n, x, z) { if (!S.avatarDebug) return false; var b = null; S.avatarDebug.traverse(function (o) { if (o.isBone && o.name === n) b = o; }); if (!b) return false; if (typeof x === 'number') b.rotation.x = x; if (typeof z === 'number') b.rotation.z = z; return true; },
  reset: function () { S.az = 0.72; S.locked = false; S.camTarget = null; S.people.forEach(function (q) { if (q.label) q.label.visible = true; }); fitCamera(); placeCamera(); },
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
    S.scene = null; S.camera = null; S.el = null; S.people = []; S.pickables = [];
  }
};
window.Office3DReady = true;
