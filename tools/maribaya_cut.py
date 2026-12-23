# Potongan + audio video Maribaya. Guna: python maribaya_cut.py <folder rakaman> <folder kerja>
import sys,glob,json,os,subprocess as sp,numpy as np
from concurrent.futures import ThreadPoolExecutor
U,W=sys.argv[1:3];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../preview-maribaya")
src={k:glob.glob(f"{U}/**/*{n}.mp4",recursive=True)[0] for k,n in dict(A="IMG_9992",B="IMG_9993",C="IMG_7606").items()}
FULL="scale=720:1280"
# jalur mendatar atas latar kabur; tulisan duduk di atas/bawah jalur
def band(w,x,h): return f"crop={w}:720:'{x}':0,split[a][b];[a]crop=405:720,scale=90:160,gblur=6,eq=brightness=-.16,scale=720:1280:flags=bicubic[bg];[b]scale=720:{h}:flags=lanczos[fg];[bg][fg]overlay=0:(620-{h}/2)"
# nama, fail, mula, tamat, laju, penapis, beku(s), gain audio
S=[("open","B",30.0,31.7,1,FULL,1.3,1),
("prep","A",3.0,7.3,1.3,FULL,0,.8),
("count","A",12.4,14.6,1,FULL,0,.8),
("close","A",14.9,15.35,.5,FULL,1.1,.7),
("launch","A",17.6,23.4,1.15,FULL,0,1),
("race","C",33.6,38.0,1,band(1080,"170",480),0,1.6),
("where","C",44.2,47.6,1,band(720,"200",720),0,1.6),
("arrive","C",75.2,80.6,1,band(720,"200*clip((t-3.1)/.8,0,1)",720),0,1.8),
("buffer","C",81.0,83.8,1,band(1080,"60",480),0,1.6),
("land","B",21.6,24.4,.9,FULL,0,1),
("report","B",27.5,29.9,.75,FULL,0,1),
("end","C",56.7,58.5,.45,band(1080,"170",480),0,1)]
segs=[];o=0
for n,f,a,b,s,v,z,g in S: k=round(((b-a)/s+z)*30);segs.append((n,o,k));o+=k
TOT=o/30;SR=48000
def cut(i):
    n,f,a,b,s,v,z,g=S[i];k=segs[i][2]
    fr=f",tpad=stop_mode=clone:stop_duration={z+1}"
    sp.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",str(b-a),"-i",src[f],"-filter_complex",f"[0:v:0]setpts=PTS-STARTPTS,{v},setsar=1,setpts=PTS/{s},fps=30{fr}[o]","-map","[o]","-frames:v",str(k),"-an","-threads","2","-c:v","libx264","-preset","veryfast","-crf","15","-pix_fmt","yuv420p",f"{W}/s{i:02}.mp4"],check=True)
if "--audio" not in sys.argv:
    with ThreadPoolExecutor(2) as p: list(p.map(cut,range(len(S))))
