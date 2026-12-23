# satu segmen -> 2160x1920 (warna | alpha), 30fps. Ayat kecil di bawah "Banned" dikaburkan (segmen A, C).
import sys,cv2,numpy as np,subprocess,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
cv2.setNumThreads(1)
name,src,ss,dur,slow,crop=sys.argv[1:];W,H=1080,1920
TM="zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv"
vf=(f"crop={crop},scale=1080:1920:flags=lanczos,{TM}," if crop!="-" else "scale=1080:1920:flags=lanczos,")+f"setpts=(PTS-STARTPTS)*{slow},fps=30,format=bgr24"
p=subprocess.run(["ffmpeg","-v","error","-ss",ss,"-t",dur,"-i",src,"-map","0:v:0","-vf",vf,"-f","rawvideo","-"],capture_output=True);print(p.stderr.decode()[:300])
fr=np.frombuffer(p.stdout,np.uint8).reshape(-1,H,W,3)
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path="seg.tflite"),output_confidence_masks=True,running_mode=vision.RunningMode.IMAGE))
def guided(I,p,r=9,e=1e-3):
    b=lambda x:cv2.blur(x,(2*r+1,)*2);mI,mp_=b(I),b(p);a=(b(I*p)-mI*mp_)/(b(I*I)-mI*mI+e);return b(a)*I+b(mp_-a*mI)
out=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 2160x1920 -r 30 -i - -c:v libx264 -preset veryfast -crf 12 -threads 1 -pix_fmt yuv420p hd_{name}.mp4".split(),stdin=subprocess.PIPE)
def hide(f,k):
    """k: saiz relatif. Cari tulisan merah dalam skrin gelap, kabur semua di bawahnya."""
    h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);red=(((h[...,0]<8)|(h[...,0]>170))&(h[...,1]>175)&(h[...,2]>110)).astype(np.uint8)
    dark=(f.max(2)<85).astype(np.uint8);z=int(26*k)|1;E=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
    c=cv2.morphologyEx(dark|red,cv2.MORPH_CLOSE,E(z));c=cv2.morphologyEx(c,cv2.MORPH_OPEN,E(z))
    n,l,s,_=cv2.connectedComponentsWithStats(c);best=0;sc=0
    for j in range(1,n):
        q=int(red[l==j].sum())
        if q>sc and s[j,4]<900*600*k*k: best,sc=j,q
    if sc<120*k*k: return None
    m=(l==best).astype(np.uint8);(cx,cy),(w,hh),a=cv2.minAreaRect(cv2.findNonZero(m))
    if w<hh: w,hh,a=hh,w,a-90
    a=(a+90)%180-90
    if min(w,hh)<60*k: return None
    # kelompok merah terbesar di bahagian tengah skrin sahaja (bukan jari)
    n,l,q,ce=cv2.connectedComponentsWithStats(cv2.dilate(red&m,E(int(13*k)|1)));p=None;sc=0
    for j in range(1,n):
        x,y=ce[j][0]-cx,ce[j][1]-cy
        if abs(x)<.3*w and abs(y)<.42*hh and q[j,4]>sc and q[j,2]>1.6*q[j,3]: sc=q[j,4];p=cv2.findNonZero(((l==j)&(red>0)).astype(np.uint8))
    if p is None: return None
    p=p.reshape(-1,2).astype(np.float32);t=np.deg2rad(a);nx,ny=-np.sin(t),np.cos(t)
    if ny<0: nx,ny=-nx,-ny
    d=p[:,0]*nx+p[:,1]*ny;base=np.percentile(d,98)+7*k
    # seluruh skrin (petak condong) tolak kulit jari, supaya huruf terang pun tertutup
    R=np.zeros((H,W),np.uint8);cv2.fillPoly(R,[cv2.boxPoints(((cx,cy),(w*.97,hh*.97),a)).astype(np.int32)],1)
    skin=((h[...,0]<22)&(h[...,1]>60)&(h[...,1]<200)&(f.max(2)>95)).astype(np.uint8);skin=cv2.dilate(cv2.morphologyEx(skin,cv2.MORPH_OPEN,E(int(15*k)|1)),E(int(5*k)|1));m=R&(1-skin)
    Y,X=np.mgrid[0:H,0:W];M=(m&((X*nx+Y*ny)>base)).astype(np.float32)
    M=cv2.GaussianBlur(cv2.dilate(M,E(int(5*k)|1)),(0,0),2.5*k)[...,None]
    b=cv2.GaussianBlur(f,(0,0),17*k);return (f*(1-M)+b*M).astype(np.uint8)
pm=None;hid=[]
for i,f in enumerate(fr):
    if name=="C" or (name=="A" and i>125):
        o=hide(f,1.0 if name=="C" else .42);hid.append(i) if o is not None else None;src_=f;f=f if o is None else o
    if crop=="-":
        r=seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(f,cv2.COLOR_BGR2RGB)))
        q=1-np.squeeze(r.confidence_masks[0].numpy_view());q=q.astype(np.float32)
        if q.shape!=(H,W): q=cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC)
        L=cv2.cvtColor(f,cv2.COLOR_BGR2LAB).astype(np.float32)/255
        q=(guided(L[...,1],q,13,2e-4)+guided(L[...,0],q,13,1e-3))/2
        pm=q if pm is None else .7*q+.3*pm
        A=np.clip((pm-.4)/.35,0,1)
    else: A=np.zeros((H,W),np.float32)
    out.stdin.write(np.hstack([f,cv2.merge([(A*255).astype(np.uint8)]*3)]).tobytes())
out.stdin.close();out.wait();print(name,len(fr),"kabur",len(hid),hid[:3],hid[-2:])
