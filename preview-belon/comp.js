// Komposisi "Mystery Gift Balloon": semua animasi ialah fungsi masa (seek), jadi preview = hasil render.
(()=>{
const D=window.DATA,TOT=D.total;
const T=s=>{for(const[a,b,o]of D.pts)if(s<=b)return o+Math.max(0,s-a)/D.k;return D.speechEnd};   // saat voice over asal -> saat video
const $=s=>document.querySelector(s),stage=$('#stage');
stage.innerHTML='<canvas id=cv class=lay width=1080 height=1920></canvas><div id=back class=lay></div><div id=g class=lay></div><canvas id=conf class=lay width=720 height=1280></canvas><div id=sub><div></div></div><div id=wipe class=lay></div>';
const g=$('#g'),tl=gsap.timeline({paused:true});
const el=(html,cls,css,par=g)=>{const e=document.createElement('div');e.className='x '+cls;e.style.cssText=css;e.innerHTML=html;par.append(e);return e};
// masuk: kabur + naik, 6 frame. keluar: pudar + kabur, 4 frame
const inn=(e,t,v={})=>tl.fromTo(e,{opacity:0},{opacity:1,duration:.12,ease:'none'},t).fromTo(e,{y:26,scale:.94,filter:'blur(10px)',...v},{y:0,x:0,scale:1,filter:'blur(0px)',duration:.32,ease:'back.out(1.5)'},t);
const out=(e,t)=>tl.to(e,{opacity:0,y:-14,filter:'blur(8px)',duration:.13,ease:'power1.in'},t-.13);
const show=(e,a,b,v)=>{inn(e,a,v);if(b)out(e,b);return e};
const pop=(e,t,s=.2)=>tl.fromTo(e,{opacity:0,scale:s},{opacity:1,scale:1,duration:.4,ease:'back.out(2.4)'},t);
const w=(s,c='')=>s.split(' ').map(x=>`<span class="m ${c}"><i>${x}</i></span>`).join(' ');
const rise=(e,ts)=>[...e.querySelectorAll('.m>i')].forEach((x,k)=>tl.fromTo(x,{yPercent:115},{yPercent:0,duration:.3,ease:'power3.out'},ts[Math.min(k,ts.length-1)]));
let id=0;const bal=(c,s)=>{const[a,b]={p:['#ff8fbf','#e0327f'],y:['#ffe867','#f2b90c'],w:['#ffffff','#d9d2d6'],r:['#c95d86','#7d1f45'],g:['#8fc98f','#3e7d47']}[c],n='b'+id++;
 return `<svg width=${s} height=${s*1.3} viewBox="0 0 60 78" style="display:block;overflow:visible"><defs><radialGradient id=${n} cx=.36 cy=.28 r=.85><stop offset=0 stop-color="${a}"/><stop offset=1 stop-color="${b}"/></radialGradient></defs><path d="M30 2C47 2 56 16 56 31 56 47 41 60 30 62 19 60 4 47 4 31 4 16 13 2 30 2z" fill="url(#${n})"/><path d="M30 61l-5 7h10z" fill="${b}"/><ellipse cx=20 cy=19 rx=6 ry=10 fill="#fff" opacity=.6 transform="rotate(28 20 19)"/></svg>`};
const chk=(s=40)=>`<svg class=ck width=${s} height=${s} viewBox="0 0 36 36" style="flex:none"><circle cx=18 cy=18 r=17 fill="#fff"/><path d="M10 19l6 6 11-13" fill=none stroke="#33282c" stroke-width=4.5 stroke-linecap=round stroke-linejoin=round stroke-dasharray=30 stroke-dashoffset=30 /></svg>`;
const tick=(e,t)=>tl.fromTo(e.querySelector('.ck'),{scale:.3,transformOrigin:'50% 50%'},{scale:1,duration:.35,ease:'back.out(3)'},t).to(e.querySelector('.ck path'),{strokeDashoffset:0,duration:.2},t+.05);
const gift=s=>`<svg width=${s} height=${s} viewBox="0 0 60 60" style="display:block"><rect x=8 y=26 width=44 height=28 rx=4 fill="#fff"/><rect x=4 y=17 width=52 height=12 rx=4 fill="#fff"/><path d="M26 17h8v37h-8z" fill="#e0327f"/><path d="M30 17C20 17 13 12 17 7s11 1 13 10c2-9 9-15 13-10s-3 10-13 10z" fill=none stroke="#ffd83d" stroke-width=4.5 stroke-linejoin=round /></svg>`;
const heart=s=>`<svg width=${s} height=${s} viewBox="0 0 40 40" style="display:block;overflow:visible"><path d="M20 35C6 25 3 17 5 11 8 3 17 4 20 11 23 4 32 3 35 11c2 6-1 14-15 24z" fill="#ff7fb0"/></svg>`;

// ---------- 0 teaser, 1 pembukaan ----------
const a0=el('Ada apa dalam belon ni?','gl card c h','top:112px;font-size:41px;padding:24px 10px');tl.set(a0,{opacity:1},0).fromTo(a0,{scale:.95},{scale:1,duration:T(.56),ease:'none'},0).set(a0,{opacity:0},T(.56));
const a1=el(`<div class=h style="font-size:46px;line-height:1.22">${w('JRMT Customer')}<br>${w('Privilege Week 2026')}</div>`,'gl card c','top:108px;padding:18px 10px');
show(a1,T(.58),T(4.09));rise(a1,[.58,1.44,1.86,2.42,2.66].map(s=>T(s)));
// ---------- 2 permainan ----------
const b1=el(`<span>Satu permainan khas</span>`,'gl pill row','top:124px;left:150px;width:420px;font-size:30px;padding:18px 0;justify-content:center');show(b1,T(4.9),T(7.02));
const b2=el(`<div class=h style="font-size:58px;line-height:1.14">${w('Mystery Gift')}<br>${w('Balloon')}</div>`,'gl card c','top:108px;padding:18px 10px');
show(b2,T(7.02),T(8.96));rise(b2,[7.04,7.6,8.02].map(s=>T(s)));
[['p',86,196],['y',556,196]].forEach(([c,x,y],k)=>{const e=el(bal(c,54),'','left:'+x+'px;top:'+y+'px');pop(e,T(8.02)+k*.07);tl.to(e,{rotation:k?9:-9,y:-8,duration:.45,yoyo:true,repeat:1,ease:'sine.inOut'},T(8.3));tl.set(e,{opacity:0},T(8.96)-.08)});
// belon terapung (hiasan) naik di tepi skrin
const floats=(t,n,seed)=>{for(let k=0;k<n;k++){const r=q=>{const v=Math.sin((k+seed)*91.7+q*37.3)*4375.5;return v-Math.floor(v)},left=k%2,s=64+r(1)*60,e=el(bal('pywrg'[k%5],s),'',`left:${left?-30+r(2)*70:600+r(2)*80}px;top:1290px`,$('#back'));
 tl.set(e,{opacity:.96},t+k*.09).to(e,{y:-1500,duration:1.5+r(3)*.8,ease:'sine.in'},t+k*.09).to(e,{x:(r(4)-.5)*70,rotation:(r(5)-.5)*30,duration:1.8,ease:'sine.inOut'},t+k*.09)}};
floats(T(7.02),9,1);
// ---------- 3 RM350: kad terkunci -> terbuka ----------
const cn={v:0},c1=el(`<div class=row style="justify-content:space-between"><div><div class=s style="font-size:23px">Pembelian</div><div class=h style="font-size:60px;line-height:1.05"><span id=rm>RM0</span><span class=s style="font-size:28px;letter-spacing:0"> ke atas</span></div></div><div id=lk style="position:relative;width:76px;height:98px">${bal('w',74)}</div></div><div style="position:relative;height:40px;margin-top:10px"><div class=track style="position:absolute;left:0;right:0;top:12px"><i></i></div><div class="row x" id=op style="inset:0;gap:12px;font:700 26px/1 Pop">${chk(36)}Peluang main dibuka</div></div>`,'gl card','top:106px;padding:14px 26px 12px');
show(c1,T(8.96),T(13.75));const tr=c1.querySelector('.track');
tl.fromTo(tr.firstChild,{scaleX:0},{scaleX:1,duration:T(10.68)-T(9.72),ease:'power1.inOut'},T(9.72)).to(cn,{v:350,duration:T(10.68)-T(9.72),ease:'power1.inOut'},T(9.72))
 .to(tr,{opacity:0,duration:.12},T(12.34)).fromTo('#op',{opacity:0,y:18},{opacity:1,y:0,duration:.25,ease:'back.out(2)'},T(12.34));tick(c1,T(12.42));
const lk=c1.querySelector('#lk'),yb=document.createElement('div');yb.innerHTML=bal('y',74);yb.style.cssText='position:absolute;inset:0;opacity:0';lk.append(yb);
tl.set(yb,{opacity:1},T(12.42)).fromTo(lk,{scale:.8},{scale:1,duration:.5,ease:'back.out(4)'},T(12.42));
// ---------- wipe belon ----------
const wp=el(bal('p',300),'','left:210px;top:1300px;transform-origin:50% 40%',$('#wipe'));
tl.set(wp,{opacity:1},T(13.7)).fromTo(wp,{y:0,scale:1.4},{y:-900,scale:6.4,duration:.34,ease:'power2.in'},T(14.3)-.36).to(wp,{y:-2900,duration:.36,ease:'power2.out'},T(14.3)+.02).set(wp,{opacity:0},T(14.3)+.4);
// ---------- langkah ----------
const step=(n,s,a,b,extra='')=>show(el(`<div class=row><span class=n>${n}</span><span class=h style="font-size:36px;flex:1">${s}</span>${extra}</div>`,'gl card','top:112px;padding:15px 20px;border-radius:99px'),a,b,{x:-30,y:0});
const s1=step(1,'Pilih satu belon',T(14.5),T(18.1),`<span id=pk style="position:relative;width:46px;height:60px;margin-right:12px">${'pywrg'.split('').map(c=>`<i style="position:absolute;inset:0;opacity:0">${bal(c,46)}</i>`).join('')}</span>`);
const pk=[...s1.querySelectorAll('#pk>i')];for(let k=0;k<=7;k++){const t=T(15.7)+k*.13;tl.set(pk,{opacity:0},t).set(pk[k%5],{opacity:1},t)}
tl.set(pk,{opacity:0},T(16.75)).set(pk[0],{opacity:1},T(16.75)).fromTo('#pk',{scale:.6},{scale:1.12,duration:.45,ease:'back.out(4)'},T(16.75));
// ---------- split screen ----------
const l1=el('Ada rezeki…','gl pill i','left:376px;width:264px;top:752px;font-size:29px;padding:16px 0'),l2=el('Memanggil…','gl pill i','left:80px;width:264px;top:752px;font-size:29px;padding:16px 0');
show(l1,T(18.98),T(20.8));show(l2,T(21.9),T(23.88));tl.to(l2,{rotation:4,duration:.07,yoyo:true,repeat:7},T(22.12)).to(l2,{rotation:0,duration:.05},T(22.12)+.57);
// ---------- pink atau kuning ----------
const q=el(`<div class=row style="justify-content:center;gap:22px"><span style="width:58px">${bal('p',58)}</span><span class=h style="font-size:37px">Pink atau kuning?</span><span style="width:58px">${bal('y',58)}</span></div>`,'gl card','top:108px;padding:16px 10px;border-radius:40px');show(q,T(23.95),T(27.1));
const ring=document.createElement('div');ring.style.cssText='position:absolute;top:8px;width:84px;height:92px;border:4px solid #fff;border-radius:26px;left:0';q.append(ring);
const qx=()=>{const f=q.querySelector('.row').children;return[f[0].offsetLeft-14,f[2].offsetLeft-14]};let QX=null;
const rs={v:0};for(let k=1;k<=9;k++)tl.to(rs,{v:k%2,duration:.1,ease:'power2.inOut'},T(24.8)+(k-1)*.14);tl.to(rs,{v:1,duration:.01},T(26.2)).fromTo(q.querySelector('.row').children[2],{scale:1},{scale:1.25,duration:.2,yoyo:true,repeat:1},T(26.2));
// ---------- 2 pecahkan ----------
const pin=`<svg width=52 height=52 viewBox="0 0 52 52" style="margin-right:12px;overflow:visible"><path d="M6 46L30 22" stroke="#fff" stroke-width=4 stroke-linecap=round /><circle cx=36 cy=16 r=11 fill="#e0327f"/><circle cx=33 cy=12 r=3.4 fill="#fff" opacity=.7 /></svg>`;
const s2=step(2,'Pecahkan belon',T(27.2),T(30.62),pin);tl.fromTo(s2.querySelector('svg'),{x:0,y:0},{x:-9,y:9,duration:.1,yoyo:true,repeat:5},T(28.84));
const bi=el('Bismillah…','gl pill i','left:190px;width:340px;top:100px;font-size:42px;padding:17px 0');show(bi,T(30.68),T(31.95));
[['1',32.08,33.0],['2',33.08,33.955],['3',33.98,34.84]].forEach(([n,a,b])=>{const e=el(`<svg width=156 height=156 viewBox="0 0 156 156" style="position:absolute;inset:0"><circle cx=78 cy=78 r=71 fill=none stroke="#fff" stroke-width=7 stroke-dasharray=447 stroke-dashoffset=447 transform="rotate(-90 78 78)"/></svg><b>${n}</b>`,'gl','left:480px;top:320px;width:156px;height:156px;border-radius:50%;display:grid;place-items:center;font:800 96px/1 Pop');
 tl.fromTo(e,{opacity:0,scale:1.12},{opacity:1,scale:1,duration:.18,ease:'power3.out'},T(a)-.03).to(e.querySelector('circle'),{strokeDashoffset:0,duration:T(b)-T(a),ease:'none'},T(a)).set(e,{opacity:0},T(b))});
// ---------- PAP ----------
const P0=T(34.84),pap=el('PAP!','h','left:0;right:0;top:112px;text-align:center;font-size:100px;text-shadow:0 6px 0 #33282c,0 0 26px #0008;-webkit-text-stroke:3px #33282c;paint-order:stroke fill');
tl.fromTo(pap,{opacity:0,scale:2.1,rotation:-9},{opacity:1,scale:1,rotation:-4,duration:.16,ease:'power4.out'},P0);out(pap,T(35.75));
// ---------- ulang tayang (bingkai DOM, gambar di kanvas) ----------
const RP=[T(35.9),T(39.26)],rp=el('Ulang tayang','','left:72px;width:236px;top:446px;text-align:center;font:700 22px/1 Pop;color:#33282c');tl.set(rp,{opacity:1},RP[0]+.16).set(rp,{opacity:0},RP[1]-.16);
// ---------- 3 gulungan ----------
const s3=step(3,'Buka gulungan',T(40.62),T(41.9),gift(50));
const pp=el(`<div id=ps style="position:absolute;left:0;right:0;margin:auto;top:18px;height:120px;width:70px;background:linear-gradient(#fff,#f4ece6);overflow:hidden;color:#33282c;text-shadow:none;display:grid;place-items:center"><div class=c style="width:440px"><div style="font:600 22px/1.2 Pop">Hadiah misteri korang</div><div class=h style="font-size:52px;line-height:1.1">? ? ?</div></div></div><i id=r1 style="position:absolute;top:8px;left:0;width:26px;height:140px;border-radius:13px;background:linear-gradient(90deg,#e6d9d0,#fff 45%,#d8c8be)"></i><i id=r2 style="position:absolute;top:8px;left:0;width:26px;height:140px;border-radius:13px;background:linear-gradient(90deg,#e6d9d0,#fff 45%,#d8c8be)"></i>`,'','left:82px;width:556px;top:114px;height:156px;filter:drop-shadow(0 12px 22px #0006)');
show(pp,T(41.9),T(44.09));const un={v:8};tl.to(un,{v:476,duration:.8,ease:'power2.inOut'},T(42.0)).fromTo('#ps .h',{scale:.6},{scale:1,duration:.4,ease:'back.out(3)'},T(43.04));
// ---------- mesin hadiah ----------
const ic=[gift(74),bal('p',56),'<b class=h style="font-size:70px">?</b>',bal('y',56),heart(66),gift(74),bal('r',56)],rl=el(`<div class=row style="justify-content:center;gap:20px">${[0,1,2].map(k=>`<div class=reel><div>${Array.from({length:22},(_,i)=>`<span>${i==20?gift(78):ic[(i*3+k*2)%7]}</span>`).join('')}</div></div>`).join('')}</div>`,'gl card','top:112px;padding:22px 10px;left:130px;width:460px;border-radius:40px');
show(rl,T(44.12),T(47.4));[...rl.querySelectorAll('.reel>div')].forEach((e,k)=>tl.fromTo(e,{y:0},{y:-112*20,duration:T(46.54)-T(44.5)-(2-k)*.16,ease:'power2.inOut'},T(44.5)));
tl.fromTo(rl,{rotation:0},{scale:1.07,duration:.1,yoyo:true,repeat:3},T(46.54));
const wh=el('Seriuslah dapat ni!','gl card c h','top:128px;font-size:46px;padding:28px 10px;border-radius:40px');show(wh,T(47.44),T(49.11));
// ---------- nilai vs dihargai ----------
const v1=el('Nilai hadiah<i style="position:absolute;left:34px;right:34px;top:50%;height:5px;border-radius:3px;background:#fff;transform-origin:0 50%"></i>','gl pill','left:190px;width:340px;top:108px;font-size:36px;padding:16px 0');
show(v1,T(50.4),T(55.65));tl.fromTo(v1.querySelector('i'),{scaleX:0},{scaleX:1,duration:.25,ease:'power2.out'},T(51.35)).to(v1,{opacity:.55,duration:.2},T(52.7));
const v2=el(`<div class=row style="justify-content:center"><span class="h i" style="font-size:48px">Rasa dihargai</span><span id=ht>${heart(56)}</span></div>`,'gl card','top:196px;padding:20px 10px;border-radius:40px');show(v2,T(53.18),T(55.65));
for(let k=0;k<3;k++)tl.fromTo('#ht',{scale:1},{scale:1.28,duration:.11,yoyo:true,repeat:1},T(53.8)+k*.42);
// ---------- kipas gambar ----------
const y1=el(`<span class=h style="font-size:34px">Tanda kecil penghargaan kami</span>`,'gl pill','left:72px;width:576px;top:118px;padding:22px 0');show(y1,T(56.0),T(60.33));
[[1,84,400,-9],[2,196,352,-3],[3,304,372,4],[4,404,416,9]].forEach(([n,x,y,r],k)=>{const e=el(`<img src=m${n}.jpg alt="">`,'pol',`left:${x}px;top:${y}px`);tl.fromTo(e,{opacity:0},{opacity:1,duration:.1},T([56.1,56.42,56.82,57.36][k])).fromTo(e,{y:260,rotation:r*3,scale:.7},{y:0,rotation:r,scale:.94,duration:.5,ease:'back.out(1.4)'},T([56.1,56.42,56.82,57.36][k])).to(e,{rotation:r*1.35,scale:.97,duration:1.6,ease:'sine.inOut'},T(57.9));tl.to(e,{opacity:0,filter:'blur(8px)',duration:.13},T(60.33)-.13)});
const hb=el(heart(120),'','left:300px;top:640px');pop(hb,T(59.28));tl.to(hb,{scale:1.18,duration:.13,yoyo:true,repeat:1},T(59.8));out(hb,T(60.33));
// ---------- tarikh ----------
const dt=el(`<div class=row style="justify-content:space-between;font:700 27px/1 Pop;margin-bottom:14px"><span>Disember 2026</span><span class=s style="font-size:22px">5 hari sahaja</span></div><div class=row style="gap:10px">${[22,23,24,25,26].map(d=>`<div class=day>${d}<b>${d}</b></div>`).join('')}</div>`,'gl card','top:108px;padding:20px 22px');
show(dt,T(60.4),T(64.8));dt.querySelectorAll('.day b').forEach((b,k)=>tl.fromTo(b,{yPercent:101},{yPercent:0,duration:.24,ease:'power3.out'},T(61.36)+k*(T(62.5)-T(61.36))/4));
// ---------- lokasi ----------
const lo=el(`<div class=row style="gap:18px"><svg width=62 height=78 viewBox="0 0 62 78" style="flex:none;overflow:visible"><path d="M31 76C14 52 4 42 4 29a27 27 0 0154 0c0 13-10 23-27 47z" fill="#fff"/><circle cx=31 cy=29 r=11 fill="#e0327f"/></svg><div><div class=h style="font-size:38px;line-height:1.2">${w('Stokis JRM Holistik')}</div><div style="font:600 27px/1.3 Pop">${w('Terengganu, Kuala Berang')}</div></div></div>`,'gl card','top:116px;padding:22px 24px');
show(lo,T(65.2),T(73.37));rise(lo,[65.62,66.08,66.72,67.2,67.88,68.12].map(s=>T(s)));tl.fromTo(lo.querySelector('svg'),{y:-140},{y:0,duration:.45,ease:'bounce.out'},T(65.4));
// ---------- rumusan: checklist 2 + 1 ----------
const E0=T(76.3);[['Pilih satu',72,692,283,73.4,73.82],['Pecahkan satu',365,692,283,74.38,74.94],['Bawa pulang kejutan',182,762,356,75.52,75.9]].forEach(([s,x,y,W,a,b])=>{const e=el(chk(36)+s,'gl pill row',`left:${x}px;top:${y}px;width:${W}px;height:58px;font-size:25px;padding:0 12px;gap:11px;justify-content:center`);show(e,T(a),E0,{x:-14,y:0});tick(e,T(b)-.1)});
// ---------- penutup ----------
const z1=el(`<div class=h style="font-size:50px;line-height:1.14">Mystery Gift<br>Balloon</div>`,'gl card c','top:104px;padding:17px 10px');show(z1,E0+.18);
[['p',84,150,-10],['y',566,146,10],['r',74,470,-6],['w',560,520,7],['y',96,610,8],['p',540,640,-8]].forEach(([c,x,y,r],k)=>{const s=k<2?56:78,e=el(bal(c,s),'',`left:${x}px;top:${y}px`);pop(e,E0+.35+k*.06);tl.to(e,{y:-16,rotation:r,duration:1.1,ease:'sine.inOut'},E0+.8)});
show(el('22 – 26 Disember 2026','gl pill','left:130px;width:460px;top:800px;font-size:32px;padding:16px 0'),E0+.32);
show(el('Stokis JRM Holistik<br>Terengganu, Kuala Berang','gl card c','left:110px;width:500px;top:882px;font:700 25px/1.3 Pop;padding:12px 0;border-radius:28px'),E0+.46);
show(el('013 – 922 1335','gl pill','left:190px;width:340px;top:984px;font-size:32px;padding:14px 0'),E0+.6);
tl.set({},{},TOT);

// ---------- subtitle ----------
const subs=D.subs.map((s,i)=>({...s,a:s.w[0][0]-.05,b:Math.min(i+1<D.subs.length?D.subs[i+1].w[0][0]-.05:TOT,s.w.at(-1)[1]+.45)}));
const sb=$('#sub'),box=sb.firstChild,ob=gsap.parseEase('back.out(3)');let cur=-1,on=-1;
function sub(t){const i=subs.findIndex(c=>t>=c.a&&t<c.b);if(i<0||subs[i].h){sb.style.visibility='hidden';cur=-1;return}sb.style.visibility='';const c=subs[i];
 if(i!==cur){box.replaceChildren(...c.w.map(x=>{const s=document.createElement('span');s.textContent=x[2];return s}));const n=c.w.map(x=>x[2]).join(' ').length;box.style.fontSize=(n>23?33:38)+'px';cur=i;on=-1}
 let k=0;c.w.forEach((x,q)=>{if(t>=x[0]-.03)k=q});if(k!==on){[...box.children].forEach((s,q)=>s.className=q===k?'on':'');on=k}
 const p=Math.min(1,Math.max(0,(t-c.a)/.16));box.style.transform=`scale(${.95+.05*ob(p)})`}

// ---------- confetti dan serpihan belon ----------
const cx=$('#conf').getContext('2d'),R=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const col=['#fff','#ffd83d','#ff8fbf','#fff','#f3e3c3'],bursts=[[P0,400,850,60,['#ffe03a','#f2b90c','#ffe867']],[T(46.54),120,300,45,col],[T(46.54),600,300,45,col],[E0+.4,40,620,45,col],[E0+.4,680,620,45,col]];let dirty=false;
function confetti(t){if(dirty){cx.clearRect(0,0,720,1280);dirty=false}
 bursts.forEach(([b,x,y,N,C],n)=>{const d=t-b;if(d<0||d>1.9)return;dirty=true;for(let i=0;i<N;i++){const r=i+n*100,a=n?-Math.PI/2+(R(r)-.5)*2.6+(x<360?.4:-.4):R(r)*Math.PI*2,v=(n?450:700)+R(r+.3)*900,dr=(1-Math.exp(-2.6*d))/2.6;
  cx.save();cx.globalAlpha=Math.min(1,(1.9-d)*2);cx.translate(x+Math.cos(a)*v*dr,y+Math.sin(a)*v*dr+380*d*d);cx.rotate(d*8*(R(r+.6)-.5)+r);cx.scale(1,Math.cos(d*9+r));cx.fillStyle=C[i%C.length];if(n)cx.fillRect(-9,-6,18,12);else{cx.beginPath();cx.ellipse(0,0,8+R(r+.2)*14,6+R(r+.8)*6,0,0,7);cx.fill()}cx.restore()}});
 const f=t-P0;if(f>=0&&f<.2){dirty=true;cx.fillStyle=`rgba(255,255,255,${.75*(1-f/.2)})`;cx.fillRect(0,0,720,1280);cx.strokeStyle=`rgba(255,255,255,${1-f/.2})`;cx.lineWidth=14*(1-f/.2);cx.beginPath();cx.arc(400,850,60+f*2600,0,7);cx.stroke()}}

// ---------- video: susun atur penuh / kad / kabur / split / ulang tayang ----------
const cv=$('#cv').getContext('2d'),tiny=document.createElement('canvas');tiny.width=27;tiny.height=48;const tc=tiny.getContext('2d'),mid=document.createElement('canvas');mid.width=108;mid.height=192;const mc=mid.getContext('2d');mc.imageSmoothingQuality='high';
const L={full:[0,0,720,1280,0,0,0],kad:[72,300,576,900,34,1,0],kabur:[0,0,720,1280,0,0,1],tamat:[205,274,310,492,28,1,0]},KEY=[[0,'full'],[T(40.3),'kad'],[T(49.11),'full'],[T(55.72),'kabur'],[T(60.33),'full'],[E0,'tamat']];
const ez=gsap.parseEase('power3.inOut'),eo=gsap.parseEase('power3.out'),mix=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p),cl=x=>Math.min(1,Math.max(0,x));
let src=null,SW=0,SH=0;
// lukis trek k (0/1) ke dalam petak; ay = bahagian menegak yang diutamakan
const put=(k,x,y,w,h,z=1,ax=.5,ay=0)=>{const cw=SW/2,s=Math.max(w/cw,h/SH)*z,sw=w/s,sh=h/s,i=1;cv.drawImage(src,k*cw+i+(cw-sw)*ax,(SH-sh)*ay,Math.max(1,sw-2*i),sh,x,y,w,h)};
const rr=(x,y,w,h,r)=>{cv.beginPath();cv.roundRect(x,y,w,h,r)};
const SPL=[T(18.1),T(23.88)];
function draw(t){cv.setTransform(1.5,0,0,1.5,0,0);cv.imageSmoothingQuality='high';
 // zoom kecil setiap potongan, gegar semasa belon pecah
 let c0=0;for(const c of D.cuts)if(c<=t+1e-3)c0=c;let z=1+.07*Math.exp(-(t-c0)*9);const f=t-P0;let dx=0,dy=0;if(f>=0&&f<.45){const a=20*(1-f/.45);dx=Math.sin(f*95)*a;dy=Math.cos(f*80)*a;z+=.05}
 if(t>=SPL[0]&&t<SPL[1]){const a=eo(cl((t-SPL[0])/.35)),b=ez(cl((t-T(20.75))/.4)),seam=360-110*a+(220)*b,op=eo(cl((t-SPL[0])/.3)); // pink dahulu, kemudian kuning
  cv.fillStyle='#fff';cv.fillRect(0,0,720,1280);const gp=5;
  cv.save();rr(0,0,seam-gp,1280,0);cv.clip();put(0,seam/2-360-(1-op)*300,0,720,1280);cv.fillStyle=`rgba(42,31,36,${.5*(1-b)})`;cv.fillRect(0,0,720,1280);cv.restore();
  cv.save();rr(seam+gp,0,720-seam,1280,0);cv.clip();put(1,(720+seam)/2-360+(1-op)*300,0,720,1280);cv.fillStyle=`rgba(42,31,36,${.5*b})`;cv.fillRect(0,0,720,1280);cv.restore();return}
 let i=0;KEY.forEach((k,n)=>{if(t>=k[0])i=n});const p=i?ez(cl((t-KEY[i][0])/.45)):1,m=mix(L[KEY[Math.max(0,i-1)][1]],L[KEY[i][1]],p),[x,y,w,h,r,bg,dim]=m;
 if(bg>.01){tc.drawImage(src,2,0,SW/2-4,SH,0,0,27,48);mc.drawImage(tiny,1,1,25,46,0,0,108,192);cv.drawImage(mid,0,0,720,1280);cv.fillStyle='rgba(58,44,51,.42)';cv.fillRect(0,0,720,1280);
  cv.save();cv.shadowColor='rgba(0,0,0,.4)';cv.shadowBlur=40;cv.shadowOffsetY=16;rr(x-4,y-4,w+8,h+8,r+4);cv.fillStyle=`rgba(255,255,255,${bg})`;cv.fill();cv.restore()}
 cv.save();rr(x,y,w,h,r);cv.clip();put(0,x+dx,y+dy,w,h,z,.5,bg*.0+(1-bg)*.5);cv.restore();
 if(dim>.01){tc.drawImage(src,2,0,SW/2-4,SH,0,0,27,48);mc.drawImage(tiny,1,1,25,46,0,0,108,192);cv.globalAlpha=dim;cv.drawImage(mid,0,0,720,1280);cv.fillStyle='rgba(58,44,51,.35)';cv.fillRect(0,0,720,1280);cv.globalAlpha=1}
 if(t>=RP[0]&&t<RP[1]){const a=eo(cl((t-RP[0])/.3))*cl((RP[1]-t)/.13),o=(1-eo(cl((t-RP[0])/.3)))*-260;cv.save();cv.globalAlpha=a;cv.translate(190+o,295);cv.rotate(o/900);cv.shadowColor='rgba(0,0,0,.4)';cv.shadowBlur=30;cv.shadowOffsetY=12;cv.fillStyle='#fff';rr(-118,-185,236,370,18);cv.fill();cv.shadowColor='transparent';rr(-108,-175,216,310,10);cv.clip();put(1,-108,-175,216,310,1,.5,.5);cv.restore()}}
window.COMP={T,total:TOT,end:E0,rects:{ulang:RP},
 frame(s,t){src=s;SW=s.videoWidth||s.naturalWidth;SH=s.videoHeight||s.naturalHeight;draw(Math.max(0,Math.min(TOT-.001,t)))},
 seek(t){t=Math.max(0,Math.min(TOT-.001,t));tl.time(t,true);$('#rm').textContent='RM'+Math.round(cn.v);
  if(!QX)QX=qx();ring.style.left=QX[0]+(QX[1]-QX[0])*rs.v+'px';
  $('#ps').style.width=un.v+'px';$('#r1').style.left=278-un.v/2-20+'px';$('#r2').style.left=278+un.v/2-6+'px';
  sub(t);confetti(t);
  if(t>E0){cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='destination-out';const g=cx.createLinearGradient(0,730,0,792);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');cx.fillStyle=g;cx.fillRect(0,730,720,550);cx.restore()}}};   // penutup: confetti tidak menutup tarikh, lokasi dan telefon
})();
