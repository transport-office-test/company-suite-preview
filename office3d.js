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
  x.fillStyle = '#eaf1f8'; x.font = '600 46px "IBM Plex Sans Arabic", system-ui, sans-serif';
  x.fillText(text, 256, 62);
  x.fillStyle = '#8ea1ba'; x.font = '400 30px "IBM Plex Sans Arabic", system-ui, sans-serif';
  x.fillText(sub, 256, 104);
  var tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(1.75, 0.55, 1);
  return sp;
}

function person(color) {
  var g = new THREE.Group();
  var skin = mat(0xe9c6a4, { roughness: 0.85 });
  var shirt = mat(color, { roughness: 0.6 });
  var dark = mat(0x1d2740);

  var torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.42, 4, 12), shirt);
  torso.position.y = 0.92; g.add(torso);

  var head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 14), skin);
  head.position.y = 1.44; g.add(head);

  var hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(0x1a2233));
  hair.position.y = 1.47; g.add(hair);

  [-1, 1].forEach(function (s) {
    var arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 3, 8), shirt);
    arm.position.set(s * 0.32, 0.94, 0);
    arm.rotation.z = s * 0.22;
    g.add(arm);
    var hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), skin);
    hand.position.set(s * 0.38, 0.7, 0);
    g.add(hand);
  });

  var legs = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.62, 10), dark);
  legs.position.y = 0.32; g.add(legs);

  var shadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.26 }));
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

  var root = new THREE.Group(); scene.add(root);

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
    var ch = chair(); ch.position.set(s.x, 0, s.z + 0.95); root.add(ch);
    var p = person(m.color || '#2dd4bf');
    p.position.set(s.x, 0, s.z + 0.15);
    p.rotation.y = Math.PI;
    p.userData.memberId = m.id;
    root.add(p);
    var lb = label(m.name, m.role);
    lb.position.set(s.x, 2.1, s.z + 0.15);
    root.add(lb);
    pickables.push(p);
    people.push({ group: p, base: p.position.y, phase: i * 1.3, memberId: m.id });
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
  if (!S.camera || !S.el) return;
  var s = sizeOf(S.el);
  var aspect = s.w / s.h;
  var halfW = 6.7, halfH = halfW / aspect;
  if (halfH > 7.6) { halfH = 7.6; halfW = halfH * aspect; }
  S.camera.left = -halfW; S.camera.right = halfW;
  S.camera.top = halfH; S.camera.bottom = -halfH;
  S.camera.updateProjectionMatrix();
  S.renderer.setSize(s.w, s.h, false);
}

function placeCamera() {
  var r = 20, y = 14;
  S.camera.position.set(Math.sin(S.az) * r, y, Math.cos(S.az) * r);
  S.camera.lookAt(0, 1.35, -0.35);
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
