// Komposisi: semua animasi ialah fungsi masa (seek), jadi preview = hasil render.
(()=>{
const D=window.DATA,{A,B,C,O,total:TOT}=D,BAN=4.75,$=s=>document.querySelector(s),stage=$('#stage');
// render HD: window.HD=1.5 menjadikan kanvas kamera 1080x1920
const K=window.HD||1,cv=(id)=>`<canvas id=${id} class=lay width=${id[0]=='c'?720*K:720} height=${id[0]=='c'?1280*K:1280}></canvas>`;
stage.innerHTML=`<div id=cam>${cv('c0')}${cv('r0')}<div id=t3></div><div id=ob></div>${cv('c1')}</div>
<div id=vig class=lay></div><div id=of class=lay></div>${cv('r1')}<div id=g class=lay></div><div id=sub><div></div></div><div id=wipe class=lay></div><div id=flash class=lay></div>`;
const tl=gsap.timeline({paused:true}),g=$('#g'),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),R=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const el=(html,cls,css)=>{const e=document.createElement('div');e.className='x '+cls;e.style.cssText=css;e.innerHTML=html;g.append(e);return e};

// ---------- teks 3D di belakang penyampai ----------
const N=14,mix=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k))})`;
const SK={w:{f:'#fff',a:[186,176,184],b:[74,62,72]},p:{f:'#ffd3da',a:[214,120,136],b:[96,38,54]},r:{f:'#f0213c',a:[158,14,34],b:[58,4,14]},g:{f:'#dfe5ec',a:[128,138,152],b:[44,50,62]}};
// lines: [tulisan, saiz, kulit, masa masuk]
function word(top,lines,a,b,rot){const w=document.createElement('div');w.className='w3';w.style.top=top+'px';const q=document.createElement('div');w.append(q);$('#t3').append(w);
 const L=[];for(const[txt,fs,sk,t]of lines){const ln=document.createElement('div');ln.className='ln';ln.style.fontSize=fs+'px';const s=SK[sk];
  [...txt].forEach(ch=>{const e=document.createElement('div');e.className='L';if(ch===' ')e.style.width='.28em';else for(let k=0;k<N;k++){const i=document.createElement('i');i.textContent=ch;i.style.transform=`translateZ(${-k*4.6}px)`;i.style.color=k?mix(s.a,s.b,k/(N-1)):s.f;if(!k)i.dataset.safe=txt;if(k===N-1)i.style.textShadow='0 10px 26px #000a';e.append(i)}ln.append(e);if(ch!==' ')L.push([e,t,L.length])});q.append(ln)}
 tl.set(w,{visibility:'visible'},a).set(w,{visibility:'hidden'},b);
 tl.fromTo(q,{rotationY:rot[0],rotationX:rot[2]??10},{rotationY:rot[1],rotationX:rot[3]??-4,duration:b-a,ease:'sine.inOut'},a);
 return{w,q,L}}
const rise=o=>{const n={};o.L.forEach(([e,t])=>{if(!t)return;const k=n[t]=(n[t]??-1)+1;tl.fromTo(e,{y:150,rotationX:-95,scale:.5,opacity:0},{y:0,rotationX:0,scale:1,opacity:1,duration:.42,ease:'back.out(1.6)'},t+k*.025)})};
const w1=word(172,[['TOLONG',112,'w',0],['FOLLOW',124,'p',.36]],0,2.2,[-20,15]);rise(w1);
// TOLONG sudah ada sejak bingkai pertama (thumbnail TikTok)
tl.to(w1.w,{y:-60,opacity:0,duration:.16,ease:'power2.in'},2.03);
const w2=word(172,[['AKAUN',118,'g',2.45],['LAMA',138,'g',2.82]],2.4,4.75,[18,-12]);rise(w2);
// "kena...": huruf runtuh satu demi satu di belakang penyampai
w2.L.forEach(([e],k)=>{const t=3.66+R(k+4)*.42;tl.to(e,{rotationZ:(R(k)-.5)*9,y:6,duration:.12},t-.14).to(e,{y:760+R(k+9)*120,x:(R(k+2)-.5)*50,rotationZ:(R(k)-.5)*170,rotationX:R(k+7)*150,duration:.78,ease:'power2.in'},t).to(e,{opacity:0,duration:.15},t+.63)});
const w3=word(228,[['BANNED',116,'r',BAN]],BAN-.14,C,[13,-13,8,-6]);
w3.L.forEach(([e],k)=>tl.fromTo(e,{z:200,opacity:0,scaleY:1.5},{z:0,opacity:1,scaleY:1.5,duration:.2,ease:'power4.in'},BAN-.14+k*.012));
tl.to(w3.L[4][0],{rotationZ:13,y:16,duration:.5,ease:'bounce.out'},BAN+.55);
const w4=word(154,[['FOLLOW',124,'p',B+.06],['DULU!',132,'w',B+.32]],B+.02,9.86,[-20,16]);rise(w4);tl.to(w4.w,{y:-60,opacity:0,duration:.16,ease:'power2.in'},9.68);
const w5=word(154,[['KONTEN',114,'w',9.88],['APA?',142,'p',10.3]],9.84,O,[18,-14]);rise(w5);
const w6=word(166,[['JOM',118,'w',O+.05],['FOLLOW!',112,'p',O+.25]],O,TOT+1,[-16,13]);rise(w6);

// ---------- ikon kaca mengorbit ----------
const orb=p=>`<svg viewBox="0 0 40 40" style="width:100%;height:100%;display:block;filter:drop-shadow(0 5px 7px #0006)"><circle cx=20 cy=20 r=18.5 fill="#4a3d4288"/><circle cx=20 cy=20 r=18.5 fill="#ffffff55" stroke="#fff" stroke-opacity=.9 /><g fill=none stroke="#fff" stroke-width=2.4 stroke-linecap=round stroke-linejoin=round>${p}</g></svg>`;
const HP='M20 29c-9-6-10-11-8-14 2-3 6-2 8 1 2-3 6-4 8-1 2 3 1 8-8 14z',CR='M20 16l-2.500 4 4 2-2 6',I={
 brk:orb(`<path d="${HP}"/><path d="${CR}"/>`),sad:orb('<path d="M15.500 16v.1M24.500 16v.1M14.500 26c3-4 8-4 11 0"/>'),heart:orb(`<path fill="#fff" d="${HP}"/>`),play:orb('<path fill="#fff" d="M16 13l11 7-11 7z"/>'),q:orb('<path d="M16 16.500c0-5.500 8-5.500 8 0 0 3-4 3.500-4 6.500M20 28v.1"/>'),msg:orb('<path d="M12 13h16v11h-9l-4 4v-4h-3z"/>'),plus:orb('<path d="M20 12v16M12 20h16"/>')};
const orbits=[{a:2.6,b:4.62,cx:368,cy:560,rx:262,ry:58,tilt:-5,sp:.2,it:[[I.brk,92],[I.sad,60],[I.brk,64],[I.sad,78]]},
 {a:9.9,b:O-.02,cx:350,cy:590,rx:262,ry:56,tilt:6,sp:.4,it:[[I.q,92],[I.play,74],[I.heart,60],[I.q,66],[I.msg,74]]},
 {a:O+.1,b:TOT+1,cx:360,cy:590,rx:262,ry:50,tilt:-5,sp:.25,it:[[I.heart,88],[I.play,64],[I.plus,80],[I.heart,56],[I.msg,70]]}];
for(const o of orbits){const mk=p=>o.it.map(([h,s])=>{const e=document.createElement('div');e.className='oi';e.style.width=e.style.height=s+'px';e.innerHTML=h;p.append(e);return e});o.Bk=mk($('#ob'));o.Fr=mk($('#of'))}
const bo=gsap.parseEase('back.out(1.4)');
function orbit(t){for(const o of orbits){const live=t>=o.a&&t<o.b,k=live?bo(cl((t-o.a)/.5)):0;o.it.forEach(([,s],i)=>{const a=(i/o.it.length+(t-o.a)*o.sp)*Math.PI*2,z=Math.sin(a),q=o.tilt*Math.PI/180,x0=Math.cos(a)*o.rx*k,y0=z*o.ry*k,x=o.cx+x0*Math.cos(q)-y0*Math.sin(q),y=o.cy+x0*Math.sin(q)+y0*Math.cos(q);
 for(const[e,v]of[[o.Bk[i],live&&z<0],[o.Fr[i],live&&z>=0]]){e.style.opacity=v?1:0;if(v)e.style.transform=`translate(${x-s/2}px,${y-s/2}px) scale(${(.84+.24*z)*Math.max(k,.01)}) rotate(${Math.sin(t*3+i)*12}deg)`}})}}

// ---------- gred sedih: latar jadi kelabu biru, kemudian warna kembali ----------
const ramp=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)};
const grade=t=>t>=B-.001?[0,0]:t>=C-.001?[.32,.32]:[.3+.65*ramp(t,2.2,3.2),.12+.38*ramp(t,2.2,3.6)];
tl.set('#vig',{opacity:.35},0).to('#vig',{opacity:1,duration:1.2},2.2).set('#vig',{opacity:.4},C).set('#vig',{opacity:0},B);

// ---------- hujan ----------
const X0=$('#r0').getContext('2d'),X1=$('#r1').getContext('2d');
function rain(t){for(const[c,n,len,w,al,sp,seed]of[[X0,90,70,2,.55,1500,0],[X1,14,130,3,.3,2100,500]]){c.clearRect(0,0,720,1280);const k=t>=B?0:.35+.65*ramp(t,2.2,3.2);if(!k)continue;c.lineWidth=w;c.lineCap='round';c.strokeStyle=`rgba(225,236,250,${al})`;c.beginPath();
 for(let i=0;i<n*k;i++){const r=i+seed,H=1500,y=(R(r)*H+t*sp*(.8+R(r+.4)*.4))%H-120,x=R(r+.7)*860-40-y*.07;c.moveTo(x,y);c.lineTo(x-len*.07,y+len)}c.stroke()}}

// ---------- kamera ----------
const cam=$('#cam');
tl.fromTo(cam,{scale:1},{scale:1.05,duration:4.6,ease:'none'},0).to(cam,{scale:1.09,duration:.14,ease:'power4.in'},BAN-.14).to(cam,{scale:1.03,duration:C-BAN,ease:'power2.out'},BAN)
 .set(cam,{scale:1},C).to(cam,{scale:1.07,duration:B-C-.01,ease:'none'},C).set(cam,{scale:1},B).to(cam,{scale:1.05,duration:O-B-.01,ease:'none'},B).set(cam,{scale:1},O).to(cam,{scale:1.03,duration:TOT-O,ease:'none'},O);
const shake=t=>{const d=t-BAN;if(d<0||d>.55)return'none';const k=16*(1-d/.55)**2;return`${Math.sin(d*95)*k}px ${Math.cos(d*77)*k}px`};
tl.set('#flash',{opacity:.85},BAN+.02).to('#flash',{opacity:0,duration:.1},BAN+.05).set('#flash',{opacity:.5},BAN+.19).to('#flash',{opacity:0,duration:.35},BAN+.22);

// ---------- babak telefon ----------
const heart=(s)=>`<svg width=${s} height=${s} viewBox="9 11 22 20" style="vertical-align:-.12em"><path d="${HP}" fill="#e3263f"/><path d="${CR}" fill=none stroke="#fff" stroke-width=1.8 stroke-linejoin=round /></svg>`;
const p1=el(`Akaun lama kami<br><span class=mark>HILANG</span> ${heart(52)}`,'big','left:0;right:0;top:897px');
tl.fromTo(p1,{opacity:0,y:40},{opacity:1,y:0,duration:.4,ease:'power3.out'},C+.12).fromTo(p1.querySelector('.mark'),{scale:0,transformOrigin:'0 50%'},{scale:1,duration:.35,ease:'back.out(2)'},C+.45).fromTo(p1.querySelector('svg'),{scale:0,transformOrigin:'50% 50%'},{scale:1,rotation:-10,duration:.5,ease:'back.out(3)'},C+.7).set(p1,{opacity:0},B);

// ---------- penutup ----------
const card=el(`<div class=av><svg width=50 height=50 viewBox="0 0 40 40"><circle cx=20 cy=14 r=8 fill="#33282c"/><path d="M4 38c0-20 32-20 32 0z" fill="#33282c"/></svg></div><small>Akaun baru kami</small><b>@jrmt.hdbp.terengganu</b><div id=btn>+ Follow</div><div id=btn2>Following ✓</div>`,'','');card.id='card';
const TAP=O+1.35;
tl.fromTo(card,{opacity:0,y:90},{opacity:1,y:0,duration:.5,ease:'back.out(1.3)'},O+.4).to('#btn',{scale:.93,duration:.1},TAP-.08).to('#btn2',{scale:.93,duration:.01},TAP-.08).set('#btn2',{opacity:1},TAP+.04).to(['#btn','#btn2'],{scale:1,duration:.4,ease:'back.out(3)'},TAP+.05);
const hand=el('<svg width=92 height=92 viewBox="0 0 40 40"><path d="M15 34l-6-10c-2-3 2-5 4-3l3 3V9c0-4 5-4 5 0v9l9 2c3 1 3 3 3 5l-2 9z" fill="#fff" stroke="#33282c" stroke-width=1.6 stroke-linejoin=round /></svg>','','left:392px;top:872px');
tl.fromTo(hand,{opacity:0,x:90,y:110},{opacity:1,x:0,y:0,duration:.45,ease:'power3.out'},TAP-.58).to(hand,{scale:.85,transformOrigin:'45% 15%',duration:.1,yoyo:true,repeat:1},TAP-.08).to(hand,{opacity:0,y:70,duration:.3},TAP+.4);
tl.set({}, {}, TOT);

// ---------- transisi: warna kembali ----------
const wipe=$('#wipe'),bars=['#ffffffe0','#ffd3dac0','#d9cdca80'].map((c,i)=>{const e=document.createElement('div');e.className='bar';e.style.background=c;e.style.zIndex=3-i;wipe.append(e);return e}),io=gsap.parseEase('power1.inOut');
function wipeAt(t){const p=(t-B+.24)/.48,on=p>0&&p<1;wipe.style.display=on?'':'none';if(on)bars.forEach((b,i)=>b.style.transform=`translateX(${-1420+2840*io(cl(p*1.25-i*.09))}px) skewX(-14deg)`)}

// ---------- subtitle ----------
const subs=D.subs.map((c,i,s)=>({w:c,a:i?c[0][0]-.05:0,b:s[i+1]?s[i+1][0][0]-.05:O})),sb=$('#sub'),box=sb.firstChild;let cur=-1,on=-1;
function sub(t){let i=subs.findIndex(c=>t>=c.a&&t<c.b);if(D.subGap.some(([a,b])=>t>=a&&t<b))i=-1;sb.style.visibility=i<0?'hidden':'';if(i<0){cur=-1;return}
 if(i!==cur){box.replaceChildren(...subs[i].w.map(w=>{const s=document.createElement('span');s.textContent=w[1];return s}));cur=i;on=-1}
 let k=0;subs[i].w.forEach((w,q)=>{if(t>=w[0]-.03)k=q});if(k!==on){[...box.children].forEach((s,q)=>s.className=(subs[i].w[q][2]||'')+(q===k?' on':''));on=k}
 box.style.transform=`scale(${.95+.05*gsap.parseEase('back.out(3)')(cl((t-subs[i].a)/.16))})`}

// ---------- video (kiri: gambar, kanan: topeng penyampai) ----------
function GL(c,cut){const l=c.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true}),sh=(t,s)=>{const x=l.createShader(t);l.shaderSource(x,s);l.compileShader(x);return x},p=l.createProgram();
 l.attachShader(p,sh(l.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}'));
 l.attachShader(p,sh(l.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 k;void main(){vec3 c=texture2D(t,vec2(v.x*.4985+.0005,v.y)).rgb;float m=smoothstep(.12,.88,texture2D(t,vec2(.5005+v.x*.4985,v.y)).r);float q=mix(k.x,k.y,m),g=dot(c,vec3(.3,.59,.11));c=mix(c,g*vec3(.70,.80,.98)*(.72+.28*m),q);gl_FragColor=${cut?'vec4(c*m,m)':'vec4(c,1.)'};}`));
 l.linkProgram(p);l.useProgram(p);l.bindBuffer(l.ARRAY_BUFFER,l.createBuffer());l.bufferData(l.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),l.STATIC_DRAW);const a=l.getAttribLocation(p,'a');l.enableVertexAttribArray(a);l.vertexAttribPointer(a,2,l.FLOAT,false,0,0);
 l.bindTexture(l.TEXTURE_2D,l.createTexture());for(const[k,v]of[[l.TEXTURE_MIN_FILTER,l.LINEAR],[l.TEXTURE_MAG_FILTER,l.LINEAR],[l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE],[l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE]])l.texParameteri(l.TEXTURE_2D,k,v);const u=l.getUniformLocation(p,'k');
 return(s,k)=>{l.uniform2f(u,k[0],k[1]);l.texImage2D(l.TEXTURE_2D,0,l.RGB,l.RGB,l.UNSIGNED_BYTE,s);l.drawArrays(l.TRIANGLE_STRIP,0,4)}}
const d0=GL($('#c0'),0),d1=GL($('#c1'),1);
window.COMP={total:TOT,D,seek(t){t=cl(t,0,TOT);tl.seek(t,false);cam.style.translate=shake(t);orbit(t);rain(t);wipeAt(t);sub(t)},frame(s,t){const k=grade(t);d0(s,k);d1(s,k)}};
})();
