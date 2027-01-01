"""Il Chiostro come superfici misurate sullo scan (metodo docs/METODO-SCAN.md): ogni pezzo è una "carta" con la sua forma e il suo riquadro in metri.
Coordinate vere dello scan (i muri non sono in squadra e il pavimento sale di 10 cm verso est); cuoci.py ci stende le foto e scrive il modello.
Carte: Foglio = griglia di punti (muri curvi, volte, vasi); Muro = piano verticale o qualsiasi con fori."""
import numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
import shapely, mapbox_earcut as earcut
CARTE=[]
V3=lambda *a:np.array(a,float)
cr2=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0]
class Carta:
    def __init__(s,nome,atlante,k,strato='base',aggancio=.16,colore=None,foto=None,vero=None,solo=None,tinta=None,oggetto=False,piatto=False,chiave=None,proxy=False,ripeti=None):
        s.nome,s.atlante,s.k,s.strato,s.aggancio,s.colore,s.foto,s.vero,s.solo,s.tinta,s.oggetto=nome,atlante,k,strato,aggancio,colore,foto,vero,solo,tinta,oggetto;s.piatto,s.chiave,s.proxy,s.ripeti=piatto,chiave,proxy,ripeti;CARTE.append(s)
class Foglio(Carta):
    """P[i,j]: i scende nell'immagine, j va a destra; verso: punto verso cui guarda, oppure +1/-1"""
    def __init__(s,nome,P,verso,atlante,k,**o):
        super().__init__(nome,atlante,k,**o);s.P=P=np.asarray(P,float)
        du=np.linalg.norm(np.diff(P,axis=1),axis=2).mean(0);dv=np.linalg.norm(np.diff(P,axis=0),axis=2).mean(1)
        s.u=np.r_[0,np.cumsum(np.maximum(du,1e-5))];s.v=np.r_[0,np.cumsum(np.maximum(dv,1e-5))];s.W,s.H=max(s.u[-1],.01),max(s.v[-1],.01)
        gu=np.gradient(P,axis=1);gv=np.gradient(P,axis=0);N=np.cross(gu,gv);l=np.linalg.norm(N,axis=2,keepdims=True)
        N=np.where(l>1e-12,N/np.maximum(l,1e-12),0)
        if (l<=1e-12).any():N[(l<=1e-12)[...,0]]=N[(l>1e-12)[...,0]].mean(0)
        if np.ndim(verso)==0:N*=verso;s.gira=verso<0
        else:
            d=((np.asarray(verso)-P)*N).sum();s.gira=d<0;N*=(-1 if s.gira else 1)
        s.N=N
    def maglia(s):
        m,n=s.P.shape[:2];i=np.arange(m*n).reshape(m,n);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel()
        T=np.r_[np.c_[a,b,d],np.c_[a,d,c]]
        if s.gira:T=T[:,::-1]
        P=s.P.reshape(-1,3);ar=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1);T=T[ar>1e-9]
        U,Vv=np.meshgrid(s.u/s.W,s.v/s.H);return P,s.N.reshape(-1,3),np.c_[U.ravel(),Vv.ravel()],T
    def punti(s,w,h):
        from scipy.interpolate import RegularGridInterpolator as R
        U,Vv=np.meshgrid((np.arange(w)+.5)/w*s.u[-1],(np.arange(h)+.5)/h*s.v[-1]);q=np.stack([Vv,U],-1)
        P=R((s.v,s.u),s.P,bounds_error=False,fill_value=None)(q);N=R((s.v,s.u),s.N,bounds_error=False,fill_value=None)(q);N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9);return P,N,np.ones((h,w),bool)
class Muro(Carta):
    """piano: o + a·ua + b·ub (b verso l'alto); pol: poligono shapely in (a, b)"""
    def __init__(s,nome,o,ua,ub,pol,verso,atlante,k,**opz):
        super().__init__(nome,atlante,k,**opz);s.o,s.ua,s.ub=map(lambda q:np.asarray(q,float),(o,ua,ub));s.pol=pol
        s.a0,s.b0,s.a1,s.b1=pol.bounds;s.W,s.H=(s.a1-s.a0)*np.linalg.norm(s.ua),(s.b1-s.b0)*np.linalg.norm(s.ub)
        n=np.cross(s.ua,s.ub);n/=np.linalg.norm(n);c=s.o+(s.a0+s.a1)/2*s.ua+(s.b0+s.b1)/2*s.ub;s.segno=1 if (np.asarray(verso)-c)@n>0 else -1;s.n=n*s.segno
    def maglia(s):
        pol=[s.pol] if s.pol.geom_type=='Polygon' else list(s.pol.geoms);PP,TT=[],[];k=0
        for p in pol:
            anelli=[np.array(p.exterior.coords)[:-1]]+[np.array(r.coords)[:-1] for r in p.interiors];v=np.vstack(anelli)
            t=earcut.triangulate_float64(v,np.cumsum([len(a) for a in anelli]).astype(np.uint32)).reshape(-1,3).astype(int);PP.append(v);TT.append(t+k);k+=len(v)
        v=np.vstack(PP);T=np.vstack(TT);P=s.o+v[:,:1]*s.ua+v[:,1:]*s.ub
        n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])@s.n;T[n<0]=T[n<0][:,::-1]
        return P,np.repeat(s.n[None],len(P),0),np.c_[(v[:,0]-s.a0)/(s.a1-s.a0),(s.b1-v[:,1])/(s.b1-s.b0)],T
    def punti(s,w,h):
        A,B=np.meshgrid(s.a0+(np.arange(w)+.5)/w*(s.a1-s.a0),s.b1-(np.arange(h)+.5)/h*(s.b1-s.b0))
        P=s.o+A[...,None]*s.ua+B[...,None]*s.ub;return P,np.broadcast_to(s.n,P.shape),shapely.contains_xy(s.pol.buffer(2.5/s.k),A,B)
# ---------- attrezzi ----------
rett=lambda a0,a1,b0,b1:Polygon([(a0,b0),(a1,b0),(a1,b1),(a0,b1)])
def arco(a0,a1,y0,cima,rise=None,n=16):
    r=(a1-a0)/2;c=(a0+a1)/2;ri=min(rise or r,cima-y0-.01);s=cima-ri;t=np.linspace(np.pi,0,n+1)
    return np.r_[[[a0,y0]],np.c_[c+r*np.cos(t),s+ri*np.sin(t)],[[a1,y0]]]
def quotarco(a,a0,a1,cima,rise=None):
    r=(a1-a0)/2;c=(a0+a1)/2;ri=rise or r;t=1-((a-c)/r)**2;return np.where(t>0,cima-ri+ri*np.sqrt(np.maximum(t,0)),-9)
def quad(nome,a,b,c,d,verso,atl,k,**o):return Foglio(nome,[[a,b],[c,d]],verso,atl,k,**o)   # a alto-sx, b alto-dx, c basso-sx, d basso-dx
def scatola(nome,c,d,atl,k,ry=0,facce='udnsew',rx=0,rz=0,**o):
    """c: centro della base; d: larghezza, altezza, profondità"""
    w,h,p=np.array(d)/2;q=lambda x,y,z:V3(x*w,(y+1)*h,z*p)
    cy,sy=np.cos(ry),np.sin(ry);R=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,np.cos(rx),-np.sin(rx)],[0,np.sin(rx),np.cos(rx)]])@np.array([[np.cos(rz),-np.sin(rz),0],[np.sin(rz),np.cos(rz),0],[0,0,1]])
    F={'u':((-1,1,-1),(1,1,-1),(-1,1,1),(1,1,1)),'d':((-1,-1,1),(1,-1,1),(-1,-1,-1),(1,-1,-1)),'s':((-1,1,1),(1,1,1),(-1,-1,1),(1,-1,1)),'n':((1,1,-1),(-1,1,-1),(1,-1,-1),(-1,-1,-1)),'e':((1,1,1),(1,1,-1),(1,-1,1),(1,-1,-1)),'w':((-1,1,-1),(-1,1,1),(-1,-1,-1),(-1,-1,1))}
    for f in facce:
        P=[np.asarray(c)+R@q(*v) for v in F[f]];m=np.mean(P,0);quad(nome+'_'+f,*P,m+(m-(np.asarray(c)+R@V3(0,h,0)))*9,atl,k,**o)
