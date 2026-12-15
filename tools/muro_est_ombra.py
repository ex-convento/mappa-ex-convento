import cv2,numpy as np,sys
from PIL import Image
p='/home/user/mappa-ex-convento/';k=1.5;pw=float(sys.argv[1]);sat=float(sys.argv[2])
A=np.array(Image.open(p+'data/foto-facciate/out/muro_est_vecchio.webp').convert('RGBA'));h,w=A.shape[:2]
F=cv2.imread(p+'data/foto-facciate/IMG_3752.jpg');H=np.load(p+'data/foto-facciate/out/est_IMG_3752_.6.npy')
S=np.diag([k,k,1.]);W2,H2=int(w*k),int(h*k)
im=cv2.warpPerspective(F,S@H,(W2,H2),flags=cv2.INTER_CUBIC)
cov=cv2.erode(cv2.warpPerspective(np.full(F.shape[:2],255,np.uint8),S@H,(W2,H2),flags=cv2.INTER_NEAREST),np.ones((9,9),np.uint8))
f=im.astype(np.float32)
L=cv2.GaussianBlur(f.mean(2),(0,0),9);L8=np.clip(L,0,255).astype(np.uint8)
t,_=cv2.threshold(L8[cov>0],0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)
sh=((L8<t)&(cov>0)).astype(np.uint8)
sh=cv2.morphologyEx(sh,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));sh=cv2.morphologyEx(sh,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
d=cv2.dilate(sh,np.ones((41,41),np.uint8));e=cv2.erode(sh,np.ones((41,41),np.uint8))
band_sh=(sh>0)&(e==0);band_lit=(sh==0)&(d>0)&(cov>0)
band_lit[:int(70*k)]=False;band_sh[:int(70*k)]=False
g=np.array([np.median(f[...,c][band_lit])/np.median(f[...,c][band_sh]) for c in range(3)])**pw;print('gain',g)
m=cv2.GaussianBlur(sh.astype(np.float32),(0,0),10)[...,None]
f=f*(1+m*(g-1))
gr=f.mean(2,keepdims=True);f=gr+(f-gr)*sat
rgb=cv2.cvtColor(np.clip(f,0,255).astype(np.uint8),cv2.COLOR_BGR2RGB)
a=cov.copy()
def R(x0,y0,x1,y1):cv2.rectangle(a,(int(x0*k),int(y0*k)),(int(x1*k),int(y1*k)),0,-1)
R(0,0,1351,52);R(0,0,45,1105);R(1315,0,1351,1105);R(0,1070,1351,1105);R(680,1000,1351,1105)
cv2.fillPoly(a,[(np.array([[590,975],[1345,572],[1351,1105],[590,1105]])*k).astype(np.int32)],0)
a=cv2.erode(a,np.ones((5,5),np.uint8))
out=np.dstack([rgb,a]);Image.fromarray(out).save(p+'prova/texture/muro_est.webp','WEBP',quality=78,method=6)
bg=Image.new('RGBA',(W2,H2),(255,0,255,255));bg.alpha_composite(Image.fromarray(out));bg.convert('RGB').resize((1351,1105)).save(p+'data/foto-facciate/out/est_finale.jpg')
