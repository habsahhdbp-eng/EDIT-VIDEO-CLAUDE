import json
tl=json.load(open('tl.json'))
D={'buka':('Charmello','Cawan coklat hidup, angkat kening dan kenyit mata. Kamera menyelam ke dalam cawan.'),'koko':('Koko','Melompat dari sungai coklat, mendabik dada.'),'kambing':('Susu Kambing','Menggelongsor di atas susu, memeluk diri dan menggeleng manja.'),'sakura':('Sakura','Turun bersama kelopak, malu-malu dan menutup mulut.'),'kurma':('Biji Kurma','Terkejut, melambai dua tangan, tunjuk otot, lalu angkat kurma besar.'),'camu':('Camu-Camu','Mendarat seperti superhero dan mengangkat penumbuk.'),'acai':('Acai Berry','Meluncur, menurunkan cermin mata dan mengangkat kening.'),'rhubarb':('Rhubarb','Jelir lidah kerana masam, kemudian ketawa terbahak-bahak.'),'manggis':('Manggis','Berjalan di permaidani emas, membetulkan mahkota, kenyit mata.'),'gabung':('Semua karakter','Berpegangan tangan, melompat, menjadi cahaya, lalu pek muncul.'),'tutup':('Charmello dan semua','Charmello mendekati kamera dan kenyit mata. Semua melambai di sekeliling pek.')}
for v in tl.values():
    for s in v['scenes']: s['n'],s['vis']=D[s['id']]
