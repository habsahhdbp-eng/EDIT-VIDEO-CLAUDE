// Komposisi: semua animasi ialah fungsi masa (seek), jadi preview = hasil render.
(()=>{
const D=window.DATA,F=30,T=s=>{for(const[n,a,b]of D.segs)if(s>=a/F-.03&&s<=b/F+.03)return(D.off[n]*1+s*F-a)/F;throw Error('T '+s)};
const at=n=>D.off[n]/F,END=D.speechEnd,TOT=D.total;
const $=s=>document.querySelector(s),stage=$('#stage');
stage.innerHTML=`<div id=cam><canvas id=c0 width=720 height=1280></canvas><div id=ob class=lay></div><canvas id=c1 width=720 height=1280></canvas></div>
<div id=of class=lay></div><div id=g class=lay></div><div id=sub><div></div></div>
<div id=pw><div id=pob class=lay></div><div id=poster><img src=poster.jpg alt="Poster JRMT Customer Privilege Week 2026"><i class=hl></i><i class=hl></i></div><div id=pof class=lay></div></div>
<canvas id=conf class=lay width=720 height=1280></canvas><div id=wipe class=lay></div><div id=sub2></div>`;
const g=$('#g'),tl=gsap.timeline({paused:true});
const el=(html,cls,css,par=g)=>{const e=document.createElement('div');e.className='x '+cls;e.style.cssText=css;e.innerHTML=cls.startsWith('big')?`<div class=gt>${html}</div>`:html;par.append(e);return e};
const pop=(e,t,o={})=>tl.fromTo(e,{opacity:0},{opacity:1,duration:.06},t).fromTo(e,{scale:.7,rotation:0},{scale:1,rotation:0,duration:.5,ease:'back.out(1.5)'},t);
const slam=(e,t,r=0)=>tl.fromTo(e,{opacity:0,scale:1.5,rotation:0},{opacity:1,scale:1,rotation:0,duration:.24,ease:'power4.in'},t-.16).to(e,{scale:1.06,duration:.07,yoyo:true,repeat:1},t+.09);
const out=(e,t,v={y:-60})=>tl.to(e,{opacity:0,duration:.18,ease:'power2.in',...v},t);
const cut=(e,t)=>tl.set(e,{opacity:0},t);
const chk=s=>`<svg width=${s} height=${s} viewBox="0 0 36 36"><circle cx=18 cy=18 r=17 fill="#fff"/><path d="M10 19l6 6 11-13" fill=none stroke="#3a2f33" stroke-width=4.5 stroke-linecap=round stroke-linejoin=round /></svg>`;
const row=(txt,x,y,w,h,fs,t)=>{const e=el(chk(h-18)+txt,'row',`left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:${fs}px;padding:0 ${h*.3}px 0 9px`);
  tl.fromTo(e,{opacity:0,x:-14},{opacity:1,x:0,duration:.35,ease:'back.out(1.7)'},t-.12).to(e.querySelector('path'),{strokeDashoffset:0,duration:.22},t+.05).fromTo(e.querySelector('svg'),{scale:.4,transformOrigin:'50% 50%'},{scale:1,duration:.4,ease:'back.out(3)'},t);return e};

// ---------- orbit ----------
const orb=p=>`<svg viewBox="0 0 40 40"><defs><radialGradient id=gl cx=.32 cy=.24 r=.95><stop offset=0 stop-color="#fff" stop-opacity=.85 /><stop offset=.45 stop-color="#fff" stop-opacity=.3 /><stop offset=1 stop-color="#fff" stop-opacity=.5 /></radialGradient></defs><circle cx=20 cy=20 r=18.500 fill="#4a3d4255"/><circle cx=20 cy=20 r=18.500 fill="url(#gl)" stroke="#fff" stroke-opacity=.9 stroke-width=1 /><g fill=none stroke="#fff" stroke-width=2.400 stroke-linecap=round stroke-linejoin=round style="filter:drop-shadow(0 .5px 1px #0009)">${p}</g></svg>`;
const S={star:()=>orb('<path d="M20 11l2.800 5.800 6.200.8-4.600 4.300 1.200 6.200L20 25l-5.600 3.100 1.200-6.200-4.600-4.300 6.200-.8z"/>'),heart:orb('<path d="M20 29c-9-6-10-11-8-14 2-3 6-2 8 1 2-3 6-4 8-1 2 3 1 8-8 14z"/>'),
 pct:orb('<path d="M26 14L14 26"/><circle cx=15 cy=15 r=2 /><circle cx=25 cy=25 r=2 />'),q:()=>orb('<path d="M16 16.500c0-5.500 8-5.500 8 0 0 3-4 3.500-4 6.500M20 28v.1"/>'),
 bean:orb('<ellipse cx=20 cy=20 rx=6.500 ry=9 transform="rotate(25 20 20)"/><path d="M23 12c-5 5 0 9-5 16"/>'),cup:orb('<path d="M13 16h14l-1.500 13h-11zM12 12h16v4H12z"/>'),
 gift:orb('<path d="M12 19h16v10H12zM11 15h18v4H11zM20 15v14M20 15c-6 0-6-6-3-5 2 .5 3 5 3 5s1-4.500 3-5c3-1 3 5-3 5z"/>'),bag:orb('<path d="M12 16h16l1 13H11zM16 18v-3c0-5 8-5 8 0v3"/>')};
const Y=S.star('#ffc21a'),P=S.star('#e5085f');
const orbits=[
 {a:0.05,b:T(6.6),cx:372,cy:640,rx:275,ry:78,tilt:-7,sp:.36,it:[[S.gift,120],[Y,54],[S.bag,112],[S.heart,56],[S.pct,70],[P,50]]},
 {a:T(13.7),b:T(15.35),cx:340,cy:715,rx:255,ry:62,tilt:6,sp:.45,it:[[S.gift,100],[Y,50],[S.heart,50],[S.gift,86],[P,46],[Y,40]]},
 {a:T(21.5),b:T(26.17),cx:385,cy:610,rx:260,ry:70,tilt:-6,sp:.33,it:[[S.cup,84],[S.bean,56],[Y,46],[S.cup,76],[S.bean,50],[P,42]]},
 {a:T(47.15),b:T(48.16),cx:215,cy:560,rx:235,ry:66,tilt:-6,sp:.55,it:[[S.gift,110],[Y,50],[S.bag,96],[S.heart,48]]},
 {a:T(51.8),b:T(56.1),cx:250,cy:545,rx:275,ry:74,tilt:11,sp:.5,hole:[250,535,206],it:[[Y,62],[S.gift,92],[P,54],[S.heart,54],[Y,48],[S.pct,60]]},
 {a:T(61.0),b:T(63.7),cx:560,cy:715,rx:128,ry:34,tilt:0,sp:.5,it:[[S.q(),66],[S.q(),58],[S.q(),62]]},
 {a:END+.1,b:TOT,poster:1,cx:360,cy:480,rx:285,ry:120,tilt:-14,sp:.22,it:[[S.gift,150],[Y,64],[S.bag,140],[S.heart,66],[S.pct,84],[P,60]]}];
for(const o of orbits){const mk=(p)=>o.it.map(([h,s])=>{const e=document.createElement('div');e.className='oi';e.style.width=e.style.height=s+'px';e.innerHTML=h;e.firstChild.style.cssText='width:100%;height:100%;display:block;object-fit:contain;filter:drop-shadow(0 5px 7px #0006)';p.append(e);return e});
 o.w=document.createElement('div');o.w.className='lay';(o.poster?$('#pob'):$('#ob')).append(o.w);
 if(o.hole){const[x,y,r]=o.hole,m=`radial-gradient(circle at ${x}px ${y}px,#0000 ${r}px,#000 ${r+1}px)`;o.w.style.maskImage=o.w.style.webkitMaskImage=m}
 o.B=mk(o.w);o.F=mk(o.poster?$('#pof'):$('#of'))}
function orbit(t){for(const o of orbits){const live=t>=o.a&&t<=o.b,k=live?gsap.parseEase('back.out(1.4)')(Math.min(1,(t-o.a)/.5)):0;
 o.it.forEach(([,s],i)=>{const a=(i/o.it.length+(t-o.a)*o.sp)*Math.PI*2,z=Math.sin(a),q=o.tilt*Math.PI/180,x0=Math.cos(a)*o.rx*k,y0=z*o.ry*k,
  x=o.cx+x0*Math.cos(q)-y0*Math.sin(q),y=o.cy+x0*Math.sin(q)+y0*Math.cos(q),sc=(.84+.24*z)*Math.max(k,.01);
  const tr=`translate(${x-s/2}px,${y-s/2}px) scale(${sc}) rotate(${Math.sin(t*3+i)*12}deg)`;
  for(const[e,v]of[[o.B[i],live&&z<0],[o.F[i],live&&z>=0]]){e.style.opacity=v?1:0;if(v)e.style.transform=tr}})}}

// ---------- kamera ----------
const cam=$('#cam');
const push=(n,m,s0,s1)=>tl.fromTo(cam,{scale:s0},{scale:s1,duration:at(m)-at(n)-.01,ease:'none',immediateRender:false},at(n));
[['A','B',1,1.07],['B','C1',1,1.05],['C1','C2',1,1.03],['C2','D',1.07,1.03],['D','E',1,1.06],['E','F',1,1.05],['F','G',1,1.04],['G','H',1,1.05]].forEach(a=>push(...a));
tl.fromTo(cam,{scale:1.02},{scale:1.08,duration:END-at('H'),ease:'none',immediateRender:false},at('H'));
const zoomCut={C1:1,E:1,F:1,G:1};
// ---------- wipe jenama ----------
const wipe=$('#wipe');const wipes=[at('B'),at('D'),T(68.5)];
const cols=['#ffffffe0','#efe6e2b0','#d9cdca80'];
const bars=cols.map((c,i)=>{const e=document.createElement('div');e.className='bar';e.style.background=c;e.style.zIndex=3-i;wipe.append(e);return e});
function wipeAt(t){let on=false;for(const w of wipes){const p=(t-w+.24)/.48;if(p>0&&p<1){on=true;bars.forEach((b,i)=>{const q=gsap.parseEase('power1.inOut')(Math.max(0,Math.min(1,p*1.25-i*.09)));b.style.transform=`translateX(${-1420+2840*q}px) skewX(-14deg)`})}}wipe.style.display=on?'':'none'}

// ---------- A: hook ----------
const h1=el('HARI <span class=y>KE&#8209;2!</span>','big','left:0;right:0;top:150px;font-size:80px;white-space:nowrap');slam(h1,.18,-4);
tl.to(h1,{scale:.52,y:-75,rotation:0,duration:.3,ease:'power3.inOut'},T(1.95));
const lg=el('JRMT Customer<br><span class=y>Privilege Week 2026</span>','big','left:0;right:0;top:176px;font-size:42px');pop(lg,T(2.06));
tl.to(lg,{scale:1.02,duration:.35,yoyo:true,repeat:1,ease:'sine.inOut'},T(3.5));out([h1,lg],T(4.42));
const sp=el('APA YANG <span class=y>SPECIAL?</span>','big p','left:0;right:0;top:170px;font-size:44px;white-space:nowrap');pop(sp,T(4.58));tl.to(sp,{scale:1.04,duration:.12,yoyo:true,repeat:1},T(5.05));cut(sp,at('B'));
// ---------- B ----------
const n20=el('0','big y','left:465px;width:170px;top:112px;padding:14px 0;font-size:98px');pop(n20,T(11.7));
const cnt={v:1};tl.fromTo(cnt,{v:1},{v:20,duration:.8,ease:'power1.out'},T(11.74));tl.to(n20,{scale:1.05,duration:.1,yoyo:true,repeat:1},T(12.54));
const l1=el('PELANGGAN<br>TERAWAL','pill','left:456px;width:188px;top:262px;font-size:23px;padding:11px 0;border-radius:24px');pop(l1,T(12.2),{r:-3});cut([n20,l1],at('C1'));
const wg=el('WELCOME GIFT','pill g','left:456px;width:188px;top:346px;font-size:21px;padding:11px 0');pop(wg,T(13.72));cut(wg,at('C1'));
const sc=el('SIAPA CEPAT,<br><span class=y>DIA DAPAT!</span>','big p','left:0;right:0;top:706px;font-size:50px');slam(sc,T(15.92)-.5,-5);cut(sc,at('C1'));
// ---------- C ----------
const mc=el('MORNING <span class=y>COFFEE</span>','big','left:0;right:0;top:778px;font-size:46px;white-space:nowrap');pop(mc,T(23.44));cut(mc,at('C2'));
const n3=el('3','big y','left:97px;width:140px;top:110px;font-size:96px'),n3l=el('JENIS AIR','pill','left:76px;width:182px;top:262px;font-size:24px;padding:10px 0');pop(n3,T(24.8));pop(n3l,T(25.1),{r:-3});cut([n3,n3l],at('C2'));
const c0=el('PILIHAN AIR','pill g','left:250px;width:220px;top:692px;font-size:24px;padding:9px 0');pop(c0,T(26.7));
const cr=[['Kopi Ratu',26.78,90,752,232],['Kopi Romagella',27.98,330,752,300],['Teh Tarik',29.45,250,818,220]].map(([x,s,l,y,w])=>row(x,l,y,w,58,26,T(s)));
const bm=el('BELI <span class=y>SAMBIL MINUM</span>','big','left:0;right:0;top:782px;font-size:41px;white-space:nowrap');pop(bm,T(31.86));out([c0,...cr],T(31.62),{y:-20});cut(bm,at('D'));
// ---------- D ----------
const pr=el('PROMOSI','big y','left:0;right:0;top:112px;font-size:60px');slam(pr,T(37.84)+.05,-2);
const dr=[row('Semua Produk JRM',80,752,306,58,24,T(38.6)),row('Rumah Hutan',396,752,244,58,24,T(40.0)),row('Merchandise',246,818,228,58,24,T(41.05))];cut([pr,...dr],at('E'));
// ---------- E ----------
const e1=el('YANG BEST LAGI…','pill','left:76px;width:300px;top:130px;font-size:27px;padding:13px 0');pop(e1,T(44.9),{r:-3});out(e1,T(46.2));
const e2=el('SETIAP BELIAN<br><span class=y>ADA FREE GIFT!</span>','big','left:76px;top:140px;font-size:32px;margin:0;padding:16px 22px');pop(e2,T(46.34),{r0:0});cut(e2,at('F'));
const rg=el('<svg width=236 height=196 preserveAspectRatio=none viewBox="0 0 300 220" style="overflow:visible"><ellipse cx=150 cy=110 rx=140 ry=98 fill=none stroke="#0004" stroke-width=12 pathLength=100 stroke-dasharray=100 stroke-dashoffset=100 stroke-linecap=round /><ellipse cx=150 cy=110 rx=140 ry=98 fill=none stroke="#fff" stroke-width=7 pathLength=100 stroke-dasharray=100 stroke-dashoffset=100 stroke-linecap=round /></svg>','','left:412px;top:134px;transform:rotate(-3deg)');
tl.set(rg,{opacity:1},T(46.8)).to(rg.querySelectorAll('ellipse'),{strokeDashoffset:0,duration:.45,ease:'power2.inOut'},T(46.8)).to(rg,{scale:1.06,duration:.18,yoyo:true,repeat:3},T(47.3));cut(rg,at('F'));
// ---------- F ----------
const f1=el('BELIAN RM350 KE ATAS','pill','left:110px;width:500px;top:104px;font-size:28px;padding:13px 0');pop(f1,T(52.42));
const f2=el('SPIN <span class=y>&amp; WIN!</span>','big','left:0;right:0;top:178px;font-size:60px;white-space:nowrap');slam(f2,T(55.02)+.05,-3);cut([f1,f2],at('G'));
// ---------- G ----------
const g1=el('BELIAN RM350 KE ATAS','pill','left:110px;width:500px;top:104px;font-size:28px;padding:13px 0');pop(g1,T(59.6));
const g2=el('MYSTERY <span class=y>GIFT</span>','big p','left:0;right:0;top:176px;font-size:52px;white-space:nowrap');pop(g2,T(61.3));
const g3=el('SEMUA ADA <span class=y>HADIAH!</span>','big','left:0;right:0;top:782px;font-size:41px;white-space:nowrap');slam(g3,T(62.86)+.05,-3);cut([g1,g2,g3],at('H'));
// ---------- H + poster ----------
const j=el('JEMPUT DATANG<br><span class=y>RAMAI-RAMAI!</span>','big p','left:0;right:0;top:130px;font-size:50px');pop(j,T(66.9));cut(j,T(68.5));
const pw=$('#pw'),ps=$('#poster'),K=566/1024,hl=document.querySelectorAll('.hl');
[[125,560,110,28],[254,560,163,28]].forEach(([x,y,w,h],i)=>hl[i].style.cssText=`left:${x*K}px;top:${(y-4)*K}px;width:${w*K}px;height:${(h+10)*K}px`);
tl.set(pw,{opacity:1},T(68.5)).set(ps,{transformOrigin:`${7+430*K}px ${7+560*K}px`,transformPerspective:1400},0);
// titik fokus poster (330,560) dibawa ke tengah skrin
const fx=0,fy=0;
tl.fromTo(ps,{scale:.8,x:fx*.5,y:fy,rotationY:-28,rotationX:8},{scale:1,x:fx,y:fy,rotationY:0,rotationX:0,duration:.6,ease:'power3.out'},T(68.5))
 .to(ps,{scale:.985,duration:END-T(68.5)-.7,ease:'none'},T(68.5)+.6)
 .fromTo(hl[0],{scaleX:0},{scaleX:1,duration:.4,ease:'power2.out'},T(69.0)).fromTo(hl[1],{scaleX:0},{scaleX:1,duration:.4,ease:'power2.out'},T(70.38))
 .to(ps,{scale:.92,x:0,y:0,rotation:-1,duration:.55,ease:'back.out(1.3)'},END-.08).to(ps,{rotation:.8,scale:.93,duration:TOT-END-.5,ease:'sine.inOut'},END+.48);
const o1=el('JUMPA ANDA DI SANA!','big','left:0;right:0;top:832px;font-size:41px;white-space:nowrap',pw);pop(o1,END+.5);
const o2=el('Stokis JRM Holistik Terengganu, Kuala Berang','pill w','left:84px;width:552px;top:924px;font-size:21px;padding:13px 0',pw);pop(o2,END+.8,{r0:0});
const o3=el('013 – 922 1335','pill','left:180px;width:360px;top:986px;font-size:35px;padding:12px 0',pw);pop(o3,END+1.05,{r0:0});
tl.set({}, {}, TOT);

// ---------- subtitle ----------
const near=s=>{let q,m=1e9;for(const[n,a,b]of D.segs){const c=Math.max(a/F,Math.min(b/F,s)),d=Math.abs(c-s);if(d<m){m=d;q=c}}return T(q)};
const subs=D.subs.map(c=>c.map(([a,b,w])=>[near(a),near(b),w]));
subs.forEach((c,i)=>{c.a=c[0][0]-.05;c.b=i+1<subs.length?subs[i+1][0][0]-.05:END-.05});
const sb=$('#sub'),box=sb.firstChild;let cur=-1,on=-1;
function sub(t){let i=subs.findIndex(c=>t>=c.a&&t<c.b);if(t<subs[0].a)i=0;if(t>=END-.05)i=-1;
 sb.style.visibility=i<0?'hidden':'';if(i<0){cur=-1;return}
 if(i!==cur){box.replaceChildren(...subs[i].map(w=>{const s=document.createElement('span');s.textContent=w[2];return s}));cur=i;on=-1}
 let k=0;subs[i].forEach((w,q)=>{if(t>=w[0]-.03)k=q});if(k!==on){[...box.children].forEach((s,q)=>s.className=q===k?'on':'');on=k}
 const p=Math.min(1,Math.max(0,(t-subs[i].a)/.16));box.style.transform=`scale(${.95+.05*gsap.parseEase('back.out(3)')(p)})`}

// ---------- confetti ----------
const cx=$('#conf').getContext('2d'),R=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const bursts=[[T(62.86),560,640],[END+.45,40,560],[END+.45,680,560]];let dirty=false;
function confetti(t){if(dirty){cx.clearRect(0,0,720,1280);dirty=false}
 bursts.forEach(([b,x,y],n)=>{const d=t-b;if(d<0||d>2.2)return;dirty=true;for(let i=0;i<70;i++){const r=i+n*100,a=-Math.PI/2+(R(r)-.5)*2.6+(n==1?.45:n==2?-.45:0),v=500+R(r+.3)*900,dr=(1-Math.exp(-2.2*d))/2.2;
  cx.save();cx.globalAlpha=Math.min(1,(2.2-d)*2);cx.translate(x+Math.cos(a)*v*dr,y+Math.sin(a)*v*dr+330*d*d);cx.rotate(d*8*(R(r+.6)-.5)+r);cx.scale(1,Math.cos(d*9+r));cx.fillStyle=['#fff','#f3e3c3','#f1cdd3','#fff','#e8dfdc'][i%5];cx.fillRect(-9,-6,18,12);cx.restore()}})}

// ---------- video (kiri: gambar, kanan: mask penyampai) ----------
function GL(c,cut){const l=c.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true}),sh=(t,s)=>{const x=l.createShader(t);l.shaderSource(x,s);l.compileShader(x);return x},p=l.createProgram();
 l.attachShader(p,sh(l.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}'));
 l.attachShader(p,sh(l.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(v.x*.4985+.0005,v.y)).rgb;${cut?'float m=texture2D(t,vec2(.5005+v.x*.4985,v.y)).r;m=smoothstep(.12,.88,m)*(1.-smoothstep(.62,.68,v.y));gl_FragColor=vec4(c*m,m);':'gl_FragColor=vec4(c,1.);'}}`));
 l.linkProgram(p);l.useProgram(p);l.bindBuffer(l.ARRAY_BUFFER,l.createBuffer());l.bufferData(l.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),l.STATIC_DRAW);l.enableVertexAttribArray(0);l.bindAttribLocation(p,0,'a');l.vertexAttribPointer(l.getAttribLocation(p,'a'),2,l.FLOAT,false,0,0);
 l.bindTexture(l.TEXTURE_2D,l.createTexture());for(const[k,v]of[[l.TEXTURE_MIN_FILTER,l.LINEAR],[l.TEXTURE_MAG_FILTER,l.LINEAR],[l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE],[l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE]])l.texParameteri(l.TEXTURE_2D,k,v);
 return s=>{l.texImage2D(l.TEXTURE_2D,0,l.RGB,l.RGB,l.UNSIGNED_BYTE,s);l.drawArrays(l.TRIANGLE_STRIP,0,4)}}
const c0_=$('#c0'),c1_=$('#c1'),d0=GL(c0_,0),d1=GL(c1_,1);
window.COMP={T,at,total:TOT,end:END,
 frame(src,t){d0(src);const need=orbits.some(o=>!o.poster&&t>=o.a-.05&&t<=o.b+.05);c1_.style.visibility=need?'':'hidden';if(need)d1(src)},
 seek(t){t=Math.max(0,Math.min(TOT-.001,t));tl.time(t,true);n20.firstChild.textContent=Math.round(cnt.v);orbit(t);
  let bl=0,z=1;for(const k in zoomCut){const d=t-at(k);if(d>=-.12&&d<.24){const p=d<0?(d+.12)/.12:1-d/.24;bl=p*p*12;z=1+(d<0?.12:.2)*p*p}}
  cam.style.filter=bl>.4?`blur(${bl}px)`:'';cam.style.transform=`scale(${gsap.getProperty(cam,'scale')*z})`;
  wipeAt(t);sub(t);confetti(t)}};
})();
