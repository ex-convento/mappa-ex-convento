# pareti imbiancate (giro 210): la luce di oggi sui muri, senza muffa, scrostature e macchie. È tutta sfumata, quindi basta un'immagine piccola
import json,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,map_coordinates as mc,percentile_filter as pf,binary_dilation as bd
PM=48;GE=json.load(open('geo.json'));W={'N':(13,0,0,3.3),'S':(10,0,160,3.3),'E':(12,0,320,5.3),'O':(11,256,320,5.3)};LATO=576
def piano(k,P):
    if k=='E':return (P-[4.335,0,-2.449])@[.9497,0,-.3131],(P[:,2]+2.449)/.9497
    return {'N':(P[:,2]-2.449,P[:,0]),'S':(P[:,2]+2.449,P[:,0]),'O':(P[:,0]+5.95,P[:,2])}[k]
INFO={}
for l in('giorno','notte'):
    pag=[np.asarray(Image.open(f'muri-{l}-{n}.png').convert('RGB')).astype(np.float32) for n in(0,1)]+[np.asarray(Image.open(f'tex-{l}-2.png').convert('RGB')).astype(np.float32)]
    A=np.zeros((LATO,LATO,3),np.float32)+235
    for k,(i,ox,oy,H) in W.items():
        g=GE[i];P=np.array(g['pos']).reshape(-1,3);U=np.array(g['uv']).reshape(-1,2)/65535*4096;I=np.array(g['idx']).reshape(-1,3);st=np.array(g['st']);d,s=piano(k,P);ok=[t for t in I if abs(d[t]).max()<.03]
        s0=min(s[t].min() for t in ok);s1=max(s[t].max() for t in ok);w=int(np.ceil((s1-s0)*PM));h=int(H*PM);X,Y=np.meshgrid(s0+(np.arange(w)+.5)/PM,H-(np.arange(h)+.5)/PM);im=np.zeros((h,w,3),np.float32);c=np.zeros((h,w),bool)
        for t in ok:
            q=np.c_[s[t],P[t][:,1],np.ones(3)]
            if abs(np.linalg.det(q))<1e-4:continue
            b=np.linalg.solve(q.T,np.stack([X.ravel(),Y.ravel(),np.ones(X.size)])).reshape(3,h,w);m=(b>-.01).all(0);uv=np.tensordot(U[t].T,b[:, m],1);pg=pag[int(st[t[0]])]
            for z in range(3):im[...,z][m]=mc(pg[...,z],[uv[1]-.5,uv[0]-.5],order=1,mode='nearest')
            c|=m
        lin=(im/255)**2.2;lum=lin.mean(-1);rif=pf(np.where(c,lum,0),80,size=(65,65));cr=(lin[...,0]-lin[...,2])/np.maximum(lum,.02);crr=np.median(cr[c])
        mac=c&((lum<.9*rif)|(abs(cr-crr)>.13));mac=bd(mac,iterations=3);buono=c&~mac
        L=np.zeros_like(lin);ww=np.zeros((h,w,1),np.float32)
        for sg,q in((9,1),(26,.02),(80,.0005)):
            L+=q*np.stack([G(lin[...,z]*buono,sg) for z in range(3)],-1);ww+=q*G(buono.astype(np.float32),sg)[...,None]
        L/=np.maximum(ww,1e-9);g1=L.mean(-1,keepdims=True);L=g1+(L-g1)*.8;med=np.median(L[c],0);L=np.minimum((med*.6+G(L,(22,22,0))*.4)*1.16,.93)
        # un filo d'ombra negli angoli e in basso, che la sfumatura toglie
        L*=1-.07*np.exp(-Y/.25)[...,None];L=G(L,(1,1,0));o=L**(1/2.2)*255
        A[oy:oy+h,ox:ox+w]=o[:LATO-oy,:LATO-ox];INFO[k]=dict(ox=ox,oy=oy,s0=round(float(s0),4),H=H,w=w,h=h);print(l,k,round(mac.sum()/c.sum(),3),w,h)
        Image.fromarray(np.vstack([np.where(c[...,None],im,0),np.where(c[...,None],o,0)]).astype(np.uint8)).save(f'../s/imb-{l}-{k}.png')
    Image.fromarray(A.clip(0,255).astype(np.uint8)).save(f'imbiancata-{l}.webp',quality=90)
print(json.dumps(INFO));import os;print([os.path.getsize(f'imbiancata-{l}.webp') for l in('giorno','notte')])
