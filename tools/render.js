const{chromium}=require('playwright');const[a,b]=process.argv.slice(2).map(Number);
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:720,height:1280},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/cut.mp4',r=>r.abort());await p.goto('http://localhost:8123/index.html');
await p.evaluate(async()=>{const s=document.getElementById('stage');document.body.append(s);document.querySelectorAll('header,main').forEach(e=>e.style.display='none');document.body.style.background='#000';
 await Promise.all([600,700,800].map(w=>document.fonts.load(w+' 20px Pop')));await document.querySelector('#poster img')?.decode()});await p.waitForTimeout(400);
for(let i=a;i<b;i++){await p.evaluate(async i=>{const im=new Image;im.src='fr/'+String(i).padStart(5,'0')+'.jpg';await im.decode();document.getElementById('stage').style.transform='none';const t=i/30+.001;COMP.frame(im,t);COMP.seek(t)},i);
 await p.screenshot({path:`out/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:96})}
await br.close();console.log('done',a,b)})()
