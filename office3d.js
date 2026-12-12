/* مكتب مسار 3D — Three.js (isometric) */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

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
  var skin = mat(0xe8bf9b, { roughness: 0.85 });
  var shirtCol = opts.shirt || color || '#2dd4bf';
  var shirt = mat(shirtCol, { roughness: 0.62 });
  var trouser = mat(opts.trouser || 0x24304a, { roughness: 0.85 });
  var shoe = mat(0x15181f, { roughness: 0.6 });
  var hairCol = opts.hair || 0x1a2233;

  // ---- راس ووش ----
  var head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 18), skin);
  head.scale.set(0.92, 1.05, 0.98);
  head.position.y = 1.34; g.add(head);

  var hairM = mat(hairCol, { roughness: 0.95 });
  var hair = new THREE.Mesh(new THREE.SphereGeometry(0.152, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.40), hairM);
  hair.position.set(0, 1.35, 0.004); g.add(hair);
  var hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.122, 20, 16), hairM);
  hairBack.position.set(0, 1.322, 0.062); hairBack.scale.set(1.14, 1.06, 0.9); g.add(hairBack);

  var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.09, 12), skin);
  neck.position.y = 1.21; g.add(neck);

  // عينين + حواجب + مناخير + فم
  var eyeWhite = mat(0xf7fafc, { roughness: 0.35 });
  var eyeDark = mat(0x16202e, { roughness: 0.25 });
  [-1, 1].forEach(function (s) {
    var eye = new THREE.Mesh(new THREE.SphereGeometry(0.027, 12, 10), eyeWhite);
    eye.position.set(s * 0.053, 1.352, -0.124); eye.scale.set(1, 0.9, 0.7); g.add(eye);
    var pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 10, 8), eyeDark);
    pupil.position.set(s * 0.053, 1.35, -0.139); g.add(pupil);
    var brow = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.013, 0.014), mat(hairCol));
    brow.position.set(s * 0.053, 1.386, -0.132); g.add(brow);
    var ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), skin);
    ear.position.set(s * 0.138, 1.34, 0); ear.scale.set(0.6, 1, 0.8); g.add(ear);
  });
  var nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 8), skin);
  nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.318, -0.146); g.add(nose);
  var lipM = mat(0x8a3f45, { roughness: 0.55 });
  var mouth = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.014, 0.014), lipM);
  mouth.position.set(0, 1.276, -0.134); g.add(mouth);
  [-1, 1].forEach(function (s) {
    var lipEnd = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), lipM);
    lipEnd.position.set(s * 0.036, 1.281, -0.132); g.add(lipEnd);
  });

  // ---- جسم وقميص ----
  var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.42, 16), shirt);
  torso.position.y = 0.99; torso.scale.z = 0.78; g.add(torso);

  var collar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.16), mat(shirtCol, { roughness: 0.5 }));
  collar.position.set(0, 1.17, 0); g.add(collar);

  for (var b = 0; b < 4; b++) {
    var btn = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), mat(0xd8dee8, { roughness: 0.3 }));
    btn.position.set(0, 1.12 - b * 0.075, -0.142); g.add(btn);
  }

  if (opts.tie) {
    var tie = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.26, 4), mat(0x1d3557, { roughness: 0.5 }));
    tie.position.set(0, 1.02, -0.148); tie.rotation.x = Math.PI; g.add(tie);
    var knot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 0.03), mat(0x1d3557));
    knot.position.set(0, 1.16, -0.148); g.add(knot);
  }

  // ---- دراعات وإيدين (مسنودة على المكتب) ----
  [-1, 1].forEach(function (s) {
    var shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), shirt);
    shoulder.position.set(s * 0.19, 1.14, 0); g.add(shoulder);

    var upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.2, 4, 10), shirt);
    upper.position.set(s * 0.21, 1.0, -0.03);
    upper.rotation.z = s * 0.12; upper.rotation.x = 0.2; g.add(upper);

    var fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.2, 4, 10), skin);
    fore.position.set(s * 0.235, 0.83, -0.17);
    fore.rotation.x = 1.05; g.add(fore);

    var hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), skin);
    hand.position.set(s * 0.245, 0.77, -0.28); hand.scale.set(1, 0.8, 1.2); g.add(hand);
  });

  // ---- حزام + رجلين مقعدين ----
  var hips = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.155, 0.16, 14), trouser);
  hips.position.y = 0.6; hips.scale.z = 0.85; g.add(hips);
  var belt = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.045, 14), mat(0x2b2118, { roughness: 0.6 }));
  belt.position.y = 0.665; belt.scale.z = 0.85; g.add(belt);
  var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.02), mat(0xc9a227, { metalness: 0.6, roughness: 0.35 }));
  buckle.position.set(0, 0.665, -0.145); g.add(buckle);

  [-1, 1].forEach(function (s) {
    var thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.3, 4, 12), trouser);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(s * 0.085, 0.55, -0.2); g.add(thigh);

    var knee = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), trouser);
    knee.position.set(s * 0.085, 0.55, -0.37); g.add(knee);

    var shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.34, 4, 12), trouser);
    shin.position.set(s * 0.085, 0.36, -0.37); g.add(shin);

    var shoeM = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.24), shoe);
    shoeM.position.set(s * 0.085, 0.14, -0.43); g.add(shoeM);
  });

  var shadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.24 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; g.add(shadow);
  return g;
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
    people.push({ group: p, base: p.position.y, phase: i * 1.3, memberId: m.id, label: lb });
  });

  [[-5.0, 3.4], [5.0, 3.4], [5.2, -3.6], [-5.2, -3.6]].forEach(function (p) {
    var pl = plant(); pl.position.set(p[0], 0, p[1]); root.add(pl);
  });

  var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), new THREE.MeshBasicMaterial({ color: 0xffe6b0 }));
  lamp.position.set(0, 3.9, 0); root.add(lamp);
  var wire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), mat(0x2a3546));
  wire.position.set(0, 4.4, 0); root.add(wire);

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
    p.group.position.y = p.base + Math.sin(t * 1.4 + p.phase) * 0.025;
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
    S.scene = built.scene; S.pickables = built.pickables; S.people = built.people;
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
  reset: function () { S.locked = false; S.camTarget = null; S.people.forEach(function (q) { if (q.label) q.label.visible = true; }); fitCamera(); placeCamera(); },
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
