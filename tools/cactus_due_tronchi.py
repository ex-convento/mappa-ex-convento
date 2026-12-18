"""Cactus del patio a due tronchi, dalla scansione "Tree-like Cactus Cereus peruvianus" (matousekfoto, CC-BY).

La pianta scansionata è piccola (43 cm col vaso) e ha molti fusti uniti alla base. Il cactus vero del patio ha due tronchi
sottili e alti che si ramificano solo in cima. Quindi:
  1. si taglia la scansione a 28 cm (sopra il vaso e sopra il punto in cui i fusti si uniscono): restano pezzi staccati,
     ognuno con un solo fusto alla base che in alto si divide;
  2. si tengono i due pezzi che si ramificano di più, si allungano un po' i rami (1,8 volte in verticale) e si allunga il fusto
     verso il basso impilando copie di 3 cm del fusto vero subito sopra il taglio (coste, spine e colore della scansione),
     una sì e una no capovolte, così ogni giuntura unisce due sezioni identiche;
  3. si ingrandisce (1,7 volte: fusti di circa 10 cm) e si mettono i due tronchi uno accanto all'altro, base a quota 0.

Uso (Blender come modulo Python):
  python tools/cactus_due_tronchi.py sorgente.gltf uscita.gltf [altezza_A altezza_B]
altezze dei tronchi in metri, dalla terra del vaso alla cima (predefinite 1,92 e 1,52).
"""
import sys, bpy, bmesh
from mathutils import Vector, Matrix

a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
src, out = a[0], a[1]
HA, HB = (float(x) for x in (a[2:4] + ['1.92', '1.52'][len(a[2:4]):]))
TAGLIO, SCALA = .28, 1.7

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
ms = [o for o in bpy.context.scene.objects if o.type == 'MESH']
for o in ms: o.select_set(True)
bpy.context.view_layer.objects.active = ms[0]
bpy.ops.object.join(); o = bpy.context.active_object
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

bm = bmesh.new(); bm.from_mesh(o.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, TAGLIO), plane_no=(0, 0, 1), clear_inner=True)
bm.to_mesh(o.data); bm.free()
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
pezzi = sorted([x for x in bpy.context.scene.objects if x.type == 'MESH'], key=lambda x: -len(x.data.polygons))
# il più grande ha tre fusti alla base (è il centro della pianta): si usano il secondo e il terzo, con un fusto solo
tieni = pezzi[1:3]
for p in pezzi:
    if p not in tieni: bpy.data.objects.remove(p)

SEG, CIMA = .03, 1.8   # pezzo di fusto ripetuto (3 cm della scansione); allungamento verticale dei rami in cima
for p, h, dx, rot in [(tieni[0], HA, -.065, 0), (tieni[1], HB, .07, 2.4)]:
    b = bmesh.new(); b.from_mesh(p.data)
    bordo = [e for e in b.edges if e.is_boundary and abs(e.verts[0].co.z - TAGLIO) < 1e-4]
    vs = {v for e in bordo for v in e.verts}
    c = sum((v.co for v in vs), Vector()) / len(vs)
    # i rami in cima un po' più lunghi: la pianta vera si apre in colonne, non in un ciuffo corto
    for v in b.verts: v.co.z = TAGLIO + (v.co.z - TAGLIO) * CIMA
    cima = max(v.co.z for v in b.verts)
    # pezzo di fusto vero (coste, spine, colore) subito sopra il taglio: prima dell'allungamento era alto SEG
    seg = b.copy()
    bmesh.ops.bisect_plane(seg, geom=seg.verts[:] + seg.edges[:] + seg.faces[:], plane_co=(0, 0, TAGLIO + SEG * CIMA), plane_no=(0, 0, 1), clear_outer=True)
    for v in seg.verts: v.co.z = TAGLIO + (v.co.z - TAGLIO) / CIMA     # il pezzo ripetuto senza allungamento
    me = bpy.data.meshes.new('seg'); seg.to_mesh(me); seg.free()
    # il fusto si allunga verso il basso con copie del pezzo, una sì e una no capovolte: così ogni giuntura unisce
    # due sezioni identiche e non si vede
    n = max(1, round((h / SCALA - (cima - TAGLIO)) / SEG))
    for k in range(1, n + 1):
        prima = set(b.verts); b.from_mesh(me); nuovi = [v for v in b.verts if v not in prima]
        su = TAGLIO - (k - 1) * SEG
        for v in nuovi:
            v.co.z = su - (v.co.z - TAGLIO) if k % 2 else v.co.z - k * SEG
        if k % 2:
            bmesh.ops.reverse_faces(b, faces=list({f for v in nuovi for f in v.link_faces}))
    bpy.data.meshes.remove(me)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=.0003)
    fondo = min(v.co.z for v in b.verts)
    for v in b.verts:
        v.co = Vector(((v.co.x - c.x) * SCALA, (v.co.y - c.y) * SCALA, (v.co.z - fondo) * SCALA))
    bmesh.ops.rotate(b, verts=b.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(rot, 3, 'Z'))
    for v in b.verts: v.co.x += dx
    b.normal_update(); b.to_mesh(p.data); b.free()

for p in tieni: p.select_set(True)
bpy.context.view_layer.objects.active = tieni[0]; bpy.ops.object.join(); o = bpy.context.active_object
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 24000 / len(o.data.polygons))
bpy.ops.object.modifier_apply(modifier='d')
vs = [v.co for v in o.data.vertices]
print('cactus', len(o.data.polygons), 'triangoli circa;', 'larghezza', round(max(v.x for v in vs) - min(v.x for v in vs), 3),
      'profondità', round(max(v.y for v in vs) - min(v.y for v in vs), 3), 'altezza', round(max(v.z for v in vs), 3))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLTF_SEPARATE', export_image_format='AUTO', export_yup=True)
