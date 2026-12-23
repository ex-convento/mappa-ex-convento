"""Sgabelli alti del Laboratorio (giro 125): dai due modelli di Sketchfab indicati da Francesco ai file della mappa e della pagina della serata.
  nero:  "Bar chair" di sunhawk_kingdom, 6199043ace3a4545afed4cea060bd7ce (CC BY 4.0)
  verde: "Chair" di inven2000, d886d8ef385f4402846dfb523292c86f (CC BY 4.0)
Senza texture: due materiali a testa. Altezza e larghezza misurate sulla foto del 23/12/2026 (circa 78 x 38 cm il nero, 74 x 40 il verde); il verde ha
meno triangoli, il guscio verde lime e, sotto la ciotola, il palo cromato sottile della foto al posto del cono bianco.
  python3 tools/sgabelli_alti.py <cartella con nero/ e verde/, i glTF scompattati>        servono numpy, scipy, fast-simplification
Scrive prova/modelli/sgabello_alto_{nero,verde}/ e serata/sgabelli.json."""
import json,os,sys,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from fast_simplification import simplify
RADICE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SRC=sys.argv[1]
def leggi(d):
    J=json.load(open(d+'/scene.gltf'));B=open(d+'/'+J['buffers'][0]['uri'],'rb').read()
    def acc(i):
        a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t={5126:'f4',5125:'u4',5123:'u2'}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];k=np.dtype(t).itemsize*n;s=v.get('byteStride') or k
        o=v.get('byteOffset',0)+a.get('byteOffset',0)+np.arange(a['count'])[:,None]*s+np.arange(k);return np.frombuffer(np.frombuffer(B,'u1')[o].tobytes(),t).reshape(-1,n)
    M=np.eye(4);out=[]
    def nodo(i,M):
        n=J['nodes'][i];M=M@(np.array(n['matrix']).reshape(4,4).T if 'matrix' in n else np.eye(4))
        if 'mesh' in n:p=J['meshes'][n['mesh']]['primitives'][0];out.append((acc(p['attributes']['POSITION'])@M[:3,:3].T+M[:3,3],acc(p['indices']).reshape(-1,3).astype(int)))
        for c in n.get('children',[]):nodo(c,M)
    for r in J['scenes'][0]['nodes']:nodo(r,M)
    P,T=out[0];_,k,w=np.unique(np.round(P,4),axis=0,return_index=True,return_inverse=True);P=P[k].astype(float);T=w.ravel()[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,2]!=T[:,0])]
    _,l=connected_components(coo_matrix((np.ones(len(T)*2),(T[:,:2].ravel(order='F'),np.r_[T[:,1],T[:,2]])),(len(P),)*2),False)
    return [(P,T[l[T[:,0]]==i]) for i in dict.fromkeys(l[T[:,0]])]
def compatta(P,T):u,i=np.unique(T,return_inverse=True);return P[u],i.reshape(-1,3)
def normali(P,T,angolo=42):
    """normali morbide, ma non oltre uno spigolo: ogni vertice si sdoppia dove le facce girano di più di `angolo`"""
    f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);a=np.linalg.norm(f,axis=1);T,f,a=T[a>1e-12],f[a>1e-12],a[a>1e-12];n=f/a[:,None]
    per=[[] for _ in P];[per[v].append(i) for i,t in enumerate(T) for v in t];c=np.cos(np.radians(angolo));V=[];N=[];I=[];gia={}
    for i,t in enumerate(T):
        for v in t:
            q=[j for j in per[v] if n[j]@n[i]>c];m=f[q].sum(0);m/=np.linalg.norm(m) or 1;k=(int(v),*np.round(m,2));
            if k not in gia:gia[k]=len(V);V.append(P[v]);N.append(m)
            I.append(gia[k])
    return np.array(V),np.array(N),np.array(I)
def unisci(L):
    V,N,I=[],[],[];k=0
    for P,T in L:a,b,c=normali(*compatta(P,T));V.append(a);N.append(b);I.append(c+k);k+=len(a)
    return np.vstack(V),np.vstack(N),np.concatenate(I)
