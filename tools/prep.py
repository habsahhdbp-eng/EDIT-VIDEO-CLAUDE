import sys,cv2,numpy as np,subprocess,mediapipe as mp
from segs import R,OUTRO
from mediapipe.tasks.python import vision,BaseOptions
cv2.setNumThreads(1)
n,a,b=[r for r in R if r[0]==sys.argv[1]][0]
W,H=720,1280;Y0,Y1=890,1000
cap=cv2.VideoCapture("src.mp4");cap.set(1,0)
fr=[]
for i in range(b):
    ok=cap.grab()
    if i>=a: fr.append(cap.retrieve()[1])
N=len(fr);band=np.stack([f[Y0:Y1] for f in fr]);mn=band.min(3);mx=band.max(3)
# static caption detection: candidate glyph = white that persists over +-5 frames next to persistent dark
masks=[];k3=np.ones((3,3),np.uint8);w=6
for i in range(N):
    best=None
    for lo,hi in((max(0,i-w),i+1),(i,min(N,i+w+1)),(max(0,i-3),min(N,i+4))):
        if hi-lo<4: continue
        wh=(mn[lo:hi].min(0)>205).astype(np.uint8);dk=(mx[lo:hi].max(0)<95).astype(np.uint8)
        wh=wh&cv2.dilate(dk,np.ones((13,13),np.uint8))
        c,l,s,_=cv2.connectedComponentsWithStats(wh)
        keep=np.zeros_like(wh)
        for j in range(1,c):
            if 8<s[j,4]<900 and s[j,3]<44 and s[j,2]<60:
                comp=(l==j).astype(np.uint8);ring=cv2.dilate(comp,np.ones((9,9),np.uint8))-cv2.dilate(comp,k3)
                if (dk[ring>0]).mean()>.3: keep|=comp
        if best is None or keep.sum()>best.sum(): best=keep
    masks.append(best if best is not None and best.sum()>500 else np.zeros(band.shape[1:3],np.uint8))
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path="seg1.tflite"),output_confidence_masks=True,running_mode=vision.RunningMode.IMAGE))
out=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1440x1280 -r 30 -i - -c:v libx264 -preset veryfast -crf 14 -threads 1 -pix_fmt yuv420p seg_{n}.mp4".split(),stdin=subprocess.PIPE)
gam={"D":.80,"A":.80,"H":.82}.get(n,.96)
x=np.arange(256)/255.;lut=x**gam;lut=lut+.035*np.sin((lut-.5)*2*np.pi)*1.0;lut=np.clip(lut*255,0,255).astype(np.uint8)
pm=None;hit=0
for i,f in enumerate(fr):
    m=masks[i]
    if m.sum():
        hit+=1;m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
        c=f[Y0-20:Y1+20];M=np.zeros(c.shape[:2],np.uint8);M[20:20+Y1-Y0]=m*255
        q=cv2.inpaint(c,M,5,cv2.INPAINT_NS)
        # add texture back from strip above
        tex=f[Y0-20-0:Y1+20].astype(np.float32);sh=np.roll(tex,-0,0)
        nz=np.random.default_rng(i).normal(0,2.5,c.shape[:2])[...,None]
        q=np.where(M[...,None]>0,np.clip(q+nz,0,255),q).astype(np.uint8);f[Y0-20:Y1+20]=q
    r=seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(f,cv2.COLOR_BGR2RGB)))
    bg=np.squeeze(r.confidence_masks[0].numpy_view());p=cv2.resize(1-bg,(W,H),interpolation=cv2.INTER_LINEAR) if bg.shape!=(H,W) else 1-bg
    pm=p if pm is None else .6*p+.4*pm
    A=np.clip((cv2.GaussianBlur(pm,(0,0),2)-.35)/.35,0,1)
    g=cv2.LUT(f,lut);hs=cv2.cvtColor(g,cv2.COLOR_BGR2HSV).astype(np.float32);hs[...,1]=np.clip(hs[...,1]*1.08,0,255);g=cv2.cvtColor(hs.astype(np.uint8),cv2.COLOR_HSV2BGR)
    out.stdin.write(np.hstack([g,cv2.merge([(A*255).astype(np.uint8)]*3)]).tobytes())
    if n=="H" and i==N-1:
        for _ in range(OUTRO): out.stdin.write(np.hstack([g,cv2.merge([(A*255).astype(np.uint8)]*3)]).tobytes())
out.stdin.close();out.wait();print(n,N,"caption frames",hit)
