import re,numpy as np,subprocess
src=open(""+__import__("os").path.dirname(__import__("os").path.abspath(__file__))+"/audio.py").read()
SR=48000;TOT=432/30
exec("def wr"+src.split("def wr")[1].split('wr("v0.wav",v)')[0]);exec("rng="+src.split("\nrng=")[1].split("\nE=[]")[0])
sh=lambda c:np.frombuffer(subprocess.run(c.split(),capture_output=True).stdout,np.float32).copy()
n=int(TOT*SR);v=np.zeros(n,np.float32)
def put(d,x,at,g=1):
    k=max(0,int(at*SR));x=x[:len(d)-k];d[k:k+len(x)]+=x*g
for f,a,b,at in(("a",2.45,7.05,0),("b",1.65,5.18,236/30)):
    x=sh(f"ffmpeg -v error -ss {a} -t {b-a} -i {f}.mov -ac 1 -ar 48000 -f f32le -");m=960;x[:m]*=np.linspace(0,1,m);x[-4800:]*=np.linspace(1,0,4800);put(v,x,at)
wr("v0.wav",v)
subprocess.run(["ffmpeg","-v","error","-y","-i","v0.wav","-af","highpass=f=85,afftdn=nr=10:nf=-45,equalizer=f=3200:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2,loudnorm=I=-15:TP=-2:LRA=7","-ar","48000","v1.wav"])
v=sh("ffmpeg -v error -i v1.wav -f f32le -")[:n];v=np.pad(v,(0,n-len(v)))
hz=lambda m:440*2**((m-69)/12)
def piano(m,d=2.6,g=.2):
    x=t(d);f=hz(m);return g*sum(a*np.exp(-x*(1.1+.7*h))*np.sin(2*np.pi*f*h*(1+.0004*h*h)*x) for h,a in enumerate((1,.5,.26,.14,.07,.04),1))*np.minimum(x*250,1)*np.minimum((d-x)*8,1)
def strings(m,d,g=.05):
    x=t(d);f=hz(m);vb=.005*np.sin(2*np.pi*5.4*x)*np.minimum(x,1);y=0
    for de in(-.004,0,.0045):
        ph=2*np.pi*np.cumsum(f*(1+de+vb))/SR;y=y+sum(np.sin(h*ph)/h**1.5 for h in range(1,8))
    return g*y/3*np.minimum(x/.45,1)*np.minimum((d-x)/.5,1)
M=np.zeros(n)
# sedih: Am - F - C - E, berhenti pada "kena..."
b=.31
for i,ch in enumerate(((45,57,60,64,69),(41,57,60,65,69),(48,55,60,64,67),(40,56,59,64,68))):
    s=i*b*4-.0
    if s>4.3: break
    put(M,piano(ch[0],2,.24),s)
    for j,q in enumerate(ch[1:]): put(M,piano(q,1.9,.15),s+j*b)
    for q in ch[1:3]: put(M,strings(q,b*4+.45,.035),s)
M[int(4.40*SR):]=0;M[int(4.2*SR):int(4.4*SR)]*=np.linspace(1,0,len(M[int(4.2*SR):int(4.4*SR)]))
# selepas BANNED: biola sayu
for m,s,d in((76,4.95,.95),(74,5.75,.75),(72,6.35,.8),(71,7.0,.95)): put(M,strings(m,d+.2,.13),s)
for ch,s in(((45,57,60,64),4.9),((41,57,60,65),6.27),((40,56,59,64),7.05)):
    for q in ch: put(M,piano(q,2.4,.13),s)
M[int(7.87*SR):]=0;k=int(.12*SR);M[int(7.87*SR)-k:int(7.87*SR)]*=np.linspace(1,0,k)
rn=norm(bp(rng.normal(size=int(7.87*SR)),900,7000),1)*.09;x=np.arange(len(rn))/SR;rn*=np.minimum(x*3,1)*np.minimum((7.87-x)*5,1);put(M,rn,0)
# harapan: C - G - Am - F, rentak ringan
B0=236/30;q=.27
for i,ch in enumerate(((48,64,67,72),(43,62,67,71),(45,64,69,72),(41,65,69,72),(48,64,67,72),(43,62,67,71))):
    s=B0+i*q*4
    if s>13.3: break
    put(M,piano(ch[0],1.1,.24),s)
    for j,o in enumerate((1,2,3,2)): put(M,piano(ch[o]+(12 if j==2 else 0),.8,.15),s+j*q)
    for m in ch[1:]: put(M,strings(m,q*4+.3,.022),s)
    for j in(0,2): put(M,norm(np.sin(2*np.pi*(50*t(.18)+3*(1-np.exp(-t(.18)*40))))*np.exp(-t(.18)*18),.2),s+j*q)
    for j in(1,3): put(M,norm(bp(rng.normal(size=int(.07*SR)),3000,9000)*np.exp(-t(.07)*60),.06),s+j*q)
kf=int(.5*SR);M[-kf:]*=np.linspace(1,0,kf)
env=np.convolve(np.abs(v),np.ones(4800)/4800,"same");duck=1-.62*np.clip(env/.06,0,1);duck=np.convolve(duck,np.ones(7200)/7200,"same");M*=duck*.95
s=np.zeros(n)
def thunder(): x=t(2.2);return norm(bp(rng.normal(size=len(x)),35,260)*np.exp(-x*1.9)*(1+.5*np.sin(2*np.pi*3*x)),.38)
O0=343/30
for x,a in((pop(.2),.06),(pop(.25,800),.45),(whoosh(.4,.14),2.3),(whoosh(.9,.2),3.7),(boom(.75),4.72),(thunder(),4.76),(whoosh(.4,.18),6.12),(boom(.28),6.27),(pop(.26,380),6.74),(whoosh(.55,.34),B0-.24),(sparkle(.16),B0+.05),(pop(.25),B0+.1),(pop(.28,800),B0+.36),(whoosh(.35,.14),9.7),(pop(.24,700),9.94),(ding(.16),10.36),(whoosh(.4,.2),O0-.12),(tada(.18),O0+.1),(tick(.35,1500),O0+1.33),(check(.3),O0+1.42),(sparkle(.14),O0+1.5)): put(s,x,a)
mix=v+M+s*.75;pk=np.abs(mix).max()
rms=lambda x,a,b:round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9),1)
print("peak",round(pk,2),"suara/muzik+sfx dB",[(rms(v,a,b),rms(M+s*.75,a,b)) for a,b in((0.1,2),(2.2,3.6),(3.7,4.3),(4.75,6.2),(6.3,7.8),(8,11.3),(11.5,14))])
wr("mix0.wav",mix)
subprocess.run("ffmpeg -v error -y -i mix0.wav -af alimiter=limit=0.84:level=false -ar 48000 mix.wav".split())
