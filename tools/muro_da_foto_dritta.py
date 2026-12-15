"""Texture di un muro dalla foto ritoccata e già frontale di Francesco, SENZA ruotarla né inclinarla (giro 30, 15 dicembre 2026).
In orizzontale la foto si stira a tratti tra punti di controllo (centro di finestre, porte, nicchie, in metri lungo il muro dall'inizio a0),
in verticale in modo uniforme dall'alto (cornicione = H) al basso (terra = 0). Dove la foto non arriva ai lati si specchia il bordo.
Uso: python3 muro_da_foto_dritta.py <foto> <out.webp> <flip 0/1> <larghezza_m> <H_m> <px_per_m> <Ytop> <Ybot> <X1:u1,X2:u2,...> [tagli x0:y0:x1:y1 in px della foto ...]"""
import sys,cv2,numpy as np
from PIL import Image
foto,out,flip,L,H,k,yt,yb,cp=sys.argv[1:10];L,H,k,yt,yb=float(L),float(H),float(k),float(yt),float(yb)
F=cv2.imread(foto)
tagli=[tuple(map(float,t.split(':'))) for t in sys.argv[10:]]
if flip=='1':F=F[:,::-1].copy()
P=sorted(tuple(map(float,c.split(':'))) for c in cp.split(','))   # (X foto, u metri)
X=np.array([p[0] for p in P]);U=np.array([p[1] for p in P])
W,Hh=int(round(L*k)),int(round(H*k))
u=(np.arange(W)+.5)/k
def inv(u):  # u (m) -> X foto, lineare a tratti, estrapolando con le pendenze dei tratti estremi
    x=np.interp(u,U,X)
    sl=(X[1]-X[0])/(U[1]-U[0]);sr=(X[-1]-X[-2])/(U[-1]-U[-2])
    x=np.where(u<U[0],X[0]+(u-U[0])*sl,x);x=np.where(u>U[-1],X[-1]+(u-U[-1])*sr,x);return x
mx=np.tile(inv(u).astype(np.float32),(Hh,1))
v=(np.arange(Hh)+.5)/k   # dall'alto, metri sotto il cornicione
my=np.tile((yt+v/H*(yb-yt)).astype(np.float32)[:,None],(1,W))
R=cv2.remap(F,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
a=np.full((Hh,W),255,np.uint8)
if tagli:
    for x0,y0,x1,y1 in tagli:
        m=(mx>=x0)&(mx<=x1)&(my>=y0)&(my<=y1);a[m]=0
rgb=cv2.cvtColor(R,cv2.COLOR_BGR2RGB)
Image.fromarray(np.dstack([rgb,a])).save(out,'WEBP',quality=80,method=6)
Image.fromarray(rgb).resize((W//3,Hh//3)).save(out.replace('.webp','_prev.jpg'))
# per i fori: stampa la funzione X foto -> u
def fwd(x):
    return float(np.interp(x,X,U)) if X[0]<=x<=X[-1] else (U[0]+(x-X[0])/((X[1]-X[0])/(U[1]-U[0])) if x<X[0] else U[-1]+(x-X[-1])/((X[-1]-X[-2])/(U[-1]-U[-2])))
import json;print(W,Hh,'ok')
