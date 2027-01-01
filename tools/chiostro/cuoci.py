"""Stende le foto dello scan sulle carte di modello.py e scrive il Chiostro della mappa: prova/modelli/chiostro/ (forma) e prova/texture/chiostro_*.webp.
Uso dalla radice: python3 tools/chiostro/cuoci.py [nomi che iniziano per…]  — serve data/captures-in/chiostro/ (mai su GitHub) e: pip install embreex xatlas shapely mapbox_earcut scipy opencv-python
1 aggancio: ogni punto si sposta lungo la normale sulla superficie vera della mesh (media larga), così la foto cade giusta;
2 esposizione: un guadagno per foto e per colore, risolto insieme su tutti i punti visti da più foto (luce vera, continua tra cortile e portico);
3 colore largo dalla media delle foto, dettaglio dalla foto migliore; 4 tono: il portico si apre un po', i bianchi sono bianchi.
Le foto con persone sono escluse; di quelle con le gambe in basso si usa la parte alta."""
import sys,os,json,pickle,zlib;sys.path.insert(0,os.path.dirname(__file__))
import numpy as np,cv2
from scipy import ndimage as nd
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
import modello as mo
CASA='data/captures/chiostro-cottura';os.makedirs(CASA,exist_ok=True)
SENZA={228,229,230,231,261};GAMBE=set(range(128,134))|{137};W0,H0=1080,1440
def mesh():
    f=open('data/captures-in/chiostro/Room/mesh/room-0.ply','rb')
    while f.readline().strip()!=b'end_header':pass
    V=np.fromfile(f,np.dtype([(n,'<f4') for n in 'x y z nx ny nz cov'.split()]+[(n,'u1') for n in ('r','g','b','in')]),1091461)
    F=np.fromfile(f,np.dtype([('n','u1'),('i','<u4',3),('c','u1')]),2020435)['i'].astype(np.int32)
    M=np.array(D['transform']['worldToRoom'],float).reshape(4,4).T
    return (np.stack([V['x'],V['y'],V['z']],1)@M[:3,:3].T+M[:3,3]).astype(np.float32),F
D=json.load(open('data/scans/chiostro.json'))
def scena(V,F):
    s=rtcore_scene.EmbreeScene();TriangleMesh(s,np.asarray(V,np.float32),np.asarray(F,np.int32));return s
