from leggi import *
def quat(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def mondo(J,B,anim='Idle',t=0.):
    N=J['nodes'];L=[dict(t=n.get('translation',[0,0,0]),r=n.get('rotation',[0,0,0,1]),s=n.get('scale',[1,1,1]),m=n.get('matrix')) for n in N]
    if anim:
        a=next(a for a in J['animations'] if a['name']==anim)
        for c in a['channels']:
            s=a['samplers'][c['sampler']];ti=acc(J,B,s['input']).ravel();v=acc(J,B,s['output'])
            k=np.array([np.interp(t,ti,v[:,i]) for i in range(v.shape[1])]);p=c['target']['path']
            if p=='rotation':
                i=max(0,min(len(ti)-2,np.searchsorted(ti,t)-1)) if len(ti)>1 else 0
                if len(ti)>1 and v[i]@v[i+1]<0:
                    f=(t-ti[i])/(ti[i+1]-ti[i]);k=v[i]*(1-f)-v[i+1]*f
                k=k/np.linalg.norm(k)
            L[c['target']['node']][{'translation':'t','rotation':'r','scale':'s'}[p]]=k
    def loc(l):
        if l['m']: return np.array(l['m'],float).reshape(4,4).T
        M=np.eye(4);M[:3,:3]=quat(l['r'])*np.array(l['s']);M[:3,3]=l['t'];return M
    G=[None]*len(N);
    def va(i,P):
        G[i]=P@loc(L[i])
        for c in N[i].get('children',[]): va(c,G[i])
    for r in J['scenes'][0]['nodes']: va(r,np.eye(4))
    return G
def pelle(J,B,G,P,Jn,W):
    sk=J['skins'][0];I=acc(J,B,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float)
    M=np.array([G[j]@I[k] for k,j in enumerate(sk['joints'])])
    Ph=np.c_[P,np.ones(len(P))];return np.einsum('nk,nkij,nj->ni',W,M[Jn],Ph)[:,:3]
