"""Dai numeri di tools/luce_sala.c alle immagini della pagina (giro 134). Lo chiama tools/luce_sala.js.
*_luce.webp: tre fasce una sopra l'altra: giorno a colori, sera rimbalzata a colori, quanto si vedono i faretti (ombre).
*_luce_volume.webp: fette orizzontali affiancate; rosso giorno, verde sera rimbalzata, blu faretti visti."""
import sys, json
import numpy as np
from PIL import Image
D, OUT = sys.argv[1:3]
c = json.load(open(D + '/carte.json')); W, H = c['lato']; NX, NY, NZ = c['volume']; CARTE = c['carte']; NOME = c['nome']; VG, VS = c['livelli'] or (.4, .2)
A = np.fromfile(D + '/uscita.bin', np.float32).reshape(-1, 9).astype(float)
nP = sum(r[2] * r[3] for r in CARTE); P, Q = A[:nP], A[nP:]
LU = np.array([.2126, .7152, .0722]); MEZZO = float(np.median((Q[:, :3] @ LU)[Q[:, 7] > .8]))
# la luce del giorno resta alla forza di prima (valore di mezzo in 'livelli', prova/stanze/*_luce.js; nel Laboratorio 0,53 nel volume dei giri 111–132): cambia come si distribuisce, non quanta ce n'è
K = -np.log(1 - VG) / MEZZO
if MEZZO < .0005: print('ATTENZIONE: di giorno entra quasi zero luce. Qualcosa tappa le aperture nel calcolo, e la grana ingrandita farebbe macchie (giro 167): controllare che cosa c\'è davanti alle finestre', file=sys.stderr)
# e la sera uguale: valore di mezzo (0,2) dopo la moltiplicazione per 4 (prima la pietra e il pavimento erano calcolati troppo chiari, e la sala rimbalzava di più)
KS = VS / 4 / float(np.median((Q[:, 3:6] @ LU)[Q[:, 7] > .8]))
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
TINTA = c.get('tinta', .3)   # quanto resta del colore dei rimbalzi di giorno: come il bilanciamento del bianco di una fotocamera, che toglie quasi tutto il rosso del patio
BIANCO = (P[P[:, 7] > .8][:, :3]).mean(0); BIANCO = BIANCO / (BIANCO @ LU)
def giorno(x):
    l = np.maximum(lum(x), 1e-6); v = 1 - np.exp(-l * K); t = np.clip(x / l / (1 + (BIANCO - 1) * .7), .2, 3); t = 1 + (t - 1) * TINTA; return t / lum(t) * v
NEUTRO = (P[P[:, 7] > .8][:, 3:6]).mean(0); NEUTRO = NEUTRO / (NEUTRO @ LU)
def sera(x):
    l = np.maximum(lum(x), 1e-7); t = x / l / NEUTRO; t = 1 + (np.clip(t / np.maximum(lum(t), 1e-6), .2, 3) - 1) * .7; return np.nan_to_num(np.sqrt(t / np.maximum(lum(t), 1e-6) * l * 4 * KS))   # il colore caldo dei faretti lo mette la pagina
def accanto(e, d):
    """aggiunge alla sera i faretti delle sale accanto (giro 154): nella pagina la sera rimbalzata passa per luceS(g) = .6 g / (g + .45) (curva: sera in luceFaretti), la luce diretta no; qui si trova il g che dà la somma"""
    g = np.maximum(lum(e * e), 1e-6); r = np.minimum(.6 * g / (g + .45) + d, .41); return e * np.sqrt(np.maximum(.45 * r / (.6 - r), g) / g)
im = np.zeros((H * 3, W, 3)); i = 0
for x, y, w, h in CARTE:
    a = P[i:i + w * h].reshape(h, w, 9); i += w * h; ok = a[..., 7] > .6
    if ok.mean() < .05: print('carta quasi tutta coperta', x, y, file=sys.stderr); ok = a[..., 7] > .3
    g, o1 = sfuma(a[..., :3], ok, 1.0, (0, 1)); e, _ = sfuma(a[..., 3:6], ok, 1.6, (0, 1)); f, _ = sfuma(a[..., 6:7], ok, .55, (0, 1)); v, _ = sfuma(a[..., 8:9], ok, .8, (0, 1))
    b = riempi(np.concatenate([giorno(g) * .7, accanto(sera(e), v), np.repeat(f, 3, 2)], -1), o1, (0, 1))
    if (~o1).any(): b = np.where(o1[..., None], b, sfuma(b, np.ones(o1.shape, bool), 5, (0, 1))[0])   # dove non si è calcolato (sopra le volte, che si aprono) niente righe (giro 209)
    b = np.pad(b, ((1, 1), (1, 1), (0, 0)), mode='edge')   # un punto di margine: la lettura sfumata non pesca dalla carta accanto
    for k in range(3): im[k * H + y - 1:k * H + y + h + 1, x - 1:x + w + 1] = b[..., k * 3:k * 3 + 3]
np.save(D + '/carta.npy', im.astype(np.float32))   # per tools/cuci_porte.py
# granello finissimo contro le righe nelle sfumature lunghe
im = np.clip(im, 0, 1) * 255 + np.random.default_rng(1).uniform(-.5, .5, im.shape)
Image.fromarray(im.round().clip(0, 255).astype(np.uint8)).save(OUT + '/%s_luce.webp' % NOME, quality=97 if 'tinta' in c else 93, method=6)
q = Q.reshape(NY, NZ, NX, 9); ok = q[..., 7] > .72
s, o1 = sfuma(np.concatenate([lum(q[..., :3]), lum(q[..., 3:6]), q[..., 6:7]], -1), ok, .7, (0, 1, 2)); s = riempi(np.where(ok[..., None], s, 0), ok, (0, 1, 2))
v = np.stack([1 - np.exp(-s[..., 0] * K), np.sqrt(s[..., 1] * 4 * KS), s[..., 2]], -1)
Image.fromarray((np.concatenate(list(v), axis=1).clip(0, 1) * 255).round().astype(np.uint8)).save(OUT + '/%s_luce_volume.webp' % NOME, quality=95, method=6)
import os
print(NOME, 'luce', os.path.getsize(OUT + '/%s_luce.webp' % NOME) // 1024, 'KB · volume', os.path.getsize(OUT + '/%s_luce_volume.webp' % NOME) // 1024, 'KB', file=sys.stderr)
