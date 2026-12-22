// Render satu bahagian video: node render.js <mula> <tamat> <fail keluar> (nombor bingkai, 30 fps)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [a, b, out] = [+process.argv[2], +process.argv[3], process.argv[4]], P = path.join(__dirname, '..', 'preview');
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1100, height: 900 } }); p.on('pageerror', e => { console.error(e.message); process.exit(1); });
  await p.route('http://x.test/**', r => { const u = new URL(r.request().url()), f = P + (u.pathname === '/' ? '/index.html' : u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
  await p.goto('http://x.test/'); await p.waitForLoadState('networkidle');
  const ok = await p.evaluate(async () => { await Promise.all(['400 80px "Abril Fatface"', '600 50px Poppins', '700 50px Poppins'].map(f => document.fonts.load(f)));
    const html = await (await fetch('/')).text(), i = html.indexOf('const TL=') + 9, TL = JSON.parse(html.slice(i, html.indexOf(';\n', i))), cv = document.createElement('canvas');
    await new Promise(r => { window.F = makeFlat(cv, TL, 'pack.webp', r); }); F.size(1080);
    window.shot = async n => { F.render(n / 30); const bl = await new Promise(r => cv.toBlob(r, 'image/jpeg', .97)), u = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode.apply(null, u.subarray(k, k + 32768)); return btoa(s); };
    return [document.fonts.check('400 80px "Abril Fatface"'), document.fonts.check('600 50px Poppins'), cv.width, cv.height].join(); });
  console.log(a, ok);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-threads', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let n = a; n < b; n++) if (!ff.stdin.write(Buffer.from(await p.evaluate(n => shot(n), n), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close(); console.log(a, 'siap');
})();
