#!/usr/bin/env python3
"""Punteggio foto/modello per i fotogrammi del video (prova realistica del patio).

Uso: python3 tools/punteggio_confronto.py <cartella con i render *-modello.png> [--frames data/video/patio/frames] [--n 8]
Per ogni fotogramma confronta la foto vera con il render dalla stessa posa e stampa due numeri (0-100, più alto = più simile):
  struttura: somiglianza dei contorni (SSIM sui gradienti sfocati), insensibile alla texture e al colore;
  colore:    distanza media di colore a bassa risoluzione (CIE Lab), sensibile a tinte e luce.
Scrive anche punteggio.csv e, per i peggiori, una mappa di differenza (foto | modello | dove sbaglia). Non valuta il giudizio estetico:
dice dove guardare per primo. Le foto restano in locale (data/ è in .gitignore).
"""
import sys,os,glob,csv,argparse
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter,sobel

def carica(p,size):
    return np.asarray(Image.open(p).convert('RGB').resize(size,Image.BILINEAR),dtype=np.float32)/255

def lab(rgb):
    # sRGB -> Lab (D65), senza dipendenze extra
    a=np.where(rgb>.04045,((rgb+.055)/1.055)**2.4,rgb/12.92)
    M=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]])
    xyz=a@M.T/np.array([.95047,1,1.08883])
    f=np.where(xyz>.008856,np.cbrt(xyz),7.787*xyz+16/116)
    return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)

def grad(g):
    g=gaussian_filter(g,1.5);return np.hypot(sobel(g,0),sobel(g,1))

def ssim(a,b,c1=1e-4,c2=9e-4,s=3):
    ma,mb=gaussian_filter(a,s),gaussian_filter(b,s)
    va,vb=gaussian_filter(a*a,s)-ma*ma,gaussian_filter(b*b,s)-mb*mb;cv=gaussian_filter(a*b,s)-ma*mb
    return ((2*ma*mb+c1)*(2*cv+c2))/((ma*ma+mb*mb+c1)*(va+vb+c2))

def punteggi(foto,modello):
    W,H=180,320
    A,B=carica(foto,(W,H)),carica(modello,(W,H))
    ga,gb=grad(A.mean(-1)),grad(B.mean(-1));n=max(ga.max(),gb.max(),1e-6)
    struttura=float(np.clip(ssim(ga/n,gb/n).mean(),0,1))*100
    la,lb=lab(A),lab(B);de=np.sqrt(((la-lb)**2).sum(-1))
    colore=float(np.clip(1-de.mean()/50,0,1))*100
    return struttura,colore,de

def main():
    ap=argparse.ArgumentParser();ap.add_argument('cartella');ap.add_argument('--frames',default='data/video/patio/frames');ap.add_argument('--n',type=int,default=8);ap.add_argument('--pose',default='data/video/patio/pose.json')
    o=ap.parse_args();righe=[];mappe={}
    import json
    pose=json.load(open(o.pose))['pose'] if os.path.exists(o.pose) else {}
    def dubbia(k):
        # posa non credibile: camera sotto 50 cm dal pavimento, o fuori dal patio (x -2,3..2,4; z -4,7..3,4): il punteggio non dice nulla sul modello
        if k+'.jpg' not in pose:return False
        c=np.array(pose[k+'.jpg']).reshape(4,4).T[:3,3];return c[1]<.5 or not(-2.3<c[0]<2.4 and -4.7<c[2]<3.4)
    for m in sorted(glob.glob(os.path.join(o.cartella,'f*-modello.png'))):
        k=os.path.basename(m).split('-')[0];foto=os.path.join(o.frames,k+'.jpg')
        if not os.path.exists(foto):continue
        s,c,de=punteggi(foto,m);righe.append((k,round(s,1),round(c,1),round((s+c)/2,1),dubbia(k)));mappe[k]=(foto,m,de)
    righe.sort(key=lambda r:r[3])
    with open(os.path.join(o.cartella,'punteggio.csv'),'w',newline='') as f:
        w=csv.writer(f);w.writerow(['fotogramma','struttura','colore','totale','posa_dubbia']);w.writerows(righe)
    buone=[r for r in righe if not r[4]];dub=[r for r in righe if r[4]]
    print('fotogramma  struttura  colore  totale   (dal peggiore, solo pose credibili)')
    for r in buone[:o.n]:print(f'{r[0]:10}  {r[1]:8}  {r[2]:6}  {r[3]:6}')
    print(f'media su {len(buone)} fotogrammi: struttura {np.mean([r[1] for r in buone]):.1f}, colore {np.mean([r[2] for r in buone]):.1f}, totale {np.mean([r[3] for r in buone]):.1f}')
    if dub:print(f'{len(dub)} fotogrammi con posa dubbia, esclusi dai numeri: '+' '.join(r[0] for r in dub))
    # foglio dei peggiori: foto | modello | errore di colore
    peggiori=[r[0] for r in buone[:o.n]];w,h=180,320
    img=Image.new('RGB',(w*3,h*len(peggiori)))
    for i,k in enumerate(peggiori):
        foto,m,de=mappe[k];a=Image.open(foto).convert('RGB').resize((w,h));b=Image.open(m).convert('RGB').resize((w,h))
        e=np.clip(de/40,0,1);heat=np.stack([e*255,(1-np.abs(e*2-1))*180,(1-e)*120],-1).astype(np.uint8)
        img.paste(a,(0,i*h));img.paste(b,(w,i*h));img.paste(Image.fromarray(heat),(2*w,i*h))
    img.save(os.path.join(o.cartella,'peggiori.jpg'),quality=85)
main()