def tornito(nome,prof,c,atl,k,n=32,**o):
    """profilo [[raggio, quota]...] dall'alto in basso, attorno a c"""
    t=np.linspace(0,2*np.pi,n+1);p=np.array(prof,float);P=np.stack([c[0]+np.outer(p[:,0],np.cos(t)),c[1]+np.repeat(p[:,1:],n+1,1),c[2]-np.outer(p[:,0],np.sin(t))],-1)
    Foglio(nome,P,1,atl,k,**o);f=CARTE[-1];i=np.argmax(p[:,0]);d=(f.N[i]*(P[i]-np.array([c[0],0,c[2]])*[1,0,1]-[0,1,0]*P[i])).sum()
    if d<0:f.N*=-1;f.gira=not f.gira
def tubo(nome,pts,r,atl,k,n=8,chiuso=False,**o):
    p=np.array(pts,float);T=np.gradient(p,axis=0) if not chiuso else np.roll(p[:-1],-1,0)-np.roll(p[:-1],1,0)
    if chiuso:T=np.r_[T,T[:1]]
    T/=np.linalg.norm(T,axis=1,keepdims=True);a=V3(0,1,0) if abs(T[0,1])<.9 else V3(1,0,0);A=[];
    for t in T:
        a=a-t*(a@t);a/=np.linalg.norm(a);A.append(a)
    A=np.array(A);B=np.cross(T,A);f=np.linspace(0,2*np.pi,n+1);r=np.broadcast_to(r,len(p))
    if chiuso:A[-1],B[-1]=A[0],B[0]
    P=p[:,None]+r[:,None,None]*(np.cos(f)[None,:,None]*A[:,None]+np.sin(f)[None,:,None]*B[:,None]);Foglio(nome,P,1,atl,k,**o);g=CARTE[-1]
    if (g.N*(P-p[:,None])).sum()<0:g.N*=-1;g.gira=not g.gira
def linea(*p):
    p=np.array(p,float);return lambda a:np.interp(a,p[:,0],p[:,1])
# ---------- pianta (metri, dalle sezioni della mesh a 0,6, 1,2, 2,05 e 3,2 m) ----------
SUD_E=linea((-3.6,.73),(-1,.75),(.5,.73),(6.9,.78));SUD_I=linea((-4,1.36),(-2.3,1.34),(.47,1.47),(1.12,1.49),(2.75,1.58),(4.7,1.66),(7.3,1.73))
SUD_M=linea((-5.6,2.815),(-2.65,2.975),(1.1,3.09),(2.9,3.195),(9,3.355))
OV_E=linea((-5.5,-3.49),(.75,-3.40));OV_I=linea((-5.5,-4.03),(1.4,-3.95));OV_M=linea((-5.5,-5.72),(-3.9,-5.68),(-2.4,-5.61),(-.85,-5.52),(2.9,-5.49))
ES_E=linea((-5.4,6.675),(.8,6.59));ES_I=linea((-5.4,7.22),(1.8,7.18));ES_M=linea((-5.4,8.80),(3.4,8.78))
CHI=linea((-9,-5.66),(-7.1,-5.59),(-6.33,-5.55),(-3.4,-5.435),(0,-5.405),(3.2,-5.38),(8.9,-5.33))
IMP,VOL=2.05,.68
F_POR=linea((-9.5,0),(-7,.01),(-5,.03),(-3,.045),(3,.04),(5,.075),(7,.10),(9,.105));F_COR=linea((-4,.02),(-1,.03),(1,.07),(3,.107),(5,.146),(7,.175))
dx=lambda f:(lambda a,y:V3(a,y,f(a)));dz=lambda f:(lambda a,y:V3(f(a),y,a))
def parete(nome,pt,a0,a1,y0,y1,verso,atl,k,fori=[],tagli=(),**o):
    """muro lungo una linea spezzata: un piano per ogni tratto"""
    T=[a0,*[t for t in tagli if a0<t<a1],a1]
    for i,(p,q) in enumerate(zip(T,T[1:])):
        A=pt(p,0);U=(pt(q,0)-A)/(q-p);P=rett(p,q,y0,y1)
        for f in fori:P=P.difference(Polygon(f))
        if P.is_empty:continue
        Muro(f'{nome}{i}',A-p*U,U,[0,1,0],P,verso,atl,k,**o)
# archi: (fuori da, a; dentro da, a; cima fuori, dentro; davanzale, arretramento)
ARCHI={'sud':[(-3.17,-2.19,-3.07,-2.36,2.03,1.97,.40,.19),(-1.89,-.78,-1.95,-.90,1.955,1.94,.40,.19),(-.49,.66,-.54,.48,1.975,1.95,.40,.19),(1.13,2.92,1.13,2.78,2.73,2.67,.25,.36),(3.31,4.44,3.33,4.29,1.985,1.97,.40,.19),(4.835,6.50,4.74,6.36,2.775,2.71,.19,.36)],
 'ovest':[(-5.42,-3.72,-5.46,-3.84,2.77,2.735,.145,.34),(-3.17,-2.05,-3.13,-2.25,2.0,1.96,.40,.2),(-1.88,-.77,-1.84,-.84,2.05,1.97,.40,.2),(-.52,.57,-.33,.60,2.09,1.98,.40,.2)],
 'est':[(-5.35,-3.81,-5.36,-3.86,2.75,2.70,.30,.2),(-3.32,-2.21,-3.34,-2.22,2.26,2.2,.43,.2),(-1.95,-.77,-1.91,-.76,2.30,2.24,.42,.2,.50),(-.56,.62,-.49,.68,2.265,2.22,.43,.2,.50)]}
