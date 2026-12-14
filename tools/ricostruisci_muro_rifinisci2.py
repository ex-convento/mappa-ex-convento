# python ricostruisci_muro_rifinisci2.py <immagine.png> <uscita.png> '<json>'
# json (+ "poligoni": zone da tagliare date come liste di [a,y]; "ombra": true corregge l'ombra del sole):  {"a0":.., "ymax":.., "step":.005, "riempi":[[a0,a1,y0,y1],...], "taglia":[[a0,a1,y0,y1],...], "sat":.6, "lum":1.2}
# riempi = zone dove c'è un oggetto 3D davanti al muro: si riempiono per inpaint dal muro attorno; taglia = zone senza foto (trasparenti)
import cv2,numpy as np,sys,json
src,out=sys.argv[1],sys.argv[2];C=json.loads(sys.argv[3])
im=cv2.imread(src);H,W=im.shape[:2];st=C.get('step',.005);a0=C['a0'];ymax=C['ymax'];SAT=C.get('sat',.6);LUM=C.get('lum',1.2)
cov=~(np.all(im==128,axis=-1)|np.all(im==0,axis=-1))
def sl(r):
    a,b,y0,y1=r;return (slice(max(0,int((ymax-y1)/st)),min(H,int((ymax-y0)/st)+1)),slice(max(0,int((a-a0)/st)),min(W,int((b-a0)/st)+1)))
# copia: [a0,a1,y0,y1,sa0,sy0] incolla (sfumando i bordi) il pezzo di muro che parte da (sa0,sy0); serve per togliere oggetti dalla foto senza macchie
for a,b,y0,y1,sa,sy in C.get('copia',[]):
    d=sl([a,b,y0,y1]);r=sl([sa,sa+(b-a),sy,sy+(y1-y0)])
    h_=min(d[0].stop-d[0].start,r[0].stop-r[0].start);w_=min(d[1].stop-d[1].start,r[1].stop-r[1].start)
    mk=np.ones((h_,w_),np.float32);e=min(30,h_//3,w_//3)
    for i in range(e):v=(i+1)/(e+1);mk[i,:]=np.minimum(mk[i,:],v);mk[-1-i,:]=np.minimum(mk[-1-i,:],v);mk[:,i]=np.minimum(mk[:,i],v);mk[:,-1-i]=np.minimum(mk[:,-1-i],v)
    t=im[d[0].start:d[0].start+h_,d[1].start:d[1].start+w_];im[d[0].start:d[0].start+h_,d[1].start:d[1].start+w_]=(t*(1-mk[...,None])+im[r[0].start:r[0].start+h_,r[1].start:r[1].start+w_]*mk[...,None]).astype(np.uint8)
fill=np.zeros((H,W),bool);cut=np.zeros((H,W),bool)
for r in C.get('riempi',[]):fill[sl(r)]=True
for r in C.get('taglia',[]):cut[sl(r)]=True
for pg in C.get('poligoni',[]):
    pts=np.array([[(a-a0)/st,(ymax-y)/st] for a,y in pg],np.int32);tmp=np.zeros((H,W),np.uint8);cv2.fillPoly(tmp,[pts],1);cut|=tmp.astype(bool)
fill&=cov
sm=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA);fm=cv2.dilate(cv2.resize(fill.astype(np.uint8),(W//4,H//4),interpolation=cv2.INTER_NEAREST),np.ones((5,5)))
# i pixel non coperti non devono sporcare l'inpaint: si riempiono prima con la media
sm[~cv2.resize(cov.astype(np.uint8),(W//4,H//4),interpolation=cv2.INTER_NEAREST).astype(bool)]=np.median(im[cov],axis=0).astype(np.uint8)
inp=cv2.GaussianBlur(cv2.inpaint(sm,fm,9,cv2.INPAINT_TELEA),(0,0),2)
big=cv2.resize(inp,(W,H),interpolation=cv2.INTER_CUBIC)
fb=cv2.GaussianBlur(cv2.resize(fm,(W,H),interpolation=cv2.INTER_NEAREST).astype(np.float32),(0,0),4)[...,None]
im=(im*(1-fb)+big*fb).astype(np.uint8)
M=(cov&~cut)
M=cv2.erode(M.astype(np.uint8),np.ones((7,7)),1)
al=cv2.GaussianBlur(M.astype(np.float32),(0,0),5)
f=im.astype(np.float32)/255;lum=f.mean(-1)
if C.get('ombra'):
    # l'ombra del sole c'è già nel modello: si toglie dalla foto. Soglia di Otsu sulla luminanza sfocata, poi guadagno per canale
    # misurato in due fasce ai lati del bordo (così il contenuto del muro non pesa)
    L=cv2.GaussianBlur(lum,(0,0),3);v=(L[M>0]*255).astype(np.uint8);thr=cv2.threshold(v.reshape(-1,1),0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)[0]/255
    sh=((L<thr)&(M>0)).astype(np.uint8);k=np.ones((9,9),np.uint8);sh=cv2.morphologyEx(cv2.morphologyEx(sh,cv2.MORPH_OPEN,k),cv2.MORPH_CLOSE,k)
    b1=cv2.dilate(sh,np.ones((41,41)))&(1-sh)&(M>0);b2=sh&cv2.dilate(1-sh,np.ones((41,41)))
    b1&=~cv2.dilate(sh&~cv2.erode(sh,np.ones((9,9))),np.ones((1,1)))
    gain=np.array([np.median(f[...,c][b1.astype(bool)])/max(np.median(f[...,c][b2.astype(bool)]),.02) for c in range(3)]);print('ombra: soglia',round(float(thr),3),'guadagno',gain.round(2),'px',int(sh.sum()))
    ms=cv2.GaussianBlur(sh.astype(np.float32),(0,0),4)[...,None]
    f=np.clip(f*(1+(gain-1)*ms),0,1);lum=f.mean(-1)
m=cv2.GaussianBlur(M.astype(np.float32),(0,0),120)+1e-3
bl=cv2.GaussianBlur(lum*M,(0,0),120)/m
f=np.clip(f*((bl.mean()/np.maximum(bl,.05))**.8)[...,None],0,1)
g=f.mean(-1,keepdims=True);f=np.clip((g+(f-g)*SAT)*LUM,0,1)
cv2.imwrite(out,np.dstack([(f*255).astype(np.uint8),(al*255).astype(np.uint8)]));print('ok',W,H)