at={n:x/30 for n,x,_ in segs}
# ---- suara asal ----
v=np.zeros(int(TOT*SR)+SR,np.float32)
for (n,x,k),(_,f,a,b,s,_v,z,g) in zip(segs,S):
    c=np.frombuffer(sp.run(["ffmpeg","-v","error","-ss",str(a),"-t",str(b-a),"-i",src[f],"-map","0:a:0","-af",f"highpass=f=110,atempo={max(s,.5)}","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()*g
    c=c[:int(((b-a)/s)*SR)];e=600;c[:e]*=np.linspace(0,1,e);c[-e:]*=np.linspace(1,0,e);q=int(x*SR/30);v[q:q+len(c)]+=c
rng=np.random.default_rng(3);t=lambda d:np.arange(int(d*SR))/SR
norm=lambda x,g:x/np.abs(x).max()*g
def bp(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F*np.exp(-((np.log(f+1)-np.log((lo*hi)**.5))/np.log(hi/lo)*2)**2),len(x))
def tone(fq,d,g,dec=0,h=(1,.3,.12)):
    x=t(d);f=fq(x) if callable(fq) else np.full(len(x),float(fq));p=2*np.pi*np.cumsum(f)/SR
    return norm(sum(a*np.sin(p*(i+1)) for i,a in enumerate(h))*np.exp(-x*dec)*np.minimum(1,np.minimum(x,d-x)*120),g)
pop=lambda:tone(lambda x:500+500*np.minimum(1,x*9),.12,.28,25)
beep=lambda f,d=.2:tone(f,d,.22,3)
boing=lambda:tone(lambda x:170+260*x+60*np.sin(2*np.pi*9*x*(1+x)),.7,.34,4)
slide=lambda up,d=.8:tone((lambda x:500+900*x/d) if up else (lambda x:1400-1000*x/d+18*np.sin(40*x)),d,.17,.5,(1,.05))
trom=lambda:np.concatenate([tone(f,d,.26,0,(1,.7,.5,.35,.2)) for f,d in((311,.3),(294,.3),(277,.3))]+[tone(lambda x:262+7*np.sin(2*np.pi*6*x)-14*x,.95,.26,1.2,(1,.7,.5,.35,.2))])
def scratch():
    x=t(.42);n=rng.normal(size=len(x));return norm(bp(n,500,4500)*np.abs(np.sin(2*np.pi*(9*x-9*x**2)))+.5*np.sin(2*np.pi*(900*x-900*x**2)),.42)*np.minimum(1,(.42-x)*20)
def boom(): x=t(.6);return norm(np.sin(2*np.pi*(48*x+60*(1-np.exp(-x*22))/22))*np.exp(-x*7),.5)
def whoosh():
    x=t(.5)/.5;n=rng.normal(size=len(x));return norm(sum(bp(n,l,l*2.2)*np.exp(-((x-c)/.16)**2) for l,c in((300,.3),(700,.42),(1500,.55),(3200,.66)))*np.sin(np.pi*x),.28)
def ding(f=1318): return tone(f,.9,.2,5,(1,.4,.2))
def tada(): 
    y=np.zeros(int(1.5*SR))
    for d,fs in((0,(523,659,784)),(.14,(523,659,784,1047))):
        for f in fs: a=tone(f,1.2,1,2.5);y[int(d*SR):][:len(a)]+=a
    return norm(y,.28)
A=at;sf=[(A["open"]+1.62,scratch()),(A["open"]+1.7,boom()),(A["prep"]-.2,whoosh()),(A["prep"]+.9,pop()),(A["prep"]+1.7,pop()),
(A["count"]+.05,beep(660)),(A["count"]+.75,beep(660)),(A["count"]+1.45,beep(660)),(A["close"]+.25,pop()),(A["close"]+.9,boing()),
(A["launch"]+.05,beep(1320,.5)),(A["launch"]+.1,whoosh()),(A["launch"]+2.4,slide(False,1.1)),(A["race"]-.2,whoosh()),(A["race"]+.3,ding()),(A["race"]+2.2,pop()),
(A["where"]-.2,whoosh()),(A["where"]+1.0,slide(True,.5)),(A["where"]+1.5,ding(1568)),(A["arrive"]+.35,tada()),(A["arrive"]+3.1,scratch()),(A["arrive"]+3.5,slide(False,1)),
(A["buffer"]+.1,trom()),(A["land"]-.2,whoosh()),(A["land"]+.3,tada()),(A["land"]+.95,pop()),(A["land"]+2.05,pop()),
(A["report"]+.35,ding(1047)),(A["report"]+1.0,ding(1318)),(A["report"]+1.75,boing()),(A["end"]-.2,whoosh()),(A["end"]+.3,tada()),(A["end"]+1.1,pop())]
s=np.zeros(len(v)+3*SR)
for a,x in sf: k=int(max(0,a)*SR);s[k:k+len(x)]+=x
s=s[:len(v)]
# ---- muzik pizzicato ringkas (ciptaan sendiri, bebas hak cipta) ----
def pz(m,g):
    f=440*2**((m-69)/12);return tone(f,.34,g,13,(1,.5,.3,.15))
m=np.zeros(len(v));B=.25*60/63
bass=[48,55,48,55,45,52,45,52,53,60,53,60,55,62,55,59];mel=[76,0,79,76,72,0,74,76,77,0,81,77,79,78,77,74]
def play(a,b):
    n=0
    while a+n*B*1<b-.1:
        q=int((a+n*B)*SR);i=n%32
        for note,g in ((bass[i//2] if n%2==0 else 0,.16),(mel[i//2] if n%2==0 else 0,.10),(bass[i//2]+12 if n%4==2 else 0,.07),(bass[i//2]+16 if n%4==2 and bass[i//2] in(48,53,55) else 0,.06)):
            if note: y=pz(note,g);y=y[:len(m)-q];m[q:q+len(y)]+=y
        n+=1
for a,b in((A["prep"],A["count"]),(A["launch"],A["arrive"]+3.1),(A["land"],TOT-.3)): play(a,b)
env=np.convolve(np.abs(v),np.ones(4800)/4800,"same");m*=1/(1+4*env)
wr=lambda p,x,af:sp.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af",af,"-ar",str(SR),p],input=x.astype(np.float32).tobytes(),check=True)
wr(f"{W}/v1.wav",v,"afftdn=nr=8,acompressor=threshold=-22dB:ratio=3:makeup=2,loudnorm=I=-18:TP=-3")
v=np.frombuffer(sp.run(["ffmpeg","-v","error","-i",f"{W}/v1.wav","-f","f32le","-"],capture_output=True).stdout,np.float32)
N=int(TOT*SR);wr(f"{W}/mix.wav",v[:N]+.85*s[:N]+1.1*m[:N],f"loudnorm=I=-14:TP=-1.5,afade=t=out:st={TOT-.5}:d=0.5")
open(f"{W}/l.txt","w").write("".join(f"file 's{i:02}.mp4'\n" for i in range(len(S))))
sp.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",f"{W}/l.txt","-i",f"{W}/mix.wav","-c:v","libx264","-preset","veryfast","-crf","24","-maxrate","2600k","-bufsize","5M","-pix_fmt","yuv420p","-g","15","-movflags","+faststart","-c:a","aac","-b:a","160k",f"{OUT}/cut.mp4"],check=True)
open(f"{OUT}/data.js","w").write("window.DATA="+json.dumps(dict(at=at,total=TOT))+";\n");print(at,TOT)
