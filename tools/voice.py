import sherpa_onnx, numpy as np, soundfile as sf, subprocess, json, os
S='/tmp/claude-0/s/155835806041/scratchpad'
OUT='/home/user/EDIT-VIDEO-CLAUDE/preview'
tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=S+'/mms/model.onnx',tokens=S+'/mms/tokens.txt',lexicon='',data_dir=''),num_threads=4)))
SR=44100

import re
# suara: semitone, tempo
VO=dict(charm=(2,1.12),koko=(-3,1.12),kambing=(7,1.12),sakura=(9,1.08),kurma=(-5,1.15),camu=(5,1.2),acai=(-2,1.1),rhubarb=(3,1.18),manggis=(6,1.05),semua=(99,1.08))
ORDER=['buka','koko','kambing','sakura','kurma','camu','acai','rhubarb','manggis','gabung','tutup']
PENUH=[
[('charm','Ehh… korang ingat saya ni coklat biasa-biasa je ke? Hehe… kalau nak tahu, dalam diri saya ada lapan sahabat yang cukup istimewa! Jom kenal dengan mereka!')],
[('koko','Hai! Saya Koko! Sayalah rahsia di sebalik rasa coklat yang pekat dan mewah ni. Haa… saya juga mengandungi antioksidan semula jadi tau!')],
[('kambing','Meekk… eh, hai! Saya Susu Kambing! Selain memberikan rasa yang lemak berkrim, saya juga merupakan sumber kalsium dan protein. Sedapnyaaa!')],
[('sakura','Hi hi hi… saya Sakura! Terkejut tak tengok saya dekat sini? Selain cantik dipandang, kehadiran saya menjadikan Charmello lebih istimewa!')],
[('kurma','Eh, eh, eh! Jangan buang saya dulu! Saya Biji Kurma! Walaupun badan saya kecil, saya juga mengandungi serat dan antioksidan. Jangan pandang rendah dekat saya tau!')],
[('camu','Tadaaaa! Super Camu-Camu dah sampai! Saya berasal dari Amazon dan terkenal dengan kandungan vitamin C yang tinggi. Kecil-kecil cili padi, kan?')],
[('acai','Yo! Kenalkan, saya Acai Berry! Nampak tak warna ungu gelap saya ni? Haa… saya mengandungi antosianin, sejenis antioksidan semula jadi. Cool, kan?')],
[('rhubarb','Uishhh… masamnya! Hahaha! Saya Rhubarb! Mesti ramai yang tak pernah kenal saya, kan? Batang saya berwarna merah dan mempunyai rasa masam yang tersendiri!')],
[('manggis','Ehem, ehem… beri laluan kepada Ratu Buah! Saya Manggis! Saya terkenal dengan sebatian semula jadi yang dipanggil xanthone. Cantik dan istimewa, kan?')],
[('semua','Satu… dua… tigaaaa! Bila kami semua bergabung… jadilahhhh… CHARMELLOOO!')],
[('charm','Haa… sekarang dah tahu kan rahsia saya? Lapan bahan istimewa dalam satu cawan penuh kenikmatan! Dah kenal saya… takkan tak nak rasa?'),('semua','Charmello Dark Chocolate… sekali hirup, terus jatuh cintaaa!')]]
RINGKAS=[
[('charm','Ehh… korang ingat saya ni coklat biasa-biasa je ke? Jom kenal lapan sahabat istimewa saya!')],
[('koko','Hai! Saya Koko! Sayalah rahsia rasa coklat yang pekat dan mewah ni.')],
[('kambing','Meekk… eh, hai! Saya Susu Kambing! Lemak berkrim, sedapnyaaa!')],
[('sakura','Hi hi hi… saya Sakura! Terkejut tak tengok saya dekat sini?')],
[('kurma','Eh, eh, eh! Jangan buang saya! Saya Biji Kurma, kecil tapi ada serat!')],
[('camu','Tadaaaa! Super Camu-Camu dah sampai! Vitamin C saya tinggi tau!')],
[('acai','Yo! Saya Acai Berry! Warna ungu gelap saya ni… cool, kan?')],
[('rhubarb','Uishhh… masamnya! Hahaha! Saya Rhubarb!')],
[('manggis','Ehem, ehem… beri laluan kepada Ratu Buah! Saya Manggis!')],
[('semua','Satu… dua… tigaaaa! Bila kami semua bergabung… jadilahhhh… CHARMELLOOO!')],
[('charm','Dah kenal saya… takkan tak nak rasa?'),('semua','Charmello Dark Chocolate… sekali hirup, terus jatuh cintaaa!')]]
def parts(cap):
    out=[];hold=''
    for p in re.findall(r'[^.?!,…]+[.?!,…]*',cap):
        p=(hold+' '+p.strip()).strip(); hold=''
        if len(p)<9 and p[-1] in ',!': hold=p
        else: out.append(p)
    return out+([hold] if hold else [])
