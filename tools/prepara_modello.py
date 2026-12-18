"""Alleggerisce un modello scaricato (Poly Haven o Sketchfab) con Blender e lo mette in piedi alle misure vere.

  python tools/prepara_modello.py prova/modelli/<nome>/scene.gltf prova/modelli/<nome>/<nome>.gltf ALTEZZA_m [FACCE] [SOLO]

(python con il modulo bpy, vedi tools/cuoci_luce.py). Unisce le trasformazioni, riduce i triangoli a FACCE (predefinito 20000),
scala il modello all'ALTEZZA voluta (SOLO: tiene soltanto il pezzo con quell'indice, per i file con più oggetti affiancati), lo centra in x e z con la base a y = 0 e lo esporta in glTF separato (le texture restano jpg).
"""
import sys
import bpy

src, out, alt = sys.argv[1], sys.argv[2], float(sys.argv[3])
facce = int(sys.argv[4]) if len(sys.argv) > 4 else 20000
solo = int(sys.argv[5]) if len(sys.argv) > 5 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
mesh = [o for o in bpy.context.scene.objects if o.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in mesh:
    o.select_set(True)
bpy.context.view_layer.objects.active = mesh[0]
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [o for o in bpy.context.scene.objects if o.type != 'MESH']:
    bpy.data.objects.remove(o)
if solo is not None:
    for i, o in enumerate(mesh):
        if i != solo:
            bpy.data.objects.remove(o)
    mesh = [mesh[solo]]
tot = sum(len(o.data.polygons) for o in mesh)
for o in mesh:
    if tot > facce:
        m = o.modifiers.new('riduci', 'DECIMATE')
        m.ratio = facce / tot
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=m.name)
# misure: Blender ha z in alto
import mathutils
pts = [o.matrix_world @ mathutils.Vector(c) for o in mesh for c in o.bound_box]
lo = mathutils.Vector([min(p[i] for p in pts) for i in range(3)])
hi = mathutils.Vector([max(p[i] for p in pts) for i in range(3)])
k = alt / (hi.z - lo.z)
for o in mesh:
    o.location = (-(lo.x + hi.x) / 2 * k, -(lo.y + hi.y) / 2 * k, -lo.z * k)
    o.scale = (k, k, k)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLTF_SEPARATE', export_image_format='AUTO', export_yup=True)
print(out, 'triangoli', sum(len(o.data.polygons) for o in mesh), 'larghezza', round((hi.x - lo.x) * k, 3), 'profondità', round((hi.y - lo.y) * k, 3))
