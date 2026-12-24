"""Dai numeri di tools/luce_sala.c alle immagini della pagina (giro 134). Lo chiama tools/luce_sala.js.
lab_luce.webp: tre fasce una sopra l'altra: giorno a colori, sera rimbalzata a colori, quanto si vedono i faretti (ombre).
lab_luce_volume.webp: fette orizzontali affiancate; rosso giorno, verde sera rimbalzata, blu faretti visti."""
import sys, json
import numpy as np
from PIL import Image
D, OUT = sys.argv[1:3]
c = json.load(open(D + '/carte.json')); W, H = c['lato']; NX, NY, NZ = c['volume']; CARTE = c['carte']
A = np.fromfile(D + '/uscita.bin', np.float32).reshape(-1, 8).astype(float)
nP = sum(r[2] * r[3] for r in CARTE); P, Q = A[:nP], A[nP:]
# le carte sono un filo più grandi della sala: i punti finiti dentro o dietro i muri non valgono
with open(D + '/entra.bin', 'rb') as f: n = np.frombuffer(f.read(20), np.int32); f.seek(20 + int(n[0]) * 52); X = np.frombuffer(f.read(nP * 24), np.float32).reshape(-1, 6)
x, y, z = X[:, 0], X[:, 1], X[:, 2]; m = .012
P[~((np.abs(z) < 2.449 + (np.abs(X[:, 5]) > .9) * m - m * (np.abs(X[:, 5]) <= .9)) & ((x > -5.95 + m) | (X[:, 3] > .9)) & ((x < 5.145 + .3286 * z - m) | (X[:, 3] < -.9)) & (y < 2 + np.sqrt(2.77 ** 2 - np.minimum(z * z, 7)) - m + (X[:, 4] < -.2) * .1)), 7] = 0
LU = np.array([.2126, .7152, .0722]); MEZZO = float(np.median((Q[:, :3] @ LU)[Q[:, 7] > .8]))
# la luce del giorno resta alla forza di prima (media di mezzo della sala 0,53 nel volume dei giri 111–132): cambia come si distribuisce, non quanta ce n'è
K = -np.log(1 - .52) / MEZZO
# e la sera uguale: valore di mezzo 0,2 dopo la moltiplicazione per 4 (prima la pietra e il pavimento erano calcolati troppo chiari, e la sala rimbalzava di più)
KS = .2 / 4 / float(np.median((Q[:, 3:6] @ LU)[Q[:, 7] > .8]))
print('giorno, valore di mezzo', round(MEZZO, 4), 'scala', round(K, 2), '| sera', np.round(np.median(Q[Q[:, 7] > .8][:, 3:6], 0), 4), file=sys.stderr)

def sfuma(x, ok, s, assi):
    """media pesata sui soli punti validi"""
    r = int(np.ceil(s * 3)); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2)
    def conv(a):
        for ax in assi:
            q = np.pad(a, [(r, r) if i == ax else (0, 0) for i in range(a.ndim)], mode='edge'); t = 0
            for i, w in enumerate(k): t = t + w * np.take(q, np.arange(i, i + a.shape[ax]), ax)
            a = t
        return a
    w = ok[..., None].astype(float); d = conv(w); n = conv(x * w)
    return np.where(d > 1e-6, n / np.maximum(d, 1e-6), 0), d[..., 0] > 1e-6
def riempi(x, ok, assi, giri=400):
    """i punti dentro ai muri o sotto agli oggetti prendono i valori accanto"""
    x, ok = x.copy(), ok.copy()
    for _ in range(giri):
        if ok.all(): break
        s, n = np.zeros_like(x), np.zeros(ok.shape)
        for ax in assi:
            for v in (1, -1):
                q = np.roll(np.where(ok[..., None], x, 0), v, ax); o = np.roll(ok, v, ax).copy(); i = [slice(None)] * ok.ndim; i[ax] = 0 if v > 0 else -1; o[tuple(i)] = False
                s += q * o[..., None]; n += o
        nuovo = ~ok & (n > 0); x[nuovo] = s[nuovo] / n[nuovo][:, None]; ok |= nuovo
    return x
lum = lambda x: (x @ LU)[..., None]
TINTA = .45   # quanto resta del colore dei rimbalzi di giorno: come il bilanciamento del bianco di una fotocamera, che toglie quasi tutto il rosso del patio
BIANCO = (P[P[:, 7] > .8][:, :3]).mean(0); BIANCO = BIANCO / (BIANCO @ LU)
def giorno(x):
    l = np.maximum(lum(x), 1e-6); v = 1 - np.exp(-l * K); t = np.clip(x / l / (1 + (BIANCO - 1) * .7), .2, 3); t = 1 + (t - 1) * TINTA; return t / lum(t) * v
NEUTRO = (P[P[:, 7] > .8][:, 3:6]).mean(0); NEUTRO = NEUTRO / (NEUTRO @ LU)
def sera(x):
    l = np.maximum(lum(x), 1e-7); t = x / l / NEUTRO; t = 1 + (np.clip(t / np.maximum(lum(t), 1e-6), .2, 3) - 1) * .7; return np.nan_to_num(np.sqrt(t / np.maximum(lum(t), 1e-6) * l * 4 * KS))   # il colore caldo dei faretti lo mette la pagina
im = np.zeros((H * 3, W, 3)); i = 0
for x, y, w, h in CARTE:
    a = P[i:i + w * h].reshape(h, w, 8); i += w * h; ok = a[..., 7] > .6
    if ok.mean() < .05: print('carta quasi tutta coperta', x, y, file=sys.stderr); ok = a[..., 7] > .3
    g, o1 = sfuma(a[..., :3], ok, 1.0, (0, 1)); e, _ = sfuma(a[..., 3:6], ok, 1.6, (0, 1)); f, _ = sfuma(a[..., 6:7], ok, .55, (0, 1))
    b = riempi(np.concatenate([giorno(g) * .7, sera(e), np.repeat(f, 3, 2)], -1), o1, (0, 1))
    b = np.pad(b, ((1, 1), (1, 1), (0, 0)), mode='edge')   # un punto di margine: la lettura sfumata non pesca dalla carta accanto
    for k in range(3): im[k * H + y - 1:k * H + y + h + 1, x - 1:x + w + 1] = b[..., k * 3:k * 3 + 3]
# granello finissimo contro le righe nelle sfumature lunghe
im = np.clip(im, 0, 1) * 255 + np.random.default_rng(1).uniform(-.5, .5, im.shape)
Image.fromarray(im.round().clip(0, 255).astype(np.uint8)).save(OUT + '/lab_luce.webp', quality=93, method=6)
q = Q.reshape(NY, NZ, NX, 8); ok = q[..., 7] > .72
s, o1 = sfuma(np.concatenate([lum(q[..., :3]), lum(q[..., 3:6]), q[..., 6:7]], -1), ok, .7, (0, 1, 2)); s = riempi(np.where(ok[..., None], s, 0), ok, (0, 1, 2))
v = np.stack([1 - np.exp(-s[..., 0] * K), np.sqrt(s[..., 1] * 4 * KS), s[..., 2]], -1)
Image.fromarray((np.concatenate(list(v), axis=1).clip(0, 1) * 255).round().astype(np.uint8)).save(OUT + '/lab_luce_volume.webp', quality=95, method=6)
import os
print('lab_luce.webp', os.path.getsize(OUT + '/lab_luce.webp') // 1024, 'KB · lab_luce_volume.webp', os.path.getsize(OUT + '/lab_luce_volume.webp') // 1024, 'KB', file=sys.stderr)
