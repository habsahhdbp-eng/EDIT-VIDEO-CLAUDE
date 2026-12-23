# Kemasan gambar: cahaya, grading, ketajaman dan retouch kulit semula jadi (bentuk muka tidak diubah)
import cv2,numpy as np,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
FL=vision.FaceLandmarksConnections
def ring(con):
    nx={c.start:c.end for c in con};s=con[0].start;o=[s];p=nx[s]
    while p!=s and len(o)<=len(con): o.append(p);p=nx[p]
    return o
OVAL=ring(FL.FACE_LANDMARKS_FACE_OVAL)
KEEP=[sorted({i for c in g for i in(c.start,c.end)}) for g in(FL.FACE_LANDMARKS_LEFT_EYE,FL.FACE_LANDMARKS_RIGHT_EYE,FL.FACE_LANDMARKS_LEFT_EYEBROW,FL.FACE_LANDMARKS_RIGHT_EYEBROW,FL.FACE_LANDMARKS_LIPS)]
# gamma setiap klip (tetap sepanjang klip supaya tidak berkelip), ikut kecerahan muka
GAM={9427:.70,9428:.70,9429:.68,9430:.77,9431:.82,9432:.79,9433:.79,9434:.89,9435:.70,9436:.70}
sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def fblur(x,s,k=None):                       # blur besar yang laju: kecilkan, blur, besarkan
    k=k or max(1,int(s/4));h,w=x.shape[:2]
    y=cv2.resize(x,(max(2,w//k),max(2,h//k)),interpolation=cv2.INTER_AREA);y=cv2.GaussianBlur(y,(0,0),s/k)
    return cv2.resize(y,(w,h),interpolation=cv2.INTER_LINEAR)
class Look:
    def __init__(s):
        s.fl=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path="face.task"),num_faces=1,min_face_detection_confidence=.2,min_face_presence_confidence=.25))
        s.sg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path="selfie.tflite"),output_confidence_masks=True))
        s.reset()
    def reset(s): s.pm=None;s.lm=None;s.miss=0;s.fc=None;s.ks=None
    def masks(s,f):
        h,w=f.shape[:2];im=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(cv2.resize(f,(540,960),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).copy())
        c=[np.squeeze(m.numpy_view()).astype(np.float32) for m in s.sg.segment(im).confidence_masks]
        fs=c[3];q=np.stack([1-c[0],c[2]+c[3]],-1);q=cv2.resize(q,(270,480));s.pm=q if s.pm is None else .55*q+.45*s.pm
        # pengesan muka perlukan muka yang besar: potong kawasan kepala dahulu
        r=None;b=(fs>.5).astype(np.uint8);n,_,st,_=cv2.connectedComponentsWithStats(b)
        if n>1:
            X,Y,W,H,A=st[1+st[1:,4].argmax()];q0=max(W/fs.shape[1]*w,H/fs.shape[0]*h)*1.05;mx=(X+W/2)/fs.shape[1]*w;my=(Y+H/2)/fs.shape[0]*h
            if A>fs.size*.0012:
                z=np.float32([mx,my,(A/fs.size*w*h)**.5]);s.fc=z if s.fc is None else .12*z+.88*s.fc
                q0=int(q0);pd=cv2.copyMakeBorder(f,q0,q0,q0,q0,cv2.BORDER_REPLICATE) if min(mx-q0,my-q0,w-mx-q0,h-my-q0)<0 else None
                ox,oy=int(mx-q0),int(my-q0);cr=(pd[oy+q0:oy+3*q0,ox+q0:ox+3*q0] if pd is not None else f[oy:oy+2*q0,ox:ox+2*q0])
                r=s.fl.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(cv2.resize(cr,(512,512),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).copy())).face_landmarks
        if r:
            p=np.float32([[ox+a.x*cr.shape[1],oy+a.y*cr.shape[0]] for a in r[0]]);s.lm=p if s.lm is None or s.miss else .7*p+.3*s.lm;s.miss=0
        else:
            s.miss+=1
            if s.miss>4: s.lm=None
        return s.pm,s.lm
    def __call__(s,f,clip):
        h,w=f.shape[:2];pm,lm=s.masks(f);S=w/1080
        person=cv2.resize(cv2.GaussianBlur(pm[...,0],(0,0),3),(w,h))[...,None];skin=cv2.resize(pm[...,1],(w,h))
        if clip in(9431,9434): f=cv2.bilateralFilter(f,5,9,3)      # klip 720p: bersihkan bintik mampatan
        x=f.astype(np.float32)/255
        face=None
        if lm is not None:
            fw=np.ptp(lm[OVAL,0]);x0,y0=np.maximum(lm.min(0)-fw*.25,0).astype(int);x1,y1=np.minimum(lm.max(0)+fw*.25,[w,h]).astype(int)
            if fw>40 and x1-x0>40 and y1-y0>40:
                o=np.float32([x0,y0]);m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[np.int32(lm[OVAL]-o)],255)
                k=np.zeros_like(m)
                for g in KEEP: cv2.fillConvexPoly(k,cv2.convexHull(np.int32(lm[g]-o)),255)
                d=max(3,int(fw*.035))|1;k=cv2.dilate(k,np.ones((d,d),np.uint8))
                m=cv2.GaussianBlur(m,(0,0),fw*.03).astype(np.float32)/255;k=cv2.GaussianBlur(k,(0,0),fw*.015).astype(np.float32)/255
                sk=cv2.GaussianBlur(skin[y0:y1,x0:x1],(0,0),fw*.02)
                m=np.clip(m*(1-k)*sm(.25,.6,sk),0,1)[...,None]
                c=x[y0:y1,x0:x1];g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)
                # pemisahan frekuensi: buang noda sederhana, kekalkan tepi (cermin mata) dan liang halus
                md=cv2.medianBlur((np.clip(c,0,1)*255).astype(np.uint8),max(3,int(fw*.055))|1).astype(np.float32)/255
                df=np.abs(c-md).max(2,keepdims=True);b0=md+(c-md)*sm(.07,.12,df)      # bintik lembut hilang, tahi lalat kekal
                base=cv2.bilateralFilter(b0,0,.075,fw*.035);base=cv2.bilateralFilter(base,0,.06,fw*.03);fine=c-cv2.GaussianBlur(c,(0,0),max(.6,fw*.0035))
                e=np.abs(g-cv2.GaussianBlur(g,(0,0),fw*.03))[...,None];keep=sm(.10,.2,e)
                y=base+fine*.55
                lab=cv2.cvtColor(np.clip(y,0,1),cv2.COLOR_BGR2Lab);W=m[...,0]*(1-keep[...,0])+1e-4
                n=cv2.GaussianBlur(W,(0,0),fw*.11)
                for j,a in((0,.22),(1,.5),(2,.5)):                 # ratakan tona tanpa menukar warna kulit
                    av=cv2.GaussianBlur(lab[...,j]*W,(0,0),fw*.11)/n;lab[...,j]+=a*(av-lab[...,j])
                y=cv2.cvtColor(lab,cv2.COLOR_Lab2BGR)
                a=m*(1-keep)*.9;x[y0:y1,x0:x1]=c*(1-a)+y*a
                
        g=float(s.fc is not None);s.ks=g if s.ks is None else s.ks+np.clip(g-s.ks,-.06,.06)   # cahaya masuk beransur jika muka baru kelihatan
        face=s.fc                                                   # pusat cahaya dilicinkan antara frame
        # ---- cahaya ----
        x=np.clip(x,0,1)**GAM.get(clip,.85)
        L=x@np.float32([.114,.587,.299])
        yy,xx=np.mgrid[0:h:8,0:w:8].astype(np.float32);cx,cy=(face[:2] if face is not None else (w*.5,h*.38));R=(face[2]*2.3 if face is not None else w*.45)
        key=np.exp(-(((xx-cx)/R)**2+((yy-cy)/(R*1.25))**2)/2);vg=1-.20*sm(.55,1.15,np.hypot((xx/w-.5)*1.15,yy/h-.47)*1.35)
        key=cv2.resize(key,(w,h))[...,None];vg=cv2.resize(vg.astype(np.float32),(w,h))[...,None]
        ex=(1+.13*s.ks*key*person)*(1-.07*(1-person))*vg                 # cahaya utama pada penyampai, latar turun sedikit
        x=x*ex
        # ---- kontras setempat + ketajaman ----
        L=x@np.float32([.114,.587,.299]);big=fblur(L,38*S);sml=cv2.GaussianBlur(L,(0,0),1.5*S)
        ns=1-.85*np.clip(cv2.GaussianBlur(skin,(0,0),4*S),0,1)
        dt=(L-big)*.16*(.4+.6*ns)+np.clip(L-sml,-.09,.09)*(.95*ns+.12)
        x=x+dt[...,None]
        # ---- lengkung filem dan warna ----
        x=np.where(x>.8,.8+.2*(1-np.exp(-np.maximum(x-.8,0)/.2)),x);x=np.clip(x,0,1)
        x=x+.33*np.sin((x-.5)*2*np.pi)*x*(1-x)
        L=(x@np.float32([.114,.587,.299]))[...,None]
        sat=np.abs(x-L).max(2,keepdims=True);vib=1+.26*(1-sm(.1,.45,sat))*(1-.75*np.clip(skin,0,1)[...,None])+.05-.17*np.clip(skin,0,1)[...,None]
        x=L+(x-L)*vib
        x=x+(L-.5)*np.float32([-.035,.002,.03])+np.float32([.004,0,.002])   # sorotan hangat, bayang sejuk
        gl=fblur(np.clip(x-.62,0,1),26*S);x=1-(1-np.clip(x,0,1))*(1-gl*.22)      # cahaya lembut pada kawasan terang
        return (np.clip(x,0,1)*255+.5).astype(np.uint8)
