// Dunia 3D Charmello. render(t) melukis bingkai pada saat t, jadi fail ini boleh diguna semula untuk render akhir.
window.makeFilm = function (canvas, TL, packURL) {
  const T = THREE, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const pop = x => { x = clamp(x); return x === 0 ? 0 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
  const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(34, 9 / 16, .1, 120);

  // cahaya studio lembut untuk pantulan
  { const e = new T.Scene(); e.background = new T.Color('#8a6257');
    const box = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    box('#fff1dc', 7, -6, 5, 4, 5, 6); box('#ffc9d2', 2.5, 7, 2, 2, 4, 7); box('#ffffff', 2.5, 0, 9, 0, 8, 8); box('#ffd9a0', 2, 0, 2, -8, 9, 5);
    S.environment = new T.PMREMGenerator(R).fromScene(e, .03).texture; }
  const sun = new T.DirectionalLight('#ffe3b8', 2.6); sun.position.set(-5, 8, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, far: 30 }); S.add(sun);
  const rim = new T.DirectionalLight('#ffb3c8', 1.6); rim.position.set(5, 4, -6); S.add(rim);
  S.add(new T.HemisphereLight('#ffeadb', '#6b3a2a', .55));

  // ---------- pembantu ----------
  const M = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .25, clearcoatRoughness: .4, envMapIntensity: .75, ...o });
  const gold = M('#e9b44c', { metalness: .9, roughness: .24, envMapIntensity: 1.3 }), white = M('#fffaf2', { roughness: .25, clearcoat: 1 }),
    choc = M('#4a2114', { roughness: .16, clearcoat: 1, clearcoatRoughness: .08 }), dark = M('#1c0f0c', { roughness: .15, clearcoat: 1 }),
    leafM = M('#5d9a3c', { side: 2 }), leafD = M('#38702f', { side: 2 }), wood = M('#8a5330', { roughness: .75, clearcoat: 0 });
  const SP = new T.SphereGeometry(1, 40, 30);
  const add = (p, g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const ball = (p, m, x, y, z, sx, sy, sz) => add(p, SP, m, x, y, z, sx, sy, sz);
  const G = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const tube = (p, m, pts, r, seg = 24) => add(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a => V(...a))), seg, r, 12), m);
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  function leaf(w, h, bend = .3) { const g = new T.PlaneGeometry(1, 1, 8, 12), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const v = a.getY(i) + .5, u = a.getX(i) * 2, k = Math.sin(PI * Math.pow(v, .75)); a.setXYZ(i, u * k * w / 2, v * h, -bend * v * v * h + Math.abs(u) * k * w * .16); }
    g.computeVertexNormals(); return g; }
  function petal(w, h) { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(-w * .75, h * .3, -w * .62, h * .95, -w * .16, h); s.lineTo(0, h * .87); s.lineTo(w * .16, h); s.bezierCurveTo(w * .62, h * .95, w * .75, h * .3, 0, 0);
    return new T.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 5, curveSegments: 18 }); }

  // muka: mata besar perang, kening, pipi, mulut bergerak ikut suara
  const irisT = tex(256, 256, (c, w) => { const g = c.createRadialGradient(128, 150, 20, 128, 128, 128); g.addColorStop(0, '#c4606c'); g.addColorStop(.55, '#8c2f42'); g.addColorStop(1, '#4a1020'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(255,190,200,.28)'; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; c.beginPath(); c.moveTo(128 + 45 * Math.cos(a), 128 + 45 * Math.sin(a)); c.lineTo(128 + 100 * Math.cos(a), 128 + 100 * Math.sin(a)); c.stroke(); } c.fillStyle = '#120604'; c.beginPath(); c.arc(128, 128, 56, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(92, 84, 25, 0, 7); c.fill(); c.beginPath(); c.arc(162, 168, 11, 0, 7); c.fill(); });
  const irisM = new T.MeshBasicMaterial({ map: irisT, toneMapped: false }), flat = c => new T.MeshBasicMaterial({ color: c, toneMapped: false }), inkM = flat('#4a1a10'), mouthM = flat('#7d1018'), teethM = flat('#ffffff'), tongueM = flat('#f4566c');
  const mouthShape = (() => { const s = new T.Shape(); s.moveTo(-1, .1); s.quadraticCurveTo(0, -.22, 1, .1); s.bezierCurveTo(.8, -1.35, -.8, -1.35, -1, .1); return s; })();
  const mouthG = new T.ShapeGeometry(mouthShape, 24), teethG = (() => { const s = new T.Shape(); s.moveTo(-.72, .0); s.quadraticCurveTo(0, -.18, .72, .0); s.bezierCurveTo(.6, -.42, -.6, -.42, -.72, .0); return new T.ShapeGeometry(s, 20); })();
  const tongueG = (() => { const s = new T.Shape(); s.moveTo(-.56, -.72); s.bezierCurveTo(-.5, -.42, -.12, -.42, 0, -.54); s.bezierCurveTo(.12, -.42, .5, -.42, .56, -.72); s.bezierCurveTo(.4, -1.0, -.4, -1.0, -.56, -.72); return new T.ShapeGeometry(s, 20); })();
  const smileG = new T.TorusGeometry(1, .09, 10, 24, PI * .7), lidG = new T.TorusGeometry(.3, .045, 8, 20, PI);
  function face(p, x, y, z, s, o = {}) {
    const f = G(p, x, y, z); f.scale.setScalar(s); const eyes = [], brows = [], lids = [], gap = o.gap || .42, no = m => { m.castShadow = false; m.receiveShadow = false; return m; };
    for (const k of [-1, 1]) { const e = G(f, k * gap, .2, 0); no(ball(e, inkM, 0, 0, -.03, .365, .41, .17)); no(ball(e, flat('#ffffff'), 0, 0, 0, .33, .375, .2));
      no(add(e, new T.CircleGeometry(.235, 32), irisM, -k * .03, -.02, .205)); eyes.push(e);
      const l = no(add(f, lidG, inkM, k * gap, .1, .3)); l.visible = false; lids.push(l);
      const b = no(add(f, new T.TorusGeometry(.27, .042, 8, 18, PI * .55), flat('#5a2415'), k * gap, .55, .1)); b.rotation.z = PI * .225 - k * .12; brows.push(b);
      no(ball(f, new T.MeshBasicMaterial({ color: o.blush || '#ff6f6f', transparent: true, opacity: .8, toneMapped: false }), k * (gap + .3), -.2, .02, .19, .12, .05)); }
    if (o.nose !== 0) no(ball(f, flat('#c98242'), 0, -.1, .2, .1, .06, .06)), no(ball(f, flat('#ffd9a8'), -.02, -.08, .25, .04, .02, .02));
    const sm = no(add(f, smileG, o.smile ? flat(o.smile) : inkM, 0, -.12, .18, .26)); sm.rotation.z = PI * 1.15;
    const mo = G(f, 0, -.24, .2); no(add(mo, mouthG, o.smile ? flat('#2a0713') : inkM, 0, .05, -.006, .445, .44, 1)); no(add(mo, mouthG, mouthM, 0, 0, 0, .4)); no(add(mo, teethG, teethM, 0, .005, .004, .4)); no(add(mo, tongueG, tongueM, 0, 0, .006, .4));
    const tg = no(ball(f, flat('#f4566c'), 0, -.62, .24, .15, .24, .05)); tg.visible = false;
    f.traverse(m => m.userData.keep = 1);
    f.userData = { eyes, brows, lids, sm, mo, tg, keep: 1 }; p.userData.face = f; return f;
  }
  const shine = (p, x, y, z, sx, sy, rz = 0, op = .5) => { const m = ball(p, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: op, toneMapped: false }), x, y, z, sx, sy, .05); m.rotation.set(-y * .0, Math.atan2(x, z), rz); m.castShadow = false; m.userData.keep = 1; return m; };
  function limb(p, m, x, y, z, len, r, hand) { const g = G(p, x, y, z); add(g, new T.CapsuleGeometry(r, len, 8, 14), m, 0, -len / 2, 0); if (hand) { ball(g, hand, 0, -len - r * .6, 0, r * 1.65); const th = ball(g, hand, r * 1.3, -len - r * .2, r * .5, r * .65, r, r * .65); } return g; }
  function shoe(p, m, s = 1) { ball(p, m, 0, 0, .1 * s, .2 * s, .15 * s, .3 * s); add(p, new T.CylinderGeometry(.19 * s, .19 * s, .05 * s, 24), white, 0, -.12 * s, .1 * s, 1, 1, 1.5); }
  // o: warna anggota, kedudukan bahu/pinggul
  const ramp = new T.DataTexture(new Uint8Array([95, 95, 95, 255, 175, 175, 175, 255, 255, 255, 255, 255, 255, 255, 255, 255]), 4, 1); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
  function toon(g) { // tukar bahan kepada kartun rata dan tambah garis luar
    const u = { th: { value: .024 } }, om = new T.ShaderMaterial({ side: T.BackSide, uniforms: u, vertexShader: 'uniform float th;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);m.xyz+=n*th;gl_Position=projectionMatrix*m;}', fragmentShader: 'void main(){gl_FragColor=vec4(.16,.045,.03,1.);\n#include <colorspace_fragment>\n}' }), list = [];
    g.traverse(m => { if (m.isMesh && !m.userData.keep) list.push(m); });
    for (const m of list) { const a = m.material; if (!a.isMeshBasicMaterial) m.material = new T.MeshToonMaterial({ color: a.color, vertexColors: a.vertexColors, side: a.side, gradientMap: ramp, toneMapped: false }); if (a.side !== 2) { const h = new T.Mesh(m.geometry, om); m.add(h); } }
    g.userData.th = u.th;
  }
  const L1 = .42, DN = V(0, -1, 0);
  function rig(name, o, build) {
    const g = new T.Group(), body = G(g, 0, o.hip, 0); g.name = name; build(body, g);
    const brown = M('#8a4826'), boot = M('#7c3b1c'), legs = [], arms = [];
    for (const k of [-1, 1]) { const l = limb(g, brown, k * o.lx, o.hip + .1, 0, o.hip - .08, .085), z = o.big || 1.15, F = G(l, 0, -o.hip + .05, 0); ball(F, boot, 0, .02 * z, .14 * z, .2 * z, .15 * z, .29 * z); add(F, new T.CylinderGeometry(.13 * z, .15 * z, .14 * z, 20), boot, 0, .13 * z, 0); add(F, new T.CylinderGeometry(.2 * z, .2 * z, .05, 24), M('#d8a878'), 0, -.12, .12 * z, 1, 1, 1.45); legs.push(l);
      const a = { k, up: G(body), fo: G(body) }; const ag = new T.CapsuleGeometry(.075, L1, 8, 14); add(a.up, ag, brown, 0, -L1 / 2, 0); add(a.fo, ag, brown, 0, -L1 / 2, 0);
      const h = a.hand = G(body); ball(h, brown, 0, 0, 0, .15, .155, .13); add(h, new T.CylinderGeometry(.1, .12, .09, 16), brown, 0, .13, 0); for (let i = 0; i < 3; i++) ball(h, brown, (i - 1) * .085, -.09, .08, .06, .075, .06); ball(h, brown, -k * .12, .02, .08, .055, .085, .055); arms.push(a); }
    const F = body.userData.face; toon(g);
    Object.assign(g.userData, { body, legs, arms, face: F, hip: o.hip, ax: o.ax, ay: o.ay, my: F.position.y, mz: F.position.z + .22 }); S.add(g); return g;
  }
  function setArm(u, a, tx, ty, tz) { // kedudukan tangan -> siku
    const A = V(a.k * u.ax, u.ay, .06), B = V(tx, ty, tz), d = B.clone().sub(A), n = Math.max(.12, d.length()), L = Math.max(L1, n / 1.96), dir = d.clone().normalize(), pole = V(a.k, -.35, .25); pole.addScaledVector(dir, -pole.dot(dir)); if (pole.length() < .05) pole.set(0, -1, .3); pole.normalize();
    const E = A.clone().addScaledVector(dir, n / 2).addScaledVector(pole, Math.sqrt(Math.max(0, L * L - n * n / 4))), one = (g, p, q) => { g.position.copy(p); g.quaternion.setFromUnitVectors(DN, q.clone().sub(p).normalize()); g.scale.set(1, p.distanceTo(q) / L1, 1); };
    one(a.up, A, E); one(a.fo, E, B); a.hand.position.copy(B); a.hand.quaternion.copy(a.fo.quaternion);
  }
  function crown(p, y, r, jewel) { const c = G(p, 0, y, 0); add(c, new T.CylinderGeometry(r, r * .92, .16, 32, 1, true), Object.assign(gold.clone(), { side: 2 })); add(c, new T.TorusGeometry(r * .93, .035, 10, 32), gold, 0, -.08, 0).rotation.x = PI / 2;
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + PI / 2; const x = Math.cos(a) * r, z = Math.sin(a) * r; add(c, new T.ConeGeometry(r * .3, .3, 4), gold, x, .2, z); jewel ? add(c, new T.OctahedronGeometry(.085), M('#e9fbff', { roughness: 0, metalness: .2, clearcoat: 1, envMapIntensity: 3 }), x, .4, z) : ball(c, M('#e4405f', { clearcoat: 1, roughness: .1 }), x, .37, z, .055); } return c; }

  // ---------- lapan sahabat ----------
  const swirlT = tex(512, 512, (c, w) => { c.fillStyle = '#4b2113'; c.fillRect(0, 0, w, w); c.lineCap = 'round'; for (let k = 0; k < 3; k++) for (let i = 0; i < 150; i++) { const a = i * .065 + k * 2.094, r = 8 + i * 1.6; c.fillStyle = ['rgba(150,82,48,.55)', 'rgba(215,160,120,.5)', 'rgba(105,50,28,.7)'][k]; c.beginPath(); c.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 5 + i * .11, 0, 7); c.fill(); } });
  const C = {};
  C.charm = rig('charm', { hip: .5, lx: .28, ax: .8, ay: .72 }, b => {
    const pts = [[0, .02], [.45, .02], [.62, .1], [.8, .45], [.9, .95], [.95, 1.4], [1, 1.46], [.95, 1.5], [.88, 1.42], [.8, 1.2], [0, 1.15]].map(a => new T.Vector2(...a)); add(b, new T.LatheGeometry(new T.SplineCurve(pts).getPoints(70), 64), M('#c98f7c'));
    add(b, new T.TorusGeometry(.985, .045, 10, 64), M('#f6bf3f'), 0, 1.47, 0).rotation.x = PI / 2; const w = add(b, new T.CircleGeometry(.9, 48), new T.MeshBasicMaterial({ map: swirlT, side: 2 }), 0, 1.4, 0); w.rotation.x = -PI / 2; w.name = 'air'; w.userData.keep = 1;
    for (const [x, z, k] of [[-.5, -.35, 1], [-.22, -.55, .8]]) { const m = add(b, new T.CylinderGeometry(.2 * k, .2 * k, .24, 24), M('#fff4ea'), x, 1.5, z); m.rotation.set(.3, 0, .2); }
    for (let i = 0; i < 5; i++) ball(b, M('#ff9dbb'), .5 + Math.cos(i * 1.257) * .13, 1.52, -.35 + Math.sin(i * 1.257) * .13, .11, .05, .11); ball(b, M('#ffd35a'), .5, 1.56, -.35, .06);
    shine(b, .58, 1.12, .66, .08, .17, -.2); shine(b, .62, .78, .56, .05, .08, -.2); face(b, 0, .78, .84, .8);
  });
  C.koko = rig('koko', { hip: .55, lx: .27, ax: .74, ay: .75, skin: '#8a4a22', shoe: '#5a2a16' }, b => {
    const g = new T.SphereGeometry(1, 120, 60), a = g.attributes.position, col = [], c1 = new T.Color('#7a3214'), c2 = new T.Color('#d97b2b'), c = new T.Color();
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), th = Math.atan2(z, x), rg = Math.cos(th * 10), k = 1 + .055 * rg * (1 - y * y); a.setXYZ(i, x * k * .8, y * 1.15 + (y > .8 ? (y - .8) * .5 : 0), z * k * .72); c.copy(c1).lerp(c2, clamp(.5 + .35 * rg + .25 * y)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); add(b, g, M('#fff', { vertexColors: true, roughness: .42 }), 0, 1.05, 0);
    crown(b, 2.2, .36); face(b, 0, 1.2, .74, .86); shine(b, .36, 1.98, .42, .07, .14, .6);
    for (const k of [-1, 1]) { const l = add(b, leaf(.4, .85), leafM, k * .3, 1.98, -.1); l.rotation.set(-.2, 0, k * -1.35); }
  });
  C.kambing = rig('kambing', { hip: .5, lx: .3, ax: .68, ay: .55, skin: '#fff4e6', hand: '#6b4a3c', shoe: '#6b4a3c' }, b => {
    const w = M('#fffaf1', { roughness: .95, clearcoat: 0, sheen: 1, sheenColor: '#ffe9d6' });
    ball(b, w, 0, .45, 0, .66, .58, .56); for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, r = Math.sqrt(1 - y * y), a = i * 2.4; ball(b, w, Math.cos(a) * r * .62, .45 + y * .54, Math.sin(a) * r * .52, .2); }
    ball(b, w, 0, 1.45, .1, .66, .62, .56); for (let i = 0; i < 12; i++) ball(b, w, (rnd(i) - .5) * .75, 1.98 + rnd(i + 40) * .14, .05 + (rnd(i + 9) - .5) * .5, .19);
    ball(b, M('#ffe3d6'), 0, 1.23, .56, .34, .25, .2); ball(b, M('#ef8a94'), 0, 1.36, .75, .085, .06, .05);
    for (const k of [-1, 1]) { tube(b, M('#d9b88c'), [[k * .28, 1.95, 0], [k * .42, 2.3, -.08], [k * .66, 2.4, -.25], [k * .74, 2.2, -.36]], .08); const e = ball(b, w, k * .82, 1.52, 0, .32, .14, .1); e.rotation.z = k * -.45; const e2 = ball(b, M('#ffb9bd'), k * .83, 1.51, .07, .22, .08, .06); e2.rotation.z = k * -.45;
      const r = ball(b, M('#4d8fd6'), k * .2, .92, .6, .2, .13, .08); r.rotation.z = k * .35; }
    ball(b, M('#2f6cb0'), 0, .92, .64, .085);
    const f = face(b, 0, 1.52, .64, .74, { gap: .4, nose: 0 }); f.userData.sm.position.set(0, -.34, .24); f.userData.mo.position.set(0, -.44, .26); f.userData.tg.position.y = -.8;
  });
  C.sakura = rig('sakura', { hip: .6, lx: .16, ax: .36, ay: .62, skin: '#ffd9cf', shoe: '#e0708f' }, b => {
    const pm = M('#ffb0c6', { roughness: .55 }), pm2 = M('#f684a6', { roughness: .55 });
    for (let i = 0; i < 5; i++) { const p = add(b, petal(1.02, 1.12), pm, 0, 1.42, -.08); p.rotation.z = i * PI * .4; p.rotation.x = 0; const q = add(b, petal(.55, .85), pm2, 0, 1.42, -.0); q.rotation.z = i * PI * .4; }
    ball(b, M('#ffe2da'), 0, 1.42, .2, .58, .54, .36);
    for (let i = 0; i < 9; i++) { const a = PI * (.12 + .76 * i / 8), x = Math.cos(a) * .6, y = 1.42 + Math.sin(a) * .58; ball(b, gold, x, y, .32, .055); }
    ball(b, pm2, 0, .62, 0, .3, .38, .26); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const h = G(b, 0, .5 - r * .16, 0); h.rotation.y = i / 9 * PI * 2 + r * .35; const p = add(h, petal(.42, .62), r ? pm : pm2, 0, 0, .16); p.rotation.x = PI - .62 - r * .16; }
    face(b, 0, 1.43, .53, .7, { nose: 0, blush: '#ff5f88' });
  });
  C.kurma = rig('kurma', { hip: .5, lx: .2, ax: .5, ay: .85, skin: '#b07a46', shoe: '#d63f3f' }, b => {
    ball(b, M('#a86d3a', { roughness: .6 }), 0, .92, 0, .56, 1, .5); tube(b, M('#6d3f1c'), [[0, 1.9, .06], [0, 1.72, .33]], .04); for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.28; const y = -.7 + rnd(i + 5) * 1.3, r = Math.sqrt(1 - y * y); const l = ball(b, M('#8b5529'), Math.cos(a) * r * .55, .92 + y, Math.sin(a) * r * .48, .03, .13, .03); }
    const h = add(b, new T.TorusGeometry(.42, .085, 12, 40), M('#e23b3b'), 0, 1.55, 0, 1, .9, 1.6); h.rotation.x = PI / 2; face(b, 0, 1.05, .48, .7);
  });
  const bigDate = new T.Group(); ball(bigDate, M('#5b2412', { roughness: .22, clearcoat: 1 }), 0, 0, 0, 1.05, .52, .52); for (let i = 0; i < 7; i++) { const a = -1 + i * .33; tube(bigDate, M('#7c3819', { roughness: .3 }), [[-.85, .2 * Math.cos(a), .25 + .1 * Math.sin(a)], [0, .47 * Math.cos(a * 1.1), .5 * Math.sin(a + 1.5)], [.85, .2 * Math.cos(a), .25 + .1 * Math.sin(a)]], .02); } ball(bigDate, M('#c99a5b'), 1.02, 0, 0, .12, .2, .2); S.add(bigDate);
  C.camu = rig('camu', { hip: .5, lx: .25, ax: .82, ay: .8, skin: '#d13a45', shoe: '#f2c14e' }, b => {
    ball(b, M('#c81e33', { roughness: .16, clearcoat: 1, clearcoatRoughness: .05 }), 0, .92, 0, .88, .85, .82); tube(b, leafD, [[0, 1.72, 0], [.05, 1.95, 0], [.16, 2.05, 0]], .05); for (const k of [-1, 1]) add(b, leaf(.34, .7), leafM, 0, 1.76, 0).rotation.set(-.2, 0, k * 1.15);
    const cg = new T.PlaneGeometry(1.7, 1.9, 14, 14); cg.translate(0, -.95, 0); const cp = add(b, cg, M('#ff5a4d', { side: 2, roughness: .6 }), 0, 1.42, -.72); cp.name = 'jubah';
    const bd = add(b, new T.CircleGeometry(.24, 40), new T.MeshBasicMaterial({ map: tex(256, 256, c => { c.fillStyle = '#ffd35a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#fff6dd'; c.lineWidth = 18; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke(); c.fillStyle = '#b3192c'; c.font = '900 170px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('C', 128, 138); }) }), 0, .4, .725); bd.rotation.x = .55; bd.castShadow = false; bd.material.toneMapped = false;
    face(b, 0, 1.1, .78, .86); shine(b, .42, 1.62, .38, .1, .06, -.4);
  });
  C.acai = rig('acai', { hip: .5, lx: .26, ax: .8, ay: .78, skin: '#54316f', shoe: '#f4f0ff' }, (b, g) => {
    ball(b, M('#33164f', { roughness: .3, clearcoat: .7, sheen: 1, sheenColor: '#a98be0' }), 0, .9, 0, .85, .85, .8); add(b, new T.CylinderGeometry(.16, .24, .12, 20), M('#86603a'), 0, 1.76, 0); add(b, leaf(.36, .7), leafM, .05, 1.78, 0).rotation.z = -.9;
    const f = face(b, 0, 1.0, .76, .86, { smile: '#e7b8ff' }); shine(b, .5, 1.42, .48, .09, .15, .5);
    const gl = G(f, 0, 0, 0); for (const k of [-1, 1]) { ball(gl, flat('#160a18'), k * .4, .2, .2, .385, .32, .09); const h = ball(gl, flat('#b79bff'), k * .4 - .12, .3, .3, .1, .04, .02); h.rotation.z = .4; } tube(gl, flat('#160a18'), [[-.1, .27, .24], [.1, .27, .24]], .04); gl.traverse(m => { m.userData.keep = 1; m.castShadow = false; }); f.userData.gl = gl;
    const sk = G(g, 0, 0, 0); sk.name = 'papan'; add(sk, new T.CapsuleGeometry(.32, 1.15, 8, 20), M('#ff78a8'), 0, -.2, 0, .13, 1, 1).rotation.set(0, 0, PI / 2); for (const x of [-.5, .5]) for (const z of [-.2, .2]) add(sk, new T.CylinderGeometry(.11, .11, .09, 20), gold, x, -.35, z).rotation.x = PI / 2;
  });
  C.rhubarb = rig('rhubarb', { hip: .55, lx: .2, ax: .42, ay: .95, skin: '#d8506a', shoe: '#7bb33f', big: 1.6 }, b => {
    const g = new T.CylinderGeometry(.42, .46, 2.1, 72, 30), a = g.attributes.position, col = [], c = new T.Color(), r = new T.Color('#d42a4e'), gr = new T.Color('#a9cf57');
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), th = Math.atan2(z, x), k = 1 + .05 * Math.cos(th * 12); a.setX(i, x * k); a.setZ(i, z * k); const v = (y + 1.05) / 2.1; c.copy(r).lerp(gr, clamp(v * 1.5 - .62 + .08 * Math.cos(th * 12))); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = M('#fff', { vertexColors: true, roughness: .35, clearcoat: .6 }); add(b, g, m, 0, 1.05, 0); ball(b, M('#a9cf57'), 0, 2.08, 0, .42, .16, .42);
    [[0, 0, 1.25], [-.6, .1, 1.1], [.6, .1, 1.1], [-1.15, -.1, .85], [1.15, -.1, .85]].forEach(([z, x, h], i) => { const l = add(b, leaf(h * .85, h, .22), i % 2 ? leafD : leafM, 0, 2.05, -.05 * i); l.rotation.set(x, 0, z); });
    face(b, 0, 1.38, .42, .68, { gap: .4 });
  });
  C.manggis = rig('manggis', { hip: .55, lx: .25, ax: .82, ay: .75, skin: '#6d2a55', shoe: '#e9b44c' }, b => {
    ball(b, M('#4d1236', { roughness: .32, clearcoat: .7 }), 0, .88, 0, .88, .82, .82); for (let i = 0; i < 4; i++) { const h = G(b, 0, 1.63, 0); h.rotation.y = i * PI / 2 + PI / 4; ball(h, M('#8fb24a'), 0, .0, .34, .3, .07, .36).rotation.x = .38; } crown(b, 1.86, .4, 1);
    const f = face(b, 0, .98, .78, .86, { smile: '#ff9fb4' });  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) tube(f, dark, [[k * (.6 + i * .06), .42 - i * .09, .12], [k * (.76 + i * .05), .52 - i * .08, .12]], .024, 4).userData.keep = 1;
  });
  const ORDER = ['koko', 'kambing', 'sakura', 'kurma', 'camu', 'acai', 'rhubarb', 'manggis'];
  const TINT = { koko: '#ffb45e', kambing: '#fff6e8', sakura: '#ff9dbb', kurma: '#e0a058', camu: '#ff5866', acai: '#a578ff', rhubarb: '#b4dc5e', manggis: '#d873b8' };

  // ---------- set 1: dapur desa ----------
  const kitchen = G(S), garden = G(S);
  const woodT = tex(1024, 1024, (c, w) => { c.fillStyle = '#9a5f35'; c.fillRect(0, 0, w, w); for (let p = 0; p < 5; p++) { c.fillStyle = ['#9c6238', '#8d5530', '#a66b3e', '#915831', '#9f6539'][p]; c.fillRect(0, p * 205, w, 201); c.fillStyle = '#4a2612'; c.fillRect(0, p * 205 + 200, w, 5); } for (let i = 0; i < 420; i++) { c.strokeStyle = `rgba(60,28,10,${.05 + rnd(i) * .16})`; c.lineWidth = 1 + rnd(i + 3) * 2; const y = rnd(i + 7) * w, x = rnd(i + 11) * w; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 100, y + 4, x + 200, y - 5, x + 120 + rnd(i) * 400, y); c.stroke(); } });
  add(kitchen, new T.BoxGeometry(11, .5, 7), new T.MeshPhysicalMaterial({ map: woodT, roughness: .55, clearcoat: .2 }), 0, -.25, 0);
  { const wall = add(kitchen, new T.PlaneGeometry(26, 20), M('#a9765a', { roughness: 1, clearcoat: 0 }), 0, 3, -7.5); wall.castShadow = false;
    const lat = tex(512, 768, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff6da'); g.addColorStop(.6, '#ffe7b0'); g.addColorStop(1, '#d9dc96'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(150,180,90,${.12 + rnd(i) * .2})`; c.beginPath(); c.arc(rnd(i + 2) * w, h * (.6 + rnd(i + 4) * .4), 30 + rnd(i) * 50, 0, 7); c.fill(); } c.strokeStyle = '#6a4630'; c.lineWidth = 7; for (let i = -10; i < 16; i++) { c.beginPath(); c.moveTo(i * 85, 0); c.lineTo(i * 85 + 460, h); c.moveTo(i * 85, 0); c.lineTo(i * 85 - 460, h); c.stroke(); } });
    const win = add(kitchen, new T.PlaneGeometry(3.4, 5.4), new T.MeshBasicMaterial({ map: lat }), -2.7, 4.2, -7.35); win.castShadow = false;
    for (const [x, y, w, h] of [[-4.5, 4.2, .3, 6], [-.9, 4.2, .3, 6], [-2.7, 1.4, 4, .35], [-2.7, 7, 4, .35], [2.9, 4.3, 3.6, .2], [2.9, 6.3, 3.6, .2]]) add(kitchen, new T.BoxGeometry(w, h, .9), wood, x, y, -7.2);
    [['#c4683c', 1.7, .5], ['#efe0c8', 2.6, .6], ['#b8553a', 3.5, .45]].forEach(([c, x, s], i) => { for (const y of [4.4, 6.4]) { add(kitchen, new T.CylinderGeometry(s * .62, s * .5, s * 1.7, 24), M(c, { metalness: i ? 0 : .6, roughness: .35 }), x + (y > 5 ? .3 : 0), y + s * .85, -7); } });
    const bask = G(kitchen, 2.9, 0, -1.9); add(bask, new T.CylinderGeometry(.95, .75, .9, 24), M('#b57a41', { roughness: .9 }), 0, .45, 0); for (let i = 0; i < 4; i++) add(bask, new T.TorusGeometry(.8 + i * .055, .06, 8, 36), M('#8c5827', { roughness: .9 }), 0, .12 + i * .23, 0).rotation.x = PI / 2; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * .8; ball(bask, M('#6b3519'), Math.cos(a) * r, .95 + (1 - r) * .2, Math.sin(a) * r, .17, .12, .13).rotation.y = a; }
    const pot = G(kitchen, -3.1, 0, -2.4); add(pot, new T.CylinderGeometry(.6, .42, .9, 28), M('#c4683c', { roughness: .8 }), 0, .45, 0); for (let i = 0; i < 24; i++) { const l = add(pot, leaf(.42, 1 + rnd(i) * .5), i % 2 ? leafM : leafD, 0, .85, 0); l.rotation.set(.2 + rnd(i + 3) * .8, i * 2.4, 0, 'YXZ'); }
  }
  function makeCup(p, mat) { const c = G(p), pts = [[0, 0], [.55, 0], [.62, .05], [.78, .3], [.92, .75], [.98, 1.2], [1.03, 1.24], [.98, 1.27], [.9, 1.2], [.84, .75], [.7, .32], [0, .2]].map(a => new T.Vector2(...a)); add(c, new T.LatheGeometry(new T.SplineCurve(pts).getPoints(60), 64), mat); tube(c, mat, [[.86, 1, 0], [1.3, 1.05, 0], [1.42, .7, 0], [1.2, .38, 0], [.78, .4, 0]], .09); const s = add(c, new T.CircleGeometry(.92, 48), new T.MeshPhysicalMaterial({ map: swirlT, roughness: .5, clearcoat: .15, envMapIntensity: .5 }), 0, 1.08, 0); s.rotation.x = -PI / 2; s.name = 'air'; add(c, new T.CylinderGeometry(1.5, 1.1, .1, 48), mat, 0, .03, 0); add(c, new T.TorusGeometry(1.03, .022, 8, 64), gold, 0, 1.25, 0).rotation.x = PI / 2; return c; }
  const cup = makeCup(S, M('#fff3ea', { roughness: .18, clearcoat: 1 }));
  const riser = add(kitchen, new T.CylinderGeometry(1.75, 1.85, 1.15, 64), M('#ffc3d1', { roughness: .4 }), 0, .57, -.7); { const e = add(riser, new T.TorusGeometry(1.76, .04, 10, 80), gold, 0, .575, 0); e.rotation.x = PI / 2; }
  const smokeT = tex(128, 128, c => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const steam = [...Array(9)].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, opacity: .3 })); S.add(s); return s; });
  const glass = G(S); { add(glass, new T.CylinderGeometry(.62, .5, 1.9, 40, 1, true), M('#ffffff', { transparent: true, opacity: .25, roughness: .03, clearcoat: 1, side: 2, envMapIntensity: 2 }), 0, .98, 0).castShadow = false; add(glass, new T.CylinderGeometry(.56, .47, 1.5, 40), M('#6b341d', { roughness: .15, clearcoat: 1 }), 0, .8, 0); for (let i = 0; i < 6; i++) { const b = add(glass, new T.BoxGeometry(.3, .3, .3), M('#fff1e4', { transparent: true, opacity: .7, roughness: .08, clearcoat: 1 }), Math.cos(i * 1.05) * .28, 1.56 + (i % 2) * .1, Math.sin(i * 1.05) * .28); b.rotation.set(i, i * 2, i); } tube(glass, M('#ff8fae'), [[.05, .5, 0], [.4, 2.5, 0]], .05); }

  // ---------- set 2: taman coklat ----------
  const skyG = new T.SphereGeometry(60, 32, 20), skyU = { a: { value: new T.Color() }, b: { value: new T.Color() } };
  const sky = new T.Mesh(skyG, new T.ShaderMaterial({ side: 1, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying vec3 p;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.42,p.y)),1.);\n#include <colorspace_fragment>\n}' })); garden.add(sky);
  { const gg = new T.PlaneGeometry(60, 50, 90, 80); gg.rotateX(-PI / 2); const a = gg.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), d = Math.hypot(x, z + 0), k = ease((d - 4) / 7) * ease((Math.abs(x - 2.1 - Math.sin((-z - 3) * .32) * 1.2) - 1.4) / 2); a.setY(i, k * (.7 * Math.sin(x * .45 + 1) * Math.cos(z * .4) + .35 * Math.sin(x * .9 + z * .6) + .3) - .0); } gg.computeVertexNormals(); const grd = add(garden, gg, M('#8c4a30', { roughness: .55, clearcoat: .35 })); grd.castShadow = false;
    const riv = add(garden, new T.PlaneGeometry(9, 34, 40, 60), M('#3d170b', { roughness: .4, clearcoat: .22, clearcoatRoughness: .12, envMapIntensity: .3 }), 0, 0, 0); { const p = riv.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 9, v = p.getY(i); p.setXYZ(i, u * 2.6 + 2.1 + Math.sin(v * .32) * 1.2, .07 + .03 * Math.sin(v * 2 + u * 5), -v - 3); } riv.geometry.computeVertexNormals(); riv.castShadow = false; }
    const pinks = ['#ffb3c7', '#ff9ab5', '#ffd0d8', '#fff0e2'].map(c => M(c, { roughness: .9, clearcoat: 0 }));
    for (let i = 0; i < 15; i++) { const sd = i % 2 ? 1 : -1, z = -4.6 - i * 1.15, x = sd * (2.5 + rnd(i) * 1.1 + i * .3), s = .8 + rnd(i + 20) * .6, t = G(garden, x, .1, z); t.scale.setScalar(s); add(t, new T.CylinderGeometry(.13, .24, 2.2, 14), choc, 0, 1.1, 0); for (let j = 0; j < 7; j++) ball(t, pinks[(i + j) % 3], Math.cos(j * 2.4) * .62, 2.5 + rnd(i * 9 + j) * .9, Math.sin(j * 2.4) * .5, .62 + rnd(j + i) * .22); }
    for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, r = 3 + rnd(i + 50) * 5, x = Math.cos(a) * r, z = -Math.abs(Math.sin(a) * r) - .6; if (Math.abs(x) < 1.6) continue; if (i % 3) { const f = G(garden, x, .05, z); add(f, new T.CylinderGeometry(.03, .04, .6, 8), leafM, 0, .3, 0); for (let j = 0; j < 5; j++) { const b = ball(f, pinks[i % 3], Math.cos(j * 1.257) * .15, .64 + Math.sin(j * 1.257) * .15, 0, .12, .12, .06); } ball(f, gold, 0, .64, .05, .08); } else { const b = add(garden, new T.BoxGeometry(.8, .28, .6), choc, x, .25, z); b.rotation.set(rnd(i), a, .3); } }
    for (let i = 0; i < 7; i++) { const c = G(garden, -9 + i * 3.1, 8.2 + rnd(i) * 3.5, -17); for (let j = 0; j < 5; j++) ball(c, pinks[3], j * .8 - 1.6, Math.sin(j * .8) * .5, 0, .8 + .35 * Math.sin(j * .8)).castShadow = false; }
  }
  // props khusus babak
  const slide = G(garden); { const pts = [[-3.8, 6.2, -7], [-3.2, 4.4, -5.4], [-1.9, 2.5, -4.2], [-.8, .95, -2.6], [-.1, .16, -.8], [.3, .07, 1.2], [.4, .05, 3]]; slide.userData.curve = new T.CatmullRomCurve3(pts.map(a => V(...a))); const m = add(slide, new T.TubeGeometry(slide.userData.curve, 60, .95, 24), M('#fffaf0', { roughness: .1, clearcoat: 1 })); m.position.y = -.93; for (let i = 0; i < 16; i++) ball(slide, white, 1.6 * Math.cos(i * 1.7), .12, 1.1 * Math.sin(i * 1.7), .16 + rnd(i) * .2, .1 + rnd(i) * .1); }
  const carpet = G(garden); { const m = add(carpet, new T.BoxGeometry(2.3, .06, 16), gold, 0, .03, -4); m.castShadow = false; for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { add(carpet, new T.CylinderGeometry(.07, .1, 1.5, 16), gold, k * 1.55, .75, .4 - i * 2.4); ball(carpet, M('#d2458c', { clearcoat: 1, roughness: .1 }), k * 1.55, 1.62, .4 - i * 2.4, .17); if (i < 4) tube(carpet, M('#8d1f55'), [[k * 1.55, 1.4, .4 - i * 2.4], [k * 1.55, 1.02, -.8 - i * 2.4], [k * 1.55, 1.4, -2 - i * 2.4]], .055); } }
  const podium = G(garden); add(podium, new T.CylinderGeometry(2.1, 2.3, .3, 64), M('#ffc3d1'), 0, .15, 0); add(podium, new T.TorusGeometry(2.1, .06, 10, 80), gold, 0, .3, 0).rotation.x = PI / 2;
  const trail = [...Array(5)].map((_, i) => { const m = new T.Mesh(new T.PlaneGeometry(7, .13), new T.MeshBasicMaterial({ color: ['#c9a8ff', '#8f5bff', '#ff9ee0', '#b48cff', '#efe2ff'][i], transparent: true, opacity: .75 })); garden.add(m); return m; });
  // zarah: kelopak dan kilauan
  const petals = new T.InstancedMesh(leaf(.26, .28, .4), M('#ffb0c6', { side: 2 }), 60); petals.frustumCulled = false; S.add(petals);
  const sparkT = tex(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,230,170,.9)'); g.addColorStop(1, 'rgba(255,210,120,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const SN = 90, sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(new Float32Array(SN * 3), 3)); const spark = new T.Points(sg, new T.PointsMaterial({ map: sparkT, size: .14, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: '#ffe0a0' })); spark.frustumCulled = false; S.add(spark);
  const orbs = ORDER.map(n => { const g = G(S); const s = new T.Sprite(new T.SpriteMaterial({ map: sparkT, color: TINT[n], transparent: true, blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(.75); s.material.blending = T.NormalBlending; g.add(s); const k = new T.Mesh(SP, new T.MeshBasicMaterial({ color: TINT[n] })); k.scale.setScalar(.13); g.add(k); return g; });
  const drops = [...Array(34)].map((_, i) => ball(S, choc, 0, 0, 0, .07 + rnd(i) * .13));
  const packMat = tx => { const m = new T.MeshBasicMaterial({ map: tx, alphaTest: .5, side: 2, toneMapped: false, blending: T.NoBlending }); m.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor = vec4(texture2D(map, vMapUv).rgb, .5); gl_FragColor.rgb = mix(pow(gl_FragColor.rgb, vec3(.41666)) * 1.055 - .055, gl_FragColor.rgb * 12.92, vec3(lessThanEqual(gl_FragColor.rgb, vec3(.0031308))));'); }; return m; };
  const pack = G(S); { const tx = new T.TextureLoader().load(packURL, () => film.onready && film.onready()); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const g = new T.PlaneGeometry(3.3, 3.120); const m = add(pack, g, packMat(tx), 0, 1.560, 0); m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tx, alphaTest: .5 }); }

  // ---------- pergerakan ----------
  const P = { // sasaran tangan mengikut badan: k = -1 kiri, 1 kanan
    rest: (u, k) => [k * (u.ax + .3), u.ay - .5, .22], hip: (u, k) => [k * (u.ax + .02), u.ay - .42, .3], wave: (u, k, t) => [k * (u.ax + .5) + .13 * Math.sin(t * 10), u.ay + .62, .25], fist: (u, k, t) => [k * (u.ax + .4), u.ay + .55 + .05 * Math.sin(t * 9), .2],
    chest: (u, k, t) => [k * .16, u.my - .72 + .05 * Math.abs(Math.sin(t * 8)), u.mz + .12], hug: (u, k, t) => [-k * .24, u.my - .82 + k * .06, u.mz + .16], mouth: (u, k) => [k * .14, u.my - .27, u.mz + .16], flex: (u, k, t) => [k * (u.ax + .3), u.ay + .6 + .05 * Math.sin(t * 7), .15], stop: (u, k, t) => [k * (u.ax + .28) + .2 * Math.sin(t * 13), u.ay + .3, .7],
    high: (u, k) => [k * (u.ax + .05), u.ay + 1.02, .2], open: (u, k, t) => [k * (u.ax + .68), u.ay + .1 + .06 * Math.sin(t * 5), .4], over: (u, k) => [k * .5, u.my + 1.12, .1], glass: (u, k) => [k * .7, u.my + .1, u.mz + .02], crown: (u, k) => [k * .52, u.my + .92, .35], me: (u, k, t) => [k * .3, u.my - .66, u.mz + .1], point: (u, k, t) => [k * (u.ax + .6), u.ay + .28 + .05 * Math.sin(t * 8), .45], link: (u, k) => [k * (u.ax + .55), u.ay + .12, .1] };
  // o.L / o.R: senarai [masa mula, pose]; pose bertukar dengan lembut
  function arm(u, a, t, q, seq) { if (typeof seq === 'string') seq = [[0, seq]]; let v = P.rest(u, a.k, t); for (const [s0, n] of seq || []) { const w = ease((q - s0) / .28), b = P[n](u, a.k, t); v = v.map((x, i) => x + (b[i] - x) * w); } setArm(u, a, ...v); }
  function pose(c, t, talk, o = {}) {
    const u = c.userData, f = u.face.userData, ph = c.name.length * 1.3, br = Math.sin(t * 5 + ph), q = o.q === undefined ? 9 : o.q;
    c.scale.setScalar(o.s || 1); u.th.value = .024 * (o.s || 1); u.body.scale.set(1 - .018 * br - talk * .02, 1 + .02 * br + talk * .035, 1 - .018 * br); u.body.rotation.set(0, 0, .05 * Math.sin(t * 2.6 + ph) + (o.tilt || 0)); u.body.position.y = u.hip;
    const bl = (t * .9 + ph) % 2.7 < .1; f.eyes.forEach((e, i) => { const shut = o.shut || (o.wink && i === 1); e.visible = !shut && !(f.gl && !(o.low > .1)); e.scale.y = bl ? .12 : 1 + (o.wide || 0) * .12; f.lids[i].visible = !!shut; });
    f.brows.forEach((b, i) => b.position.y = .55 + talk * .06 + (o.wide || 0) * .12 + (o.brow && i === 0 ? .11 * o.brow : 0)); if (f.gl) f.brows.forEach(b => b.position.y -= .06); if (f.gl) f.gl.position.set(0, -.3 * (o.low || 0), .06 * (o.low || 0));
    f.sm.visible = !!o.coy && talk < .12; f.mo.visible = !f.sm.visible; f.mo.scale.set(.86 + .18 * talk + (o.big || 0) * .1, .42 + .78 * talk + (o.big || 0) * .25, 1); f.tg.visible = !!o.tongue;
    arm(u, u.arms[0], t, q, o.L || 'hip'); arm(u, u.arms[1], t, q, o.R || 'rest'); u.legs.forEach(l => l.rotation.set(0, 0, 0)); if (o.walk) u.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 9 + i * PI) * .5 * o.walk);
    c.visible = true;
  }
  const look = (px, py, pz, tx, ty, tz) => { cam.position.set(px, py, pz); cam.lookAt(tx, ty, tz); };
  const SKY = { koko: ['#ffc27d', '#ffe9cf'], kambing: ['#9fd4ee', '#fff3e4'], sakura: ['#ff9fbd', '#ffe6ea'], kurma: ['#f6b56a', '#ffe8c4'], camu: ['#6fc3e8', '#ffe3d6'], acai: ['#8a62d8', '#ffc4e0'], rhubarb: ['#a5d8b0', '#fff1cf'], manggis: ['#c878b8', '#ffe2c2'], gabung: ['#e58aa8', '#ffe4c4'] };
  let fade = 0;

  const rays = {}; function rayTex(a, b) { const k = a + b; return rays[k] || (rays[k] = tex(1024, 1024, c => { c.fillStyle = a; c.fillRect(0, 0, 1024, 1024); c.fillStyle = b; for (let i = 0; i < 22; i++) { const x = i / 22 * 6.2832; c.beginPath(); c.moveTo(512, 512); c.lineTo(512 + 900 * Math.cos(x), 512 + 900 * Math.sin(x)); c.lineTo(512 + 900 * Math.cos(x + .143), 512 + 900 * Math.sin(x + .143)); c.fill(); } })); }
  function render(t, view = {}) {
    const DUR = TL.dur; t = clamp(t, 0, DUR - .01);
    let i = TL.scenes.findIndex(s => t < s.s + s.d); if (i < 0) i = TL.scenes.length - 1;
    const s = TL.scenes[i], q = t - s.s, id = s.id, e = +(TL.env[Math.floor(t * 20)] || 0) / 9, e2 = +(TL.env[Math.floor(t * 20) + 1] || 0) / 9, fr = t * 20 % 1, talk = e + (e2 - e) * fr;
    const inn = id === 'buka' || id === 'tutup';
    C.charm.visible = false; ORDER.forEach(n => C[n].visible = false); [bigDate, glass, pack, petals, slide, carpet, podium, cup].forEach(o => o.visible = false); orbs.forEach(o => o.visible = false); drops.forEach(o => o.visible = false); trail.forEach(o => o.visible = false); steam.forEach(o => o.visible = false);
    kitchen.visible = inn; riser.visible = id === 'tutup'; garden.visible = !inn; S.fog = inn ? null : new T.Fog(SKY[id][1], 9, 34); S.background = new T.Color('#5a3626');
    if (!inn) { skyU.a.value.set(SKY[id][0]); skyU.b.value.set(SKY[id][1]); }
    fade = 0; cam.fov = inn || id === 'gabung' ? 34 : 41; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
    const c = C[id], D = s.d, push = q / D * .5, at = (a, b) => q > a * D && q < b * D;
    const steamAt = (x, y, z) => steam.forEach((m, k) => { const u = (t * .35 + k / 9) % 1; m.visible = true; m.position.set(x + Math.sin(u * 5 + k) * .22, y + u * 1.7, z); m.scale.setScalar(.45 + u * .9); m.material.opacity = .34 * Math.sin(u * PI); });
    cup.getObjectByName('air').rotation.z = C.charm.getObjectByName('air').rotation.z = -t * 1.3; cup.scale.setScalar(1); cup.rotation.y = -.5;
    let pc = 'none', sc = [0, 2, 0];

    if (id === 'buka') { const h = C.charm, z = ease((q - D + 1.5) / 1.5), a = ease(q / 3); h.position.set(0, .04, 0); pose(h, t, talk, { q, brow: at(.08, .5) ? 1 : 0, wink: at(.3, .42), L: 'hip', R: [[0, 'wave'], [D * .22, 'rest'], [D * .45, 'me'], [D * .72, 'wave']] }); h.rotation.y = .16 * Math.sin(t * 1.3) * (1 - z);
      look(0, 1.9 + 2.9 * Math.sin(z * PI * .5) - 1.5 * z * z, (9.4 - a * 1.4) * (1 - z) + .02, 0, 1.45 + .45 * z, 0); if (z < .5) steamAt(0, 2.1, -.1); fade = ease((q - D + .4) / .4); }
    if (id === 'koko') { const j = clamp(q / .85); c.position.set(2.6 * (1 - j), Math.sin(j * PI) * 2.4, -2.6 * (1 - j)); pose(c, t, talk, { q, wide: q < 1 ? 1 : 0, big: 1, L: 'hip', R: [[0, 'high'], [1.2, 'chest'], [D * .65, 'fist']], tilt: q > 1.2 ? -.03 : 0 }); c.rotation.set(q > 1.2 ? -.06 : 0, -.2 * (1 - j) + .1 * Math.sin(t * 1.5), (1 - j) * -.6); look(.5 - push, 1.9, 7.3 - push, 0, 1.5, 0); drops.forEach((d, k) => { const u = q - .02, a = k * 2.4, y = (2.5 + rnd(k) * 3) * u - 5 * u * u; if (u > 0 && y > -.2) { d.visible = true; d.position.set(2.6 + Math.cos(a) * u * 1.6, y + .3, -2.6 + Math.sin(a) * u * 1.6); } }); fade = 1 - ease(q / .35); }
    if (id === 'kambing') { slide.visible = true; const u = ease(q / 1.25), p = slide.userData.curve.getPoint(u * .72); c.position.copy(p).add(V(0, .06, 0)); const hug = [[0, 'high'], [1.2, 'hug'], [D * .48, 'open'], [D * .8, 'hug']]; pose(c, t, talk, { q, L: hug, R: hug, shut: at(.3, .46) || at(.84, 1), tilt: q > 1.3 ? .09 * Math.sin(t * 6) : 0 }); c.rotation.set(u < 1 ? -.3 * (1 - u) : 0, (1 - u) * .5 + .12 * Math.sin(t * 1.7), 0); look(-.4 + push * .6, 2.1, 7.8 - push, 0, 1.45, 0); }
    if (id === 'sakura') { const u = ease(q / 1.2), shy = at(.0, .3) || at(.86, 1); c.position.set(Math.sin(q * 2) * .5 * (1 - u), 3.4 * (1 - u) + .14 + .1 * Math.sin(t * 2.2), 0); pose(c, t, talk, { q, coy: 1, shut: shy, wide: at(.35, .5) ? 1 : 0, L: [[0, 'open'], [D * .5, 'hip']], R: [[0, 'mouth'], [D * .32, 'open'], [D * .84, 'mouth']], tilt: shy ? .1 : 0 }); c.rotation.y = (1 - u) * 5 + .15 * Math.sin(t * 1.4); look(.3 - push * .5, 2, 7 - push, 0, 1.65, 0); pc = 'fall'; }
    if (id === 'kurma') { const u = pop(q / .4), w1 = D * .3, w2 = D * .62, l = ease((q - w2) / .5); c.position.set(0, 0, 0); const sq = [[0, 'stop'], [w1, 'flex'], [w2, 'over']]; pose(c, t, talk, { q, s: Math.max(.01, u), wide: q < w1 ? 1.4 : 0, big: q > w1 ? 1 : 0, brow: q > w2 ? 1 : 0, L: sq, R: sq, tilt: q < w1 ? .05 * Math.sin(t * 22) : 0 }); bigDate.visible = q > w2 - .1; bigDate.scale.setScalar(Math.max(.01, l)); bigDate.position.set(0, 3.08 + (1 - l) * 2.4 + .05 * Math.sin(t * 5), .1); bigDate.rotation.z = .07 * Math.sin(t * 2.6); c.rotation.y = .12 * Math.sin(t * 1.6); look(-.5 + push * .6, 1.6, 7.6 - push, 0, 1.75, 0); }
    if (id === 'camu') { const a = clamp(q / .75), hit = q > .75 ? Math.max(0, 1 - (q - .75) / .3) : 0; c.position.set(-4 * (1 - a), 5 * (1 - a * a), -4 * (1 - a)); pose(c, t, talk, { q, big: 1, wide: q < 1.2 ? 1 : 0, wink: at(.86, .97), L: 'hip', R: [[0, 'high'], [D * .45, 'fist'], [D * .8, 'high']] }); c.rotation.set(0, .9 * (1 - a) + .16 * Math.sin(t * 1.8), -.5 * (1 - a)); const sq = 1 - .22 * hit; c.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); const p = c.getObjectByName('jubah').geometry.attributes.position; for (let k = 0; k < p.count; k++) { const y = -p.getY(k); p.setZ(k, -(.35 + .6 * (1 - a)) * y - .13 * y * Math.sin(t * 9 - y * 3 + p.getX(k) * 2)); } p.needsUpdate = true; c.getObjectByName('jubah').geometry.computeVertexNormals(); look(.3, 1.8 + hit * .06 * Math.sin(t * 60), 7.4 - push, 0, 1.6, 0);
      if (q > .75) drops.forEach((d, k) => { const u = q - .75, an = k * 2.4, y = (1.2 + rnd(k) * 1.6) * u - 4 * u * u; if (y > 0) { d.visible = true; d.scale.setScalar(.05 + rnd(k) * .07); d.position.set(Math.cos(an) * (.6 + u * 3), y, Math.sin(an) * (.6 + u * 3)); } }); }
    if (id === 'acai') { const u = 1 - Math.pow(1 - clamp(q / 1.1), 3), lo = ease((q - D * .34) / .35) * (1 - ease((q - D * .72) / .35)); c.position.set(4.2 * (1 - u) + .22 * Math.sin(t * 1.7), .46 + .16 * Math.abs(Math.sin(q * 3)) * (1 - u), .2); pose(c, t, talk, { q, low: lo, brow: at(.34, 1) ? 1.3 : 0, L: [[0, 'open'], [1.2, 'hip']], R: [[0, 'open'], [D * .28, 'glass'], [D * .78, 'point']] }); c.rotation.set(0, -.45 * (1 - u) + .12 * Math.sin(t * 1.3), .2 * (1 - u) + .06 * Math.sin(t * 1.7)); trail.forEach((m, k) => { m.visible = q < 2.1; m.position.set(c.position.x + 3.9, .5 + k * .33 + .05 * Math.sin(t * 9 + k), -.35); m.material.opacity = .8 * clamp(2.1 - q); }); look(-.4 + push * .5, 1.7, 7.2 - push, 0, 1.5, 0); }
    if (id === 'rhubarb') { const la = q > 1.1 && q < Math.min(D, 3), h = Math.abs(Math.sin(q * 6)), amp = q < .8 ? .7 : la ? .2 : .06; c.position.set(q < .8 ? -1.6 * (1 - q / .8) : 0, h * amp, 0); const sour = q > .15 && q < 1.15, both = [[0, 'rest'], [.2, 'stop'], [1.15, 'hug'], [Math.min(D * .7, 2.9), 'wave']]; pose(c, t, sour ? 0 : talk, { q, shut: sour || la, tongue: sour, big: la ? 1 : 0, L: both.slice(0, 3).concat([[Math.min(D * .7, 2.9), 'hip']]), R: both, tilt: la ? .1 * Math.sin(t * 16) : sour ? .04 * Math.sin(t * 30) : 0 }); const sq = 1 - .14 * Math.pow(1 - h, 3); c.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); c.rotation.set(0, .16 * Math.sin(t * 2), 0); look(.4 - push, 1.9, 8.3 - push, 0, 1.85, 0); }
    if (id === 'manggis') { carpet.visible = true; const u = ease(q / 1.7); c.position.set(0, .06 + .04 * Math.abs(Math.sin(t * 9)) * (1 - u), -4.4 * (1 - u)); pose(c, t, talk, { q, walk: q < 1.6 ? 1 : 0, wink: at(.84, .97), brow: at(.5, 1) ? 1 : 0, L: 'hip', R: [[0, 'rest'], [1.3, 'crown'], [D * .55, 'open']] }); c.rotation.y = .1 * Math.sin(t * 2); look(.25, 1.9 - push * .3, 7.2 - push, 0, 1.55, 0); }
    if (id === 'gabung') {
      podium.visible = true; const te = (s.hit || s.e) - s.s, j = q - te + .15, m = ease((j - .25) / .75), pk = pop((j - 1.05) / .6); look(0, 3.3 - .7 * ease(j / 1.2), 13.4 - 3 * ease(j / 1.4), 0, 1.75 + .3 * ease(j), 0);
      ORDER.forEach((n, k) => { const a = C[n], back = k % 2, x = (k - 3.5) * .47, z = back ? -.9 : .75, hop = j > 0 ? Math.sin(clamp(j / .8) * PI / 2) * 2.1 : Math.abs(Math.sin(q * 4 + k * .5)) * .14; if (m < .55) { pose(a, t + k * .13, talk, { s: .58 * (1 - m * 1.6), big: 1, wide: 1, L: j > 0 ? 'high' : 'link', R: j > 0 ? 'high' : 'link' }); a.position.set(x, .3 + (back ? .75 : 0) + hop, z); a.rotation.set(0, -x * .1 + .25 * Math.sin(t * 3 + k), 0); }
        if (m > .15 && j < 1.35) { const w = ease((j - .45) / .8), an = Math.atan2(z, x) + w * 7, r = Math.hypot(x, z) * (1 - w) + .02; orbs[k].visible = true; orbs[k].position.set(Math.cos(an) * r, 2.9 + .6 * Math.sin(w * PI) - w * 1.5, Math.sin(an) * r); } });
      if (j > .1) { cup.visible = true; const cs = pop((j - .1) / .4); cup.scale.setScalar(Math.max(.01, cs)); cup.position.set(0, .3, 1.1 * ease((j - 1) / .5)); }
      if (j > 1.05) { drops.forEach((d, k) => { const u = (j - 1.05) * .75, a = k * 2.4, y = (3.4 + rnd(k) * 3) * u - 4 * u * u; d.visible = y > -1.2; d.position.set(Math.cos(a) * u * (1 + rnd(k + 9) * 1.8), 1.5 + y, 1 + Math.sin(a) * u * 1.4); d.scale.set(.04 + rnd(k) * .06, .06 + rnd(k) * .08, .04 + rnd(k) * .06); }); pack.visible = true; pack.scale.setScalar(Math.max(.01, pk) * .98); pack.position.set(0, 1 + .75 * ease((j - 1.05) / .7), -.75); pack.rotation.set(0, (1 - ease((j - 1.05) / .8)) * -2.2, 0); }
      const fl = clamp(1 - Math.abs(j - 1.1) / .22); fade = -fl * .85; sc = [0, 2.5, 0]; }
    if (id === 'tutup') { const z1 = s.segs[1].v - s.s - .3, w = ease((q - z1) / .8), h = C.charm; pack.visible = true; pack.scale.setScalar(1); pack.position.set(0, 1.12 + .55 * (1 - w), -.5); pack.rotation.set(0, .05 * Math.sin(t * .8), 0);
      cup.visible = glass.visible = w > .02; cup.scale.setScalar(.5 * Math.max(.02, w)); cup.position.set(-1.25, 0, 1.2); cup.rotation.y = PI + .4; glass.position.set(1.38, 0, 1.2); glass.scale.setScalar(.58 * Math.max(.02, w)); if (w > .9) steamAt(-1.25, .75, 1.2);
      const lean = ease((q - z1 + 2.3) / .8) * (1 - w), all = q > s.segs[1].v - s.s - .1; h.position.set(0, .02, 1.7 + lean * .9); pose(h, t, all || s.segs[0].e > t ? talk : 0, { q, s: 1 - .5 * w, wink: q > z1 - .75 && q < z1 + .1, brow: lean > .3 ? 1.3 : 0, big: w, L: [[0, 'open'], [z1 - 2.2, 'hip'], [z1, 'hip']], R: [[0, 'open'], [z1 - 2.2, 'me'], [z1, 'hip']] }); h.rotation.set(lean * .1, .1 * Math.sin(t * 1.4), 0);
      if (w > .02) [['koko', -.72, 1.5, .33], ['kambing', .74, 1.5, .35], ['sakura', -1.3, 2.75, .27], ['kurma', -.82, 2.9, .27], ['acai', -.32, 3, .25], ['manggis', .22, 3, .25], ['camu', .76, 2.9, .25], ['rhubarb', 1.28, 2.75, .27]].forEach(([n, x, z, k0], k) => { const a = C[n]; pose(a, t + k * .2, talk, { s: k0 * Math.max(.05, pop((q - z1 - k * .05) / .45)), R: 'wave', L: k % 2 ? 'wave' : 'hip', big: 1 }); a.position.set(x, .02 + .07 * Math.abs(Math.sin(t * 4 + k)), z); if (n === 'acai') a.position.y += .1; a.rotation.y = -x * .12; });
      look(.12 * Math.sin(q * .5), 2.2 + .8 * w, 9.2 - lean * 1.3 + 2.4 * w, 0, 1.95 - lean * .3 + .2 * w, 0); fade = q < .3 ? -(1 - ease(q / .3)) * .6 : ease((q - D + .35) / .35); }

    if (pc === 'fall') { petals.visible = true; const m = new T.Matrix4(), qn = new T.Quaternion(); for (let k = 0; k < 60; k++) { const u = (rnd(k) + t * (.09 + rnd(k + 5) * .07)) % 1; qn.setFromEuler(new T.Euler(t * 2 + k, t * 1.4 + k * 2, k)); m.compose(V((rnd(k + 9) - .5) * 7 + Math.sin(t + k) * .5, 6.5 - u * 7, (rnd(k + 17) - .7) * 6), qn, V(1, 1, 1)); petals.setMatrixAt(k, m); } petals.instanceMatrix.needsUpdate = true; }
    { const p = sg.attributes.position; for (let k = 0; k < SN; k++) p.setXYZ(k, (rnd(k) - .5) * 8 + Math.sin(t * .6 + k) * .3, sc[1] - 2 + ((rnd(k + 3) * 6 + t * .25) % 6), (rnd(k + 6) - .6) * 6); p.needsUpdate = true; spark.material.opacity = .55 + .3 * Math.sin(t * 3); }
    spark.visible = false;
    const vw = Math.round(view.w || W0), vh = Math.round(view.h || H0), who = C[view.who] || c || C.charm; let bg = null;
    if (view.close) { S.updateMatrixWorld(true); const p = who.userData.face.getWorldPosition(V(0, 0, 0)), z = who.scale.x; cam.fov = 30; cam.position.set(p.x + (view.dx || .5) * z, p.y + .25 * z, p.z + (view.dist || 4.1) * z); cam.lookAt(p.x, p.y + (view.dy || 0) * z, p.z); }
    if (view.rays) { garden.visible = kitchen.visible = false; S.fog = null; S.background = bg = rayTex(...view.rays); [slide, carpet, podium].forEach(o => o.visible = false); if (view.only) ORDER.forEach(n => C[n].visible = n === view.who); }
    if (view.roll) cam.rotateZ(view.roll); cam.fov /= view.zoom || 1; cam.setViewOffset(vw, vh, 0, -(view.shift || 0) * vh, vw, vh); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    R.setViewport(0, 0, vw, vh); R.setScissor(0, 0, vw, vh); R.setScissorTest(true); R.render(S, cam);
    pm.uniforms.ink.value = view.ink || 1; R.copyFramebufferToTexture(new T.Vector2(0, 0), fb); R.render(post, oc); cam.clearViewOffset();
    const mp = V(0, -.4, .3); who.userData.face.localToWorld(mp).project(cam); cam.aspect = vw / vh;
    return { i, scene: s, fade, q, w: vw, h: vh, mx: mp.x * .5 + .5, my: .5 - mp.y * .5 + (view.shift || 0) };
  }
  let fb = null, W0 = 1, H0 = 1; const post = new T.Scene(), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), pm = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { m: { value: null }, r: { value: new T.Vector2() }, k: { value: 1 }, ink: { value: 1 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
uniform sampler2D m;uniform vec2 r;uniform float k,ink;
vec4 g(vec2 o){return texture2D(m,(gl_FragCoord.xy+o)/r);}
float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec4 c0=g(vec2(0.));vec3 c=c0.rgb;float d=1.7*k*ink;
 vec4 a=g(vec2(-d,-d)),b=g(vec2(d,-d)),e=g(vec2(-d,d)),f=g(vec2(d,d));vec3 e1=a.rgb-f.rgb,e2=b.rgb-e.rgb;
 float ed=sqrt(dot(e1,e1)+dot(e2,e2)),pk=step(c0.a,.75),al=max(max(abs(a.a-f.a),abs(b.a-e.a)),0.);
 float l=L(c);vec3 h=c/max(l,.02);float n=5.;float q=(floor(l*n)+smoothstep(.35,.65,fract(l*n)))/n;vec3 p=clamp(h*mix(l,q+.03,.75),0.,1.);
 p=clamp(mix(vec3(L(p)),p,1.38)*1.05,0.,1.);
 vec2 u=mat2(.7071,-.7071,.7071,.7071)*gl_FragCoord.xy/(9.*k);float dt=length(fract(u)-.5),rad=.62*sqrt(clamp(.86-l,0.,1.));
 p=mix(p,p*vec3(.70,.60,.68),(1.-smoothstep(rad-.1,rad+.1,dt))*step(.12,l)*.85);
 float hi=(1.-smoothstep(.1,.2,dt))*smoothstep(.8,.95,l)*.10;p-=hi;
 p=mix(p,vec3(.075,.03,.05),smoothstep(.30+(1.-ink)*.5,.46+(1.-ink)*.5,ed));
 vec3 o=mix(p,c,pk);o=mix(o,vec3(.075,.03,.05),smoothstep(.2,.4,al));gl_FragColor=vec4(o,1.);}` });
  { const q = new T.Mesh(new T.PlaneGeometry(2, 2), pm); q.frustumCulled = false; post.add(q); }
  const film = { render, tl(x) { TL = x; }, size(w, h) { W0 = w; H0 = h; R.setPixelRatio(1); R.setSize(w, h, false); if (fb) fb.dispose(); fb = new T.FramebufferTexture(w, h); fb.minFilter = fb.magFilter = T.LinearFilter; pm.uniforms.m.value = fb; pm.uniforms.r.value.set(w, h); pm.uniforms.k.value = w / 720; } };
  return film;
};
