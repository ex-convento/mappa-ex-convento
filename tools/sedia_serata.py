"""Dalla sedia di Sketchfab a serata/sedia.json (giro 122): via texture e pavimento, raddrizzata, portata a 53 x 57 x 81 cm, seduta verso +x.
  python3 tools/scarica_sketchfab.py f353bbc60e6747de83fd0c616fd970b3 sedia 512   (in una cartella di prova, non serve nel progetto)
  python3 tools/sedia_serata.py <cartella del modello> serata/sedia.json
"""
import json,sys,numpy as np
d,out=sys.argv[1:];g=json.load(open(d+'/scene.gltf'));b=open(d+'/'+g['buffers'][0]['uri'],'rb').read()
CT={5126:'<f4',5125:'<u4',5123:'<u2'}
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC3':3}[a['type']];t=np.dtype(CT[a['componentType']]);st=v.get('byteStride') or t.itemsize*n
    o=v.get('byteOffset',0)+a.get('byteOffset',0);return np.array([np.frombuffer(b,t,n,o+k*st) for k in range(a['count'])]).reshape(-1,n)
P={}
def vai(i,M):
    n=g['nodes'][i]
    if 'matrix' in n:M=M@np.array(n['matrix']).reshape(4,4).T
    if 'mesh' in n and 'Plane' not in n['name']:
        for p in g['meshes'][n['mesh']]['primitives']:
            v=acc(p['attributes']['POSITION'])@M[:3,:3].T+M[:3,3];N=acc(p['attributes']['NORMAL'])@np.linalg.inv(M[:3,:3])
            k='cuscini' if g['materials'][p['material']]['name']=='tkan' else 'struttura';P.setdefault(k,[]).append((v,N,acc(p['indices']).ravel()))
    for c in n.get('children',[]):vai(c,M)
for r in g['scenes'][0]['nodes']:vai(r,np.eye(4))
# il modello è girato di qualche grado attorno alla verticale: si raddrizza cercando l'ingombro in pianta più piccolo
Q=np.vstack([v for v,_,_ in P['struttura']])[:,[0,2]]
def ing(t):
    c,q=np.cos(t),np.sin(t);w=Q@np.array([[c,-q],[q,c]]).T;return np.prod(np.ptp(w,axis=0))
t=min(np.radians(np.arange(-25,25,.1)),key=ing);print('raddrizzato di',np.degrees(t).round(1));c,q=np.cos(t),np.sin(t);Y=np.array([[c,0,-q],[0,1,0],[q,0,c]])
P={k:[(v@Y.T,n@Y.T,i) for v,n,i in L] for k,L in P.items()}
V=np.vstack([v for L in P.values() for v,_,_ in L]);lo,hi=V.min(0),V.max(0);print('orig',lo,hi)
F=np.vstack([v for v,_,_ in P['cuscini']]);print('cuscini',F.min(0),F.max(0))
# asse della profondità: quello lungo cui lo schienale (parte alta) è spostato
alto=V[V[:,1]>lo[1]+.8*(hi[1]-lo[1])].mean(0)-(lo+hi)/2;ax=0 if abs(alto[0])>abs(alto[2]) else 2;s=-np.sign(alto[ax]);print('schienale verso',ax,alto)
oth=2-ax;R=np.zeros((3,3));R[0,ax]=s;R[1,1]=1;R[2,oth]=1
if np.linalg.det(R)<0:R[2,oth]=-1
c=(lo+hi)/2;c[1]=lo[1];W=(V-c)@R.T;dim=W.max(0)-W.min(0);S=np.array([.57,.81,.53])/dim;print('scala',S)
o={}
for k,L in P.items():
    p=[];n=[];ix=[];b0=0
    for v,N,i in L:
        q=((v-c)@R.T)*S;m=(N@R.T)/S;m/=np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-9);p.append(q);n.append(m);ix.append(i+b0);b0+=len(v)
    p=np.vstack(p);n=np.vstack(n);o[k]={'p':np.round(p*1e4).astype(int).ravel().tolist(),'n':np.round(n*100).astype(int).ravel().tolist(),'i':np.concatenate(ix).astype(int).tolist()};print(k,len(p),p.min(0).round(3),p.max(0).round(3))
json.dump(o,open(out,'w'),separators=(',',':'))
