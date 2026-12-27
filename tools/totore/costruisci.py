"""costruisce gatta/modelli/totore.glb (giro 187): forma, scheletro, pesi, immagini del pelo. Come si usa: LEGGIMI.md"""
import numpy as np,trimesh,fast_simplification,xatlas,json,struct,io,os,sys,cv2
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter
from PIL import Image
from posa import *
import forma
from forma import TC,TS,OC,RO
rng=np.random.default_rng(4)
liscia=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
LATO=512
# ---------- superficie ----------
v,f=forma.superficie(.0165);t=trimesh.Trimesh(v,f,process=False);t=max(t.split(only_watertight=False),key=lambda c:len(c.vertices))
trimesh.smoothing.filter_taubin(t,iterations=4)
v,f=np.asarray(t.vertices,np.float32),np.asarray(t.faces,np.int32)
# meno triangoli, ma le ombreggiature restano quelle della superficie fitta (giro 190)
fitta=trimesh.Trimesh(v,f,process=False);fitta.vertex_normals
v,f=fast_simplification.simplify(v,f,target_count=int(sys.argv[1]) if sys.argv[1:2] and sys.argv[1].isdigit() else 7000,agg=4)
t=trimesh.Trimesh(v,f,process=True);P=np.array(t.vertices);F=np.array(t.faces);_,_dd,_ti=trimesh.proximity.closest_point(fitta,P);_b=trimesh.triangles.points_to_barycentric(fitta.triangles[_ti],P).clip(0,1);N=nrm((fitta.vertex_normals[fitta.faces[_ti]]*_b[:,:,None]).sum(1));print('corpo',len(P),len(F),t.is_watertight)
# ---------- ossa ----------
J,B=apri('orig.glb');sk=J['skins'][0];nomi=[J['nodes'][j]['name'].rsplit('_',1)[0] for j in sk['joints']];ix={n:i for i,n in enumerate(nomi)}
I=acc(J,B,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float);LEG=np.linalg.inv(I)
giu=-(1-.62)*(LEG[ix['Head']][:3,3]-LEG[ix['Neck']][:3,3])
for n in ('Head','Ear.L','EarTip.L','Ear.R','EarTip.R','Eye.L','Eye.R','Whiskers.L','Whiskers.R'): LEG[ix[n]][:3,3]+=giu
# ---------- pesi: dal corpo originale (punto più vicino), testa orecchie e coda calcolate ----------
def pesi(P):
    m=next(m for m in J['meshes'] if m['name']=='Object_6')['primitives'][0];at=m['attributes'];p0=acc(J,B,at['POSITION']).astype(float);j0=acc(J,B,at['JOINTS_0']).astype(int);w0=acc(J,B,at['WEIGHTS_0']).astype(float)
    W0=np.zeros((len(p0),len(nomi)));np.add.at(W0,(np.arange(len(p0))[:,None],j0),w0)
    tt=trimesh.Trimesh(p0,acc(J,B,m['indices']).reshape(-1,3),process=False);q=P/[forma.SX,1,1];c,_,tri=trimesh.proximity.closest_point(tt,q);b=trimesh.triangles.points_to_barycentric(tt.triangles[tri],c);W=(W0[tt.faces[tri]]*b[...,None]).sum(1)
    for n in ('Head','Ear.L','EarTip.L','Ear.R','EarTip.R','Eye.L','Eye.R','Whiskers.L','Whiskers.R'):
        W[:,ix['Neck']]+=W[:,ix[n]]*0+0*W[:,0];W[:,ix[n]]=0
    vuoti=W.sum(1)<.05;W[vuoti,ix['Neck']]=1;W/=W.sum(1,keepdims=True)
    # coda
    z=P[:,2];K=[LEG[ix[n]][2,3] for n in ('TailBase','TailBaseMiddle','TailTipMiddle','TailTip')];a=[liscia(K[0]+.02,K[0]+.38,z)]+[liscia(k-.3,k+.3,z) for k in K[1:]]+[0*z]
    a[0]=a[0]*liscia(.15,.33,P[:,1]);W*=1-a[0][:,None]
    for i,n in enumerate(('TailBase','TailBaseMiddle','TailTipMiddle','TailTip')): W[:,ix[n]]+=a[0]*(np.prod(a[1:i+1],axis=0) if i else 1)*(1-a[i+1])
    return W
