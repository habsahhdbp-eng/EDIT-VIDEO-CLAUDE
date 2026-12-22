# Bina garis masa daripada suara ElevenLabs + muzik latar perlahan. Guna: python3 timeline.py <folder kerja>
import json,subprocess,sys,numpy as np,soundfile as sf,os
W=sys.argv[1]; P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','preview'); SR=44100
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',P+'/vo-elevenlabs.mp3','-af','loudnorm=I=-15:TP=-1.5','-ar',str(SR),'-ac','1',W+'/vo.wav'],check=True)
v,_=sf.read(W+'/vo.wav'); T=120.0; N=int(T*SR); v=np.pad(v,(0,max(0,N-len(v))))[:N]
# babak: id, mula, segmen [(watak, [(ayat, saat mula)...], saat tamat)]
C=[
('buka',0,[('charm',[('Ehh…',0),('Korang ingat saya ni coklat biasa-biasa je ke?',1.25),('Hehe… kalau nak tahu,',4.5),('dalam diri saya ada lapan sahabat yang cukup istimewa!',6.5),('Jom kenal dengan mereka!',10.3)],11.5)]),
('koko',11.8,[('koko',[('Hai! Saya Koko!',12),('Sayalah rahsia di sebalik rasa coklat yang pekat dan mewah ni.',13.8),('Haa… saya juga mengandungi antioksidan semula jadi tau!',17.85)],21.5)]),
('kambing',21.7,[('kambing',[('Meekk…',21.9),('Eh, hai! Saya Susu Kambing!',22.85),('Selain memberikan rasa yang lemak berkrim,',25.25),('saya juga merupakan sumber kalsium dan protein.',27.7),('Sedapnyaaa!',30.95)],32.3)]),
('sakura',32.45,[('sakura',[('Hi hi hi…',32.6),('Saya Sakura!',33.4),('Terkejut tak tengok saya dekat sini?',34.6),('Selain cantik dipandang,',36.6),('kehadiran saya menjadikan Charmello lebih istimewa!',38.4)],41.62)]),
('kurma',41.8,[('kurma',[('Eh, eh, eh!',41.95),('Jangan buang saya dulu!',42.7),('Saya Biji Kurma!',44.1),('Walaupun badan saya kecil,',45.7),('saya juga mengandungi serat dan antioksidan.',47.4),('Jangan pandang rendah dekat saya tau!',50)],51.95)]),
('camu',52.15,[('camu',[('Tadaaaa!',52.3),('Super Camu-Camu dah sampai!',53.1),('Saya berasal dari Amazon',54.7),('dan terkenal dengan kandungan vitamin C yang tinggi.',56.6),('Kecil-kecil cili padi, kan?',60.05)],62)]),
('acai',62.2,[('acai',[('Yo!',62.4),('Kenalkan, saya Acai Berry!',63),('Nampak tak warna ungu gelap saya ni?',65.35),('Haa… saya mengandungi antosianin,',67.4),('sejenis antioksidan semula jadi.',70.3),('Cool, kan?',72.5)],73.13)]),
('rhubarb',73.33,[('rhubarb',[('Uishhh… masamnya!',73.55),('Hahaha! Saya Rhubarb!',75.7),('Mesti ramai yang tak pernah kenal saya, kan?',78),('Batang saya berwarna merah',80.4),('dan mempunyai rasa masam yang tersendiri!',81.9)],84.2)]),
('manggis',84.4,[('manggis',[('Ehem, ehem…',84.5),('Beri laluan kepada Ratu Buah!',86.25),('Saya Manggis!',88.75),('Saya terkenal dengan sebatian semula jadi',90.05),('yang dipanggil xanthone.',92.35),('Cantik dan istimewa, kan?',93.95)],95.62)]),
('gabung',95.8,[('semua',[('Satu…',96),('dua…',96.85),('tigaaaa!',97.75),('Bila kami semua bergabung…',98.95),('jadilahhhh…',100.7),('CHARMELLOOO!',101.5)],103.27)]),
('tutup',103.45,[('charm',[('Haa… sekarang dah tahu kan rahsia saya?',103.67),('Lapan bahan istimewa dalam satu cawan penuh kenikmatan!',106.68),('Dah kenal saya…',110.75),('takkan tak nak rasa?',111.9)],113.45),('semua',[('Charmello Dark Chocolate…',113.92),('sekali hirup, terus jatuh cintaaa!',115.6)],118.3)])]
HIT=100.55
if 'pendek' in sys.argv: # versi 1 minit: kekalkan julat ini sahaja (saat dalam rakaman asal)
    KEEP=dict(buka=[(0,4.3),(6.45,10.2),(10.25,11.7)],koko=[(11.9,17.65)],kambing=[(21.8,25.05),(30.85,32.4)],sakura=[(32.5,36.4)],kurma=[(41.85,45.55)],camu=[(52.2,54.6)],acai=[(62.3,65.2),(72.4,73.35)],rhubarb=[(73.45,77.95)],manggis=[(84.4,89.95)],gabung=[(95.9,103.45)],tutup=[(110.65,113.7),(113.75,118.6)])
    hp=int(.01*SR); e=np.array([np.sqrt(np.mean(v[i*hp:(i+1)*hp]**2)) for i in range(N//hp)]); e=np.convolve(e,np.ones(5)/5,'same'); pk=np.percentile(e,95)
    def snap(x): a=max(0,int((x-.2)*100)); b=int((x+.2)*100); w=e[a:b]+pk*.02*np.abs(np.arange(a,b)-x*100)/20; return (a+int(np.argmin(w)))/100 # titik paling senyap
    out=[];n=0;C2=[]
    for id,s,sg in C:
        s0=n/SR; mp=[]
        for a,b in KEEP[id]:
            a=0 if a==0 else snap(a); b=snap(b); print(id,a,b,'tenaga %.2f %.2f'%(e[int(a*100)]/pk,e[int(b*100)]/pk)); x=v[int(a*SR):int(b*SR)].copy(); f=int(.012*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); mp.append((a,b,n/SR)); out.append(x); n+=len(x)
        def go(t): return next((round(o+t-a,3) for a,b,o in mp if a-.12<=t<b),None)
        if id=='gabung': HIT=go(HIT)
        S2=[]
        for w,p,end in sg:
            q=[(c,go(t)) for c,t in p if go(t) is not None]
            if q: a,b,o=[m for m in mp if m[2]<=q[-1][1]+.13][-1]; S2.append((w,q,round(min(o+b-a,go(end) or 9e9),3)))
        C2.append((id,round(s0,3),S2))
    out=np.concatenate(out); T=round(len(out)/SR+.5,2); N=int(T*SR); v=np.pad(out,(0,max(0,N-len(out))))[:N]; C=C2; print('DURASI',T)
tl=[]
for i,(id,s,sg) in enumerate(C):
    e=C[i+1][1] if i+1<len(C) else T
    tl.append(dict(id=id,s=s,d=round(e-s,3),v=sg[0][1][0][1],e=sg[-1][2],segs=[dict(who=w,v=p[0][1],e=x,cap=' '.join(a for a,_ in p),parts=p) for w,p,x in sg]))
next(x for x in tl if x['id']=='gabung')['hit']=HIT
hop=SR//20; env=np.array([np.sqrt(np.mean(v[i:i+hop]**2)) for i in range(0,N,hop)]); m=np.percentile(env,93); E=np.minimum(9,(env/m*9)).astype(int)
for x in tl: k=int(x['s']*20); print(x['id'],'tenaga di potongan:',E[max(0,k-1):k+2])
mus=np.zeros(N+SR*2); bt=.3; ch=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]]; k=0
while k*bt<T:
    c=ch[(k//8)%4]; n=c[[0,2,3,2,1,2,3,1][k%8]]+12
    for note,g,dec in [(n,.5,4)]+([(c[0]-12,.7,1.6)] if k%4==0 else []):
        f=440*2**((note-69)/12); q=np.arange(int(1.4*SR))/SR; w=g*np.exp(-dec*q)*(np.sin(2*np.pi*f*q)+.25*np.sin(4*np.pi*f*q))*np.minimum(1,q*200); i=int(k*bt*SR); mus[i:i+len(w)]+=w[:len(mus)-i]
    k+=1
mus=mus[:N]; duck=np.interp(np.arange(N),np.arange(len(E))*hop,np.convolve(E/9,np.ones(11)/11,'same')); mus*=.2/np.abs(mus).max()*(1.25-duck)*np.minimum(1,(N-np.arange(N))/(1.5*SR))
sf.write(W+'/mix.wav',np.clip(v+mus,-.98,.98),SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',W+'/mix.wav','-b:a','128k',P+'/audio.mp3'],check=True)
json.dump(dict(dur=T,short='pendek' in sys.argv,scenes=tl,env=''.join(map(str,E))),open(W+'/tl2.json','w'),ensure_ascii=False)