def sfoltisci(P,T,quanti):P,T=compatta(P,T);p,t=simplify(P.astype('f4'),T.astype('i4'),target_count=quanti,agg=5);return p.astype(float),t.astype(int)
def misura(L,largo,alto):
    A=np.vstack([compatta(P,T)[0] for P,T in L]);a,b=A.min(0),A.max(0);s=np.array([largo/(b-a)[0],alto/(b-a)[1],largo/(b-a)[2]]);o=np.array([(a+b)[0]/2,a[1],(a+b)[2]/2]);return [((P-o)*s,T) for P,T in L]
def scrivi(nome,parti):
    """parti: {materiale: (V, N, I)}"""
    d=f'{RADICE}/prova/modelli/{nome}';os.makedirs(d,exist_ok=True);bin_=b'';BV=[];AC=[];PR=[];MA=[]
    def pezzo(a,t,tipo,ct,**o):
        nonlocal bin_;b=a.astype(t).tobytes();BV.append({'buffer':0,'byteOffset':len(bin_),'byteLength':len(b),'target':34963 if tipo=='SCALAR' else 34962});AC.append({'bufferView':len(BV)-1,'componentType':ct,'count':len(a),'type':tipo,**o});bin_+=b+b'\0'*(-len(b)%4);return len(AC)-1
    for (mat,(col,met,ruv)),(V,N,I) in parti.items():
        PR.append({'attributes':{'POSITION':pezzo(V,'f4','VEC3',5126,min=V.astype('f4').min(0).tolist(),max=V.astype('f4').max(0).tolist()),'NORMAL':pezzo(N,'f4','VEC3',5126)},'indices':pezzo(I,'u2','SCALAR',5123),'material':len(MA)})
        MA.append({'name':mat,'pbrMetallicRoughness':{'baseColorFactor':[*col,1],'metallicFactor':met,'roughnessFactor':ruv}})
    open(f'{d}/{nome}.bin','wb').write(bin_)
    json.dump({'asset':{'version':'2.0','generator':'tools/sgabelli_alti.py'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':nome}],'meshes':[{'primitives':PR}],'materials':MA,'accessors':AC,'bufferViews':BV,'buffers':[{'uri':nome+'.bin','byteLength':len(bin_)}]},open(f'{d}/{nome}.gltf','w'),separators=(',',':'))
    print(nome,'triangoli',sum(len(p[2]) for p in parti.values())//3,'KB',len(bin_)//1024)
    return {m[0]:{'p':np.round(V*1e4).astype(int).ravel().tolist(),'n':np.round(N*100).astype(int).ravel().tolist(),'i':I.tolist()} for m,(V,N,I) in parti.items()}
CROMO=('cromo',((.74,.75,.77),1,.2));PELLE=('pelle',((.012,.012,.013),0,.42));LIME=('lime',((.40,.44,.022),0,.28))
centro=lambda q:compatta(*q)[0].mean(0)
n=misura(leggi(SRC+'/nero'),.38,.78);n.sort(key=lambda q:compatta(*q)[0][:,1].max()-(1 if len(q[1])!=252 else 0));cuscino=[q for q in n if len(q[1])==252];ferro=[q for q in n if len(q[1])!=252]
esce={'nero':scrivi('sgabello_alto_nero',{CROMO:unisci(ferro),PELLE:unisci(cuscino)})}
v=leggi(SRC+'/verde');k=max(range(len(v)),key=lambda i:len(v[i][1]));P,T=v[k];P=P.copy();c=P[T.ravel()];asse=c[c[:,1]<.1][:,[0,2]].mean(0)
r=P[:,[0,2]]-asse;q=np.clip((P[:,1]-.24)/.06,0,1);q=q*q*(3-2*q);P[:,[0,2]]=asse+r*(.52+.48*q)[:,None]     # il cono sotto la ciotola diventa un palo
P,T=sfoltisci(P,T,2000);su=P[T].mean(1)[:,1]>.262
g=[compatta(P,T[su]),compatta(P,T[~su])]+[sfoltisci(*x,int(len(x[1])*.45)) if len(x[1])>800 else x for i,x in enumerate(v) if i!=k]
g=misura(g,.40,.74);esce['verde']=scrivi('sgabello_alto_verde',{CROMO:unisci(g[1:]),LIME:unisci(g[:1])})
json.dump(esce,open(f'{RADICE}/serata/sgabelli.json','w'),separators=(',',':'));print('sgabelli.json KB',os.path.getsize(f'{RADICE}/serata/sgabelli.json')//1024)