def lisciapesi(W,F,n,giri):
    E=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0)
    for _ in range(giri):
        S=W.copy();k=np.ones(n);np.add.at(S,E[:,0],W[E[:,1]]);np.add.at(S,E[:,1],W[E[:,0]]);np.add.at(k,E[:,0],1);np.add.at(k,E[:,1],1);W=S/k[:,None]
    return W
def testapesi(P,W):
    # lungo l'asse del collo: dalla base alla nuca
    s=(P[:,1]-.62)*.80-(P[:,2]+1.02)*.60;h=liscia(-.20,.12,s)
    W=W*(1-h[:,None]);W[:,ix['Head']]+=h
    for lato,n in((1,'R'),(-1,'L')):
        q=(P*[lato,1,1]-TC)/TS+TC-[.275,1.265,-1.20];su=nrm(np.array([.42,.90,-.02]));t=q@su/.40;e=liscia(.10,.55,t)*(q[:,0]>-.12);W[:,ix['Head']]-=e*h;W[:,ix['Ear.'+n]]+=e*h
    return W
W=testapesi(P,lisciapesi(pesi(P),F,len(P),6))
# ---------- occhi, palpebre, baffi (duri, senza pelo) ----------
OD=np.array(forma.OD,float);C1=(np.array(OC)-np.array(TC))*TS+np.array(TC);R1=RO*TS
extra=[]   # (P,F,N,tipo,osso) tipo 1 occhio 2 palpebra 3 baffo
def palla(n,m,r,fmin,fmax): # settori: polo verso +y
    p,ff=[],[]
    for i in range(n+1):
        a=fmin+(fmax-fmin)*i/n
        for k in range(m+1): b=2*np.pi*k/m;p.append([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)])
    for i in range(n):
        for k in range(m): q=i*(m+1)+k;ff+=[[q,q+1,q+m+1],[q+1,q+m+2,q+m+1]]
    return np.array(p),np.array(ff)
def verso(asse): # rotazione che porta +y su asse
    y=nrm(np.array(asse,float));x=nrm(np.cross(y,[0,0,1]) if abs(y[2])<.9 else np.cross(y,[1,0,0]));return np.stack([x,y,np.cross(x,y)],1)
def orienta(p,ff):
    a=p[ff];return ff if (np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])*a.mean(1)).sum()>0 else ff[:,::-1]