LATI={'sud':(dx(SUD_E),dx(SUD_I),V3(1.5,1.5,-3),V3(1.5,1.5,2.4)),'ovest':(dz(OV_E),dz(OV_I),V3(2,1.5,-2),V3(-4.8,1.5,-2)),'est':(dz(ES_E),dz(ES_I),V3(1,1.5,-2),V3(8,1.5,-2))}
def architettura():
    # cortile
    X,Z=np.meshgrid(np.linspace(-3.95,7.15,38),np.linspace(-5.5,1.25,24));Foglio('cortile',np.stack([X,F_COR(X),Z],-1),V3(1,9,-2),'cortile',150,aggancio=.13)
    for lato,(E,I,ve,vi) in LATI.items():
        L=ARCHI[lato];a0,a1={'sud':(-3.42,6.60),'ovest':(-5.44,.74),'est':(-5.36,.78)}[lato];b0,b1={'sud':(-3.96,7.19),'ovest':(-5.5,1.37),'est':(-5.36,1.73)}[lato]
        R=.035   # lo spigolo d'intonaco è arrotondato
        fo=[arco(l[0],l[1],-.1,l[4],l[8] if len(l)>8 else None) for l in L];fi=[arco(l[2],l[3],-.1,l[5],(l[8] if len(l)>8 else None) if l[5]<2.5 else .72) for l in L]
        cima={'sud':3.87,'ovest':3.3,'est':3.87}[lato]
        parete(lato+'_e',E,a0,a1,-.05,cima,ve,'cortile',115,fo)
        parete(lato+'_i',I,b0,b1,-.05,IMP+.02,vi,'portico',95,fi,chiave=lambda L:L[...,1]<-1.9)
        for j,l in enumerate(L):
            p,q,pi,qi,c,ci,dav,arr=l[:8];ri=l[8] if len(l)>8 else None
            A=[arco(p-.015,q+.015,-.1,c+.015,ri),arco(p,q,-.1,c,ri),arco(p+.02,q-.02,-.1,c-.02,ri),arco(p+R,q-R,-.1,c-R,ri),arco(pi,qi,-.1,ci,ri if ci<2.5 else .72)];f=[.012,.004,.02,.055,1.012]
            righe=[[E(a,y)*(1-g)+I(a,y)*g for a,y in C] for C,g in zip(A,f)];m=(E((p+q)/2,1.2)+I((p+q)/2,1.2))/2
            Foglio(f'{lato}_sp{j}',righe,m,'cortile',110,chiave=(lambda L:L[...,1]>-1.6) if c<2.5 else (lambda L:L[...,1]>-2.9))
            # parapetto e lastra del davanzale
            g=arr/np.linalg.norm(E(p,0)-I(p,0));P=lambda a,y,t:E(a,y)*(1-t)+I(a,y)*t;l0,l1=p-.02,q+.02;h=.045;s=g-.035/np.linalg.norm(E(p,0)-I(p,0))
            quad(f'{lato}_pf{j}',P(l0,dav-h,g),P(l1,dav-h,g),P(l0,-.05,g),P(l1,-.05,g),ve,'cortile',130,aggancio=.1)
            quad(f'{lato}_lf{j}',P(l0,dav,s),P(l1,dav,s),P(l0,dav-h,s),P(l1,dav-h,s),ve,'cortile',130,aggancio=.06)
            quad(f'{lato}_ls{j}',P(pi-.02,dav,1.03),P(qi+.02,dav,1.03),P(l0,dav,s),P(l1,dav,s),P((p+q)/2,9,.5),'cortile',150,aggancio=.06,chiave=lambda L:L[...,1]>-2.0)
            quad(f'{lato}_li{j}',P(pi-.02,dav,1.03),P(qi+.02,dav,1.03),P(pi-.02,dav-h,1.03),P(qi+.02,dav-h,1.03),vi,'portico',110,aggancio=.06)
            quad(f'{lato}_pi{j}',P(pi-.02,dav-h,1.),P(qi+.02,dav-h,1.),P(pi-.02,-.05,1.),P(qi+.02,-.05,1.),vi,'portico',95,aggancio=.1)
    # fascia alta: muro ovest che rientra, blocco alto a sud-ovest, muro della chiesa
    quad('ovest_p',V3(-3.64,3.9,-5.44),V3(-3.58,3.9,.74),V3(OV_E(-5.44),3.3,-5.44),V3(OV_E(.74),3.3,.74),V3(2,4,-2),'cortile',100)
    f=lambda a,y:V3(np.interp(a,[-5.5,.8],[-3.65,-3.58]),y,a)
    parete('ovest_alto',f,-5.44,.78,3.9,12.05,V3(2,5,-2),'alto',76,[arco(-1.53,-.83,5.02,6.24,.02)],vero=None)
    parete('sud_alto',lambda a,y:V3(a,y,np.interp(a,[-3.7,-.6],[.77,.79])),-3.66,-.58,3.87,12.05,V3(1,5,-3),'alto',76,[arco(-2.09,-1.40,4.44,5.96,.02)])
    TETTO=(126,109,92);quad('ovest_cima',V3(-5.5,12.05,-5.46),V3(-3.62,12.05,-5.46),V3(-5.5,12.05,3.4),V3(-3.62,12.05,3.4),V3(-4,20,0),'alto',20,colore=TETTO);quad('sud_cima',V3(-3.66,12.05,.77),V3(-.57,12.05,.77),V3(-3.66,12.05,3.4),V3(-.57,12.05,3.4),V3(-2,20,2),'alto',20,colore=TETTO);quad('ovest_nord',V3(-5.5,12.05,-5.45),V3(-3.62,12.05,-5.45),V3(-5.5,3.9,-5.45),V3(-3.62,3.9,-5.45),V3(-4,6,-9),'alto',20,colore=TETTO);quad('chiesa_cima',V3(-3.66,9.63,-6.3),V3(6.55,9.63,-6.3),V3(-3.66,9.63,-5.33),V3(6.55,9.63,-5.33),V3(1,20,-5.5),'alto',20,colore=(112,100,86))
    quad('sud_alto_f',V3(-.58,12.05,.79),V3(-.58,12.05,3.42),V3(-.58,3.87,.79),V3(-.58,3.87,3.42),V3(4,6,2),'alto',60)
    NQ=(.70,1.92,1.20,3.32);parete('chiesa_nq',lambda a,y:dx(CHI)(a,y)+V3(0,0,.004),NQ[0],NQ[1],NQ[2],NQ[3],V3(1,2,0),'oggetti',250,[arco(.87,1.75,1.44,3.10)])
    parete('chiesa',dx(CHI),-3.66,8.72,-.05,9.63,V3(1,2,0),'cortile',135,[np.array(rett(6.5,9,3.95,14).exterior.coords)[:-1],np.array(rett(*NQ).exterior.coords)[:-1],arco(4.63,5.38,1.95,3.22,.02),arco(-.83,.40,4.86,6.88,.02)],tagli=(3.2,6.64))
    # nicchia scavata: fondo curvo e catino
    t=np.linspace(0,np.pi,15);ys=np.r_[2.66+.44*np.cos(np.linspace(0,np.pi/2,8)),np.linspace(2.4,1.44,4)];sc=np.r_[np.sin(np.linspace(0,np.pi/2,8)),np.ones(4)]
    z0=CHI(1.31);Foglio('nicchia',[[V3(1.31-.44*np.cos(a)*s,y,z0-.33*np.sin(a)*s) for a in t] for y,s in zip(ys,sc)],V3(1.31,2.2,-4),'oggetti',230,strato='nicchia',aggancio=.1)
    quad('nicchia_b',V3(.87,1.44,z0-.36),V3(1.75,1.44,z0-.36),V3(.87,1.44,z0),V3(1.75,1.44,z0),V3(1.3,5,-5),'oggetti',230,strato='nicchia')
    # finestra con inferriata e finestra alta: imbotti e fondo
    def vano(nome,pt,n,a0,a1,y0,y1,prof,verso,atl,k,**o):
        d=V3(*n)*prof;q=lambda a,y,e:pt(a,y)+d*e;c=q((a0+a1)/2,(y0+y1)/2,.5)
        for s,(A,B) in enumerate((((a0,y0),(a0,y1)),((a1,y0),(a1,y1)),((a0,y1),(a1,y1)),((a0,y0),(a1,y0)))):quad(f'{nome}_i{s}',q(*B,0),q(*B,1),q(*A,0),q(*A,1),c,atl,k,aggancio=.05)
        quad(nome+'_f',q(a0,y1,1),q(a1,y1,1),q(a0,y0,1),q(a1,y0,1),verso,atl,k,aggancio=.02,**o)
    vano('inferriata',dx(CHI),(0,0,-1),4.63,5.38,1.95,3.22,.22,V3(5,2.5,0),'cortile',170,foto=[52,53,54,51])
    vano('fin_chiesa',dx(CHI),(0,0,-1),-.83,.40,4.86,6.88,.42,V3(0,3,0),'cortile',90)
    vano('fin_sud',lambda a,y:V3(a,y,.785),(0,0,1),-2.09,-1.40,4.44,5.96,.28,V3(-1,3,-3),'alto',110)
    vano('fin_ovest',f,(-1,0,0),-1.53,-.83,5.02,6.24,.28,V3(3,3,-1),'alto',110)
    # cornicione (solo sopra l'arcata sud, oltre il blocco, e a est): modanatura in pietra
    pr=np.array([(0,3.84),(.03,3.86),(.035,3.91),(.10,3.97),(.12,4.03),(.17,4.06),(.17,4.13),(0,4.15)])[::-1]
    pr[:,1]=3.84+(pr[:,1]-3.84)*.6
    Foglio('corn_sud',[[V3(a,y,SUD_E(a)-d) for a in np.linspace(-.6,6.62,6)] for d,y in pr],V3(3,4,-4),'cortile',120,aggancio=.1)
    Foglio('corn_est',[[V3(ES_E(a)-d,y,a) for a in np.linspace(-5.35,.78,6)] for d,y in pr],V3(0,4,-2),'cortile',120,aggancio=.1)
    # muri alti dietro i terrazzini: veri a x = 8,70 e z = 5,05 (triangolati dalle foto); quello sud è disegnato a z = 3,40, dove comincia l'ala nella mappa
    # nella mappa i due corpi dietro stanno più avanti (x = 6,50 e z = 3,41): la facciata vera si appoggia lì, intera
    parete('alto_est',dz(lambda a:8.70),-5.45,3.45,4.75,13.72,V3(2,4,-1),'alto',76,vero=lambda P:np.stack([P[...,0]*0+6.37,4.03+(P[...,1]-4.75)*8.83/8.97,P[...,2]],-1))
    Muro('alto_sud',V3(0,0,5.05),[1,0,0],[0,1,0],rett(-.58,6.6,8.72,17.55),V3(3,4,-1),'alto',76,ripeti=(8.72,11.70),vero=lambda P:np.stack([P[...,0],P[...,1]-4.5,P[...,2]*0+3.375],-1))
    for nm,a,b,c,d in (('terr_sud',(-.58,.9),(8.7,.9),(-.58,3.4),(8.7,3.4)),('terr_est',(6.72,-5.34),(8.7,-5.34),(6.72,.9),(8.7,.9)),('terr_ovest',(-5.75,-5.5),(-3.66,-5.5),(-5.75,3.0),(-3.66,3.0)),('terr_corr',(-8.75,-5.65),(-5.75,-5.65),(-8.75,-4.0),(-5.75,-4.0)),('terr_so',(-3.66,.79),(-.58,.79),(-3.66,3.1),(-.58,3.1))):
        quad(nm,*[V3(p[0],4.0,p[1]) for p in (a,b,c,d)],V3(a[0],20,a[1]),'alto',25,strato='su',colore=(126,109,92))
    for nm,a,b,c,d in (('st_s',(-5.7,1.2),(8.9,1.2),(-5.7,3.25),(8.9,3.25)),('st_o',(-5.8,-5.5),(-3.9,-5.5),(-5.8,1.3),(-3.9,1.3)),('st_e',(7.1,-5.4),(8.9,-5.4),(7.1,1.3),(8.9,1.3)),('st_c',(-8.7,-5.7),(-5.7,-5.7),(-8.7,-3.9),(-5.7,-3.9))):quad(nm,*[V3(p[0],2.9,p[1]) for p in (a,b,c,d)],V3(a[0],0,a[1]),'alto',20,strato='su',colore=(108,92,68))
    # ---------- porticato ----------
    X,Z=np.meshgrid(np.linspace(-5.75,8.85,40),np.linspace(1.2,3.4,6));pav=lambda X,Z:np.stack([X,F_POR(X),Z],-1)
    Foglio('pav_sud',pav(X,Z),V3(1,9,2),'portico',120,aggancio=.1)
    X,Z=np.meshgrid(np.linspace(-5.98,-3.8,8),np.linspace(-3.95,1.2,14));Foglio('pav_ovest',pav(X,Z),V3(-5,9,0),'portico',120,aggancio=.1)
    X,Z=np.meshgrid(np.linspace(7.0,8.85,8),np.linspace(-5.4,1.2,14));Foglio('pav_est',pav(X,Z),V3(8,9,0),'portico',100,aggancio=.1)
    X,Z=np.meshgrid(np.linspace(-9.4,-3.85,16),np.linspace(-6.1,-3.95,6));Foglio('pav_corr',pav(X,Z),V3(-7,9,-5),'portico',110,aggancio=.1)
    X,Z=np.meshgrid(np.linspace(1.0,2.8,5),np.linspace(3.1,5.8,6));Foglio('pav_vest',pav(X,Z)-[0,.015,0],V3(2,9,4),'portico',120,aggancio=.1)
    YB=IMP+.03
    parete('m_sud',dx(SUD_M),-5.52,8.82,-.05,YB,V3(1,1.5,2),'portico',95,[np.array([(.95,-.1),(.95,3),(2.95,3),(2.95,-.1)])],tagli=(-2.65,1.1,2.9))
    parete('m_ovest',dz(OV_M),-3.92,2.86,-.05,YB,V3(-4.7,1.5,-1),'portico',95,[np.array([(-.83,-.1),(-.83,1.95),(.05,1.95),(.05,-.1)])],tagli=(-2.4,-.85))
    parete('m_est',dz(ES_M),-5.36,3.38,-.05,YB,V3(8,1.5,-1),'portico',85,[np.array([(-3.47,-.1),(-3.47,2.12),(-2.36,2.12),(-2.36,-.1)])])
    parete('m_nordest',dx(CHI),6.9,8.82,-.05,2.8,V3(8,1.5,-4),'portico',95,[np.array([(7.50,-.1),(7.50,2.16),(8.42,2.16),(8.42,-.1)])])
    parete('m_corr_n',dx(CHI),-8.62,-3.95,-.05,YB+.03,V3(-6,1.5,-4.7),'portico',115,[np.array([(-7.10,-.1),(-7.10,1.80),(-6.33,1.80),(-6.33,-.1)])],tagli=(-7.1,-6.33))
    parete('m_corr_s',lambda a,y:V3(a,y,np.interp(a,[-9.4,-5.68],[-4.12,-3.9])),-9.3,-5.66,-.05,YB+.03,V3(-7,1.5,-5),'portico',110)
    parete('m_corr_o',lambda a,y:V3(-8.60,y,a),-5.67,-4.05,-.05,2.82,V3(-7,1.5,-4.8),'portico',110,[np.array([(-5.17,-.1),(-5.17,1.93),(-4.0,1.93),(-4.0,-.1)])])
    quad('corr_sp',V3(-9.3,1.93,-5.17),V3(-8.6,1.93,-5.17),V3(-9.3,-.05,-5.17),V3(-8.6,-.05,-5.17),V3(-9,1,-4),'portico',100);quad('corr_ar',V3(-9.3,1.93,-5.17),V3(-8.6,1.93,-5.17),V3(-9.3,1.93,-4.1),V3(-8.6,1.93,-4.1),V3(-9,0,-4.6),'portico',60)
    # nicchia nel muro ovest
    for n_,q in (('f',(V3(-5.93,1.95,.05),V3(-5.93,1.95,-.83),V3(-5.93,0,.05),V3(-5.93,0,-.83))),('a',(V3(-5.93,1.95,.05),V3(-5.55,1.95,.05),V3(-5.93,0,.05),V3(-5.55,0,.05))),('b',(V3(-5.93,1.95,-.83),V3(-5.57,1.95,-.83),V3(-5.93,0,-.83),V3(-5.57,0,-.83))),('c',(V3(-5.93,1.95,.05),V3(-5.55,1.95,.05),V3(-5.93,1.95,-.83),V3(-5.55,1.95,-.83)))):quad('nic_ov_'+n_,*q,V3(-5.7,1,-.4),'portico',95)
    # volte: botte ribassata; ai due angoli sud si tagliano a 45 gradi, gli archi alti e il corridoio ci entrano dentro
    nT=19;th=(1-np.cos(np.linspace(0,np.pi,nT)))/2;prof=lambda t:IMP+VOL*np.sqrt(np.maximum(1-(2*t-1)**2,0))
    def volta(nome,g,ns,centro,pen=None,k=105):
        P=np.array([[g(t,s) for s in np.linspace(0,1,ns)] for t in th])
        if pen is not None:P[...,1]=np.maximum(P[...,1],pen(P,th[:,None]))
        Foglio(nome,P,centro,'portico',k,strato='su',aggancio=.2)
    VC=lambda *a,**k:volta(*a,**k)
    def gs(t,s):
        x=(-5.49*(1-t)-3.95*t)*(1-s)+(8.78*(1-t)+7.18*t)*s;return V3(x,prof(t),SUD_M(x)*(1-t)+SUD_I(x)*t)
    volta('v_sud',gs,110,V3(1.5,1,2.3),lambda P,t:np.where(t>.5,np.maximum(quotarco(P[...,0],1.13,2.78,2.67,.72),quotarco(P[...,0],4.74,6.36,2.71,.72)),quotarco(P[...,0],1.0,2.84,2.47,.40)))
    def go(t,s):
        z=(2.85*(1-t)+1.37*t)*(1-s)-4.02*s;return V3(OV_M(z)*(1-t)+OV_I(z)*t,prof(t)-.02,z)
    volta('v_ovest',go,40,V3(-4.8,1,-1))
    def gc(t,s):
        z=-3.6*(1-s)-4.03*s;P=V3(OV_M(z)*(1-t)+OV_I(z)*t,prof(t)+.012,z);return P
    volta('v_ovest_t',gc,8,V3(-4.8,1,-4))
    def ge(t,s):
        z=(3.37*(1-t)+1.73*t)*(1-s)-5.36*s;return V3(ES_M(z)*(1-t)+ES_I(z)*t,prof(t),z)
    volta('v_est',ge,60,V3(8,1,-2),lambda P,t:np.where(t>.5,quotarco(P[...,2],-5.36,-3.86,2.70,.72),-9),90)
    Hov=lambda x:IMP-.02+VOL*np.sqrt(np.maximum(1-((x+4.855)/.845)**2,0))
    volta('v_corr',lambda t,s:(lambda x:V3(x,prof(t)+.02,CHI(x)*(1-t)+np.interp(x,[-9.4,-5.68,-4],[-4.12,-3.9,-3.84])*t))(-8.62*(1-s)-3.99*s),110,V3(-6.5,1,-4.7),lambda P,t:np.where((t>.5)&(np.abs(P[...,0]+4.855)<.845),Hov(P[...,0]),-9))
    # ---------- portale in pietra, vano della porta antincendio, scala ----------
    def portale(nome,pt,nv,a0,a1,cima,rise,larg,spess,sporge,verso,k=190):
        """pt(a,y): faccia del muro; nv: normale verso chi guarda. Cornice di pietra sporgente, intradosso"""
        I_=arco(a0,a1,-.05,cima,rise);O_=arco(a0-larg,a1+larg,-.05,cima+larg,rise+larg*.6);nv=V3(*nv);f=lambda C,e:[pt(a,y)+nv*e for a,y in C]
        Foglio(nome+'_f',[f(O_,sporge),f(.6*O_+.4*I_,sporge),f(.55*O_+.45*I_,sporge-.02),f(.5*O_+.5*I_,sporge-.02),f(.45*O_+.55*I_,sporge),f(I_,sporge)],verso,'oggetti',k,aggancio=.08)
        Foglio(nome+'_o',[f(O_,-.02),f(O_,sporge)],1,'oggetti',k*.6,aggancio=.08);c=CARTE[-1];m=pt((a0+a1)/2,1)
        if ((c.P-m)*c.N).sum()<0:c.N*=-1;c.gira=not c.gira
        Foglio(nome+'_s',[f(I_,sporge),f(I_,-spess)],pt((a0+a1)/2,1),'oggetti',k*.7,aggancio=.08)
    portale('port1',dx(SUD_M),(0,0,-1),1.11,2.73,2.41,.36,.21,.19,.06,V3(1.9,1.3,2))
    c=SUD_M(1.92);scatola('port1_chiave',V3(1.92,2.385,c-.055),(.17,.24,.08),'oggetti',190)
    zv=lambda a:c+.21;
    parete('vest_n',dx(zv),1.0,2.80,-.05,3.75,V3(1.9,1.5,4.5),'portico',80,[arco(1.11,2.73,-.1,2.41,.36)])
    parete('vest_o',lambda a,y:V3(np.interp(a,[3.2,5.6],[1.10,1.02]),y,a),3.2,5.56,-.05,3.75,V3(2,1.5,4.4),'portico',100)
    parete('vest_s',lambda a,y:V3(a,y,5.52),.98,2.82,-.05,3.75,V3(1.9,1.5,4),'portico',110,[np.array([(1.24,-.1),(1.24,2.13),(2.33,2.13),(2.33,-.1)])])
    parete('vest_e',lambda a,y:V3(2.745,y,a),3.2,5.56,-.05,3.75,V3(1.8,1.5,4.4),'portico',100,[arco(3.44,4.76,-.1,2.87,.62)])
    X,Z=np.meshgrid(np.linspace(1.0,2.80,17),np.linspace(3.2,5.56,21));Y=np.maximum(2.93+.62*np.sqrt(np.maximum(1-((X-1.9)/.90)**2,0)),2.93+.73*np.sqrt(np.maximum(1-((Z-4.37)/1.19)**2,0)))
    Foglio('vest_v',np.stack([X,Y,Z],-1),V3(1.9,1,4.4),'portico',90,strato='su',aggancio=.2)
    portale('port2',lambda a,y:V3(2.745,y,a),(-1,0,0),3.44,4.76,2.87,.62,.17,.26,.05,V3(1.5,1.3,4.1),150)
    zs=lambda a:3.36+.034*(a-2.7)-.0;ze=lambda a:4.80+.032*(a-2.7);zs_,ze_=zs,ze
    X0,PA,AL=2.78,.2945,.1725;y=0;r=[];
    for i in range(17):
        x=X0+PA*i;y1=.06+AL*(i+1);b=.03
        quad(f'sc_a{i}',V3(x,y1-.035,(zs(x)-.04)),V3(x,y1-.035,(ze(x)+.04)),V3(x,y1-AL-(.01 if i else .12),(zs(x)-.04)),V3(x,y1-AL-(.01 if i else .12),(ze(x)+.04)),V3(0,y1,4),'portico',95,aggancio=.06)
        quad(f'sc_n{i}',V3(x-b,y1,(zs(x)-.04)),V3(x-b,y1,(ze(x)+.04)),V3(x-b,y1-.035,(zs(x)-.04)),V3(x-b,y1-.035,(ze(x)+.04)),V3(0,y1,4),'portico',95,aggancio=.06)
        e=x+PA if i<16 else 7.9;quad(f'sc_p{i}',V3(e,y1,(zs(x)-.04)),V3(e,y1,(ze(x)+.04)),V3(x-b,y1,(zs(x)-.04)),V3(x-b,y1,(ze(x)+.04)),V3(x,y1+5,4),'portico',95,aggancio=.06)
    for nm,g in (('sc_mn',zs),('sc_ms',ze)):
        P=Polygon([(2.99,-.05),(3.1,.1),(7.5,2.75),(7.9,2.75),(7.9,3.97),(2.99,3.97)]);A=V3(2.9,0,g(2.9));B=V3(7.9,0,g(7.9));U=(B-A)/5.0;Muro(nm,A-2.9*U,U,[0,1,0],P,V3(5,3,4.1),'portico',80,chiave=lambda L:L[...,1]<np.median(L[...,1][L[...,1]<-.5])+.4)
    quad('sc_f',V3(7.9,3.97,3.4),V3(7.9,3.97,5.0),V3(7.9,2.9,3.4),V3(7.9,2.9,5.0),V3(4,3.5,4.1),'portico',100,vero=None,foto=[267,268,262])
    quad('sc_v',V3(2.95,3.97,3.3),V3(7.9,3.97,3.3),V3(2.95,3.97,5.0),V3(7.9,3.97,5.0),V3(5,0,4),'portico',30,strato='su',colore=(112,101,86))

