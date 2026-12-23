"""Volume di luce di una sala (Laboratorio, Deposito), giorno e sera in una texture sola (PERCORSO.md giri 111 e 113).

Stessa idea di tools/cuoci_volume_rimbalzi.py (la luce si propaga sulla griglia, rimbalzo dopo rimbalzo), con tre misure per punto:
  rosso  luce diffusa del giorno: cielo e terreno visti da porte e finestre, più i rimbalzi. La pagina la usa come aoNode;
  verde  luce rimbalzata della sera: i faretti del binario (posizione e direzione vere, prova/stanze/<sala>.js);
  blu    quanto il punto vede i faretti che lo illuminano (1 libero, 0 in ombra): la luce diretta la calcola il materiale, l'ombra è qui.
Così la sera non costa nessuna luce in più: i telefoni non reggono altre luci con ombre (giro 85).

Uso: python3 tools/cuoci_volume_sala.py cartella uscita.png [passo raggi] [laboratorio|deposito]
cartella: tri.bin (float32, x y z dei vertici, tre per triangolo, coordinate della mappa) e tri_mat.bin (float32, albedo ed emissione per
triangolo; emissione 1 = vetro di una finestra), esportati dalla pagina con tools/esporta_luce_sala.js.
Servono numpy, scipy, pillow, trimesh ed embreex (pip install scipy trimesh embreex)."""
import sys, numpy as np
from multiprocessing import Pool
from PIL import Image
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh

cartella, uscita = sys.argv[1:3]
PASSO = float(sys.argv[3]) if len(sys.argv) > 3 else .2
RAGGI = int(sys.argv[4]) if len(sys.argv) > 4 else 1536   # con 128 la luce dei faretti rimbalzata veniva a chiazze (giro 112)
GIRI, TERRA, FUORI, ALBEDO_FUORI, SCALA_G, SCALA_S = 8, .8, 1.0, .5, 10, 4.0
SALA = sys.argv[5] if len(sys.argv) > 5 else 'laboratorio'
# faretti: x, z, direzione (dal giro del corpo in prova/stanze/<sala>.js), quota della lente. dentro: punti sotto la volta e prima della parete est obliqua
if SALA == 'laboratorio':
    O = np.array([-5.9, .1, -2.4]); FINE = np.array([5.9, 4.7, 2.4]); QUOTA = 3.166
    FARI = [(-1.85, -1.52, .24, .15, .5), (.59, -1.52, .12, .07, .5), (2.14, -1.52, .13, .08, .5), (-3.75, 1.47, -.43, .37, .5),
            (-1.61, 1.58, .15, -.04, .5), (.70, 1.58, .13, .03, .5), (3.42, -.96, .13, .37, .5), (-5.44, .78, -.12, -.42, .5)]
    dentro_sala = lambda P: (P[:, 1] < 1.94 + np.sqrt(2.77 ** 2 - P[:, 2] ** 2)) & (P[:, 0] < 4.31 + (P[:, 2] + 2.5) * .33)
else:
    O = np.array([-5.9, .1, 3.0]); FINE = np.array([7.9, 4.7, 7.8]); QUOTA = 3.45
    FARI = [(-4.5, 7.05, -.75, .35), (5.75, 5.5, .15, .75), (5.7, 4.0, -.1, .75), (1.2, 7.0, -.8, 0), (-4.5, 4.7, .2, .8, .2)]   # il quinto numero è la forza (1 se manca), come in FARETTI
    dentro_sala = lambda P: ((P[:, 1] < 2.17 + np.sqrt(np.maximum(2.6 ** 2 - (P[:, 2] - 5.34) ** 2, 0))) | ((P[:, 0] < -4.95) & (P[:, 2] > 6.78) & (P[:, 1] < 4.3))) \
        & (P[:, 0] < 5.21 + .3295 * (P[:, 2] + .275)) & (P[:, 2] > 2.92) & (P[:, 2] < 7.76)
VICINO = 1.0   # la luce cala con 1/(r² + VICINO): i faretti stanno a 30–50 cm dal muro e con 1/r² lo bruciavano (giro 112). Uguale nella pagina
C0, C1 = np.cos(.95), np.cos(.3)   # il fascio sfuma da 0,3 a 0,95 radianti dall'asse: gli stessi valori in prova/attrezzi.js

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
for x, z, ax, az, *forza in FARI:
    v = np.array([-np.sin(az), -np.cos(ax) * np.cos(az), np.sin(ax)]); v /= np.linalg.norm(v)
    fari.append((np.array([x, QUOTA, z]) + v * .1, v, forza[0] if forza else 1))
