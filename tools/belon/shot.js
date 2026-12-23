// node shot.js <folder preview> <keluar.png> <saat...> ; gambar komposisi pada saat dipilih
const{chromium}=require('playwright'),fs=require('fs'),{execSync}=require('child_process');
(async()=>{const[dir,out,...ts]=process.argv.slice(2),tmp=fs.mkdtempSync(require('os').tmpdir()+'/s'),b=await chromium.launch(),p=await b.newPage({viewport:{width:720,height:1280}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.route('**/cut.mp4',r=>r.abort());await p.goto('http://localhost:8123/index.html');
await p.evaluate(async()=>{const s=document.getElementById('stage');document.body.append(s);document.querySelectorAll('header,main').forEach(e=>e.style.display='none');await Promise.all(['600','700','800','italic 600'].map(w=>document.fonts.load(w+' 20px Pop')))});
let i=0;for(const t of ts){execSync(`ffmpeg -v error -y -ss ${Math.max(0,t-.01)} -i ${dir}/cut.mp4 -frames:v 1 -q:v 2 ${tmp}/t.jpg`);const d=fs.readFileSync(tmp+'/t.jpg').toString('base64');
await p.evaluate(async([d,t])=>{const im=new Image;im.src='data:image/jpeg;base64,'+d;await im.decode();document.getElementById('stage').style.transform='none';COMP.frame(im,t);COMP.seek(t)},[d,+t]);
await p.screenshot({path:`${tmp}/o${String(i++).padStart(2,'0')}.png`})}
await b.close();execSync(`ffmpeg -v error -y -i ${tmp}/o%02d.png -vf "scale=360:-1,tile=6x${Math.ceil(ts.length/6)}:padding=6" -frames:v 1 ${out}`)})()
