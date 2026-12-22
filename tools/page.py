import json,sys,os
W=sys.argv[1]; P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','preview')
tl=json.load(open(W+'/tl2.json'))
D={'buka':('Charmello','Cawan coklat hidup, angkat kening dan kenyit mata. Kamera menyelam ke dalam cawan.'),'koko':('Koko','Melompat dari sungai coklat, mendabik dada.'),'kambing':('Susu Kambing','Menggelongsor di atas susu, memeluk diri dan menggeleng manja.'),'sakura':('Sakura','Turun bersama kelopak, malu-malu dan menutup mulut.'),'kurma':('Biji Kurma','Terkejut, melambai dua tangan, tunjuk otot, lalu angkat kurma besar.'),'camu':('Camu-Camu','Mendarat seperti superhero dan mengangkat penumbuk.'),'acai':('Acai Berry','Meluncur, menurunkan cermin mata dan mengangkat kening.'),'rhubarb':('Rhubarb','Jelir lidah kerana masam, kemudian ketawa terbahak-bahak.'),'manggis':('Manggis','Berjalan di permaidani emas, membetulkan mahkota, kenyit mata.'),'gabung':('Semua karakter','Berpegangan tangan, melompat, menjadi cahaya, lalu pek muncul.'),'tutup':('Charmello dan semua','Charmello mendekati kamera dan kenyit mata. Semua melambai di sekeliling pek.')}
for s in tl['scenes']: s['n'],s['vis']=D[s['id']]
html='''<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview video Charmello</title>
<meta name="claude:search" content="Preview animasi gaya flat vector menegak untuk iklan Charmello Dark Chocolate, dengan lapan watak bahan, sari kata dan voice over. Tekan main, seret garis masa atau pilih babak untuk menyemak adegan. Juga dikenali sebagai motion graphic, storyboard atau animatic.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Poppins:wght@400;600;700&display=swap">
<style>
:root{color-scheme:light;--ink:#3d1c14;--choc:#5b2b1c;--cream:#fff4e4;--rose:#c2417a}
*{box-sizing:border-box;min-width:0}body{margin:0;background:#fbd3da;color:var(--ink);font:400 16px/1.5 Poppins,system-ui,sans-serif;overflow-x:clip}
main{max-width:1120px;margin:auto;padding:28px 16px 40px;display:grid;gap:24px 40px;grid-template-columns:minmax(0,1fr)}
h1,h2,b{font-family:"Abril Fatface",Georgia,serif;font-weight:400}h1{font-size:clamp(34px,5.4vw,50px);line-height:1.05;margin:0;color:var(--choc);text-wrap:balance}header p{margin:8px 0 0}
#film{position:relative;aspect-ratio:9/16;width:min(100%,430px,calc((100svh - 110px)*.5625));min-width:min(100%,270px);margin:auto;border-radius:26px;overflow:hidden;background:var(--cream);cursor:pointer}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#msg{position:absolute;inset:40% 20px auto;text-align:center}
#big{position:absolute;inset:0;margin:auto;width:88px;height:88px;border-radius:50%;border:0;background:var(--rose);cursor:pointer;display:grid;place-items:center}#big svg{width:36px;fill:#fff;margin-left:6px}
.bar{display:flex;gap:12px;align-items:center;width:min(100%,430px);margin:14px auto 0}.bar button{min-height:44px;border:0;border-radius:99px;background:var(--choc);color:var(--cream);font:600 16px Poppins,sans-serif;padding:0 22px;cursor:pointer}
input[type=range]{flex:1;accent-color:var(--rose);height:44px}time{font-variant-numeric:tabular-nums;font-weight:600}
:focus-visible{outline:3px solid var(--rose);outline-offset:3px}h2{font-size:28px;line-height:1.1;margin:0 0 10px}ol{list-style:none;margin:0;padding:0}
li button{display:grid;grid-template-columns:48px minmax(0,1fr);gap:12px;width:100%;text-align:left;border:0;border-radius:18px;background:none;color:inherit;font:inherit;padding:11px 14px;cursor:pointer}
li button:hover{background:#fde4e8}li button[aria-current=true]{background:var(--cream)}li b{font-size:21px;line-height:1.2}li span{display:block}li .m{font-size:14px;color:#7a4636}
aside{background:var(--choc);color:var(--cream);border-radius:26px;padding:22px 26px;grid-column:1/-1}aside ul{margin:0;padding-left:20px;columns:2 320px;column-gap:40px}aside li{margin-bottom:8px;break-inside:avoid}
@media(min-width:660px){main{grid-template-columns:minmax(0,9fr) minmax(0,11fr)}header{grid-column:1/-1}.st{position:sticky;top:16px;align-self:start}}
</style></head><body><main>
<header><h1>Rahsia di sebalik Charmello</h1><p>Preview flat vector 2 minit dengan suara ElevenLabs awak. Tekan main dan hidupkan bunyi. Ini belum video akhir.</p></header>
<section class="st"><div id="film"><canvas id="cv"></canvas><div id="msg"></div><button id="big" aria-label="Main preview"><svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z"/></svg></button></div>
<div class="bar"><button id="play">Main</button><input id="seek" type="range" min="0" max="1000" value="0" aria-label="Garis masa"><time id="clock">0:00</time></div></section>
<section><h2>Babak dan skrip</h2><ol id="list"></ol></section>
<aside><h2>Semak sebelum render</h2><ul><li>Suara ElevenLabs awak dikekalkan. Saya cuma ratakan kekuatan bunyi dan tambah muzik latar perlahan.</li><li>Pastikan pelan ElevenLabs awak membenarkan kegunaan komersial.</li><li>Pastikan Camu-Camu, acai, rhubarb dan manggis ada dalam senarai ramuan di belakang pek.</li><li>Pastikan dakwaan antioksidan, kalsium, protein, serat dan vitamin C disokong label produk.</li></ul></aside>
</main><audio id="au" src="audio.mp3" preload="auto"></audio>
<script src="flat.js"></script>
<script>{
const TL=__TL__;
const $=i=>document.getElementById(i),au=$('au'),mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
$('list').innerHTML=TL.scenes.map((s,i)=>`<li><button data-i="${i}"><time>${mm(s.s)}</time><span><b>${s.n}</b>${s.segs.map(g=>`<span>“${g.cap}”</span>`).join('')}<span class="m">${s.vis}</span></span></button></li>`).join('');
const bs=[...document.querySelectorAll('#list button')];let film,t=1,playing=false,fresh=true,t0=0,w0=0,last=-1;
try{film=makeFlat($('cv'),TL,'pack.webp',()=>draw())}catch(e){$('msg').textContent='Pelayar ini tidak dapat memaparkan animasi. Cuba kemas kini Chrome atau Safari.'}
function draw(){if(!film)return;const r=film.render(t);$('seek').value=t/TL.dur*1000;$('clock').textContent=mm(t)+' / '+mm(TL.dur);if(last!==r.i){last=r.i;bs.forEach((b,i)=>b.setAttribute('aria-current',i===r.i))}}
function ui(){$('play').textContent=playing?'Jeda':'Main';$('big').style.display=fresh?'':'none'}
function sync(){t0=t;w0=performance.now()}
function start(){if(t>=TL.dur-.1)t=0;au.currentTime=t;playing=true;sync();const p=au.play();if(p)p.catch(()=>{});ui();requestAnimationFrame(tick)}
function stop(){playing=false;au.pause();ui()}
function tick(){if(!playing)return;t=t0+(performance.now()-w0)/1000;if(!au.paused&&Math.abs(au.currentTime-t)>.12){t=au.currentTime;sync()}if(t>=TL.dur){t=TL.dur-.02;draw();stop();return}draw();requestAnimationFrame(tick)}
const toggle=()=>{if(fresh){t=0;fresh=false}playing?stop():start()};$('play').onclick=toggle;$('film').onclick=toggle;
function go(x){fresh=false;ui();t=x;au.currentTime=t;sync();draw()}
$('seek').oninput=e=>go(e.target.value/1000*TL.dur);
bs.forEach(b=>b.onclick=()=>{go(TL.scenes[b.dataset.i].s+.01);if(!playing)start();if(innerWidth<660)$('film').scrollIntoView({block:'start'})});
const fit=()=>{const r=$('cv').getBoundingClientRect();if(film&&r.width){film.size(Math.min(1080,r.width*Math.min(devicePixelRatio||1,2)));draw()}},ro=new ResizeObserver(fit);ro.observe($('film'));
Promise.all(['400 80px "Abril Fatface"','600 50px Poppins','700 50px Poppins'].map(f=>document.fonts.load(f))).then(draw,()=>{});
window.__seek=x=>{fresh=false;ui();t=x;draw()};ui();
}</script></body></html>'''
open(P+'/index.html','w').write(html.replace('__TL__',json.dumps(tl,ensure_ascii=False)))
