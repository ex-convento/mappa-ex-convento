# python atlante.py <asse x|z> <valore> <a0> <a1> <ymax> <out.png> : ricostruisce l'immagine di un muro (piano x=val o z=val) dai fotogrammi
import json,sys,glob,numpy as np,cv2
P=json.load(open('/home/user/mappa-ex-convento/data/video/patio/pose.json'))
asse,val,a0,a1,ymax,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),sys.argv[6]
zmin=float(sys.argv[8]) if len(sys.argv)>8 else 0
step=float(sys.argv[7]) if len(sys.argv)>7 else .008
W=int((a1-a0)/step);H=int((ymax-zmin)/step)
aa=a0+(np.arange(W)+.5)*step; yy=ymax-(np.arange(H)+.5)*step
A,Y=np.meshgrid(aa,yy)
X=np.zeros((H,W,3),np.float32)
if asse=='y': X[...,0]=A;X[...,2]=Y;X[...,1]=val
elif asse=='x': X[...,0]=val;X[...,2]=A
else: X[...,2]=val;X[...,0]=A
if asse!='y': X[...,1]=Y
f=P['h']/2/np.tan(np.radians(P['fov'])/2);w,h=P['w'],P['h']
nomi=sorted(P['pose'])[::1]
N=len(nomi);S=[];C=[]
for k in nomi:
    T=np.array(P['pose'][k]).reshape(4,4).T;R=T[:3,:3];c=T[:3,3]
    pc=(X-c)@R           # R^T (X-c) per ogni punto
    z=pc[...,2];ok=z<-0.2
    u=w/2+f*pc[...,0]/np.where(ok,-z,1);v=h/2-f*pc[...,1]/np.where(ok,-z,1)
    ok&=(u>8)&(u<w-8)&(v>8)&(v<h-8)
    d=X-c;dist=np.linalg.norm(d,axis=-1);cos=np.abs(d[...,{'x':0,'y':1,'z':2}[asse]])/dist
    ok&=(cos>float(__import__('os').environ.get('COSMIN','0')))
    sc=np.where(ok,cos**float(__import__('os').environ.get('COSP','2'))/np.maximum(dist,.3),0).astype(np.float32)
    if sc.max()<=0: continue
    img=cv2.imread(f'/home/user/mappa-ex-convento/data/video/patio/frames/{k}')
    col=cv2.remap(img,u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR).astype(np.float32)
    # esposizione: normalizza sulla media dei pixel validi
    S.append(sc);C.append(col.astype(np.uint8))
S=np.stack(S);C=np.stack(C);print(S.shape)
K=5;idx=np.argsort(-S,axis=0)[:K]      # i K migliori per pixel
best=np.take_along_axis(C,idx[...,None],axis=0)  # K,H,W,3
sb=np.take_along_axis(S,idx,axis=0)
res=np.median(best,axis=0).astype(np.uint8)
res[sb[0]<=0]=(128,128,128)
cv2.imwrite(out,res);print('ok',res.shape)