for lato,n in((1,'R'),(-1,'L')):
    M=np.array([lato,1,1.]);od=OD*M;c=C1*M;RI=nrm(np.cross([0,1,0],od));UP=np.cross(od,RI)
    q,ff=palla(8,20,1,0,1.45);q=q@verso(od).T;extra.append((c+q*R1,orienta(q,ff),q,1,'Head',(q@od,q@RI*lato,q@UP)))
    n0=nrm(-od*np.sin(np.radians(52))+UP*np.cos(np.radians(52)));q,ff=palla(6,18,1,0,np.pi/2);q=q@verso(n0).T;extra.append((c+q*R1*1.05,orienta(q,ff),q,2,'Eye.'+n,(q@n0,q@RI,q@UP)))
    LEG[ix['Eye.'+n]]=np.vstack([np.c_[np.stack([RI,UP,np.cross(RI,UP)],1)*np.linalg.norm(LEG[ix['Head']][:3,0]),c],[0,0,0,1]])     # la palpebra gira attorno al primo asse
    # baffi: dal cuscinetto, in fuori e un po' in giù
    base=[]
    for r in range(3):
        for k in range(3): base.append((.130+.040*k,.830-.036*r+.004*k,.30+.10*k-.03*r+rng.uniform(-.05,.05),.12-.20*r+rng.uniform(-.09,.09)))
    base+=[(.19,1.19,.17,1.15)]     # sopra l'occhio
    for bx,by,lu,sa in base:
        o=np.array([[bx*lato,by,-3.]]);loc,_,_=t.ray.intersects_location(o,[[0,0,1.]],multiple_hits=False)
        if not len(loc):continue
        p0=loc[0];d=nrm(np.array([lato*.92,sa*.55,-.28+(bx-.12)*2.2]));g=np.array([0,-.30,.26]);s=np.linspace(0,1,7);L=p0-d*.01+d*(s*lu)[:,None]+g*(s*s*lu)[:,None]
        T=nrm(np.gradient(L,axis=0));a=nrm(np.cross(T,[0,1,0]));b=np.cross(T,a);r=.0027*(1-s)**.7+.0005;p=np.concatenate([L+r[:,None]*(np.cos(q)*a+np.sin(q)*b) for q in(0,2.094,4.189)]);nn=np.concatenate([np.cos(q)*a+np.sin(q)*b for q in(0,2.094,4.189)])
        ff=[[(j%3)*7+i,((j+1)%3)*7+i,(j%3)*7+i+1] for j in range(3) for i in range(6)]+[[((j+1)%3)*7+i,((j+1)%3)*7+i+1,(j%3)*7+i+1] for j in range(3) for i in range(6)];extra.append((p,np.array(ff),nn,3,'Head',None))
# ---------- pelo: lunghezza e verso della punta (unità del modello) ----------
def pelo(P,N):
    x,y,z=P.T;ax=np.abs(x);L=np.full(len(P),.058)
    L=np.where(y<-.05,.058+.022*liscia(-.05,-.35,-y*-1)*0+.02*liscia(.1,.7,-N[:,1]),L)                                       # pancia
    L+=.022*liscia(-.9,-1.2,z*-1*-1)*0;L+=.024*liscia(.2,.8,-N[:,2])*liscia(.75,.5,y)*liscia(-.6,-.3,y)*(z<-.9)      # petto
    L*=1-.55*liscia(-.6,-1.1,y)*1.;L*=1-.55*liscia(-1.45,-1.62,y)                                         # zampe
    L=np.where(z>1.7,.075*(1-.35*liscia(3.4,4.1,z)),L)                                                  # coda
    q=(P-np.array(TC))/TS+np.array(TC);testa=liscia(.55,.75,y)*(z<-.75)
    muso=liscia(-1.38,-1.62,q[:,2]);L=L*(1-testa)+testa*(.046*(1-muso)+.017*muso)
    fronte=np.linalg.norm(q-[0,.83,-1.74],axis=1);L*=liscia(.045,.13,fronte)                              # tartufo nudo
    for s in(1,-1):
        L*=liscia(.095,.16,np.linalg.norm(q-np.array(OC)*[s,1,1],axis=1)*1.0)                            # palpebre nude
        e=(q*[s,1,1]-[.275,1.265,-1.20])@nrm(np.array([.42,.90,-.02]))/.4;L=np.where((e>.12)&(q[:,0]*s>.1)&(q[:,1]>1.25),.018,L)
    D=np.zeros_like(P);D[:]=[0,-.25,1]                                                                  # all'indietro e in giù
    D=np.where((y<-.5)[:,None],np.array([0,-1,.15]),D);muz=np.stack([np.sign(x)*np.minimum(1,ax*6),(q[:,1]-.83)*1.2,np.full(len(x),.6)],1);D=np.where((testa>.5)[:,None],muz,D);D=np.where((z>1.7)[:,None],np.array([0,0,1.]),D)
    D=nrm(D-N*(D*N).sum(1,keepdims=True));return N*(L*.62)[:,None]+D*(L*.55)[:,None],L
