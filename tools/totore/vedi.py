import numpy as np,trimesh
from PIL import Image
def scatto(m,az,el,c,l,n=420,col=None):
    """ortografica: az gradi (0=davanti, -z guarda verso chi vede), c centro, l lato"""
    a,e=np.radians(az),np.radians(el);d=np.array([np.sin(a)*np.cos(e),-np.sin(e),np.cos(a)*np.cos(e)]) # direzione di vista
    r=np.cross(d,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,d)
    g=(np.arange(n)+.5)/n-.5;X,Y=np.meshgrid(g,-g);O=np.asarray(c)-d*20+(X[...,None]*r+Y[...,None]*u)*l;O=O.reshape(-1,3)
    ix,ri,loc=m.ray.intersects_id(O,np.tile(d,(len(O),1)),multiple_hits=False,return_locations=True)
    im=np.full((n*n,3),.75);tri=ix;b=trimesh.triangles.points_to_barycentric(m.triangles[tri],loc);N=(m.vertex_normals[m.faces[tri]]*b[...,None]).sum(1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    L=np.array([.35,.8,.0])-d*.6;L/=np.linalg.norm(L);s=.25+.65*np.clip(N@L,0,1)+.12*np.clip(-(N@d),0,1)
    base=np.array([.8,.76,.7]) if col is None else (col[m.faces[tri]]*b[...,None]).sum(1)
    im[ri]=s[:,None]*base;return Image.fromarray((np.clip(im.reshape(n,n,3),0,1)*255).astype(np.uint8))
def foglio(ims,f,col=4):
    w,h=ims[0].size;W=Image.new('RGB',(w*min(col,len(ims)),h*((len(ims)+col-1)//col)))
    for k,i in enumerate(ims): W.paste(i,(k%col*w,k//col*h))
    W.save(f)