html='''<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview video Charmello</title>
<meta name="claude:search" content="Preview animasi 3D menegak untuk iklan Charmello Dark Chocolate, dengan lapan watak bahan, voice over dan sari kata. Tekan main, seret garis masa atau pilih babak untuk menyemak setiap adegan. Juga dikenali sebagai storyboard atau animatic. Warna pink pastel, coklat dan emas.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&display=swap">
<style>
:root{color-scheme:light;--bg:#f7bccb;--ink:#3b1710;--choc:#4a2016;--cream:#fff1e2;--gold:#f0b840}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:500 16px/1.45 "Baloo 2",system-ui,sans-serif;overflow-x:clip}
main{max-width:1120px;margin:auto;padding:24px 16px 40px;display:grid;gap:24px 36px;grid-template-columns:minmax(0,1fr)}
h1{font-size:clamp(32px,5vw,48px);line-height:1.05;margin:0;font-weight:800;text-wrap:balance}header p{margin:8px 0 0;max-width:60ch}
#film{position:relative;aspect-ratio:9/16;width:min(100%,430px,calc((100svh - 130px)*.5625));min-width:min(100%,270px);margin:auto;border-radius:22px;overflow:hidden;background:var(--choc);container-type:inline-size;cursor:pointer}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#veil{position:absolute;inset:0;pointer-events:none;opacity:0}
#cap,#tag,#end{position:absolute;left:5cqw;right:5cqw;text-align:center;pointer-events:none}
#cap{bottom:9cqw;font-weight:700;font-size:5.6cqw;line-height:1.2;color:#fff;text-shadow:0 0 1cqw #2a0d07,0 .5cqw 1.4cqw #2a0d07,0 0 .5cqw #2a0d07;text-wrap:balance}
#tag{top:7cqw}#tag b{display:inline-block;background:var(--cream);color:var(--choc);border-radius:99px;padding:.6cqw 5.5cqw;font-size:8cqw;line-height:1.25;font-weight:800}
#end{top:0;left:0;right:0;padding:8cqw 4cqw 14cqw;background:linear-gradient(#3b1710e0 55%,#3b171000);color:#fff;text-shadow:0 .6cqw 2cqw #2a0d07;line-height:1.1}#end b{display:block;font-size:13cqw;font-weight:800;color:#ffe2a0}#end span{display:block;font-size:4.3cqw;font-weight:700}
#big{position:absolute;inset:0;margin:auto;width:84px;height:84px;border-radius:50%;border:0;background:var(--gold);cursor:pointer;display:grid;place-items:center}#big svg{width:38px;fill:var(--choc);margin-left:6px}
.bar{display:flex;gap:10px;align-items:center;width:min(100%,430px);margin:12px auto 0}.bar button{min-height:44px;border:0;border-radius:99px;background:var(--choc);color:var(--cream);font:700 16px "Baloo 2",sans-serif;padding:0 18px;cursor:pointer}
input[type=range]{flex:1;accent-color:var(--choc);height:44px}time{font-variant-numeric:tabular-nums;font-weight:700}
:focus-visible{outline:3px solid var(--choc);outline-offset:3px}
.pick{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}.pick button{min-height:44px;border:2px solid var(--choc);border-radius:99px;background:none;color:var(--choc);font:700 16px "Baloo 2",sans-serif;padding:0 18px;cursor:pointer}.pick [aria-pressed=true]{background:var(--choc);color:var(--cream)}
h2{font-size:24px;line-height:1.1;margin:0 0 10px}ol{list-style:none;margin:0;padding:0}
li button{display:grid;grid-template-columns:52px minmax(0,1fr);gap:12px;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;padding:9px 12px;border-radius:14px;cursor:pointer}
li button:hover{background:#fbd3dc}li button[aria-current=true]{background:var(--choc);color:var(--cream)}li b{font-size:18px;line-height:1.2}li span{display:block}li .m{font-size:14px}
aside{background:var(--choc);color:var(--cream);border-radius:22px;padding:20px 22px;grid-column:1/-1}aside ul{margin:0;padding-left:20px;columns:2 320px;column-gap:40px}aside li{margin-bottom:8px;break-inside:avoid}
@media(min-width:660px){main{grid-template-columns:minmax(0,9fr) minmax(0,11fr)}header{grid-column:1/-1}.st{position:sticky;top:16px;align-self:start}}
</style></head><body><main>
<header><h1>Rahsia di sebalik Charmello</h1><p>Preview nisbah 9:16, belum video akhir. Pilih versi, tekan main dan hidupkan bunyi.</p></header>
<section class="st"><div id="film"><canvas id="cv"></canvas><div id="veil"></div><div id="tag"></div><div id="end" hidden><b>CHARMELLO</b><span>Premium Dark Chocolate Drink</span><span>8 Bahan Istimewa. 1 Cawan Penuh Kenikmatan.</span></div><div id="cap"></div><button id="big" aria-label="Main preview"><svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z"/></svg></button></div>
<div class="bar"><button id="play">Main</button><input id="seek" type="range" min="0" max="1000" value="0" aria-label="Garis masa"><time id="clock">0:00</time></div></section>
<section><div class="pick" role="group" aria-label="Versi"><button data-v="ringkas">Ringkas, RR saat</button><button data-v="penuh">Penuh, PP saat</button></div><h2>Babak dan skrip</h2><ol id="list"></ol></section>
<aside><h2>Semak sebelum render</h2><ul><li>Watak dibina semula mengikut gaya gambar tembikai: garis luar gelap, mulut besar bergigi, tangan dan kasut coklat.</li><li>Suara ialah suara AI Bahasa Melayu sementara, satu suara asas yang diubah nadanya. Lesennya bukan untuk iklan, jadi ia perlu diganti sebelum disiarkan.</li><li>Depan pek menyebut koko, sakura, biji kurma dan susu kambing. Pastikan Camu-Camu, acai, rhubarb dan manggis ada dalam senarai ramuan di belakang pek.</li><li>Pastikan dakwaan kalsium, protein, serat dan vitamin C disokong label produk.</li></ul></aside>
</main><audio id="au" preload="auto"></audio>
<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script><script src="scene.js"></script>
<script>{
const ALL=__TL__;let ver='ringkas',TL=ALL[ver],bs=[];
const $=i=>document.getElementById(i),au=$('au'),mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function list(){au.src='audio-'+ver+'.mp3';document.querySelectorAll('.pick button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===ver));
$('list').innerHTML=TL.scenes.map((s,i)=>`<li><button data-i="${i}"><time>${mm(s.s)}</time><span><b>${s.n}</b>${s.segs.map(g=>`<span>“${g.cap}”</span>`).join('')}<span class="m">${s.vis}</span></span></button></li>`).join('');
bs=[...document.querySelectorAll('#list button')];bs.forEach(b=>b.onclick=()=>{go(TL.scenes[b.dataset.i].s+.01);if(!playing)start();if(innerWidth<660)$('film').scrollIntoView({block:'start'})})}
list();
let film,t=1.6,playing=false,fresh=true,t0=0,w0=0,last=-1;
try{film=makeFilm($('cv'),TL,'pack.webp')}catch(e){$('cap').textContent='Pelayar ini tidak dapat memaparkan 3D. Cuba buka dalam Chrome atau Safari.'}
function draw(){ if(!film)return; const r=film.render(t),s=r.scene,v=$('veil');
 v.style.background=r.fade<0?'#fff3dc':'#3b1710';v.style.opacity=Math.abs(r.fade);
 const sg=s.segs.filter(g=>t>=g.v-.1).pop(),pt=sg&&t<sg.e+.3?sg.parts.filter(p=>t>=p[1]-.1).pop():0;$('cap').textContent=pt?pt[0].replace(/-/g,'\u2011'):'';
 const ch=r.i<9;$('tag').innerHTML=ch&&r.q>.5?`<b>${s.n}</b>`:'';$('end').hidden=s.id!=='tutup'||t<s.segs[1].v-.2;
 $('seek').value=t/TL.dur*1000;$('clock').textContent=mm(t)+' / '+mm(TL.dur);
 if(last!==r.i){last=r.i;bs.forEach((b,i)=>b.setAttribute('aria-current',i===r.i))} }
function ui(){$('play').textContent=playing?'Jeda':'Main';$('big').style.display=fresh?'':'none'}
function sync(){t0=t;w0=performance.now()}
function start(){if(t>=TL.dur-.1)t=0;au.currentTime=t;playing=true;sync();const p=au.play();if(p)p.catch(()=>{});ui();requestAnimationFrame(tick)}
function stop(){playing=false;au.pause();ui()}
function tick(){if(!playing)return;t=t0+(performance.now()-w0)/1000;if(!au.paused&&Math.abs(au.currentTime-t)>.12){t=au.currentTime;sync()}if(t>=TL.dur){t=TL.dur-.02;draw();stop();return}draw();requestAnimationFrame(tick)}
const toggle=()=>{if(fresh){t=0;fresh=false}playing?stop():start()};
$('play').onclick=toggle;$('film').onclick=toggle;
function go(x){fresh=false;ui();t=x;au.currentTime=t;sync();draw()}
$('seek').oninput=e=>go(e.target.value/1000*TL.dur);
function pick(v){stop();ver=v;TL=ALL[v];last=-1;if(film)film.tl(TL);list();go(0)}
document.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>pick(b.dataset.v));
const fit=()=>{const r=$('film').getBoundingClientRect();if(film&&r.width){film.size(r.width,r.height,Math.min(devicePixelRatio||1,2));draw()}};
const ro=new ResizeObserver(fit);ro.observe($('film'));if(film)film.onready=draw;window.__pick=pick;window.__seek=x=>{fresh=false;ui();t=x;draw()};ui();
}</script></body></html>'''
html=html.replace('RR saat',f"{round(tl['ringkas']['dur'])} saat").replace('PP saat',f"{round(tl['penuh']['dur'])} saat").replace('__TL__',json.dumps(tl,ensure_ascii=False))
open('/home/user/EDIT-VIDEO-CLAUDE/preview/index.html','w').write(html)