# ---------- due immagini: viso (muso e occhi) e resto ----------
q=(P-np.array(TC))/TS+np.array(TC);cen=q[F].mean(1);viso=(cen[:,2]<-1.33)&(cen[:,1]>.62)&(cen[:,1]<1.45)
def coordinate(P,F,N,lato=LATO,bordo=3):
    a=xatlas.Atlas();a.add_mesh(P.astype(np.float32),F.astype(np.uint32),N.astype(np.float32));co=xatlas.ChartOptions();co.max_cost=6;co.normal_deviation_weight=.6;co.max_iterations=3;po=xatlas.PackOptions();po.resolution=lato;po.padding=bordo;po.bruteForce='fine' in sys.argv;po.rotate_charts=True
    lo,hi=5,2000                                   # la scala più grande che sta in un'immagine sola
    a.generate(co,po);tx=a.texels_per_unit
    for k in np.linspace(1.25,.6,27):
        a=xatlas.Atlas();a.add_mesh(P.astype(np.float32),F.astype(np.uint32),N.astype(np.float32));po.texels_per_unit=tx*k;a.generate(co,po)
        if a.atlas_count==1 and a.width<=lato and a.height<=lato:break
    vm,fi,uv=a[0];uv=uv*[a.width,a.height]/lato;print('atlante',a.width,a.height,a.chart_count,'texel/unità',round(a.texels_per_unit),a.atlas_count);return vm.astype(int),fi.astype(int),uv,a.texels_per_unit
def raster(P,F,N,UV,lato):
    pos=np.zeros((lato,lato,3));nor=np.zeros((lato,lato,3));ok=np.zeros((lato,lato),bool);U=UV*lato-.5
    for a,b,c in F:
        A,Bb,C=U[a],U[b],U[c];x0,y0=np.floor(np.minimum(np.minimum(A,Bb),C)-.5).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(A,Bb),C)+.5).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,lato-1),min(y1,lato-1)
        d=(Bb[1]-C[1])*(A[0]-C[0])+(C[0]-Bb[0])*(A[1]-C[1])
        if abs(d)<1e-9 or x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));l1=((Bb[1]-C[1])*(X-C[0])+(C[0]-Bb[0])*(Y-C[1]))/d;l2=((C[1]-A[1])*(X-C[0])+(A[0]-C[0])*(Y-C[1]))/d;l3=1-l1-l2;k=(l1>-.03)&(l2>-.03)&(l3>-.03)
        if not k.any():continue
        l=np.stack([l1[k],l2[k],l3[k]],1);pos[Y[k],X[k]]=l@P[[a,b,c]];nor[Y[k],X[k]]=l@N[[a,b,c]];ok[Y[k],X[k]]=True
    return pos,nrm(nor),ok
from pelo_foto import colore
def allarga(c,ok,n=6):
    ok=ok.copy()
    for _ in range(n):
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            s=np.roll(ok,(dy,dx),(0,1));k=s&~ok;c[k]=np.roll(c,(dy,dx),(0,1))[k];ok|=k
    c[~ok]=c[ok].mean(0);return c
