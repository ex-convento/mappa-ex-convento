# distanza con segno dal corpo originale (posa di legame), su una griglia larga
from posa import *
import trimesh
J,B=apri('orig.glb');m=next(m for m in J['meshes'] if m['name']=='Object_6');p=m['primitives'][0]
P=acc(J,B,p['attributes']['POSITION']).astype(float);F=acc(J,B,p['indices']).reshape(-1,3).astype(int)
t=trimesh.Trimesh(P,F,process=False);t.merge_vertices(merge_tex=True,merge_norm=True);c=max(t.split(only_watertight=False),key=lambda c:len(c.vertices))
x=np.arange(-.9,.901,.04);y=np.arange(-1.92,1.0,.04);z=np.arange(-2.1,2.1,.04)
G=np.stack(np.meshgrid(x,y,z,indexing='ij'),-1).reshape(-1,3)
d=-trimesh.proximity.signed_distance(c,G);np.savez('corpo0.npz',x=x,y=y,z=z,d=d.reshape(len(x),len(y),len(z)).astype(np.float32));c.export('corpo0.ply')
for yy in (-1.7,-1.55,-1.3,-1,-.7,-.4):
    k=np.abs(c.vertices[:,1]-yy)<.1;v=c.vertices[k&(c.vertices[:,0]>0)]
    for n,s in (('dav',v[v[:,2]<0]),('die',v[v[:,2]>=0])): 
        if len(s):print(yy,n,s.min(0).round(2),s.max(0).round(2))
for zz in np.arange(-1.6,1.8,.3):
    v=c.vertices[(np.abs(c.vertices[:,2]-zz)<.12)&(c.vertices[:,1]>-.6)];print('z',zz.round(1),v.min(0).round(2),v.max(0).round(2))
