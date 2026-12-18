"""Texture dei quattro muri e della volta della zona forni dalle foto di Francesco (18 dicembre 2026, giro 56).
Uso: python3 tools/forni_da_foto.py <cartella delle foto> [cartella di uscita, di norma prova/texture]
Foto attese nella cartella (non vanno su GitHub, restano a Francesco): lungo_forni.jpg, lungo_pezzi.jpg, arco.jpg, portone.jpg, volta.jpg.

Geometria (coordinate dello scan forni.json): x da −3,5 (arco verso il patio) a 3,5 (portone), z da −2,1 (forni) a 2,1 (pezzi).
Imposta della volta a 3,0 m (rapporto 3/7 dell'intonaco nelle foto dei muri lunghi), chiave a 5,2 m (lunetta della foto
dell'arco, con l'arco di 2,40 × 3,58 m misurato nel patio): volta a botte appena acuta, due archi di raggio R con i centri
a ±c dal mezzo sull'imposta (tangente verticale all'imposta, spigolo leggero in chiave come nella foto della volta).
Stime da foto, da controllare con un metro: vedi docs/stanze/zona-forni.md.

- muri lunghi: omografia dai quattro angoli dell'intonaco (pavimento e imposta) a 7,0 × 3,0 m;
- testate: in orizzontale lineare (arco: i fili dell'arco; portone: scala stimata), in verticale a tratti fino all'imposta,
  sopra colonna per colonna dall'imposta al bordo della lunetta nella foto (così la lunetta della foto combacia con la volta);
- volta: srotolata (colonne = x, righe = arco s dalla parete dei pezzi a quella dei forni). Al centro la foto della volta
  (fotocamera grandangolare ricavata dai bordi delle lunette, PARAMETRI_VOLTA), ai lati le fasce sopra l'imposta prese
  dalle foto dei muri lunghi (fotocamera con focale fissa da grandangolo, posa dall'omografia del muro). Dove nessuna
  foto arriva si specchia il bordo. Le foto hanno luce diversa: le fasce dei muri si portano al colore medio della volta."""
import sys,os,numpy as np,cv2
from PIL import Image

D=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else 'prova/texture'
IMP,HK,W2=3.0,5.2,2.1
_r=HK-IMP;C_AC=(_r*_r-W2*W2)/(2*W2);R_AC=W2+C_AC
def vy(z):return IMP+np.sqrt(np.maximum(0,R_AC*R_AC-(np.abs(z)+C_AC)**2))
print('volta: R %.4f c %.4f'%(R_AC,C_AC))
K=280  # pixel per metro dei muri
def leggi(n):return cv2.imread(os.path.join(D,n))
def salva(nome,img,alfa=None):
    rgb=cv2.cvtColor(img,cv2.COLOR_BGR2RGB);im=Image.fromarray(np.dstack([rgb,alfa]) if alfa is not None else rgb)
    im.save(os.path.join(OUT,nome),'WEBP',quality=82,method=6);print(nome,im.size)

# ---------- muri lunghi: [sx-alto, dx-alto, dx-basso, sx-basso]; dir: +1 se a sinistra nella foto c'è x = −3,5 ----------
MURI={'forni':dict(file='lungo_forni.jpg',px=[(322,446),(2340,431),(2368,1305),(300,1302)],z=-W2,dir=1),
      'pezzi':dict(file='lungo_pezzi.jpg',px=[(245,414),(2460,386),(2465,1290),(250,1276)],z=W2,dir=-1)}
F_UW=1000.  # focale del grandangolo (circa 104° in orizzontale su 2576 pixel)
def camera(m,W,H):
    d=m['dir'];Hm=cv2.getPerspectiveTransform(np.float32([(-3.5*d,IMP),(3.5*d,IMP),(3.5*d,0),(-3.5*d,0)]),np.float32(m['px']))
    Kc=np.array([[F_UW,0,W/2],[0,F_UW,H/2],[0,0,1.]]);A=np.linalg.inv(Kc)@Hm
    A/=np.sqrt(np.linalg.norm(A[:,0])*np.linalg.norm(A[:,1]))
    if A[2,2]<0:A=-A
    U,_,Vt=np.linalg.svd(np.stack([A[:,0],A[:,1],np.cross(A[:,0],A[:,1])],1));Rm=U@Vt
    t=A[:,2]-m['z']*Rm[:,2];return Kc@np.hstack([Rm,t[:,None]]),Hm
def proietta(Pm,X):
    q=(Pm@np.vstack([X.T,np.ones(len(X))])).T;return q[:,0]/q[:,2],q[:,1]/q[:,2]
