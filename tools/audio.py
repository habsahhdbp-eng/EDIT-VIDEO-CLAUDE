import numpy as np,subprocess,json,wave
from segs import R,OUTRO
SR=48000
off={};o=0
for n,a,b in R: off[n]=o;o+=b-a
TOT=(o+OUTRO)/30
def T(s):
    for n,a,b in R:
        if a/30-.02<=s<=b/30+.02: return (off[n]+s*30-a)/30
    raise Exception(s)
raw=np.frombuffer(subprocess.run("ffmpeg -v error -i src.mp4 -ac 1 -ar 48000 -f f32le -".split(),capture_output=True).stdout,np.float32)
v=np.zeros(int(TOT*SR)+10,np.float32)
for n,a,b in R:
    c=raw[a*1600:b*1600].copy();f=480;c[:f]*=np.linspace(0,1,f);c[-f:]*=np.linspace(1,0,f);v[off[n]*1600:][:len(c)]=c
def wr(p,x):
    subprocess.run(f"ffmpeg -v error -y -f f32le -ar 48000 -ac {1 if x.ndim==1 else 2} -i - {p}".split(),input=x.astype(np.float32).tobytes())
wr("v0.wav",v)
subprocess.run(["ffmpeg","-v","error","-y","-i","v0.wav","-af","highpass=f=85,afftdn=nr=8:nf=-45,equalizer=f=3200:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,loudnorm=I=-15:TP=-2:LRA=7","-ar","48000","v1.wav"])
v=np.frombuffer(subprocess.run("ffmpeg -v error -i v1.wav -f f32le -".split(),capture_output=True).stdout,np.float32)
rng=np.random.default_rng(3)
t=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F*np.exp(-((np.log(f+1)-np.log((lo*hi)**.5))/np.log(hi/lo)*2)**2),len(x))
def norm(x,g):return x/np.abs(x).max()*g
def whoosh(d=.5,g=.3):
    n=rng.normal(size=int(d*SR));x=t(d)/d;y=sum(bp(n,l,l*2.2)*np.exp(-((x-c)/.16)**2) for l,c in((300,.3),(700,.42),(1500,.55),(3200,.66)));return norm(y*np.sin(np.pi*x)**.7,g)
def pop(g=.33,f=620): x=t(.13);return norm(np.sin(2*np.pi*(f*x+ (f*.9)*(1-np.exp(-x*28))/28))*np.exp(-x*34),g)
def ding(g=.22,f=1318,d=1.1): x=t(d);return norm(sum(a*np.sin(2*np.pi*f*m*x)*np.exp(-x*k) for m,a,k in((1,1,4.5),(2.01,.4,7),(3.02,.2,11),(5.4,.08,18)))*np.minimum(x*400,1),g)
def check(g=.24): y=np.zeros(int(.7*SR));a=ding(1,1047,.4);b=ding(1,1568,.6);y[:len(a)]+=a*.7;y[int(.075*SR):][:len(b)]+=b;return norm(y,g)
def tick(g=.14,f=1900): x=t(.03);return norm(np.sin(2*np.pi*f*x)*np.exp(-x*170)+.3*rng.normal(size=len(x))*np.exp(-x*400),g)
def boom(g=.5): x=t(.6);return norm(np.sin(2*np.pi*(48*x+60*(1-np.exp(-x*22))/22))*np.exp(-x*7)+.25*bp(rng.normal(size=len(x)),200,2500)*np.exp(-x*28),g)
def riser(d=.8,g=.2): x=t(d);return norm((bp(rng.normal(size=len(x)),900,5000)*.6+.5*np.sin(2*np.pi*(250*x+450*x**2/d)))*(x/d)**2,g)
def sparkle(g=.15):
    y=np.zeros(int(1.1*SR))
    for i,f in enumerate((2093,2637,3136,3951,4186,5274)): a=ding(1,f,.5);k=int((i*.055)*SR);y[k:k+len(a)]+=a
    return norm(y,g)