pezzi=[]
for nome,sel in(('viso',viso),('corpo',~viso)):
    ff=F[sel];us,inv=np.unique(ff,return_inverse=True);p,n,w=P[us],N[us],W[us];ff=inv.reshape(-1,3);bordo=24 if nome=='viso' else 0
    vm,fi,uv,tx=coordinate(p,ff,n,LATO-bordo);uv=uv*(LATO-bordo)/LATO;p,n,w=p[vm],n[vm],w[vm];pos,nor,ok=raster(p,fi,n,uv,LATO);img=np.zeros((LATO,LATO,3));img[ok]=colore(pos[ok],nor[ok],tx);img=allarga(img,ok)
    D,L=pelo(p,n);tipo=np.zeros(len(p))
    if nome=='viso':
        # in basso una striscia: baffi bianchi, palpebra, e l'iride a parte (disegnata in una sfera schiacciata: vedi sotto)
        img[LATO-20:LATO,:40]=[.84,.82,.77];y0=LATO-20
        grad=np.linspace(0,1,120)[None,:,None];img[y0:,60:180]=np.array([.10,.08,.07])*(1-liscia(.02,.16,grad))+np.array([.33,.27,.20])*liscia(.02,.16,grad)
        PP,NN,WW,UU,DD,FF,TT=[p],[n],[w],[uv],[D],[fi],[tipo];o=len(p)
        for e in extra:
            ep,ef,en,et,osso,g=e;ew=np.zeros((len(ep),len(nomi)));ew[:,ix[osso]]=1
            if et==3:eu=np.tile([20/LATO,(LATO-10)/LATO],(len(ep),1))
            elif et==2:eu=np.stack([(62+116*np.clip(g[0],0,1))/LATO,np.full(len(ep),(LATO-10)/LATO)],1)
            else:eu=np.stack([2+g[1],2+g[2]],1)            # occhio: coordinate oltre 1, il gioco disegna l'iride da lì
            PP.append(ep);NN.append(en);WW.append(ew);UU.append(eu);DD.append(np.zeros_like(ep));FF.append(ef+o);TT.append(np.full(len(ep),et));o+=len(ep)
        p,n,w,uv,D,fi,tipo=map(np.concatenate,(PP,NN,WW,UU,DD,FF,TT))
    pezzi.append(dict(nome=nome,p=p,n=n,w=w,uv=uv,D=D,f=fi,tipo=tipo,img=img,tx=tx));Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8)).save(nome+'.png')
import pickle;pickle.dump(dict(pezzi=pezzi,LEG=LEG,nomi=nomi),open('pezzi.pkl','wb'))
# ---------- file glb: nodi e animazioni di prima, corpo nuovo ----------
nod=J['nodes']
for nd in nod: nd.pop('mesh',None);nd.pop('skin',None)
occhi=[j for j in sk['joints'] if nod[j]['name'].startswith('Eye.')];testa=next(i for i in range(len(nod)) if nod[i]['name'].startswith('Head'))
for j in occhi:
    n=nod[j]['name'].rsplit('_',1)[0];M=np.linalg.inv(LEG[ix['Head']])@LEG[ix[n]];nod[j].pop('matrix',None)
    s=np.linalg.norm(M[:3,:3],axis=0);R=M[:3,:3]/s;tr=trimesh.transformations.quaternion_from_matrix(np.vstack([np.c_[R,[0,0,0]],[0,0,0,1]]));nod[j]['translation']=M[:3,3].tolist();nod[j]['rotation']=[tr[1],tr[2],tr[3],tr[0]];nod[j]['scale']=s.tolist()
    assert nod[testa]['children'].count(j)==1
dati=bytearray();viste,ac=[],[]
def vista(b,**k):
    while len(dati)%4:dati.append(0)
    viste.append(dict(buffer=0,byteOffset=len(dati),byteLength=len(b),**k));dati.extend(b);return len(viste)-1
def nuovo(a,tipo,ct,norm=False,mm=False,target=34962):
    d=dict(bufferView=vista(a.tobytes(),target=target) if target else vista(a.tobytes()),componentType=ct,count=len(a),type=tipo)
    if norm:d['normalized']=True
    if mm:d.update(min=a.min(0).tolist() if a.ndim>1 else [float(a.min())],max=a.max(0).tolist() if a.ndim>1 else [float(a.max())])
    ac.append(d);return len(ac)-1
usate={}
for an in J['animations']:
    an['channels']=[c for c in an['channels'] if c['target']['node'] not in occhi]
    us=sorted({c['sampler'] for c in an['channels']});an['samplers']=[an['samplers'][i] for i in us]
    for c in an['channels']:c['sampler']=us.index(c['sampler'])
