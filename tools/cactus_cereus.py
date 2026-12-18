"""Cactus del patio dalla scansione "Tree-like Cactus Cereus peruvianus" (matousekfoto, CC-BY).

La pianta scansionata è piccola (43 cm col vaso), ma ha la stessa forma di quella vera del patio (foto di Francesco, giro 49):
un tronco chiaro e legnoso fino a metà altezza, poi 4–5 bracci verdi che salgono. Quindi si tiene la pianta intera e la si deforma:
  - si toglie il vaso con la terra (taglio a 13,5 cm);
  - in verticale: il tronco (fino a 25 cm della scansione) diventa lungo ALT_TRONCO metri, i bracci arrivano fino ad ALTEZZA;
  - in pianta: quasi la stessa scala dal piede ai bracci (stringere molto il tronco alterava forme e proporzioni, giro 49).
La base finisce a quota 0, al centro.

Uso (Blender come modulo Python):
  python tools/cactus_cereus.py sorgente.gltf uscita.gltf [ALTEZZA ALT_TRONCO]   (predefinite 2,3 e 1,15 m)
"""
import sys, json, bpy, bmesh
from mathutils import Vector

a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
src, out = a[0], a[1]
ALTEZZA, ALT_TRONCO = (float(x) for x in (a[2:4] + ['2.3', '1.15'][len(a[2:4]):]))
Z0, ZB = .135, .25          # taglio del vaso, inizio dei bracci (quote della scansione)
S_BASE, S_CHIOMA = 2.2, 2.7 # ingrandimento in pianta al piede del tronco e nella chioma (quasi uguali: stringere di più altera la pianta)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
ms = [o for o in bpy.context.scene.objects if o.type == 'MESH']
for o in ms: o.select_set(True)
bpy.context.view_layer.objects.active = ms[0]
bpy.ops.object.join(); o = bpy.context.active_object
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

b = bmesh.new(); b.from_mesh(o.data)
bmesh.ops.remove_doubles(b, verts=b.verts, dist=.0005)
bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, Z0), plane_no=(0, 0, 1), clear_inner=True)
# via i pezzetti staccati (terra, sassi): si tiene il pezzo più grande
vis, gruppi = set(), []
for v in b.verts:
    if v in vis: continue
    st, g = [v], []
    while st:
        x = st.pop()
        if x in vis: continue
        vis.add(x); g.append(x)
        st.extend(e.other_vert(x) for e in x.link_edges if e.other_vert(x) not in vis)
    gruppi.append(g)
gruppi.sort(key=len, reverse=True)
bmesh.ops.delete(b, geom=[v for g in gruppi[1:] for v in g], context='VERTS')

piede = [v.co.copy() for v in b.verts if v.co.z < Z0 + .01]
c = sum(piede, Vector()) / len(piede)
ztop = max(v.co.z for v in b.verts)
def liscio(t): t = min(1, max(0, t)); return t * t * (3 - 2 * t)
for v in b.verts:
    z = v.co.z
    nz = (z - Z0) / (ZB - Z0) * ALT_TRONCO if z < ZB else ALT_TRONCO + (z - ZB) / (ztop - ZB) * (ALTEZZA - ALT_TRONCO)
    s = S_BASE + (S_CHIOMA - S_BASE) * liscio((z - Z0) / (ZB + .04 - Z0))
    v.co = Vector(((v.co.x - c.x) * s, (v.co.y - c.y) * s, nz))
b.normal_update(); b.to_mesh(o.data); b.free()

m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 30000 / len(o.data.polygons))
bpy.ops.object.modifier_apply(modifier='d')
vs = [v.co for v in o.data.vertices]
print('cactus', len(o.data.polygons), 'triangoli circa; larghezza', round(max(v.x for v in vs) - min(v.x for v in vs), 3),
      'profondità', round(max(v.y for v in vs) - min(v.y for v in vs), 3), 'altezza', round(max(v.z for v in vs), 3))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLTF_SEPARATE', export_image_format='AUTO', export_yup=True)

# la scansione ha un materiale senza luce (KHR_materials_unlit): nella pagina deve prendere sole e ombre
j = json.load(open(out))
for mt in j.get('materials', []): mt.pop('extensions', None)
j.pop('extensionsUsed', None); json.dump(j, open(out, 'w'))
