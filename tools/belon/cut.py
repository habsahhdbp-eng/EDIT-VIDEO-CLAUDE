# Gabung klip ikut garis masa. Kiri = trek utama, kanan = trek kedua. python cut.py <lebar trek> <crf> <keluar>
import sys,cv2,numpy as np,subprocess
from multiprocessing import Pool
from tl import A,B,TOT
import os
W=int(sys.argv[1]);H=W*16//9;N=round(TOT*30);cv2.setNumThreads(1)
LK=None
def frames(L,i0,i1):
    global LK
    from look import Look
    LK=LK or Look();LK.reset()
    cap=None;cur=None;last=None;blank=np.zeros((H,W,3),np.uint8)
    for i in range(i0,i1):
        t=i/30+1e-4;k=max([j for j,s in enumerate(L) if s[0]<=t] or [-1])
        if k<0 or L[k][1] is None: yield blank;continue
        t0,c,s,v,z0,z1,cx,cy=L[k];t1=L[k+1][0] if k+1<len(L) else TOT
        want=int((s+(t-t0)*v)*25+.5)
        if cur is None or cur[0]!=k:
            cap=cv2.VideoCapture(f"src/{c}.mp4");n=int(cap.get(7));cap.set(1,min(want,n-1));cur=[k,min(want,n-1)-1]
        while cur[1]<want:
            ok,f=cap.read()
            if not ok: break
            cur[1]+=1;last=f
        z=z0+(z1-z0)*(t-t0)/(t1-t0);h,w=last.shape[:2];cw,ch=w/z,h/z
        x=min(max(cx*w-cw/2,0),w-cw);y=min(max(cy*h-ch/2,0),h-ch);s=W/cw
        o=cv2.warpAffine(last,np.float32([[s,0,-x*s],[0,s,-y*s]]),(W,H),flags=cv2.INTER_AREA if s<.7 else cv2.INTER_CUBIC)
        yield LK(o,c) if L is A else CB(o,c)
LB=None
def CB(o,c):
    global LB
    from look import Look
    LB=LB or Look();return LB(o,c)
def job(a):
    n,i0,i1=a;o=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {2*W}x{H} -r 30 -i - -c:v libx264 -preset faster -crf {sys.argv[2]} -g 30 -threads 1 -pix_fmt yuv420p p{n}.mp4".split(),stdin=subprocess.PIPE)
    for a,b in zip(frames(A,i0,i1),frames(B,i0,i1)): o.stdin.write(np.hstack([a,b]).tobytes())
    o.stdin.close();o.wait();return n
if __name__=="__main__":
    # satu bahagian bagi setiap babak, supaya pelicinan cahaya tidak merentas potongan
    q=sorted({min(N,max(0,int(np.ceil((s[0]-1e-4)*30)))) for s in A+[(TOT,)]}|{0,N});J=[(n,q[n],q[n+1]) for n in range(len(q)-1)]
    if len(sys.argv)>4: J0=J;J=[j for j in J if str(j[0]) in sys.argv[4].split(',')]   # proses semula babak tertentu sahaja
    else: J0=J
    with Pool(4) as p:
        for _ in p.imap_unordered(job,sorted(J,key=lambda j:j[1]-j[2]),1): print("siap",_,flush=True)
    open("l.txt","w").write("".join(f"file p{n}.mp4\n" for n in range(len(J0))))
    subprocess.run(f"ffmpeg -v error -y -f concat -i l.txt -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart {sys.argv[3]}".split(),check=True)
    print(N,"frame",N/30,flush=True);os._exit(0)
