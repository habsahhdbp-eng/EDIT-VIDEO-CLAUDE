import sherpa_onnx, numpy as np, soundfile as sf, subprocess, json, os
S='/tmp/claude-0/s/155835806041/scratchpad'
OUT='/home/user/EDIT-VIDEO-CLAUDE/preview'
tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=S+'/mms/model.onnx',tokens=S+'/mms/tokens.txt',lexicon='',data_dir=''),num_threads=4)))
SR=44100
# id, semitones, tempo, lead, tail, caption, spoken
L=[
('buka',0,1.14,.4,.5,'Ingat saya air coklat biasa je? Jom jumpa lapan sahabat istimewa dalam diri saya!','ingat saya air coklat biasa je. jom jumpa lapan sahabat istimewa dalam diri saya'),
('koko',-3,1.1,.45,.3,'Hai! Saya Koko, ketua geng Charmello. Rasa coklat yang kaya dan mewah? Itu kerja saya!','hai. saya koko, ketua geng carmelo. rasa coklat yang kaya dan mewah. itu kerja saya'),
('kambing',7,1.1,.4,.3,'Saya Susu Kambing! Saya bawa rasa lemak berkrim, kalsium dan protein.','saya susu kambing. saya bawa rasa lemak berkrim, kalsium dan protin'),
('sakura',9,1.05,.4,.3,'Saya Sakura. Siapa sangka, bunga pun ada dalam minuman coklat?','saya sakura. siapa sangka, bunga pun ada dalam minuman coklat'),
('kurma',-5,1.15,.4,.3,'Eh, jangan buang saya! Biji Kurma memang kecil, tapi ada serat!','eh, jangan buang saya. biji kurma memang kecil, tapi ada serat'),
('camu',5,1.2,.4,.3,'Tepi sikit! Super Camu-Camu dari Amazon, kaya dengan vitamin C!','tepi sikit. super kamu kamu dari amazon, kaya dengan fitamin si'),
('acai',-2,1.1,.4,.3,'Yo! Saya Acai Berry. Warna ungu saya datang daripada antosianin.','yo. saya asai beri. warna ungu saya datang daripada antosianin'),
('rhubarb',3,1.2,.4,.3,'Saya Rhubarb! Rupa macam sayur, rasa masam. Unik, kan?','saya rubarb. rupa macam sayur, rasa masam. unik kan'),
('manggis',6,1.02,.4,.3,'Dan saya Manggis, si Ratu Buah, dengan xanthone semula jadi.','dan saya manggis, si ratu buah, dengan zanton semula jadi'),
('gabung',99,1.08,.4,2.6,'Bila kami semua bergabung… jadilah CHARMELLO!','bila kami semua bergabung. jadilah carmelo'),
('tutup',0,1.1,.3,1.5,'Lapan bahan istimewa dalam satu cawan. Charmello Dark Chocolate. Bila pula nak cuba?','lapan bahan istimewa dalam satu cawan. carmelo dak coklet. bila pula nak cuba'),
]
def shift(x,sr,st,tempo):
    sf.write('i.wav',x,sr)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','i.wav','-af',f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,rubberband=pitch={2**(st/12)}:tempo={tempo},highpass=f=80,treble=g=3','-ar',str(SR),'-ac','1','o.wav'],check=True)
    y,_=sf.read('o.wav'); return y/np.abs(y).max()*.85
tl=[];chunks=[];t=0
for id,st,tp,lead,tail,cap,say in L:
    import re
    ps=[]
    for seg in re.findall(r'[^.,]+[.,]?',say):
        a=tts.generate(seg.strip(' .,'),sid=0,speed=1.0); q=np.array(a.samples); nz=np.where(np.abs(q)>.012)[0]; q=q[nz[0]:nz[-1]+400]
        ps+=[q,np.zeros(int(a.sample_rate*(.22 if seg.endswith('.') else .1)))]
    x=np.concatenate(ps[:-1])
    if st==99:
        vs=[shift(x,a.sample_rate,s,tp) for s in(-4,0,4,8)]
        n=max(map(len,vs))+2000; y=np.zeros(n)
        for i,v in enumerate(vs): y[i*500:i*500+len(v)]+=v
        y*=.9/np.abs(y).max()
    else: y=shift(x,a.sample_rate,st,tp)
    d=lead+len(y)/SR+tail
    tl.append(dict(id=id,s=round(t,3),d=round(d,3),v=round(t+lead,3),e=round(t+lead+len(y)/SR,3),cap=cap))
    chunks.append((t+lead,y)); t+=d
N=int(t*SR)+1; voice=np.zeros(N)
for s,y in chunks:
    i=int(s*SR); y=y[:N-i]; voice[i:i+len(y)]+=y
hop=SR//20
env=[float(np.sqrt(np.mean(voice[i:i+hop]**2))) for i in range(0,N,hop)]
m=np.percentile(env,95); env=[min(9,int(e/m*9)) for e in env]
# simple original music-box bed
mus=np.zeros(N+SR*2); bt=.3
ch=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]]
k=0
while k*bt<t:
    c=ch[(k//8)%4]; n=c[[0,2,3,2,1,2,3,1][k%8]]+12
    for note,g,dec in [(n,.5,4)]+([(c[0]-12,.7,1.6)] if k%4==0 else []):
        f=440*2**((note-69)/12); q=np.arange(int(1.4*SR))/SR
        w=g*np.exp(-dec*q)*(np.sin(2*np.pi*f*q)+.25*np.sin(4*np.pi*f*q))*np.minimum(1,q*200)
        i=int(k*bt*SR); mus[i:i+len(w)]+=w[:len(mus)-i]
    k+=1
mus=mus[:N]; duck=np.interp(np.arange(N),np.arange(len(env))*hop,np.convolve(np.array(env)/9,np.ones(9)/9,'same'))
mus*=.16/np.abs(mus).max()*(1.5-duck)*2; fade=np.minimum(1,(N-np.arange(N))/(1.2*SR)); mus*=fade
sf.write('mix.wav',np.clip(voice+mus,-.98,.98),SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','mix.wav','-b:a','96k',OUT+'/audio.mp3'],check=True)
json.dump(dict(dur=round(t,3),scenes=tl,env=''.join(map(str,env))),open('tl.json','w'),ensure_ascii=False)
print(t); [print(x['id'],x['s'],x['d']) for x in tl]