CAM={}
for k,m in MURI.items():
    F=leggi(m['file']);H,W=F.shape[:2];Pm,Hm=camera(m,W,H);CAM[k]=(F,Pm)
    w,h=int(7.0*K),int(IMP*K)
    a=(np.arange(w)+.5)/K;yy=IMP-(np.arange(h)+.5)/K   # a dall'inizio del muro (x = −3,5), righe dall'alto
    A,Y=np.meshgrid(a,yy);X=-3.5+A
    u,v=proietta(Pm,np.stack([X.ravel(),Y.ravel(),np.full(X.size,m['z'])],1))
    out=cv2.remap(F,u.reshape(h,w).astype(np.float32),v.reshape(h,w).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    # la texture va da x = −3,5 (a sinistra) a 3,5 per tutti e due i muri: si campiona la foto nel punto vero del muro
    salva(f'forni_muro_{k}.webp',out)

# ---------- testate: u = z + 2,1 (da z = −2,1 a 2,1); in orizzontale x foto = x0 + pend·u ----------
TESTATE={
 # foto verso −x: a destra −z. Fili dell'arco (faccia del muro) a 343 e 1128 px, cioè u 3,32 e 0,92
 'arco':dict(file='arco.jpg',x=((343,3.32),(1128,.92)),v=[(0,2190),(IMP,1180),(3.58,940)],
   lun=[(45,1180),(55,1000),(75,900),(95,800),(125,700),(175,600),(250,500),(500,420),(725,380),(950,420),(1110,500),(1195,600),(1250,700),(1300,800),(1330,900),(1360,1000),(1380,1100),(1395,1180)]),
 # foto verso +x: a destra +z. Centro della lunetta a 670 px, 330 px/m (stima: la foto non arriva agli spigoli)
 'portone':dict(file='portone.jpg',x=((670,2.1),(670+330,3.1)),v=[(0,1995),(IMP,1995-IMP*346)],
   lun=[(0,880),(35,788),(105,613),(175,525),(350,350),(665,193),(980,298),(1138,438),(1260,613),(1330,788),(1401,900)])}
HT=HK  # altezza della texture delle testate
for k,t in TESTATE.items():
    F=leggi(t['file']);(x1,u1),(x2,u2)=t['x'];pend=(x2-x1)/(u2-u1)
    w,h=int(2*W2*K),int(HT*K);u=(np.arange(w)+.5)/K;xf=x1+(u-u1)*pend
    lun=np.array(t['lun'],float);i=np.argmin(lun[:,1])
    sx,dx=lun[:i+1],lun[i:]
    yout=np.where(xf<=lun[i,0],np.interp(xf,sx[:,0],sx[:,1]),np.interp(xf,dx[:,0],dx[:,1]))
    cima=vy(u-W2)
    mx=np.tile(xf.astype(np.float32),(h,1));my=np.zeros((h,w),np.float32)
    hh=HT-(np.arange(h)+.5)/K
    for j in range(w):
        pv=[p for p in t['v'] if p[0]<=IMP]
        if len(t['v'])>2 and cima[j]>t['v'][2][0]+.05:   # filo dell'arco: pieno dove la volta passa ben sopra, sfuma verso i lati
            (h3,y3),yi=t['v'][2],t['v'][1][1];wq=np.clip((cima[j]-3.9)/.5,0,1)
            pv.append((h3,wq*y3+(1-wq)*(yi+(h3-IMP)/(cima[j]-IMP)*(yout[j]-yi))))
        if cima[j]>pv[-1][0]+.01:pv.append((cima[j],yout[j]))
        pv=np.array(pv);my[:,j]=np.interp(np.minimum(hh,cima[j]),pv[:,0],pv[:,1])
    out=cv2.remap(F,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    alfa=((hh[:,None]<=cima[None,:]+.02)*255).astype(np.uint8)
    salva(f'forni_muro_{k}.webp',out,alfa)

# ---------- volta srotolata ----------
zz=np.linspace(-W2,W2,8001);yy=vy(zz);sc=np.concatenate([[0],np.cumsum(np.hypot(np.diff(zz),np.diff(yy)))]);S=sc[-1]/2;sc-=S
print('mezzo arco della volta %.3f m'%S)
KV=170;w,h=int(round(7.0*KV)),int(round(2*S*KV))
xs=-3.5+(np.arange(w)+.5)/KV;ss=S-(np.arange(h)+.5)/KV     # righe dall'alto: s = +S (pezzi, z = 2,1) fino a −S (forni)
X,SS=np.meshgrid(xs,ss);Z=np.interp(SS,sc,zz);Y=vy(Z)
# foto della volta: grandangolo a proiezione equidistante (r = f·θ·(1 + k2·θ²)), ricavato dai bordi delle lunette.
# In alto nella foto c'è l'arco (−x), a destra +z: nel modello del calcolo in alto +x e a destra −z, quindi x e z si girano
PARAMETRI_VOLTA=dict(f=1103.9,xc=.51,zc=-.201,hc=1.5,a=-.038,b=-.025,g=-.079,k2=.4)
def proietta_volta(P,f,xc,zc,hc,a,b,g,k2):
    from scipy.spatial.transform import Rotation as Rot
    d=(P-np.array([xc,hc,zc]))@Rot.from_euler('xyz',[a,b,g]).as_matrix().T
    Xc,Yc,Zc=-d[:,2],d[:,0],d[:,1];r=np.hypot(Xc,Yc);th=np.arctan2(r,Zc);rr=f*th*(1+k2*th*th)
    return 725+rr*Xc/np.maximum(r,1e-9),1288-rr*Yc/np.maximum(r,1e-9)
FV=leggi('volta.jpg');HV,WV=FV.shape[:2]
u,v=proietta_volta(np.stack([-X.ravel(),Y.ravel(),-Z.ravel()],1),**PARAMETRI_VOLTA);u=u.reshape(h,w);v=v.reshape(h,w)
volta=cv2.remap(FV,u.astype(np.float32),v.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
# valida: dentro la foto e lontana dall'intonaco delle lunette (bordi misurati sulla foto, 25 px di margine)
TOP=np.array([(0,50),(100,100),(200,145),(300,195),(400,228),(500,252),(600,268),(660,272),(700,268),(750,262),(800,245),(900,205),(1000,160),(1100,110),(1200,60),(1300,15),(1450,-60)],float)
BOT=np.array([(0,2900),(250,2576),(400,2420),(500,2350),(600,2310),(700,2285),(750,2283),(800,2290),(900,2310),(1000,2350),(1100,2420),(1200,2520),(1250,2576),(1450,2900)],float)
okv=(u>=2)&(u<WV-2)&(v>=2)&(v<HV-2)&(v>np.interp(u,TOP[:,0],TOP[:,1])+25)&(v<np.interp(u,BOT[:,0],BOT[:,1])-25)
# fasce sopra l'imposta dalle foto dei muri lunghi
fasce=[];oks=[]
for k,lato in(('pezzi',1),('forni',-1)):
    F,Pm=CAM[k];H,W=F.shape[:2];uu,vv=proietta(Pm,np.stack([X.ravel(),Y.ravel(),Z.ravel()],1));uu=uu.reshape(h,w);vv=vv.reshape(h,w)
    fasce.append(cv2.remap(F,uu.astype(np.float32),vv.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32))
    oks.append((uu>=2)&(uu<W-2)&(vv>=2)&(vv<H-2)&(SS*lato>0))
# raccordo: ogni foto pesa secondo la distanza dal proprio bordo (0 sul bordo, pieno a 0,45 m); dove si sovrappongono la volta
# vince al centro e le fasce vicino all'imposta. I colori delle fasce si portano a quelli della volta nella zona comune
def peso(o):return np.clip(cv2.distanceTransform(o.astype(np.uint8),cv2.DIST_L2,5)/KV/.45,0,1)
wv=peso(okv);acc=volta*wv[...,None];pes=wv.copy()
for f,o in zip(fasce,oks):
    sov=o&okv
    if sov.sum()>100:
        g=volta[sov].mean(0)/np.maximum(f[sov].mean(0),1);f*=g;print('fascia: guadagno',g.round(3))
    wf=peso(o)*(1-wv)**2;acc+=f*wf[...,None];pes+=wf
ok=pes>1e-3;img=np.where(ok[...,None],acc/np.maximum(pes,1e-3)[...,None],0)
# dove non arriva niente: in ogni colonna i buchi si riempiono specchiando le righe valide sopra e sotto (metà ciascuna)
for j in range(w):
    c=ok[:,j]
    if c.all() or not c.any():continue
    i=0
    while i<h:
        if c[i]:i+=1;continue
        q=i
        while q<h and not c[q]:q+=1
        for k in range(i,q):
            su=i-1-(k-i) if i>0 else None;giu=q+(q-1-k) if q<h else None
            usa=su if (giu is None or (su is not None and k-i<(q-i)/2)) else giu
            img[k,j]=img[min(max(usa,0),h-1),j]
        i=q
# luce uniforme: le foto hanno vignettatura e luce diversa; la luce la fa il motore. Si toglie per il 75% la variazione
# lenta di luminosità (sfocatura di circa 0,5 m), restano le pietre e le loro differenze di colore
L=img.mean(2);B=cv2.GaussianBlur(L,(0,0),.5*KV);img*=((L.mean()/np.maximum(B,1))**.75)[...,None]
salva('forni_volta.webp',np.clip(img,0,255).astype(np.uint8))
