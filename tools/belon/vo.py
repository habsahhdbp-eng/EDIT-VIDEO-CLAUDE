# Pendekkan jeda voice over, naikkan tempo sedikit, dan sediakan peta masa T(saat asal) -> saat video
import subprocess,re,json,sys
import numpy as np
SR=48000;LEAD=.32;K=float(sys.argv[2]) if len(sys.argv)>2 else 1.16
src=sys.argv[1]
CUT=[(68.66,73.32)]  # ayat 'Mana tahu, belon yang korang pilih...' dibuang supaya bawah 1 minit
G=.075;OV={13.6:.40,17.6:.16,26.7:.16,30.1:.16,34.39:.24,43.87:.16,46.4:.34,48.8:.2,52.4:.2,55.5:.16,60.1:.2,68.5:.14,73.1:.16}
raw=np.frombuffer(subprocess.run(f"ffmpeg -v error -i {src} -ac 1 -ar {SR} -f f32le -".split(),capture_output=True).stdout,np.float32)
log=subprocess.run(["ffmpeg","-i",src,"-af","silencedetect=n=-35dB:d=0.16","-f","null","-"],capture_output=True,text=True).stderr
S=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",log)];E=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",log)]
D=len(raw)/SR;keep=[];p=0
for a,b in zip(S,E+[D]):
    a+=.03;b-=.05                       # jangan potong hujung konsonan
    if b>=D-.2: D=min(D,a+.25);break
    g=next((v for k,v in OV.items() if abs(k-a)<.2),G)*K
    if b-a<=g: continue
    keep.append((p,a+g*.4));p=b-g*.6
keep.append((p,D))
k2=[]
for a,b in keep:
    for c,d in CUT:
        if a<c<b or a<d<b or c<=a<d:
            if a<c: k2.append((a,min(b,c)))
            if b>d: k2.append((max(a,d),b))
            break
    else: k2.append((a,b))
keep=k2
out=[];pts=[];o=0;f=480
for a,b in keep:
    c=raw[int(a*SR):int(b*SR)].copy();c[:f]*=np.linspace(0,1,f);c[-f:]*=np.linspace(1,0,f)
    pts.append((round(a,3),round(b,3),round(LEAD+o/SR/K,4)));o+=len(c);out.append(c)
x=np.concatenate(out)
# Laju tanpa merosakkan suara: 3% melalui kelajuan main (nada naik separuh semiton, tidak ketara), selebihnya WSOLA (atempo).
# Rubberband dan loudnorm dinamik dielak kerana suara jadi "double" dan berombak. Kuatkan dengan gain tetap sahaja.
V=1.03
def run(x,af,sr=SR): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(sr),"-ac","1","-i","-","-af",af,"-ar",str(SR),"-ac","1","-f","f32le","-"],input=np.asarray(x,np.float32).tobytes(),capture_output=True).stdout,np.float32)
y=run(x,f"aresample={SR}:resampler=swr:filter_size=64,atempo={K/V:.6f}",int(SR*V))
y=run(y,"highpass=f=75,acompressor=threshold=-22dB:ratio=1.8:knee=6:attack=12:release=180")
lu=lambda z:float(re.findall(r"I:\s+(-?[\d.]+) LUFS",subprocess.run(["ffmpeg","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","ebur128","-f","null","-"],input=z.astype(np.float32).tobytes(),capture_output=True).stderr.decode())[-1])
g=10**((-15.5-lu(y))/20);y=run(y*g,"alimiter=limit=0.8:attack=6:release=90:level=false")
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-c:a","pcm_f32le","vo_fast.wav"],input=y.tobytes())
print("gain dB",round(20*np.log10(g),1),"tempoh sebenar",len(y)/SR,"jangkaan",o/SR/K)
json.dump(dict(k=K,lead=LEAD,pts=pts,speechEnd=round(LEAD+o/SR/K,3)),open("map.json","w"))
print(len(keep),"potongan; suara tamat",LEAD+o/SR/K,"asal",len(raw)/SR)
