"""Volume di luce del Laboratorio, giorno e sera in una texture sola (PERCORSO.md giro 111).

Stessa idea di tools/cuoci_volume_rimbalzi.py (la luce si propaga sulla griglia, rimbalzo dopo rimbalzo), con tre misure per punto:
  rosso  luce diffusa del giorno: cielo e terreno visti da porte e finestre, più i rimbalzi. La pagina la usa come aoNode;
  verde  luce rimbalzata della sera: i cinque faretti del binario (posizione e direzione vere, stanze/laboratorio.js);
  blu    quanto il punto vede i faretti che lo illuminano (1 libero, 0 in ombra): la luce diretta la calcola il materiale, l'ombra è qui.
Così la sera non costa nessuna luce in più: i telefoni non reggono altre luci con ombre (giro 85).

Uso: python3 tools/cuoci_volume_laboratorio.py cartella uscita.png [passo raggi]
cartella: tri.bin (float32, x y z dei vertici, tre per triangolo, coordinate della mappa) e tri_mat.bin (float32, albedo ed emissione per
triangolo; emissione 1 = vetro di una finestra), esportati dalla pagina con tools/esporta_luce_laboratorio.js.
Servono numpy, scipy, pillow, trimesh ed embreex (pip install scipy trimesh embreex)."""
import sys, numpy as np
from PIL import Image
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh

cartella, uscita = sys.argv[1:3]
PASSO = float(sys.argv[3]) if len(sys.argv) > 3 else .2
RAGGI = int(sys.argv[4]) if len(sys.argv) > 4 else 128
GIRI, TERRA, FUORI, ALBEDO_FUORI, SCALA_G, SCALA_S = 8, .8, 1.0, .5, 10, 4.0
O = np.array([-5.9, .1, -2.4]); FINE = np.array([5.9, 4.7, 2.4])
# faretti: x, z, direzione (dal giro del corpo in stanze/laboratorio.js), quota della lente
FARI = [(4.6, -1.0, 0, -.7), (4.6, .7, 0, -.7), (-2.0, 2.0, .7, 0), (1.5, -2.0, -.7, 0), (-5.7, .8, 0, .7)]
C0, C1 = np.cos(.95), np.cos(.3)   # il fascio sfuma da 0,3 a 0,95 radianti dall'asse: gli stessi valori in prova/stanze/laboratorio.js

V = np.fromfile(cartella + '/tri.bin', np.float32).reshape(-1, 3, 3)
mat = np.fromfile(cartella + '/tri_mat.bin', np.float32).reshape(-1, 2)
scena = rtcs.EmbreeScene(); TriangleMesh(scena, V)
N3 = np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]); N3 /= np.maximum(np.linalg.norm(N3, axis=1, keepdims=True), 1e-12)

def tira(o, d):
    """distanza e triangolo colpito (-1 = niente)"""
    r = scena.run(o.astype(np.float32), d.astype(np.float32), output=1)
    return r['tfar'], r['primID'].astype(np.int64)
def visto(a, b):
    d = b - a; L = np.linalg.norm(d, axis=1); d = d / L[:, None]
    t, p = tira(a + d * .01, d)
    return (p < 0) | (t > L - .03)
fari = []
for x, z, ax, az in FARI:
    v = np.array([-np.sin(az), -np.cos(ax) * np.cos(az), np.sin(ax)]); v /= np.linalg.norm(v)
    fari.append((np.array([x, 3.49, z]) + v * .1, v))
def diretta(p, n=None, vis=True):
    """luce diretta dei faretti nei punti p (con normale n: irradianza; senza: peso per la visibilità). Restituisce libera e vista"""
    tot, ok = np.zeros(len(p)), np.zeros(len(p))
    for f, v in fari:
        d = f - p; r = np.linalg.norm(d, axis=1); d /= r[:, None]
        s = np.clip((-(d @ v) - C0) / (C1 - C0), 0, 1); e = s * s * (3 - 2 * s) / np.maximum(r, .35) ** 2
        if n is not None: e = e * np.clip((d * n).sum(1), 0, 1)
        i = np.nonzero(e > 1e-4)[0]; tot += e
        if len(i): e2 = np.zeros(len(p)); e2[i] = e[i] * visto(p[i], np.broadcast_to(f, (len(i), 3))); ok += e2
    return tot, ok

