"""Texture ripetibili d'intonaco rosa per l'esterno (giro 77), dalle foto già nel progetto (circa 200 pixel per metro):

  python3 tools/intonaco_da_foto.py

- esterno_intonaco_a.webp: dalla facciata sulla piazzetta (esterno_facciata.webp), la fascia sopra l'arco del portone
  (giro 195: 206 pixel per metro).
- esterno_intonaco_b.webp: dal muro alto del patio (muro_facciata.webp), le due strisce ai lati della colonna di finestre,
  accostate con una sfumatura.
Per tutte e due: la luce della foto è spianata (diviso per una sfocatura larga, così la ripetizione non mostra il chiaro e lo
scuro della foto), poi i bordi sono sfumati sul lato opposto: la tessera si ripete senza giunta. Scrive anche le versioni -tel.
Stampa il lato in metri di ogni tessera (da usare in prova/stanze/esterno.js).
"""
import os
import cv2
import numpy as np

T = 'prova/texture/'
PXM = 200.0  # pixel per metro delle due foto


def leggi(f):
    return cv2.imread(T + f, cv2.IMREAD_COLOR)


def spiana(im, s=120):
    f = im.astype(np.float32)
    b = cv2.GaussianBlur(f, (0, 0), s, borderType=cv2.BORDER_REFLECT)
    return np.clip(f / np.maximum(b, 1) * f.reshape(-1, 3).mean(0), 0, 255)


def senza_giunta(f, o):
    """sfuma l'ultima fascia larga o sulla prima, in orizzontale e in verticale: la tessera (più piccola di o) si ripete senza bordo"""
    h, w = f.shape[:2]
    k = np.linspace(0, 1, o, dtype=np.float32)[None, :, None]
    f = f.copy()
    f[:, :o] = f[:, :o] * k + f[:, w - o:] * (1 - k)
    f = f[:, :w - o]
    k = k.transpose(1, 0, 2)
    f[:o] = f[:o] * k + f[h - o:] * (1 - k)
    return f[:h - o]


def salva(f, nome):
    im = np.clip(f, 0, 255).astype(np.uint8)
    cv2.imwrite(T + nome + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 86])
    if nome.endswith('_a'):
        t = None      # intera anche sul telefono
    else:
        t = cv2.resize(im, (im.shape[1] // 2, im.shape[0] // 2), interpolation=cv2.INTER_AREA)
    if t is not None:
        cv2.imwrite(T + nome + '-tel.webp', t, [cv2.IMWRITE_WEBP_QUALITY, 84])
    print('media lineare (MEDIA_A e MEDIA_B in prova/stanze/esterno.js)', (((im[..., ::-1] / 255.) ** 2.2).reshape(-1, 3).mean(0)).round(3))
    print(nome, im.shape[1], 'x', im.shape[0], 'px =', round(im.shape[1] / PXM, 2), 'x', round(im.shape[0] / PXM, 2), 'm')


# A: tessera composta (giro 195). Pezzi di muro tranquillo della facciata (niente colature né rappezzi), larghi un metro e alti due filari di conci, presi a caso e
# accostati alla stessa altezza rispetto ai filari, con gli orli sfumati; le chiazze larghe si spianano prima. Zone: [a0, a1, y0, y1] in metri (a dallo spigolo sul vicolo)
K = 206.45
a = spiana(leggi('esterno_facciata.webp'), 38)
ZONE = [(5.98, 7.02, .9, 6.7), (.12, 1.32, 2.9, 5.55), (.9, 4.1, 4.5, 5.5)]
PW, PHH, OV = 200, 116, 26          # pezzo: 97 x 56 cm, sfumatura 13 cm
NX, NY = 6, 7; TW, TH = NX * PW, NY * PHH
acc, pes = np.zeros((TH, TW, 3), np.float32), np.zeros((TH, TW, 1), np.float32); rng = np.random.default_rng(11)
r1 = np.minimum(1, (np.arange(PW + OV) + .5) / OV); r2 = np.minimum(1, (np.arange(PHH + OV) + .5) / OV); w = (np.minimum(r2, r2[::-1])[:, None] * np.minimum(r1, r1[::-1])[None])[..., None].astype(np.float32) ** 1.5
usati = []
for j in range(NY):
    for i in range(NX):
        for _ in range(200):
            z = ZONE[rng.choice(3, p=[.5, .22, .28])]; X = int(rng.uniform(z[0], z[1]) * K); Y = int((8.27 - rng.uniform(z[2], z[3])) * K); Y -= (Y - j * PHH) % 58
            if X + PW + OV < z[1] * K + 30 and Y + PHH + OV < (8.27 - z[2]) * K + 10 and all(abs(X - x) + abs(Y - y) > 90 for x, y in usati[-9:]): break
        usati.append((X, Y)); q = a[Y:Y + PHH + OV, X:X + PW + OV]
        yy, xx = (np.arange(PHH + OV) + j * PHH) % TH, (np.arange(PW + OV) + i * PW) % TW
        acc[np.ix_(yy, xx)] += q * w; pes[np.ix_(yy, xx)] += w
print('tessera A:', round(TW / K, 2), 'x', round(TH / K, 2), 'm veri (TA in prova/stanze/esterno.js)')
salva(acc / pes, 'esterno_intonaco_a')

# B: muro alto del patio, strisce a sinistra (x 10–330) e a destra (x 560–940) delle finestre, da sotto la cornice a 1700
b = leggi('muro_facciata.webp')
y0, y1 = 75, 1700
S, D = b[y0:y1, 10:330].astype(np.float32), b[y0:y1, 560:940].astype(np.float32)
o = 40
k = np.linspace(0, 1, o, dtype=np.float32)[None, :, None]
B = np.concatenate([S[:, :-o], S[:, -o:] * (1 - k) + D[:, :o] * k, D[:, o:]], 1)
salva(senza_giunta(spiana(B), 60), 'esterno_intonaco_b')
