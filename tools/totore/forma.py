"""la forma di Totore: campo di distanza → superficie. Unità del modello (1 = 10 cm circa), y in alto, muso verso -z, sua destra = +x"""
import numpy as np,sys,time
from scipy.ndimage import map_coordinates,gaussian_filter
from skimage.measure import marching_cubes
f32=np.float32
V=lambda *a:np.array(a,f32)
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r,R=None):
    q=p-V(*c)
    if R is not None:q=q@R.astype(f32)
    r=V(*r);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def sfera(p,c,r): return np.linalg.norm(p-V(*c),axis=-1)-r
def cono(p,a,b,ra,rb):
    a,b=V(*a),V(*b);ab=b-a;h=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-h[...,None]*ab,axis=-1)-(ra+(rb-ra)*h)
def rot(ax=0,ay=0,az=0):
    c,s=np.cos,np.sin;X=np.array([[1,0,0],[0,c(ax),-s(ax)],[0,s(ax),c(ax)]]);Y=np.array([[c(ay),0,s(ay)],[0,1,0],[-s(ay),0,c(ay)]]);Z=np.array([[c(az),-s(az),0],[s(az),c(az),0],[0,0,1]]);return Z@Y@X
OC0=OC=V(.153,1.035,-1.536);RO=.097                       # occhio destro: centro e raggio (l'altro specchiato)
OD=V(.24,.03,-1);OD=OD/np.linalg.norm(OD)             # dove guarda la palpebra (poco in fuori)
ORO=rot(-.12,0,-.42)                                  # orecchio: base e piega
def orecchio(p,taglio):
    """padiglione: un triangolo incurvato, aperto in avanti e in fuori. p già specchiato su +x"""
    b=V(.275,1.265,-1.20);q=(p-b)
    # assi: su (verso la punta), lato, fuori-dalla-pagina (apertura)
    su=V(.42,.90,-.02);su/=np.linalg.norm(su);ap=V(.50,-.18,-.84);ap=ap-su*(ap@su);ap/=np.linalg.norm(ap);la=np.cross(su,ap)
    h=q@su;l=q@la;a=q@ap;H=.40 if taglio else .46;t=np.clip(h/H,-.4,1.05)
    w=.215*np.clip(1-np.clip(t,0,1),0,1)**(.72 if taglio else .85)+.006                # mezza larghezza, bordi un po' panciuti
    w=np.where(t<0,.215*np.clip(1+t*1.3,.05,1),w)
    ss=np.clip((t+.12)/.52,0,1);ss=ss*ss*(3-2*ss);w=np.where(l<0,w*(.20+.80*ss),w*np.clip(1+np.minimum(t,0)*4,0,1))      # il bordo esterno rientra verso la guancia
    con=a-2.1*l*l*(1.15-.5*np.clip(t,0,1))+.10*np.clip(t,0,1)**2*0   # foglio curvo: i bordi vengono avanti
    spes=.020+.018*np.clip(1-t,0,1.2)
    lam=np.abs(con)*.85-spes
    d=smax(lam,np.abs(l)-w,.02);d=smax(d,h-H*(1.02 if not taglio else .79),.02);d=smax(d,-h-.22,.02);return d
TC,TS=V(0,.80,-1.12),1.07    # la testa un po' più grande, attorno alla nuca
def testa(p):
    return testa1((p-TC)/TS+TC)*TS
def testa1(p):
    s=p.copy();s[...,0]=np.sqrt(p[...,0]**2+1e-5)
    d=ell(s,(0,1.075,-1.24),(.39,.335,.375))                      # cranio
    d=smin(d,ell(s,(0,1.17,-1.42),(.235,.175,.20)),.14)            # fronte
    d=smin(d,ell(s,(.215,.91,-1.33),(.225,.215,.26)),.13)          # guance
    d=smin(d,ell(s,(0,.915,-1.55),(.130,.125,.19),rot(-.35)),.13)    # canna del naso
    d=smin(d,ell(s,(.080,.785,-1.615),(.122,.092,.125)),.07)         # cuscinetti dei baffi
    d=smin(d,ell(s,(0,.695,-1.55),(.134,.078,.138)),.07)            # mento
    d=smin(d,ell(s,(.0,.838,-1.705),(.050,.034,.045)),.045)         # tartufo
    d=smin(d,ell(s,(.165,1.11,-1.52),(.12,.06,.085),rot(0,-.3,.2)),.07)  # arcata
    d=smin(d,ell(s,(.27,1.17,-1.19),(.125,.15,.17)),.10)          # tempie, sotto le orecchie
    # palpebre: un rigonfiamento attorno all'occhio, poi il taglio a mandorla
    d=smin(d,sfera(s,OC,RO+.018),.05)
    # solco dalla narice alla bocca e bocca
    d=smax(d,-cono(s,(0,.795,-1.765),(0,.735,-1.745),.010,.012),.03)
    
    d=smax(d,-ell(s,(.030,.832,-1.752),(.011,.009,.014),rot(0,0,.5)),.01)   # narici
    # orecchie: conca
    dx=orecchio(s,False);sx=orecchio(s,True);e=np.where(p[...,0]>0,sx,dx);d=smin(d,e,.075)
    d=smax(d,-ell(s,(.325,1.27,-1.285),(.075,.085,.06),rot(0,-.5,-.3)),.05)
    # taglio dell'occhio
    q=s-OC;a=q@OD;R=np.cross(V(0,1,0),OD);R/=np.linalg.norm(R);U=np.cross(OD,R);u=q@R*(1 if R[0]>0 else -1);v=q@U
    if (OD@np.cross(R,U))<0:pass
    ang=.24;u2=u*np.cos(ang)+v*np.sin(ang);v2=-u*np.sin(ang)+v*np.cos(ang)       # l'angolo interno scende verso il naso
    man=np.maximum(np.hypot(u2,v2+.037)-.090,np.hypot(u2,v2-.034)-.089)
    man=smin(man,cono(np.stack([u2,v2,0*u2],-1),(-.068,-.008,0),(-.092,-.024,0),.010,.004),.02)
    d=smax(d,-np.maximum(man,-a),.012)
    return d
