# Voice over + kesan bunyi. Bunyi belon pecah ialah bunyi asal klip 9432.
import sys,re,numpy as np,subprocess,wave
from tl import T,TOT,M,POP
SR=48000
lib=open(sys.argv[1]).read();exec(lib[lib.index("rng="):lib.index("E=[]")])   # guna semula bunyi dari tools/audio.py
rd=lambda p:np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32)
v=np.zeros(int(TOT*SR)+10);x=rd("vo_fast.wav");o=int(M["lead"]*SR);n=min(len(x),len(v)-o);v[o:o+n]=x[:n]
S=np.zeros(len(v)+SR*3)
def add(t,x,pre=0): k=max(0,int((t-pre)*SR));S[k:k+len(x)]+=x
W=lambda s,g=.24:add(T(s),whoosh(.45,g),.2)
squeak=lambda d=.3,g=.12:norm(np.sin(2*np.pi*np.cumsum(620+260*np.sin(t(d)*38)+500*t(d))/SR)*np.sin(np.pi*t(d)/d)**1.5,g)
add(0,boom(.35));add(0,riser(T(.56),.16));W(.56,.3)
for s in(.58,1.44,1.86,2.42,2.66): add(T(s),tick(.12,1500))
add(T(2.66),ding(.16));W(4.09);add(T(5.28),pop())
W(7.02);add(T(7.04),pop());add(T(7.6),pop(.3,760));add(T(8.02),pop(.33,900));add(T(8.1),sparkle(.13))
W(8.96)
for i in range(16): add(T(9.72)+(T(10.68)-T(9.72))*i/16,tick(.10,1200+50*i))
add(T(10.68),cash());W(11.9,.16);add(T(12.4),check())
add(T(13.75),whoosh(.6,.3),.1);add(T(14.42),pop(.3,500));
for i in range(7): add(T(15.7)+i*.13,tick(.09,1400+90*i))
add(T(16.75),pop());add(T(16.75),ding(.12))
W(18.1);add(T(18.4),pop());add(T(20.85),whoosh(.35,.2),.1);add(T(21.24),pop(.3,820))
W(23.88,.18)
for i in range(9): add(T(24.8)+i*.14,tick(.10,1700 if i%2 else 1300))
add(T(26.2),check(.18));W(27.1);add(T(27.2),pop())
add(T(30.68),ding(.12,880));
for i,s in enumerate((32.08,33.08,33.98)): add(T(s),boom(.38));add(T(s),tick(.14,1000+300*i))
add(T(33.98),riser(T(34.84)-T(33.98),.2))
r=rd("src/9432.wav");a=int((POP-.03)*SR);p=r[a:a+int(.26*SR)].copy();p*=np.linspace(1,0,len(p))**1.2   # selepas 0.3s ada suara dia menjerit, jangan masukkan
add(T(34.84),norm(p,.5),.05);add(T(34.84),boom(.28))
add(T(35.9),whoosh(.35,.18),.1);add(T(35.9)+(POP-3.36)/.25,norm(p,.16))
W(39.26);add(T(40.66),pop());W(40.3,.2);add(T(42.0),whoosh(.7,.16));add(T(42.6),sparkle(.12))
W(44.09,.18);d=0;k=0
while T(44.5)+d<T(46.5): add(T(44.5)+d,tick(.11,1500));d+=.05+.012*k;k+=1
add(T(46.54),tada());add(T(46.54),boom(.4));add(T(47.44),pop())
W(49.11,.16);add(T(51.3),whoosh(.25,.16),.05);add(T(53.46),ding(.16,1047));W(55.72,.18)
for i,s in enumerate((56.1,56.42,56.82,57.36)): add(T(s),pop(.24,560+90*i))
add(T(59.28),sparkle(.1));W(60.33)
for i in range(5): add(T(61.36)+i*(T(62.5)-T(61.36))/4,tick(.13,1200+120*i))
W(64.8,.2);add(T(65.62),pop());add(T(65.62),ding(.13))
W(73.37);add(T(73.82),check(.2));W(74.36,.16);add(T(74.36)+(POP-3.3),norm(p,.3));add(T(74.94),check(.2));W(75.5,.16)
add(T(76.3),whoosh(.6,.3),.15);add(T(76.4),tada(.2));add(T(76.9),pop(.24));add(M["speechEnd"]+.15,pop(.2,760))
# kesan bunyi lebih perlahan, dan tunduk lagi semasa suara bercakap
ev=np.convolve(np.abs(v[::48]),np.hanning(160)/80,"same");ev=np.interp(np.arange(len(v))/48,np.arange(len(ev)),ev)
duck=1-.55*np.clip(ev/.06,0,1);m=v+S[:len(v)]*.5*duck;print("puncak",abs(m).max(),"tempoh",TOT)
subprocess.run(f"ffmpeg -v error -y -f f32le -ar {SR} -ac 1 -i - -af alimiter=limit=0.89:level=false,afade=t=out:st={TOT-.35:.2f}:d=0.35 -ac 2 mix.wav".split(),input=m.astype(np.float32).tobytes())
