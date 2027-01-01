# quello che si vede oltre le porte: solo i triangoli visti, colori in un'immagine sola per luce
import json,sys,numpy as np,base64
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
LATO=int(sys.argv[1]) if len(sys.argv)>1 else 2048;SOGLIA=60;ALFA={'studio':2,'deposito':4,'zona-forni':2,'patio':2}
V=json.load(open('oltre.json'));G={};IM={};sc={}
for d,L in V.items():
    for s,i,t,c in L:sc.setdefault((s,i),{}).setdefault(t,0);sc[(s,i)][t]+=c
R=[];M=[]
for (s,i),T in sc.items():
    if s not in G:G[s]=json.load(open(f'geo1/geo-{s}.json'))
    g=G[s][i];al=bool(g.get('vetro') or g.get('foglia'));k=[t for t,c in T.items() if c>SOGLIA]
    if not k:continue
    P=np.array(g['pos']).reshape(-1,3);I=np.array(g['idx']).reshape(-1,3)[k];U=np.array(g['uv']).reshape(-1,2)/65535*4096;st=np.array(g['st']);N=len(P)
    _,l=cc(coo_matrix((np.ones(2*len(I)),(np.r_[I[:,0],I[:,1]],np.r_[I[:,1],I[:,2]])),(N,N)),directed=False);lt=l[I[:,0]]
    for c in np.unique(lt):
        T2=I[lt==c];v=np.unique(T2);pg=ALFA[s] if al else int(st[v[0]]);a=np.floor(U[v].min(0)).astype(int);b=np.ceil(U[v].max(0)).astype(int)
        R.append([s,pg,a[0],a[1],max(1,b[0]-a[0]),max(1,b[1]-a[1])]);M.append((P,U,T2,len(R)-1,'v' if g.get('vetro') else 'f' if al else None,{'deposito':'N','studio':'O'}.get(s,'S')))
PO=np.array([[-3.52,1.1,2.5],[3.1,1.1,2.5],[-3.27,1.1,-2.5],[-6,1,-.79]])
F=[]
for P,U,T2,r,_,_w in M:
    c=P[np.unique(T2)];piano=np.ptp(c[:,1])<.05 and c[:,1].max()<.06 and R[r][4]*R[r][5]>9000;F.append((2.2 if piano else 1)*min(1,1.6/max(.1,min(np.linalg.norm(c-p,axis=1).min() for p in PO))))
TINTA=5
def dim(i,S):
    r=R[i];w,h=r[4]*S*F[i],r[5]*S*F[i]
    return (4,4,1) if max(w,h)<=TINTA else (int(np.ceil(w))+4,int(np.ceil(h))+4,0)
def impacca(S):
    W=[dim(i,S) for i in range(len(R))];P={};x=y=h=0
    for i in sorted(range(len(R)),key=lambda i:(-W[i][1],-W[i][0])):
        w,a,t=W[i]
        if x+w>LATO:y+=h;x=h=0
        if y+a>LATO or w>LATO:return
        h=max(h,a);P[i]=(x,y,w,a,t);x+=w
    return P
lo,hi=.02,1.
while hi-lo>.01:
    m=(lo+hi)/2
    if impacca(m):lo=m
    else:hi=m
S=lo;POS=impacca(S)
print('tinte',sum(p[4] for p in POS.values()));print('ritagli',len(R),'scala',round(S,2),'area',sum(r[4]*r[5] for r in R)/4096**2)
def img(s,l,p):
    k=(s,l,p)
    if k not in IM:IM[k]=Image.open(f'r-{s}-{l}-{p}.png').convert('RGBA')
    return IM[k]
for l in('giorno','notte'):
    A=Image.new('RGBA',(LATO,LATO),(128,120,110,255))
    for i,(s,p,x,y,w,h) in enumerate(R):
        X,Y,W,H,t=POS[i];k=1/(S*F[i])
        if t:A.paste(tuple(int(q) for q in np.array(img(s,l,p).crop((x,y,x+w,y+h))).reshape(-1,4).mean(0)),(X,Y,X+W,Y+H));continue
        A.paste(img(s,l,p).resize((W,H),Image.BOX if k>1.6 else Image.BILINEAR,box=(max(0,x-2*k),max(0,y-2*k),min(4096,x-2*k+W*k),min(4096,y-2*k+H*k))),(X,Y))
    A.save(f'oltre-{l}.webp',quality=70,alpha_quality=70)
out=[];B=[]
for w,t in[(w,t) for w in'NSO' for t in(None,'v','f')]:
    Q=[m for m in M if m[4]==t and m[5]==w]
    if not Q:continue
    VP=[];VU=[];VI=[];k=0
    for P,U,T,r,_,_w in Q:
        v,inv=np.unique(T,return_inverse=True);X,Y,W,H,t1=POS[r];VP.append(P[v]);VU.append((np.full((len(v),2),[X+2,Y+2],float) if t1 else (U[v]-[R[r][2],R[r][3]])*S*F[r]+[X+2,Y+2])/LATO);VI.append(inv.ravel()+k);k+=len(v)
    P=np.vstack(VP);U=np.vstack(VU).clip(0,1);I=np.concatenate(VI);o=P.min(0);d=float((P.max(0)-o).max());b32=k>65535
    out.append(dict(w=w,t=t,o=[round(float(x),4) for x in o],s=d/65535,v=k,i=len(I),l=int(b32)))
    B+=[np.round((P-o)/d*65535).astype('<u2').tobytes(),np.round(U*65535).astype('<u2').tobytes()];
    pad=(-sum(map(len,B)))%4;B.append(b'\0'*pad);B.append(I.astype('<u4' if b32 else '<u2').tobytes());B.append(b'\0'*((-len(B[-1]))%4))
b=b''.join(B);open('oltre.bin','wb').write(b);json.dump(out,open('oltre-pezzi.json','w'))
import os,gzip;print(out,len(b),'gz',len(gzip.compress(b)),os.path.getsize('oltre-giorno.webp'),os.path.getsize('oltre-notte.webp'),'tri',sum(x['i'] for x in out)//3)
