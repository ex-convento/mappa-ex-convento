# Cuoce in Blender (Cycles) la luce delle 4 applique della zona forni sul pavimento attorno (giro 89): diretta e rimbalzata, separate.
# uso: python tools/cuoci_notte_fuori.py triangoli.bin uscita campioni watt_su watt_giu   (triangoli: float32 x,y,z nelle coordinate della zona forni)
# La mappa usata è solo la rimbalzata, fuori dalla sala: prova/texture/forni_notte_rimbalzo.png (vedi prova/stanze/forni.js)
# cuoce sul pavimento (piano a quota 3 cm, coordinate della zona forni) la luce delle 4 applique: diretta e rimbalzata, separate
import bpy,numpy as np,sys,math
tri=np.fromfile(sys.argv[1],dtype=np.float32).reshape(-1,3,3)
X0,X1,Z0,Z1,PPM=-13,13,-6,6,10
# via i pavimenti nella zona del piano (li sostituisce il piano stesso)
ys=tri[:,:,1];orizz=(np.abs(ys-ys.mean(1,keepdims=True)).max(1)<.01)&(np.abs(ys.mean(1))<.06)
c=tri.mean(1);dentro=(c[:,0]>X0)&(c[:,0]<X1)&(c[:,2]>Z0)&(c[:,2]<Z1)
tri=tri[~(orizz&dentro)];print('triangoli',len(tri))
v=np.stack([tri[...,0],-tri[...,2],tri[...,1]],-1).reshape(-1,3)  # blender: x, -z, y
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=int(sys.argv[3]);sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=4
sc.world=bpy.data.worlds.new('w');sc.world.color=(0,0,0)
me=bpy.data.meshes.new('ed');me.from_pydata(v.tolist(),[],[(i,i+1,i+2) for i in range(0,len(v),3)]);ob=bpy.data.objects.new('ed',me);sc.collection.objects.link(ob)
def diff(n,a):
  m=bpy.data.materials.new(n);m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(a,a,a,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1;return m
ob.data.materials.append(diff('muri',.6))
bpy.ops.mesh.primitive_plane_add(size=1);p=bpy.context.object;p.scale=(X1-X0,Z1-Z0,1);p.location=((X0+X1)/2,-(Z0+Z1)/2,.03)
p.data.materials.append(diff('pav',.5))
W,H=int((X1-X0)*PPM),int((Z1-Z0)*PPM)
img=bpy.data.images.new('b',W,H,float_buffer=True)
nt=p.data.materials[0].node_tree;n=nt.nodes.new('ShaderNodeTexImage');n.image=img;nt.nodes.active=n
APP=[[-1.77,-1],[1.53,-1],[1.82,1],[-1.53,1]];Wr=2.1
for x,s in APP:
  zi=s*Wr-s*.22
  for y,pw in [(2.78,float(sys.argv[4])),(2.52,float(sys.argv[5]))]:
    L=bpy.data.lights.new('l','POINT');L.energy=pw;L.shadow_soft_size=.04;o=bpy.data.objects.new('l',L);o.location=(x,-zi,y);sc.collection.objects.link(o)
bpy.ops.object.select_all(action='DESELECT');p.select_set(True);bpy.context.view_layer.objects.active=p
for nome,f in [('ind',{'INDIRECT'}),('dir',{'DIRECT'})]:
  bpy.ops.object.bake(type='DIFFUSE',pass_filter=f,margin=2)
  a=np.array(img.pixels[:],dtype=np.float32).reshape(H,W,4)[...,0];np.save(sys.argv[2]+'_'+nome+'.npy',a);print(nome,a.max(),a.mean())