class Foto:
    def __init__(s,i):
        p=D['photos'][i];f=np.array(p['forward']);u=np.array(p['up']);f/=np.linalg.norm(f);r=np.cross(f,u);r/=np.linalg.norm(r)
        s.i,s.C,s.f,s.r,s.u=i,np.array(p['position']),f,r,np.cross(r,f);s.fy=H0/2/np.tan(np.radians(p['fovY'])/2);s.blur=p.get('blurPixels') or 2
        s.g=np.zeros(3,np.float32);s.ymax=H0*.74 if i in GAMBE else H0-5;s._im=None
    @property
    def im(s):
        if s._im is None:s._im=cv2.resize(cv2.imread('data/captures-in/chiostro/Room/photos/%04d.jpg'%s.i),(W0,H0),interpolation=cv2.INTER_AREA)
        return s._im
    def proietta(s,P):
        rel=P-s.C;z=rel@s.f
        with np.errstate(all='ignore'):return W0/2+s.fy*(rel@s.r)/z,H0/2-s.fy*(rel@s.u)/z,z,rel
    def pesa(s,P,N,oggetto=False):
        """peso di ogni punto (0 = non visto)"""
        px,py,z,rel=s.proietta(P);d=np.linalg.norm(rel,axis=-1);cos=-(rel*N).sum(-1)/np.maximum(d,1e-6)
        ok=(z>.15)&(px>5)&(px<W0-5)&(py>5)&(py<s.ymax)&(cos>(.34 if oggetto else .14))&(d<16);w=np.zeros(d.shape,np.float32);k=np.flatnonzero(ok)
        if len(k)<4:return w
        dk=d.ravel()[k];dr=(rel.reshape(-1,3)[k]/dk[:,None]).astype(np.float32);o=np.repeat(s.C[None].astype(np.float32),len(k),0)
        if oggetto:t=OGG.run(o,dr,query='DISTANCE');vis=t>dk-.02-.004*dk
        else:
            t=VERA.run(o,dr,query='DISTANCE');vis=t>dk-.07-.012*dk
            vis&=(OGG.run(o,dr,query='DISTANCE')>dk-.035)&(GONF.run(o,dr,query='DISTANCE')>dk-.05)
        vis&=ARC.run(o,dr,query='DISTANCE')>dk-.13
        bordo=np.clip(np.minimum.reduce([px,W0-px,py,s.ymax-py]).ravel()[k]/200,.02,1)
        q=np.clip(cos.ravel()[k],0,1)**2/np.maximum(dk,.45)**1.6*bordo/(1+s.blur*.3);w.ravel()[k]=np.where(vis,q,0);return w
    def colore(s,P):
        px,py,z,_=s.proietta(P);c=cv2.remap(s.im,px.astype(np.float32),py.astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        return LOG[c]+s.g
t=np.arange(256)/255.;LOG=np.log(np.where(t<=.04045,t/12.92,((t+.055)/1.055)**2.4)+.0015).astype(np.float32)
def aggancia(c,P,N,passo):
    """spostamento lungo la normale verso la mesh vera, liscio"""
    if c.aggancio<=0:return P
    a=c.aggancio;Ps=P[::passo,::passo];Ns=N[::passo,::passo];sh=Ps.shape[:2];p=(Ps+Ns*a).reshape(-1,3).astype(np.float32);n=-Ns.reshape(-1,3).astype(np.float32)
    t=VERA.run(p,n,query='DISTANCE').reshape(sh);off=np.where(t<2*a,a-t,np.nan)
    if np.isfinite(off).mean()<.03:return P
    ok=np.isfinite(off).astype(float);s=max(1.5,.22*c.k/passo);o=np.where(ok>0,off,0);m=np.nanmedian(off)
    o=np.where(ok>0,np.clip(o,m-.07,m+.07),0);g=lambda q:nd.gaussian_filter(q,s);l=(g(o)+.02*m)/(g(ok)+.02)
    return P+N*cv2.resize(l.astype(np.float32),(P.shape[1],P.shape[0]),interpolation=cv2.INTER_LINEAR)[...,None]
def griglia(c,f=1):
    w,h=max(3,int(np.ceil(c.W*c.k*f))),max(3,int(np.ceil(c.H*c.k*f)));P,N,m=c.punti(w,h);return P,N,m
def esposizioni(carte):
    f=CASA+'/guadagni.npy'
    if os.path.exists(f) and '--espo' not in sys.argv:
        for p,g in zip(FOTO,np.load(f)):p.g=g.astype(np.float32)
        return
    PP,NN=[],[]
    for c in carte:
        if c.colore or c.oggetto:continue
        P,N,m=griglia(c,min(1,9/c.k));P=aggancia(c,P,N,1);m=m&(np.arange(m.size).reshape(m.shape)%1==0);PP.append(P[m]);NN.append(N[m])
    P=np.vstack(PP);N=np.vstack(NN);print('punti per le esposizioni',len(P));I,J,L,W=[],[],[],[]
    for j,p in enumerate(FOTO):
        w=p.pesa(P,N);k=np.flatnonzero(w>0)
        if len(k)==0:continue
        px,py,_,_=p.proietta(P[k]);im=cv2.GaussianBlur(p.im,(0,0),5);c=im[np.clip(py.astype(int),0,H0-1),np.clip(px.astype(int),0,W0-1)];s=(c.max(1)<246)&(c.min(1)>6);k=k[s];I.append(k);J.append(np.full(len(k),j));L.append(LOG[c[s]]);W.append(np.sqrt(w[k]))
    I,J,L,W=map(np.concatenate,(I,J,L,W));n=len(P);g=np.zeros((len(FOTO),3));R=np.ones(len(I))
    for giro in range(120):
        w=W*R;a=np.stack([np.bincount(I,w*(L[:,k]+g[J,k]),n) for k in range(3)],1)/np.maximum(np.bincount(I,w,n),1e-9)[:,None]
        e=a[I]-L-g[J];dg=np.stack([np.bincount(J,w*e[:,k],len(FOTO)) for k in range(3)],1)/(np.bincount(J,w,len(FOTO))+2)[:,None];g+=1.5*dg;g-=g.mean(0);R=1/(1+(np.abs(e).mean(1)/.18)**2)
    print('scarto medio',np.abs(e).mean(),'guadagni',g.min(0),g.max(0));np.save(f,g)
    for p,q in zip(FOTO,g):p.g=q.astype(np.float32)
def riempi(L,ok,pezze=True):
    """buchi: tono dai vicini (piramide), dettaglio da un pezzo vero della stessa carta"""
    if ok.all() or not ok.any():return L
    i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);v=L[i[0],i[1]];g=lambda q,s:cv2.GaussianBlur(q,(0,0),s);h,w=ok.shape
    d=nd.distance_transform_edt(~ok);base=v.copy()
    for s in (3,8,20,45):
        m=(d>s*.6)
        if m.any():b=g(v,s);base[m]=b[m]
    bl=g(np.where(ok[...,None],L,v),6);det=np.where(ok[...,None],L-bl,0);dok=cv2.erode(ok.astype(np.uint8),np.ones((9,9)))>0;out=np.where(ok[...,None],L,base);fatto=ok.copy()
    if not pezze:
        r=np.random.default_rng(3).normal(0,.07,ok.shape).astype(np.float32);out=out+(cv2.GaussianBlur(r,(0,0),2)*3*(~ok))[...,None];return out.astype(np.float32)
    for p in (40,80,140,220,330,470,640):
        for dx,dy in ((p,0),(-p,0),(0,p),(0,-p)):
            if fatto.all():break
            M=np.float32([[1,0,dx],[0,1,dy]]);s=cv2.warpAffine(det,M,(w,h));so=cv2.warpAffine(dok.astype(np.uint8),M,(w,h),flags=cv2.INTER_NEAREST)>0;m=~fatto&so;out[m]+=s[m]*.85;fatto|=m
    return out
