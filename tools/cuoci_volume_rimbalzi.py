"""Volume di luce diffusa CON I RIMBALZI per una stanza chiusa (volta, porte): PERCORSO.md giro 84.

tools/cuoci_volume.py misura quanto cielo si vede da ogni punto: va bene in un cortile aperto (patio), non in una stanza a volta,
dove dal centro il cielo non si vede affatto e la luce arriva tutta dalle porte, rimbalzata da muri chiari, volta e pavimento.
Qui la luce si propaga a passi sulla griglia (una specie di radiosità sul volume):
  - per ogni punto della griglia si tirano RAGGI raggi in tutte le direzioni e si ricorda dove sbattono (una volta sola);
  - un raggio che esce dalla scena vede il cielo (1) o, verso il basso, il terreno al sole fuori (TERRA);
  - un raggio che sbatte fuori dalla griglia vede una superficie all'aperto (FUORI × albedo);
  - un raggio che sbatte dentro la griglia vede la luce di quel punto al giro prima × albedo.
  Dopo GIRI giri la luce è arrivata nei punti in fondo alla sala, attenuata come nel vero.
Il valore salvato è min(1, luce × SCALA), come per il patio: la pagina lo legge con luceCielo() e lo usa come aoNode.

Uso: python tools/cuoci_volume_rimbalzi.py triangoli.bin uscita.png x0 x1 y0 y1 z0 z1 [passo raggi scala]
triangoli.bin: float32 x,y,z dei vertici, tre per triangolo, nelle coordinate della stanza (esportati dalla pagina).
Serve mathutils (Blender come modulo Python: pip install bpy). """
import sys, math, numpy as np
import bpy  # carica anche mathutils
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image

src, uscita = sys.argv[1:3]
x0, x1, y0, y1, z0, z1 = (float(v) for v in sys.argv[3:9])
PASSO = float(sys.argv[9]) if len(sys.argv) > 9 else .2
RAGGI = int(sys.argv[10]) if len(sys.argv) > 10 else 96
SCALA = float(sys.argv[11]) if len(sys.argv) > 11 else 1
ALBEDO, TERRA, FUORI, GIRI = .75, .8, 1.0, 8

t = np.fromfile(src, dtype=np.float32).reshape(-1, 3)
vert = [Vector(v) for v in t]; poli = [(i, i + 1, i + 2) for i in range(0, len(t), 3)]
albero = BVHTree.FromPolygons(vert, poli, all_triangles=True, epsilon=0)
print('triangoli', len(poli), file=sys.stderr)

# direzioni su tutta la sfera (spirale di Fibonacci)
DIR = []
for i in range(RAGGI):
    y = 1 - 2 * (i + .5) / RAGGI; r = math.sqrt(1 - y * y); a = i * 2.39996
    DIR.append(Vector((r * math.cos(a), y, r * math.sin(a))))
ASSI = [Vector(v) for v in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))]
def dentro(p):
    n = 0
    for d in ASSI:
        h = albero.ray_cast(p, d, 30)
        if h[0] is not None and h[1].dot(d) > 0: n += 1
    return n >= 4

NX, NY, NZ = (int(round((b - a) / PASSO)) + 1 for a, b in ((x0, x1), (y0, y1), (z0, z1)))
N = NX * NY * NZ
idx = lambda i, j, k: (j * NZ + k) * NX + i
valido = np.zeros(N, bool)
# per ogni punto e raggio: indice della cella colpita (>=0), oppure -1 cielo, -2 terra fuori, -3 superficie all'aperto
colpo = np.full((N, RAGGI), -1, np.int32)
for j in range(NY):
    y = y0 + j * PASSO
    for k in range(NZ):
        z = z0 + k * PASSO
        for i in range(NX):
            p = Vector((x0 + i * PASSO, y, z))
            if dentro(p): continue
            n = idx(i, j, k); valido[n] = True
            for r, d in enumerate(DIR):
                h = albero.ray_cast(p + d * .01, d, 80)
                if h[0] is None: colpo[n, r] = -1 if d.y >= 0 else -2; continue
                q = h[0] - d * (PASSO * .6)
                ii, jj, kk = (int(round((c - o) / PASSO)) for c, o in ((q.x, x0), (q.y, y0), (q.z, z0)))
                colpo[n, r] = idx(ii, jj, kk) if 0 <= ii < NX and 0 <= jj < NY and 0 <= kk < NZ else -3
    print('quota', round(y, 2), file=sys.stderr)

L = np.zeros(N)
for g in range(GIRI):
    Lv = np.where(valido, L, np.nan)
    sorgente = np.select([colpo == -1, colpo == -2, colpo == -3], [1.0, TERRA, FUORI * ALBEDO], 0.0)
    rimbalzo = np.where(colpo >= 0, Lv[np.clip(colpo, 0, None)] * ALBEDO, 0.0)
    rimbalzo = np.nan_to_num(rimbalzo, nan=0.0)
    # le celle colpite che cadono in un pieno prendono la luce dei vicini al giro dopo (riempimento sotto)
    L = np.where(valido, (sorgente + rimbalzo).mean(axis=1), 0)
    # riempie i pieni con la media dei vicini validi
    V = L.reshape(NY, NZ, NX).copy(); ok = valido.reshape(NY, NZ, NX).copy()
    for _ in range(10):
        somma = np.zeros_like(V); conta = np.zeros_like(V)
        for ax in range(3):
            for s in (1, -1):
                somma += np.roll(np.where(ok, V, 0), s, ax); conta += np.roll(ok, s, ax)
        nuovo = ~ok & (conta > 0); V[nuovo] = somma[nuovo] / conta[nuovo]; ok |= nuovo
    L = V.reshape(-1)
    print('giro', g, 'media', round(float(L[valido].mean()), 3), 'min', round(float(L[valido].min()), 3), 'max', round(float(L[valido].max()), 3), file=sys.stderr)

V = L.reshape(NY, NZ, NX)
im = Image.new('L', (NX * NY, NZ))
for j in range(NY):
    for k in range(NZ):
        for i in range(NX): im.putpixel((j * NX + i, k), int(round(min(1, V[j, k, i] * SCALA) * 255)))
im.save(uscita, optimize=True)
np.save(uscita + '.npy', V)
print(f'griglia NX={NX} NY={NY} NZ={NZ} passo={PASSO} origine=({x0},{y0},{z0})')
