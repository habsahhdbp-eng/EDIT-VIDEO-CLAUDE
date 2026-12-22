// Dunia 3D Charmello. render(t) melukis bingkai pada saat t, jadi fail ini boleh diguna semula untuk render akhir.
window.makeFilm = function (canvas, TL, packURL) {
  const T = THREE, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const pop = x => { x = clamp(x); return x === 0 ? 0 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
  const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

  const R = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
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
  const irisT = tex(256, 256, (c, w) => { const g = c.createRadialGradient(128, 150, 20, 128, 128, 128); g.addColorStop(0, '#e59a45'); g.addColorStop(.55, '#a4541c'); g.addColorStop(1, '#3a1608'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(255,205,130,.35)'; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; c.beginPath(); c.moveTo(128 + 45 * Math.cos(a), 128 + 45 * Math.sin(a)); c.lineTo(128 + 100 * Math.cos(a), 128 + 100 * Math.sin(a)); c.stroke(); } c.fillStyle = '#120604'; c.beginPath(); c.arc(128, 128, 56, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(92, 84, 25, 0, 7); c.fill(); c.beginPath(); c.arc(162, 168, 11, 0, 7); c.fill(); });
  const irisM = new T.MeshBasicMaterial({ map: irisT, toneMapped: false }), mouthM = new T.MeshBasicMaterial({ color: '#4a0f12' }), tongueM = new T.MeshBasicMaterial({ color: '#ef7480' });
  const half = (() => { const s = new T.Shape(); s.moveTo(-1, 0); s.quadraticCurveTo(0, .12, 1, 0); s.bezierCurveTo(.9, -1.25, -.9, -1.25, -1, 0); return new T.ShapeGeometry(s, 20); })();
  const smileG = new T.TorusGeometry(1, .1, 10, 24, PI * .7);
  function face(p, x, y, z, s, o = {}) {
    const f = G(p, x, y, z); f.scale.setScalar(s); const eyes = [], brows = [];
    const gap = o.gap || .42;
    for (const k of [-1, 1]) { const e = G(f, k * gap, .18, 0); ball(e, white, 0, 0, 0, .33, .37, .2);
      const ir = add(e, new T.CircleGeometry(.225, 32), irisM, -k * .03, -.01, .203); ir.castShadow = false; eyes.push(e);
      const b = add(f, new T.CapsuleGeometry(.045, .28, 6, 10), M(o.brow || '#3a1a10'), k * gap, .68, .08); b.rotation.z = PI / 2 + k * -.18; brows.push(b);
      const ck = ball(f, M(o.blush || '#ff8f8f', { transparent: true, opacity: .55, clearcoat: 0 }), k * (gap + .3), -.26, .0, .17, .11, .06); ck.castShadow = false; }
    if (o.glasses) eyes.forEach(e => e.visible = false);
    const sm = add(f, smileG, o.smile ? new T.MeshBasicMaterial({ color: o.smile }) : mouthM, 0, -.12, .16, .24); sm.rotation.z = PI * 1.15; sm.castShadow = false;
    const mo = G(f, 0, -.24, .19); const a = add(mo, half, mouthM, 0, 0, 0, .22), b = add(mo, half, tongueM, 0, -.13, .006, .13, .07, 1); a.castShadow = b.castShadow = false;
    f.userData = { eyes, brows, sm, mo }; return f;
  }
  function limb(p, m, x, y, z, len, r, hand) { const g = G(p, x, y, z); add(g, new T.CapsuleGeometry(r, len, 8, 14), m, 0, -len / 2, 0); if (hand) { ball(g, hand, 0, -len - r * .6, 0, r * 1.65); const th = ball(g, hand, r * 1.3, -len - r * .2, r * .5, r * .65, r, r * .65); } return g; }
  function shoe(p, m, s = 1) { ball(p, m, 0, 0, .1 * s, .2 * s, .15 * s, .3 * s); add(p, new T.CylinderGeometry(.19 * s, .19 * s, .05 * s, 24), white, 0, -.12 * s, .1 * s, 1, 1, 1.5); }
  // o: warna anggota, kedudukan bahu/pinggul
  function rig(name, o, build) {
    const g = new T.Group(), body = G(g, 0, o.hip, 0); g.name = name; build(body, g);
    const m = M(o.skin), hand = M(o.hand || o.skin), legs = [], arms = [];
    for (const k of [-1, 1]) { const l = limb(g, m, k * o.lx, o.hip + .1, 0, o.hip - .08, .085); const f = G(l, 0, -o.hip + .05, 0); shoe(f, M(o.shoe), o.big || 1); legs.push(l);
      const a = limb(body, m, k * o.ax, o.ay, .08, .52, .08, hand); a.rotation.z = k * .5; arms.push(a); }
    g.userData = { body, legs, arms, face: g.getObjectByName('muka') || body.userData.face, hip: o.hip, name }; S.add(g); return g;
  }
  function crown(p, y, r, jewel) { const c = G(p, 0, y, 0); add(c, new T.CylinderGeometry(r, r * .92, .16, 32, 1, true), Object.assign(gold.clone(), { side: 2 })); add(c, new T.TorusGeometry(r * .93, .035, 10, 32), gold, 0, -.08, 0).rotation.x = PI / 2;
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + PI / 2; const x = Math.cos(a) * r, z = Math.sin(a) * r; add(c, new T.ConeGeometry(r * .3, .3, 4), gold, x, .2, z); jewel ? add(c, new T.OctahedronGeometry(.085), M('#e9fbff', { roughness: 0, metalness: .2, clearcoat: 1, envMapIntensity: 3 }), x, .4, z) : ball(c, M('#e4405f', { clearcoat: 1, roughness: .1 }), x, .37, z, .055); } return c; }

  // ---------- lapan sahabat ----------
  const C = {};
  C.koko = rig('koko', { hip: .55, lx: .27, ax: .74, ay: .75, skin: '#8a4a22', shoe: '#5a2a16' }, b => {
    const g = new T.SphereGeometry(1, 120, 60), a = g.attributes.position, col = [], c1 = new T.Color('#7a3214'), c2 = new T.Color('#d97b2b'), c = new T.Color();
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), th = Math.atan2(z, x), rg = Math.cos(th * 10), k = 1 + .055 * rg * (1 - y * y); a.setXYZ(i, x * k * .8, y * 1.15 + (y > .8 ? (y - .8) * .5 : 0), z * k * .72); c.copy(c1).lerp(c2, clamp(.5 + .35 * rg + .25 * y)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); add(b, g, M('#fff', { vertexColors: true, roughness: .42 }), 0, 1.05, 0);
    crown(b, 2.2, .36); b.userData.face = face(b, 0, 1.2, .72, .82);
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
    const f = face(b, 0, 1.5, .62, .72, { gap: .4 }); f.userData.sm.position.set(0, -.36, .2); f.userData.mo.position.set(0, -.42, .24); b.userData.face = f;
  });
  C.sakura = rig('sakura', { hip: .6, lx: .16, ax: .36, ay: .62, skin: '#ffd9cf', shoe: '#e0708f' }, b => {
    const pm = M('#ffb0c6', { roughness: .55 }), pm2 = M('#f684a6', { roughness: .55 });
    for (let i = 0; i < 5; i++) { const p = add(b, petal(1.02, 1.12), pm, 0, 1.42, -.08); p.rotation.z = i * PI * .4; p.rotation.x = 0; const q = add(b, petal(.55, .85), pm2, 0, 1.42, -.0); q.rotation.z = i * PI * .4; }
    ball(b, M('#ffe2da'), 0, 1.42, .2, .58, .54, .36);
    for (let i = 0; i < 9; i++) { const a = PI * (.12 + .76 * i / 8), x = Math.cos(a) * .6, y = 1.42 + Math.sin(a) * .58; ball(b, gold, x, y, .32, .055); }
    ball(b, pm2, 0, .62, 0, .3, .38, .26); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const h = G(b, 0, .5 - r * .16, 0); h.rotation.y = i / 9 * PI * 2 + r * .35; const p = add(h, petal(.42, .62), r ? pm : pm2, 0, 0, .16); p.rotation.x = PI - .62 - r * .16; }
    b.userData.face = face(b, 0, 1.43, .5, .68);
  });
  C.kurma = rig('kurma', { hip: .5, lx: .2, ax: .5, ay: .85, skin: '#b07a46', shoe: '#d63f3f' }, b => {
    ball(b, M('#a86d3a', { roughness: .6 }), 0, .92, 0, .56, 1, .5); tube(b, M('#6d3f1c'), [[0, 1.9, .06], [0, 1.72, .33]], .04); for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.28; const y = -.7 + rnd(i + 5) * 1.3, r = Math.sqrt(1 - y * y); const l = ball(b, M('#8b5529'), Math.cos(a) * r * .55, .92 + y, Math.sin(a) * r * .48, .03, .13, .03); }
    const h = add(b, new T.TorusGeometry(.42, .085, 12, 40), M('#e23b3b'), 0, 1.55, 0, 1, .9, 1.6); h.rotation.x = PI / 2; b.userData.face = face(b, 0, 1.05, .48, .7, { brow: '#4a230c' });
  });
  const bigDate = new T.Group(); ball(bigDate, M('#5b2412', { roughness: .22, clearcoat: 1 }), 0, 0, 0, 1.05, .52, .52); for (let i = 0; i < 7; i++) { const a = -1 + i * .33; tube(bigDate, M('#7c3819', { roughness: .3 }), [[-.85, .2 * Math.cos(a), .25 + .1 * Math.sin(a)], [0, .47 * Math.cos(a * 1.1), .5 * Math.sin(a + 1.5)], [.85, .2 * Math.cos(a), .25 + .1 * Math.sin(a)]], .02); } ball(bigDate, M('#c99a5b'), 1.02, 0, 0, .12, .2, .2); S.add(bigDate);
  C.camu = rig('camu', { hip: .5, lx: .25, ax: .82, ay: .8, skin: '#d13a45', shoe: '#f2c14e' }, b => {
    ball(b, M('#c81e33', { roughness: .16, clearcoat: 1, clearcoatRoughness: .05 }), 0, .92, 0, .88, .85, .82); tube(b, leafD, [[0, 1.72, 0], [.05, 1.95, 0], [.16, 2.05, 0]], .05); for (const k of [-1, 1]) add(b, leaf(.34, .7), leafM, 0, 1.76, 0).rotation.set(-.2, 0, k * 1.15);
    const cg = new T.PlaneGeometry(1.7, 1.9, 14, 14); cg.translate(0, -.95, 0); const cp = add(b, cg, M('#ff5a4d', { side: 2, roughness: .6 }), 0, 1.42, -.72); cp.name = 'jubah';
    const bd = add(b, new T.CircleGeometry(.24, 40), new T.MeshBasicMaterial({ map: tex(256, 256, c => { c.fillStyle = '#ffd35a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#fff6dd'; c.lineWidth = 18; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke(); c.fillStyle = '#b3192c'; c.font = '900 170px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('C', 128, 138); }) }), 0, .4, .725); bd.rotation.x = .55; bd.castShadow = false;
    b.userData.face = face(b, 0, 1.08, .78, .84);
  });
  C.acai = rig('acai', { hip: .5, lx: .26, ax: .8, ay: .78, skin: '#54316f', shoe: '#f4f0ff' }, (b, g) => {
    ball(b, M('#33164f', { roughness: .3, clearcoat: .7, sheen: 1, sheenColor: '#a98be0' }), 0, .9, 0, .85, .85, .8); add(b, new T.CylinderGeometry(.16, .24, .12, 20), M('#86603a'), 0, 1.76, 0); add(b, leaf(.36, .7), leafM, .05, 1.78, 0).rotation.z = -.9;
    const f = face(b, 0, 1.0, .76, .84, { glasses: 1, smile: '#e7b8ff', brow: '#1d0a2c' }); b.userData.face = f;
    for (const k of [-1, 1]) { ball(f, dark, k * .39, .2, .13, .36, .27, .09); const h = ball(f, new T.MeshBasicMaterial({ color: '#bda5ff' }), k * .39 - .12, .3, .21, .09, .035, .02); h.rotation.z = .4; h.castShadow = false; } tube(f, dark, [[-.1, .27, .16], [.1, .27, .16]], .035);
    const sk = G(g, 0, 0, 0); sk.name = 'papan'; add(sk, new T.CapsuleGeometry(.32, 1.15, 8, 20), M('#ff78a8'), 0, -.2, 0, .13, 1, 1).rotation.set(0, 0, PI / 2); for (const x of [-.5, .5]) for (const z of [-.2, .2]) add(sk, new T.CylinderGeometry(.11, .11, .09, 20), gold, x, -.35, z).rotation.x = PI / 2;
  });
  C.rhubarb = rig('rhubarb', { hip: .55, lx: .2, ax: .42, ay: .95, skin: '#d8506a', shoe: '#7bb33f', big: 1.6 }, b => {
    const g = new T.CylinderGeometry(.42, .46, 2.1, 72, 30), a = g.attributes.position, col = [], c = new T.Color(), r = new T.Color('#d42a4e'), gr = new T.Color('#a9cf57');
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), th = Math.atan2(z, x), k = 1 + .05 * Math.cos(th * 12); a.setX(i, x * k); a.setZ(i, z * k); const v = (y + 1.05) / 2.1; c.copy(r).lerp(gr, clamp(v * 1.5 - .62 + .08 * Math.cos(th * 12))); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = M('#fff', { vertexColors: true, roughness: .35, clearcoat: .6 }); add(b, g, m, 0, 1.05, 0); ball(b, M('#a9cf57'), 0, 2.08, 0, .42, .16, .42);
    [[0, 0, 1.25], [-.6, .1, 1.1], [.6, .1, 1.1], [-1.15, -.1, .85], [1.15, -.1, .85]].forEach(([z, x, h], i) => { const l = add(b, leaf(h * .85, h, .22), i % 2 ? leafD : leafM, 0, 2.05, -.05 * i); l.rotation.set(x, 0, z); });
    b.userData.face = face(b, 0, 1.38, .4, .66, { gap: .4 });
  });
  C.manggis = rig('manggis', { hip: .55, lx: .25, ax: .82, ay: .75, skin: '#6d2a55', shoe: '#e9b44c' }, b => {
    ball(b, M('#4d1236', { roughness: .32, clearcoat: .7 }), 0, .88, 0, .88, .82, .82); for (let i = 0; i < 4; i++) { const h = G(b, 0, 1.63, 0); h.rotation.y = i * PI / 2 + PI / 4; ball(h, M('#8fb24a'), 0, .0, .34, .3, .07, .36).rotation.x = .38; } crown(b, 1.86, .4, 1);
    b.userData.face = face(b, 0, .98, .78, .84, { smile: '#ff9fb4', brow: '#1d0614' }); const f = b.userData.face; for (const k of [-1, 1]) for (let i = 0; i < 3; i++) tube(f, dark, [[k * (.6 + i * .06), .42 - i * .09, .12], [k * (.74 + i * .05), .5 - i * .08, .12]], .022, 4);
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
  const swirlT = tex(512, 512, (c, w) => { c.fillStyle = '#4b2113'; c.fillRect(0, 0, w, w); c.lineCap = 'round'; for (let k = 0; k < 3; k++) for (let i = 0; i < 150; i++) { const a = i * .065 + k * 2.094, r = 8 + i * 1.6; c.fillStyle = ['rgba(150,82,48,.55)', 'rgba(215,160,120,.5)', 'rgba(105,50,28,.7)'][k]; c.beginPath(); c.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 5 + i * .11, 0, 7); c.fill(); } });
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
  const pack = G(S); { const tx = new T.TextureLoader().load(packURL, () => film.onready && film.onready()); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const g = new T.PlaneGeometry(3.3, 3.120); const m = add(pack, g, new T.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .3, side: 2, toneMapped: false }), 0, 1.560, 0); m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tx, alphaTest: .5 }); }

  // ---------- pergerakan ----------
  function pose(c, t, talk, o = {}) {
    const u = c.userData, f = u.face.userData, ph = c.name.length * 1.3, br = Math.sin(t * 5 + ph);
    c.scale.setScalar(o.s || 1); u.body.scale.set(1 - .018 * br - talk * .02, 1 + .02 * br + talk * .035, 1 - .018 * br); u.body.rotation.set(0, 0, .05 * Math.sin(t * 2.6 + ph));
    const bl = (t * .9 + ph) % 2.7 < .11 ? .1 : 1; f.eyes.forEach(e => e.scale.y = bl); f.brows.forEach(b => b.position.y = .68 + talk * .09);
    f.mo.visible = talk > .12; f.sm.visible = !f.mo.visible; f.mo.scale.set(.85 + .25 * talk, .3 + 1.0 * talk, 1);
    const [L, Rr] = u.arms; L.rotation.set(0, 0, -.5 - .15 * Math.sin(t * 4 + ph)); Rr.rotation.set(0, 0, .5 + .15 * Math.sin(t * 4 + ph)); u.legs.forEach(l => l.rotation.set(0, 0, 0));
    if (o.wave) Rr.rotation.z = 2.45 + .32 * Math.sin(t * 9 + ph); if (o.point) { L.rotation.z = -1.9 - .12 * Math.sin(t * 6); }
    if (o.walk) u.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 9 + i * PI) * .5 * o.walk);
    c.visible = true;
  }
  const look = (px, py, pz, tx, ty, tz) => { cam.position.set(px, py, pz); cam.lookAt(tx, ty, tz); };
  const SKY = { koko: ['#ffc27d', '#ffe9cf'], kambing: ['#9fd4ee', '#fff3e4'], sakura: ['#ff9fbd', '#ffe6ea'], kurma: ['#f6b56a', '#ffe8c4'], camu: ['#6fc3e8', '#ffe3d6'], acai: ['#8a62d8', '#ffc4e0'], rhubarb: ['#a5d8b0', '#fff1cf'], manggis: ['#c878b8', '#ffe2c2'], gabung: ['#e58aa8', '#ffe4c4'] };
  let fade = 0;

  function render(t) {
    const DUR = TL.dur; t = clamp(t, 0, DUR - .01);
    let i = TL.scenes.findIndex(s => t < s.s + s.d); if (i < 0) i = TL.scenes.length - 1;
    const s = TL.scenes[i], q = t - s.s, id = s.id, e = +(TL.env[Math.floor(t * 20)] || 0) / 9, e2 = +(TL.env[Math.floor(t * 20) + 1] || 0) / 9, fr = t * 20 % 1, talk = e + (e2 - e) * fr;
    const inn = id === 'buka' || id === 'tutup';
    ORDER.forEach(n => C[n].visible = false); [bigDate, glass, pack, petals, slide, carpet, podium, cup].forEach(o => o.visible = false); orbs.forEach(o => o.visible = false); drops.forEach(o => o.visible = false); trail.forEach(o => o.visible = false); steam.forEach(o => o.visible = false);
    kitchen.visible = inn; riser.visible = id === 'tutup'; garden.visible = !inn; S.fog = inn ? null : new T.Fog(SKY[id][1], 9, 34); S.background = new T.Color('#5a3626');
    if (!inn) { skyU.a.value.set(SKY[id][0]); skyU.b.value.set(SKY[id][1]); }
    fade = 0; cam.fov = inn || id === 'gabung' ? 34 : 41; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0);
    const c = C[id], push = q * .1;
    const steamAt = (x, y, z) => steam.forEach((m, k) => { const u = (t * .35 + k / 9) % 1; m.visible = true; m.position.set(x + Math.sin(u * 5 + k) * .22, y + u * 1.7, z); m.scale.setScalar(.45 + u * .9); m.material.opacity = .34 * Math.sin(u * PI); });
    cup.getObjectByName('air').rotation.z = -t * 1.3; cup.scale.setScalar(1); cup.rotation.y = -.5;
    let pc = 'none', sc = [0, 2, 0];

    if (id === 'buka') { cup.visible = true; cup.position.set(0, 0, 0); const z = ease((q - s.d + 2.1) / 2.1), a = ease(q / 4); look(0 + .5 * (1 - a) * (1 - z), 3.4 - a * .3 + z * 1.2, (8.6 - a * 1.6) * (1 - z) + .02, 0, 1.3 - z * .2, 0); if (z > 0) { cam.position.y = (3.1) * (1 - z) + 1.75 * z + Math.sin(z * PI) * 1.6; cam.rotation.z += 0; cam.up.set(0, 1, 0); } if (z < .7) steamAt(0, 1.3, 0); fade = ease((q - s.d + .5) / .5); }
    if (id === 'koko') { const j = clamp(q / .85); c.position.set(2.6 * (1 - j), Math.sin(j * PI) * 2.4 + (j < 1 ? 0 : 0), -2.6 * (1 - j)); pose(c, t, talk, { wave: q < 2.4, point: q > 3.4 }); c.rotation.set(0, -.2 * (1 - j) + .1 * Math.sin(t * 1.5), (1 - j) * -.6); look(.5 - push, 1.9, 7.3 - push * 1.5, 0, 1.45, 0); drops.forEach((d, k) => { const u = q - .02, a = k * 2.4; const y = (2.5 + rnd(k) * 3) * u - 5 * u * u; if (u > 0 && y > -.2) { d.visible = true; d.position.set(2.6 + Math.cos(a) * u * 1.6, y + .3, -2.6 + Math.sin(a) * u * 1.6); } }); fade = 1 - ease(q / .35); }
    if (id === 'kambing') { slide.visible = true; const u = ease(q / 1.25), p = slide.userData.curve.getPoint(u * .72); c.position.copy(p).add(V(0, .06, 0)); pose(c, t, talk, { wave: q > 1.4 }); c.rotation.set(u < 1 ? -.3 * (1 - u) : 0, (1 - u) * .5 + .12 * Math.sin(t * 1.7), 0); if (u < 1) { c.userData.arms[0].rotation.z = -2.5; c.userData.arms[1].rotation.z = 2.5; } look(-.4 + push * .6, 2.1, 7.6 - push, 0, 1.4, 0); }
    if (id === 'sakura') { const u = ease(q / 1.3); c.position.set(Math.sin(q * 2) * .5 * (1 - u), 4.6 * (1 - u) + .14 + .1 * Math.sin(t * 2.2), 0); pose(c, t, talk, { wave: q > 2.2 }); c.rotation.y = (1 - u) * 5 + .15 * Math.sin(t * 1.4); if (q < 2) { c.userData.arms[0].rotation.z = -1.5; c.userData.arms[1].rotation.z = 1.5; } look(.3 - push * .5, 2, 6.8 - push, 0, 1.6, 0); pc = 'fall'; }
    if (id === 'kurma') { const u = pop(q / .5), l = ease((q - .3) / .7); c.position.set(0, 0, 0); pose(c, t, talk, { s: Math.max(.01, u) }); const sh = Math.sin(t * 26) * .012 * (q < 1.6), y = 1.1 + l * 1.92 + .06 * Math.sin(t * 5) + sh; c.userData.arms[0].rotation.z = -.5 - l * 2.35; c.userData.arms[1].rotation.z = .5 + l * 2.35; bigDate.visible = true; bigDate.position.set(0, y, .1 + .75 * (1 - l)); bigDate.rotation.z = .07 * Math.sin(t * 2.6); c.rotation.y = .12 * Math.sin(t * 1.6); look(-.5 + push * .6, 1.55, 7.6 - push, 0, 1.75, 0); }
    if (id === 'camu') { const u = ease(q / 1); c.position.set(-5 * (1 - u), 1.15 + 1.9 * (1 - u) + .18 * Math.sin(t * 3), -4 * (1 - u)); pose(c, t, talk); c.rotation.set(.12, .9 * (1 - u) + .18 * Math.sin(t * 1.8), -.55 * (1 - u) - .08); c.userData.arms[1].rotation.z = 2.75; c.userData.arms[0].rotation.z = -.95; c.userData.legs.forEach((l, k) => l.rotation.x = .55 + .15 * Math.sin(t * 7 + k * 2)); const p = c.getObjectByName('jubah').geometry.attributes.position; for (let k = 0; k < p.count; k++) { const y = -p.getY(k); p.setZ(k, -.55 * y - .14 * y * Math.sin(t * 9 - y * 3 + p.getX(k) * 2)); } p.needsUpdate = true; c.getObjectByName('jubah').geometry.computeVertexNormals(); look(.3, 1.7, 7.4 - push, 0, 2.05, 0); sc = [0, 2.2, 0]; }
    if (id === 'acai') { const u = 1 - Math.pow(1 - clamp(q / 1.1), 3); c.position.set(4.2 * (1 - u) + .22 * Math.sin(t * 1.7), .46 + .16 * Math.abs(Math.sin(q * 3)) * (1 - u), .2); pose(c, t, talk, { point: q > 1.6 }); c.rotation.set(0, -.45 * (1 - u) + .12 * Math.sin(t * 1.3), .2 * (1 - u) + .07 * Math.sin(t * 1.7)); trail.forEach((m, k) => { m.visible = q < 2.1; m.position.set(c.position.x + 3.9, .5 + k * .33 + .05 * Math.sin(t * 9 + k), -.35); m.material.opacity = .8 * clamp(2.1 - q); }); look(-.4 + push * .5, 1.7, 7 - push, 0, 1.5, 0); }
    if (id === 'rhubarb') { const h = Math.abs(Math.sin(q * 5)), amp = q < 1.3 ? 1.15 : .22; c.position.set(q < 1.3 ? -1.6 * (1 - q / 1.3) : 0, h * amp, 0); pose(c, t, talk, { wave: q > 1.4 && q < 3 }); const sq = 1 - .16 * Math.pow(1 - h, 3) * (amp > .5 ? 1.4 : .7); c.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); c.rotation.set(0, .18 * Math.sin(t * 2), .1 * Math.sin(t * 5)); look(.4 - push, 1.9, 8.3 - push, 0, 1.85, 0); }
    if (id === 'manggis') { carpet.visible = true; const u = ease(q / 2); c.position.set(0, .06 + .04 * Math.abs(Math.sin(t * 9)) * (1 - u), -4.4 * (1 - u)); pose(c, t, talk, { walk: q < 1.9 ? 1 : 0, wave: q > 2.4 }); c.rotation.y = .1 * Math.sin(t * 2); look(.25, 1.9 - push * .4, 7 - push, 0, 1.5, 0); }
    if (id === 'gabung') {
      podium.visible = true; const te = s.e - s.s, j = q - te + .15, m = ease((j - .25) / .75), pk = pop((j - 1.05) / .6); look(0, 3.3 - .7 * ease(j / 1.2), 13.4 - 3 * ease(j / 1.4), 0, 1.75 + .3 * ease(j), 0);
      ORDER.forEach((n, k) => { const a = C[n], back = k % 2, x = (k - 3.5) * .47, z = back ? -.9 : .75, hop = j > 0 ? Math.sin(clamp(j / .8) * PI / 2) * 2.1 : Math.abs(Math.sin(q * 4 + k * .5)) * .14; if (m < .55) { pose(a, t + k * .13, talk, { s: .58 * (1 - m * 1.6) }); a.position.set(x, .3 + (back ? .75 : 0) + hop, z); a.rotation.set(0, -x * .1, 0); a.userData.arms[0].rotation.z = -1.35 - (j > 0 ? .9 : 0); a.userData.arms[1].rotation.z = 1.35 + (j > 0 ? .9 : 0); }
        if (m > .15 && j < 1.35) { const w = ease((j - .45) / .8), an = Math.atan2(z, x) + w * 7, r = Math.hypot(x, z) * (1 - w) + .02; orbs[k].visible = true; orbs[k].position.set(Math.cos(an) * r, 2.9 + .6 * Math.sin(w * PI) - w * 1.5, Math.sin(an) * r); } });
      if (j > .1) { cup.visible = true; const cs = pop((j - .1) / .4); cup.scale.setScalar(Math.max(.01, cs)); cup.position.set(0, .3, 1.1 * ease((j - 1) / .5)); }
      if (j > 1.05) { drops.forEach((d, k) => { const u = (j - 1.05) * .75, a = k * 2.4, y = (3.4 + rnd(k) * 3) * u - 4 * u * u; d.visible = y > -1.2; d.position.set(Math.cos(a) * u * (1 + rnd(k + 9) * 1.8), 1.5 + y, 1 + Math.sin(a) * u * 1.4); d.scale.set(.04 + rnd(k) * .06, .06 + rnd(k) * .08, .04 + rnd(k) * .06); }); pack.visible = true; pack.scale.setScalar(Math.max(.01, pk) * .98); pack.position.set(0, 1 + .75 * ease((j - 1.05) / .7), -.75); pack.rotation.set(0, (1 - ease((j - 1.05) / .8)) * -2.2, 0); }
      const fl = clamp(1 - Math.abs(j - 1.1) / .22); fade = -fl * .85; sc = [0, 2.5, 0]; }
    if (id === 'tutup') { pack.visible = cup.visible = glass.visible = true; pack.scale.setScalar(1); pack.position.set(0, 1.12, -.5); pack.rotation.set(0, .05 * Math.sin(t * .8), 0); cup.scale.setScalar(.58); cup.position.set(-1.12, 0, 1.5); cup.rotation.y = PI + .4; glass.position.set(1.3, 0, 1.5); glass.scale.setScalar(.62); steamAt(-1.12, .85, 1.5);
      [['koko', -.3, 1.5], ['kambing', .42, 1.5], ['sakura', -1.3, 2.75], ['kurma', -.85, 2.9], ['acai', -.36, 3], ['manggis', .2, 3], ['camu', .75, 2.9], ['rhubarb', 1.28, 2.75]].forEach(([n, x, z], k) => { const a = C[n]; pose(a, t + k * .2, 0, { s: (k < 2 ? .4 : .27) * Math.max(.05, pop((q - k * .05) / .45)), wave: true }); a.position.set(x, .02 + .07 * Math.abs(Math.sin(t * 4 + k)), z); if (n === 'acai') a.position.y += .1; a.rotation.y = -x * .12; }); look(.15 * Math.sin(q * .5), 3, 12 - push * .6, 0, 2.15, 0); fade = 1 - ease(q / .3) > 0 ? -(1 - ease(q / .3)) * .6 : ease((q - s.d + .35) / .35); }

    if (pc === 'fall') { petals.visible = true; const m = new T.Matrix4(), qn = new T.Quaternion(); for (let k = 0; k < 60; k++) { const u = (rnd(k) + t * (.09 + rnd(k + 5) * .07)) % 1; qn.setFromEuler(new T.Euler(t * 2 + k, t * 1.4 + k * 2, k)); m.compose(V((rnd(k + 9) - .5) * 7 + Math.sin(t + k) * .5, 6.5 - u * 7, (rnd(k + 17) - .7) * 6), qn, V(1, 1, 1)); petals.setMatrixAt(k, m); } petals.instanceMatrix.needsUpdate = true; }
    { const p = sg.attributes.position; for (let k = 0; k < SN; k++) p.setXYZ(k, (rnd(k) - .5) * 8 + Math.sin(t * .6 + k) * .3, sc[1] - 2 + ((rnd(k + 3) * 6 + t * .25) % 6), (rnd(k + 6) - .6) * 6); p.needsUpdate = true; spark.material.opacity = .55 + .3 * Math.sin(t * 3); }
    R.render(S, cam); return { i, scene: s, fade, q };
  }
  const film = { render, size(w, h, dpr) { R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
  return film;
};