def cash(g=.25):
    y=np.zeros(int(.9*SR));a=ding(1,2489,.7);b=ding(1,3322,.7);n=norm(bp(rng.normal(size=int(.06*SR)),2000,8000),.6)*np.linspace(1,0,int(.06*SR));y[:len(n)]+=n;y[int(.07*SR):][:len(a)]+=a*.8;y[int(.15*SR):][:len(b)]+=b;return norm(y,g)
def tada(g=.26):
    y=np.zeros(int(1.6*SR))
    for d,fs in((0,(523,659,784)),(.14,(523,659,784,1047))):
        for f in fs: a=ding(1,f,1.3);y[int(d*SR):][:len(a)]+=a
    return norm(y,g)
E=[]
def add(s,name,x,lbl,src=True,pre=0): E.append(((T(s) if src else s)-pre,name,x,lbl))
add(.70,"boom",boom(),"HARI KE-2");add(.70,"whoosh",whoosh(.5,.22),"")
add(2.06,"pop",pop(),"");add(2.12,"ding",ding(),"Logo event")
add(4.58,"riser",riser(.8,.12),"");add(5.02,"sparkle",sparkle(),"Orbit");
W=lambda s,p=.22:add(s,"whoosh",whoosh(.5,.30),"Transisi",pre=p)
W(11.68)
for i in range(20): add(11.72+.8*(i/19)**.8,"tick",tick(.12,1200+60*i),"")
add(12.54,"ding",ding(),"Nombor 20");add(13.72,"pop",pop(),"");add(13.76,"sparkle",sparkle(.12),"Orbit hadiah")
add(15.18,"whoosh",whoosh(.4,.2),"");add(15.92,"boom",boom(.42),"Cop")
W(21.46);add(23.44,"pop",pop(),"Morning Coffee");add(24.8,"pop",pop(.3,800),"3 jenis")
for s in(26.75,27.96,29.45): add(s,"check",check(),"Checklist")
add(31.84,"whoosh",whoosh(.4,.16),"")
W(36.74);add(37.84,"boom",boom(.35),"PROMOSI")
for s in(38.6,40.0,41.05): add(s,"check",check(),"Checklist")
W(44.68);add(45.12,"sparkle",sparkle(.13),"");add(47.18,"pop",pop(),"");add(47.2,"ding",ding(),"Free gift")
W(51.76)
x=0;k=0
while x<1.9: add(51.85+x,"tick",tick(.13,1500),"");x+=.045+.012*k;k+=1
add(52.45,"cash",cash(),"RM350");add(55.02,"boom",boom(.4),"");add(55.06,"tada",tada(.2),"Spin & Win")
W(58.72);add(59.6,"cash",cash(),"RM350");add(60.98,"riser",riser(1.0,.14),"");add(61.98,"pop",pop(),"Mystery Gift");add(62.86,"tada",tada(),"Confetti");add(62.86,"boom",boom(.35),"")
W(66.52);add(67.36,"pop",pop(),"Datang ramai-ramai")
add(68.5,"whoosh",whoosh(.6,.32),"Poster masuk");add(68.95,"pop",pop(),"9.30");add(70.4,"pop",pop(.3,800),"7.00")
oe=o/30
add(oe-.1,"whoosh",whoosh(.6,.25),"",False);add(oe+.35,"sparkle",sparkle(),"Orbit poster",False);add(oe+.5,"tada",tada(.24),"Penutup",False)
s=np.zeros(len(v)+SR*3)
for a,_,x,_ in E: k=max(0,int(a*SR));s[k:k+len(x)]+=x
s=s[:len(v)]
mix=v+s*.8
pk=np.abs(mix).max();print("peak",pk,"dur",len(mix)/SR)
wr("mix0.wav",mix.astype(np.float32))
subprocess.run("ffmpeg -v error -y -i mix0.wav -af alimiter=limit=0.89:level=false,afade=t=out:st=%f:d=0.4 -ac 2 -ar 48000 mix.wav"%(TOT-.4),shell=True)
json.dump(dict(segs=R,off=off,total=TOT,speechEnd=oe,sfx=[[round(a,2),n,l] for a,n,_,l in E if l]),open("site/meta.json","w"))
print(off,TOT)
