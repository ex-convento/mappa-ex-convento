"""Ultimo passo di tools/serata_luce.js: pulisce il rumore e scrive luce.bin, luce.json, luce_*.webp e ombra_sedia.webp."""
import sys,json,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt
W,OUT=sys.argv[1:3];I=json.load(open(W+'/scena.json'));d=np.fromfile(W+'/luce.out','f4');K=I['scala']
np_=I['vertici']+sum(s['W']*s['H'] for s in I['sup']);P=d[:np_*7].reshape(-1,7);d=d[np_*7:]
q=lambda e:(np.sqrt(np.clip(e/K,0,1))*255+.5).astype('u1')
v=P[:I['vertici']]
# gli spigoli hanno più vertici nello stesso punto: stessa luce per tutti. Fuori dai muri (si vede solo nello spaccato) una luce fissa
h=np.fromfile(W+'/scena.bin','i4',6);g=np.fromfile(W+'/scena.bin','f4')[6+h[0]*15+h[1]*12+3:][:len(v)*6].reshape(-1,6);_,k=np.unique(np.round(g*np.array([500,500,500,8,8,8])),axis=0,return_inverse=True);k=k.ravel();c=np.bincount(k)
v=np.stack([np.bincount(k,v[:,i])[k]/c[k] for i in range(7)],1).astype('f4');x,y,z=g[:,:3].T;fuori=(v[:,6]<.6)&(v[:,:6].sum(1)<.12)&((abs(z)>2.502)|(x<-6.002)|(x>4.373+(z+2.5)*.33+.003)|(y>3.19));v[fuori]=0;v[fuori,:3]=np.array(I['tinta'])*.35
print('vertici: luce media',(v[:,:3]+v[:,3:6]).mean(0).round(2),'massima',(v[:,:3]+v[:,3:6]).max().round(1));B=[q(v[:,:3]+v[:,3:6]).tobytes()];o=I['vertici']
for s in I['sup']:
    n=s['W']*s['H'];t=P[o:o+n].reshape(s['H'],s['W'],7);o+=n
    m=(t[...,6]>.6).astype('f4');sf=lambda a:gaussian_filter(a*m[...,None],(1.6,1.6,0))/np.maximum(gaussian_filter(m,1.6),1e-3)[...,None]
    e=t[...,:3]+sf(t[...,3:6])
    if m.any() and not m.all():i=distance_transform_edt(m<.5,return_distances=False,return_indices=True);e=e[i[0],i[1]]
    print(s['nome'],'media',e.mean((0,1)).round(2),'massima',e.max().round(1),'validi',m.mean().round(3));Image.fromarray(q(e)[::-1]).save(f"{OUT}/luce_{s['nome']}.webp",lossless=True,method=6)
nv=int(np.prod(I['n']));V=d[:nv*6].reshape(-1,6);d=d[nv*6:]
# volume: colore e direzione media (riferita alla media dei tre colori)
a=np.zeros((nv,6),'u1');a[:,:3]=np.maximum(q(V[:,:3]),1);e2=((a[:,:3]/255.)**2*K).mean(1)
a[:,3:]=np.clip((V[:,3:]/(2*e2[:,None])+1)*127.5+.5,0,255).astype('u1')
ns=sum(I['sedia']);s=np.clip(.14+.86*d[:ns],0,1);d=d[ns:];B+=[(s*255+.5).astype('u1').tobytes(),a.tobytes()];open(OUT+'/luce.bin','wb').write(b''.join(B))
json.dump({k:I[k] for k in ('vertici','sedia','n','origine','passo')},open(OUT+'/luce.json','w'))
g=gaussian_filter(d[:128*128].reshape(128,128),1.0,mode='nearest');y,x=np.mgrid[0:128,0:128]/127*2-1;b=np.clip((1-np.maximum(abs(x),abs(y)))/.25,0,1);b=b*b*(3-2*b);g=1-(1-g)*b
Image.fromarray((np.clip(g,0,1)*255+.5).astype('u1')).convert('RGB').save(OUT+'/ombra_sedia.webp',quality=92);print('ombra: minimo',g.min().round(2))
