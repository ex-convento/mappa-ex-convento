import cv2,numpy as np,sys
src,out=sys.argv[1],sys.argv[2];SAT=float(sys.argv[3]) if len(sys.argv)>3 else .6;LUM=float(sys.argv[4]) if len(sys.argv)>4 else 1.2
im=cv2.imread(src);H,W=im.shape[:2];st=.005;z0=-4.71;ymax=6.6
grigio=np.all(im==128,axis=-1)
nero=np.all(im==0,axis=-1)
cov=~(grigio|nero)
def z2x(z):return int((z-z0)/st)
def y2r(y):return int((ymax-y)/st)
M=cov.copy()
OG=np.zeros_like(cov)
for (za,zb,ya,yb) in [(-4.8,-2.3,0,1.95),(1.1,2.3,0,2.4),(2.65,3.5,0,3.4),(3.12,3.5,0,7),(-5,4,5.1,7)]:
    sl=(slice(max(0,y2r(yb)),y2r(ya)+1),slice(max(0,z2x(za)),z2x(zb)+1));OG[sl]=True
    if yb<5:continue
    M[sl]=False
fill=(OG&cov)
# zona di V, rete e pallet: si riempie con lo specchio del muro accanto (stessa grana), cucito senza stacco sul lato destro
ra,rb=y2r(1.95),min(H,y2r(0)+1);ca,cb=max(0,z2x(-4.8)),z2x(-2.3)+1
src=im[ra:rb,cb:cb+(cb-ca)][:,::-1].copy()
msk=np.zeros((rb-ra,cb-ca),np.float32);msk[:]=1;msk[:,:60]=np.linspace(0,1,60)[None];msk[:40]=np.minimum(msk[:40],np.linspace(0,1,40)[:,None])
im[ra:rb,ca:cb]=(im[ra:rb,ca:cb]*(1-msk[...,None])+src*msk[...,None]).astype(np.uint8)
fill[ra:rb,ca:cb]=False
sm=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA);fm=cv2.resize(fill.astype(np.uint8),(W//4,H//4),interpolation=cv2.INTER_NEAREST)
fm=cv2.dilate(fm,np.ones((5,5)))
inp=cv2.inpaint(sm,fm,9,cv2.INPAINT_TELEA);inp=cv2.GaussianBlur(inp,(0,0),3)
big=cv2.resize(inp,(W,H),interpolation=cv2.INTER_CUBIC)
fb=cv2.GaussianBlur(cv2.resize(fm,(W,H),interpolation=cv2.INTER_NEAREST).astype(np.float32),(0,0),5)[...,None]
im=(im*(1-fb)+big*fb).astype(np.uint8)
M=M|fill
M=cv2.erode(M.astype(np.uint8),np.ones((7,7)),1)
al=cv2.GaussianBlur(M.astype(np.float32),(0,0),6)
# illuminazione: appiattisce le variazioni lente (sole, ombre) senza toccare muffa e macchie
f=im.astype(np.float32)/255
lum=f.mean(-1)
m=cv2.GaussianBlur((M*1.).astype(np.float32),(0,0),120)+1e-3
bl=cv2.GaussianBlur(lum*M,(0,0),120)/m
corr=(bl.mean()/np.maximum(bl,.05))**.8
f=np.clip(f*corr[...,None],0,1)
g=f.mean(-1,keepdims=True);f=np.clip((g+(f-g)*SAT)*LUM,0,1)
rgba=np.dstack([(f*255).astype(np.uint8),(al*255).astype(np.uint8)])
cv2.imwrite(out,rgba);print(rgba.shape)
