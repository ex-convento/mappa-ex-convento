"""Volume di luce del cielo per gli oggetti: PERCORSO.md giro 42.

Per una griglia di punti nella stanza (uno ogni PASSO metri) misura quanta parte del cielo si vede da lì: raggi verso
l'alto (pesati come la luce che arriva su una superficie orizzontale) che non sbattono contro muri o oggetti.
1 = cielo libero, 0 = coperto. Nella pagina ogni oggetto legge il valore nel punto in cui si trova (texture 3D)
e lo usa come aoNode: scurisce solo la luce diffusa, il sole resta dinamico con le sue ombre.
I punti che cadono dentro un muro o un oggetto prendono la media dei vicini, così la luce non "cola" dal pieno.

Uso (Blender come modulo Python: pip install bpy):
  python tools/cuoci_volume.py scena.glb uscita.png x0 x1 y0 y1 z0 z1 [passo raggi scala]
scena.glb: la scena esportata dalla pagina (come per tools/cuoci_luce.py). Coordinate della pagina (y in alto).
uscita.png: le fette orizzontali (una per quota, dal basso) affiancate da sinistra a destra; ogni fetta ha x verso destra
e z verso il basso. Stampa le misure della griglia da copiare nel codice della stanza.
scala: il valore salvato è min(1, cielo visto × scala). Senza rimbalzi il cielo visto da un cortile stretto è poco (0,15 al centro
del patio); la scala lo porta alla luce cotta del pavimento con i rimbalzi (tools/cuoci_luce.py). Per il patio 5,5:
confrontando la fetta più bassa con pavimento_cielo.webp punto per punto, pavimento ≈ 5,5 × volume (correlazione 0,95).
"""
import sys, math, bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import bmesh
from PIL import Image

glb, uscita = sys.argv[1:3]
x0, x1, y0, y1, z0, z1 = (float(v) for v in sys.argv[3:9])
PASSO = float(sys.argv[9]) if len(sys.argv) > 9 else .15
RAGGI = int(sys.argv[10]) if len(sys.argv) > 10 else 96
SCALA = float(sys.argv[11]) if len(sys.argv) > 11 else 1

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
bm = bmesh.new()
dg = bpy.context.evaluated_depsgraph_get()
for o in bpy.context.scene.objects:
    if o.type != 'MESH': continue
    me = o.evaluated_get(dg).to_mesh(); me.transform(o.matrix_world); bm.from_mesh(me); o.evaluated_get(dg).to_mesh_clear()
albero = BVHTree.FromBMesh(bm)

# pagina (x, y, z) -> Blender (x, -z, y)
B = lambda x, y, z: Vector((x, -z, y))
# direzioni verso l'alto con densità coseno (spirale di Fibonacci sul disco, sollevata sulla semisfera)
DIR = []
for i in range(RAGGI):
    r = math.sqrt((i + .5) / RAGGI); a = i * 2.39996
    DIR.append(Vector((r * math.cos(a), r * math.sin(a), math.sqrt(max(0, 1 - r * r)))))
ASSI = [Vector(v) for v in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]

def dentro(p):
    """dentro un pieno se la maggior parte dei raggi lungo gli assi incontra per prima la faccia posteriore"""
    n = 0
    for d in ASSI:
        h = albero.ray_cast(p, d, 30)
        if h[0] is not None and h[1].dot(d) > 0: n += 1
    return n >= 4

NX, NY, NZ = (int(round((b - a) / PASSO)) + 1 for a, b in ((x0, x1), (y0, y1), (z0, z1)))
V = {}
for j in range(NY):
    y = y0 + j * PASSO
    for k in range(NZ):
        z = z0 + k * PASSO
        for i in range(NX):
            p = B(x0 + i * PASSO, y, z)
            if dentro(p): continue
            libero = sum(1 for d in DIR if albero.ray_cast(p + d * .01, d, 60)[0] is None)
            V[i, j, k] = libero / RAGGI
    print('quota', round(y, 2), file=sys.stderr)

# riempie i punti nel pieno con la media dei vicini validi (più giri, finché resta qualcosa)
for _ in range(6):
    nuovi = {}
    for j in range(NY):
        for k in range(NZ):
            for i in range(NX):
                if (i, j, k) in V: continue
                vic = [V[q] for q in ((i+1, j, k), (i-1, j, k), (i, j+1, k), (i, j-1, k), (i, j, k+1), (i, j, k-1)) if q in V]
                if vic: nuovi[i, j, k] = sum(vic) / len(vic)
    V.update(nuovi)

im = Image.new('L', (NX * NY, NZ))
for (i, j, k), v in V.items(): im.putpixel((j * NX + i, k), int(round(min(1, v * SCALA) * 255)))
im.save(uscita, optimize=True)
print(f'griglia NX={NX} NY={NY} NZ={NZ} passo={PASSO} origine=({x0},{y0},{z0})')
