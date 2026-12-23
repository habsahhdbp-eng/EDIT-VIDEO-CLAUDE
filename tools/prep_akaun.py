# satu segmen -> 1440x1280 (warna | alpha), 30fps
import sys,cv2,numpy as np,subprocess,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
cv2.setNumThreads(1)
name,src,ss,dur,slow,crop=sys.argv[1:];W,H=720,1280
TM="zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv"
vf=(f"crop={crop},scale=720:1280:flags=lanczos,{TM}," if crop!="-" else "scale=720:1280:flags=lanczos,")+f"setpts=(PTS-STARTPTS)*{slow},fps=30,format=bgr24"
p=subprocess.run(["ffmpeg","-v","error","-ss",ss,"-t",dur,"-i",src,"-map","0:v:0","-vf",vf,"-f","rawvideo","-"],capture_output=True);print(p.stderr.decode()[:300])
fr=np.frombuffer(p.stdout,np.uint8).reshape(-1,H,W,3)
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path="seg.tflite"),output_confidence_masks=True,running_mode=vision.RunningMode.IMAGE))
def guided(I,p,r=9,e=1e-3):
    b=lambda x:cv2.blur(x,(2*r+1,)*2);mI,mp_=b(I),b(p);a=(b(I*p)-mI*mp_)/(b(I*I)-mI*mI+e);return b(a)*I+b(mp_-a*mI)
out=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1440x1280 -r 30 -i - -c:v libx264 -preset veryfast -crf 14 -threads 1 -pix_fmt yuv420p seg_{name}.mp4".split(),stdin=subprocess.PIPE)
pm=None
for f in fr:
    if crop=="-":
        r=seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(f,cv2.COLOR_BGR2RGB)))
        q=1-np.squeeze(r.confidence_masks[0].numpy_view());q=q.astype(np.float32)
        if q.shape!=(H,W): q=cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC)
        L=cv2.cvtColor(f,cv2.COLOR_BGR2LAB).astype(np.float32)/255
        q=(guided(L[...,1],q,9,2e-4)+guided(L[...,0],q,9,1e-3))/2
        pm=q if pm is None else .7*q+.3*pm
        A=np.clip((pm-.4)/.35,0,1)
    else: A=np.zeros((H,W),np.float32)
    out.stdin.write(np.hstack([f,cv2.merge([(A*255).astype(np.uint8)]*3)]).tobytes())
out.stdin.close();out.wait();print(name,len(fr))
