import cv2,numpy as np
from PIL import Image
p='/home/user/mappa-ex-convento/';k=1.5;w0,h0=1618,1320
F=cv2.imread(p+'data/foto-facciate/out/IMG_3753_flip.jpg');H=np.load(p+'data/foto-facciate/out/giallo_f.5.npy')
W2,H2=int(w0*k),int(h0*k);S=np.diag([k,k,1.])
f=cv2.warpPerspective(F,S@H,(W2,H2),flags=cv2.INTER_CUBIC).astype(np.float32)
cv=cv2.erode(cv2.warpPerspective(np.full(F.shape[:2],255,np.uint8),S@H,(W2,H2),flags=cv2.INTER_NEAREST),np.ones((9,9),np.uint8))
m=cv>0;L=f.mean(2);bl=cv2.GaussianBlur(np.where(m,L,L[m].mean()).astype(np.float32),(0,0),150)
f=f*np.clip(L[m].mean()/np.maximum(bl,20),.7,1.4)[...,None]
gr=f.mean(2,keepdims=True);f=gr+(f-gr)*.85
rgb=np.clip(f,0,255).astype(np.uint8)
def box(x0,y0,x1,y1):return [int(v*k) for v in (x0,y0,x1,y1)]
def clone(dst,src,flip=False):
    global rgb
    x0,y0,x1,y1=box(*dst);sx0,sy0,sx1,sy1=box(*src)
    d=rgb[sy0:sy1,sx0:sx1].copy()
    if flip:d=d[:,::-1].copy()
    mk=np.full(d.shape[:2],255,np.uint8);mk[:8]=mk[-8:]=0;mk[:,:8]=mk[:,-8:]=0
    rgb=cv2.seamlessClone(d,rgb,mk,((x0+x1)//2,(y0+y1)//2),cv2.NORMAL_CLONE)
clone((0,1040,350,1320),(780,1040,1130,1320))
clone((350,1140,700,1320),(780,1140,1130,1320),True)
clone((1335,860,1560,1320),(900,860,1125,1320))
clone((675,1235,780,1312),(800,1235,905,1312))
clone((325,1215,395,1312),(420,1215,490,1312))
# cuore
mk=np.zeros(cv.shape,np.uint8);cv2.rectangle(mk,(int(222*k),int(878*k)),(int(305*k),int(948*k)),255,-1)
rgb=cv2.inpaint(rgb,mk,5,cv2.INPAINT_TELEA)
a=cv.copy()
cv2.rectangle(a,(int(1560*k),0),(W2,H2),0,-1)                                    # muro rosso a destra
yy,xx=np.mgrid[0:H2,0:W2];a[(xx>980*k)&(yy<(xx/k-980)*.105*k+4*k)]=0            # sopra il bordo del muro (cielo e palazzo dietro)
a=cv2.erode(a,np.ones((5,5),np.uint8));a[:int(3*k)]=0
out=np.dstack([cv2.cvtColor(rgb,cv2.COLOR_BGR2RGB),a]);Image.fromarray(out).save(p+'prova/texture/muro_giallo.webp','WEBP',quality=78,method=6)
bg=Image.new('RGBA',(W2,H2),(255,0,255,255));bg.alpha_composite(Image.fromarray(out));bg.convert('RGB').resize((1618,1320)).save(p+'data/foto-facciate/out/giallo_finale.jpg')