# ================= oggetti: posizioni triangolate dalle foto (errore di pochi millimetri dove due foto li vedono bene) =================
class Scan(Carta):
    """pezzo preso dalla mesh dello scan (divano): ritagliato, lisciato, alleggerito e srotolato con xatlas"""
    def __init__(s,nome,taglia,facce,atlante,k,**o):
        super().__init__(nome,atlante,k,oggetto=True,**o);s.taglia,s.facce=taglia,facce
    def prepara(s,V,F):
        import trimesh,fast_simplification,xatlas
        c=V[F].mean(1);f=F[s.taglia(c)];m=trimesh.Trimesh(V,f,process=True);m=max(m.split(only_watertight=False),key=lambda q:len(q.faces));trimesh.smoothing.filter_taubin(m,lamb=.5,nu=.52,iterations=24)
        v,t=fast_simplification.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_count=s.facce);m=trimesh.Trimesh(v,t,process=True);N=m.vertex_normals
        vm,t,uv=xatlas.parametrize(m.vertices.astype(np.float32),m.faces.astype(np.uint32),N.astype(np.float32));s.V,s.NN,s.T=m.vertices[vm],N[vm],t.astype(int)
        ar=m.area;e=uv[t];au=np.abs(cr2(e[:,1]-e[:,0],e[:,2]-e[:,0])).sum()/2;lato=np.sqrt(ar/au);s.uv=uv;s.W=s.H=lato
    def maglia(s):return s.V,s.NN,s.uv,s.T
    def punti(s,w,h):
        P=np.zeros((h,w,3));N=np.zeros((h,w,3))+[0,1,0];M=np.zeros((h,w),bool)
        for t in s.T:
            a=s.uv[t]*[w,h]-.5;x0,y0=np.maximum(np.floor(a.min(0)-1.5),0).astype(int);x1,y1=np.minimum(np.ceil(a.max(0)+1.5),[w-1,h-1]).astype(int)
            X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=cr2(a[1]-a[0],a[2]-a[0])
            if abs(d)<1e-9 or X.size==0:continue
            b1=((X-a[0,0])*(a[2,1]-a[0,1])-(Y-a[0,1])*(a[2,0]-a[0,0]))/d;b2=((a[1,0]-a[0,0])*(Y-a[0,1])-(a[1,1]-a[0,1])*(X-a[0,0]))/d;b0=1-b1-b2;dentro=np.minimum(np.minimum(b0,b1),b2);g=1.6/np.sqrt(abs(d))
            k=(dentro>-g)&(~M[y0:y1+1,x0:x1+1]|(dentro>=0));B=np.stack([b0,b1,b2],-1)[k];S=P[y0:y1+1,x0:x1+1];S[k]=B@s.V[t];S=N[y0:y1+1,x0:x1+1];S[k]=B@s.NN[t];M[y0:y1+1,x0:x1+1]|=k
        return P,N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9),M
