// Guna: node tools/render_akaun.js <mula> <tamat> <folder bingkai hd> <folder keluar>
const{chromium}=require('playwright'),fs=require('fs');const[a,b]=process.argv.slice(2).map(Number),[IN,OUT]=process.argv.slice(4);
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:720,height:1280},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{window.HD=1.5});await p.route('**/cut.mp4',r=>r.abort());await p.route('**/hd/*',r=>r.fulfill({path:IN+'/'+r.request().url().split('/').pop(),contentType:'image/jpeg'}));
await p.goto('http://localhost:8123/preview-akaun-baru/index.html');
await p.evaluate(async()=>{const s=document.getElementById('stage');document.body.append(s);document.querySelectorAll('header,main').forEach(e=>e.style.display='none');document.body.style.background='#000';await Promise.all([600,700,800,900].map(w=>document.fonts.load(w+' 20px Pop')))});await p.waitForTimeout(300);
for(let i=a;i<b;i++){const n=String(i).padStart(5,'0');await p.evaluate(async([i,n])=>{const im=new Image;im.src='/hd/'+n+'.jpg';await im.decode();document.getElementById('stage').style.transform='none';const t=i/30+.001;COMP.seek(t);COMP.frame(im,t)},[i,n]);await p.screenshot({path:`${OUT}/${n}.jpg`,type:'jpeg',quality:96})}
await br.close();console.log('siap',a,b)})()
