// node render.js <folder fr> <folder out> <mula> <tamat> ; lukis setiap frame komposisi pada 1080x1920 (pelayan preview di 8123)
const{chromium}=require('playwright'),fs=require('fs');const[F,O,a,b]=process.argv.slice(2),n5=i=>String(i).padStart(5,'0');
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:720,height:1280},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/cut.mp4',r=>r.abort());await p.route('**/fr/*',r=>r.fulfill({body:fs.readFileSync(F+'/'+r.request().url().split('/').pop()),contentType:'image/jpeg'}));
await p.goto('http://localhost:8123/index.html');
await p.evaluate(async()=>{const s=document.getElementById('stage');document.body.append(s);document.querySelectorAll('header,main').forEach(e=>e.style.display='none');document.body.style.background='#000';
 await Promise.all(['600','700','800','italic 600'].map(w=>document.fonts.load(w+' 20px Pop')));await Promise.all([...s.querySelectorAll('img')].map(i=>i.decode()))});await p.waitForTimeout(300);
for(let i=+a;i<+b;i++){await p.evaluate(async i=>{const im=new Image;im.src='/fr/'+String(i+1).padStart(5,'0')+'.jpg';await im.decode();document.getElementById('stage').style.transform='none';const t=i/30+.001;COMP.frame(im,t);COMP.seek(t)},i);
 await p.screenshot({path:`${O}/${n5(i+1)}.jpg`,type:'jpeg',quality:97})}
await br.close();console.log('siap',a,b)})()