# ombre morbide: la lente non è un punto, si guarda da più posizioni attorno al suo centro
LENTE = np.array([[0, 0, 0], [.12, 0, 0], [-.12, 0, 0], [0, 0, .12], [0, 0, -.12], [.07, .07, .07], [-.07, .07, -.07]])
def diretta(p, n=None):
    """luce diretta dei faretti nei punti p (con normale n: irradianza; senza: peso per la visibilità). Restituisce libera e vista"""
    tot, ok = np.zeros(len(p)), np.zeros(len(p))
    for f, v, forza in fari:
        d = f - p; r = np.linalg.norm(d, axis=1); d /= r[:, None]
        s = np.clip((-(d @ v) - C0) / (C1 - C0), 0, 1); e = forza * s * s * (3 - 2 * s) / (r * r + VICINO)
        if n is not None: e = e * np.clip((d * n).sum(1), 0, 1)
        i = np.nonzero(e > 1e-4)[0]; tot += e
        if len(i): e2 = np.zeros(len(p)); e2[i] = e[i] * np.mean([visto(p[i], np.broadcast_to(f + s, (len(i), 3))) for s in LENTE], 0); ok += e2
    return tot, ok

n = np.round((FINE - O) / PASSO).astype(int) + 1; NX, NY, NZ = n
g = np.stack(np.meshgrid(np.arange(NY), np.arange(NZ), np.arange(NX), indexing='ij'), -1).reshape(-1, 3)   # y, z, x
P = O + g[:, [2, 0, 1]] * PASSO; N = len(P)
i = np.arange(RAGGI); y = 1 - 2 * (i + .5) / RAGGI; r = np.sqrt(1 - y * y); a = i * 2.39996
DIR = np.stack([r * np.cos(a), y, r * np.sin(a)], 1)
def lancia(a):
    """raggi di un gruppo di punti: cella in cui cade ognuno (-1 nessuna) e quanto riflette; luce del giorno, dei faretti e vicinanza per punto"""
    p = P[a]; m = len(p); o = np.repeat(p, RAGGI, 0); d = np.tile(DIR, (m, 1)); t, tri = tira(o, d); colpito = tri >= 0; t = np.where(colpito, t, 0)
    h = o + d * t[:, None]; nn = np.where(colpito[:, None], N3[tri], 0); nn = np.where((nn * d).sum(1, keepdims=True) > 0, -nn, nn)
    alb = np.where(colpito, mat[tri, 0], 0); vetro = colpito & (mat[tri, 1] > 0)
    q = np.round((h - d * PASSO * .6 - O) / PASSO).astype(int); dentro = colpito & np.all((q >= 0) & (q < n), 1)
    cella = np.where(dentro, (q[:, 1] * NZ + q[:, 2]) * NX + q[:, 0], -1)
    G = np.where(~colpito, np.where(d[:, 1] >= 0, 1.0, TERRA), np.where(vetro, 1.0, np.where(~dentro, FUORI * ALBEDO_FUORI, 0)))
    E = np.zeros(len(h)); k = np.nonzero(dentro)[0]; E[k] = diretta(h[k] + nn[k] * .01, nn[k])[1] * alb[k]
    media = lambda x: x.reshape(m, RAGGI).mean(1)
    return cella.astype(np.int32), alb.astype(np.float32), media(G), media(E), media(colpito & (t < .06))
with Pool() as gruppo:   # un processo per core: i raggi sono decine di milioni
    pezzi = gruppo.map(lancia, np.array_split(np.arange(N), 120), chunksize=1)
cella, alb, luceG, luceS, vicino = [np.concatenate(x) for x in zip(*pezzi)]; del pezzi
alb[cella < 0] = 0; cella[cella < 0] = 0
# punti nel pieno: quasi tutto ciò che vedono è vicinissimo (dentro un mobile o un muro)
valido = vicino < .35
# fuori dalla stanza (sopra la volta, oltre la parete est obliqua) c'è altra luce: quei punti prendono il valore dei vicini di dentro
valido &= dentro_sala(P)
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
        L = riempi(sorgente + (L.astype(np.float32)[cella] * alb).reshape(N, RAGGI).mean(1))
    return L
giorno, sera = propaga(luceG), propaga(luceS)
tot, ok = diretta(P); vis = riempi(np.where(tot > 1e-3, ok / np.maximum(tot, 1e-3), 1))
# ciò che resta della grana dei raggi si liscia un poco (0,1–0,2 m)
from scipy.ndimage import gaussian_filter
liscia = lambda x, s: gaussian_filter(x.reshape(NY, NZ, NX), s, mode='nearest').reshape(-1)
giorno, sera, vis = liscia(giorno, .6), liscia(sera, 1.1), liscia(vis, .7)
for nome, x in (('giorno', giorno), ('sera', sera), ('vis', vis)):
    print(nome, 'min/medio/max', np.round([x[valido].min(), x[valido].mean(), x[valido].max()], 3), file=sys.stderr)
# giorno: curva morbida, perché vicino alle porte non si bruci e in fondo resti leggibile;
# sera: in radice, così le zone scure hanno abbastanza gradini (la pagina la rimette al quadrato)
S = np.stack([1 - np.exp(-giorno * SCALA_G), np.sqrt(sera * SCALA_S), vis], -1).reshape(NY, NZ, NX, 3)
im = np.concatenate(list(S), axis=1)   # fette orizzontali affiancate, dal basso
Image.fromarray((np.clip(im, 0, 1) * 255).round().astype(np.uint8)).save(uscita, optimize=True)
print(f'origine:[{O[0]},{O[1]},{O[2]}],passo:{PASSO},n:[{NX},{NY},{NZ}]')