def sasso(nome,c,r,atl,k,esp=.55,rum=.06,seme=1,n=18,ry=0,**o):
    """ellissoide squadrato e un po' irregolare"""
    u=np.linspace(0,2*np.pi,n*2+1);v=np.linspace(np.pi/2,-np.pi/2,n+1);p=lambda x:np.sign(x)*np.abs(x)**esp;U,Vv=np.meshgrid(u,v);X=np.stack([p(np.cos(Vv))*p(np.cos(U)),p(np.sin(Vv)),-p(np.cos(Vv))*p(np.sin(U))],-1)
    b=1+rum*(np.sin(X[...,0]*5+seme)*np.cos(X[...,2]*6+seme*2)+.6*np.sin(X[...,1]*9+seme*3)*np.cos(X[...,0]*8));P=X*b[...,None]*np.array(r);cy,sy=np.cos(ry),np.sin(ry);P=P@np.array([[cy,0,-sy],[0,1,0],[sy,0,cy]])+np.array(c);Foglio(nome,P,1,atl,k,**o);f=CARTE[-1]
    if (f.N*(P-np.array(c))).sum()<0:f.N*=-1;f.gira=not f.gira
def rocchio(nome,a,b,ra,rb,atl,k,seme=1,**o):
    a,b=np.array(a,float),np.array(b,float);t=np.linspace(0,1,9);p=a+(b-a)*t[:,None];r=ra+(rb-ra)*t;r=r*(1+.025*np.sin(t*9+seme));r=np.r_[r[0]*.01,r[0]*.55,r[0]*.9,r,r[-1]*.9,r[-1]*.01];d=(b-a)/np.linalg.norm(b-a);p=np.r_[[a-.005*d,a-.004*d,a],p,[b,b+.003*d]];p=p+np.arange(len(p))[:,None]*1e-5*d
    tubo(nome,p,r,atl,k,n=22,**o)
