"""Luce del cielo "cotta" con Blender (Cycles) su una superficie della mappa: PERCORSO.md giro 34.

Cosa cuoce: quanta luce del cielo arriva in ogni punto (cielo bianco uniforme, rimbalzi compresi, SENZA il sole, che nella mappa
resta dinamico con le sue ombre). 1 = cielo libero, verso 0 = coperto da muri e oggetti. Nella pagina si usa come aoMap
(oscura solo la luce diffusa, non il sole). Va sulle superfici con texture ripetute (pavimenti), non sulle foto dei muri,
che la luce vera ce l'hanno già.

Uso (Blender come modulo Python: pip install bpy):
  python tools/cuoci_luce.py scena.glb pavimento_patio uscita.png [larghezza altezza campioni]
scena.glb: la scena esportata dalla pagina (solo forme, senza texture), con l'oggetto da cuocere che ha la seconda serie di UV (uv1).
"""
import sys, bpy, addon_utils

glb, nome, uscita = sys.argv[1:4]
W, H, CAMPIONI = (int(x) for x in (sys.argv[4:7] + ['1024', '1024', '256'][len(sys.argv[4:7]):]))

bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('cycles', default_set=True)
bpy.ops.import_scene.gltf(filepath=glb)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = CAMPIONI
sc.cycles.max_bounces = 4
sc.cycles.diffuse_bounces = 3

# cielo bianco uniforme, intensità 1: il risultato è già la frazione di cielo che arriva
mondo = bpy.data.worlds.new('cielo'); sc.world = mondo
fondo = mondo.node_tree.nodes['Background']; fondo.inputs[0].default_value = (1, 1, 1, 1); fondo.inputs[1].default_value = 1

# tutti i materiali: pietra chiara opaca (albedo 0,6), così i rimbalzi sono quelli di muri chiari
for m in bpy.data.materials:
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    if p:
        p.inputs['Base Color'].default_value = (.6, .58, .55, 1)
        p.inputs['Roughness'].default_value = 1
        p.inputs['Metallic'].default_value = 0

ob = bpy.data.objects[nome]
assert len(ob.data.uv_layers) >= 2, 'manca la seconda serie di UV (uv1) sull\'oggetto da cuocere'
ob.data.uv_layers.active_index = 1
# materiale proprio per l'oggetto, con il nodo immagine attivo (è lì che Cycles scrive)
mat = bpy.data.materials.new('cotto'); mat.use_nodes = True
mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.6, .58, .55, 1)
ob.data.materials.clear(); ob.data.materials.append(mat)
img = bpy.data.images.new('luce', W, H, float_buffer=True)
nodo = mat.node_tree.nodes.new('ShaderNodeTexImage'); nodo.image = img
mat.node_tree.nodes.active = nodo

for o in bpy.context.view_layer.objects: o.select_set(False)
ob.select_set(True); bpy.context.view_layer.objects.active = ob
b = sc.render.bake
b.use_pass_direct = True; b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 8
bpy.ops.object.bake(type='DIFFUSE')

img.filepath_raw = uscita; img.file_format = 'PNG'
sc.render.image_settings.color_depth = '16'   # i valori sono piccoli (cielo libero in un cortile alto: circa 0,3): 8 bit non bastano
sc.view_settings.view_transform = 'Raw'   # valori lineari, come li legge la aoMap
img.save_render(uscita, scene=sc)
print('cotto', nome, '->', uscita, W, 'x', H, CAMPIONI, 'campioni')

# poi: python3 tools/luce_per_pagina.py uscita.png prova/texture/<nome>.webp (rumore e normalizzazione per la pagina)
