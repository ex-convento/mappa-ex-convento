"""Uso: muro_da_foto_ritoccata.py <foto> <vecchio.webp> <out.webp> <affine.npy> <flip 0/1> <fattore_scala> [tagli_m x4 px_per_m_vecchio]
Compone la texture di un muro dalla foto ritoccata di Francesco (15 dicembre 2026), già frontale.
Uso: python3 muro_da_foto_ritoccata.py <foto> <vecchio.webp> <out.webp> <px_per_m> <w_m> <h_m> <tx> <ty> [flip] [cut_top_m cut_l cut_r cut_bottom]
La foto viene solo traslata (stessa scala per x e y, px_per_m) sul quadro del muro: X = px + tx, Y = py + ty.
Dove la foto non arriva resta la texture precedente (scalata), sfumando il bordo."""
import sys,cv2,numpy as np
from PIL import Image
foto,vec,out,aff=sys.argv[1:5];flip=sys.argv[5]=='1';k2=float(sys.argv[6]);cuts=[float(x) for x in sys.argv[7:11]] if len(sys.argv)>=11 else [.31,.27,.22,.21]
pxm=float(sys.argv[11]) if len(sys.argv)>11 else 1   # px/m dell'atlante vecchio, per i tagli in metri
A0=Image.open(vec);W,H=int(A0.size[0]*k2),int(A0.size[1]*k2);k=pxm*k2
F=cv2.imread(foto)
if flip:F=F[:,::-1].copy()
A=np.array(Image.open(vec).convert('RGBA'));A=cv2.resize(A,(W,H),interpolation=cv2.INTER_CUBIC)
base=cv2.cvtColor(A[...,:3],cv2.COLOR_RGB2BGR).astype(np.float32);ba=A[...,3].astype(np.float32)/255
M=(np.load(aff)*k2).astype(np.float32);P=cv2.warpAffine(F,M,(W,H),flags=cv2.INTER_LINEAR).astype(np.float32)
cov=cv2.warpAffine(np.full(F.shape[:2],255,np.uint8),M,(W,H),flags=cv2.INTER_NEAREST)
cov=cv2.erode(cov,np.ones((5,5),np.uint8)).astype(np.float32)/255
# sfumatura del bordo della foto (60 px)
d=cv2.distanceTransform((cov>0).astype(np.uint8),cv2.DIST_L2,5);w=np.clip(d/60,0,1)[...,None]
# aggiusta colore della foto verso la vecchia texture nella fascia di sovrapposizione
ov=(cov>0)&(ba>.9)&(d>10)&(d<200)
if ov.sum()>5000:
    g=np.array([np.median(base[...,c][ov])/max(np.median(P[...,c][ov]),1) for c in range(3)]);g=np.ones(3);print('gain',np.round(g,3))
else:g=np.ones(3)
P=P*g
rgb=P*w+base*(1-w)
alpha=np.where(cov>0,1.0,0)*w[...,0]+ba*(1-w[...,0])
alpha=np.maximum(alpha,np.where(cov>0,1,0)*w[...,0])
ct,cl,cr,cb=cuts
a=alpha.copy();a[:int(ct*k)]=0;a[:,:int(cl*k)]=0;a[:,W-int(cr*k):]=0;a[H-int(cb*k):]=0
out_im=np.dstack([cv2.cvtColor(np.clip(rgb,0,255).astype(np.uint8),cv2.COLOR_BGR2RGB),(a*255).astype(np.uint8)])
Image.fromarray(out_im).save(out,'WEBP',quality=78,method=6)
bg=np.full((H,W,3),(255,0,255),np.uint8);m=(a[...,None]);prev=(out_im[...,:3]*m+bg*(1-m)).astype(np.uint8)
Image.fromarray(prev).resize((W//2,H//2)).save(out.replace('.webp','_prev.jpg'))
print(W,H,'ok')