def say(p):
    p=p.lower().replace('dark chocolate','dak coklet').replace('-',' ').replace('hahaha','ha ha ha').replace('hehe','he he').replace('meekk','mek').replace('uishhh','uis').replace('jadilahhhh','jadilah')
    p=re.sub(r'([a-z])\1{2,}',r'\1',p); p=re.sub(r"[^a-z ]",'',p)
    for a,b in dict(charmello='carmelo',camu='kamu',vitamin='fitamin',c='si',acai='asai',berry='beri',rhubarb='rubarb',xanthone='zanton',protein='protin',cool='kul',ehh='eh',haa='ha',dekat='dekat').items(): p=re.sub(rf'\b{a}\b',b,p)
    return p
def shift(x,sr,st,tempo):
    sf.write('i.wav',x,sr)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','i.wav','-af',f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,rubberband=pitch={2**(st/12)}:tempo={tempo},highpass=f=80,treble=g=3','-ar',str(SR),'-ac','1','o.wav'],check=True)
    y,_=sf.read('o.wav'); return y/np.abs(y).max()*.85

def speak(who,cap):
    st,tp=VO[who]; xs=[];pt=[];n=0
    for p in parts(cap):
        a=tts.generate(say(p),sid=0,speed=1.0); q=np.array(a.samples); nz=np.where(np.abs(q)>.012)[0]; q=q[nz[0]:nz[-1]+400]
        g=np.zeros(int(a.sample_rate*(.08 if p[-1]==',' else .18))); xs+=[q,g]; pt.append((p,n/a.sample_rate/tp)); n+=len(q)+len(g)
    x=np.concatenate(xs[:-1]); sr=a.sample_rate
    if st!=99: return shift(x,sr,st,tp),pt
    vs=[shift(x,sr,k,tp) for k in(-4,0,4,8)]; y=np.zeros(max(map(len,vs))+2000)
    for i,v in enumerate(vs): y[i*500:i*500+len(v)]+=v
    return y*.9/np.abs(y).max(),pt
def build(name,lines,fast):
    tl=[];chunks=[];t=0
    for id,segs in zip(ORDER,lines):
        s0=t; t+=.4; sg=[]
        for k,(who,cap) in enumerate(segs):
            if k: t+=.35
            y,pt=speak(who,cap); chunks.append((t,y)); e=t+len(y)/SR
            sg.append(dict(who=who,cap=cap,v=round(t,3),e=round(e,3),parts=[[p,round(t+o,3)] for p,o in pt])); t=e
        t+=dict(gabung=2.6,tutup=1.4,buka=.6).get(id,.3)
        tl.append(dict(id=id,s=round(s0,3),d=round(t-s0,3),v=sg[0]['v'],e=sg[-1]['e'],segs=sg))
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
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','mix.wav','-b:a','96k',OUT+f'/audio-{name}.mp3'],check=True)
    print(name,round(t,2),[(x['id'],x['d']) for x in tl]); return dict(dur=round(t,3),scenes=tl,env=''.join(map(str,env)))
json.dump(dict(penuh=build('penuh',PENUH,0),ringkas=build('ringkas',RINGKAS,1)),open('tl.json','w'),ensure_ascii=False)