SX=.90    # corpo più snello
def corpo(p,c0):
    s=p.copy();p=p/V(SX,1,1);s=p.copy();s[...,0]=np.abs(p[...,0])
    g=[(p[...,i]-c0[k][0])/.04 for i,k in enumerate('xyz')];d=map_coordinates(c0['dl'],[a.ravel() for a in g],order=1,mode='nearest').reshape(p.shape[:-1]).astype(f32)
    d=smax(d,(p[...,1]-.42)*.72-(p[...,2]+.80)*.69,.12)
    d=smin(d,cono(s,(0,.16,-.90),(0,.86,-1.16),.47,.30),.22)      # collo e petto
    d=smin(d,cono(s,(0,.27,-.50),(0,.98,-1.10),.30,.29),.16)
    d=smin(d,ell(s,(0,.02,-1.10),(.36,.42,.32)),.2)
    d=smin(d,ell(s,(0,-.12,.15),(.44,.44,.85)),.2)               # ventre
    d=smin(d,ell(s,(.33,-.12,1.05),(.25,.52,.44),rot(.25)),.16)      # coscia
    d=smin(d,ell(s,(.40,.12,-.82),(.17,.44,.27),rot(-.15)),.30)     # spalla
    # zampe: piede con quattro dita
    # davanti a sinistra (x negativa) Totore non ha il piede, dalla nascita: la zampa finisce arrotondata, senza dita
    sin=(p[...,0]<0)&(p[...,2]<-.2)&(p[...,1]<-1.0);mon=smax(d,-(p[...,2]+1.02+np.maximum(0,p[...,1]+1.40)*.75),.10);mon=smin(mon,cono(s,(.33,-1.25,-.93),(.325,-1.60,-.955),.105,.120),.05);piede=d
    for x,z in((.31,-1.06),(.335,1.17)):
        d=smin(d,ell(s,(x,-1.665,z),(.115,.085,.16)),.07)
        for i,(dx,dz) in enumerate(((-.082,-.115),(-.030,-.155),(.030,-.155),(.082,-.115))):
            d=smin(d,ell(s,(x+dx,-1.688,z+dz),(.034,.060,.066)),.010)
    d=np.where(sin,mon,d);d=smax(d,-(p[...,1]+1.752),.02)
    return d
def coda(p):
    a=[(0,.40,1.42,.150),(0,.47,2.15,.125),(0,.49,3.03,.110),(0,.49,3.75,.085),(0,.49,4.0,.055)];d=None
    for q,r in zip(a[:-1],a[1:]):
        c=cono(p,q[:3],r[:3],q[3],r[3]);d=c if d is None else np.minimum(d,c)
    return d
def griglia(lo,hi,h):
    ax=[np.arange(l,u+h,h,dtype=f32) for l,u in zip(lo,hi)];return ax,np.stack(np.meshgrid(*ax,indexing='ij'),-1)
def superficie(h=.016,solo_testa=False):
    c=dict(np.load('corpo0.npz'));c['dl']=gaussian_filter(c['d'],1.1)-.012
    lo,hi=((-.7,.45,-2.0),(.7,1.84,-.55)) if solo_testa else ((-.75,-1.80,-2.0),(.75,1.84,4.15))
    ax,p=griglia(lo,hi,h);d=corpo(p,c)
    if not solo_testa: d=smin(d,coda(p),.14)
    n=int(np.searchsorted(ax[2],-.6));m=int(np.searchsorted(ax[1],.35)) if not solo_testa else 0
    d[:,m:,:n]=smin(d[:,m:,:n],testa(p[:,m:,:n]),.13 if True else 0)
    v,f,_,_=marching_cubes(d,0,spacing=(h,)*3);v=v+V(*lo);a=v[f[:,::-1]];vol=np.einsum('ij,ij->',a[:,0],np.cross(a[:,1],a[:,2]));print('vol',vol);return v,f[:,::-1] if vol>0 else f
if __name__=='__main__':
    import trimesh
    from vedi import *
    t0=time.time();st='testa' in sys.argv;v,f=superficie(.012 if st else .022,st);t=trimesh.Trimesh(v,f,process=False);t=max(t.split(only_watertight=False),key=lambda c:len(c.vertices));
    print(len(t.vertices),t.is_watertight,time.time()-t0)
    if st:
        O=[trimesh.creation.icosphere(3,RO) for _ in(0,1)];[o.apply_scale(TS) for o in O];C1=(OC-TC)*TS+TC;O[0].apply_translation(C1);O[1].apply_translation(C1*V(-1,1,1));T=trimesh.util.concatenate([t]+O);C=np.tile([.8,.74,.66],(len(T.vertices),1));C[len(t.vertices):]=[.45,.6,.4]
        foglio([scatto(T,a,e,[0,1.08,-1.35],1.35,520,C) for a,e in((0,0),(-35,5),(-90,0),(0,60),(150,10),(35,-15))],'a.png',3)
    else: foglio([scatto(t,a,e,c,l,520) for a,e,c,l in((0,0,[0,-.1,0],3.9),(-90,0,[0,-.1,.9],6.2),(-40,10,[0,-.1,0],4.2),(150,15,[0,-.1,0.4],4.5),(0,89,[0,0,1],6),(-30,10,[.3,-1.5,-1],1))],'a.png',3)
