// Komposisi Maribaya: semua animasi ialah fungsi masa (seek), jadi preview = hasil render.
(()=>{
const D=window.DATA,A=D.at,TOT=D.total,$=s=>document.querySelector(s),stage=$('#stage');
stage.innerHTML='<div id=cam><canvas id=c0 width=720 height=1280></canvas></div><div id=g class=lay></div><canvas id=conf width=720 height=1280></canvas>';
const g=$('#g'),cam=$('#cam'),tl=gsap.timeline({paused:true});
const el=(html,cls,css)=>{const e=document.createElement('div');e.className='x '+cls;e.style.cssText=css;e.innerHTML=cls==='big'?`<div class=gt>${html}</div>`:html;g.append(e);return e};
const big=(h,y,fs)=>el(h,'big',`left:0;right:0;top:${y}px;font-size:${fs}px;white-space:nowrap`);
const pill=(h,y,w,fs=26)=>el(h,'pill',`left:${360-w/2}px;width:${w}px;top:${y}px;font-size:${fs}px;padding:12px 0`);
const pop=(e,t)=>tl.fromTo(e,{opacity:0},{opacity:1,duration:.06},t).fromTo(e,{scale:.7},{scale:1,duration:.45,ease:'back.out(1.7)'},t);
const slam=(e,t)=>tl.fromTo(e,{opacity:0,scale:1.4},{opacity:1,scale:1,duration:.2,ease:'power4.in'},t);
const cut=(e,t)=>tl.set(e,{opacity:0},t);
const zoom=(t,d,s0,s1,o='360px 560px',ease='none')=>tl.set(cam,{transformOrigin:o},t).fromTo(cam,{scale:s0},{scale:s1,duration:d,ease,immediateRender:false},t);
const dot=c=>`<i class=dot style="background:${c}"></i>`,RED='#c8203a',YEL='#f0b51c';

// 1. hook + beku
const o=A.open,p=A.prep;
const a1=big('KATA NAK HEALING…',150,47);pop(a1,.05);cut(a1,o+1.68);
const a2=big('KENAPA JADI<br>MACAM NI?',770,54);slam(a2,o+1.6);cut(a2,p);
zoom(o,1.68,1,1.04);zoom(o+1.7,.22,1.04,1.5,'470px 520px','power3.out');
// 2. pengenalan
const b0=pill('BEBERAPA MINIT SEBELUMNYA',110,460,24),b1=big('LUMBA BASIKAL UDARA',178,42);pop(b0,p+.1);pop(b1,p+.35);
const card=(x,c,n,m,t)=>{const e=el(`<b>${dot(c)}${n}</b>${m}`,'card',`left:${x}px;width:273px;top:750px`);pop(e,t);cut(e,A.count)};
card(77,RED,'MERAH','Misi: jangan jerit',p+.9);card(370,YEL,'KUNING','Misi: jangan pandang bawah',p+1.7);cut([b0,b1],A.count);
zoom(p,A.count-p-.01,1,1.06);
// 3. kiraan
['3','2','1'].forEach((n,i)=>{const t=A.count+.03+i*.7,e=big(n,130,100);slam(e,t-.03);cut(e,i<2?t+.66:A.close);zoom(t,.6,1.08,1,'300px 500px','power2.out')});
// 4. dalam hati
const c1=pill('DALAM HATI',738,220,24),c2=big('“BOLEH PATAH<br>BALIK TAK?”',800,48);pop(c1,A.close+.2);pop(c2,A.close+.9);cut([c1,c2],A.launch);
zoom(A.close,A.launch-A.close-.01,1,1.12,'140px 450px');
const drops=[[215,300],[255,345],[232,395]].map(([x,y],i)=>{const e=el('<svg width=34 height=46 viewBox="0 0 34 46"><path d="M17 2c8 13 14 19 14 28a14 14 0 0 1-28 0C3 21 9 15 17 2z" fill="#bfe6ff" stroke="#fff" stroke-width=3 /></svg>','',`left:${x}px;top:${y}px`);
 for(let k=0;k<3;k++)tl.fromTo(e,{opacity:1,x:0,y:0,scale:.5},{opacity:0,x:36,y:80,scale:1,duration:.5,ease:'power1.in',immediateRender:false},A.close+.35+i*.14+k*.5);return e});
cut(drops,A.launch);
// 5. lepas
const d1=big('KAYUHHHH!',140,72);slam(d1,A.launch);tl.to(d1,{x:7,duration:.05,yoyo:true,repeat:23},A.launch+.2);cut(d1,A.launch+2.1);
const d2=big('DAH TAK BOLEH<br>PATAH BALIK…',800,46);pop(d2,A.launch+2.4);cut(d2,A.race);
zoom(A.launch,.35,1.12,1,'360px 640px','power2.out');
// 6. siaran langsung
const r=A.race,e0=pill(`<span style="display:inline-flex;align-items:center;gap:10px">${dot('#e5203a')}ULASAN SUKAN</span>`,120,310,26),e1=big('KUNING DI DEPAN!',200,48);pop(e0,r+.1);pop(e1,r+.3);
const e2=big('MERAH KEJAR… IKUT TALI',884,36),e3=pill('Pecutan maksimum: ikut angin',978,440,25);pop(e2,r+2.2);pop(e3,r+2.9);cut([e0,e1,e2,e3],A.where);
// 7. mana diaorang
const w=A.where,f1=big('EH, MANA DIAORANG?',140,44);pop(f1,w+.1);
const ring=el('<svg width=130 height=130 viewBox="0 0 130 130" style="display:block"><circle cx=65 cy=65 r=56 fill=none stroke="#0005" stroke-width=13 /><circle cx=65 cy=65 r=56 fill=none stroke="#fff" stroke-width=7 /></svg>','','left:0;top:0');
tl.fromTo(ring,{opacity:0,scale:3},{opacity:1,scale:1,duration:.5,ease:'power3.out'},w+1);cut(ring,A.arrive);
const f2=big('TU HA! JAUHNYA…',984,40);pop(f2,w+1.5);cut([f1,f2],A.arrive);
// 8. sampai, keluar balik
const s=A.arrive,h1=big('YEAY, DAH SAMPAI!',140,48);slam(h1,s+.2);cut(h1,s+3.05);
const h2=big('EH… KELUAR BALIK?!',140,45);slam(h2,s+3);const h3=pill('Brek: tidak ditemui',990,350,28);pop(h3,s+3.9);cut([h2,h3],A.buffer);
// 9. loading
const l=A.buffer,k1=big('KUNING SEDANG<br>LOADING…',170,50);pop(k1,l+.1);
const bar=el('<div class=track><i></i></div>','','left:110px;width:500px;top:892px');pop(bar,l+.2);tl.fromTo(bar.querySelector('i'),{scaleX:0},{scaleX:.93,duration:1,ease:'power2.out'},l+.2);
const k2=pill('99%… sila jangan panik',944,400,27);pop(k2,l+1.2);cut([k1,bar,k2],A.land);
// 10. mendarat
const n=A.land,m1=big('ALHAMDULILLAH!',150,50);slam(m1,n+.15);
const m2=el('Abang staf: dah biasa','pill','left:328px;width:320px;top:880px;font-size:25px;padding:12px 0'),ar=el('<svg width=50 height=70 viewBox="0 0 50 70"><path d="M25 66V8M7 26L25 7l18 19" fill=none stroke="#fff" stroke-width=7 stroke-linecap=round stroke-linejoin=round style="filter:drop-shadow(0 2px 4px #0009)"/></svg>','','left:575px;top:806px');
pop(m2,n+.95);pop(ar,n+.95);cut([m2,ar],n+2);const m3=big('KAKI JUMPA LANTAI SEMULA',880,34);pop(m3,n+2.05);cut([m1,m3],A.report);
// 11. laporan
const q=A.report,t0=big('LAPORAN MISI',150,52);pop(t0,q+.05);
const chk=(ok)=>`<svg width=40 height=40 viewBox="0 0 36 36"><circle cx=18 cy=18 r=17 fill="#fff"/><path d="${ok?'M10 19l6 6 11-13':'M12 12l12 12M24 12L12 24'}" fill=none stroke="#3a2f33" stroke-width=4.5 stroke-linecap=round stroke-linejoin=round /></svg>`;
const row=(x,y,wd,txt,t,ok=1)=>{const e=el(chk(ok)+txt,'row',`left:${x}px;top:${y}px;width:${wd}px;height:58px;font-size:26px;padding:0 16px 0 9px`);tl.fromTo(e,{opacity:0,x:-14},{opacity:1,x:0,duration:.35,ease:'back.out(1.7)'},t).to(e.querySelector('path'),{strokeDashoffset:0,duration:.22},t+.1);return e};
cut([t0,row(100,752,190,'Healing',q+.35),row(306,752,314,'Jerit satu lembah',q+1),row(166,818,388,'Nak ulang? Esok fikir',q+1.75,0)],A.end);
zoom(q,A.end-q-.01,1,1.08,'400px 480px');
// 12. penutup
const z=A.end,z1=big('KORANG BERANI?',190,58);slam(z1,z+.15);const z2=big('TAG GENG YANG KENA IKUT!',888,35);pop(z2,z+1.1);const z3=pill('Maribaya Lodge, Bandung',982,420,28);pop(z3,z+1.5);
for(const x of[r,w,s,l,n,z])zoom(x,.3,1.1,1,'360px 620px','power2.out');
tl.set({}, {}, TOT);

const cx=$('#conf').getContext('2d'),R=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};let dirty=false;
const bursts=[[s+.35,40,700],[s+.35,680,700],[z+.3,40,700],[z+.3,680,700]];
function confetti(t){if(dirty){cx.clearRect(0,0,720,1280);dirty=false}
 bursts.forEach(([b,x,y],j)=>{const d=t-b;if(d<0||d>2)return;dirty=true;for(let i=0;i<50;i++){const u=i+j*100,a=-Math.PI/2+(R(u)-.5)*2+(j%2?-.4:.4),v=500+R(u+.3)*900,k=(1-Math.exp(-2.2*d))/2.2;
  cx.save();cx.globalAlpha=Math.min(1,(2-d)*2);cx.translate(x+Math.cos(a)*v*k,y+Math.sin(a)*v*k+330*d*d);cx.rotate(d*8*(R(u+.6)-.5)+u);cx.scale(1,Math.cos(d*9+u));cx.fillStyle=['#fff',YEL,RED,'#fff','#e8dfdc'][i%5];cx.fillRect(-9,-6,18,12);cx.restore()}})}
const c=$('#c0').getContext('2d');
window.COMP={at:A,total:TOT,
 frame(src){c.drawImage(src,0,0,720,1280)},
 seek(t){t=Math.max(0,Math.min(TOT-.001,t));tl.time(t,true);
  cam.style.filter=t>=o+1.7&&t<p?'grayscale(1) contrast(1.15)':'';
  // bulatan mengikut dua basikal yang jauh
  const u=t-w,X=u<1.4?300-75*u/1.4:225-12*Math.min(1,(u-1.4)/1.3);ring.style.left=X-65+'px';ring.style.top=535+'px';
  confetti(t)}};
})();