def stendi(c):
    P,N,m=griglia(c);h,w=m.shape
    if c.piatto:return np.zeros((h,w,3),np.float32),np.zeros((h,w),bool),None
    if c.colore:
        out=np.empty((h,w,3),np.float32);b=np.array(c.colore[::-1],np.uint8);out[:]=LOG[np.arange(256)][b];return out,np.ones((h,w),bool),None
    st=max(1,min(4,min(h,w)//6));P=aggancia(c,P,N,st) if not c.oggetto else P;Ps,Ns=P[::st,::st],N[::st,::st];T=[]
    for p in FOTO:
        if c.foto and p.i not in c.foto:continue
        q=p.pesa(Ps,Ns,c.oggetto)
        if c.atlante in ('portico','cortile') and not c.oggetto and '_sp' not in c.nome and bool(DENTRO(p.C))!=(c.atlante=='portico'):q=q*.03
        if (q>0).sum()>max(3,.002*q.size):T.append((p,q))
    if not T:return np.zeros((h,w,3),np.float32),np.zeros((h,w),bool),None
    T.sort(key=lambda e:-e[1].sum());T=T[:70];Q=np.stack([q for _,q in T]);cop=(Q>0).mean((1,2));vis=Q.max(0)>0
    S=Q*(1+.8*cop/cop.max())[:,None,None];S=np.stack([cv2.GaussianBlur(q,(0,0),1.2)*(q0>0) for q,q0 in zip(S,Q)]);chi=S.argmax(0)
    if min(chi.shape)>=5:chi=cv2.medianBlur(chi.astype(np.uint8),5)
    num=np.zeros((h,w,3),np.float32);den=np.zeros((h,w),np.float32);det=np.zeros((h,w,3),np.float32);som=np.zeros((h,w),np.float32);su=lambda q:cv2.resize(q.astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR);sg=max(1.5,.07*c.k)
    mx=Q.max(0)
    for j,(p,q) in enumerate(T):
        usa=(q>.28*mx)&(q>0);mia=(chi==j)&(q>0)
        if not usa.any() and not mia.any():continue
        L=p.colore(P);b=su(np.where(usa,(q/np.maximum(mx,1e-9))**2,0));num+=L*b[...,None];den+=b
        if mia.any():a=cv2.GaussianBlur(su(mia),(0,0),max(1,st))*(su(q>0)>.5);det+=a[...,None]*(L-cv2.GaussianBlur(L,(0,0),sg));som+=a
    ok=(den>1e-4)&(su(vis)>.5);med=num/np.maximum(den,1e-6)[...,None];o=ok.astype(np.float32);base=cv2.GaussianBlur(np.where(ok[...,None],med,0),(0,0),sg)/np.maximum(cv2.GaussianBlur(o,(0,0),sg),1e-4)[...,None]
    if c.chiave is not None:
        o2=ok&c.chiave(base+det/np.maximum(som,1e-3)[...,None]);o2=cv2.morphologyEx(o2.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0;ok=cv2.erode(o2.astype(np.uint8),np.ones((3,3)))>0 if min(h,w)>30 else o2
    out=np.where(ok[...,None],base+det/np.maximum(som,1e-3)[...,None],0);return out.astype(np.float32),ok&True,None
def tutto(prefissi=()):
    global VERA,OGG,FOTO,ARC,GONF
    mo.CARTE.clear();mo.architettura()
    if hasattr(mo,'oggetti'):mo.oggetti()
    V,F=mesh();VERA=scena(V,F);FOTO=[Foto(i) for i in range(len(D['photos'])) if i not in SENZA];C=mo.CARTE
    for c in C:
        if hasattr(c,'prepara'):c.prepara(V,F)
    unisci=lambda L,g=0:scena(np.vstack([o[0]+o[1]*g for o in L]),np.vstack([o[3]+a for o,a in zip(L,np.cumsum([0]+[len(o[0]) for o in L]))]))
    OGG=unisci([c.maglia() for c in C if c.oggetto and c.proxy in (False,'tutti')]);og=[c.maglia() for c in C if c.oggetto]
    GONF=unisci(og,.022)   # gonfiati: il bordo degli oggetti non si stampa su muri e pavimenti
    C=[c for c in C if not c.proxy]
    ar=[c.maglia() for c in C if not c.oggetto];n=np.cumsum([0]+[len(o[0]) for o in ar]);ARC=scena(np.vstack([o[0] for o in ar]),np.vstack([o[3]+a for o,a in zip(ar,n)]))
    esposizioni(C);R={}
    f=CASA+'/carte.pkl'
    if prefissi and os.path.exists(f):R=pickle.load(open(f,'rb'))
    for c in C:
        if prefissi and c.nome in R and not c.nome.startswith(tuple(prefissi)):continue
        L,ok,_=stendi(c)
        if c.ripeti:
            h=L.shape[0];r=lambda y:int(round((c.b1-y)/(c.b1-c.b0)*h));a,b=r(c.ripeti[1]),r(c.ripeti[0]);n=b-a;j=0
            while a>0:
                j+=1;m=min(n,a);L[a-m:a]=L[b-m:b][:,::-1] if j%2 else L[b-m:b];ok[a-m:a]=ok[b-m:b][:,::-1] if j%2 else ok[b-m:b];b-=m if 0 else 0;a-=m
        R[c.nome]=(L.astype(np.float16),np.packbits(ok),ok.shape,float(ok.mean()))
        if c.W*c.H>3 or ok.mean()<.5:print(c.nome,ok.shape,'visto %.0f%%'%(100*ok.mean()),flush=True)
    R={c.nome:R[c.nome] for c in C};pickle.dump(R,open(f,'wb'));return C,R
if 0:tutto([a for a in sys.argv[1:] if not a.startswith('--')])

# ---------- tono: la luce vera (cortile 25 volte più chiaro del portico) si apre come fa l'occhio; il bianco dei muri resta bianco ----------
apre=lambda I:-1.55*(1-np.exp(I/1.7));DENTRO=lambda P:(P[...,2]>mo.SUD_I(P[...,0])-.08)|(P[...,0]<mo.OV_I(P[...,2])+.08)|(P[...,0]>mo.ES_I(P[...,2])-.08)
lum=lambda L:L[...,0]*.1+L[...,1]*.6+L[...,2]*.3
def finisci(C,R):
    from scipy.spatial import cKDTree
    PP,LL=[],[]
    for c in C:
        if c.atlante=='portico' and not c.colore and not c.nome.startswith(('pav','sc_','porta')):
            L,ok,sh,_=R[c.nome];L=L.astype(np.float32);ok=np.unpackbits(ok)[:sh[0]*sh[1]].reshape(sh)>0;P,N,m=c.punti(sh[1],sh[0]);p=max(2,int(c.k*.1));k=(ok&m)[::p,::p];q=P[::p,::p][k];l=lum(cv2.GaussianBlur(L,(0,0),p*.7)[::p,::p][k])+(.45 if c.nome.startswith('v') else 0);d=DENTRO(q);PP.append(q[d]);LL.append(l[d])
    PP=np.vstack(PP);LL=np.concatenate(LL);T=cKDTree(PP);print('luce del portico',np.percentile(LL,[5,50,95]))
    def luce(P):
        sh=P.shape[:2];st=max(1,min(sh)//40);Q=P[::st,::st];d,i=T.query(Q.reshape(-1,3),120);w=np.exp(-(d/.55)**2)+1e-9;I=(w*LL[i]).sum(1)/w.sum(1);I=np.minimum(I,-.6).reshape(Q.shape[:2]);return cv2.resize(I.astype(np.float32),(sh[1],sh[0]),interpolation=cv2.INTER_LINEAR)
    gruppi={};out={}
    for c in C:
        if c.oggetto:
            L,ok,sh,_=R[c.nome];o=np.unpackbits(ok)[:sh[0]*sh[1]].reshape(sh)>0
            if o.sum()>20:gruppi.setdefault(c.nome.split('_')[0],[]).append(L[o].astype(np.float32)[::max(1,o.sum()//400)])
    gruppi={k:np.median(np.vstack(v),0) for k,v in gruppi.items()}
    for c in C:
        L,ok,sh,_=R[c.nome];L=L.astype(np.float32);ok=np.unpackbits(ok)[:sh[0]*sh[1]].reshape(sh)>0;P,N,m=c.punti(sh[1],sh[0]);ok=ok&m if not c.colore else ok
        pochi=ok.mean()<(.12 if c.oggetto else .03)
        if c.tinta is not None and ok.mean()<.35:L=np.broadcast_to(np.array(c.tinta[::-1],np.float32),L.shape).copy()+ombra(c,P,N)[...,None]
        elif pochi:
            g=gruppi.get(c.nome.split('_')[0]);b=g if g is not None else np.array([-.2,-.3,-.45] if not DENTRO(P).mean()>.5 else [-3.4,-3.1,-2.95]);L=np.broadcast_to(b.astype(np.float32),L.shape).copy()+ombra(c,P,N)[...,None]
        elif ('_sp' in c.nome or '_ls' in c.nome) and c.atlante=='cortile':
            # spalle degli archi piccoli, intonaco liscio: la luce vera, mediata lungo l'arco
            o=ok.astype(np.float32);B=0;W_=0
            for sx,sy,q in ((.18,.07,1),(.5,.12,.05),(1.5,.4,.002)):g=lambda v:cv2.GaussianBlur(v,(0,0),sigmaX=sx*c.k,sigmaY=sy*c.k);B=B+q*g(L*o[...,None]);W_=W_+q*g(o)
            M_=(B/np.maximum(W_,1e-9)[...,None]).astype(np.float32)
            if '_sp' in c.nome and c.P[:,:,1].max()>2.4:   # archi alti: le spalle sono intonaco, sotto l'arco la pietra della foto
                a=np.clip((P[...,1]-1.75)/.35,0,1)[...,None];L=(M_*(1-a)+riempi(L,ok,False)*a).astype(np.float32)
            elif '_ls' in c.nome:L=M_+np.clip(np.where(ok[...,None],L-cv2.GaussianBlur(L,(0,0),3),0),-.15,.15)
            else:L=M_
        else:L=riempi(L,ok,c.strato!='nicchia' and not c.nome.startswith('oltre'))
        if c.nome.startswith(('m_sud','m_est','sud_i','est_i','ovest_i','m_nordest')):   # muri bianchi del portico: via le ombre finte dei pilastri, restano cartelli, prese e lampade
            W2=L
            for sg in (.25,.55):W2=cv2.GaussianBlur(W2,(0,0),sg*c.k)
            D_=L-W2;q=np.abs(lum(D_));L=W2+D_*np.clip(.25+(q-.55)/.45,.25,1)[...,None]
        if c.nome.startswith('pav'):   # riflessi del cielo sul pavimento lucido: non bruciati
            W2=cv2.GaussianBlur(L,(0,0),.45*c.k);x=cv2.GaussianBlur(np.maximum(lum(L-W2)-.15,0).astype(np.float32),(0,0),.05*c.k);L=L-.8*x[...,None];L=L+(lum(L)[...,None]+np.array([-.16,.0,.12])-L)*np.clip(x/.7,0,.6)[...,None]
        if c.nome.endswith('_e0'):
            a=(P[...,1]>2.35)&m;l=lum(L);o=(a&(np.abs(l-np.median(l[a]))<.30)).astype(np.float32);b=0;W_=0
            for sg,q in ((.12,1),(.5,.01),(1.5,.0001)):b=b+q*cv2.GaussianBlur(L*o[...,None],(0,0),c.k*sg);W_=W_+q*cv2.GaussianBlur(o,(0,0),c.k*sg)
            b=b/np.maximum(W_,1e-9)[...,None];a=(np.clip((P[...,1]-2.3)/.5,0,1)*np.clip((3.84-P[...,1])/.06,0,1))[...,None];L=(L*(1-a)+(b+np.clip(L-b,-.06,.06))*a).astype(np.float32)
        L=L.astype(np.float32)
        if c.colore:out[c.nome]=np.broadcast_to(np.array(c.colore[::-1],np.uint8),L.shape).copy();continue
        if '_sp' in c.nome and c.atlante=='cortile':   # le spalle degli archi sono intonaco liscio: tono largo vero, dettaglio solo leggero
            b=cv2.GaussianBlur(L,(0,0),max(2,c.k*.10));m_=.12 if c.P[:,:,1].max()<2.4 else .35;L=b+np.clip(L-b,-m_,m_)
        if '_sp' in c.nome and c.nome.split('_')[0] in ('sud','ovest','est'):
            g=np.interp((np.arange(sh[0])+.5)/sh[0]*c.v[-1],[c.v[2],c.v[-1]],[0,1])[:,None];I=luce(P)*g
        elif '_ls' in c.nome:I=luce(P)*(1-(np.arange(sh[0])+.5)/sh[0])[:,None]*.55
        else:
            d=DENTRO(P).astype(np.float32);I=luce(P)*d if d.any() else d
        if c.nome.startswith(('chiesa','alto','ovest_alto','sud_alto','corn')):   # i muri alti prendono più cielo: la foto li brucia, qui si riportano al tono del muro basso
            l=lum(L);b=cv2.GaussianBlur(l,(0,0),max(2,c.k*.8));L=L-np.maximum(b+(.42 if c.nome[0]=='c' else 1.0 if c.nome in ('alto_est0','alto_sud') else .6),0)[...,None]*.95
        elif c.atlante=='cortile':b=cv2.GaussianBlur(lum(L),(0,0),max(2,c.k*.35));L=L-np.maximum(b+.02,0)[...,None]*.85
        elif c.atlante=='portico':b=cv2.GaussianBlur(lum(L)-I,(0,0),max(2,c.k*.3));L=L-np.maximum(b-(.25 if not c.nome.startswith('pav') else -.75),0)[...,None]*(.75 if not c.nome.startswith('pav') else .9)
        if not c.colore and c.atlante in ('portico','cortile') and '_sp' not in c.nome:
            b=cv2.GaussianBlur(L,(0,0),max(1.5,c.k*.06));L=b+(L-b)*(1.35 if c.nome.startswith(('v_','pav','vest_v')) else 1.12)
        w=np.clip((I+2.6)/2.2,0,1)[...,None];L=L+(apre(I)-I)[...,None]+w*np.array([-.13,-.02,.11])+(1-w)*np.array([.0,0,.0])-.36
        v=np.exp(L);v=np.where(v>.55,.55+.45*(1-np.exp(-(v-.55)/.45)),v);v=np.where(v<=.0031308,12.92*v,1.055*np.maximum(v,1e-6)**(1/2.4)-.055);out[c.nome]=(np.clip(v,0,1)*255+.5).astype(np.uint8)
    return out
def ombra(c,P,N):
    """chiaroscuro semplice per i pezzi che nessuna foto ha visto"""
    return (N[...,1]*.28-.12).astype(np.float32)
def affila(I,q,s=.9):
    a=I.astype(np.float32);return np.clip(a+q*(a-cv2.GaussianBlur(a,(0,0),s)),0,255).astype(np.uint8)
def impacca(C,imm,W,tel=1.0):
    """riquadri in un'immagine larga W, a ripiani"""
    n=3;L=sorted(C,key=lambda c:-imm[c.nome].shape[0]);x=y=h=0;pos={};rip=[]
    for c in L:
        a,b=imm[c.nome].shape[1]+2*n,imm[c.nome].shape[0]+2*n;r=next((r for r in rip if r[2]+a<=W and b<=r[1]),None)
        if r is None:r=[y,b,0];y+=b;rip.append(r)
        pos[c.nome]=(r[2]+n,r[0]+n);r[2]+=a
    H=int(np.ceil(y/4)*4);I=np.zeros((H,W,3),np.uint8)
    for c in L:
        q=cv2.copyMakeBorder(imm[c.nome],n,n,n,n,cv2.BORDER_REPLICATE);X,Y=pos[c.nome];I[Y-n:Y-n+q.shape[0],X-n:X-n+q.shape[1]]=q
    return I,pos
LARGO={'cortile':2560,'portico':2560,'alto':1280,'oggetti':2048}
alza=lambda x:mo.F_POR(x)-.015   # il pavimento vero sale verso est; nella mappa i pavimenti sono tutti alla stessa quota
def esporta(C,imm):
    os.makedirs('prova/modelli/chiostro',exist_ok=True);buf=bytearray();pezzi=[];tot=0;A={}
    for at in LARGO:
        L=[c for c in C if c.atlante==at];I,pos=impacca(L,imm,LARGO[at]);H,W=I.shape[:2];A[at]=(I,pos);q=84 if at=='oggetti' else 80;I=affila(I,.55);cv2.imwrite(f'prova/texture/chiostro_{at}.webp',I,[cv2.IMWRITE_WEBP_QUALITY,q]);f=.78 if at!='oggetti' else .92
        cv2.imwrite(f'prova/texture/chiostro_{at}-tel.webp',affila(cv2.resize(I,None,fx=f,fy=f,interpolation=cv2.INTER_AREA),.5),[cv2.IMWRITE_WEBP_QUALITY,q-12]);print(at,I.shape,[os.path.getsize(f'prova/texture/chiostro_{at}{t}.webp')//1024 for t in ('','-tel')],'KB')
        for st in sorted({c.strato for c in L}):
            PP,NN,UU,TT=[],[],[],[];n=0
            for c in L:
                if c.strato!=st:continue
                P,N,uv,T=c.maglia();P=c.vero(P) if c.vero else P.copy();P=np.array(P);P[:,1]-=alza(P[:,0])*np.clip(1-(P[:,1]-4)/3,0,1);h,w=imm[c.nome].shape[:2];x,y=pos[c.nome]
                PP.append(P);NN.append(N);UU.append(np.c_[(x+np.clip(uv[:,0]*w,.5,w-.5))/W,1-(y+np.clip(uv[:,1]*h,.5,h-.5))/H]);TT.append(T+n);n+=len(P)
            P,N,U,T=map(np.vstack,(PP,NN,UU,TT));
            if at=='cortile':g=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);l=np.linalg.norm(g,axis=1);r=(g*N[T].mean(1)).sum(1)<-.9*l;T[r]=T[r][:,::-1]   # una scheggia girata al contrario lasciava righe grigie sul muro
            o=P.min(0);d=np.maximum(np.ptp(P,axis=0),1e-6);off=len(buf);buf+=np.round((P-o)/d*65535).astype('<u2').tobytes();buf+=b'\0'*(-len(buf)%4);a=len(buf);buf+=np.round(U*65535).astype('<u2').tobytes();b=len(buf);buf+=np.round(N*127).astype('i1').tobytes();buf+=b'\0'*(-len(buf)%4);i=len(buf);buf+=T.astype('<u4' if len(P)>65535 else '<u2').tobytes();buf+=b'\0'*(-len(buf)%4)
            pezzi.append(dict(atlante=at,strato=st,v=len(P),t=len(T),o=[round(float(x),4) for x in o],d=[round(float(x),5) for x in d],pos=off,uv=a,nor=b,ind=i));tot+=len(T)
    open('prova/modelli/chiostro/chiostro.bin','wb').write(buf);json.dump(pezzi,open('prova/modelli/chiostro/chiostro.json','w'));print('triangoli',tot,'forma KB',len(buf)//1024);return A
def rivedi(C,imm,ids,w=450,h=600,f='/tmp/shots/riv.png'):
    """controllo: foto sopra, modello sotto, dallo stesso punto"""
    M=[c.maglia() for c in C];n=np.cumsum([0]+[len(m[0]) for m in M]);sc=scena(np.vstack([m[0] for m in M]),np.vstack([m[3]+a for m,a in zip(M,n)]));nt=np.cumsum([0]+[len(m[3]) for m in M]);S=np.zeros((2*h,w*len(ids),3),np.uint8);F={p.i:p for p in FOTO}
    for k,i in enumerate(ids):
        p=F[i];X,Y=np.meshgrid((np.arange(w)+.5)*W0/w-W0/2,(np.arange(h)+.5)*H0/h-H0/2);d=p.f+p.r*(X/p.fy)[...,None]-p.u*(Y/p.fy)[...,None];d=(d/np.linalg.norm(d,axis=-1,keepdims=True)).reshape(-1,3).astype(np.float32);r=sc.run(np.repeat(p.C[None].astype(np.float32),len(d),0),d,output=1);t=r['primID'];im=np.full((w*h,3),(235,200,150),np.uint8);ci=np.searchsorted(nt,t,side='right')-1
        for c in np.unique(ci[t>=0]):
            q=np.flatnonzero((ci==c)&(t>=0));T=M[c][3][t[q]-nt[c]];uv=M[c][2];a,b=r['u'][q,None],r['v'][q,None];z=uv[T[:,0]]*(1-a-b)+uv[T[:,1]]*a+uv[T[:,2]]*b;I=imm[C[c].nome];im[q]=I[np.clip((z[:,1]*I.shape[0]).astype(int),0,I.shape[0]-1),np.clip((z[:,0]*I.shape[1]).astype(int),0,I.shape[1]-1)]
        S[:h,k*w:k*w+w]=cv2.resize(p.im,(w,h),interpolation=cv2.INTER_AREA);S[h:,k*w:k*w+w]=im.reshape(h,w,3);cv2.putText(S,str(i),(k*w+6,24),0,.8,(0,0,255),2)
    cv2.imwrite(f,S)
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('--')];C,R=tutto(a);imm=finisci(C,R)
    for x in sys.argv:
        if x.startswith('--vedi='):
            for j,g in enumerate(x[7:].split('/')):rivedi(C,imm,[int(i) for i in g.split(',')],f=f'/tmp/shots/riv{j}.png')
    if '--no' not in sys.argv:esporta(C,imm)