OG=dict(oggetto=True,aggancio=0)
BI=(-.16,-.10,-.06)
scuro=lambda m:(lambda L:L[...,1]<m)
caldo=lambda m:(lambda L:L[...,2]-L[...,0]>m)
def oggetti():
    O='oggetti'
    # ---- nicchia: plinto, cassa scanalata, mensola e vaso con gli anelli
    z=-5.525;N=dict(strato='nicchia',**OG);c=1.325
    scatola('mens_basso',(c,1.44,z+.0),(.46,.085,.32),O,330,facce='usew',**N)
    yy=(1.525,1.70);w=(.185,.16);d=(.13,.112)   # corpo rastremato con le scanalature sul fronte e sui fianchi
    def scan(nome,A,B,n,nv):
        u=np.linspace(0,1,n*8+1);g=-.016*np.clip(np.cos(u*n*2*np.pi)*-1.6+.2,0,1);P=[]
        for t,f in ((1,0),(.94,0),(.90,1),(.5,1),(.10,1),(.04,0),(0,0)):
            a=A[0]*(1-t)+A[1]*t;b=B[0]*(1-t)+B[1]*t;P.append([a*(1-s)+b*s+V3(*nv)*(q*f) for s,q in zip(u,g)])
        Foglio(nome,P,V3(c,1.6,z)+V3(*nv)*9,O,380,**N)
    K=lambda sx,sz:[V3(c+sx*w[i],yy[i],z+sz*d[i]) for i in (0,1)]
    scan('mens_f',K(-1,1),K(1,1),5,(0,0,1));scan('mens_d',K(1,1),K(1,-1),4,(1,0,0));scan('mens_s',K(-1,-1),K(-1,1),4,(-1,0,0))
    scatola('mens_alto',(c,1.70,z),(.415,.055,.28),O,330,**N)
    x,zv=1.318,-5.515;tornito('vaso_corpo',[[.0,.249],[.026,.249],[.033,.252],[.036,.248],[.033,.225],[.034,.20],[.047,.165],[.066,.12],[.079,.08],[.078,.045],[.064,.015],[.055,0]],(x,1.753,zv),O,620,28,**N)
    def anello(nome,cx,cy,rx,ry,r=.0062,a0=0,a1=2*np.pi,n=30):
        t=np.linspace(a0,a1,n+1);tubo('vaso_'+nome,np.c_[x+cx+rx*np.cos(t),cy+ry*np.sin(t),np.full(n+1,zv)],r,O,60,7,chiuso=abs(a1-a0-2*np.pi)<1e-6,tinta=BI,piatto=True,**N)
    anello('r0',0,2.214,.047,.053);anello('r1',0,2.068,.072,.086,a0=-.85,a1=np.pi+.85)
    for s,n_ in ((1,'d'),(-1,'s')):
        q=(lambda a,b:(a,b)) if s>0 else (lambda a,b:(np.pi-b,np.pi-a))
        anello('m'+n_,s*.085,1.985,.046,.048);anello('k'+n_,s*.080,1.842,.022,.030)
        for nm,cx,cy,rx,ry,(t0,t1) in (('c',.083,1.915,.021,.021,q(-1.1,2.0)),('h',.086,2.072,.030,.040,q(-1.5,.9))):anello(nm+n_,s*cx,cy,rx,ry,a0=t0,a1=t1,n=14)
    sasso('vaso_p',(x,2.168,zv),(.014,.012,.013),O,60,1,0,1,6,tinta=BI,piatto=True,**N)
    scatola('px_mens',(c,1.44,z+.01),(.56,.335,.40),O,10,proxy=True,**OG);quad('px_vaso',V3(x-.16,2.30,zv),V3(x+.16,2.30,zv),V3(x-.16,1.755,zv),V3(x+.16,1.755,zv),V3(1.3,2,0),O,10,proxy=True,**OG)
    sasso('px_pianta',(-.72,.47,-1.23),(.16,.13,.16),O,10,1,0,1,8,proxy='tutti',**OG)
    for i,(a,b) in enumerate((((-3.46,.40),(-2.96,.40)),((-3.46,.62),(-2.96,.42)),((-3.46,.48),(-2.98,.72)),((-3.2,.35),(-3.2,.76)))):quad(f'px_tral{i}',V3(a[0],2.36,a[1]),V3(b[0],2.36,b[1]),V3(a[0],0,a[1]),V3(b[0],0,b[1]),V3(0,1,-9),O,10,proxy=True,**OG)
    # ---- inferriata
    zc=CHI(5)+.02
    for i in range(6):tubo(f'ferri_v{i}',[(4.70+i*.122,1.95,zc),(4.70+i*.122,2.6,zc),(4.70+i*.122,3.22,zc)],.011,O,60,6,tinta=(-3.3,-3.2,-3.2),piatto=True,**OG)
    for j,y in enumerate((2.06,2.33,2.83,3.10)):quad(f'ferri_o{j}',*(V3(a,b,zc+.012) for b in (y+.02,y-.02) for a in (4.62,5.39)),V3(5,y,0),O,60,tinta=(-3.3,-3.2,-3.2),piatto=True,**OG)
    # ---- lastrone, bottiglia, rocchi, pietre, bancale
    A=dict(OG);q=lambda x,y,z:V3(x,y,z);L=[q(.10,.375,-5.42),q(2.36,.375,-5.42),q(.10,.305,-4.31),q(2.38,.305,-4.31)];B=[q(.08,.02,-4.27),q(2.40,.05,-4.27)]
    quad('lastrone_u',*L,V3(1,9,-4),'cortile',170,**A);quad('lastrone_s',L[2],L[3],B[0],B[1],V3(1,1,9),'cortile',170,**A);quad('lastrone_w',L[0],L[2],q(.08,.02,-5.42),B[0],V3(-9,1,-5),'cortile',150,**A);quad('lastrone_e',L[3],L[1],B[1],q(2.4,.05,-5.42),V3(9,1,-5),'cortile',150,**A)
    tornito('bottiglia',[[0,.235],[.014,.235],[.02,.228],[.016,.20],[.022,.175],[.05,.15],[.056,.12],[.055,.02],[.05,0]],(2.30,.355,-5.22),O,260,16,tinta=(-1.0,-.6,-.1),**A)
    rocchio('rocchio_a',(3.09,.36,-4.46),(2.98,.36,-5.28),.175,.17,O,210,1,**A);rocchio('rocchio_b',(3.43,.36,-4.50),(3.41,.36,-5.28),.155,.155,O,210,2,**A)
    rocchio('rocchio_c',(3.30,.675,-4.42),(3.20,.67,-5.24),.19,.18,O,210,3,**A);rocchio('rocchio_d',(3.785,.43,-4.52),(3.75,.43,-5.30),.16,.165,O,210,4,**A)
    sasso('pietra_a',(2.68,.30,-5.15),(.13,.20,.14),O,200,.6,.09,2,**A);sasso('pietra_b',(2.72,.20,-4.80),(.13,.12,.13),O,200,.6,.09,5,**A)
    for i,zz in enumerate((-4.53,-4.78,-5.02,-5.25)):scatola(f'bancale_t{i}',(3.42,.165,zz),(1.08,.022,.11),O,150,facce='usew',**A)
    for i,xx in enumerate((2.95,3.42,3.88)):scatola(f'bancale_b{i}',(xx,.08,-4.9),(.10,.085,.80),O,120,facce='sew',**A)
    # ---- pozzo
    Z=dict(strato='pozzo',**OG);cx,cz=-1.33,-1.255;yb=.0;n=56
    for nm,pr in (('pozzo_s',[[0,.222],[.55,.222],[1.09,.215],[1.105,.20]]),('pozzo_b',[[1.105,.20],[1.10,.10],[1.10,-.04]])):tornito(nm,pr,(cx,yb,cz),'cortile',150 if nm=='pozzo_b' else 120,n,**Z)
    CARTE[:]=[k for k in CARTE if k.nome!='pozzo_s'];R=Polygon([(cx+1.103*np.cos(a),-(cz+1.103*np.sin(a))) for a in np.linspace(0,2*np.pi,57)[:-1]]);Muro('pozzo_s',V3(0,.207,0),[1,0,0],[0,0,-1],R,V3(cx,9,cz),'cortile',170,**Z)
    scatola('pozzo_coperchio',(-1.345,.215,-1.262),(1.19,.07,1.19),'cortile',190,facce='usnew',ry=.02,**Z)
    tornito('pozzo_ceppo',[[0,.255],[.10,.25],[.16,.225],[.175,.17],[.165,.13],[.19,.10],[.20,.05],[.195,0]],(-.49,.21,-1.255),O,210,20,**Z)
    scatola('pozzo_mattone',(-1.62,.208,-.36),(.12,.035,.09),O,200,ry=.4,**Z)
    # ---- vasi sui davanzali
    tornito('giara_o',[[0,.37],[.18,.37],[.20,.39],[.212,.425],[.245,.45],[.257,.44],[.235,.41],[.222,.385],[.255,.34],[.290,.28],[.297,.235],[.272,.16],[.215,.08],[.165,.045],[.172,.02],[.165,0]],(-3.715,.395,.115),O,230,36,chiave=caldo(.8),**A)
    tornito('giara_g',[[0,.29],[.18,.29],[.205,.30],[.215,.335],[.245,.352],[.257,.345],[.24,.32],[.228,.295],[.245,.26],[.258,.22],[.252,.18],[.215,.11],[.155,.055],[.135,.038],[.15,.018],[.145,0]],(-1.46,.395,1.11),O,230,36,chiave=caldo(.8),**A)
    tornito('coppa',[[0,.25],[.17,.255],[.205,.275],[.218,.292],[.226,.285],[.222,.265],[.21,.215],[.17,.15],[.10,.11],[.048,.09],[.042,.07],[.06,.05],[.11,.035],[.118,.015],[.115,0]],(-3.675,.40,-2.585),O,230,36,**A)
    for s in (-1,1):
        t=np.linspace(-.5,np.pi+.4,15);tubo(f'coppa_m{s}',np.c_[np.full(15,-3.675),.40+.225+.045*np.sin(t),-2.585+s*(.222+.036-.036*np.cos(t))],.010,O,160,7,**A)
    for i,(x,y,zz) in enumerate(((-1.13,.40,1.28),(-3.72,.40,-1.18),(6.8,.30,-5.15),(6.85,.42,-.72))):tornito(f'tazza{i}',[[0,.02],[.03,.02],[.042,.10],[.048,.10],[.046,.06],[.036,0]],(x,y,zz),O,260,16,tinta=(-1.3,-.7,-.2),**A)
    # ---- pluviali e traliccio
    nero=(-3.6,-3.7,-3.7)
    def pluviale(nome,x,z,y0,y1,imbuto=True,atl=O):
        tubo(nome,[(x,y0+(y1-y0)*t,z) for t in np.linspace(0,1,9)],.052,atl,70,10,tinta=nero,chiave=scuro(-2.2),**A)
        for i,y in enumerate(np.arange(y0+.7,y1-.3,1.45)):tornito(f'{nome}_c{i}',[[.05,.035],[.062,.03],[.062,.0],[.05,-.005]],(x,y,z),atl,60,10,tinta=nero,chiave=scuro(-2.2),**A)
        if imbuto:tornito(nome+'_i',[[.115,.27],[.13,.27],[.13,.245],[.056,.0]],(x,y1-.02,z),atl,90,16,tinta=nero,chiave=scuro(-2.2),**A)
    pluviale('pluv_ne',6.345,-5.28,.42,8.9);pluviale('pluv_se',6.49,.66,.16,3.42);pluviale('pluv_so',-3.30,.66,.05,9.1)
    T=[(-3.40,.52),(-3.17,.47),(-3.20,.70)];y1=2.32;g=(-1.0,-1.0,-1.0)
    for i,(a,b) in enumerate(T):tubo(f'tral_{i}',[(a,.05,b),(a,1.2,b),(a,y1,b)],.016,O,60,6,tinta=g,piatto=True,**A)
    for k in range(3):
        a,b=np.array(T[k]),np.array(T[(k+1)%3]);m=15;P=[]
        for i in range(m+1):e=a if i%2 else b;P.append((e[0],.08+(y1-.1)*i/m,e[1]))
        tubo(f'tral_z{k}',P,.006,O,40,5,tinta=g,piatto=True,**A)
    # ---- panche (207, 293), divano, lastra di marmo, striscione
    def panca(nm,o,lungo,dentro,L_):
        """o: spigolo a muro in basso; lungo: direzione della panca; dentro: verso chi siede"""
        o,l,d=V3(*o),V3(*lungo),V3(*dentro);k=170;ry=np.arctan2(-l[2],l[0])
        def asse(n_,a,y,p,la,al,pr,**e):scatola(f'{nm}_{n_}',o+l*a+d*p+V3(0,y,0),(la,al,pr),O,k,ry=ry,chiave=scuro(-4.0),**e,**A)
        for i,p in enumerate((.20,.315,.43,.535)):asse(f's{i}',L_/2,.465,p,L_,.032,.088)
        asse('tr',L_/2,.40,.50,L_-.06,.065,.03)
        for i,y in enumerate((.66,.86)):asse(f'd{i}',L_/2,y,.095-.03*i,L_,.085,.025)
        for i,a in enumerate((.05,L_/2,L_-.05)):
            asse(f'm{i}',a,.45,.085,.05,.50,.05);pts=np.array([(.10,0),(.46,0),(.46,.06),(.40,.16),(.42,.28),(.56,.36),(.56,.465),(.10,.465)])
            for sg in (-1,1):Muro(f'{nm}_g{i}{sg}',o+l*(a+sg*.02),d,[0,1,0],Polygon(pts),o+l*(a+sg*5),O,k,chiave=scuro(-4.0),**A)
            f=lambda p,s_:o+l*(a+s_*.02)+d*p[0]+V3(0,p[1],0);Foglio(f'{nm}_h{i}',[[f(p,-1),f(p,1)] for p in pts[1:7]],o+l*a+d*3,O,k,chiave=scuro(-4.0),**A)
    panca('pancaO',(-5.50,.02,2.84),(0,0,-1),(1,0,0),2.28);panca('pancaS',(6.60,.05,3.275),(-1,0,0),(0,0,-1),2.28)
    tornito('tazza9',[[0,.02],[.05,.02],[.055,.13],[.062,.13],[.06,.05],[.05,0]],(5.05,.55,2.92),O,260,16,**A)
    scatola('asse',(-5.13,.52,1.05),(.34,.02,.05),O,200,ry=.3,**A)
    dv=dict(chiave=lambda L:(L[...,2]-L[...,0]>.45)&(L[...,1]<-2.7),**A);cd=-.06
    scatola('divano_base',(cd,.085,2.60),(1.56,.12,.80),O,170,**dv);scatola('divano_dietro',(cd,.20,2.94),(1.50,.42,.10),O,90,**dv)
    for j in (-1,1):
        sasso(f'divano_s{j}',(cd+j*.385,.285,2.50),(.40,.135,.335),O,210,.42,.018,1+j,22,**dv)
        sasso(f'divano_c{j}',(cd+j*.385,.605,2.845),(.395,.235,.155),O,210,.50,.02,3+j,22,**dv)
        sasso(f'divano_b{j}',(cd+j*.675,.455,2.53),(.125,.125,.34),O,210,.60,.02,5+j,20,**dv)
    a,b=V3(-5.20,.02,-.53),V3(-5.26,.02,-2.42);e=V3(-.34,1.04,0);quad('marmo_f',a+e,b+e,a,b,V3(0,1,-1),O,190,**A);t=V3(-.02,-.01,0);quad('marmo_a',a+e+t,a+e,a+t,a,V3(-5.2,.5,9),O,120,**A);quad('marmo_u',b+e+t,a+e+t,b+e,a+e,V3(-5,9,-1),O,120,**A);quad('marmo_b',b+e,b+e+t,b,b+t,V3(-5,1,-9),O,80,**A)
    a,b=V3(8.47,.12,3.06),V3(7.70,.12,3.02);e=V3(0,2.08,.25);quad('banner_f',a+e,b+e,a,b,V3(8,1,0),O,170,**A);quad('banner_r',b+e,b+e+V3(0,0,.03),b,b+V3(0,0,.05),V3(0,1,3),O,80,tinta=nero,chiave=scuro(-2.2),**A)
    # ---- porte: legno e vetro (foto senza riflessi di persone), porta antincendio
    p0=dict(aggancio=0);zp=-6.02
    quad('porta3',V3(-7.13,1.83,zp),V3(-6.30,1.83,zp),V3(-7.13,-.04,zp),V3(-6.30,-.04,zp),V3(-6.7,1,-4),O,260,foto=[186,187,188,189],**p0)
    for s,(u,v) in enumerate((((-7.10,1.8),(-7.10,0)),((-6.33,1.8),(-6.33,0)),((-7.10,1.8),(-6.33,1.8)))):
        P=lambda a,zz:V3(a[0],a[1],zz)
        if s<2:quad(f'porta3_i{s}',P(u,zp),P(u,-5.52),P(v,zp),P(v,-5.52),V3(-6.7,1,-5.8),'portico',120,aggancio=.08)
        else:quad('porta3_i2',P(u,zp),P(v,zp),P(u,-5.52),P(v,-5.52),V3(-6.7,1,-5.8),'portico',120,aggancio=.08)
    for s,xx in enumerate((-7.225,-6.21)):scatola(f'porta3_st{s}',(xx,0,-5.545+.012*s),(.235,1.80,.05),O,210,facce='sew',**p0)
    scatola('porta3_ar',(-6.72,1.80,-5.54),(1.27,.27,.05),O,210,facce='usewd',**p0);scatola('porta3_ch',(-6.70,1.90,-5.52),(.20,.30,.10),O,210,facce='usewd',**p0)
    lg=(-4.0,-3.7,-3.1)
    def telaio(nm,a,b,y0,y1,n_,sp,tra=.0,atl=O,t=lg,**e):
        a,b=V3(*a),V3(*b);l=(b-a);W=np.linalg.norm(l);l/=W;ry=np.arctan2(-l[2],l[0]);r=.085
        for i,s in enumerate((r/2,W-r/2)):scatola(f'{nm}_m{i}',a+l*s+V3(0,y0,0),(r,y1-y0,sp),atl,170,ry=ry,tinta=t,chiave=scuro(-2.4),**e,**A)
        for i,y in enumerate((y0,y0+(y1-y0)*.38,y1-r) if tra else (y1-r,)):scatola(f'{nm}_t{i}',a+l*W/2+V3(0,y,0),(W-2*r,r,sp),atl,170,ry=ry,tinta=t,chiave=scuro(-2.4),**e,**A)
    telaio('porta1_tel',(7.50,0,-5.36),(8.42,0,-5.36),.08,2.27,0,.12)
    telaio('porta1_an',(8.33,0,-5.27),(8.55,0,-4.46),.13,2.20,0,.05,1);a,b=V3(8.33,.13,-5.27),V3(8.55,.13,-4.46);e=V3(0,2.07,0);quad('porta1_ve',a+e,b+e,a,b,V3(6.5,1.5,-4),O,170,foto=[62,63,64,65,67,72,73,74],**A)
    quad('porta1_bu',V3(7.4,2.3,-5.9),V3(8.5,2.3,-5.9),V3(7.4,.0,-5.9),V3(8.5,.0,-5.9),V3(8,1,0),O,90,foto=[63,64,65],**p0)
    telaio('porta_e_tel',(8.93,0,-3.47),(8.93,0,-2.36),.08,2.14,0,.07,1);quad('porta_e_ve',*(V3(8.95,y,z_) for y in (2.1,.1) for z_ in (-3.44,-2.39)),V3(5,1,-3),O,40,colore=(30,36,40),**p0)
    for s,zz in enumerate((-3.47,-2.36)):quad(f'porta_e_i{s}',V3(8.78,2.12,zz),V3(8.95,2.12,zz),V3(8.78,0,zz),V3(8.95,0,zz),V3(8.8,1,-2.9),'portico',80,**p0)
    quad('porta_e_a',V3(8.78,2.12,-3.47),V3(8.95,2.12,-3.47),V3(8.78,2.12,-2.36),V3(8.95,2.12,-2.36),V3(8.8,1,-2.9),'portico',80,colore=(104,97,90),**p0)
    vt=(-3.7,-3.3,-3.6);scatola('antinc_foglia',(1.165,.03,4.93),(.055,2.09,1.13),O,190,facce='ensu',tinta=vt,**A)
    for i,xx in enumerate((1.265,2.305)):scatola(f'antinc_m{i}',(xx,0,5.50),(.055,2.14,.10),O,170,facce='sewn',tinta=vt,**A)
    scatola('antinc_t',(1.785,2.085,5.50),(1.0,.055,.10),O,170,facce='nsd',tinta=vt,**A)
    for s in (0,):
        tubo('antinc_man',[(1.20,1.04,4.50),(1.26,1.04,4.50),(1.265,1.04,4.56),(1.265,1.035,4.66)],.012,O,60,7,tinta=(-4.6,-4.6,-4.6),**A)
    # quello che si vede oltre le porte aperte: la foto, messa alla sua distanza e vista dal porticato
    def oltre(nome,C,occhio,prof,k,foto):
        oc=V3(*occhio);Q=np.array(C,float);R=oc+(Q-oc)*prof;f=Foglio(nome,R.reshape(2,2,3),oc,O,k/prof,aggancio=0,foto=foto);g=CARTE[-1];g.vero=lambda P:oc+(P-oc)/prof
    oltre('oltre_antinc',[(1.24,2.13,5.60),(2.33,2.13,5.60),(1.24,0,5.60),(2.33,0,5.60)],(1.85,1.45,2.6),1.9,260,[249,250,283,282,244])
    oltre('oltre_corr',[(-9.3,1.95,-4.05),(-9.3,1.95,-5.2),(-9.3,-.02,-4.05),(-9.3,-.02,-5.2)],(-6.6,1.5,-4.8),1.9,260,[174,175,176,177,178])
    # ---- scala: corrimano; croce di ferro, lampada, lampade di emergenza e cartelli in rilievo
    m=lambda x:.52+.5857*(x-3.1);zr=lambda x:np.interp(x,[3,7.6],[4.74,4.88]);X_=np.linspace(3.08,7.7,6);tubo('corrimano',[(x,m(x),zr(x)) for x in X_],.032,O,60,8,tinta=(-3.1,-2.95,-2.8),piatto=True,**A)
    tubo('corrimano_n',[(x,m(x)+.055,zr(x)-.01) for x in (3.06,3.3,3.6)],.028,O,60,8,tinta=(-5,-5,-5),**A);tubo('corrimano_b',[(3.55,m(3.55)+.05,4.72),(3.55,m(3.55)+.10,4.66),(3.50,m(3.5)+.10,4.60)],.012,O,40,6,tinta=(-5,-5,-5),**A)
    fe=(-4.3,-4.0,-3.7)
    for i,P in enumerate((((1.12,2.93,3.88),(1.12,2.93,4.22)),((1.12,3.25,3.88),(1.12,3.25,4.22)),((1.12,2.90,3.93),(1.12,3.30,3.93)),((1.12,2.90,4.17),(1.12,3.30,4.17)),((1.12,3.25,4.05),(1.12,3.50,4.05)),((1.12,3.41,3.97),(1.12,3.41,4.13)),((1.13,2.66,3.93),(1.13,2.92,3.93)))):tubo(f'croce{i}',[P[0],(V3(*P[0])+V3(*P[1]))/2,P[1]],.013,O,60,6,tinta=fe,**A)
    scatola('lampada_v',(1.10,2.40,4.42),(.08,.075,.62),O,120,facce='edusn',tinta=(-2.4,-2.3,-2.2),**A)
    scatola('lampada_c',(-8.565,2.13,-4.62),(.05,.13,.42),O,150,facce='edusn',**p0);scatola('lampada_s',(.55,1.86,SUD_M(.55)-.03),(.40,.12,.06),O,150,facce='nduew',**p0);scatola('uscita_c',(-4.72,1.66,CHI(-4.72)+.006),(.32,.17,.015),O,200,facce='sduew',**p0)
