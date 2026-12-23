const{chromium}=require('playwright'),fs=require('fs'),{execSync}=require('child_process');
(async()=>{const ts=process.argv.slice(3).map(Number),b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:1280}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('C',m.text()));
await p.goto('http://localhost:8123/index.html');await p.evaluate(()=>{const s=document.getElementById('stage');document.body.append(s);document.querySelectorAll('header,main').forEach(e=>e.style.display='none')});
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
let i=0;for(const t of ts){execSync(`ffmpeg -v error -y -ss ${Math.max(0,t-.01)} -i site/cut.mp4 -frames:v 1 -q:v 2 f/_t.jpg`);const d=fs.readFileSync('f/_t.jpg').toString('base64');
await p.evaluate(async([d,t])=>{const im=new Image;im.src='data:image/jpeg;base64,'+d;await im.decode();document.getElementById('stage').style.transform='none';COMP.frame(im,t);COMP.seek(t);await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))},[d,t]);
await p.screenshot({path:`f/o${String(i++).padStart(2,'0')}.png`})}
await b.close();execSync(`rm -f ${process.argv[2]}; ffmpeg -v error -y -i f/o%02d.png -vf "scale=400:-1,tile=6x${Math.ceil(ts.length/6)}" ${process.argv[2]}; rm f/o*.png`)})()
