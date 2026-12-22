// Susun atur komik: panel, belon dialog dan letupan bunyi, dilukis atas kanvas 2D 1080x1920.
window.makeComic = function (out, TL, packURL) {
  const gl = document.createElement('canvas'), film = makeFilm(gl, TL, packURL), x = out.getContext('2d'), INK = '#140810', PAPER = '#fff6e3', PI = Math.PI;
  const cl = v => Math.min(1, Math.max(0, v)), ez = v => { v = cl(v); return v * v * (3 - 2 * v); }, pop = v => { v = cl(v); return v ? 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2 : 0; };
  let K = 1;
  const COL = { charm: ['#ffcf4d', '#ffe08a'], koko: ['#ff9a3d', '#ffc06b'], kambing: ['#5cc4f2', '#a5e2fb'], sakura: ['#ff7fa8', '#ffb0c8'], kurma: ['#ffb52e', '#ffd573'], camu: ['#3fa9f5', '#8fd0ff'], acai: ['#9b5de5', '#c39bf5'], rhubarb: ['#6cc551', '#b0e58f'], manggis: ['#e05299', '#f79ac8'] };
  // bunyi komik: babak -> [teks, mula, tamat, x, y, warna, saiz]
  const SFX = { buka: [['EHH?', .1, 1.25, 800, 640, '#ffd23f', 150]], koko: [['HAI!', .15, 1.7, 300, 560, '#ffd23f', 170]], kambing: [['MEEKK!', .15, 1.6, 700, 560, '#ffffff', 170], ['YUMMM!', 9.3, 10.3, 760, 1330, '#ffd23f', 130]], sakura: [['HI HI HI', .2, 1.7, 300, 1480, '#ffe3ee', 130]], kurma: [['EH! EH! EH!', .1, 1.8, 540, 560, '#ffffff', 160]], camu: [['TADAAA!', .3, 2, 540, 560, '#ffd23f', 200], ['VITAMIN C!', 6.3, 7.7, 740, 1370, '#ffffff', 120]], acai: [['YO!', .15, 1.6, 270, 580, '#c8ff4d', 200]], rhubarb: [['UISHHH!', .15, 1.15, 540, 560, '#c8ff4d', 180], ['MASAMNYA!', 1.15, 2.2, 540, 560, '#ffd23f', 160], ['HA HA HA!', 2.3, 3.4, 720, 560, '#ffd23f', 150]], manggis: [['EHEM!', .1, 1.7, 300, 560, '#ffd23f', 160]], gabung: [['BOOM!', 5.75, 7.2, 300, 1430, '#ffd23f', 210]], tutup: [] };
  const poly = p => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };

  // satu panel: poligon dalam unit 1080x1920, dirender ke kotak sempadannya
  function panel(t, p, view, off = [0, 0]) {
    const xs = p.map(a => a[0]), ys = p.map(a => a[1]), X = Math.min(...xs), Y = Math.min(...ys), w = Math.max(...xs) - X, h = Math.max(...ys) - Y, r = film.render(t, { ...view, w: w * K, h: h * K });
    x.save(); x.translate(off[0], off[1]); poly(p); x.save(); x.clip(); x.drawImage(gl, 0, gl.height - r.h, r.w, r.h, X, Y, w, h);
    if (view.speed) { x.fillStyle = view.speed; const cx = X + w / 2, cy = Y + h * .55, sd = Math.floor(t * 9); for (let i = 0; i < 46; i++) { const n = v => { const s = Math.sin((i + v) * 91.7 + sd * 13.3) * 43758.5; return s - Math.floor(s); }, a = (i + n(1)) / 46 * 2 * PI, q = .012 + n(2) * .03, r0 = 640 + n(3) * 260; x.beginPath(); x.moveTo(cx + Math.cos(a) * r0 * .82, cy + Math.sin(a) * r0 * 1.15); x.lineTo(cx + Math.cos(a - q) * 1900, cy + Math.sin(a - q) * 1900); x.lineTo(cx + Math.cos(a + q) * 1900, cy + Math.sin(a + q) * 1900); x.fill(); } }
    if (r.fade) { x.globalAlpha = Math.abs(r.fade); x.fillStyle = r.fade < 0 ? '#fff8dc' : INK; x.fillRect(X, Y, w, h); x.globalAlpha = 1; }
    x.restore(); x.lineWidth = 11; x.lineJoin = 'miter'; x.strokeStyle = INK; x.stroke(); x.restore();
    return { ...r, tx: X + r.mx * w + off[0], ty: Y + r.my * h + off[1] };
  }
  function lines(txt, max) { const o = []; let l = ''; for (const w of txt.replace(/-/g, '\u2011').split(' ')) { const n = l ? l + ' ' + w : w; if (x.measureText(n).width > max && l) { o.push(l); l = w; } else l = n; } o.push(l); return o; }
  function balance(txt, max) { let L = lines(txt, max), n = L.length; for (let m = max; m > 260 && n > 1; m -= 30) { const q = lines(txt, m); if (q.length > n) break; L = q; } return L; }
  function bubble(txt, cx, top, tx, ty, age, shout) {
    const s = .6 + .4 * pop(age / .2), fs = shout ? 84 : 62; x.save(); x.font = shout ? `400 ${fs}px Bangers, Impact, sans-serif` : `700 ${fs}px "Comic Neue", "Comic Sans MS", cursive`;
    const L = balance(shout ? txt.toUpperCase() : txt, 800), lh = fs * 1.13, w = Math.max(...L.map(l => x.measureText(l).width)) / 2 + 62, h = L.length * lh / 2 + 40, cy = top + h; cx = Math.min(1080 - w - 48, Math.max(w + 48, cx));
    x.translate(cx, cy); x.scale(s, s); x.translate(-cx, -cy); const P = new Path2D();
    if (shout) { const n = 30; for (let i = 0; i < n * 2; i++) { const a = i / n * PI, k = i % 2 ? 1.02 : 1.2 + .06 * Math.sin(i * 5); P.lineTo(cx + Math.cos(a) * w * k * 1.03, cy + Math.sin(a) * h * k * 1.25); } P.closePath(); }
    else { for (let i = 0; i <= 80; i++) { const a = i / 80 * 2 * PI, c = Math.cos(a), q = Math.sin(a), e = .55; P.lineTo(cx + Math.sign(c) * Math.abs(c) ** e * w, cy + Math.sign(q) * Math.abs(q) ** e * h); } P.closePath(); }
    const T = new Path2D(); if (ty !== null) { const up = ty < cy ? -1 : 1, bx = Math.min(cx + w * .55, Math.max(cx - w * .55, cx + (tx - cx) * .45)), by = cy + up * h * .82, d = Math.hypot(tx - bx, ty - by), k = Math.min(1, 150 / d), ex = bx + (tx - bx) * k, ey = by + (ty - by) * k; T.moveTo(bx - 42, by); T.quadraticCurveTo(bx - 8, by + (ey - by) * .5, ex, ey); T.quadraticCurveTo(bx + 34, by + (ey - by) * .45, bx + 42, by); T.closePath(); }
    x.fillStyle = INK; x.save(); x.translate(9, 11); x.fill(P); x.restore(); x.lineJoin = 'round'; x.lineWidth = 15; x.strokeStyle = INK; x.stroke(P); x.stroke(T); x.fillStyle = shout ? '#ffe14d' : '#fff'; x.fill(P); x.fill(T);
    x.fillStyle = shout ? '#d8152f' : INK; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((l, i) => x.fillText(l, cx, cy + (i - (L.length - 1) / 2) * lh + 4)); x.restore();
  }
  function burst(txt, cx, cy, col, fs, age, left) {
    x.save(); x.font = `400 ${fs}px Bangers, Impact, sans-serif`; const w = x.measureText(txt).width / 2, s = pop(age / .22) * (left < .15 ? left / .15 : 1); cx = Math.min(1080 - w * 1.18 - 50, Math.max(w * 1.18 + 50, cx)); x.translate(cx, cy); x.rotate(-.1 + .025 * Math.sin(age * 16)); x.scale(s, s);
    const st = k => { x.beginPath(); for (let i = 0; i < 36; i++) { const a = i / 18 * PI, r = i % 2 ? .92 : 1.18 + .14 * Math.sin(i * 7.3); x.lineTo(Math.cos(a) * (w * 1.12 + 26) * r * k, Math.sin(a) * (fs * .78 + 20) * r * k); } x.closePath(); };
    x.lineJoin = 'round'; st(1.12); x.fillStyle = INK; x.fill(); st(1.04); x.fillStyle = '#e8253f'; x.fill(); st(.9); x.fillStyle = col; x.fill();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = fs * .15; x.strokeStyle = INK; x.strokeText(txt, 5, 9); x.strokeText(txt, 0, 4); x.fillStyle = col === '#ffffff' || col === '#ffe3ee' ? '#ffd23f' : '#ffffff'; x.fillText(txt, 0, 4); x.restore();
  }
  function tag(txt, age) { const k = ez(age / .25); x.save(); x.translate(-420 * (1 - k), 0); x.font = '400 78px Bangers, Impact, sans-serif'; const w = x.measureText(txt.toUpperCase()).width; x.translate(56, 58); x.rotate(-.025); x.fillStyle = INK; x.fillRect(9, 11, w + 56, 98); x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w + 56, 98); x.lineWidth = 8; x.strokeStyle = INK; x.strokeRect(0, 0, w + 56, 98); x.fillStyle = INK; x.textBaseline = 'middle'; x.fillText(txt.toUpperCase(), 28, 54); x.restore(); }
  function title(age, slogan) { const k = pop(age / .3); x.save(); x.translate(540, 190); x.scale(k, k); x.rotate(-.03); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = '400 230px Bangers, Impact, sans-serif'; x.lineWidth = 44; x.strokeStyle = INK; x.strokeText('CHARMELLO', 8, 10); x.strokeText('CHARMELLO', 0, 0); x.fillStyle = '#ffd23f'; x.fillText('CHARMELLO', 0, 0); x.rotate(.03);
    const b = (t, y, fs, f, c) => { x.font = `400 ${fs}px Bangers, Impact, sans-serif`; const w = x.measureText(t).width + 50; x.fillStyle = INK; x.fillRect(-w / 2 - 7, y - fs * .68 - 7, w + 14, fs * 1.36 + 14); x.fillStyle = f; x.fillRect(-w / 2, y - fs * .68, w, fs * 1.36); x.fillStyle = c; x.fillText(t, 0, y + 3); }; b(slogan ? 'SEKALI HIRUP, TERUS JATUH CINTAAA!' : 'PREMIUM DARK CHOCOLATE DRINK', 158, slogan ? 66 : 58, '#e8253f', '#fff'); b('8 BAHAN ISTIMEWA. 1 CAWAN PENUH KENIKMATAN.', 250, 48, '#fff', INK); x.restore(); }

  const A = 30, B = 1050, Z = 1890, FULL = [[A, A], [B, A], [B, Z], [A, Z]];
  function render(t) {
    t = Math.min(TL.dur - .02, Math.max(0, t)); let i = TL.scenes.findIndex(s => t < s.s + s.d); if (i < 0) i = TL.scenes.length - 1; const s = TL.scenes[i], id = s.id, q = t - s.s, D = s.d, who = s.segs[0].who, col = COL[who];
    x.setTransform(K, 0, 0, K, 0, 0); x.fillStyle = PAPER; x.fillRect(0, 0, 1080, 1920);
    const sg = s.segs.filter(g => t >= g.v - .08).pop(), pt = sg && t < sg.e + .25 ? sg.parts.filter(p => t >= p[1] - .08).pop() : null, all = sg && sg.who === 'semua';
    let m, by = 190, mode = 'full'; const sfx = SFX[id].find(f => q >= f[1] && q < f[2]);
    if (id === 'gabung' && q < 2.95) { // satu, dua, tiga: tiga panel masuk serentak dengan kiraan
      mode = 'tiga'; const tt = [.1, .95, 1.85], ws = ['kurma', 'camu', 'manggis'], N = ['SATU!', 'DUA!', 'TIGA!'], ps = [[[A, A], [B, A], [B, 560], [A, 680]], [[A, 712], [B, 592], [B, 1200], [A, 1300]], [[A, 1332], [B, 1232], [B, Z], [A, Z]]];
      ps.forEach((p, k) => { if (q > tt[k]) { const e = 1 - ez((q - tt[k]) / .22); panel(t, p, { close: 1, only: 1, who: ws[k], rays: COL[ws[k]], dist: 3.6, dx: k % 2 ? -.6 : .6, dy: .12 }, [(k % 2 ? 1 : -1) * e * 1100, 0]); } }); ps.forEach((p, k) => { if (q > tt[k]) burst(N[k], k % 2 ? 230 : 850, [500, 1110, 1700][k], '#ffd23f', 150, q - tt[k] - .1, 1); });
      return { i, scene: s };
    }
    const f1 = D * .32, f2 = D * .66;
    if (COL[id] && q >= f1 && q < f2 || id === 'buka' && q > 4.4 && q < 8.4) {
      mode = 'dua'; const a = id === 'buka' ? 4.4 : f1, e = 1 - ez((q - a) / .25), g = i % 2 ? 55 : -55; by = 735;
      panel(t, [[A, 850 + g], [B, 850 - g], [B, Z], [A, Z]], { shift: .06, zoom: 1.04 }, [e * 1100, 0]);
      m = panel(t, [[A, A], [B, A], [B, 818 - g], [A, 818 + g]], { close: 1, who, rays: col, dist: who === 'charm' ? 4.6 : 4, dx: i % 2 ? .7 : -.7, dy: -.32 }, [-e * 1100, 0]);
    } else { const late = COL[id] && q >= f2, tut = id === 'tutup';
      m = panel(t, FULL, { ink: tut && all || id === 'gabung' ? .55 : 1, shift: tut ? .07 : id === 'gabung' ? .04 : id === 'buka' ? .05 * (1 - ez((q - D + 1.6) / .8)) : .085, zoom: late ? 1.07 : 1, roll: late ? (i % 2 ? .045 : -.045) : 0, speed: sfx && id !== 'tutup' ? (id === 'sakura' ? '#ffffff' : INK) : 0 }); }
    if (COL[id]) tag(s.n || id, q - .1);
    if (id === 'tutup' && all) title(t - sg.v + .1, t > sg.parts[1][1] - .08);
    if (sfx) burst(sfx[0], sfx[3], sfx[4], sfx[5], sfx[6], q - sfx[1], sfx[2] - q);
    if (pt) { const lone = sfx && q < 2.2 && (id === 'rhubarb' || pt[0].length < 12), age = t - pt[1] + .08; if (!lone) { if (id === 'tutup' && all) { } else if (id === 'gabung') bubble(pt[0], 540, 130, 0, null, age, 1); else bubble(pt[0], 560, mode === 'dua' ? by : id === 'tutup' ? 100 : 195, m.tx, m.ty - (mode === 'dua' ? -30 : 40), age, 0); } }
    return { i, scene: s };
  }
  return { film, render, size(w) { w = Math.round(w); K = w / 1080; out.width = w; out.height = Math.round(w * 16 / 9); film.size(w, out.height); } };
};