n = np.round((FINE - O) / PASSO).astype(int) + 1; NX, NY, NZ = n
g = np.stack(np.meshgrid(np.arange(NY), np.arange(NZ), np.arange(NX), indexing='ij'), -1).reshape(-1, 3)   # y, z, x
P = O + g[:, [2, 0, 1]] * PASSO; N = len(P)
i = np.arange(RAGGI); y = 1 - 2 * (i + .5) / RAGGI; r = np.sqrt(1 - y * y); a = i * 2.39996
DIR = np.stack([r * np.cos(a), y, r * np.sin(a)], 1)
o = np.repeat(P, RAGGI, 0); d = np.tile(DIR, (N, 1)); t, tri = tira(o, d); colpito = tri >= 0; t = np.where(colpito, t, 0)
h = o + d * t[:, None]; nn = np.where(colpito[:, None], N3[tri], 0); nn = np.where((nn * d).sum(1, keepdims=True) > 0, -nn, nn)
alb = np.where(colpito, mat[tri, 0], 0); vetro = colpito & (mat[tri, 1] > 0)
q = np.round((h - d * PASSO * .6 - O) / PASSO).astype(int); dentro = colpito & np.all((q >= 0) & (q < n), 1)
cella = np.where(dentro, (q[:, 1] * NZ + q[:, 2]) * NX + q[:, 0], 0)
# punti nel pieno: quasi tutto ciò che vedono è vicinissimo (dentro un mobile o un muro)
vicino = (colpito & (t < .06)).reshape(N, RAGGI).mean(1); valido = vicino < .35
# fuori dalla stanza (sopra la volta, oltre la parete est obliqua) c'è altra luce: quei punti prendono il valore dei vicini di dentro
valido &= (P[:, 1] < 1.94 + np.sqrt(2.77 ** 2 - P[:, 2] ** 2)) & (P[:, 0] < 4.31 + (P[:, 2] + 2.5) * .33)
print('griglia', NX, NY, NZ, 'validi', round(valido.mean(), 3), file=sys.stderr)

def riempi(L):
    V3, ok = L.reshape(NY, NZ, NX).copy(), valido.reshape(NY, NZ, NX).copy()
    for _ in range(12):
        s, c = np.zeros_like(V3), np.zeros_like(V3)
        for ax in range(3):
            for v in (1, -1):
                k = [slice(None)] * 3; j = [slice(None)] * 3
                k[ax], j[ax] = (slice(1, None), slice(None, -1)) if v > 0 else (slice(None, -1), slice(1, None))
                s[tuple(k)] += np.where(ok, V3, 0)[tuple(j)]; c[tuple(k)] += ok[tuple(j)]
        nuovo = ~ok & (c > 0); V3[nuovo] = s[nuovo] / c[nuovo]; ok |= nuovo
    return V3.reshape(-1)
def propaga(sorgente):
    L = np.zeros(N)
    for _ in range(GIRI):
        L = riempi((sorgente + np.where(dentro, L[cella] * alb, 0)).reshape(N, RAGGI).mean(1))
    return L
giorno = propaga(np.where(~colpito, np.where(d[:, 1] >= 0, 1.0, TERRA), np.where(vetro, 1.0, np.where(~dentro, FUORI * ALBEDO_FUORI, 0))))
Eh = np.zeros(len(h)); k = np.nonzero(dentro)[0]; Eh[k] = diretta(h[k] + nn[k] * .01, nn[k])[1]
sera = propaga(Eh * alb)
tot, ok = diretta(P); vis = riempi(np.where(tot > 1e-3, ok / np.maximum(tot, 1e-3), 1))
# con pochi raggi per punto la luce riflessa viene a chiazze: si liscia un poco (0,1–0,2 m), le ombre dei faretti appena
from scipy.ndimage import gaussian_filter
liscia = lambda x, s: gaussian_filter(x.reshape(NY, NZ, NX), s, mode='nearest').reshape(-1)
giorno, sera, vis = liscia(giorno, .6), liscia(sera, 1.1), liscia(vis, .7)
for nome, x in (('giorno', giorno), ('sera', sera), ('vis', vis)):
    print(nome, 'min/medio/max', np.round([x[valido].min(), x[valido].mean(), x[valido].max()], 3), file=sys.stderr)
# giorno: curva morbida, perché vicino alle porte non si bruci e in fondo resti leggibile
S = np.stack([1 - np.exp(-giorno * SCALA_G), sera * SCALA_S, vis], -1).reshape(NY, NZ, NX, 3)
im = np.concatenate(list(S), axis=1)   # fette orizzontali affiancate, dal basso
Image.fromarray((np.clip(im, 0, 1) * 255).round().astype(np.uint8)).save(uscita, optimize=True)
print(f'origine:[{O[0]},{O[1]},{O[2]}],passo:{PASSO},n:[{NX},{NY},{NZ}]')
