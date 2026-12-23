import cv2,numpy as np
im=cv2.imread("poster.jpg")
def finish(name,c,a,o=5):
    n,l,s,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
    h,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);a[:]=0;cv2.drawContours(a,h,-1,1,-1)
    k=3;c=cv2.copyMakeBorder(c,14,14,14,14,cv2.BORDER_CONSTANT);a=cv2.copyMakeBorder(a,14,14,14,14,cv2.BORDER_CONSTANT)
    c=cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
    A=cv2.resize(a.astype(np.float32),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
    A=np.clip((cv2.GaussianBlur(A,(0,0),2.2)-.5)*2.5+.35,0,1)
    d=cv2.dilate((A>.5).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(o*4+1,)*2)).astype(np.float32)
    d=np.clip((cv2.GaussianBlur(d,(0,0),2.5)-.5)*2.5+.5,0,1)
    out=c*A[...,None]+255*(1-A[...,None]);cv2.imwrite(name,np.dstack([out,d*255]).astype(np.uint8))
x0,y0,x1,y1=28,84,892,345
c=im[y0:y1,x0:x1];h=cv2.cvtColor(c,cv2.COLOR_BGR2HSV)
g=cv2.inRange(h,(36,110,40),(72,255,255));g[215:,:60]*=1
yy=cv2.inRange(h,(12,110,120),(34,255,255));yy[:150]=0;g=cv2.bitwise_or(g,yy)
g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3)));g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((5,5)))
finish("a_title.png",c.copy(),(g>0).astype(np.uint8))
def gc(name,box,poly,strokes=[]):
    x0,y0,x1,y1=box;c=im[y0:y1,x0:x1].copy();m=np.full(c.shape[:2],2,np.uint8)
    cv2.fillPoly(m,[np.array(poly)-[x0,y0]],1)
    for s in strokes: cv2.polylines(m,[np.array(s)-[x0,y0]],False,1,5)
    m[:2]=0;m[-2:]=0;m[:,:2]=0;m[:,-2:]=0
    cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);a=((m==1)|(m==3)).astype(np.uint8)
    finish(name,c,cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),3)
gc("a_gift.png",(62,322,192,452),[(80,345),(165,342),(182,385),(178,430),(120,442),(76,425),(70,380)])
gc("a_bag.png",(738,322,862,456),[(765,368),(850,372),(838,445),(748,432)],[[(783,372),(786,348),(800,334),(818,334),(832,346),(835,374)]])
p=np.zeros((560,1800,3),np.uint8);p[:]=(200,60,200);x=0
for n in("a_title","a_gift","a_bag"):
    b=cv2.imread(n+".png",-1);b=cv2.resize(b,None,fx=.6 if n=="a_title" else 1,fy=.6 if n=="a_title" else 1);al=b[...,3:]/255.
    H,W=b.shape[:2];p[:H,x:x+W]=b[...,:3]*al+p[:H,x:x+W]*(1-al);x+=W
cv2.imwrite("cuts.png",p[:360,:x])
