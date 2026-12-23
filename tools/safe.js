// Semak semua tulisan berada dalam safe zone (koordinat 720x1280)
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:1280}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/cut.mp4',r=>r.abort());await p.goto('http://localhost:8123/index.html');
console.log(await p.evaluate(async()=>{const s=document.getElementById('stage');document.body.append(s);document.querySelectorAll('header,main').forEach(e=>e.style.display='none');await document.fonts.ready;await Promise.all([600,700,800].map(w=>document.fonts.load(w+' 20px Pop')));s.style.transform='none';
const Z=[72,96,648,1067],bad={},seen={};for(let i=0;i<COMP.total*30;i+=2){const t=i/30;COMP.seek(t);const o=s.getBoundingClientRect();
for(const e of[...s.querySelectorAll('.x'),s.querySelector('#sub>div'),s.querySelector('#poster')].filter(Boolean)){if(e.id=='poster'&&+getComputedStyle(e.parentNode).opacity<.5)continue;if(e.closest('#sub')&&e.closest('#sub').style.visibility)continue;if(+getComputedStyle(e).opacity<.5||!(e.textContent.trim()||e.id))continue;
const q=e.getBoundingClientRect(),n=e.id||(e.textContent.slice(0,24)),x=[q.left,q.top-o.top,q.right,q.bottom-o.top];const over=Math.max(Z[0]-x[0],Z[1]-x[1],x[2]-Z[2],x[3]-Z[3]);const inner=e.scrollWidth-e.clientWidth;seen[n]=1;if(over>1||inner>1){const k=bad[n]||(bad[n]={max:0,n:0});k.n++;if(over>k.max){k.max=+over.toFixed(0);k.t=+t.toFixed(2);k.x=x.map(Math.round)}k.inner=inner}}}
return JSON.stringify({diperiksa:Object.keys(seen).length,bad},null,1)}));await b.close()})()