bl=bytearray();TIPO={1:'SCALAR',3:'VEC3',4:'VEC4'};da=[]
for an in J['animations']:
    for s in an['samplers']:
        for k in('input','output'):
            i=s[k]
            if i not in usate:
                a=acc(J,B,i).astype(np.float32);ac.append(dict(bufferView=None,byteOffset=len(bl),componentType=5126,count=len(a),type=TIPO[a.shape[1]],**(dict(min=[float(a.min())],max=[float(a.max())]) if k=='input' else {})));bl.extend(a.tobytes());usate[i]=len(ac)-1;da.append(ac[-1])
            s[k]=usate[i]
va=vista(bytes(bl))
for a in da:a['bufferView']=va
pr=[]
IMG=[]
for k,z in enumerate(pezzi):
    o=np.argsort(-z['w'],1)[:,:4];w=np.take_along_axis(z['w'],o,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
    n8=np.c_[np.round(nrm(z['n'])*127),np.zeros(len(o))].astype(np.int8);d8=np.c_[np.round(np.clip(z['D']/.12,-1,1)*127),z['tipo']*30].astype(np.int8)
    at=dict(POSITION=nuovo(z['p'].astype(np.float32),'VEC3',5126,mm=True),NORMAL=nuovo(n8,'VEC3',5120,True),TEXCOORD_0=nuovo(z['uv'].astype(np.float32),'VEC2',5126),JOINTS_0=nuovo(np.where(w8>0,o,0).astype(np.uint8),'VEC4',5121),WEIGHTS_0=nuovo(w8.astype(np.uint8),'VEC4',5121,True),_PELO=nuovo(d8,'VEC4',5120,True))
    viste[ac[at['NORMAL']]['bufferView']]['byteStride']=4
    pr.append(dict(attributes=at,indices=nuovo(z['f'].astype(np.uint16).ravel(),'SCALAR',5123,target=34963),material=k));b=io.BytesIO();Image.fromarray((np.clip(z['img'],0,1)*255).astype(np.uint8)).save(b,'JPEG',quality=91,subsampling=0);IMG.append(dict(bufferView=vista(b.getvalue()),mimeType='image/jpeg',name='pelo_'+z['nome']))
ib=np.linalg.inv(LEG).transpose(0,2,1).astype(np.float32).reshape(-1,16);ibm=nuovo(ib,'MAT4',5126,target=None)
radice=next(i for i,n in enumerate(nod) if n['name']=='Object_15');nod[radice].update(mesh=0,skin=0)
sk=dict(sk,inverseBindMatrices=ibm)
G=dict(asset=J['asset'],scene=J.get('scene',0),scenes=J['scenes'],nodes=nod,skins=[sk],animations=J['animations'],accessors=ac,bufferViews=viste,buffers=[dict(byteLength=0)],meshes=[dict(name='Totore',primitives=pr)],
 images=IMG,samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],textures=[dict(source=k,sampler=0) for k in range(len(IMG))],
 materials=[dict(name='Pelo_'+z['nome'],pbrMetallicRoughness=dict(baseColorTexture=dict(index=k),metallicFactor=0,roughnessFactor=.85),extras=dict(texel=round(float(z['tx']),1))) for k,z in enumerate(pezzi)])
while len(dati)%4:dati.append(0)
G['buffers'][0]['byteLength']=len(dati);js=json.dumps(G,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
out=struct.pack('<III',0x46546C67,2,28+len(js)+len(dati))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(dati),0x004E4942)+bytes(dati)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../gatta/modelli/totore.glb'),'wb').write(out);print('glb',len(out)//1024,'KB',sum(len(z['f']) for z in pezzi),'triangoli',sum(len(z['p']) for z in pezzi),'vertici')
