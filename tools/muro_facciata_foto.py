import cv2,numpy as np
from PIL import Image
p='/home/user/mappa-ex-convento/';k=1.5;w0,h0=791,2333;pw=.75
F=cv2.imread(p+'data/foto-facciate/out/IMG_3755_flip.jpg');H=np.load(p+'data/foto-facciate/out/fac_IMG_3755_flip_.8.npy')
W2,H2=int(w0*k),int(h0*k);S=np.diag([k,k,1.])
f=cv2.warpPerspective(F,S@H,(W2,H2),flags=cv2.INTER_CUBIC).astype(np.float32)
cv=cv2.erode(cv2.warpPerspective(np.full(F.shape[:2],255,np.uint8),S@H,(W2,H2),flags=cv2.INTER_NEAREST),np.ones((9,9),np.uint8))
# --- ombra
L=cv2.GaussianBlur(f.mean(2),(0,0),12);L8=np.clip(L,0,255).astype(np.uint8)
yy,xx=np.mgrid[0:H2,0:W2]
valido=(cv>0)&(yy>int(250*k))        # il cielo e il cornicione non contano
t,_=cv2.threshold(L8[valido],0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)
t=t*1.22;sh=((L8<t)&valido).astype(np.uint8)
sh=cv2.morphologyEx(sh,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));sh=cv2.morphologyEx(sh,cv2.MORPH_CLOSE,np.ones((21,21),np.uint8))
d=cv2.dilate(sh,np.ones((51,51),np.uint8));e=cv2.erode(sh,np.ones((51,51),np.uint8))
bs=(sh>0)&(e==0)&valido;bl=(sh==0)&(d>0)&valido
g=np.array([np.median(f[...,c][bl])/np.median(f[...,c][bs]) for c in range(3)])**pw;print('soglia',t,'gain',g,bl.sum(),bs.sum())
m=cv2.GaussianBlur(sh.astype(np.float32),(0,0),12)[...,None]
f=f*(1+m*(g-1))
gr=f.mean(2,keepdims=True);f=gr+(f-gr)*.9
rgb=np.clip(f,0,255).astype(np.uint8)
def box(x0,y0,x1,y1):return [int(v*k) for v in (x0,y0,x1,y1)]
def clone(dst,src):
    global rgb
    x0,y0,x1,y1=box(*dst);sx0,sy0,sx1,sy1=box(*src)
    d=rgb[sy0:sy1,sx0:sx1].copy();d=cv2.resize(d,(x1-x0,y1-y0))
    mk=np.full(d.shape[:2],255,np.uint8);mk[:10]=mk[-10:]=0;mk[:,:10]=mk[:,-10:]=0
    rgb=cv2.seamlessClone(d,rgb,mk,((x0+x1)//2,(y0+y1)//2),cv2.NORMAL_CLONE)
clone((85,2215,185,2328),(205,2215,305,2328))              # secchio
clone((350,1640,575,1860),(120,1640,345,1860))             # bandiera
clone((0,1950,45,2330),(52,1950,97,2330))                  # anta e scala a pioli a sinistra
clone((480,1860,791,2333),(45,1860,329,2333))              # cactus, parapetto, sedie, persona
a=cv.copy()
a[(yy<(20+xx/k*.115+8)*k)]=0                                # sopra il bordo del muro: cielo
a=cv2.erode(a,np.ones((5,5),np.uint8))
out=np.dstack([cv2.cvtColor(rgb,cv2.COLOR_BGR2RGB),a]);Image.fromarray(out).save(p+'prova/texture/muro_facciata.webp','WEBP',quality=78,method=6)
bg=Image.new('RGBA',(W2,H2),(255,0,255,255));bg.alpha_composite(Image.fromarray(out));bg.convert('RGB').resize((w0,h0)).save(p+'data/foto-facciate/out/fac_finale.jpg')
